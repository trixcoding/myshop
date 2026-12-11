"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import persian from "react-date-object/calendars/persian";
import gregorian from "react-date-object/calendars/gregorian";
import persian_fa from "react-date-object/locales/persian_fa";

import {
  UserRound,
  Sparkles,
  ArrowLeft,
  Mars,
  Venus,
  CalendarDays,
} from "lucide-react";

import { setFullName } from "@/auth/auth";

const DatePicker = dynamic(() => import("react-multi-date-picker"), {
  ssr: false,
  loading: () => (
    <div className="h-12 w-full animate-pulse rounded-xl bg-gray-100" />
  ),
});

export default function UserNameForm() {
  const [birthDate, setBirthDate] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);

  // Convert Persian date to Gregorian before submitting
  function handleBirthDateChange(date) {
    if (!date) {
      setSelectedDate(null);
      setBirthDate("");
      return;
    }

    const gregorianDate = date.convert(gregorian);

    const year = String(gregorianDate.year).padStart(4, "0");
    const month = String(gregorianDate.month.number).padStart(2, "0");
    const day = String(gregorianDate.day).padStart(2, "0");

    setSelectedDate(date);
    setBirthDate(`${year}-${month}-${day}`);
  }

  return (
    <div className="mt-5 w-full">
      <div className="w-full max-w-xl rounded-2xl border border-[var(--brand-green)]/15 bg-white p-4 sm:p-5">
        {/* Header */}
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-green)]/10 text-[var(--brand-green)]">
            <UserRound size={19} strokeWidth={1.6} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--brand-black)]">
                تکمیل اطلاعات شخصی
              </h3>

              <Sparkles size={14} className="text-[#B49A67]" />
            </div>

            <p className="mt-1 text-xs leading-6 text-gray-500">
              اطلاعات خود را تکمیل کنید تا از پیشنهادها و تخفیف‌های ویژه
              بهره‌مند شوید.
            </p>
          </div>
        </div>

        {/* Form */}
        <form action={setFullName}>
          {/* Name */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="userFirst"
                className="mb-2 block text-xs font-semibold text-gray-600"
              >
                نام
              </label>

              <input
                id="userFirst"
                type="text"
                name="userFirst"
                required
                maxLength={50}
                autoComplete="given-name"
                className="w-full rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 text-sm text-[var(--brand-black)] outline-none transition focus:border-[var(--brand-green)] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="userLast"
                className="mb-2 block text-xs font-semibold text-gray-600"
              >
                نام خانوادگی
              </label>

              <input
                id="userLast"
                type="text"
                name="userLast"
                required
                maxLength={50}
                autoComplete="family-name"
                className="w-full rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 text-sm text-[var(--brand-black)] outline-none transition focus:border-[var(--brand-green)] focus:bg-white"
              />
            </div>
          </div>

          {/* Gender */}
          <div className="mt-4">
            <label className="mb-2 block text-xs font-semibold text-gray-600">
              جنسیت
            </label>

            <div className="grid grid-cols-2 gap-3">
              {/* Male */}
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  required
                  className="peer sr-only"
                />

                <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] py-3 text-sm text-gray-500 transition hover:border-[var(--brand-green)]/40 peer-checked:border-[var(--brand-green)] peer-checked:bg-[var(--brand-green)]/5 peer-checked:text-[var(--brand-green)]">
                  <Mars size={18} />
                  <span className="font-semibold">مرد</span>
                </div>
              </label>

              {/* Female */}
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  required
                  className="peer sr-only"
                />

                <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] py-3 text-sm text-gray-500 transition hover:border-[var(--brand-green)]/40 peer-checked:border-[var(--brand-green)] peer-checked:bg-[var(--brand-green)]/5 peer-checked:text-[var(--brand-green)]">
                  <Venus size={18} />
                  <span className="font-semibold">زن</span>
                </div>
              </label>
            </div>
          </div>

          {/* Birth Date */}
          <div className="mt-4">
            <label
              htmlFor="birthDatePicker"
              className="mb-2 block text-xs font-semibold text-gray-600"
            >
              تاریخ تولد
            </label>

            <div className="relative">
              <DatePicker
                calendar={persian}
                locale={persian_fa}
                value={selectedDate}
                onChange={handleBirthDateChange}
                calendarPosition="bottom-right"
                format="YYYY/MM/DD"
                maxDate={new Date()}
                placeholder="روز، ماه و سال تولد خود را انتخاب کنید"
                inputClass="w-full rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] py-3 pr-10 pl-3 text-sm text-[var(--brand-black)] outline-none transition focus:border-[var(--brand-green)] focus:bg-white"
                containerClassName="w-full"
                id="birthDatePicker"
              />

              <CalendarDays
                size={17}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            <input type="hidden" name="birthDate" value={birthDate} required />

            <p className="mt-2 text-[11px] leading-5 text-gray-400">
              ثبت تاریخ تولد برای تکمیل اطلاعات حساب کاربری و فعال‌سازی هدیه
              تولد الزامی است.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-green)] px-5 py-3 text-xs font-bold text-white transition duration-300 hover:bg-[var(--brand-green-hover)] sm:w-auto"
          >
            ثبت اطلاعات
            <ArrowLeft size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
