"use server";

import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { sql } from "../neon";
import { getCurrent } from "@/auth/auth";

const GUEST_COOKIE = "guestCart";
const GUEST_DURATION = 30 * 24 * 60 * 60;

// ساخت آدرس کامل باکت لیارا دقیقاً مشابه test/page.js
const LIARA_ENDPOINT = (
  process.env.LIARA_ENDPOINT || "https://storage.iran.liara.site"
).replace(/\/+$/, "");
const LIARA_BUCKET = (process.env.LIARA_BUCKET_NAME || "monowear").replace(
  /^\/+|\/+$/g,
  "",
);

function toLiaraUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  const cleanKey = trimmed.replace(/^\/+/, "");
  if (cleanKey.startsWith(`${LIARA_BUCKET}/`)) {
    return `${LIARA_ENDPOINT}/${cleanKey}`;
  }

  return `${LIARA_ENDPOINT}/${LIARA_BUCKET}/${cleanKey}`;
}

// ========================================
// PRIVATE HELPERS
// ========================================

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function isValidGuestToken(token) {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

// ========================================
// GET OR CREATE USER CART
// ========================================

async function getOrCreateUserCart(userId) {
  await sql`
    INSERT INTO carts (
      user_id,
      status
    )
    VALUES (
      ${userId},
      'active'
    )

    ON CONFLICT (user_id)
    WHERE user_id IS NOT NULL
      AND status = 'active'

    DO NOTHING
  `;

  const [cart] = await sql`
    SELECT id
    FROM carts
    WHERE user_id = ${userId}
      AND status = 'active'
    LIMIT 1
  `;

  if (!cart) {
    throw new Error("User cart not found");
  }

  return cart.id;
}

// ========================================
// GET OR CREATE GUEST CART
// ========================================

async function getOrCreateGuestCart() {
  const cookieStore = await cookies();

  let token = cookieStore.get(GUEST_COOKIE)?.value;

  if (!isValidGuestToken(token)) {
    token = randomBytes(32).toString("base64url");
  }

  const tokenHash = hashToken(token);

  await sql`
    INSERT INTO carts (
      guest_token_hash,
      status
    )
    VALUES (
      ${tokenHash},
      'active'
    )

    ON CONFLICT (guest_token_hash)
    WHERE guest_token_hash IS NOT NULL
      AND status = 'active'

    DO NOTHING
  `;

  const [cart] = await sql`
    SELECT id
    FROM carts
    WHERE guest_token_hash = ${tokenHash}
      AND user_id IS NULL
      AND status = 'active'
    LIMIT 1
  `;

  if (!cart) {
    throw new Error("Guest cart not found");
  }

  cookieStore.set(GUEST_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: GUEST_DURATION,
  });

  return cart.id;
}

// ========================================
// MERGE GUEST CART INTERNAL
// ========================================

async function mergeGuestCartInternal(userId) {
  const cookieStore = await cookies();

  const token = cookieStore.get(GUEST_COOKIE)?.value;

  if (!isValidGuestToken(token)) {
    return false;
  }

  const tokenHash = hashToken(token);

  const [guestCart] = await sql`
    SELECT id
    FROM carts
    WHERE guest_token_hash = ${tokenHash}
      AND user_id IS NULL
      AND status = 'active'
    LIMIT 1
  `;

  if (!guestCart) {
    return false;
  }

  const userCartId = await getOrCreateUserCart(userId);

  await sql.transaction([
    sql`
      SELECT id
      FROM carts
      WHERE id IN (
        ${guestCart.id},
        ${userCartId}
      )
      ORDER BY id
      FOR UPDATE
    `,

    sql`
      INSERT INTO cart_items (
        cart_id,
        product_id,
        quantity,
        size,
        color
      )

      SELECT
        ${userCartId},
        gi.product_id,
        LEAST(gi.quantity, pv.stock),
        gi.size,
        gi.color

      FROM cart_items gi

      INNER JOIN product_variants pv
        ON pv.product_id = gi.product_id
        AND pv.size = gi.size
        AND pv.color = gi.color

      WHERE gi.cart_id = ${guestCart.id}
        AND pv.stock > 0

      ON CONFLICT (
        cart_id,
        product_id,
        size,
        color
      )

      DO UPDATE SET
        quantity = LEAST(
          cart_items.quantity + EXCLUDED.quantity,
          (
            SELECT stock
            FROM product_variants
            WHERE product_id = EXCLUDED.product_id
              AND size = EXCLUDED.size
              AND color = EXCLUDED.color
          )
        )
    `,

    sql`
      DELETE FROM cart_items
      WHERE cart_id = ${guestCart.id}
    `,

    sql`
      UPDATE carts
      SET
        status = 'merged',
        updated_at = NOW()
      WHERE id = ${guestCart.id}
        AND guest_token_hash = ${tokenHash}
        AND status = 'active'
    `,

    sql`
      UPDATE carts
      SET updated_at = NOW()
      WHERE id = ${userCartId}
        AND status = 'active'
    `,
  ]);

  cookieStore.delete(GUEST_COOKIE);

  return true;
}

// ========================================
// GET CURRENT CART ID
// ========================================

async function getCurrentCartId() {
  const user = await getCurrent();

  if (user) {
    await mergeGuestCartInternal(user.id);

    return getOrCreateUserCart(user.id);
  }

  return getOrCreateGuestCart();
}

// ========================================
// PUBLIC: MERGE GUEST CART
// ========================================

export async function mergeGuestCart() {
  const user = await getCurrent();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const merged = await mergeGuestCartInternal(user.id);

  if (merged) {
    revalidatePath("/cart");
  }

  return {
    success: true,
    merged,
  };
}

// ========================================
// PUBLIC: ADD TO CART
// ========================================

export async function addToCart(
  productId,
  quantity = 1,
  size = null,
  color = null,
) {
  const product = Number(productId);

  if (!Number.isSafeInteger(product) || product < 1) {
    throw new Error("Invalid product");
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new Error("Invalid quantity");
  }

  if (
    typeof size !== "string" ||
    !size.trim() ||
    typeof color !== "string" ||
    !color.trim()
  ) {
    throw new Error("Size and color are required");
  }

  const normalizedSize = size.trim();
  const normalizedColor = color.trim();

  const cartId = await getCurrentCartId();

  const [item] = await sql`
    WITH locked_cart AS (
      SELECT id
      FROM carts
      WHERE id = ${cartId}
        AND status = 'active'
      FOR UPDATE
    )

    INSERT INTO cart_items (
      cart_id,
      product_id,
      quantity,
      size,
      color
    )

    SELECT
      lc.id,
      pv.product_id,
      ${quantity},
      pv.size,
      pv.color

    FROM product_variants pv

    CROSS JOIN locked_cart lc

    WHERE pv.product_id = ${product}
      AND pv.size = ${normalizedSize}
      AND pv.color = ${normalizedColor}
      AND pv.stock >= ${quantity}

    ON CONFLICT (
      cart_id,
      product_id,
      size,
      color
    )

    DO UPDATE SET
      quantity = cart_items.quantity + EXCLUDED.quantity

    WHERE cart_items.quantity + EXCLUDED.quantity <= (
      SELECT stock
      FROM product_variants
      WHERE product_id = EXCLUDED.product_id
        AND size = EXCLUDED.size
        AND color = EXCLUDED.color
    )

    RETURNING *
  `;

  if (!item) {
    throw new Error(
      "این محصول یا ترکیب سایز و رنگ موجود نیست یا موجودی کافی ندارد.",
    );
  }

  await sql`
    UPDATE carts
    SET updated_at = NOW()
    WHERE id = ${cartId}
  `;

  revalidatePath("/cart");

  return item;
}

// ========================================
// PUBLIC: GET CART
// ========================================

export async function getUserCart() {
  const user = await getCurrent();

  let cartId = null;

  if (user) {
    const [cart] = await sql`
      SELECT id
      FROM carts
      WHERE user_id = ${user.id}
        AND status = 'active'
      LIMIT 1
    `;

    cartId = cart?.id ?? null;
  } else {
    const cookieStore = await cookies();
    const token = cookieStore.get(GUEST_COOKIE)?.value;

    if (!isValidGuestToken(token)) {
      return [];
    }

    const tokenHash = hashToken(token);

    const [cart] = await sql`
      SELECT id
      FROM carts
      WHERE guest_token_hash = ${tokenHash}
        AND user_id IS NULL
        AND status = 'active'
      LIMIT 1
    `;

    cartId = cart?.id ?? null;
  }

  if (!cartId) {
    return [];
  }

  const items = await sql`
    SELECT
      ci.id,
      ci.product_id,
      ci.quantity,
      ci.size,
      ci.color,
      ci.created_at,

      p.name,
      p.slug,
      p.description,
      p.price,

      (
        SELECT pi.url
        FROM product_images pi
        WHERE pi.product_id = p.id
          AND pi.url IS NOT NULL
          AND TRIM(pi.url) <> ''
        ORDER BY pi.is_primary DESC, pi."position" ASC, pi.id ASC
        LIMIT 1
      ) AS image_url,

      COALESCE(images.images, '[]'::json) AS images,

      COALESCE(pv.stock, 0) AS stock

    FROM cart_items ci

    INNER JOIN products p
      ON p.id = ci.product_id

    INNER JOIN product_variants pv
      ON pv.product_id = ci.product_id
      AND pv.size = ci.size
      AND pv.color = ci.color

    LEFT JOIN LATERAL (
      SELECT
        json_agg(
          json_build_object(
            'id', pi.id,
            'url', pi.url,
            'alt', pi.alt,
            'is_primary', pi.is_primary,
            'position', pi."position"
          )
          ORDER BY pi.is_primary DESC, pi."position" ASC, pi.id ASC
        ) AS images

      FROM product_images pi
      WHERE pi.product_id = p.id
        AND pi.url IS NOT NULL
        AND TRIM(pi.url) <> ''

    ) images ON true

    WHERE ci.cart_id = ${cartId}

    ORDER BY ci.created_at DESC
  `;

  return items.map((item) => ({
    ...item,
    image_url: toLiaraUrl(item.image_url),
    images: Array.isArray(item.images)
      ? item.images.map((img) => ({
          ...img,
          url: toLiaraUrl(img.url),
        }))
      : [],
  }));
}

// ========================================
// PUBLIC: UPDATE CART ITEM
// ========================================

export async function updateCartItem(itemId, quantity) {
  const id = Number(itemId);

  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("Invalid item");
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new Error("Invalid quantity");
  }

  const cartId = await getCurrentCartId();

  const [item] = await sql`
    WITH locked_cart AS (
      SELECT id
      FROM carts
      WHERE id = ${cartId}
        AND status = 'active'
      FOR UPDATE
    )

    UPDATE cart_items ci

    SET quantity = ${quantity}

    FROM product_variants pv,
         locked_cart lc

    WHERE ci.id = ${id}
      AND ci.cart_id = lc.id

      AND pv.product_id = ci.product_id
      AND pv.size = ci.size
      AND pv.color = ci.color

      AND pv.stock >= ${quantity}

    RETURNING ci.id, ci.quantity
  `;

  if (!item) {
    throw new Error("محصول پیدا نشد یا موجودی کافی نیست.");
  }

  await sql`
    UPDATE carts
    SET updated_at = NOW()
    WHERE id = ${cartId}
  `;

  revalidatePath("/cart");

  return item;
}

// ========================================
// PUBLIC: REMOVE CART ITEM
// ========================================

export async function removeCartItem(itemId) {
  const id = Number(itemId);

  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("Invalid item");
  }

  const cartId = await getCurrentCartId();

  const [item] = await sql`
    WITH locked_cart AS (
      SELECT id
      FROM carts
      WHERE id = ${cartId}
        AND status = 'active'
      FOR UPDATE
    )

    DELETE FROM cart_items ci

    USING locked_cart lc

    WHERE ci.id = ${id}
      AND ci.cart_id = lc.id

    RETURNING ci.id
  `;

  if (!item) {
    throw new Error("Cart item not found");
  }

  await sql`
    UPDATE carts
    SET updated_at = NOW()
    WHERE id = ${cartId}
  `;

  revalidatePath("/cart");

  return {
    success: true,
  };
}
