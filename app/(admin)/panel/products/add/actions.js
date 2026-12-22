"use server";

import "server-only";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { sql } from "@/neon";

// ==========================================
// S3 (Liara) Client
// ==========================================

const s3 = new S3Client({
  region: "default",
  endpoint: process.env.LIARA_ENDPOINT,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY,
    secretAccessKey: process.env.LIARA_SECRET_KEY,
  },
});

const MAX_IMAGES = 8;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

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

function textValue(formData, name, maxLength = 5000) {
  const value = formData.get(name);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function isPositiveInteger(value) {
  return /^\d+$/.test(value) && BigInt(value) > 0n;
}

function isValidOptionalInteger(value) {
  return value === "" || isPositiveInteger(value);
}

function createSlug(name) {
  const base = name
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

  return `${base || "product"}-${randomUUID().slice(0, 8)}`;
}

function parseVariants(value) {
  try {
    const variants = JSON.parse(value);
    if (!Array.isArray(variants)) return null;
    return variants;
  } catch {
    return null;
  }
}

function getCareInstructions(formData) {
  const washingMethod = textValue(formData, "washingMethod", 30);
  const washingTemperature = textValue(formData, "washingTemperature", 30);
  const dryingMethod = textValue(formData, "dryingMethod", 30);
  const ironingMethod = textValue(formData, "ironingMethod", 30);

  if (washingMethod && !WASHING_METHODS.includes(washingMethod)) return null;
  if (washingTemperature && !WASHING_TEMPERATURES.includes(washingTemperature))
    return null;
  if (dryingMethod && !DRYING_METHODS.includes(dryingMethod)) return null;
  if (ironingMethod && !IRONING_METHODS.includes(ironingMethod)) return null;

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

function error(message) {
  return { success: false, message };
}

// ==========================================
// Helper: Upload & Cleanup S3 Images
// ==========================================

async function uploadProductImages(files) {
  const uploadedKeys = [];

  try {
    const results = await Promise.all(
      files.map(async (file, index) => {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        // آپلود در پوشه products با نام یکتا
        const key = `products/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;

        const buffer = Buffer.from(await file.arrayBuffer());

        await s3.send(
          new PutObjectCommand({
            Bucket: process.env.LIARA_BUCKET_NAME,
            Key: key,
            Body: buffer,
            ContentType: file.type,
          }),
        );

        uploadedKeys.push(key);

        const url = `${process.env.LIARA_ENDPOINT}/${process.env.LIARA_BUCKET_NAME}/${key}`;

        return {
          url,
          position: index,
          is_primary: index === 0,
        };
      }),
    );

    return { images: results, uploadedKeys };
  } catch (err) {
    // اگر یکی از عکس‌ها خطا داد، آن‌هایی که آپلود شده را پاک کن
    await cleanupUploadedImages(uploadedKeys);
    throw err;
  }
}

async function cleanupUploadedImages(keys) {
  if (!keys || keys.length === 0) return;

  await Promise.allSettled(
    keys.map((key) =>
      s3.send(
        new DeleteObjectCommand({
          Bucket: process.env.LIARA_BUCKET_NAME,
          Key: key,
        }),
      ),
    ),
  );
}

// ==========================================
// Main Action
// ==========================================

export async function createProductAction(prevState, formData) {
  let uploadedKeys = [];

  try {
    // -----------------------------
    // 1. Read basic information
    // -----------------------------
    const name = textValue(formData, "name", 200);
    const brandId = textValue(formData, "brandId", 30);
    const categoryId = textValue(formData, "categoryId", 30);
    const gender = textValue(formData, "gender", 20);
    const color = textValue(formData, "color", 50);

    const price = textValue(formData, "price", 30);
    const compareAtPrice = textValue(formData, "compareAtPrice", 30);

    const description = textValue(formData, "description");
    const about = textValue(formData, "about");
    const fit = textValue(formData, "fit", 30) || "regular";

    // -----------------------------
    // 2. Validate basic information
    // -----------------------------
    if (!name) return error("نام محصول را وارد کنید.");
    if (!isPositiveInteger(brandId))
      return error("برند انتخاب‌شده معتبر نیست.");
    if (!isPositiveInteger(categoryId))
      return error("دسته‌بندی انتخاب‌شده معتبر نیست.");
    if (!GENDERS.includes(gender)) return error("جنسیت محصول معتبر نیست.");
    if (!color) return error("رنگ محصول را وارد کنید.");
    if (!isPositiveInteger(price))
      return error("قیمت فروش باید عدد صحیح و بیشتر از صفر باشد.");
    if (!isValidOptionalInteger(compareAtPrice))
      return error("قیمت قبل از تخفیف معتبر نیست.");
    if (compareAtPrice && BigInt(compareAtPrice) <= BigInt(price)) {
      return error("قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد.");
    }
    if (!FITS.includes(fit)) return error("قواره محصول معتبر نیست.");

    const MAX_BIGINT = 9223372036854775807n;
    if (
      BigInt(price) > MAX_BIGINT ||
      (compareAtPrice && BigInt(compareAtPrice) > MAX_BIGINT)
    ) {
      return error("مبلغ واردشده بیش از محدوده مجاز است.");
    }

    // -----------------------------
    // 3. Validate brand and category
    // -----------------------------
    const [brandResult, categoryResult] = await Promise.all([
      sql`SELECT id FROM brands WHERE id = ${brandId} LIMIT 1`,
      sql`SELECT id, size_type FROM categories WHERE id = ${categoryId} LIMIT 1`,
    ]);

    if (!brandResult[0]) return error("برند انتخاب‌شده در دیتابیس وجود ندارد.");
    const category = categoryResult[0];
    if (!category) return error("دسته‌بندی انتخاب‌شده در دیتابیس وجود ندارد.");

    // -----------------------------
    // 4. Validate variants
    // -----------------------------
    const variants = parseVariants(textValue(formData, "variants", 20000));
    if (!variants || variants.length === 0)
      return error("حداقل یک سایز برای محصول انتخاب کنید.");
    if (variants.length > 10)
      return error("تعداد سایزهای انتخاب‌شده معتبر نیست.");

    const sizeType = category.size_type || "alpha";
    const availableSizes = SIZE_PROFILES[sizeType];
    if (!availableSizes) return error("نوع سایزبندی دسته‌بندی تعریف نشده است.");

    const usedSizes = new Set();
    const normalizedVariants = [];

    for (const variant of variants) {
      const size = String(variant.size || "").trim();
      const sku = String(variant.sku || "").trim();
      const stock = Number(variant.stock);

      if (!availableSizes.includes(size))
        return error(`سایز ${size} برای این دسته‌بندی معتبر نیست.`);
      if (usedSizes.has(size))
        return error("یک سایز را نمی‌توانید دوبار انتخاب کنید.");
      if (!Number.isSafeInteger(stock) || stock < 0 || stock > 2147483647) {
        return error(`موجودی سایز ${size} معتبر نیست.`);
      }
      if (sku.length > 100)
        return error(`SKU سایز ${size} بیش از حد طولانی است.`);

      usedSizes.add(size);
      normalizedVariants.push({ size, sku, stock });
    }

    // -----------------------------
    // 5. Read & validate images
    // -----------------------------
    const imageFiles = formData
      .getAll("images")
      .filter((item) => item instanceof File && item.size > 0);

    if (imageFiles.length > MAX_IMAGES) {
      return error(`حداکثر ${MAX_IMAGES} تصویر می‌توانید آپلود کنید.`);
    }

    for (const file of imageFiles) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return error("فرمت یکی از تصاویر مجاز نیست.");
      }
      if (file.size > MAX_IMAGE_SIZE) {
        return error("حجم هر تصویر نباید بیشتر از ۵ مگابایت باشد.");
      }
    }

    // -----------------------------
    // 6. Care instructions
    // -----------------------------
    const careInstructions = getCareInstructions(formData);
    if (!careInstructions)
      return error("اطلاعات شست‌وشو و نگهداری معتبر نیست.");

    // -----------------------------
    // 7. Generate slug and SKU
    // -----------------------------
    const slug = createSlug(name);

    const variantsWithSku = normalizedVariants.map((variant) => ({
      ...variant,
      sku: variant.sku || `${slug}-${variant.size.toLowerCase()}`,
    }));

    const skuSet = new Set();
    for (const variant of variantsWithSku) {
      const normalizedSku = variant.sku.trim().toLowerCase();
      if (skuSet.has(normalizedSku))
        return error("SKU سایزها نباید تکراری باشد.");
      skuSet.add(normalizedSku);
    }

    // -----------------------------
    // 8. Upload images to Liara Bucket (/products)
    // -----------------------------
    let imagesToInsert = [];

    if (imageFiles.length > 0) {
      const uploadResult = await uploadProductImages(imageFiles);
      imagesToInsert = uploadResult.images;
      uploadedKeys = uploadResult.uploadedKeys;
    } else {
      // تصویر پیش‌فرض در صورت انتخاب نشدن عکس
      imagesToInsert = [{ url: "/1.jpg", position: 0, is_primary: true }];
    }

    // -----------------------------
    // 9. Atomic database insert
    // -----------------------------
    const result = await sql`
      WITH new_product AS (
        INSERT INTO products (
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
        )
        VALUES (
          ${slug},
          ${name},
          ${brandId},
          ${categoryId},
          ${description || null},
          ${about || null},
          ${fit},
          ${price},
          ${compareAtPrice || null},
          ${gender},
          ${JSON.stringify(careInstructions)}::jsonb
        )
        RETURNING id
      ),

      new_variants AS (
        INSERT INTO product_variants (
          product_id,
          color,
          size,
          sku,
          stock
        )
        SELECT
          p.id,
          ${color},
          v.size,
          v.sku,
          v.stock
        FROM new_product p
        CROSS JOIN jsonb_to_recordset(
          ${JSON.stringify(variantsWithSku)}::jsonb
        ) AS v(
          size text,
          sku text,
          stock integer
        )
        RETURNING id
      ),

      new_images AS (
        INSERT INTO product_images (
          product_id,
          url,
          alt,
          position,
          is_primary
        )
        SELECT
          p.id,
          img.url,
          ${name},
          img.position,
          img.is_primary
        FROM new_product p
        CROSS JOIN jsonb_to_recordset(
          ${JSON.stringify(imagesToInsert)}::jsonb
        ) AS img(
          url text,
          position integer,
          is_primary boolean
        )
        RETURNING id
      )

      SELECT id
      FROM new_product
    `;

    if (!result[0]?.id) {
      await cleanupUploadedImages(uploadedKeys);
      return error("ثبت محصول انجام نشد.");
    }

    // -----------------------------
    // 10. Revalidate pages
    // -----------------------------
    revalidatePath("/panel/products");
    revalidatePath("/");

    return {
      success: true,
      message: "محصول با موفقیت ثبت شد.",
      productId: String(result[0].id),
    };
  } catch (err) {
    // در صورت خطای دیتابیس، عکس‌های آپلودشده در این درخواست را پاک کن
    await cleanupUploadedImages(uploadedKeys);

    console.error("CREATE_PRODUCT_ERROR:", err);

    return error(
      "خطایی هنگام ثبت محصول رخ داد. لطفاً اطلاعات را بررسی و دوباره تلاش کنید.",
    );
  }
}
