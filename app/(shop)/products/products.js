import { sql } from "@/neon";

export async function getCategoriesForFilter() {
  return await sql`
    SELECT id, name, slug
    FROM categories
    ORDER BY name ASC
  `;
}

export async function getProducts({
  query = "",
  category = "",
  gender = "",
  minPrice = null,
  maxPrice = null,
  page = 1,
  limit = 12,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.max(1, Math.min(48, Number(limit) || 12));
  const offset = (safePage - 1) * safeLimit;

  const cleanQuery = query.trim();
  const searchPattern = cleanQuery ? `%${cleanQuery}%` : null;
  const cleanCategory = category.trim() || null;
  const cleanGender = gender.trim() || null;
  const minP =
    minPrice !== null && minPrice !== "" && !Number.isNaN(Number(minPrice))
      ? Number(minPrice)
      : null;
  const maxP =
    maxPrice !== null && maxPrice !== "" && !Number.isNaN(Number(maxPrice))
      ? Number(maxPrice)
      : null;

  // کوئری همزمان برای تعداد کل (برای صفحه‌بندی) و لیست محصولات همین صفحه
  const [countResult, products] = await Promise.all([
    sql`
      SELECT COUNT(DISTINCT p.id)::int AS total
      FROM products p
      JOIN brands b ON b.id = p.brand_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.is_active = TRUE
        AND (${cleanCategory}::text IS NULL OR c.slug = ${cleanCategory})
        AND (${cleanGender}::text IS NULL OR p.gender = ${cleanGender})
        AND (${minP}::numeric IS NULL OR p.price >= ${minP})
        AND (${maxP}::numeric IS NULL OR p.price <= ${maxP})
        AND (
          ${searchPattern}::text IS NULL
          OR p.name ILIKE ${searchPattern}
          OR p.slug ILIKE ${searchPattern}
          OR p.fit ILIKE ${searchPattern}
          OR b.name ILIKE ${searchPattern}
          OR c.name ILIKE ${searchPattern}
          OR c.slug ILIKE ${searchPattern}
          OR pv.color ILIKE ${searchPattern}
          OR pv.sku ILIKE ${searchPattern}
        )
    `,
    sql`
      SELECT
        p.id,
        p.slug,
        p.name,
        p.price,
        p.fit,
        p.gender,
        b.name AS brand_name,
        c.name AS category_name,
        COALESCE(
          SUM(pv.stock) FILTER (WHERE pv.is_active = TRUE),
          0
        )::INTEGER AS total_stock,
        (
          SELECT json_build_object(
            'url', pi.url,
            'alt', pi.alt
          )
          FROM product_images pi
          WHERE pi.product_id = p.id
            AND pi.is_primary = TRUE
          LIMIT 1
        ) AS image
      FROM products p
      JOIN brands b ON b.id = p.brand_id
      LEFT JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.is_active = TRUE
        AND (${cleanCategory}::text IS NULL OR c.slug = ${cleanCategory})
        AND (${cleanGender}::text IS NULL OR p.gender = ${cleanGender})
        AND (${minP}::numeric IS NULL OR p.price >= ${minP})
        AND (${maxP}::numeric IS NULL OR p.price <= ${maxP})
        AND (
          ${searchPattern}::text IS NULL
          OR p.name ILIKE ${searchPattern}
          OR p.slug ILIKE ${searchPattern}
          OR p.fit ILIKE ${searchPattern}
          OR b.name ILIKE ${searchPattern}
          OR c.name ILIKE ${searchPattern}
          OR c.slug ILIKE ${searchPattern}
          OR pv.color ILIKE ${searchPattern}
          OR pv.sku ILIKE ${searchPattern}
        )
      GROUP BY p.id, b.name, c.name
      ORDER BY p.created_at DESC
      LIMIT ${safeLimit}
      OFFSET ${offset}
    `,
  ]);

  const totalCount = countResult[0]?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / safeLimit));

  return {
    products: products.map((product) => ({
      ...product,
      images: product.image ? [product.image] : [],
    })),
    totalCount,
    totalPages,
    currentPage: safePage,
  };
}
