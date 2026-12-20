import Link from "next/link";
import { Search, RotateCcw, SlidersHorizontal } from "lucide-react";

export default function UserFilters({ filters }) {
  return (
    <form
      action="/panel/users"
      method="GET"
      dir="rtl"
      className="min-w-0 space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
        <SlidersHorizontal size={17} className="text-[#1E413C]" />
        جستجو و فیلتر کاربران
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search */}
        <div className="relative min-w-0 lg:col-span-2">
          <Search
            size={17}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            name="search"
            type="search"
            defaultValue={filters.search}
            placeholder="نام یا شماره موبایل..."
            className="h-12 w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50/50 pr-10 pl-3 text-sm outline-none transition focus:border-[#1E413C] focus:bg-white focus:ring-4 focus:ring-[#1E413C]/10"
          />
        </div>

        {/* Gender */}
        <select
          name="sex"
          defaultValue={filters.sex}
          className="h-12 w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-700 outline-none focus:border-[#1E413C] focus:ring-4 focus:ring-[#1E413C]/10"
        >
          <option value="">همه جنسیت‌ها</option>
          <option value="male">مرد</option>
          <option value="female">زن</option>
        </select>

        {/* Sorting */}
        <select
          name="sort"
          defaultValue={filters.sort}
          className="h-12 w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-700 outline-none focus:border-[#1E413C] focus:ring-4 focus:ring-[#1E413C]/10"
        >
          <option value="newest">جدیدترین ثبت‌نام</option>
          <option value="oldest">قدیمی‌ترین ثبت‌نام</option>
          <option value="lastLogin">آخرین ورود</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E413C] px-5 text-sm font-bold text-white transition hover:bg-[#152E2B] sm:flex-none"
        >
          <Search size={16} />
          اعمال فیلتر
        </button>

        <Link
          href="/panel/users"
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
        >
          <RotateCcw size={15} />
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
