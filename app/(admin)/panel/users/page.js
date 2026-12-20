import Link from "next/link";
import { Users, UserPlus, Activity, UserCheck } from "lucide-react";

import { getUsers, getUsersStats } from "./users";
import UsersTable from "./UsersTable";
import UserFilters from "./UserFilters";
import Pagination from "./Pagination";

export const dynamic = "force-dynamic";

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-gray-500 sm:text-sm">{title}</p>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E413C]/10 text-[#1E413C]">
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-black tabular-nums text-gray-900">
        {Number(value || 0).toLocaleString("fa-IR")}
      </p>

      <p className="mt-2 text-[11px] text-gray-400">{description}</p>
    </div>
  );
}

export default async function UsersPage({ searchParams }) {
  const params = await searchParams;

  const [data, stats] = await Promise.all([getUsers(params), getUsersStats()]);

  const { users, filters, pagination } = data;

  return (
    <main
      dir="rtl"
      className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-x-clip px-3 py-5 sm:px-5 sm:py-7 lg:px-6"
    >
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#1E413C]">
            <Users size={16} />
            مدیریت فروشگاه
          </div>

          <h1 className="text-xl font-black text-[#1E413C] sm:text-2xl">
            مدیریت کاربران
          </h1>

          <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
            مشاهده و بررسی اطلاعات مشتریان فروشگاه
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl bg-[#F0E8D7] px-4 py-3 text-xs font-bold text-[#1E413C]">
          <Users size={16} />
          Customer Management
        </div>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          title="کل کاربران"
          value={stats.total_users}
          icon={Users}
          description="تمام حساب‌های ثبت‌شده"
        />

        <StatCard
          title="کاربران جدید"
          value={stats.new_users}
          icon={UserPlus}
          description="ثبت‌نام در ۳۰ روز اخیر"
        />

        <StatCard
          title="ورود اخیر"
          value={stats.recently_logged_in}
          icon={Activity}
          description="ورود در ۳۰ روز اخیر"
        />

        <StatCard
          title="کاربران فعال"
          value={stats.active_users}
          icon={UserCheck}
          description="دارای نشست معتبر"
        />
      </section>

      {/* Filters */}
      <UserFilters filters={filters} />

      {/* Users */}
      <section className="min-w-0 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-black text-gray-800 sm:text-base">
              فهرست مشتریان
            </h2>

            <p className="mt-1 text-[11px] text-gray-400">
              {pagination.total.toLocaleString("fa-IR")} کاربر پیدا شد
            </p>
          </div>
        </div>

        <UsersTable users={users} />

        <Pagination pagination={pagination} filters={filters} />
      </section>
    </main>
  );
}
