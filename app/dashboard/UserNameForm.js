import { setFullName } from "@/auth/auth";
import { UserRound, Sparkles, ArrowLeft } from "lucide-react";

export default function UserNameForm() {
  return (
    <div className="mt-5 flex w-full justify-center">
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
              برای تجربه بهتر خرید، لطفاً نام و نام خانوادگی خود را ثبت کنید.
            </p>
          </div>
        </div>

        {/* Form */}
        <form action={setFullName}>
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

          <button
            type="submit"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-green)] px-5 py-3 text-xs font-bold text-white transition duration-300 hover:bg-[var(--brand-green-hover)] sm:w-auto"
          >
            ثبت اطلاعات
            <ArrowLeft size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
