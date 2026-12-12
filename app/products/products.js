import { sql } from "@/neon";

export async function getProducts() {
  const products = await sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p.price,
      p.fit,

      b.name AS brand_name,

      COALESCE(
        SUM(pv.stock) FILTER (
          WHERE pv.is_active = TRUE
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

    JOIN brands b
      ON b.id = p.brand_id

    LEFT JOIN product_variants pv
      ON pv.product_id = p.id

    WHERE p.is_active = TRUE

    GROUP BY p.id, b.name

    ORDER BY p.created_at DESC;
  `;

  return products.map((product) => ({
    ...product,
    images: product.image ? [product.image] : [],
  }));
}
