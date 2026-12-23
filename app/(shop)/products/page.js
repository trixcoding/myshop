import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getProducts, getCategoriesForFilter } from "./products";
import ProductFilters from "./ProductFilters";
import Pagination from "./Pagination";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://monowear.ir"
).replace(/\/+$/, "");

const GENDER_LABELS = {
  men: "مردانه",
  women: "زنانه",
  unisex: "یونیسکس",
};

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

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const query = params?.query?.trim() || "";
  const categorySlug = params?.category?.trim() || "";
  const genderKey = params?.gender?.trim().toLowerCase() || "";
  const page = Math.max(1, Number(params?.page) || 1);

  const categories = await getCategoriesForFilter().catch(() => []);
  const matchedCategory = categories.find((c) => c.slug === categorySlug);
  const categoryLabel = matchedCategory?.name || "";
  const genderLabel = GENDER_LABELS[genderKey] || "";

  const parts = ["کالکشن محصولات"];
  if (categoryLabel) parts.push(categoryLabel);
  if (genderLabel) parts.push(genderLabel);
  if (query) parts.push(`جستجو: ${query}`);
  if (page > 1) {
    parts.push(`صفحه ${new Intl.NumberFormat("fa-IR").format(page)}`);
  }

  const title = `${parts.join(" | ")} | monowear`;

  const description = query
    ? `نتایج جستجو برای «${query}» در فروشگاه مونوور؛ بررسی قیمت، تنوع سایز و خرید آنلاین پوشاک.`
    : categoryLabel || genderLabel
      ? `خرید آنلاین ${[categoryLabel, genderLabel].filter(Boolean).join(" ")} از کالکشن مونوور با ارسال سریع و ضمانت کیفیت.`
      : "مشاهده و خرید آنلاین جدیدترین پوشاک مردانه و زنانه در کالکشن مونوور با تنوع مدل و کیفیت تضمین‌شده.";

  const canonicalParams = new URLSearchParams();
  if (categorySlug) canonicalParams.set("category", categorySlug);
  if (genderKey) canonicalParams.set("gender", genderKey);
  const canonicalQuery = canonicalParams.toString();
  const canonicalPath = canonicalQuery
    ? `/products?${canonicalQuery}`
    : "/products";

  const shouldNoIndex = Boolean(query) || page > 1;

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${canonicalPath}`,
    },
    robots: shouldNoIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      siteName: "monowear",
      locale: "fa_IR",
      type: "website",
    },
  };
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

  const suspenseKey = JSON.stringify(filters);

  return (
    <main dir="rtl" className="min-h-screen bg-[#FAFBFA] text-[#1A1A1A]">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-7 sm:px-7 sm:pt-12 lg:px-12">
        <header className="mb-8 sm:mb-10">
          <div className="flex items-end justify-between gap-3 pt-7 sm:pt-10">
            <div>
              <h1 className="text-2xl font-medium tracking-tight sm:text-4xl">
                کالکشن محصولات
              </h1>

              <p className="mt-2 text-xs leading-6 text-[#888E8B]">
                انتخابی از استایل‌های متمایز، برای سلیقه‌های خاص.
              </p>
            </div>
          </div>
        </header>

        <ProductFilters categories={categories} />

        <Suspense key={suspenseKey} fallback={<ProductsGridSkeleton />}>
          <ProductsGrid filters={filters} rawSearchParams={params} />
        </Suspense>

        <footer className="mt-16 border-t border-[#E9ECEA] pt-6 sm:mt-24">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-light tracking-[0.25em] text-[#1E413C]">
                MONOWEAR
              </p>
              <p className="mt-1 text-[11px] text-[#999]">
                تجربه خرید پوشاک باکیفیت
              </p>
            </div>

            <p className="text-[11px] text-[#999]">تمامی حقوق محفوظ است</p>
          </div>
        </footer>
      </div>
    </main>
  );
}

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
      <div className="mb-5 flex items-center justify-between border-y border-[#E9ECEA] py-3">
        <span className="text-xs text-[#777]">فهرست محصولات</span>

        <span className="text-xs text-[#777]">
          {new Intl.NumberFormat("fa-IR").format(totalCount)} محصول
        </span>
      </div>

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
                    <span className="text-[11px]">بدون تصویر</span>
                  </div>
                )}

                {product.fit && (
                  <span className="absolute right-2.5 top-2.5 bg-brand-burgundy px-2.5 py-1 text-[10px] font-medium text-white sm:right-3 sm:top-3">
                    {getPersianFit(product.fit)}
                  </span>
                )}

                <span className="absolute bottom-2.5 left-2.5 text-[10px] font-medium text-white drop-shadow-md">
                  {new Intl.NumberFormat("fa-IR", {
                    minimumIntegerDigits: 2,
                  }).format(index + 1)}
                </span>

                <div className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-[#1E413C]/95 px-3 py-3 text-center text-[11px] text-white transition-transform duration-300 group-hover:translate-y-0 sm:block">
                  مشاهده محصول
                </div>
              </div>

              <div className="pt-3 sm:pt-4">
                <p className="mb-1.5 text-left text-[10px] font-medium text-[#999E9B]">
                  {product.brand_name}
                </p>

                <h2 className="truncate text-[12px] font-medium leading-6 text-[#202421] sm:text-[13px]">
                  {product.name}
                </h2>

                <div className="mt-2 flex items-center justify-between gap-1 border-t border-[#E9ECEA] pt-2.5">
                  <p className="whitespace-nowrap text-[11px] font-semibold text-[#1E413C] sm:text-xs">
                    {formatPrice(product.price)}
                    <span className="mr-1 text-[10px] font-normal text-[#858A87]">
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

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        searchParams={rawSearchParams}
        basePath="/products"
      />
    </>
  );
}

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
