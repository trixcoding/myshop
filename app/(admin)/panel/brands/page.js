import Link from "next/link";

import {
  Plus,
  ArrowRight,
  Tag,
  Layers3,
  Sparkles,
  Hash,
  ChevronLeft,
} from "lucide-react";

import { getBrands } from "@/(admin)/actions/brand";

import AddBrandForm from "./AddBrandForm";
import DeleteBrandButton from "./DeleteBrandButton";

export default async function BrandsPage() {
  const brands = await getBrands();

  return (
    <main
      dir="rtl"
      className="mx-auto w-full max-w-[1500px] space-y-8 p-4 sm:p-6 lg:space-y-10 lg:p-8"
    >
      {/* ================================== */}
      {/* Header */}
      {/* ================================== */}

      <header className="relative isolate overflow-hidden rounded-[24px] bg-[#1E413C] px-5 py-7 text-white shadow-sm sm:rounded-[30px] sm:px-8 sm:py-9 lg:px-10 lg:py-11">
        {/* Decorative elements */}
        <div className="pointer-events-none absolute -left-20 -top-32 -z-10 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -left-8 -top-20 -z-10 h-56 w-56 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 h-72 w-72 rounded-full bg-[#F0E8D7]/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#D8C8A8] sm:text-xs">
              <Sparkles size={14} />
              <span>STORE MANAGEMENT</span>
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                مدیریت برندها
              </h1>

              <p className="mt-3 max-w-md text-xs leading-7 text-white/65 sm:text-sm">
                مدیریت هویت برندها، ساختار محصولات و مجموعه برندهای فروشگاه در
                یک فضای یکپارچه.
              </p>
            </div>
          </div>

          <Link
            href="/panel"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-medium text-white/85 transition hover:border-white/30 hover:bg-white/10"
          >
            <ArrowRight size={15} />
            بازگشت به داشبورد
          </Link>
        </div>

        {/* Header bottom */}
        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5">
          <span className="text-[10px] tracking-[0.15em] text-white/45">
            BRAND DIRECTORY
          </span>

          <span className="text-[10px] text-[#D8C8A8]">M BRAND / ADMIN</span>
        </div>
      </header>

      {/* ================================== */}
      {/* Stats */}
      {/* ================================== */}

      <section className="grid grid-cols-2 gap-3 sm:gap-5">
        <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E9ECEA] bg-white p-4 sm:gap-4 sm:p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#1E413C]/[0.07] text-[#1E413C] sm:size-12">
            <Tag size={21} strokeWidth={1.7} />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 sm:text-xs">تعداد برندها</p>

            <p className="mt-1 text-xl font-bold tabular-nums text-[#1A1A1A] sm:text-2xl">
              {brands.length.toLocaleString("fa-IR")}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E9ECEA] bg-white p-4 sm:gap-4 sm:p-5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F0E8D7] text-[#806B45] sm:size-12">
            <Layers3 size={21} strokeWidth={1.7} />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 sm:text-xs">وضعیت مجموعه</p>

            <p className="mt-1 truncate text-sm font-bold text-[#1A1A1A] sm:text-base">
              {brands.length > 0 ? "فعال" : "بدون برند"}
            </p>
          </div>
        </div>
      </section>

      {/* ================================== */}
      {/* Main Content */}
      {/* ================================== */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-8">
        {/* ================================== */}
        {/* Brand List */}
        {/* ================================== */}

        <section className="min-w-0 overflow-hidden rounded-[22px] border border-[#E9ECEA] bg-white sm:rounded-[26px]">
          {/* List Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9ECEA] px-4 py-5 sm:px-6 sm:py-6">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[#1A1A1A] sm:text-base">
                  فهرست برندها
                </h2>

                <span className="rounded-full bg-[#1E413C]/[0.07] px-2.5 py-1 text-[10px] font-semibold text-[#1E413C]">
                  {brands.length.toLocaleString("fa-IR")}
                </span>
              </div>

              <p className="mt-1.5 text-[10px] text-gray-400 sm:text-xs">
                تمام برندهای ثبت‌شده در فروشگاه
              </p>
            </div>

            <div className="flex items-center gap-2 text-[10px] text-gray-400">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              به‌روزرسانی زنده
            </div>
          </div>

          {/* Empty State */}
          {brands.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center sm:py-24">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-[#F3F5F4] text-[#1E413C]">
                <Tag size={28} strokeWidth={1.4} />
              </div>

              <h3 className="mt-5 text-sm font-bold text-[#1A1A1A]">
                هنوز برندی ثبت نشده است
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-6 text-gray-400">
                اولین برند فروشگاه خود را ایجاد کنید تا در محصولات قابل انتخاب
                باشد.
              </p>

              <a
                href="#add-brand"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1E413C] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#152E2B]"
              >
                <Plus size={16} />
                افزودن اولین برند
              </a>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="divide-y divide-[#F0F1EF] sm:hidden">
                {brands.map((brand, index) => (
                  <article
                    key={brand.id}
                    className="flex items-center gap-3 px-4 py-4 transition hover:bg-[#FAFBFA]"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F3F5F4] text-sm font-bold text-[#1E413C]">
                      {brand.name?.charAt(0)?.toUpperCase() || "B"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-[#1A1A1A]">
                          {brand.name}
                        </h3>

                        <span className="shrink-0 text-[9px] text-gray-300">
                          #{(index + 1).toLocaleString("fa-IR")}
                        </span>
                      </div>

                      <p
                        dir="ltr"
                        className="mt-1 truncate text-left text-[11px] text-gray-400"
                      >
                        {brand.slug}
                      </p>
                    </div>

                    <DeleteBrandButton id={brand.id} />
                  </article>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#FAFBFA] text-[11px] text-gray-400">
                      <th className="w-20 px-6 py-4 text-right font-medium">
                        ردیف
                      </th>

                      <th className="px-6 py-4 text-right font-medium">
                        نام برند
                      </th>

                      <th className="px-6 py-4 text-right font-medium">
                        شناسه انگلیسی
                      </th>

                      <th className="w-24 px-6 py-4 text-center font-medium">
                        عملیات
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0F1EF]">
                    {brands.map((brand, index) => (
                      <tr
                        key={brand.id}
                        className="group transition hover:bg-[#FAFBFA]"
                      >
                        <td className="px-6 py-5 text-xs tabular-nums text-gray-400">
                          {String(index + 1).padStart(2, "0")}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F5F4] text-sm font-bold text-[#1E413C] transition group-hover:bg-[#E9ECEA]">
                              {brand.name?.charAt(0)?.toUpperCase() || "B"}
                            </div>

                            <span className="font-semibold text-[#1A1A1A]">
                              {brand.name}
                            </span>
                          </div>
                        </td>

                        <td
                          dir="ltr"
                          className="px-6 py-5 text-left text-xs text-gray-400"
                        >
                          {brand.slug}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex justify-center">
                            <DeleteBrandButton id={brand.id} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* List Footer */}
              <div className="flex items-center justify-between border-t border-[#E9ECEA] bg-[#FAFBFA] px-4 py-4 sm:px-6">
                <span className="text-[10px] text-gray-400">
                  مجموع برندهای ثبت‌شده
                </span>

                <span className="text-xs font-bold text-[#1E413C]">
                  {brands.length.toLocaleString("fa-IR")} برند
                </span>
              </div>
            </>
          )}
        </section>

        {/* ================================== */}
        {/* Add Brand Sidebar */}
        {/* ================================== */}

        <aside id="add-brand" className="min-w-0 scroll-mt-6 space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Plus size={17} className="text-[#1E413C]" />

            <h2 className="text-sm font-bold text-[#1A1A1A]">
              ایجاد برند جدید
            </h2>
          </div>

          <div className="overflow-hidden rounded-[22px] border border-[#E9ECEA] bg-white sm:rounded-[26px]">
            <div className="flex items-center gap-3 border-b border-[#E9ECEA] bg-[#FAFBFA] px-5 py-4">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#1E413C] text-white">
                <Tag size={19} />
              </div>

              <div>
                <p className="text-xs font-bold text-[#1A1A1A]">اطلاعات برند</p>

                <p className="mt-1 text-[10px] text-gray-400">
                  مشخصات اولیه برند را وارد کنید
                </p>
              </div>
            </div>

            <div className="p-2 sm:p-3">
              <AddBrandForm />
            </div>
          </div>

          {/* Information */}
          <div className="rounded-2xl border border-[#E8E1D4] bg-[#F0E8D7]/40 p-4">
            <div className="flex items-center gap-2 text-[#806B45]">
              <Sparkles size={15} />

              <span className="text-xs font-bold">نکته مهم</span>
            </div>

            <p className="mt-2 text-[11px] leading-6 text-[#806B45]/80">
              برای هر برند از یک Slug انگلیسی و منحصربه‌فرد استفاده کنید. این
              شناسه در آدرس صفحات برند استفاده خواهد شد.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
