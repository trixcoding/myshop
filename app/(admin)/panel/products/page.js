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
    <main dir="rtl" className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#1E413C] sm:text-2xl">
            مدیریت محصولات
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            مدیریت، جستجو و بررسی موجودی محصولات فروشگاه
          </p>
        </div>

        <Link
          href="/panel/products/add"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-[#1E413C] px-5 text-sm font-bold text-white transition hover:bg-[#152E2B]"
        >
          + افزودن محصول جدید
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">تعداد محصولات مطابق فیلتر</p>

          <p className="mt-3 text-2xl font-bold text-gray-800">
            {pagination.total.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">تعداد نمایش در صفحه</p>

          <p className="mt-3 text-2xl font-bold text-gray-800">
            {products.length.toLocaleString("fa-IR")}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">صفحه فعلی</p>

          <p className="mt-3 text-2xl font-bold text-gray-800">
            {pagination.page.toLocaleString("fa-IR")}
            <span className="mx-1 text-sm font-normal text-gray-400">از</span>
            {pagination.totalPages.toLocaleString("fa-IR")}
          </p>
        </div>
      </div>

      {/* Filters */}
      <ProductFilters
        filters={filters}
        brands={options.brands}
        categories={options.categories}
      />

      {/* Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-800">لیست محصولات</h2>

          <span className="text-xs text-gray-400">
            {pagination.total.toLocaleString("fa-IR")} محصول
          </span>
        </div>

        <ProductsTable products={products} />

        <Pagination pagination={pagination} filters={filters} />
      </section>
    </main>
  );
}
