import Image from "next/image";
import Link from "next/link";

import { ProductStatus, StockStatus } from "./ProductStatus";

function formatPrice(price) {
  return `${Number(price).toLocaleString("fa-IR")} تومان`;
}

export default function ProductsTable({ products }) {
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
          ◇
        </div>

        <h3 className="font-bold text-gray-800">محصولی پیدا نشد</h3>

        <p className="mt-2 text-sm text-gray-500">
          محصولات یا فیلترهای انتخاب‌شده را بررسی کنید.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table dir="rtl" className="w-full min-w-[950px] text-right">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr className="text-xs font-semibold text-gray-500">
              <th className="px-5 py-4">محصول</th>
              <th className="px-4 py-4">برند</th>
              <th className="px-4 py-4">دسته‌بندی</th>
              <th className="px-4 py-4">قیمت</th>
              <th className="px-4 py-4">موجودی</th>
              <th className="px-4 py-4">وضعیت</th>
              <th className="px-5 py-4">عملیات</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {products.map((product) => (
              <tr key={product.id} className="transition hover:bg-gray-50/70">
                {/* Product */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {product.image?.url ? (
                        <Image
                          src={product.image.url}
                          alt={product.image.alt || product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                          ◇
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="max-w-52 truncate text-sm font-bold text-gray-800">
                        {product.name}
                      </p>

                      <p className="mt-1 max-w-52 truncate text-xs text-gray-400">
                        {product.slug}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Brand */}
                <td className="px-4 py-4 text-sm text-gray-600">
                  {product.brand_name || "—"}
                </td>

                {/* Category */}
                <td className="px-4 py-4 text-sm text-gray-600">
                  {product.category_name || "—"}
                </td>

                {/* Price */}
                <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-gray-800">
                  {formatPrice(product.price)}
                </td>

                {/* Stock */}
                <td className="px-4 py-4">
                  <StockStatus stock={product.total_stock} />
                </td>

                {/* Status */}
                <td className="px-4 py-4">
                  <ProductStatus active={product.is_active} />
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <Link
                    href={`/panel/products/edit/${product.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#1E413C] hover:bg-[#1E413C] hover:text-white"
                  >
                    ویرایش
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
