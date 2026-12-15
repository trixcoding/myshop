import Link from "next/link";

import {
  UserRound,
  CalendarDays,
  MapPin,
  VenusAndMars,
  ArrowRight,
  Trash2,
  MapPinned,
  Hash,
} from "lucide-react";

import { getCurrent, getAddresses, deleteAddresses } from "@/auth/auth";

import AddAddressModal from "@/(shop)/dashboard/AddressModal";

// ========================================
// HELPERS
// ========================================

function calculateAge(birth) {
  if (!birth) return null;

  const date = new Date(`${birth}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();

  let age = today.getUTCFullYear() - date.getUTCFullYear();

  const hasBirthdayPassed =
    today.getUTCMonth() > date.getUTCMonth() ||
    (today.getUTCMonth() === date.getUTCMonth() &&
      today.getUTCDate() >= date.getUTCDate());

  if (!hasBirthdayPassed) age--;

  return age >= 0 ? age : null;
}

function formatBirthDate(birth) {
  if (!birth) return "ثبت نشده";

  const date = new Date(`${birth}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return "ثبت نشده";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

// ========================================
// INFO CARD
// ========================================

function InfoCard({ icon: Icon, title, value }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-black/5 bg-white p-5">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-green">
        <Icon size={22} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{title}</p>

        <p className="mt-2 truncate font-semibold text-brand-green">
          {value || "ثبت نشده"}
        </p>
      </div>
    </div>
  );
}

// ========================================
// EMPTY ADDRESSES
// ========================================

function EmptyAddresses() {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-brand-warm-cream text-brand-green">
        <MapPin size={30} />
      </div>

      <h3 className="mt-5 font-bold text-brand-green">
        هنوز آدرسی ثبت نکرده‌اید
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        برای ثبت سفارش، ابتدا آدرس خود را اضافه کنید.
      </p>
    </div>
  );
}

// ========================================
// ADDRESS DELETE BUTTON
// ========================================

function DeleteAddressButton({ addressId, mobile = false }) {
  return (
    <form action={deleteAddresses}>
      <input type="hidden" name="addressId" value={addressId} />

      <button
        type="submit"
        aria-label="حذف آدرس"
        className={
          mobile
            ? "flex items-center gap-2 rounded-lg bg-brand-burgundy/10 px-3 py-2 text-xs font-medium text-brand-burgundy transition hover:bg-brand-burgundy hover:text-white"
            : "flex items-center gap-2 rounded-lg bg-brand-burgundy/10 px-3 py-2 text-xs font-medium text-brand-burgundy transition hover:bg-brand-burgundy hover:text-white"
        }
      >
        <Trash2 size={mobile ? 14 : 15} />
        {mobile ? "حذف آدرس" : "حذف"}
      </button>
    </form>
  );
}

// ========================================
// PROFILE PAGE
// ========================================

export default async function ProfilePage() {
  const user = await getCurrent();

  if (!user) {
    return (
      <div
        dir="rtl"
        className="rounded-2xl bg-brand-warm-cream p-8 text-center"
      >
        <p className="font-semibold text-brand-green">
          برای مشاهده پروفایل وارد حساب کاربری شوید.
        </p>

        <Link
          href="/login"
          className="mt-5 inline-flex rounded-xl bg-brand-green px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          ورود به حساب کاربری
        </Link>
      </div>
    );
  }

  const addresses = (await getAddresses(user.id)) ?? [];

  const age = calculateAge(user.birth);

  return (
    <main dir="rtl" className="min-h-screen space-y-8 pb-12">
      {/* ========================================
          HEADER
      ======================================== */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/dashboard"
              className="transition hover:text-brand-green"
            >
              داشبورد
            </Link>

            <span>/</span>

            <span className="text-brand-green">پروفایل من</span>
          </div>

          <h1 className="mt-4 text-2xl font-black text-brand-green">
            اطلاعات حساب کاربری
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            اطلاعات شخصی و آدرس‌های ثبت‌شده شما
          </p>
        </div>

        <Link
          href="/dashboard"
          className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-brand-green transition hover:bg-brand-warm-cream"
        >
          <ArrowRight size={17} />
          بازگشت
        </Link>
      </section>

      {/* ========================================
          PROFILE BANNER
      ======================================== */}

      <section className="relative overflow-hidden rounded-3xl bg-brand-green p-6 text-white sm:p-9">
        <div className="absolute -left-12 -top-20 size-64 rounded-full border border-white/10" />

        <div className="absolute -left-4 -top-12 size-44 rounded-full border border-white/10" />

        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-brand-warm-cream text-brand-green">
            <UserRound size={38} />
          </div>

          <div>
            <p className="text-sm text-white/60">خوش آمدید</p>

            <h2 className="mt-2 text-2xl font-black">
              {user.name || "کاربر عزیز"}
            </h2>

            <p className="mt-2 text-sm text-white/70">
              اطلاعات حساب کاربری شما
            </p>
          </div>

          <div className="mr-auto rounded-xl bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
            <p className="text-xs text-white/60">تعداد آدرس‌ها</p>

            <p className="mt-1 text-2xl font-bold">{addresses.length}</p>
          </div>
        </div>
      </section>

      {/* ========================================
          PERSONAL INFORMATION
      ======================================== */}

      <section>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-green">
            <UserRound size={21} />
          </div>

          <div>
            <h2 className="font-bold text-brand-green">اطلاعات شخصی</h2>

            <p className="mt-1 text-xs text-gray-500">
              مشخصات ثبت‌شده در حساب شما
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            icon={UserRound}
            title="نام و نام خانوادگی"
            value={user.name}
          />

          <InfoCard
            icon={CalendarDays}
            title="تاریخ تولد"
            value={formatBirthDate(user.birth)}
          />

          <InfoCard
            icon={CalendarDays}
            title="سن"
            value={age !== null ? `${age} سال` : "ثبت نشده"}
          />

          <InfoCard
            icon={VenusAndMars}
            title="جنسیت"
            value={
              user.sex === "male"
                ? "مرد"
                : user.sex === "female"
                  ? "زن"
                  : "ثبت نشده"
            }
          />
        </div>
      </section>

      {/* ========================================
          ADDRESSES
      ======================================== */}

      <section>
        {/* Addresses Header */}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-green">
              <MapPinned size={21} />
            </div>

            <div>
              <h2 className="font-bold text-brand-green">آدرس‌های من</h2>

              <p className="mt-1 text-xs text-gray-500">
                مدیریت آدرس‌های ارسال سفارش
              </p>
            </div>
          </div>

          {/* Add Address Modal */}

          <AddAddressModal userId={user.id} />
        </div>

        {/* Addresses Container */}

        <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
          {!addresses.length ? (
            <EmptyAddresses />
          ) : (
            <>
              {/* ========================================
                  DESKTOP TABLE
              ======================================== */}

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-right">
                  <thead className="bg-brand-warm-cream text-xs text-brand-green">
                    <tr>
                      <th className="px-5 py-5 font-bold">ردیف</th>

                      <th className="px-5 py-5 font-bold">استان</th>

                      <th className="px-5 py-5 font-bold">شهر</th>

                      <th className="px-5 py-5 font-bold">آدرس</th>

                      <th className="px-5 py-5 font-bold">پلاک</th>

                      <th className="px-5 py-5 font-bold">کد پستی</th>

                      <th className="px-5 py-5 font-bold">عملیات</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {addresses.map((item, index) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-brand-warm-cream/40"
                      >
                        <td className="px-5 py-5 text-sm text-gray-500">
                          {index + 1}
                        </td>

                        <td className="px-5 py-5 text-sm font-medium text-brand-green">
                          {item.province}
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-700">
                          {item.city}
                        </td>

                        <td className="max-w-xs px-5 py-5 text-sm leading-7 text-gray-600">
                          {item.address}
                        </td>

                        <td className="px-5 py-5 text-sm text-gray-700">
                          {item.plaque}
                        </td>

                        <td className="px-5 py-5 text-sm tabular-nums text-gray-600">
                          {item.postal_code}
                        </td>

                        <td className="px-5 py-5">
                          <DeleteAddressButton addressId={item.id} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ========================================
                  MOBILE CARDS
              ======================================== */}

              <div className="divide-y divide-gray-100 md:hidden">
                {addresses.map((item, index) => (
                  <div key={item.id} className="space-y-4 p-5">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-brand-warm-cream px-3 py-2 text-xs font-bold text-brand-green">
                        آدرس {index + 1}
                      </span>

                      <DeleteAddressButton addressId={item.id} mobile />
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2 text-brand-green">
                        <MapPin size={16} />

                        <span className="font-semibold">
                          {item.province}، {item.city}
                        </span>
                      </div>

                      <p className="leading-7 text-gray-600">{item.address}</p>

                      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Hash size={14} />
                          پلاک: {item.plaque}
                        </span>

                        <span>کد پستی: {item.postal_code}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
