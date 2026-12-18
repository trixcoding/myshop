import Link from "next/link";

export default function ProductFilters({ filters, brands, categories }) {
  return (
    <form
      action="/panel/products"
      method="GET"
      dir="rtl"
      className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-bold text-gray-800">فیلتر محصولات</h2>

        <Link
          href="/panel/products"
          className="text-xs font-medium text-red-500 hover:text-red-600"
        >
          پاک کردن فیلترها
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Search */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            جستجوی محصول
          </label>

          <input
            type="search"
            name="search"
            defaultValue={filters.search}
            placeholder="نام یا Slug محصول..."
            className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none transition focus:border-[#1E413C] focus:ring-2 focus:ring-[#1E413C]/10"
          />
        </div>

        {/* Brand */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">برند</label>

          <select
            name="brand"
            defaultValue={filters.brand}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#1E413C]"
          >
            <option value="">همه برندها</option>

            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">دسته‌بندی</label>

          <select
            name="category"
            defaultValue={filters.category}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#1E413C]"
          >
            <option value="">همه دسته‌بندی‌ها</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            وضعیت انتشار
          </label>

          <select
            name="status"
            defaultValue={filters.status}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#1E413C]"
          >
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>

        {/* Stock */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            وضعیت موجودی
          </label>

          <select
            name="stock"
            defaultValue={filters.stock}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#1E413C]"
          >
            <option value="all">همه محصولات</option>
            <option value="in_stock">موجود</option>
            <option value="out_of_stock">ناموجود</option>
          </select>
        </div>

        {/* Min Price */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            حداقل قیمت (تومان)
          </label>

          <input
            type="number"
            name="minPrice"
            min="0"
            defaultValue={filters.minPrice}
            placeholder="حداقل قیمت"
            className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#1E413C]"
          />
        </div>

        {/* Max Price */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            حداکثر قیمت (تومان)
          </label>

          <input
            type="number"
            name="maxPrice"
            min="0"
            defaultValue={filters.maxPrice}
            placeholder="حداکثر قیمت"
            className="h-11 w-full rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#1E413C]"
          />
        </div>

        {/* Sort */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">مرتب‌سازی</label>

          <select
            name="sort"
            defaultValue={filters.sort}
            className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#1E413C]"
          >
            <option value="newest">جدیدترین</option>
            <option value="oldest">قدیمی‌ترین</option>
            <option value="price_asc">ارزان‌ترین</option>
            <option value="price_desc">گران‌ترین</option>
            <option value="name_asc">نام: صعودی</option>
            <option value="name_desc">نام: نزولی</option>
          </select>
        </div>

        {/* Preserve limit */}
        <input type="hidden" name="limit" value={filters.limit} />

        {/* Submit */}
        <div className="flex items-end">
          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-[#1E413C] px-5 text-sm font-bold text-white transition hover:bg-[#152E2B]"
          >
            اعمال فیلترها
          </button>
        </div>
      </div>
    </form>
  );
}
