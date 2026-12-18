
"use server";

import { sql } from "@/neon";
import { revalidatePath } from "next/cache";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ========================================
// Add Brand
// ========================================

export async function addBrand({ name, slug }) {
  try {
    const cleanName =
      typeof name === "string" ? name.trim() : "";

    const cleanSlug =
      typeof slug === "string"
        ? slug.trim().toLowerCase()
        : "";

    if (
      !cleanName ||
      cleanName.length > 100 ||
      !cleanSlug ||
      cleanSlug.length > 150 ||
      !slugRegex.test(cleanSlug)
    ) {
      return {
        success: false,
        message: "اطلاعات واردشده معتبر نیست.",
      };
    }

    const brands = await sql`
      INSERT INTO brands (name, slug)
      VALUES (${cleanName}, ${cleanSlug})
      RETURNING id, name, slug
    `;

    revalidatePath("/panel/brands");

    return {
      success: true,
      message: "برند با موفقیت ثبت شد.",
      brand: brands[0],
    };
  } catch (error) {
    if (error.code === "23505") {
      return {
        success: false,
        message: "این Slug قبلاً ثبت شده است.",
      };
    }

    console.error("Add Brand Error:", error);

    return {
      success: false,
      message: "خطا در ثبت برند.",
    };
  }
}

// ========================================
// Get Brands
// ========================================

export async function getBrands() {
  const brands = await sql`
    SELECT id, name, slug
    FROM brands
    ORDER BY id DESC
  `;

  return brands || [];
}

// ========================================
// Delete Brand
// ========================================

export async function deleteBrand(id) {
  try {
    if (!id || !/^\d+$/.test(String(id))) {
      return {
        success: false,
        message: "شناسه برند معتبر نیست.",
      };
    }

    const brands = await sql`
      DELETE FROM brands
      WHERE id = ${id}
      RETURNING id
    `;

    if (!brands.length) {
      return {
        success: false,
        message: "برند موردنظر پیدا نشد.",
      };
    }

    revalidatePath("/panel/brands");

    return {
      success: true,
      message: "برند با موفقیت حذف شد.",
    };
  } catch (error) {
    console.error("Delete Brand Error:", error);

    if (error.code === "23503") {
      return {
        success: false,
        message: "این برند به محصولات متصل است و قابل حذف نیست.",
      };
    }

    return {
      success: false,
      message: "خطا در حذف برند.",
    };
  }
}
