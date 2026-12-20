"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DateObject from "react-date-object";
import DatePicker from "react-multi-date-picker";

import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";

import { Search, CalendarDays, RotateCcw } from "lucide-react";

export default function OrdersFilters({ filters }) {
  const router = useRouter();

  const [search, setSearch] = useState(filters.search || "");
  const [period, setPeriod] = useState(filters.period || "day");

  // تاریخ در State همیشه به‌صورت Persian DateObject نگهداری می‌شود.
  const [date, setDate] = useState(() => {
    if (!filters.date) return null;

    return new DateObject({
      date: filters.date,
      calendar: gregorian,
      locale: gregorian_en,
    }).convert(persian, persian_fa);
  });

  function handleSubmit(event) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (date) {
      const gregorianDate = date
        .convert(gregorian, gregorian_en)
        .format("YYYY-MM-DD");

      params.set("date", gregorianDate);
    }

    const trimmedSearch = search.trim();

    if (trimmedSearch) {
      params.set("search", trimmedSearch);
    }

    params.set("period", period);
    params.set("page", "1");

    router.push(`/panel/orders?${params.toString()}`);
  }

  function handleReset() {
    setSearch("");
    setPeriod("day");
    setDate(null);

    router.push("/panel/orders");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-brand-green/10 bg-brand-warm-cream/50 p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <CalendarDays size={19} className="text-brand-green" />

        <h2 className="font-bold text-brand-green">جستجو و فیلتر سفارشات</h2>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="موبایل، شناسه کاربر یا شماره سفارش"
            className="h-12 w-full rounded-xl border border-gray-200 bg-white pr-10 pl-3 text-sm outline-none transition focus:border-brand-green"
          />
        </div>

        {/* Persian Date Picker */}
        <DatePicker
          calendar={persian}
          locale={persian_fa}
          value={date}
          onChange={(value) => {
            setDate(value || null);
          }}
          format="YYYY/MM/DD"
          calendarPosition="bottom-right"
          inputClass="h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-green"
          placeholder="انتخاب تاریخ شمسی"
          containerClassName="w-full"
        />

        {/* Period */}
        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="h-12 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-green"
        >
          <option value="day">سفارشات یک روز</option>
          <option value="month">سفارشات یک ماه</option>
          <option value="year">سفارشات یک سال</option>
        </select>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-green px-4 text-sm font-bold text-white transition hover:opacity-90"
          >
            <Search size={17} />
            جستجو
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="حذف فیلترها"
            aria-label="حذف فیلترها"
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-burgundy text-white transition hover:opacity-90"
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </div>
    </form>
  );
}
