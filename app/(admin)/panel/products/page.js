import Link from "next/link";

import {
  getProducts,
  getProductFilterOptions,
} from "@/(admin)/actions/products";

import ProductFilters from "./ProductFilters";
import Pagination from "./Pagination";
import ProductsTable from "./ProductsTable";

function getParam(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;

  const filters = {
    search: getParam(params.search),
    brand: getParam(params.brand),
    category: getParam(params.category),
    status: getParam(params.status, "all"),
    stock: getParam(params.stock, "all"),
    minPrice: getParam(params.minPrice),
    maxPrice: getParam(params.maxPrice),
    sort: getParam(params.sort, "newest"),
    page: getParam(params.page, "1"),
    limit: getParam(params.limit, "20"),
  };

  const [result, options] = await Promise.all([
    getProducts(filters),
    getProductFilterOptions(),
  ]);

  const { products, pagination } = result;

  return (
    <main
      dir="rtl"
      className="mx-auto w-full min-w-0 max-w-7xl overflow-x-clip space-y-5 px-3 py-4 sm:space-y-6 sm:px-5 sm:py-6 lg:px-6"
    >
      {/* Header */}
      <header className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#1E413C] sm:text-2xl">
            مدیریت محصولات
          </h1>

          <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
            مدیریت، جستجو و بررسی موجودی محصولات فروشگاه
          </p>
        </div>

        <Link
          href="/panel/products/add"
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-[#1E413C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#152E2B] sm:w-auto"
        >
          + افزودن محصول جدید
        </Link>
      </header>

      {/* Summary */}
      <section className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <p className="text-xs text-gray-500 sm:text-sm">
            تعداد محصولات مطابق فیلتر
          </p>

          <p className="mt-3 text-2xl font-bold text-gray-800">
            {pagination.total.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <p className="text-xs text-gray-500 sm:text-sm">
            تعداد نمایش در صفحه
          </p>

          <p className="mt-3 text-2xl font-bold text-gray-800">
            {products.length.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <p className="text-xs text-gray-500 sm:text-sm">صفحه فعلی</p>

          <p className="mt-3 flex flex-wrap items-center gap-1 text-2xl font-bold text-gray-800">
            {pagination.page.toLocaleString("fa-IR")}

            <span className="text-sm font-normal text-gray-400">از</span>

            {pagination.totalPages.toLocaleString("fa-IR")}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="min-w-0">
        <ProductFilters
          filters={filters}
          brands={options.brands}
          categories={options.categories}
        />
      </section>

      {/* Products */}
      <section className="min-w-0 space-y-4">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-gray-800 sm:text-base">
            لیست محصولات
          </h2>

          <span className="shrink-0 text-xs text-gray-400">
            {pagination.total.toLocaleString("fa-IR")} محصول
          </span>
        </div>

        <div className="min-w-0 w-full">
          <ProductsTable products={products} />
        </div>

        <div className="min-w-0 w-full">
          <Pagination pagination={pagination} filters={filters} />
        </div>
      </section>
    </main>
  );
}
