import { notFound } from "next/navigation";

import { sql } from "@/neon";

import Slider from "./Slider";
import Accordion from "./Accordion";
import ProductPurchase from "./ProductPurchase";

import { Truck, ShieldCheck, RotateCcw } from "lucide-react";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price || 0));

export default async function ProductPage({ params }) {
  const { slug } = await params;

  // دریافت محصول و برند
  const [product] = await sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p.brand_id,
      p.description,
      p.about,
      p.fit,
      p.price,
      b.name AS brand_name
    FROM products p
    LEFT JOIN brands b
      ON b.id = p.brand_id
    WHERE p.slug = ${slug}
      AND p.is_active = TRUE
    LIMIT 1
  `;

  if (!product) {
    notFound();
  }

  // دریافت تصاویر معتبر محصول
  const images = await sql`
    SELECT
      id,
      url,
      alt,
      position,
      is_primary
    FROM product_images
    WHERE product_id = ${product.id}
      AND url IS NOT NULL
      AND TRIM(url) <> ''
    ORDER BY
      is_primary DESC,
      position ASC,
      id ASC
  `;

  // دریافت Variantهای فعال
  const variants = await sql`
    SELECT
      id,
      size,
      color,
      stock
    FROM product_variants
    WHERE product_id = ${product.id}
      AND is_active = TRUE
    ORDER BY id ASC
  `;

  // آماده‌سازی تصاویر برای Slider
  const sliderImages = images.map((image) => ({
    id: image.id,
    url: image.url,
    alt: image.alt || product.name,
  }));

  return (
    <main
      className="min-h-screen bg-white px-4 py-8 sm:px-6 lg:py-12"
      dir="rtl"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Product Images */}
        <section className="min-w-0">
          <Slider images={sliderImages} />
        </section>

        {/* Product Information */}
        <section className="flex min-w-0 flex-col pt-2 lg:sticky lg:top-10">
          {/* Brand */}
          <div className="mb-5 flex items-center gap-3">
            <span className="text-xs font-bold tracking-[0.3em] text-brand-green">
              {product.brand_name || "M BRAND"}
            </span>

            <span className="h-px w-8 bg-brand-green/30" />

            <span className="text-[11px] tracking-wide text-gray-400">
              CONTEMPORARY FASHION
            </span>
          </div>

          {/* Product Title */}
          <div>
            <h1 className="text-2xl font-bold leading-relaxed tracking-tight text-[#1A1A1A] sm:text-3xl">
              {product.name}
            </h1>

            {product.description && (
              <p className="mt-3 max-w-lg text-sm leading-8 text-[#777]">
                {product.description}
              </p>
            )}
          </div>

          {/* Product Price */}
          <div className="mt-7 flex items-center justify-between border-y border-[#E9ECEA] py-5">
            <div>
              <span className="block text-xs text-gray-400">قیمت محصول</span>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold tabular-nums text-brand-green">
                  {formatPrice(product.price)}
                </span>

                <span className="text-xs text-gray-500">تومان</span>
              </div>
            </div>

            <span className="rounded-full bg-[#F3F5F4] px-3 py-2 lg:text-[11px] text-[8px] font-medium text-brand-green">
              محصولات وارداتی منتخب
            </span>
          </div>

          {/* Purchase Section */}
          <ProductPurchase productId={product.id} variants={variants} />

          {/* Purchase Benefits */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-[#E9ECEA] rounded-xl bg-[#F8F9F8] px-2 py-5">
            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <Truck size={19} className="text-brand-green" />

              <span className="text-[10px] leading-5 text-[#666] sm:text-xs">
                ارسال به سراسر کشور
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <ShieldCheck size={19} className="text-brand-green" />

              <span className="text-[10px] leading-5 text-[#666] sm:text-xs">
                تضمین کیفیت محصول
              </span>
            </div>

            <div className="flex flex-col items-center gap-2 px-1 text-center">
              <RotateCcw size={19} className="text-brand-green" />

              <span className="text-[10px] leading-5 text-[#666] sm:text-xs">
                پشتیبانی سفارش
              </span>
            </div>
          </div>

          {/* Product Information Accordions */}
          <div className="mt-9 border-t border-[#E9ECEA]">
            {product.about && (
              <Accordion title="جزئیات و مشخصات محصول">
                <p className="text-sm leading-8 text-[#666]">{product.about}</p>
              </Accordion>
            )}

            {product.fit && (
              <Accordion title="فرم و نحوه انتخاب سایز">
                <p className="text-sm leading-8 text-[#666]">{product.fit}</p>
              </Accordion>
            )}

            <Accordion title="راهنمای انتخاب سایز">
              <p className="text-sm leading-8 text-[#666]">
                برای انتخاب سایز مناسب، اندازه‌های درج‌شده در جدول سایزبندی را
                با یکی از لباس‌های مشابه خود مقایسه کنید.
              </p>
            </Accordion>
          </div>

          {/* Brand Footer */}
          <div className="mt-7 border-t border-[#E9ECEA] pt-5 text-center">
            <span className="text-[10px] font-semibold tracking-[0.35em] text-brand-green/70">
              M BRAND
            </span>

            <p className="mt-2 text-[11px] text-gray-400">
              BEYOND THE ORDINARY.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
