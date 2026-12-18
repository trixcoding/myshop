"use server";

import { sql } from "@/neon";
import { revalidatePath } from "next/cache";

const allowedSizeTypes = ["alpha", "numeric", "shoe", "free", "none"];

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function AddCategory({ categoryName, slug, sizeType }) {
  try {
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

    const categories = await sql`
      INSERT INTO categories (
        name,
        slug,
        size_type
      )
      VALUES (
        ${name},
        ${cleanSlug},
        ${sizeType}
      )
      RETURNING id, name, slug, size_type
    `;

    revalidatePath("/panel/categories");

    return {
      success: true,
      message: "دسته‌بندی با موفقیت ثبت شد.",
      category: categories[0],
    };
  } catch (error) {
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
    SELECT id, name, slug, size_type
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
      RETURNING id
    `;

    if (categories.length === 0) {
      return {
        success: false,
        message: "دسته‌بندی موردنظر پیدا نشد.",
      };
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
