"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Search, ArrowRight } from "lucide-react";

export default function ProductError({ error, reset }) {
  useEffect(() => {
    // ثبت خطا برای دیباگ یا سرویس مانیتورینگ
    console.error("Product page error:", error);
  }, [error]);

  const isDev = process.env.NODE_ENV === "development";

  return (
    <main
      dir="rtl"
      className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#FAFBFA] px-4 py-14 text-[#1A1A1A] sm:px-7"
    >
      <section className="w-full max-w-xl border border-[#E9ECEA] bg-white p-6 text-center shadow-xs sm:p-10">
        <div className="mb-5 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-[#5B202A]/25" />
          <span className="text-[10px] font-semibold tracking-[0.38em] text-[#1E413C]">
            MONOWEAR
          </span>
          <span className="h-px w-8 bg-[#5B202A]/25" />
        </div>

        <div className="mx-auto mb-4 flex size-12 items-center justify-center border border-[#5B202A]/20 bg-[#5B202A]/[0.04] text-[#5B202A]">
          <AlertTriangle size={20} strokeWidth={1.75} />
        </div>

        <h1 className="mt-3 text-2xl font-medium tracking-tight text-[#1A1A1A] sm:text-3xl">
          خطایی در بارگذاری محصول رخ داد
        </h1>

        <p className="mx-auto mt-3 max-w-md text-xs leading-7 text-[#646362] sm:text-sm">
          ارتباط با سرور یا پایگاه داده به‌طور موقت با مشکل مواجه شد. می‌توانید
          دوباره تلاش کنید یا به بخش محصولات بازگردید.
        </p>

        {isDev && error?.message && (
          <pre
            dir="ltr"
            className="mt-5 max-h-32 overflow-auto border border-[#5B202A]/15 bg-[#5B202A]/[0.03] p-3 text-left text-[11px] text-[#5B202A]"
          >
            <code>{error.message}</code>
          </pre>
        )}

        <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#1E413C] px-5 py-3 text-xs font-medium text-white transition hover:bg-[#152E2B] active:scale-[0.99] sm:w-auto"
          >
            <RotateCcw size={15} />
            <span>تلاش مجدد</span>
          </button>

          <Link
            href="/products"
            className="inline-flex w-full items-center justify-center gap-2 border border-[#E9ECEA] bg-[#FAFBFA] px-5 py-3 text-xs font-medium text-[#1A1A1A] transition hover:border-[#1E413C] hover:text-[#1E413C] sm:w-auto"
          >
            <Search size={15} />
            <span>مشاهده محصولات</span>
          </Link>

          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 border border-[#E9ECEA] bg-white px-4 py-3 text-xs font-medium text-[#646362] transition hover:border-[#1E413C] hover:text-[#1E413C] sm:w-auto"
          >
            <ArrowRight size={15} />
            <span>خانه</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
