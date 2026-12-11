"use client";

import { useActionState, useEffect } from "react";
import {
  MapPin,
  Map,
  Navigation,
  Hash,
  Mail,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { addAddresses } from "@/auth/auth";

const initialState = {
  success: false,
  message: "",
};

export default function AddressForm({ onSuccess, userId }) {
  const [state, formAction, pending] = useActionState(
    addAddresses,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      onSuccess?.();
    }
  }, [state.success, onSuccess]);

  return (
    <div
      className="
  w-full max-w-[540px]
  max-h-[90vh] overflow-y-auto
  bg-[#FAFBFA]
  rounded-2xl
  p-6 sm:p-8
  shadow-2xl
  border border-white/70
  overflow-hidden
"
    >
      <form action={formAction} className="space-y-6 ">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[#EDF0ED] pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF0EA]">
            <MapPin size={21} strokeWidth={1.7} className="text-brand-green" />
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[#202923]">
              اطلاعات آدرس
            </h3>
            <p className="mt-1 text-xs text-[#929B93]">
              مشخصات محل دریافت سفارش را وارد کنید.
            </p>
          </div>
        </div>

        {/* Province & City */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              استان
            </label>

            <div className="relative">
              <Map
                size={17}
                strokeWidth={1.7}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#929C94]"
              />

              <input
                type="text"
                name="province"
                required
                maxLength={100}
                placeholder="مثلاً تهران"
                className="h-[50px] w-full rounded-xl border border-[#E6EAE6] bg-[#F7F8F6] px-4 pr-11 text-sm text-[#202923] outline-none transition-all duration-300 placeholder:text-[#A5ADA6] hover:border-[#B9C9BE] focus:border-brand-green focus:bg-white focus:ring-[3px] focus:ring-brand-green/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              شهر
            </label>

            <div className="relative">
              <Navigation
                size={17}
                strokeWidth={1.7}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#929C94]"
              />

              <input
                type="text"
                name="city"
                required
                maxLength={100}
                placeholder="مثلاً کرج"
                className="h-[50px] w-full rounded-xl border border-[#E6EAE6] bg-[#F7F8F6] px-4 pr-11 text-sm text-[#202923] outline-none transition-all duration-300 placeholder:text-[#A5ADA6] hover:border-[#B9C9BE] focus:border-brand-green focus:bg-white focus:ring-[3px] focus:ring-brand-green/10"
              />
            </div>
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
            نشانی دقیق
          </label>

          <textarea
            name="address"
            required
            maxLength={500}
            rows={3}
            placeholder="نام خیابان، کوچه، محله و جزئیات آدرس..."
            className="min-h-[110px] w-full resize-none rounded-xl border border-[#E6EAE6] bg-[#F7F8F6] p-4 text-sm leading-7 text-[#202923] outline-none transition-all duration-300 placeholder:text-[#A5ADA6] hover:border-[#B9C9BE] focus:border-brand-green focus:bg-white focus:ring-[3px] focus:ring-brand-green/10"
          />
        </div>

        {/* Plaque & Postal Code */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              شماره پلاک
            </label>

            <div className="relative">
              <Hash
                size={17}
                strokeWidth={1.7}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#929C94]"
              />

              <input
                type="text"
                name="plaque"
                required
                maxLength={20}
                placeholder="شماره پلاک"
                className="h-[50px] w-full rounded-xl border border-[#E6EAE6] bg-[#F7F8F6] px-4 pr-11 text-sm text-[#202923] outline-none transition-all duration-300 placeholder:text-[#A5ADA6] hover:border-[#B9C9BE] focus:border-brand-green focus:bg-white focus:ring-[3px] focus:ring-brand-green/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-2.5 block text-[13px] font-medium text-[#343D36]">
              کد پستی
            </label>

            <div className="relative">
              <Mail
                size={17}
                strokeWidth={1.7}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#929C94]"
              />

              <input
                type="text"
                name="postalCode"
                required
                maxLength={10}
                minLength={10}
                inputMode="numeric"
                pattern="[0-9]{10}"
                placeholder="۱۰ رقم کد پستی"
                dir="ltr"
                className="h-[50px] w-full rounded-xl border border-[#E6EAE6] bg-[#F7F8F6] px-4 pr-11 text-sm tracking-widest text-[#202923] outline-none transition-all duration-300 placeholder:text-[#A5ADA6] hover:border-[#B9C9BE] focus:border-brand-green focus:bg-white focus:ring-[3px] focus:ring-brand-green/10"
              />
            </div>
          </div>
        </div>

        {/* Feedback */}
        {state.message && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-2 rounded-xl p-3.5 text-sm ${
              state.success
                ? "bg-[#EDF5EE] text-brand-green"
                : "bg-[#F9EEEE] text-brand-burgundy"
            }`}
          >
            {state.success && <CheckCircle2 size={18} />}
            <span>{state.message}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={pending}
          className="group flex h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-brand-green text-sm font-medium text-brand-cool-white transition-all duration-300 hover:bg-brand-green-hover hover:shadow-lg hover:shadow-brand-green/15 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              در حال ذخیره آدرس...
            </>
          ) : (
            <>
              ثبت و ذخیره آدرس
              <ArrowLeft
                size={17}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
            </>
          )}
        </button>

        <p className="text-center text-[11px] text-[#A0A8A0]">
          اطلاعات آدرس شما برای ارسال سفارش استفاده خواهد شد.
        </p>
      </form>
    </div>
  );
}
