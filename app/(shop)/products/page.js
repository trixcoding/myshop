import Image from "next/image";
import Link from "next/link";
import { getProducts } from "./products";

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price || 0));

export default async function ProductsPage({ searchParams }) {
  const { query } = await searchParams;
  const products = await getProducts();

  if (!products?.length) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F3F5F4] px-5 text-center"
      >
        <span className="mb-5 text-4xl font-light tracking-widest text-[#1E413C]">
          M.
        </span>

        <h1 className="text-base font-medium text-[#1A1A1A]">
          مجموعه‌ای برای نمایش وجود ندارد
        </h1>

        <p className="mt-2 text-xs text-gray-500">
          به‌زودی محصولات جدید به فروشگاه اضافه می‌شوند.
        </p>
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#FAFBFA] text-[#1A1A1A]">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-7 sm:px-7 sm:pt-12 lg:px-12">
        {/* Collection Header */}
        <header className="mb-8 sm:mb-12">
          <div className="flex items-center justify-between border-b border-[#E9ECEA] pb-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E413C]" />

              <span className="text-[9px] font-medium tracking-[0.25em] text-[#777] sm:text-[10px]">
                M BRAND / OFFICIAL COLLECTION
              </span>
            </div>

            <span className="text-[9px] tracking-widest text-[#999]">
              EST. 2026
            </span>
            <span className="text-[9px] tracking-widest text-[#999]">
              Query : {query}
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

            <div className="shrink-0 text-left">
              <span className="block text-2xl font-light tracking-tight sm:text-3xl">
                {String(products.length).padStart(2, "0")}
              </span>

              <span className="mt-1 block text-[9px] tracking-widest text-[#999]">
                PRODUCTS
              </span>
            </div>
          </div>
        </header>

        {/* Collection Divider */}
        <div className="mb-5 flex items-center justify-between border-y border-[#E9ECEA] py-3">
          <span className="text-[9px] tracking-[0.2em] text-[#777]">
            THE COLLECTION
          </span>

          <span className="text-[9px] text-[#999]">
            {new Intl.NumberFormat("fa-IR").format(products.length)} محصول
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

                      <span className="text-[9px] tracking-widest">
                        NO IMAGE
                      </span>
                    </div>
                  )}

                  {/* Product Fit */}
                  {product.fit && (
                    <span className="absolute right-2.5 top-2.5 bg-[#1E413C] px-2.5 py-1 text-[9px] tracking-wide text-white sm:right-3 sm:top-3 sm:text-[10px]">
                      {product.fit}
                    </span>
                  )}

                  {/* Product Number */}
                  <span className="absolute bottom-2.5 left-2.5 text-[9px] font-light tracking-widest text-white drop-shadow-md">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Hover Overlay */}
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

        {/* Footer */}
        <footer className="mt-16 border-t border-[#E9ECEA] pt-6 sm:mt-24">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-light tracking-[0.25em] text-[#1E413C]">
                M BRAND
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
