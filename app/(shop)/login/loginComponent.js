"use client";

import { useActionState, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { sendCodeAction, verifyCodeAction } from "@/actions/login.js";
import {
  Phone,
  ShieldCheck,
  Check,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

const initialState = {
  success: false,
  error: null,
  remainingSeconds: null,
};

// ==========================================
// Iconic Full-Vector SVG Brand Mark: MONOWEAR
// ==========================================

function MonowearLogo({ className = "h-5 sm:h-6" }) {
  return (
    <svg
      viewBox="0 0 434 68"
      className={`${className} w-auto select-none`}
      fill="none"
      role="img"
      aria-label="MONOWEAR"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 52V16L27 38L42 16V52"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="74"
        cy="34"
        r="17.5"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      <path
        d="M109 52V16L137 52V16"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="171"
        cy="34"
        r="17.5"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      <path
        d="M205 16L216 52L229 28L242 52L253 16"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M295 16H271V52H295M271 34H290"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M313 52L330 16L347 52M320 39H340"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M365 52V16H382C389 16 394 20.5 394 26.5C394 32.5 389 37 382 37H365M380 37L395 52"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="415" cy="48" r="5" className="fill-brand-burgundy" />
    </svg>
  );
}

export default function LoginComponent() {
  const [number, setNumber] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState(1);

  const sendRequested = useRef(false);

  const [sendState, sendAction, isSending] = useActionState(
    sendCodeAction,
    initialState,
  );

  const [verifyState, verifyAction, isVerifying] = useActionState(
    verifyCodeAction,
    initialState,
  );

  useEffect(() => {
    if (!sendRequested.current || isSending) return;

    sendRequested.current = false;

    if (sendState.success) {
      if (sendState.devOtp) {
        alert(`کد تأیید تست: ${sendState.devOtp}`);
      }
      setStep(2);
      setCode("");
    }
  }, [sendState, isSending]);

  function handleChangeNumber() {
    setStep(1);
    setCode("");
  }

  function handleNumberChange(e) {
    const value = e.target.value.replace(/\D/g, "").slice(0, 11);
    setNumber(value);
  }

  function handleCodeChange(e) {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(value);
  }

  return (
    <div
      dir="rtl"
      className="flex w-full items-center justify-center overflow-x-hidden px-4 pb-4 pt-0 text-[#1A1A1A] sm:pt-2 md:-mt-10 lg:-mt-14"
    >
      <div className="flex w-full max-w-[400px] flex-col justify-center">
        {/* Brand Header */}
        <header className="mb-5 flex flex-col items-center text-center">
          <Link
            href="/"
            aria-label="MONOWEAR Home"
            className="text-[#1E413C] transition-opacity hover:opacity-80"
          >
            <MonowearLogo className="h-5 sm:h-6" />
          </Link>
          <p
            dir="ltr"
            className="mt-2 text-[9px] font-medium tracking-[0.38em] text-[#8B918E]"
          >
            BEYOND THE ORDINARY
          </p>
        </header>

        {/* Login Card */}
        <section className="border border-[#E9ECEA] bg-white p-5 shadow-sm sm:p-6">
          {/* Minimal Stepper */}
          <div className="mb-5 flex items-center justify-center gap-3">
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#1E413C]">
              <span
                className={`flex size-6 items-center justify-center text-[11px] font-bold transition ${
                  step > 1
                    ? "bg-brand-warm-cream text-[#1E413C]"
                    : "bg-[#1E413C] text-white"
                }`}
              >
                {step > 1 ? <Check size={13} strokeWidth={2.5} /> : "۱"}
              </span>
              شماره همراه
            </div>

            <div
              className={`h-px w-8 transition-colors ${
                step === 2 ? "bg-[#1E413C]" : "bg-[#E9ECEA]"
              }`}
            />

            <div
              className={`flex items-center gap-2 text-[11px] transition ${
                step === 2 ? "font-bold text-[#1E413C]" : "text-[#8B918E]"
              }`}
            >
              <span
                className={`flex size-6 items-center justify-center text-[11px] font-bold transition ${
                  step === 2
                    ? "bg-[#1E413C] text-white"
                    : "border border-[#E9ECEA] bg-[#FAFBFA] text-[#8B918E]"
                }`}
              >
                ۲
              </span>
              کد تأیید
            </div>
          </div>

          {/* Heading */}
          <div className="mb-5 text-center">
            <h1 className="text-lg font-medium tracking-tight text-[#1A1A1A] sm:text-xl">
              {step === 1 ? "ورود یا ثبت‌نام" : "تأیید شماره همراه"}
            </h1>

            <p className="mt-1.5 text-xs leading-6 text-[#646362]">
              {step === 1 ? (
                "برای ادامه خرید و دسترسی به حساب کاربری، شماره همراه خود را وارد کنید."
              ) : (
                <>
                  کد ۶ رقمی ارسال‌شده به{" "}
                  <span
                    dir="ltr"
                    className="inline-block font-mono font-semibold text-[#1E413C]"
                  >
                    {number}
                  </span>{" "}
                  را وارد کنید.
                </>
              )}
            </p>
          </div>

          {/* Step 1: Phone Number */}
          {step === 1 && (
            <form
              action={sendAction}
              onSubmit={() => {
                sendRequested.current = true;
              }}
              className="space-y-3.5"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="number"
                  className="block text-[11px] font-medium text-[#646362]"
                >
                  شماره موبایل
                </label>

                <div className="relative">
                  <Phone
                    size={16}
                    strokeWidth={1.6}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8B918E]"
                  />

                  <input
                    id="number"
                    type="tel"
                    name="number"
                    placeholder="09120000000"
                    value={number}
                    onChange={handleNumberChange}
                    required
                    minLength={11}
                    maxLength={11}
                    pattern="09[0-9]{9}"
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="tel"
                    className="h-11 w-full border border-[#DFE3E0] bg-[#FAFBFA] pr-10 pl-4 text-center font-mono text-sm tracking-[0.15em] text-[#1A1A1A] outline-none transition placeholder:tracking-normal placeholder:text-[#A0A5A2] focus:border-[#1E413C] focus:bg-white focus:ring-2 focus:ring-[#1E413C]/10"
                  />
                </div>
              </div>

              {sendState.error && (
                <div className="flex items-start gap-2 border border-brand-burgundy/20 bg-brand-burgundy/[0.04] px-3 py-2 text-xs leading-5 text-brand-burgundy">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{sendState.error}</span>
                </div>
              )}

              {sendState.remainingSeconds > 0 && (
                <p className="text-center text-xs leading-5 text-[#646362]">
                  امکان ارسال مجدد تا{" "}
                  <span className="font-bold tabular-nums text-[#1E413C]">
                    {sendState.remainingSeconds}
                  </span>{" "}
                  ثانیه دیگر.
                </p>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="flex h-11 w-full items-center justify-center gap-2 bg-[#1E413C] text-xs font-medium tracking-wide text-white transition duration-300 hover:bg-[#152E2B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSending ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    در حال ارسال کد...
                  </>
                ) : (
                  "دریافت کد تأیید"
                )}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <form action={verifyAction} className="space-y-3.5">
              <input type="hidden" name="number" value={number} />

              <div className="space-y-1.5">
                <label
                  htmlFor="code"
                  className="block text-[11px] font-medium text-[#646362]"
                >
                  کد یک‌بارمصرف ۶ رقمی
                </label>

                <div className="relative">
                  <ShieldCheck
                    size={16}
                    strokeWidth={1.6}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8B918E]"
                  />

                  <input
                    id="code"
                    type="text"
                    name="code"
                    placeholder="••••••"
                    value={code}
                    onChange={handleCodeChange}
                    required
                    minLength={6}
                    maxLength={6}
                    pattern="[0-9]{6}"
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className="h-11 w-full border border-[#DFE3E0] bg-[#FAFBFA] pr-10 pl-4 text-center font-mono text-lg font-semibold tracking-[0.55em] text-[#1E413C] outline-none transition placeholder:tracking-[0.4em] placeholder:text-[#B0B5B2] focus:border-[#1E413C] focus:bg-white focus:ring-2 focus:ring-[#1E413C]/10"
                  />
                </div>
              </div>

              {verifyState.error && (
                <div className="flex items-start gap-2 border border-brand-burgundy/20 bg-brand-burgundy/[0.04] px-3 py-2 text-xs leading-5 text-brand-burgundy">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>{verifyState.error}</span>
                </div>
              )}

              {verifyState.success && (
                <div className="flex items-center justify-center gap-2 border border-[#1E413C]/20 bg-[#E8EFED] px-3 py-2 text-xs font-medium text-[#1E413C]">
                  <Check size={15} />
                  با موفقیت وارد حساب کاربری شدید.
                </div>
              )}

              <button
                type="submit"
                disabled={isVerifying || code.length !== 6}
                className="flex h-11 w-full items-center justify-center gap-2 bg-[#1E413C] text-xs font-medium tracking-wide text-white transition duration-300 hover:bg-[#152E2B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isVerifying ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    در حال بررسی...
                  </>
                ) : (
                  "ورود به حساب کاربری"
                )}
              </button>

              <button
                type="button"
                onClick={handleChangeNumber}
                disabled={isVerifying}
                className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs text-[#646362] transition hover:text-[#1E413C] disabled:opacity-50"
              >
                <ArrowRight size={13} />
                تغییر شماره همراه
              </button>
            </form>
          )}

          {/* Terms */}
          <div className="mt-5 border-t border-[#E9ECEA] pt-4">
            <p className="text-center text-[10px] leading-5 text-[#8B918E]">
              با ورود به حساب کاربری، شرایط و قوانین استفاده از فروشگاه را
              می‌پذیرید.
            </p>
          </div>
        </section>

        {/* Bottom Signature */}
        <footer className="mt-4 text-center">
          <p dir="ltr" className="text-[9px] tracking-[0.35em] text-[#999E9B]">
            MONOWEAR · EST. 2026
          </p>
        </footer>
      </div>
    </div>
  );
}
