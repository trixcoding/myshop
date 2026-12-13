import Link from "next/link";
import { getProducts } from "./products";

const formatPrice = (price) => new Intl.NumberFormat("fa-IR").format(price);

export default async function ProductsPage() {
  const products = await getProducts();

  if (!products || products.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" dir="rtl">
        <p className="text-sm text-gray-500">محصولی برای نمایش وجود ندارد.</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8" dir="rtl">
      {/* Header */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="mb-1.5 text-[10px] tracking-widest text-gray-400">
            COLLECTION
          </p>

          <h1 className="text-xl font-semibold text-[#1A1A1A]">محصولات</h1>

          <p className="mt-1 text-xs text-gray-500">
            {new Intl.NumberFormat("fa-IR").format(products.length)} محصول
          </p>
        </div>

        <span className="text-[10px] tracking-wider text-gray-400">
          NEW COLLECTION
        </span>
      </div>

      {/* Products */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-10 sm:grid-cols-3 sm:gap-x-1 sm:gap-y-1 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((product) => {
          const image = product.images?.[0];

          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group min-w-0"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-[#F3F5F4]">
                {image?.url ? (
                  <img
                    src="/2.jpg"
                    alt={image.alt || product.name}
                    className="h-full w-full object-fit p-2 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-gray-400">
                    بدون تصویر
                  </div>
                )}

                {/* Fit */}
                <span className="absolute right-2 top-2 bg-brand-burgundy px-1.5 py-0.5 text-[9px] text-brand-cool-white">
                  {product.fit}
                </span>
              </div>

              {/* Information */}
              <div className="pt-2">
                <p className="mb-1 text-left text-[9px] uppercase tracking-wider text-gray-400">
                  {product.brand_name}
                </p>

                <h2 className="truncate text-xs font-medium text-[#1A1A1A]">
                  {product.name}
                </h2>

                <div className="mt-1.5">
                  <p className="text-xs font-semibold text-[#1E413C]">
                    {formatPrice(product.price)}
                    <span className="mr-1 text-[9px] font-normal text-gray-500">
                      تومان
                    </span>
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
