import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Package,
  Tag,
  CheckCircle2,
  XCircle,
  Layers3,
} from "lucide-react";

import { sql } from "@/neon";
import { getCurrent } from "@/auth/auth";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price)) + " تومان";

export default async function WishlistPage() {
  const user = await getCurrent();

  if (!user) redirect("/login");

  const products = await sql`
    SELECT
      w.id AS wishlist_id,
      w.created_at AS added_at,

      p.id,
      p.slug,
      p.name,
      p.description,
      p.price,
      p.is_active,

      b.name AS brand_name,
      c.name AS category_name,

      (
        SELECT pi.url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY
          pi.is_primary DESC,
          pi.position ASC,
          pi.id ASC
        LIMIT 1
      ) AS image_url,

      COALESCE(
        (
          SELECT SUM(pv.stock)
          FROM product_variants pv
          WHERE pv.product_id = p.id
            AND pv.is_active = TRUE
        ),
        0
      ) AS total_stock

    FROM wishlists w

    INNER JOIN products p
      ON p.id = w.product_id

    LEFT JOIN brands b
      ON b.id = p.brand_id

    LEFT JOIN categories c
      ON c.id = p.category_id

    WHERE w.user_id = ${user.id}

    ORDER BY w.created_at DESC;
  `;

  const availableCount = products.filter(
    (product) => product.is_active && Number(product.total_stock) > 0,
  ).length;

  return (
    <main dir="rtl" className="space-y-6 pb-10">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Heart size={21} className="text-brand-burgundy" />

            <h1 className="text-lg font-bold text-brand-green sm:text-xl">
              علاقه‌مندی‌های من
            </h1>
          </div>

          <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
            محصولاتی که برای خرید ذخیره کرده‌اید.
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-burgundy">
          <Heart size={21} />
        </div>
      </header>

      {/* Summary */}
      {products.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-brand-green px-4 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag size={19} />

            <span className="text-sm">محصولات ذخیره‌شده</span>
          </div>

          <div className="text-left">
            <p className="text-lg font-bold">
              {new Intl.NumberFormat("fa-IR").format(products.length)}
            </p>

            <p className="text-[10px] text-white/60">
              {new Intl.NumberFormat("fa-IR").format(availableCount)} محصول
              موجود
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-green/20 bg-brand-warm-cream/40 px-5 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-warm-cream text-brand-burgundy">
            <Heart size={30} />
          </div>

          <h2 className="mt-5 font-bold text-brand-green">
            لیست علاقه‌مندی‌های شما خالی است
          </h2>

          <p className="mt-2 text-sm leading-7 text-gray-500">
            محصولات موردعلاقه خود را ذخیره کنید تا بعداً به آن‌ها دسترسی داشته
            باشید.
          </p>

          <Link
            href="/products"
            prefetch
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-green px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-green/90"
          >
            مشاهده محصولات
            <ArrowLeft size={16} />
          </Link>
        </div>
      ) : (
        /* Products Grid */
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => {
            const isAvailable =
              product.is_active && Number(product.total_stock) > 0;

            return (
              <article
                key={product.wishlist_id}
                className="group min-w-0 overflow-hidden rounded-xl border border-gray-200/80 bg-white transition-shadow hover:shadow-md sm:rounded-2xl"
              >
                {/* Product Image */}
                <Link
                  href={`/products/${product.slug}`}
                  prefetch
                  className="relative block aspect-[3/4] overflow-hidden bg-brand-warm-cream"
                >
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-brand-green/40">
                      <Package size={36} />
                    </div>
                  )}

                  {/* Availability Badge */}
                  <div
                    className={`absolute right-2 top-2 rounded-full px-2.5 py-1 text-[9px] font-medium sm:text-[10px] ${
                      isAvailable
                        ? "bg-white/95 text-brand-green"
                        : "bg-brand-burgundy text-white"
                    }`}
                  >
                    {isAvailable ? "موجود" : "ناموجود"}
                  </div>
                </Link>

                {/* Product Info */}
                <div className="space-y-3 p-3 sm:p-4">
                  <div className="min-w-0">
                    {product.brand_name && (
                      <p className="mb-1 text-[10px] text-brand-burgundy sm:text-xs">
                        {product.brand_name}
                      </p>
                    )}

                    <Link
                      href={`/products/${product.slug}`}
                      prefetch
                      className="line-clamp-2 text-xs font-bold leading-6 text-gray-800 transition-colors hover:text-brand-green sm:text-sm"
                    >
                      {product.name}
                    </Link>

                    {product.category_name && (
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-400">
                        <Tag size={12} />
                        {product.category_name}
                      </div>
                    )}
                  </div>

                  {/* Price */}
                  <div className="border-t border-gray-100 pt-3">
                    {isAvailable ? (
                      <p className="text-xs font-bold leading-6 text-brand-green sm:text-sm">
                        {formatPrice(product.price)}
                      </p>
                    ) : (
                      <p className="text-xs font-medium text-brand-burgundy">
                        در حال حاضر موجود نیست
                      </p>
                    )}
                  </div>

                  {/* Product Link */}
                  <Link
                    href={`/products/${product.slug}`}
                    prefetch
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-green px-2 py-2.5 text-[11px] font-medium text-white transition-colors hover:bg-brand-green/90 sm:text-xs"
                  >
                    مشاهده محصول
                    <ArrowLeft size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
