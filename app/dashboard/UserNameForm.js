"use client";

import { useActionState, useEffect, useState } from "react";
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
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

import { toast } from "sonner";
import { setFullName } from "@/auth/auth";

const DatePicker = dynamic(() => import("react-multi-date-picker"), {
  ssr: false,
  loading: () => (
    <div className="h-12 w-full animate-pulse rounded-xl bg-gray-100" />
  ),
});

const initialState = {
  status: "idle",
  message: "",
};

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
  const [birthDate, setBirthDate] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);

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

  // Convert Persian date to Gregorian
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
                disabled={isPending}
                placeholder="روز، ماه و سال تولد خود را انتخاب کنید"
                inputClass="w-full rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-cool-white)] py-3 pr-10 pl-3 text-sm text-[var(--brand-black)] outline-none transition focus:border-brand-green focus:bg-white"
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
            disabled={isPending}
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
