import Image from "next/image";
import Link from "next/link";
import { sql } from "@/neon";
import { ArrowUpLeft } from "lucide-react";

export default async function Categories() {
  const categories = await sql`
    SELECT id, name, slug, "imageUrl"
    FROM categories
    ORDER BY id DESC
  `;

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section
      dir="rtl"
      className="z-0 bg-[#FAFBFA] px-4 py-16 text-[#1A1A1A] sm:px-7 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Heading */}
        <header className="mb-8 sm:mb-12">
          <div className="flex items-center justify-between border-b border-[#E9ECEA] pb-4">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E413C]" />
              <span
                dir="ltr"
                className="text-[9px] font-medium tracking-[0.28em] text-[#777] sm:text-[10px]"
              >
                MONOWEAR / CATEGORIES
              </span>
            </div>

            <span dir="ltr" className="text-[9px] tracking-[0.2em] text-[#999]">
              {String(categories.length).padStart(2, "0")} SECTIONS
            </span>
          </div>

          <div className="flex items-end justify-between gap-4 pt-7 sm:pt-9">
            <div>
              <p
                dir="ltr"
                className="mb-2 text-right text-[10px] tracking-[0.3em] text-[#8B918E]"
              >
                EXPLORE BY CATEGORY
              </p>

              <h2 className="text-2xl font-medium tracking-tight text-[#1A1A1A] sm:text-3xl lg:text-4xl">
                دسته‌بندی محصولات
              </h2>

              <p className="mt-2 text-[11px] leading-6 text-[#888E8B] sm:text-xs">
                انتخابی دقیق از آیتم‌های کلیدی برای تکمیل استایل شما.
              </p>
            </div>

            <Link
              href="/products"
              className="hidden shrink-0 items-center gap-2 border-b border-[#1E413C]/40 pb-1.5 text-xs font-medium text-[#1E413C] transition hover:border-[#1E413C] sm:flex"
            >
              مشاهده همه محصولات
              <span aria-hidden="true">←</span>
            </Link>
          </div>
        </header>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="group relative block overflow-hidden bg-[#F0F2F0] outline-none"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                {category.imageUrl ? (
                  <Image
                    src={category.imageUrl}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A0A5A2]">
                    <span className="text-3xl font-light tracking-widest">
                      M.
                    </span>
                    <span className="text-[9px] tracking-[0.25em]">
                      MONOWEAR
                    </span>
                  </div>
                )}

                {/* Editorial Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#141A19]/80 via-[#141A19]/10 to-black/15 transition-colors duration-500 group-hover:from-[#1E413C]/90" />

                {/* Top Corner Index */}
                <span
                  dir="ltr"
                  className="absolute right-3 top-3 text-[10px] font-light tracking-[0.2em] text-brand-warm-cream/90 drop-shadow-sm sm:right-4 sm:top-4"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                {/* Category Content */}
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white sm:p-6">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-medium tracking-tight sm:text-lg lg:text-xl">
                      {category.name}
                    </h3>
                    <span className="mt-1.5 block h-px w-0 bg-brand-warm-cream transition-all duration-500 group-hover:w-full" />
                  </div>

                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center border border-white/40 bg-black/15 text-white backdrop-blur-xs transition-all duration-300 group-hover:border-brand-warm-cream group-hover:bg-brand-warm-cream group-hover:text-[#1E413C] sm:size-9"
                  >
                    <ArrowUpLeft size={16} strokeWidth={1.6} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile View All */}
        <Link
          href="/products"
          className="mt-8 flex w-full items-center justify-center gap-2 border border-[#1E413C]/25 bg-white py-3.5 text-xs font-medium text-[#1E413C] transition hover:border-[#1E413C] hover:bg-[#1E413C] hover:text-white sm:hidden"
        >
          مشاهده همه محصولات
          <span aria-hidden="true">←</span>
        </Link>
      </div>
    </section>
  );
}
