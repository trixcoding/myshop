export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Package,
  Tags,
  Ruler,
  ChevronLeft,
  FolderOpen,
  Hash,
  Pencil,
  ArrowUpLeft,
} from "lucide-react";

import { getCategories } from "@/(admin)/actions/category";
import DeleteCategoryButton from "./DeleteCategoryBtn";

const sizeTypeInfo = {
  alpha: {
    label: "حروفی",
    example: "S / M / L / XL",
  },
  numeric: {
    label: "عددی",
    example: "38 / 40 / 42",
  },
  shoe: {
    label: "سایز کفش",
    example: "40 / 41 / 42",
  },
  free: {
    label: "فری‌سایز",
    example: "Free Size",
  },
  none: {
    label: "بدون سایزبندی",
    example: "No Size",
  },
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  const totalCategories = categories?.length || 0;

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#F3F5F4] px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
              <span>پنل مدیریت</span>
              <ChevronLeft size={13} />
              <span className="text-brand-green">دسته‌بندی‌ها</span>
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#1A1A1A] sm:text-3xl">
                دسته‌بندی محصولات
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                مدیریت و سازمان‌دهی دسته‌بندی‌های فروشگاه
              </p>
            </div>
          </div>

          <Link
            href="/panel/categories/add"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#152E2B] active:scale-[0.98]"
          >
            <Plus size={19} />
            افزودن دسته‌بندی
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-brand-warm-cream p-2.5 text-brand-green">
                <Tags size={21} />
              </div>

              <span className="text-[11px] text-gray-400">
                مجموع دسته‌بندی‌ها
              </span>
            </div>

            <div className="mt-4 flex items-end gap-2">
              <span className="text-3xl font-black tabular-nums text-[#1A1A1A]">
                {totalCategories}
              </span>
              <span className="pb-1 text-xs text-gray-400">دسته‌بندی</span>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-[#E8EFED] p-2.5 text-brand-green">
                <Ruler size={21} />
              </div>

              <span className="text-[11px] text-gray-400">انواع سایزبندی</span>
            </div>

            <div className="mt-4 flex items-end gap-2">
              <span className="text-3xl font-black tabular-nums text-[#1A1A1A]">
                {new Set(categories?.map((item) => item.size_type)).size || 0}
              </span>
              <span className="pb-1 text-xs text-gray-400">نوع سایزبندی</span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-brand-green/10 p-2.5 text-brand-green">
                <FolderOpen size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#1A1A1A]">لیست دسته‌بندی‌ها</h2>
                <p className="mt-1 text-xs text-gray-400">
                  تمام دسته‌بندی‌های ثبت‌شده
                </p>
              </div>
            </div>

            <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-500">
              {totalCategories} مورد
            </span>
          </div>

          {totalCategories > 0 ? (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-[#FAFBFA] text-xs text-gray-400">
                      <th className="px-6 py-4 font-medium">دسته‌بندی</th>
                      <th className="px-6 py-4 font-medium">Slug</th>
                      <th className="px-6 py-4 font-medium">نوع سایزبندی</th>
                      <th className="px-6 py-4 text-left font-medium">
                        عملیات
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {categories.map((category) => {
                      const sizeInfo = sizeTypeInfo[category.size_type] || {
                        label: "تعریف‌نشده",
                        example: "-",
                      };

                      return (
                        <tr
                          key={category.id}
                          className="transition hover:bg-[#FAFBFA]"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              {category.imageUrl ? (
                                <div className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                                  <Image
                                    src={category.imageUrl}
                                    alt={category.name}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-green">
                                  <Package size={19} />
                                </div>
                              )}

                              <span className="text-sm font-bold text-[#1A1A1A]">
                                {category.name}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <span
                              dir="ltr"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500"
                            >
                              <Hash size={13} />
                              {category.slug}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex flex-col items-start gap-1.5">
                              <span className="rounded-lg bg-[#E8EFED] px-3 py-1.5 text-xs font-bold text-brand-green">
                                {sizeInfo.label}
                              </span>
                              <span
                                dir="ltr"
                                className="text-[10px] text-gray-400"
                              >
                                {sizeInfo.example}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex items-center justify-end gap-2">
                              <Link
                                href={`/panel/categories/edit/${category.id}`}
                                title="ویرایش دسته‌بندی"
                                className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-brand-green hover:bg-brand-green/5 hover:text-brand-green"
                              >
                                <Pencil size={16} />
                              </Link>
                              <DeleteCategoryButton id={category.id} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="divide-y divide-gray-100 md:hidden">
                {categories.map((category) => {
                  const sizeInfo = sizeTypeInfo[category.size_type] || {
                    label: "تعریف‌نشده",
                    example: "-",
                  };

                  return (
                    <article key={category.id} className="space-y-4 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {category.imageUrl ? (
                            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                              <Image
                                src={category.imageUrl}
                                alt={category.name}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-green">
                              <Package size={20} />
                            </div>
                          )}

                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-[#1A1A1A]">
                              {category.name}
                            </h3>

                            <p
                              dir="ltr"
                              className="mt-1 truncate text-xs text-gray-400"
                            >
                              {category.slug}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-[#E8EFED] px-2.5 py-1.5 text-[11px] font-bold text-brand-green">
                          {sizeInfo.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                        <div className="flex items-center gap-1.5 text-xs text-gray-400">
                          <Ruler size={14} />
                          <span dir="ltr">{sizeInfo.example}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/panel/categories/edit/${category.id}`}
                            title="ویرایش دسته‌بندی"
                            className="flex size-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-brand-green hover:text-brand-green"
                          >
                            <Pencil size={16} />
                          </Link>
                          <DeleteCategoryButton id={category.id} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <div className="mb-5 rounded-2xl bg-brand-warm-cream p-5 text-brand-green">
                <FolderOpen size={35} />
              </div>

              <h3 className="font-bold text-[#1A1A1A]">
                هنوز دسته‌بندی‌ای ثبت نشده
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-7 text-gray-400">
                برای سازمان‌دهی محصولات فروشگاه، اولین دسته‌بندی خودت را ایجاد
                کن.
              </p>

              <Link
                href="/panel/categories/add"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-white transition hover:bg-[#152E2B]"
              >
                <Plus size={18} />
                ایجاد اولین دسته‌بندی
              </Link>
            </div>
          )}
        </section>

        {/* Footer Note */}
        <div className="flex items-start gap-2 rounded-xl border border-[#E3EAE7] bg-[#EAF0ED] p-4 text-xs leading-6 text-brand-green">
          <ArrowUpLeft size={17} className="mt-1 shrink-0" />
          <p>
            نوع سایزبندی هر دسته‌بندی هنگام افزودن محصول برای ساخت Variantها
            استفاده می‌شود. در انتخاب آن دقت کن.
          </p>
        </div>
      </div>
    </main>
  );
}
