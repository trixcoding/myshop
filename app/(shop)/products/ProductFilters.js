"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";

const GENDERS = [
  { value: "", label: "همه" },
  { value: "men", label: "مردانه" },
  { value: "women", label: "زنانه" },
  { value: "unisex", label: "یونیسکس" },
];

export default function ProductFilters({ categories = [] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("query") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [gender, setGender] = useState(searchParams.get("gender") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [showFilters, setShowFilters] = useState(false);

  function applyFilters(overrides = {}) {
    const params = new URLSearchParams();

    const next = {
      query,
      category,
      gender,
      minPrice,
      maxPrice,
      ...overrides,
    };

    if (next.query?.trim()) params.set("query", next.query.trim());
    if (next.category) params.set("category", next.category);
    if (next.gender) params.set("gender", next.gender);
    if (next.minPrice) params.set("minPrice", next.minPrice);
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);

    // با تغییر هر فیلتر، برگرد به صفحه ۱
    params.set("page", "1");

    router.push(`/products?${params.toString()}`);
  }

  function handleReset() {
    setQuery("");
    setCategory("");
    setGender("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  const hasActiveFilter = Boolean(
    query || category || gender || minPrice || maxPrice,
  );

  return (
    <div className="mb-8 space-y-4">
      {/* ردیف اول: سرچ + دکمه نمایش فیلترها */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters();
          }}
          className="relative flex-1"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در نام محصول، برند، دسته‌بندی (مثلاً: هودی، مشکی، اورسایز)..."
            className="w-full rounded-none border border-[#DFE3E0] bg-white py-3 pr-11 pl-24 text-xs text-[#1A1A1A] outline-none transition focus:border-[#1E413C] sm:text-sm"
          />
          <Search
            size={18}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#858A87]"
          />
          <button
            type="submit"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-[#1E413C] px-4 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#152E2B]"
          >
            جستجو
          </button>
        </form>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`inline-flex flex-1 items-center justify-center gap-2 border px-4 py-3 text-xs font-medium transition sm:flex-none ${
              showFilters || hasActiveFilter
                ? "border-[#1E413C] bg-[#1E413C] text-white"
                : "border-[#DFE3E0] bg-white text-[#1A1A1A] hover:border-[#1E413C]"
            }`}
          >
            <SlidersHorizontal size={15} />
            فیلترها
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 border border-[#DFE3E0] bg-white px-3 py-3 text-xs text-[#5B202A] transition hover:border-[#5B202A]"
            >
              <X size={15} />
              حذف
            </button>
          )}
        </div>
      </div>

      {/* دکمه‌های سریع جنسیت */}
      <div className="flex flex-wrap items-center gap-2">
        {GENDERS.map((item) => (
          <button
            key={item.value || "all"}
            type="button"
            onClick={() => {
              setGender(item.value);
              applyFilters({ gender: item.value });
            }}
            className={`border px-4 py-1.5 text-[11px] font-medium transition ${
              gender === item.value
                ? "border-[#1E413C] bg-[#1E413C] text-white"
                : "border-[#E2E6E3] bg-white text-[#555] hover:border-[#1E413C]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* پنل بازشونده دسته‌بندی و محدوده قیمت */}
      {showFilters && (
        <div className="grid grid-cols-1 gap-4 border border-[#E9ECEA] bg-white p-4 sm:grid-cols-4 sm:items-end">
          {/* دسته‌بندی */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-[#646362]">
              دسته‌بندی
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#DFE3E0] bg-[#FAFBFA] px-3 py-2.5 text-xs outline-none focus:border-[#1E413C]"
            >
              <option value="">همه دسته‌بندی‌ها</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* حداقل قیمت */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-[#646362]">
              حداقل قیمت (تومان)
            </label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="مثلاً 500000"
              dir="ltr"
              className="w-full border border-[#DFE3E0] bg-[#FAFBFA] px-3 py-2.5 text-xs outline-none focus:border-[#1E413C]"
            />
          </div>

          {/* حداکثر قیمت */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-[#646362]">
              حداکثر قیمت (تومان)
            </label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="مثلاً 5000000"
              dir="ltr"
              className="w-full border border-[#DFE3E0] bg-[#FAFBFA] px-3 py-2.5 text-xs outline-none focus:border-[#1E413C]"
            />
          </div>

          {/* اعمال فیلتر */}
          <button
            type="button"
            onClick={() => applyFilters()}
            className="w-full bg-[#1E413C] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#152E2B]"
          >
            اعمال فیلتر
          </button>
        </div>
      )}
    </div>
  );
}
