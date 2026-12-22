import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getProducts, getCategoriesForFilter } from "./products";
import ProductFilters from "./ProductFilters";
import Pagination from "./Pagination";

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

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const categories = await getCategoriesForFilter();

  const filters = {
    query: params.query || "",
    category: params.category || "",
    gender: params.gender || "",
    minPrice: params.minPrice || "",
    maxPrice: params.maxPrice || "",
    page: params.page || 1,
  };

  // کلید یکتا برای فعال شدن دوباره Suspense با تغییر هر فیلتر یا صفحه
  const suspenseKey = JSON.stringify(filters);

  return (
    <main dir="rtl" className="min-h-screen bg-[#FAFBFA] text-[#1A1A1A]">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-7 sm:px-7 sm:pt-12 lg:px-12">
        {/* Collection Header */}
        <header className="mb-8 sm:mb-10">
          <div className="flex items-center justify-between border-b border-[#E9ECEA] pb-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E413C]" />
              <span className="text-[9px] font-medium tracking-[0.25em] text-[#777] sm:text-[10px]">
                MONOWEAR / OFFICIAL COLLECTION
              </span>
            </div>

            <span className="text-[9px] tracking-widest text-[#999]">
              EST. 2026
            </span>
          </div>

          <div className="flex items-end justify-between gap-3 pt-7 sm:pt-10">
            <div>
              <p className="mb-2 text-[10px] tracking-[0.3em] text-[#8B918E]">
                DISCOVER OUR STYLE
              </p>

              <h1 className="text-2xl font-medium tracking-tight sm:text-4xl">
                کالکشن محصولات
              </h1>

              <p className="mt-2 text-[11px] leading-6 text-[#888E8B] sm:text-xs">
                انتخابی از استایل‌های متمایز، برای سلیقه‌های خاص.
              </p>
            </div>
          </div>
        </header>

        {/* Filters */}
        <ProductFilters categories={categories} />

        {/* Streamed Products Grid */}
        <Suspense key={suspenseKey} fallback={<ProductsGridSkeleton />}>
          <ProductsGrid filters={filters} rawSearchParams={params} />
        </Suspense>

        {/* Footer */}
        <footer className="mt-16 border-t border-[#E9ECEA] pt-6 sm:mt-24">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-light tracking-[0.25em] text-[#1E413C]">
                MONOWEAR
              </p>
              <p className="mt-1 text-[8px] tracking-[0.22em] text-[#999]">
                BEYOND THE ORDINARY
              </p>
            </div>

            <p className="text-[9px] text-[#999]">END OF COLLECTION</p>
          </div>
        </footer>
      </div>
    </main>
  );
}

// ==========================================
// Async Server Component: Products Grid
// ==========================================

async function ProductsGrid({ filters, rawSearchParams }) {
  const { products, totalCount, totalPages, currentPage } = await getProducts({
    ...filters,
    limit: 12,
  });

  if (!products.length) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center border border-[#E9ECEA] bg-white px-5 py-16 text-center">
        <span className="mb-4 text-3xl font-light tracking-widest text-[#1E413C]">
          M.
        </span>
        <h2 className="text-sm font-medium text-[#1A1A1A]">
          محصولی با این فیلتر یا جستجو پیدا نشد
        </h2>
        <p className="mt-2 text-xs text-gray-500">
          عبارت جستجو را تغییر دهید یا فیلترها را پاک کنید.
        </p>
        <Link
          href="/products"
          className="mt-5 bg-[#1E413C] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#152E2B]"
        >
          مشاهده همه محصولات
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Collection Divider */}
      <div className="mb-5 flex items-center justify-between border-y border-[#E9ECEA] py-3">
        <span className="text-[9px] tracking-[0.2em] text-[#777]">
          THE COLLECTION
        </span>

        <span className="text-[10px] text-[#777]">
          {new Intl.NumberFormat("fa-IR").format(totalCount)} محصول
        </span>
      </div>

      {/* Product Grid */}
      <section
        aria-label="محصولات فروشگاه"
        className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14 xl:grid-cols-5"
      >
        {products.map((product, index) => {
          const image = product.images?.find(
            (item) =>
              typeof item?.url === "string" && item.url.trim().length > 0,
          );

          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group min-w-0 outline-none"
            >
              {/* Product Image */}
              <div className="relative aspect-[3/4] overflow-hidden bg-[#F0F2F0]">
                {image ? (
                  <Image
                    src={image.url}
                    alt={image.alt || product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    priority={index < 4}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-[#A0A5A2]">
                    <span className="text-3xl font-light">M.</span>
                    <span className="text-[9px] tracking-widest">NO IMAGE</span>
                  </div>
                )}

                {product.fit && (
                  <span className="absolute right-2.5 top-2.5 bg-brand-burgundy px-2.5 py-1 text-[9px] font-medium tracking-wide text-white sm:right-3 sm:top-3 sm:text-[10px]">
                    {getPersianFit(product.fit)}
                  </span>
                )}

                <span className="absolute bottom-2.5 left-2.5 text-[9px] font-light tracking-widest text-white drop-shadow-md">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-[#1E413C]/95 px-3 py-3 text-center text-[10px] text-white transition-transform duration-300 group-hover:translate-y-0 sm:block">
                  مشاهده محصول
                </div>
              </div>

              {/* Product Information */}
              <div className="pt-3 sm:pt-4">
                <p className="mb-1.5 text-left text-[9px] font-medium tracking-[0.16em] text-[#999E9B] sm:text-[10px]">
                  {product.brand_name}
                </p>

                <h2 className="truncate text-[11px] font-medium leading-6 text-[#202421] sm:text-[13px]">
                  {product.name}
                </h2>

                <div className="mt-2 flex items-center justify-between gap-1 border-t border-[#E9ECEA] pt-2.5">
                  <p className="whitespace-nowrap text-[11px] font-semibold text-[#1E413C] sm:text-xs">
                    {formatPrice(product.price)}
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
          );
        })}
      </section>

      {/* Reusable Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        searchParams={rawSearchParams}
        basePath="/products"
      />
    </>
  );
}

// ==========================================
// Skeleton Fallback for Suspense
// ==========================================

function ProductsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14 xl:grid-cols-5">
      {[...Array(10)].map((_, i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-[3/4] w-full animate-pulse bg-[#EAECEB]" />
          <div className="h-3 w-16 animate-pulse bg-[#EAECEB]" />
          <div className="h-4 w-3/4 animate-pulse bg-[#EAECEB]" />
          <div className="h-4 w-1/2 animate-pulse bg-[#EAECEB]" />
        </div>
      ))}
    </div>
  );
}
