import { getCurrent, getAddresses, deleteAddresses } from "@/auth/auth";
import { redirect } from "next/navigation";
import { getDaysUntilBirthday } from "@/lib/birth";
import { logoutAction } from "@/actions/login";

import {
  ShoppingBag,
  Heart,
  UserRound,
  Package,
  LogOut,
  ArrowLeft,
  Clock,
  Settings,
  ChevronLeft,
  Sparkles,
  Coins,
  BadgePercent,
  Phone,
  ShieldCheck,
  CalendarDays,
  BadgeCheck,
  MapPin,
  MapPinned,
  Map,
  Trash2,
  Gift,
} from "lucide-react";

import AddAddressModal from "./AddressModal";
import UserNameForm from "./UserNameForm";
import Link from "next/link";
const menus = [
  {
    title: "سفارش‌ها و پرداخت‌ها",
    description: "پیگیری سفارش‌ها و سوابق پرداخت",
    icon: Package,
    href: "/dashboard/orders",
  },
  {
    title: "پروفایل و آدرس‌ها",
    description: "مدیریت اطلاعات شخصی و آدرس‌ها",
    icon: UserRound,
    href: "/dashboard/profile",
  },
  {
    title: "علاقه‌مندی‌ها",
    description: "محصولات ذخیره‌شده شما",
    icon: Heart,
    href: "/dashboard/favorites",
  },
  {
    title: "تنظیمات حساب",
    description: "مدیریت تنظیمات حساب کاربری",
    icon: Settings,
    href: "/dashboard/settings",
  },
];

export default async function DashboardPage() {
  const user = await getCurrent();

  if (!user) {
    redirect("/login");
  }

  const address = await getAddresses(user.id);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[var(--background)] text-[var(--foreground)]"
    >
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-[var(--brand-green)]">پنل کاربری</p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">داشبورد من</h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Back to Shop */}
            <a
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--brand-stone-gray)] bg-[var(--brand-card-white)] px-4 py-3 text-sm transition hover:border-[var(--brand-green)] hover:text-[var(--brand-green)]"
            >
              بازگشت به فروشگاه
              <ArrowLeft size={17} />
            </a>

            {/* Logout */}
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
              >
                <LogOut size={17} />
                خروج از حساب
              </button>
            </form>
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-brand-burgundy p-7 text-white sm:p-10">
          <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -left-10 -top-14 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Sparkles size={16} />
                به دنیای استایل خوش آمدید
              </div>

              <h2 className="mt-5 text-2xl font-bold leading-relaxed sm:text-4xl">
                خوش اومدی
                <br />
                <span className="font-normal text-[var(--brand-warm-cream)]">
                  استایل خاص تو، از اینجا شروع می‌شه.
                </span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-white/70">
                سفارش‌ها، محصولات مورد علاقه و اطلاعات حساب خودت رو از این قسمت
                مدیریت کن.
              </p>
            </div>

            <Link
              href="/cart"
              className="group flex shrink-0 items-center justify-between gap-5 rounded-2xl bg-[var(--brand-warm-cream)] px-5 py-4 text-[var(--brand-green)] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-green)] text-white">
                  <ShoppingBag size={22} />
                </div>

                <div>
                  <p className="text-sm font-bold">سبد خرید من</p>

                  <p className="mt-1 text-[11px] text-[var(--brand-green)]/70">
                    مشاهده و تکمیل سفارش
                  </p>
                </div>
              </div>

              <ArrowLeft
                size={19}
                className="transition group-hover:-translate-x-1"
              />
            </Link>
          </div>
        </section>

        {/* User Profile Summary */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-5 shadow-sm sm:p-6">
          <div className="absolute -left-12 -top-16 h-40 w-40 rounded-full bg-[var(--brand-green)]/5 blur-3xl" />

          {/* Avatar & Identity */}
          <div className="relative flex flex-col gap-5">
            <div className="flex min-w-0 items-start gap-4">
              {/* Gender Based Avatar */}
              <div
                className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-sm ${
                  user.sex === "male"
                    ? "bg-[var(--brand-green)]/10 text-[var(--brand-green)]"
                    : user.sex === "female"
                      ? "bg-pink-100 text-pink-500"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {user.sex === "male" ? (
                  <UserRound size={27} strokeWidth={1.6} />
                ) : user.sex === "female" ? (
                  <>
                    <UserRound size={27} strokeWidth={1.6} />

                    {/* Pink Bow */}
                    <svg
                      className="absolute -top-1 -right-1"
                      width="22"
                      height="18"
                      viewBox="0 0 22 18"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M10 8L3 2C1 1 0 4 2 7L9 10L10 8Z"
                        fill="#F9A8D4"
                        stroke="#EC4899"
                        strokeWidth="1"
                      />

                      <path
                        d="M12 8L19 2C21 1 22 4 20 7L13 10L12 8Z"
                        fill="#F9A8D4"
                        stroke="#EC4899"
                        strokeWidth="1"
                      />

                      <circle cx="11" cy="9" r="2.5" fill="#EC4899" />
                    </svg>
                  </>
                ) : (
                  <span className="text-2xl font-semibold">?</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-bold text-[var(--brand-black)]">
                    {user.name || "کاربر عزیز"}
                  </h2>

                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-green)]/10 px-2 py-1 text-[10px] font-semibold text-[var(--brand-green)]">
                    <BadgeCheck size={12} />
                    حساب فعال
                  </span>
                </div>

                {/* Phone */}
                <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                  <Phone size={13} />
                  <span dir="ltr">{user.number}</span>
                </div>

                {/* Birthday Countdown */}
                {user.birth && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                    <Gift size={14} className="shrink-0 text-[#B49A67]" />

                    <span className="font-medium text-[#94733D]">
                      {(() => {
                        const days = getDaysUntilBirthday(user.birth);

                        if (days === null) {
                          return "خطا در محاسبه تاریخ تولد";
                        }

                        return days === 0
                          ? "تولدت مبارک! 🎂"
                          : `${days.toLocaleString("fa-IR")} روز تا تولد شما`;
                      })()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* User Name Form */}
            {!user.name?.trim() && (
              <div className="flex w-full justify-center">
                <UserNameForm />
              </div>
            )}
          </div>

          {/* User Addresses */}
          <section className="mt-7 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-5 shadow-sm sm:p-6">
            {/* Header */}
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--brand-black)]">
                  آدرس‌های من
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  آدرس‌های ثبت‌شده برای ارسال سفارش‌ها
                </p>
              </div>

              <AddAddressModal userId={user.id} />
            </div>

            {/* Addresses */}
            {address && address.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {address.map((item, index) => (
                  <div
                    key={item.id}
                    className="group rounded-2xl border border-[var(--brand-light-gray)] bg-white p-5 transition-all duration-300 hover:border-[var(--brand-green)]/50 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-green)]/10 text-[var(--brand-green)] transition-colors duration-300 group-hover:bg-[var(--brand-green)] group-hover:text-white">
                          <MapPin size={19} strokeWidth={1.6} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[var(--brand-black)]">
                            {item.province}، {item.city}
                          </p>

                          <span className="mt-1 block text-[10px] tracking-wide text-gray-400">
                            آدرس شماره {index + 1}
                          </span>
                        </div>
                      </div>

                      {/* Delete */}
                      <form action={deleteAddresses}>
                        <input type="hidden" name="addressId" value={item.id} />

                        <button
                          type="submit"
                          title="حذف آدرس"
                          aria-label="حذف آدرس"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-[var(--brand-burgundy)]/10 hover:text-[var(--brand-burgundy)]"
                        >
                          <Trash2 size={17} strokeWidth={1.6} />
                        </button>
                      </form>
                    </div>

                    {/* Address Details */}
                    <div className="mt-5 border-t border-[var(--brand-light-gray)] pt-4">
                      <p className="text-[11px] font-medium text-gray-400">
                        نشانی محل تحویل
                      </p>

                      <p className="mt-2 text-xs leading-7 text-gray-600">
                        {item.address}
                        {item.plaque && `، پلاک ${item.plaque}`}
                        {item.unit && `، واحد ${item.unit}`}
                      </p>
                    </div>

                    {/* Postal Code */}
                    <div
                      dir="rtl"
                      className="mt-4 flex items-center justify-start gap-2 rounded-xl bg-[var(--brand-cool-white)] px-3 py-3"
                    >
                      <MapPinned
                        size={15}
                        className="shrink-0 text-[var(--brand-green)]"
                      />

                      <span className="text-[11px] text-gray-500">
                        کد پستی:
                      </span>

                      <span className="text-xs font-bold tracking-wider tabular-nums text-[var(--brand-black)]">
                        {item.postal_code}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--brand-stone-gray)] px-4 py-10 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-cool-white)] text-gray-400">
                  <Map size={27} strokeWidth={1.5} />
                </div>

                <p className="mt-4 text-sm font-bold text-[var(--brand-black)]">
                  هنوز آدرسی ثبت نکرده‌اید
                </p>

                <p className="mt-2 text-xs leading-6 text-gray-500">
                  برای ثبت سفارش، ابتدا آدرس تحویل خود را اضافه کنید.
                </p>
              </div>
            )}
          </section>

          {/* Account Information */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-[var(--brand-cool-white)] px-3 py-2.5">
              <ShieldCheck size={17} className="text-[var(--brand-green)]" />

              <div>
                <p className="text-[10px] text-gray-500">شناسه کاربری</p>

                <p className="mt-0.5 text-xs font-bold tabular-nums text-[var(--brand-black)]">
                  #{user.id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-[var(--brand-cool-white)] px-3 py-2.5">
              <CalendarDays
                size={17}
                className="text-[var(--brand-burgundy)]"
              />

              <div>
                <p className="text-[10px] text-gray-500">آخرین ورود</p>

                <p className="mt-0.5 text-xs font-bold text-[var(--brand-black)]">
                  {user.login_at
                    ? new Date(user.login_at).toLocaleDateString("fa-IR")
                    : "اولین ورود"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Coins & User Profile Card */}
        <section className="rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4 shadow-sm">
          {/* Balance */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Coins size={19} strokeWidth={1.7} className="text-[#8A6A32]" />

              <p className="text-sm font-semibold text-[var(--brand-black)]">
                موجودی سکه
              </p>
            </div>

            <span className="text-2xl font-bold tabular-nums text-[var(--brand-green)]">
              {Number(105).toLocaleString("fa-IR")}
            </span>
          </div>

          {/* Divider */}
          <div className="my-3 border-t border-[var(--brand-light-gray)]" />

          {/* User Account */}
          <div className="flex min-w-0 items-center gap-2">
            <UserRound
              size={15}
              strokeWidth={1.7}
              className="shrink-0 text-gray-400"
            />
          </div>

          {/* Discount Info */}
          <div className="mt-3 flex items-center gap-2">
            <BadgePercent
              size={15}
              strokeWidth={1.7}
              className="shrink-0 text-[var(--brand-green)]"
            />

            <p className="text-[11px] leading-5 text-gray-500">
              هر ۲۰۰ سکه = ۲۰۰ هزار تومان تخفیف
            </p>
          </div>
        </section>

        {/* Quick Access + Support */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-6 shadow-sm lg:col-span-2">
            <div className="mb-6">
              <h2 className="text-xl font-bold">دسترسی سریع</h2>

              <p className="mt-2 text-sm text-gray-500">
                مدیریت بخش‌های مختلف حساب
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {menus.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.title}
                    href={item.href}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-3.5 transition-all duration-200 hover:border-[var(--brand-green)] hover:bg-[var(--brand-cool-white)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-light-gray)] text-[var(--brand-green)] transition-colors group-hover:bg-[var(--brand-green)] group-hover:text-white">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--brand-black)]">
                          {item.title}
                        </p>

                        <p className="mt-1 truncate text-[11px] text-gray-500">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <ChevronLeft
                      size={17}
                      className="shrink-0 text-gray-400 transition-transform group-hover:-translate-x-1 group-hover:text-[var(--brand-green)]"
                    />
                  </a>
                );
              })}
            </div>
          </section>

          {/* Support */}
          <section className="flex flex-col justify-between rounded-2xl bg-[var(--brand-warm-cream)] p-6">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand-card-white)] text-[var(--brand-green)]">
                <Clock size={23} />
              </div>

              <span className="mt-6 block text-xs font-medium text-[var(--brand-burgundy)]">
                CUSTOMER CARE
              </span>

              <h2 className="mt-3 text-xl font-bold text-[var(--brand-green)]">
                همیشه کنار شما هستیم
              </h2>

              <p className="mt-3 text-sm leading-8 text-gray-600">
                برای پیگیری سفارش، راهنمایی خرید یا دریافت پاسخ سؤالاتت، با تیم
                پشتیبانی در ارتباط باش.
              </p>
            </div>

            <a
              href="/contact"
              className="mt-8 flex items-center justify-between rounded-xl bg-[var(--brand-green)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-green-hover)]"
            >
              ارتباط با پشتیبانی
              <ArrowLeft size={17} />
            </a>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-[var(--brand-stone-gray)]/50 pt-6 text-xs text-gray-500 sm:flex-row">
          <p>تمامی حقوق برای فروشگاه محفوظ است.</p>

          <span className="text-[var(--brand-green)]">
            Crafted for your style.
          </span>
        </footer>
      </div>
    </div>
  );
}
