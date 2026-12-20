import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowRight,
  UserRound,
  Phone,
  CalendarDays,
  MapPin,
  Clock,
  ShieldCheck,
  Activity,
  Hash,
  Home,
} from "lucide-react";

import { getUserDetails } from "../users";

export const dynamic = "force-dynamic";

function formatDate(value, dateOnly = false) {
  if (!value) return "ثبت نشده";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    ...(dateOnly ? {} : { timeStyle: "short" }),
    timeZone: "Asia/Tehran",
  }).format(new Date(value));
}

function InfoCard({ label, value, icon: Icon, direction }) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-100 bg-gray-50/70 p-3.5 sm:p-4">
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <Icon size={15} className="text-[#1E413C]" />
        {label}
      </div>

      <p
        dir={direction}
        className="mt-3 break-words text-sm font-bold text-gray-800"
      >
        {value || "ثبت نشده"}
      </p>
    </div>
  );
}

function Section({ title, description, children, icon: Icon }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4 sm:px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E413C]/10 text-[#1E413C]">
          <Icon size={19} />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-black text-gray-800">{title}</h2>

          <p className="mt-1 text-[11px] text-gray-400">{description}</p>
        </div>
      </div>

      <div className="min-w-0 p-4 sm:p-5">{children}</div>
    </section>
  );
}

export default async function UserDetailsPage({ params }) {
  const { id } = await params;

  const user = await getUserDetails(id);

  if (!user) notFound();

  const gender = {
    male: "مرد",
    female: "زن",
  };

  return (
    <main
      dir="rtl"
      className="mx-auto w-full min-w-0 max-w-6xl space-y-5 overflow-x-clip px-3 py-5 sm:space-y-6 sm:px-5 sm:py-7"
    >
      {/* Header */}
      <header className="space-y-4">
        <Link
          href="/panel/users"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 transition hover:text-[#1E413C]"
        >
          <ArrowRight size={16} />
          بازگشت به کاربران
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1E413C] text-white">
              <UserRound size={24} />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-black text-[#1E413C] sm:text-2xl">
                {user.name || "کاربر بدون نام"}
              </h1>

              <p className="mt-1 text-xs text-gray-400">
                جزئیات حساب کاربری #{user.id}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-2 text-xs font-bold ${
              user.active_sessions > 0
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {user.active_sessions > 0 ? "دارای نشست فعال" : "بدون نشست فعال"}
          </span>
        </div>
      </header>

      {/* Summary */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <InfoCard
          label="شناسه کاربر"
          value={`#${user.id}`}
          icon={Hash}
          direction="ltr"
        />

        <InfoCard
          label="تعداد آدرس‌ها"
          value={`${user.addresses.length.toLocaleString("fa-IR")} آدرس`}
          icon={MapPin}
        />

        <InfoCard
          label="نشست‌های فعال"
          value={user.active_sessions.toLocaleString("fa-IR")}
          icon={Activity}
        />
      </section>

      {/* Personal information */}
      <Section
        title="اطلاعات شخصی"
        description="مشخصات ثبت‌شده در حساب کاربری"
        icon={UserRound}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            label="نام و نام خانوادگی"
            value={user.name}
            icon={UserRound}
          />

          <InfoCard
            label="شماره موبایل"
            value={user.number}
            icon={Phone}
            direction="ltr"
          />

          <InfoCard
            label="جنسیت"
            value={gender[user.sex] || "ثبت نشده"}
            icon={UserRound}
          />

          <InfoCard
            label="تاریخ تولد"
            value={formatDate(user.birth, true)}
            icon={CalendarDays}
          />

          <InfoCard
            label="تاریخ عضویت"
            value={formatDate(user.created_at)}
            icon={CalendarDays}
          />

          <InfoCard
            label="آخرین ورود"
            value={formatDate(user.login_at)}
            icon={Clock}
          />
        </div>
      </Section>

      {/* Addresses */}
      <Section
        title="آدرس‌های کاربر"
        description={`${user.addresses.length.toLocaleString("fa-IR")} آدرس ثبت‌شده`}
        icon={MapPin}
      >
        {user.addresses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 px-4 py-10 text-center">
            <MapPin className="mx-auto text-gray-300" size={30} />

            <p className="mt-3 text-sm font-bold text-gray-500">
              این کاربر هنوز آدرسی ثبت نکرده است.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {user.addresses.map((address, index) => (
              <article
                key={address.id}
                className="min-w-0 rounded-2xl border border-gray-200 bg-gray-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E413C]">
                    <Home size={17} />
                    آدرس {(index + 1).toLocaleString("fa-IR")}
                  </div>

                  <span className="text-[10px] text-gray-400">
                    #{address.id}
                  </span>
                </div>

                <p className="mt-4 text-sm font-medium leading-8 text-gray-700">
                  {address.province}، {address.city}، {address.address}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-200 pt-3">
                  <div>
                    <p className="text-[11px] text-gray-400">پلاک</p>
                    <p className="mt-1 text-xs font-bold text-gray-700">
                      {address.plaque}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-gray-400">کد پستی</p>
                    <p
                      dir="ltr"
                      className="mt-1 text-right text-xs font-bold text-gray-700"
                    >
                      {address.postal_code}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-[10px] text-gray-400">
                  تاریخ ثبت: {formatDate(address.created_at)}
                </p>
              </article>
            ))}
          </div>
        )}
      </Section>

      {/* Sessions */}
      <Section
        title="تاریخچه نشست‌ها"
        description="اطلاعات نشست‌های ورود کاربر"
        icon={ShieldCheck}
      >
        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-gray-50 p-3">
            <p className="text-xs text-gray-400">کل نشست‌ها</p>

            <p className="mt-2 text-xl font-black text-gray-800">
              {user.total_sessions.toLocaleString("fa-IR")}
            </p>
          </div>

          <div className="rounded-xl bg-green-50 p-3">
            <p className="text-xs text-green-700">نشست‌های فعال</p>

            <p className="mt-2 text-xl font-black text-green-800">
              {user.active_sessions.toLocaleString("fa-IR")}
            </p>
          </div>
        </div>

        {user.sessions.length === 0 ? (
          <p className="rounded-xl bg-gray-50 p-4 text-center text-xs text-gray-500">
            هیچ نشستی برای این کاربر ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-3">
            {user.sessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-700">
                    نشست #{session.id}
                  </p>

                  <p className="mt-2 text-[11px] text-gray-400">
                    ایجاد: {formatDate(session.created_at)}
                  </p>

                  <p className="mt-1 text-[11px] text-gray-400">
                    انقضا: {formatDate(session.expires_at)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                    session.is_active
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {session.is_active ? "فعال" : "منقضی شده"}
                </span>
              </div>
            ))}
          </div>
        )}

        <p className="mt-4 text-[11px] leading-6 text-gray-400">
          حداکثر ۱۰ نشست اخیر نمایش داده می‌شوند. اطلاعات محرمانه نشست‌ها نمایش
          داده نمی‌شوند.
        </p>
      </Section>
    </main>
  );
}
