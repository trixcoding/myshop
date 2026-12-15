"use client";

import { useActionState, useState, useEffect, useRef } from "react";
import { sendCodeAction, verifyCodeAction } from "@/actions/login.js";

const initialState = {
  success: false,
  error: null,
  remainingSeconds: null,
};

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
      setStep(2);
      setCode("");
    }
  }, [sendState, isSending]);

  function handleChangeNumber() {
    setStep(1);
    setCode("");
  }

  function handleCodeChange(e) {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(value);
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen w-full items-center justify-center bg-brand-cool-white px-4 py-8"
    >
      <div className="flex w-full max-w-sm flex-col justify-center">
        {/* Brand */}
        <header className="mb-7 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-green">
            <span className="font-serif text-xl text-brand-warm-cream">+</span>
          </div>

          <h1 className="font-serif text-xl font-semibold tracking-widest text-brand-green">
            Brand Name
          </h1>
        </header>

        {/* Login Card */}
        <section className="rounded-2xl border border-brand-light-gray bg-brand-card-white p-5 shadow-sm sm:p-7">
          {/* Steps */}
          <div className="mb-7 flex items-center justify-center gap-4">
            <div
              className={`flex items-center gap-2 text-xs ${
                step === 1
                  ? "font-bold text-brand-green"
                  : "text-brand-stone-gray"
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] ${
                  step === 1
                    ? "bg-brand-green text-white"
                    : "bg-brand-light-gray"
                }`}
              >
                1
              </span>
              شماره همراه
            </div>

            <div className="h-px w-9 bg-brand-stone-gray/40" />

            <div
              className={`flex items-center gap-2 text-xs ${
                step === 2
                  ? "font-bold text-brand-green"
                  : "text-brand-stone-gray"
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] ${
                  step === 2
                    ? "bg-brand-green text-white"
                    : "bg-brand-light-gray"
                }`}
              >
                2
              </span>
              کد یک‌بارمصرف
            </div>
          </div>

          {/* Heading */}
          <div className="mb-7 text-center">
            <h2 className="mb-3 text-xl font-bold text-brand-black">
              {step === 1 ? "به دنیای ما خوش آمدید" : "ورود به حساب کاربری"}
            </h2>

            <p className="text-sm leading-7 text-stone-500">
              {step === 1
                ? "برای ادامه خرید و دسترسی به خدمات فروشگاه، شماره همراه خود را وارد کنید."
                : `کد ۶ رقمی ارسال‌شده به شماره ${number} را وارد کنید.`}
            </p>
          </div>

          {/* Step 1 */}
          {step === 1 && (
            <form
              action={sendAction}
              onSubmit={() => {
                sendRequested.current = true;
              }}
              className="space-y-4"
            >
              <div>
                <input
                  id="number"
                  type="tel"
                  name="number"
                  placeholder="0912 000 0000"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  required
                  minLength={11}
                  maxLength={11}
                  pattern="09[0-9]{9}"
                  dir="ltr"
                  autoComplete="tel"
                  className="h-12 w-full rounded-lg border border-brand-light-gray bg-brand-cool-white px-4 text-sm text-brand-black outline-none transition placeholder:text-stone-400 focus:border-brand-green focus:ring-2 focus:ring-brand-green/10"
                />
              </div>

              {sendState.error && (
                <p className="text-xs leading-6 text-brand-burgundy">
                  {sendState.error}
                </p>
              )}

              {sendState.remainingSeconds > 0 && (
                <p className="text-xs leading-6 text-brand-stone-gray">
                  امکان ارسال مجدد تا {sendState.remainingSeconds} ثانیه دیگر
                  وجود ندارد.
                </p>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="h-12 w-full rounded-lg bg-brand-green text-sm font-medium text-white transition duration-300 hover:bg-brand-green-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSending ? "در حال ارسال..." : "ارسال کد ورود"}
              </button>
            </form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <form action={verifyAction} className="space-y-4">
              <input type="hidden" name="number" value={number} />

              <div>
                <input
                  id="code"
                  type="text"
                  name="code"
                  placeholder="کد ۶ رقمی"
                  value={code}
                  onChange={handleCodeChange}
                  required
                  minLength={6}
                  maxLength={6}
                  pattern="[0-9]{6}"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="h-12 w-full rounded-lg border border-brand-light-gray bg-brand-cool-white px-4 text-center text-lg tracking-[0.5em] text-brand-black outline-none transition placeholder:tracking-normal placeholder:text-stone-400 focus:border-brand-green focus:ring-2 focus:ring-brand-green/10"
                />
              </div>
              {sendState.devOtp && (
                <div className="rounded-lg border border-brand-green/20 bg-brand-green/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-stone-500">
                      کد تأیید تست (Development)
                    </span>

                    <span
                      dir="ltr"
                      className="font-mono text-lg font-bold tracking-[0.3em] text-brand-green"
                    >
                      {sendState.devOtp}
                    </span>
                  </div>
                </div>
              )}
              {verifyState.error && (
                <p className="text-xs leading-6 text-brand-burgundy">
                  {verifyState.error}
                </p>
              )}

              {verifyState.success && (
                <p className="text-xs leading-6 text-brand-green">
                  با موفقیت وارد حساب کاربری شدید.
                </p>
              )}

              <button
                type="submit"
                disabled={isVerifying || code.length !== 6}
                className="h-12 w-full rounded-lg bg-brand-green text-sm font-medium text-white transition duration-300 hover:bg-brand-green-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isVerifying ? "در حال ورود..." : "ورود به حساب"}
              </button>

              <button
                type="button"
                onClick={handleChangeNumber}
                disabled={isVerifying}
                className="w-full py-2 text-xs text-stone-500 transition hover:text-brand-green disabled:opacity-50"
              >
                ویرایش شماره همراه
              </button>
            </form>
          )}

          {/* Footer */}
          <div className="mt-7 border-t border-brand-light-gray pt-5">
            <p className="text-center text-[11px] leading-6 text-stone-400">
              با ورود به حساب کاربری، شرایط و قوانین استفاده از فروشگاه را
              می‌پذیرید.
            </p>
          </div>
        </section>

        {/* Bottom Branding */}
        <footer className="mt-6 text-center">
          <p className="text-[10px] tracking-wider text-brand-stone-gray">
            تجربه‌ای متفاوت از انتخاب و خرید
          </p>
        </footer>
      </div>
    </main>
  );
}
