"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import DateObject from "react-date-object";
import DatePicker from "react-multi-date-picker";

import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";

import { CalendarDays, ChartLine } from "lucide-react";

export default function ChartFilters({ filters }) {
  const router = useRouter();

  const [period, setPeriod] = useState(filters.period || "month");

  // مقدار اولیه از سرور میلادی دریافت می‌شود
  // و برای نمایش به تقویم شمسی تبدیل می‌شود.
  const [date, setDate] = useState(() => {
    return new DateObject({
      date: filters.date,
      calendar: gregorian,
      locale: gregorian_en,
    }).convert(persian, persian_fa);
  });

  function handleSubmit(event) {
    event.preventDefault();

    const params = new URLSearchParams();

    const gregorianDate = date
      .convert(gregorian, gregorian_en)
      .format("YYYY-MM-DD");

    params.set("date", gregorianDate);
    params.set("period", period);

    router.push(`/panel/orders/chart?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-brand-green/10 bg-brand-warm-cream/50 p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <ChartLine size={20} className="text-brand-green" />

        <h2 className="font-bold text-brand-green">بازه گزارش فروش</h2>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {/* Persian Date Picker */}
        <DatePicker
          calendar={persian}
          locale={persian_fa}
          value={date}
          onChange={(value) => {
            setDate(value || date);
          }}
          format="YYYY/MM/DD"
          calendarPosition="bottom-right"
          inputClass="h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-green"
          placeholder="انتخاب تاریخ شمسی"
          containerClassName="w-full"
        />

        {/* Report Period */}
        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="h-12 rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-brand-green"
        >
          <option value="day">گزارش روزانه (ساعتی)</option>
          <option value="month">گزارش ماهانه (روزانه)</option>
          <option value="year">گزارش سالانه (ماهانه)</option>
        </select>

        {/* Submit */}
        <button
          type="submit"
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-green px-5 text-sm font-bold text-white transition hover:opacity-90"
        >
          <CalendarDays size={17} />
          دریافت گزارش
        </button>
      </div>
    </form>
  );
}
