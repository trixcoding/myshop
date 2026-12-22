"use server";

import { sql } from "@/neon";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "default",
  endpoint: process.env.LIARA_ENDPOINT,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY,
    secretAccessKey: process.env.LIARA_SECRET_KEY,
  },
});

const allowedSizeTypes = ["alpha", "numeric", "shoe", "free", "none"];
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

// کمکی برای استخراج Key از روی URL کامل
function getKeyFromUrl(url) {
  if (!url) return null;
  const prefix = `${process.env.LIARA_ENDPOINT}/${process.env.LIARA_BUCKET_NAME}/`;
  if (url.startsWith(prefix)) {
    return url.slice(prefix.length);
  }
  return null;
}

export async function AddCategory(formData) {
  let uploadedKey = null;

  try {
    const categoryName = formData.get("categoryName");
    const slug = formData.get("slug");
    const sizeType = formData.get("sizeType");
    const imageFile = formData.get("image");

    const name = typeof categoryName === "string" ? categoryName.trim() : "";
    const cleanSlug = typeof slug === "string" ? slug.trim().toLowerCase() : "";

    if (
      !name ||
      name.length > 100 ||
      !cleanSlug ||
      cleanSlug.length > 150 ||
      !slugRegex.test(cleanSlug) ||
      !allowedSizeTypes.includes(sizeType)
    ) {
      return {
        success: false,
        message: "اطلاعات واردشده معتبر نیست.",
      };
    }

    let imageUrl = null;

    // آپلود تصویر در صورت انتخاب شدن
    if (imageFile instanceof File && imageFile.size > 0) {
      if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
        return {
          success: false,
          message: "فرمت تصویر معتبر نیست. (JPG, PNG, WebP, AVIF)",
        };
      }

      if (imageFile.size > MAX_IMAGE_SIZE) {
        return {
          success: false,
          message: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد.",
        };
      }

      const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const key = `categories/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
      const buffer = Buffer.from(await imageFile.arrayBuffer());

      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.LIARA_BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: imageFile.type,
        }),
      );

      uploadedKey = key;
      imageUrl = `${process.env.LIARA_ENDPOINT}/${process.env.LIARA_BUCKET_NAME}/${key}`;
    }

    const categories = await sql`
      INSERT INTO categories (
        name,
        slug,
        size_type,
        "imageUrl"
      )
      VALUES (
        ${name},
        ${cleanSlug},
        ${sizeType},
        ${imageUrl}
      )
      RETURNING id, name, slug, size_type, "imageUrl"
    `;

    revalidatePath("/panel/categories");

    return {
      success: true,
      message: "دسته‌بندی با موفقیت ثبت شد.",
      category: categories[0],
    };
  } catch (error) {
    // پاک کردن تصویر آپلودشده در صورت بروز خطا در دیتابیس
    if (uploadedKey) {
      await s3
        .send(
          new DeleteObjectCommand({
            Bucket: process.env.LIARA_BUCKET_NAME,
            Key: uploadedKey,
          }),
        )
        .catch(() => {});
    }

    if (error.code === "23505") {
      return {
        success: false,
        message: "این نام یا Slug قبلاً ثبت شده است.",
      };
    }

    console.error("AddCategory Error:", error);

    return {
      success: false,
      message: "خطا در ثبت دسته‌بندی.",
    };
  }
}

export async function getCategories() {
  const categories = await sql`
    SELECT id, name, slug, size_type, "imageUrl"
    FROM categories
    ORDER BY id DESC
  `;

  return categories || [];
}

export async function deleteCategories(id) {
  try {
    if (!id || typeof id !== "string") {
      return {
        success: false,
        message: "شناسه دسته‌بندی معتبر نیست.",
      };
    }

    const categories = await sql`
      DELETE FROM categories
      WHERE id = ${id}
      RETURNING id, "imageUrl"
    `;

    if (categories.length === 0) {
      return {
        success: false,
        message: "دسته‌بندی موردنظر پیدا نشد.",
      };
    }

    // حذف تصویر از باکت لیارا در صورت وجود
    const key = getKeyFromUrl(categories[0].imageUrl);
    if (key) {
      await s3
        .send(
          new DeleteObjectCommand({
            Bucket: process.env.LIARA_BUCKET_NAME,
            Key: key,
          }),
        )
        .catch((err) => console.error("S3 Delete Error:", err));
    }

    revalidatePath("/panel/categories");

    return {
      success: true,
      message: "دسته‌بندی با موفقیت حذف شد.",
      id: categories[0].id,
    };
  } catch (error) {
    console.error("Delete Category Error:", error);

    if (error.code === "23503") {
      return {
        success: false,
        message:
          "این دسته‌بندی به محصولات یا اطلاعات دیگری متصل است و قابل حذف نیست.",
      };
    }

    return {
      success: false,
      message: "خطا در حذف دسته‌بندی.",
    };
  }
}
export async function getCategoryById(id) {
  if (!id || typeof id !== "string") return null;

  const categories = await sql`
    SELECT id, name, slug, size_type, "imageUrl"
    FROM categories
    WHERE id = ${id}
    LIMIT 1
  `;

  return categories[0] || null;
}

export async function updateCategory(formData) {
  let newUploadedKey = null;

  try {
    const id = formData.get("id");
    const categoryName = formData.get("categoryName");
    const slug = formData.get("slug");
    const sizeType = formData.get("sizeType");
    const imageFile = formData.get("image");
    const removeImage = formData.get("removeImage") === "true";

    const name = typeof categoryName === "string" ? categoryName.trim() : "";
    const cleanSlug = typeof slug === "string" ? slug.trim().toLowerCase() : "";

    if (
      !id ||
      typeof id !== "string" ||
      !name ||
      name.length > 100 ||
      !cleanSlug ||
      cleanSlug.length > 150 ||
      !slugRegex.test(cleanSlug) ||
      !allowedSizeTypes.includes(sizeType)
    ) {
      return {
        success: false,
        message: "اطلاعات واردشده معتبر نیست.",
      };
    }

    // گرفتن اطلاعات فعلی دسته‌بندی برای مدیریت عکس قبلی
    const existing = await getCategoryById(id);
    if (!existing) {
      return {
        success: false,
        message: "دسته‌بندی موردنظر پیدا نشد.",
      };
    }

    let finalImageUrl = existing.imageUrl;
    let oldKeyToDelete = null;

    // حالت اول: عکس جدید انتخاب شده (جایگزینی)
    if (imageFile instanceof File && imageFile.size > 0) {
      if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
        return {
          success: false,
          message: "فرمت تصویر معتبر نیست. (JPG, PNG, WebP, AVIF)",
        };
      }

      if (imageFile.size > MAX_IMAGE_SIZE) {
        return {
          success: false,
          message: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد.",
        };
      }

      const ext = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const key = `categories/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
      const buffer = Buffer.from(await imageFile.arrayBuffer());

      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.LIARA_BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: imageFile.type,
        }),
      );

      newUploadedKey = key;
      finalImageUrl = `${process.env.LIARA_ENDPOINT}/${process.env.LIARA_BUCKET_NAME}/${key}`;

      // عکس قبلی باید بعد از آپدیت موفق دیتابیس از باکت پاک شود
      oldKeyToDelete = getKeyFromUrl(existing.imageUrl);
    }
    // حالت دوم: کاربر روی حذف عکس فعلی زده و عکس جدیدی انتخاب نکرده
    else if (removeImage) {
      finalImageUrl = null;
      oldKeyToDelete = getKeyFromUrl(existing.imageUrl);
    }

    const updated = await sql`
      UPDATE categories
      SET
        name = ${name},
        slug = ${cleanSlug},
        size_type = ${sizeType},
        "imageUrl" = ${finalImageUrl}
      WHERE id = ${id}
      RETURNING id, name, slug, size_type, "imageUrl"
    `;

    // پس از موفقیت در دیتابیس، عکس قبلی را از باکت پاک کن
    if (oldKeyToDelete) {
      await s3
        .send(
          new DeleteObjectCommand({
            Bucket: process.env.LIARA_BUCKET_NAME,
            Key: oldKeyToDelete,
          }),
        )
        .catch((err) => console.error("S3 Old Image Delete Error:", err));
    }

    revalidatePath("/panel/categories");
    revalidatePath(`/panel/categories/edit/${id}`);
    revalidatePath("/");

    return {
      success: true,
      message: "دسته‌بندی با موفقیت ویرایش شد.",
      category: updated[0],
    };
  } catch (error) {
    // اگر آپدیت دیتابیس خطا داد، عکس جدیدی که همین الان آپلود شده را پاک کن
    if (newUploadedKey) {
      await s3
        .send(
          new DeleteObjectCommand({
            Bucket: process.env.LIARA_BUCKET_NAME,
            Key: newUploadedKey,
          }),
        )
        .catch(() => {});
    }

    if (error.code === "23505") {
      return {
        success: false,
        message: "این نام یا Slug قبلاً ثبت شده است.",
      };
    }

    console.error("UpdateCategory Error:", error);

    return {
      success: false,
      message: "خطا در ویرایش دسته‌بندی.",
    };
  }
}
