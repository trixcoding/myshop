"use client";

import { useActionState, useEffect, useState } from "react";
import DateObject from "react-date-object";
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
  CheckCircle2,
  AlertCircle,
  X,
  ChevronDown,
} from "lucide-react";

import { toast } from "sonner";
import { setFullName } from "@/auth/auth";

const initialState = {
  status: "idle",
  message: "",
};

const months = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

// Current Persian date
const today = new DateObject({
  calendar: persian,
  locale: persian_fa,
});

const currentYear = today.year;
const currentMonth = today.month.number;
const currentDay = today.day;

// Available years
const years = Array.from(
  { length: currentYear - 1300 + 1 },
  (_, index) => currentYear - index,
);

// Branded Notification
function showNotification(status, message) {
  toast.custom(
    (id) => {
      const isSuccess = status === "success";

      return (
        <div
          dir="rtl"
          className="flex w-[calc(100vw-32px)] items-start gap-3 rounded-xl border border-[#E9ECEA] bg-white p-4 shadow-2xl shadow-black/10 sm:w-[390px]"
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              isSuccess ? "bg-brand-green/10" : "bg-brand-burgundy/10"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 size={22} className="text-brand-green" />
            ) : (
              <AlertCircle size={22} className="text-brand-burgundy" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1A1A1A]">
                {isSuccess ? "اطلاعات شما ثبت شد" : "ثبت اطلاعات ناموفق بود"}
              </h3>

              <button
                type="button"
                onClick={() => toast.dismiss(id)}
                aria-label="بستن اعلان"
                className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-6 text-gray-500">{message}</p>
          </div>
        </div>
      );
    },
    {
      duration: 4500,
    },
  );
}

export default function UserNameForm({ hidden = false }) {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [birthDate, setBirthDate] = useState("");

  const [state, formAction, isPending] = useActionState(
    setFullName,
    initialState,
  );

  // Show notification after Server Action response
  useEffect(() => {
    if (state.status === "success" || state.status === "error") {
      showNotification(state.status, state.message);
    }
  }, [state]);

  // Convert selected Persian date to Gregorian
  function updateBirthDate(y, m, d) {
    if (!y || !m || !d) {
      setBirthDate("");
      return;
    }

    try {
      const persianDate = new DateObject({
        year: Number(y),
        month: Number(m),
        day: Number(d),
        calendar: persian,
        locale: persian_fa,
      });

      // Validate date
      if (
        persianDate.year !== Number(y) ||
        persianDate.month.number !== Number(m) ||
        persianDate.day !== Number(d)
      ) {
        setBirthDate("");
        return;
      }

      // Prevent future dates
      if (
        Number(y) > currentYear ||
        (Number(y) === currentYear && Number(m) > currentMonth) ||
        (Number(y) === currentYear &&
          Number(m) === currentMonth &&
          Number(d) > currentDay)
      ) {
        setBirthDate("");
        return;
      }

      const gregorianDate = persianDate.convert(gregorian);

      const gYear = String(gregorianDate.year).padStart(4, "0");
      const gMonth = String(gregorianDate.month.number).padStart(2, "0");
      const gDay = String(gregorianDate.day).padStart(2, "0");

      setBirthDate(`${gYear}-${gMonth}-${gDay}`);
    } catch {
      setBirthDate("");
    }
  }

  // Change year
  function handleYearChange(e) {
    const value = e.target.value;

    setYear(value);
    setDay("");
    setBirthDate("");
  }

  // Change month
  function handleMonthChange(e) {
    const value = e.target.value;

    setMonth(value);
    setDay("");
    setBirthDate("");
  }

  // Change day
  function handleDayChange(e) {
    const value = e.target.value;

    setDay(value);
    updateBirthDate(year, month, value);
  }

  // Calculate days in selected Persian month
  const daysInMonth =
    year && month
      ? new DateObject({
          year: Number(year),
          month: Number(month),
          day: 1,
          calendar: persian,
          locale: persian_fa,
        }).month.length
      : 31;

  const availableDays = Array.from(
    { length: daysInMonth },
    (_, index) => index + 1,
  );

  return (
    <div className="mt-5 w-full" hidden={hidden}>
      <div className="w-full max-w-xl rounded-2xl border border-brand-green/15 bg-white p-4 sm:p-5">
        {/* Header */}
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/10 text-brand-green">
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
        <form action={formAction}>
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
                disabled={isPending}
                className="w-full rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 text-sm text-[var(--brand-black)] outline-none transition focus:border-brand-green focus:bg-white disabled:opacity-60"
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
                disabled={isPending}
                className="w-full rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 text-sm text-[var(--brand-black)] outline-none transition focus:border-brand-green focus:bg-white disabled:opacity-60"
              />
            </div>
          </div>

          {/* Gender */}
          <div className="mt-4">
            <label className="mb-2 block text-xs font-semibold text-gray-600">
              جنسیت
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  required
                  disabled={isPending}
                  className="peer sr-only"
                />

                <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] py-3 text-sm text-gray-500 transition hover:border-brand-green/40 peer-checked:border-brand-green peer-checked:bg-brand-green/5 peer-checked:text-brand-green">
                  <Mars size={18} />
                  <span className="font-semibold">مرد</span>
                </div>
              </label>

              <label className="cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  required
                  disabled={isPending}
                  className="peer sr-only"
                />

                <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] py-3 text-sm text-gray-500 transition hover:border-brand-green/40 peer-checked:border-brand-green peer-checked:bg-brand-green/5 peer-checked:text-brand-green">
                  <Venus size={18} />
                  <span className="font-semibold">زن</span>
                </div>
              </label>
            </div>
          </div>

          {/* Birth Date */}
          <div className="mt-4">
            <label className="mb-2 block text-xs font-semibold text-gray-600">
              تاریخ تولد
            </label>

            <div dir="rtl" className="grid grid-cols-3 gap-2">
              {/* Day */}
              <div>
                <label
                  htmlFor="birthDay"
                  className="mb-1.5 block text-[11px] text-gray-400"
                >
                  روز
                </label>

                <div className="relative">
                  <select
                    id="birthDay"
                    value={day}
                    onChange={handleDayChange}
                    disabled={isPending || !year || !month}
                    className="w-full appearance-none rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 pl-8 text-sm text-[var(--brand-black)] outline-none transition focus:border-brand-green focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">روز</option>

                    {availableDays.map((item) => {
                      const isFuture =
                        Number(year) === currentYear &&
                        Number(month) === currentMonth &&
                        item > currentDay;

                      return (
                        <option key={item} value={item} disabled={isFuture}>
                          {item}
                        </option>
                      );
                    })}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              {/* Month */}
              <div>
                <label
                  htmlFor="birthMonth"
                  className="mb-1.5 block text-[11px] text-gray-400"
                >
                  ماه
                </label>

                <div className="relative">
                  <select
                    id="birthMonth"
                    value={month}
                    onChange={handleMonthChange}
                    disabled={isPending || !year}
                    className="w-full appearance-none rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 pl-8 text-sm text-[var(--brand-black)] outline-none transition focus:border-brand-green focus:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">ماه</option>

                    {months.map((item, index) => {
                      const monthNumber = index + 1;

                      const isFuture =
                        Number(year) === currentYear &&
                        monthNumber > currentMonth;

                      return (
                        <option
                          key={monthNumber}
                          value={monthNumber}
                          disabled={isFuture}
                        >
                          {item}
                        </option>
                      );
                    })}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              {/* Year */}
              <div>
                <label
                  htmlFor="birthYear"
                  className="mb-1.5 block text-[11px] text-gray-400"
                >
                  سال
                </label>

                <div className="relative">
                  <select
                    id="birthYear"
                    value={year}
                    onChange={handleYearChange}
                    disabled={isPending}
                    className="w-full appearance-none rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] px-3 py-3 pl-8 text-sm text-[var(--brand-black)] outline-none transition focus:border-brand-green focus:bg-white disabled:opacity-50"
                  >
                    <option value="">سال</option>

                    {years.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>
            </div>

            {/* Hidden Gregorian Date */}
            <input type="hidden" name="birthDate" value={birthDate} />

            <div className="mt-2 flex items-center gap-1.5">
              <CalendarDays size={13} className="text-gray-400" />

              <p className="text-[11px] leading-5 text-gray-400">
                {birthDate
                  ? "تاریخ تولد انتخاب‌شده با موفقیت تبدیل شد."
                  : "سال، ماه و روز تولد خود را انتخاب کنید."}
              </p>
            </div>

            <p className="mt-1 text-[11px] leading-5 text-gray-400">
              ثبت تاریخ تولد برای تکمیل اطلاعات حساب کاربری و فعال‌سازی هدیه
              تولد الزامی است.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending || !birthDate}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-3 text-xs font-bold text-white transition duration-300 hover:bg-brand-green/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isPending ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                در حال ثبت اطلاعات...
              </>
            ) : (
              <>
                ثبت اطلاعات
                <ArrowLeft size={15} />
              </>
            )}
          </button>
        </form>

        {/* Brand Footer */}
        <div className="mt-5 border-t border-[#E9ECEA] pt-3 text-center">
          <span className="text-[9px] font-semibold tracking-[0.3em] text-brand-green/70">
            M BRAND
          </span>
        </div>
      </div>
    </div>
  );
}
