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
    <main className="mx-auto max-w-7xl px-4 py-10" dir="rtl">
      {/* Header */}
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="mb-2 text-xs tracking-widest text-gray-400">
            COLLECTION
          </p>

          <h1 className="text-2xl font-semibold text-[#1A1A1A]">محصولات</h1>

          <p className="mt-2 text-sm text-gray-500">
            {new Intl.NumberFormat("fa-IR").format(products.length)} محصول
          </p>
        </div>

        <span className="text-xs text-gray-400">NEW COLLECTION</span>
      </div>

      {/* Products */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
        {products.map((product) => {
          const image = product.images?.[0];

          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group min-w-0"
            >
              {/* Image */}
              <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#F3F5F4]">
                {image?.url ? (
                  <img
                    src="1.jpg"
                    alt={image.alt || product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">
                    بدون تصویر
                  </div>
                )}

                {/* Fit */}
                <span className="absolute right-2 top-2 bg-brand-burgundy text-brand-cool-white px-2 py-1 text-[10px]">
                  {product.fit}
                </span>
              </div>

              {/* Information */}
              <div className="pt-3">
                <p className="mb-1 text-[10px] uppercase tracking-wider text-gray-400">
                  {product.brand_name}
                </p>

                <h2 className="truncate text-sm font-medium text-[#1A1A1A]">
                  {product.name}
                </h2>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1E413C]">
                    {formatPrice(product.price)}
                    <span className="mr-1 text-[10px] font-normal text-gray-500">
                      تومان
                    </span>
                  </p>

                  {product.total_stock > 0 ? (
                    <span className="text-[10px] text-green-700">موجود</span>
                  ) : (
                    <span className="text-[10px] text-red-500">ناموجود</span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
