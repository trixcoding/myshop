
"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { sql } from "@/neon";

const SIZE_PROFILES = {
  alpha: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
  numeric: ["28", "30", "32", "34", "36", "38", "40", "42"],
  shoe: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
  free: ["FREE"],
  none: ["ONE_SIZE"],
};

const GENDERS = ["men", "women", "unisex"];

const FITS = ["oversized", "regular", "slim", "relaxed"];

const WASHING_METHODS = ["machine", "hand", "dry-clean", "no-wash"];

const WASHING_TEMPERATURES = ["cold", "30", "40", "60"];

const DRYING_METHODS = ["shade", "flat", "hanger", "machine", "none"];

const IRONING_METHODS = ["low", "medium", "high", "inside-out", "no-iron"];

const MAX_BIGINT = 9223372036854775807n;
const MAX_STOCK = 2147483647;

// ==================================================
// HELPERS
// ==================================================

function textValue(formData, name, maxLength = 5000) {
  const value = formData.get(name);

  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maxLength);
}

function isPositiveInteger(value) {
  if (!/^\d+$/.test(String(value))) {
    return false;
  }

  try {
    const number = BigInt(value);

    return number > 0n && number <= MAX_BIGINT;
  } catch {
    return false;
  }
}

function isValidOptionalInteger(value) {
  return value === "" || isPositiveInteger(value);
}

function error(message) {
  return {
    success: false,
    message,
  };
}

function parseVariants(value) {
  try {
    const parsed = JSON.parse(value);

    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getCareInstructions(formData) {
  const washingMethod = textValue(formData, "washingMethod", 30);

  const washingTemperature = textValue(
    formData,
    "washingTemperature",
    30,
  );

  const dryingMethod = textValue(formData, "dryingMethod", 30);

  const ironingMethod = textValue(formData, "ironingMethod", 30);

  if (
    (washingMethod && !WASHING_METHODS.includes(washingMethod)) ||
    (washingTemperature &&
      !WASHING_TEMPERATURES.includes(washingTemperature)) ||
    (dryingMethod && !DRYING_METHODS.includes(dryingMethod)) ||
    (ironingMethod && !IRONING_METHODS.includes(ironingMethod))
  ) {
    return null;
  }

  return {
    washingMethod,
    washingTemperature,
    dryingMethod,
    ironingMethod,
    careDos: textValue(formData, "careDos", 2000),
    careDonts: textValue(formData, "careDonts", 2000),
    careNotes: textValue(formData, "careNotes", 2000),
  };
}

// ==================================================
// GET PRODUCT FOR EDIT
// ==================================================

export async function getProductForEdit(id) {
  if (!isPositiveInteger(String(id))) {
    return null;
  }

  try {
    const [products, variants, images] = await Promise.all([
      sql`
        SELECT
          id,
          slug,
          name,
          brand_id,
          category_id,
          description,
          about,
          fit,
          price,
          compare_at_price,
          gender,
          care_instructions
        FROM products
        WHERE id = ${id}
        LIMIT 1
      `,

      sql`
        SELECT
          id,
          color,
          size,
          sku,
          stock,
          is_active
        FROM product_variants
        WHERE product_id = ${id}
        ORDER BY id ASC
      `,

      sql`
        SELECT
          id,
          url,
          alt,
          position,
          is_primary
        FROM product_images
        WHERE product_id = ${id}
        ORDER BY position ASC, id ASC
      `,
    ]);

    if (!products[0]) {
      return null;
    }

    const product = products[0];

    return {
      ...product,

      id: String(product.id),

      brand_id: String(product.brand_id),

      category_id: String(product.category_id),

      price: String(product.price),

      compare_at_price:
        product.compare_at_price == null
          ? ""
          : String(product.compare_at_price),

      care_instructions: product.care_instructions || {},

      variants: variants.map((variant) => ({
        id: String(variant.id),
        size: variant.size,
        color: variant.color,
        sku: variant.sku || "",
        stock: Number(variant.stock),
        is_active: variant.is_active,
      })),

      images: images.map((image) => ({
        id: String(image.id),
        url: image.url,
        alt: image.alt || "",
        position: image.position,
        is_primary: image.is_primary,
      })),
    };
  } catch (err) {
    console.error("GET_PRODUCT_FOR_EDIT_ERROR:", err);

    throw new Error("دریافت اطلاعات محصول ناموفق بود.");
  }
}

// ==================================================
// UPDATE PRODUCT ACTION
// ==================================================

export async function updateProductAction(prevState, formData) {
  try {
    // ----------------------------------------------
    // 1. BASIC INFORMATION
    // ----------------------------------------------

    const id = textValue(formData, "productId", 30);

    const name = textValue(formData, "name", 200);

    const brandId = textValue(formData, "brandId", 30);

    const categoryId = textValue(formData, "categoryId", 30);

    const gender = textValue(formData, "gender", 20);

    const color = textValue(formData, "color", 50);

    const price = textValue(formData, "price", 30);

    const compareAtPrice = textValue(
      formData,
      "compareAtPrice",
      30,
    );

    const description = textValue(formData, "description");

    const about = textValue(formData, "about");

    const fit = textValue(formData, "fit", 30) || "regular";

    // ----------------------------------------------
    // 2. BASIC VALIDATION
    // ----------------------------------------------

    if (!isPositiveInteger(id)) {
      return error("شناسه محصول معتبر نیست.");
    }

    if (!name) {
      return error("نام محصول را وارد کنید.");
    }

    if (!isPositiveInteger(brandId)) {
      return error("برند انتخاب‌شده معتبر نیست.");
    }

    if (!isPositiveInteger(categoryId)) {
      return error("دسته‌بندی انتخاب‌شده معتبر نیست.");
    }

    if (!GENDERS.includes(gender)) {
      return error("جنسیت محصول معتبر نیست.");
    }

    if (!color) {
      return error("رنگ محصول را وارد کنید.");
    }

    if (!isPositiveInteger(price)) {
      return error("قیمت فروش معتبر نیست.");
    }

    if (!isValidOptionalInteger(compareAtPrice)) {
      return error("قیمت قبل از تخفیف معتبر نیست.");
    }

    if (
      compareAtPrice &&
      BigInt(compareAtPrice) <= BigInt(price)
    ) {
      return error(
        "قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد.",
      );
    }

    if (
      BigInt(price) > MAX_BIGINT ||
      (compareAtPrice && BigInt(compareAtPrice) > MAX_BIGINT)
    ) {
      return error("مبلغ واردشده بیش از محدوده مجاز است.");
    }

    if (!FITS.includes(fit)) {
      return error("قواره محصول معتبر نیست.");
    }

    // ----------------------------------------------
    // 3. CHECK DATABASE REFERENCES
    // ----------------------------------------------

    const [brandResult, categoryResult, productResult] =
      await Promise.all([
        sql`
          SELECT id
          FROM brands
          WHERE id = ${brandId}
          LIMIT 1
        `,

        sql`
          SELECT
            id,
            size_type
          FROM categories
          WHERE id = ${categoryId}
          LIMIT 1
        `,

        sql`
          SELECT
            id,
            slug
          FROM products
          WHERE id = ${id}
          LIMIT 1
        `,
      ]);

    if (!productResult[0]) {
      return error("محصول موردنظر پیدا نشد.");
    }

    if (!brandResult[0]) {
      return error("برند موردنظر وجود ندارد.");
    }

    const category = categoryResult[0];

    if (!category) {
      return error("دسته‌بندی موردنظر وجود ندارد.");
    }

    // ----------------------------------------------
    // 4. VALIDATE CATEGORY SIZE PROFILE
    // ----------------------------------------------

    const sizeType = category.size_type || "alpha";

    const availableSizes = SIZE_PROFILES[sizeType];

    if (!availableSizes) {
      return error("نوع سایزبندی دسته‌بندی معتبر نیست.");
    }

    // ----------------------------------------------
    // 5. PARSE VARIANTS
    // ----------------------------------------------

    const variantsInput = textValue(
      formData,
      "variants",
      20000,
    );

    const variants = parseVariants(variantsInput);

    if (!variants || variants.length === 0) {
      return error("حداقل یک سایز انتخاب کنید.");
    }

    if (variants.length > availableSizes.length) {
      return error("تعداد سایزهای انتخاب‌شده معتبر نیست.");
    }

    const usedSizes = new Set();

    const usedSkus = new Set();

    const normalizedVariants = [];

    for (const variant of variants) {
      if (
        !variant ||
        typeof variant !== "object" ||
        Array.isArray(variant)
      ) {
        return error("اطلاعات یکی از سایزها معتبر نیست.");
      }

      const size = String(variant.size || "").trim();

      const sku = String(variant.sku || "").trim();

      if (!size || !availableSizes.includes(size)) {
        return error(`سایز ${size || "نامشخص"} معتبر نیست.`);
      }

      if (usedSizes.has(size)) {
        return error("سایز تکراری مجاز نیست.");
      }

      if (
        variant.stock === "" ||
        variant.stock === null ||
        variant.stock === undefined
      ) {
        return error(`موجودی سایز ${size} را وارد کنید.`);
      }

      const stock = Number(variant.stock);

      if (
        !Number.isSafeInteger(stock) ||
        stock < 0 ||
        stock > MAX_STOCK
      ) {
        return error(`موجودی سایز ${size} معتبر نیست.`);
      }

      if (sku.length > 100) {
        return error(`SKU سایز ${size} بیش از حد طولانی است.`);
      }

      const variantId =
        variant.id == null || variant.id === ""
          ? null
          : String(variant.id);

      if (
        variantId !== null &&
        !isPositiveInteger(variantId)
      ) {
        return error("شناسه Variant معتبر نیست.");
      }

      usedSizes.add(size);

      normalizedVariants.push({
        id: variantId,
        size,
        sku,
        stock,
      });
    }

    // ----------------------------------------------
    // 6. GENERATE SKU
    // ----------------------------------------------

    const slug = productResult[0].slug;

    const variantsWithSku = normalizedVariants.map(
      (variant) => ({
        ...variant,

        sku:
          variant.sku ||
          `${slug}-${variant.size.toLowerCase()}`,
      }),
    );

    for (const variant of variantsWithSku) {
      const normalizedSku = variant.sku.toLowerCase();

      if (usedSkus.has(normalizedSku)) {
        return error("SKU سایزها نباید تکراری باشند.");
      }

      usedSkus.add(normalizedSku);
    }

    // ----------------------------------------------
    // 7. VALIDATE VARIANT OWNERSHIP
    // ----------------------------------------------

    const submittedIds = variantsWithSku
      .map((variant) => variant.id)
      .filter(Boolean);

    if (
      new Set(submittedIds).size !== submittedIds.length
    ) {
      return error("شناسه Variant تکراری است.");
    }

    if (submittedIds.length > 0) {
      const existingVariants = await sql`
        SELECT id
        FROM product_variants
        WHERE product_id = ${id}
      `;

      const ownedIds = new Set(
        existingVariants.map((variant) => String(variant.id)),
      );

      const hasUnauthorizedVariant = submittedIds.some(
        (variantId) => !ownedIds.has(variantId),
      );

      if (hasUnauthorizedVariant) {
        return error(
          "دسترسی به یکی از سایزهای ارسالی مجاز نیست.",
        );
      }
    }

    // ----------------------------------------------
    // 8. CARE INSTRUCTIONS
    // ----------------------------------------------

    const careInstructions = getCareInstructions(formData);

    if (!careInstructions) {
      return error("اطلاعات شست‌وشو معتبر نیست.");
    }

    // ----------------------------------------------
    // 9. PREPARE JSON PAYLOAD
    // ----------------------------------------------

    const variantsPayload = JSON.stringify(
      variantsWithSku,
    );

    const carePayload = JSON.stringify(careInstructions);

    // ----------------------------------------------
    // 10. ATOMIC DATABASE UPDATE
    // ----------------------------------------------

    const result = await sql`
      WITH

      updated_product AS (
        UPDATE products
        SET
          name = ${name},
          brand_id = ${brandId},
          category_id = ${categoryId},
          description = ${description || null},
          about = ${about || null},
          fit = ${fit},
          price = ${price},
          compare_at_price = ${compareAtPrice || null},
          gender = ${gender},
          care_instructions = ${carePayload}::jsonb

        WHERE id = ${id}

        RETURNING id
      ),

      variant_payload AS MATERIALIZED (
        SELECT *
        FROM jsonb_to_recordset(
          ${variantsPayload}::jsonb
        ) AS v(
          id text,
          size text,
          sku text,
          stock integer
        )
      ),

      updated_variants AS (
        UPDATE product_variants AS pv

        SET
          color = ${color},
          size = v.size,
          sku = v.sku,
          stock = v.stock,
          is_active = TRUE

        FROM variant_payload AS v

        INNER JOIN updated_product AS p
          ON TRUE

        WHERE
          v.id IS NOT NULL
          AND pv.id = v.id::bigint
          AND pv.product_id = p.id

        RETURNING pv.id
      ),

      deactivated_variants AS (
        UPDATE product_variants AS pv

        SET is_active = FALSE

        WHERE
          pv.product_id = (
            SELECT id
            FROM updated_product
          )

          AND NOT EXISTS (
            SELECT 1
            FROM variant_payload AS v
            WHERE
              v.id IS NOT NULL
              AND v.id::bigint = pv.id
          )

        RETURNING pv.id
      ),

      inserted_variants AS (
        INSERT INTO product_variants (
          product_id,
          color,
          size,
          sku,
          stock,
          is_active
        )

        SELECT
          p.id,
          ${color},
          v.size,
          v.sku,
          v.stock,
          TRUE

        FROM updated_product AS p

        CROSS JOIN variant_payload AS v

        WHERE v.id IS NULL

        RETURNING id
      )

      SELECT id
      FROM updated_product
    `;

    if (!result[0]?.id) {
      return error("ویرایش محصول انجام نشد.");
    }

    // ----------------------------------------------
    // 11. CACHE REVALIDATION
    // ----------------------------------------------

    revalidatePath("/panel/products");

    revalidatePath(`/panel/products/edit/${id}`);

    revalidatePath("/");

    return {
      success: true,
      message: "محصول با موفقیت ویرایش شد.",
      productId: String(result[0].id),
    };
  } catch (err) {
    console.error("UPDATE_PRODUCT_ERROR:", err);

    return error(
      "خطایی هنگام ویرایش محصول رخ داد. لطفاً اطلاعات را بررسی کنید.",
    );
  }
}
