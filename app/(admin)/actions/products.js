import "server-only";
import { sql } from "@/neon";

const SORT_OPTIONS = [
  "newest",
  "oldest",
  "price_asc",
  "price_desc",
  "name_asc",
  "name_desc",
];

function parseId(value) {
  const number = Number(value);

  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

function parsePrice(value) {
  if (value === "" || value == null) return null;

  const number = Number(value);

  return Number.isFinite(number) && number >= 0 ? number : null;
}

export async function getProducts(filters = {}) {
  const {
    search = "",
    brand = "",
    category = "",
    status = "all",
    stock = "all",
    minPrice = "",
    maxPrice = "",
    sort = "newest",
    page = 1,
    limit = 20,
  } = filters;

  const searchValue = String(search).trim().slice(0, 100);

  const brandId = parseId(brand);
  const categoryId = parseId(category);

  const min = parsePrice(minPrice);
  const max = parsePrice(maxPrice);

  const validStatus = ["active", "inactive"].includes(status) ? status : "all";

  const validStock = ["in_stock", "out_of_stock"].includes(stock)
    ? stock
    : "all";

  const validSort = SORT_OPTIONS.includes(sort) ? sort : "newest";

  const currentPage = Math.min(
    1000000,
    Math.max(1, Math.floor(Number(page) || 1)),
  );

  const perPage = Math.min(100, Math.max(1, Math.floor(Number(limit) || 20)));

  const where = sql`
    WHERE
      (
        ${searchValue} = ''
        OR p.name ILIKE ${`%${searchValue}%`}
        OR p.slug ILIKE ${`%${searchValue}%`}
      )

      AND (
        ${brandId}::INTEGER IS NULL
        OR p.brand_id = ${brandId}
      )

      AND (
        ${categoryId}::INTEGER IS NULL
        OR p.category_id = ${categoryId}
      )

      AND (
        ${validStatus} = 'all'
        OR (
          ${validStatus} = 'active'
          AND p.is_active = TRUE
        )
        OR (
          ${validStatus} = 'inactive'
          AND p.is_active = FALSE
        )
      )

      AND (
        ${validStock} = 'all'
        OR (
          ${validStock} = 'in_stock'
          AND EXISTS (
            SELECT 1
            FROM product_variants pv
            WHERE pv.product_id = p.id
              AND pv.is_active = TRUE
              AND pv.stock > 0
          )
        )
        OR (
          ${validStock} = 'out_of_stock'
          AND NOT EXISTS (
            SELECT 1
            FROM product_variants pv
            WHERE pv.product_id = p.id
              AND pv.is_active = TRUE
              AND pv.stock > 0
          )
        )
      )

      AND (
        ${min}::NUMERIC IS NULL
        OR p.price >= ${min}
      )

      AND (
        ${max}::NUMERIC IS NULL
        OR p.price <= ${max}
      )
  `;

  // Count matching products
  const [countResult] = await sql`
    SELECT COUNT(*)::INTEGER AS total
    FROM products p
    ${where};
  `;

  const total = countResult.total;

  const totalPages = Math.ceil(total / perPage);

  const safePage = Math.min(currentPage, Math.max(1, totalPages));

  const offset = (safePage - 1) * perPage;

  // Fetch products
  const products = await sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p.price,
      p.fit,
      p.is_active,
      p.created_at,

      b.name AS brand_name,
      c.name AS category_name,

      COALESCE(
        (
          SELECT SUM(pv.stock)
          FROM product_variants pv
          WHERE pv.product_id = p.id
            AND pv.is_active = TRUE
        ),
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

    LEFT JOIN brands b
      ON b.id = p.brand_id

    LEFT JOIN categories c
      ON c.id = p.category_id

    ${where}

    ORDER BY
      CASE
        WHEN ${validSort} = 'newest'
        THEN p.created_at
      END DESC,

      CASE
        WHEN ${validSort} = 'oldest'
        THEN p.created_at
      END ASC,

      CASE
        WHEN ${validSort} = 'price_asc'
        THEN p.price
      END ASC,

      CASE
        WHEN ${validSort} = 'price_desc'
        THEN p.price
      END DESC,

      CASE
        WHEN ${validSort} = 'name_asc'
        THEN p.name
      END ASC,

      CASE
        WHEN ${validSort} = 'name_desc'
        THEN p.name
      END DESC,

      p.id DESC

    LIMIT ${perPage}
    OFFSET ${offset};
  `;

  return {
    products: products.map((product) => ({
      ...product,
      images: product.image ? [product.image] : [],
    })),

    pagination: {
      total,
      page: safePage,
      limit: perPage,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPreviousPage: safePage > 1,
    },
  };
}

export async function getProductFilterOptions() {
  const [brands, categories] = await Promise.all([
    sql`
      SELECT id, name
      FROM brands
      ORDER BY name ASC;
    `,

    sql` SELECT
    id,
    name,
    size_type
  FROM categories
  ORDER BY name ASC
    `,
  ]);

  return {
    brands,
    categories,
  };
}
