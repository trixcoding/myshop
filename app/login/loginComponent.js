"use client";

import { useActionState, useState, useEffect } from "react";
import { sendCodeAction, verifyCodeAction } from "@/app/actions/login.js";

export default function LoginComponent() {
  const [number, setNumber] = useState("");
  const [step, setStep] = useState(1);

  const [sendState, sendAction, isSending] = useActionState(sendCodeAction, {
    success: false,
    error: null,
  });

  const [verifyState, verifyAction, isVerifying] = useActionState(
    verifyCodeAction,
    { success: false, error: null },
  );

  useEffect(() => {
    if (sendState.success && step === 1) {
      setStep(2);
    }
  }, [sendState.success, step]);

  return (
    <main
      dir="rtl"
      className="min-h-screen w-full bg-brand-cool-white flex items-center justify-center px-4 py-4"
    >
      <div className="w-full max-w-sm flex flex-col justify-center">
        {/* Brand */}
        <header className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-11 h-11 bg-brand-green rounded-full mb-2">
            <span className="text-brand-warm-cream text-xl font-serif">+</span>
          </div>

          <h1 className="text-xl font-serif font-semibold tracking-widest text-brand-green">
            Brand Name
          </h1>
        </header>

        {/* Login Card */}
        <section className="bg-brand-card-white border border-brand-light-gray rounded-2xl p-5 sm:p-6 shadow-sm">
          {/* Step Indicator */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <div
              className={`flex items-center gap-2 text-xs ${
                step === 1
                  ? "text-brand-green font-bold"
                  : "text-brand-stone-gray"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                  step === 1
                    ? "bg-brand-green text-white"
                    : "bg-brand-light-gray"
                }`}
              >
                1
              </span>
              شماره همراه
            </div>

            <div className="w-8 h-px bg-brand-stone-gray/50" />

            <div
              className={`flex items-center gap-2 text-xs ${
                step === 2
                  ? "text-brand-green font-bold"
                  : "text-brand-stone-gray"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                  step === 2
                    ? "bg-brand-green text-white"
                    : "bg-brand-light-gray"
                }`}
              >
                2
              </span>
              تأیید هویت
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-5">
            <h2 className="text-xl font-bold text-brand-black mb-2">
              {step === 1 ? "به دنیای ما خوش آمدید" : "تأیید شماره همراه"}
            </h2>

            <p className="text-sm leading-6 text-stone-500">
              {step === 1
                ? "برای تجربه خریدی متمایز، شماره همراه خود را وارد کنید."
                : "کد تأیید ارسال‌شده را وارد کنید تا به حساب خود دسترسی پیدا کنید."}
            </p>
          </div>

          {/* Step 1 */}
          {step === 1 && (
            <form action={sendAction} className="space-y-3">
              <div>
                <label
                  htmlFor="number"
                  className="block text-xs font-medium text-brand-black mb-2"
                >
                  شماره همراه
                </label>

                <input
                  id="number"
                  type="tel"
                  name="number"
                  placeholder="0912 000 0000"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  required
                  dir="ltr"
                  autoComplete="tel"
                  className="w-full h-11 bg-brand-cool-white border border-brand-light-gray rounded-lg px-4 text-sm text-brand-black placeholder:text-stone-400 outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/10"
                />
              </div>

              {sendState.error && (
                <p className="text-xs text-brand-burgundy">{sendState.error}</p>
              )}

              {sendState.remainingSeconds && (
                <p className="text-xs text-brand-stone-gray">
                  لطفاً {sendState.remainingSeconds} ثانیه دیگر دوباره تلاش
                  کنید.
                </p>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="w-full h-11 bg-brand-green hover:bg-brand-green-hover text-white text-sm font-medium rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? "در حال ارسال..." : "دریافت کد تأیید"}
              </button>
            </form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <form action={verifyAction} className="space-y-3">
              <div>
                <label
                  htmlFor="code"
                  className="block text-xs font-medium text-brand-black mb-2"
                >
                  کد تأیید
                </label>

                <input type="hidden" name="number" value={number} />

                <input
                  id="code"
                  type="text"
                  name="code"
                  placeholder="کد ۶ رقمی"
                  required
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="w-full h-11 bg-brand-cool-white border border-brand-light-gray rounded-lg px-4 text-center tracking-[0.5em] text-lg text-brand-black placeholder:text-stone-400 placeholder:tracking-normal outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/10"
                />
              </div>

              {verifyState.error && (
                <p className="text-xs text-brand-burgundy">
                  {verifyState.error}
                </p>
              )}

              {verifyState.success && (
                <p className="text-xs text-brand-green">
                  ورود موفقیت‌آمیز بود.
                </p>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full h-11 bg-brand-green hover:bg-brand-green-hover text-white text-sm font-medium rounded-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isVerifying ? "در حال بررسی..." : "تأیید و ورود"}
              </button>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-xs text-stone-500 hover:text-brand-green transition py-1"
              >
                تغییر شماره همراه
              </button>
            </form>
          )}

          {/* Footer */}
          <div className="mt-5 pt-3 border-t border-brand-light-gray">
            <p className="text-[11px] text-center text-stone-400 leading-5">
              با ورود به حساب کاربری، شرایط و قوانین استفاده از فروشگاه را
              می‌پذیرید.
            </p>
          </div>
        </section>

        {/* Bottom Branding */}
        <footer className="text-center mt-3">
          <p className="text-[10px] tracking-[0.25em] text-brand-stone-gray">
            شعار ما اینجا قرار میگیرد
          </p>
        </footer>
      </div>
    </main>
  );
}
