import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Search } from "lucide-react";

import { sql } from "@/neon";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price || 0));

const FIT_LABELS = {
  oversize: "اورسایز",
  oversized: "اورسایز",
  boxy: "باکسی",
  baggy: "بگی",
  relaxed: "راحت",
  loose: "آزاد",
  regular: "معمولی",
  slim: "جذب",
  "slim fit": "جذب",
  skinny: "اسکینی",
  straight: "راسته",
  wide: "واید",
  "wide leg": "واید",
  cropped: "کراپ",
  crop: "کراپ",
  bootcut: "بوت‌کات",
  flare: "دمپا گشاد",
  mom: "مام‌فیت",
  "mom fit": "مام‌فیت",
  boyfriend: "بوی‌فرند",
  tailored: "فیت رسمی",
};

function getPersianFit(fit) {
  if (!fit) return "";
  const normalized = String(fit).trim().toLowerCase().replace(/[-_]+/g, " ");
  return FIT_LABELS[normalized] || fit;
}

async function getSuggestedProducts() {
  try {
    const rows = await sql`
      SELECT
        p.id,
        p.slug,
        p.name,
        p.price,
        p.fit,
        b.name AS brand_name,
        (
          SELECT pi.url
          FROM product_images pi
          WHERE pi.product_id = p.id
            AND pi.url IS NOT NULL
            AND TRIM(pi.url) <> ''
          ORDER BY pi.is_primary DESC, pi.position ASC, pi.id ASC
          LIMIT 1
        ) AS image_url,
        (
          SELECT pi.alt
          FROM product_images pi
          WHERE pi.product_id = p.id
            AND pi.url IS NOT NULL
            AND TRIM(pi.url) <> ''
          ORDER BY pi.is_primary DESC, pi.position ASC, pi.id ASC
          LIMIT 1
        ) AS image_alt
      FROM products p
      LEFT JOIN brands b
        ON b.id = p.brand_id
      WHERE p.is_active = TRUE
      ORDER BY p.created_at DESC
      LIMIT 4
    `;
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export default async function ProductNotFound() {
  const suggested = await getSuggestedProducts();

  return (
    <main
      dir="rtl"
      className="min-h-[calc(100vh-5rem)] bg-[#FAFBFA] px-4 py-12 text-[#1A1A1A] sm:px-7 sm:py-16 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* 404 Card */}
        <section className="mx-auto w-full max-w-xl border border-[#E9ECEA] bg-white p-6 text-center shadow-xs sm:p-10">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#1E413C]/25" />
            <span className="text-[10px] font-semibold tracking-[0.38em] text-[#1E413C]">
              MONOWEAR
            </span>
            <span className="h-px w-8 bg-[#1E413C]/25" />
          </div>

          <h1 className="mt-3 text-2xl font-medium tracking-tight text-[#1A1A1A] sm:text-3xl">
            محصول یا صفحه مورد نظر یافت نشد
          </h1>

          <p className="mx-auto mt-3 max-w-md text-xs leading-7 text-[#646362] sm:text-sm">
            ممکن است این آیتم از کالکشن خارج شده باشد، آدرس آن تغییر کرده باشد
            یا موجودی آن به پایان رسیده باشد.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex w-full items-center justify-center gap-2 bg-[#1E413C] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#152E2B] sm:w-auto"
            >
              <Search size={15} />
              <span>مشاهده همه محصولات</span>
            </Link>

            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 border border-[#E9ECEA] bg-[#FAFBFA] px-5 py-3 text-xs font-medium text-[#1A1A1A] transition hover:border-[#1E413C] hover:text-[#1E413C] sm:w-auto"
            >
              <ArrowRight size={15} />
              <span>بازگشت به صفحه اصلی</span>
            </Link>
          </div>

          <div className="mt-8 border-t border-[#E9ECEA] pt-5">
            <div className="mb-3 flex items-center justify-center gap-1.5 text-[11px] text-[#858A87]">
              <Compass size={13} className="text-[#5B202A]" />
              <span>دسته‌بندی‌های پیشنهادی</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px]">
              <Link
                href="/products?gender=men"
                className="border border-[#E9ECEA] px-3 py-1.5 text-[#4A4E4C] transition hover:border-[#1E413C] hover:text-[#1E413C]"
              >
                مردانه
              </Link>
              <Link
                href="/products?gender=women"
                className="border border-[#E9ECEA] px-3 py-1.5 text-[#4A4E4C] transition hover:border-[#1E413C] hover:text-[#1E413C]"
              >
                زنانه
              </Link>
              <Link
                href="/products?gender=unisex"
                className="border border-[#E9ECEA] px-3 py-1.5 text-[#4A4E4C] transition hover:border-[#1E413C] hover:text-[#1E413C]"
              >
                یونیسکس
              </Link>
            </div>
          </div>
        </section>

        {/* Suggested Products from Neon */}
        {suggested.length > 0 && (
          <section className="mx-auto mt-14 max-w-7xl border-t border-[#E9ECEA] pt-10 sm:mt-16 sm:pt-12">
            <div className="mb-6 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium text-[#1A1A1A] sm:text-2xl">
                  پیشنهادهای منتخب
                </h2>
              </div>

              <Link
                href="/products"
                className="border-b border-[#1E413C]/40 pb-1 text-xs text-[#1E413C] transition hover:border-[#1E413C]"
              >
                مشاهده همه ←
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-6">
              {suggested.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group min-w-0 outline-none"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#F0F2F0]">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.image_alt || item.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A0A5A2]">
                        <span className="text-xs font-semibold tracking-[0.35em] text-[#1E413C]">
                          MONOWEAR
                        </span>
                        <span className="text-[9px] tracking-widest">
                          NO IMAGE
                        </span>
                      </div>
                    )}

                    {item.fit && (
                      <span className="absolute right-2.5 top-2.5 bg-brand-burgundy px-2.5 py-1 text-[9px] font-medium tracking-wide text-white">
                        {getPersianFit(item.fit)}
                      </span>
                    )}
                  </div>

                  <div className="pt-3">
                    <p className="mb-1 text-left text-[9px] font-medium tracking-[0.16em] text-[#999E9B]">
                      {item.brand_name || "MONOWEAR"}
                    </p>

                    <h3 className="truncate text-xs font-medium text-[#202421] sm:text-[13px]">
                      {item.name}
                    </h3>

                    <div className="mt-2 flex items-center justify-between border-t border-[#E9ECEA] pt-2">
                      <p className="text-xs font-semibold text-[#1E413C]">
                        {formatPrice(item.price)}
                        <span className="mr-1 text-[9px] font-normal text-[#858A87]">
                          تومان
                        </span>
                      </p>

                      <span
                        aria-hidden="true"
                        className="text-sm text-[#A1A6A3] transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-[#1E413C]"
                      >
                        ←
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
