import Link from "next/link";
import { Eye, UserRound, MapPin, Phone } from "lucide-react";

function formatDate(value) {
  if (!value) return "ثبت نشده";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(value));
}

function GenderLabel({ sex }) {
  if (sex === "male") {
    return <span className="text-blue-700">مرد</span>;
  }

  if (sex === "female") {
    return <span className="text-pink-700">زن</span>;
  }

  return <span className="text-gray-400">ثبت نشده</span>;
}

function UserStatus({ active }) {
  return active > 0 ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700">
      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
      فعال
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-gray-500">
      <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
      غیرفعال
    </span>
  );
}

export default function UsersTable({ users }) {
  if (!users.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-4 py-16 text-center">
        <UserRound size={35} className="text-gray-300" />

        <p className="mt-4 text-sm font-bold text-gray-600">کاربری پیدا نشد</p>

        <p className="mt-2 text-xs text-gray-400">
          عبارت جستجو یا فیلترها را تغییر دهید.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile cards */}
      <div className="grid min-w-0 grid-cols-1 gap-3 md:hidden">
        {users.map((user) => (
          <article
            key={user.id}
            className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1E413C]/10 text-[#1E413C]">
                  <UserRound size={20} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-gray-800">
                    {user.name || "بدون نام"}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    شناسه: {user.id.toLocaleString("fa-IR")}
                  </p>
                </div>
              </div>

              <UserStatus active={user.active_sessions} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
              <div className="min-w-0">
                <p className="text-[11px] text-gray-400">شماره موبایل</p>
                <p
                  dir="ltr"
                  className="mt-1 truncate text-right text-xs font-bold text-gray-700"
                >
                  {user.number}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-gray-400">جنسیت</p>
                <p className="mt-1 text-xs font-bold">
                  <GenderLabel sex={user.sex} />
                </p>
              </div>

              <div>
                <p className="text-[11px] text-gray-400">تعداد آدرس</p>
                <p className="mt-1 text-xs font-bold text-gray-700">
                  {user.address_count.toLocaleString("fa-IR")} آدرس
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] text-gray-400">تاریخ عضویت</p>
                <p className="mt-1 truncate text-xs font-bold text-gray-700">
                  {formatDate(user.created_at)}
                </p>
              </div>
            </div>

            <Link
              href={`/panel/users/${user.id}`}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1E413C]/10 text-xs font-bold text-[#1E413C] transition hover:bg-[#1E413C] hover:text-white"
            >
              <Eye size={16} />
              مشاهده جزئیات کاربر
            </Link>
          </article>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white md:block">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-right text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-5 py-4 font-bold">کاربر</th>
                <th className="px-5 py-4 font-bold">شماره موبایل</th>
                <th className="px-5 py-4 font-bold">جنسیت</th>
                <th className="px-5 py-4 font-bold">آدرس‌ها</th>
                <th className="px-5 py-4 font-bold">وضعیت</th>
                <th className="px-5 py-4 font-bold">تاریخ عضویت</th>
                <th className="px-5 py-4 font-bold">عملیات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="transition hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E413C]/10 text-[#1E413C]">
                        <UserRound size={17} />
                      </div>

                      <div>
                        <p className="font-bold text-gray-800">
                          {user.name || "بدون نام"}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-400">
                          #{user.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-xs font-medium" dir="ltr">
                    {user.number}
                  </td>

                  <td className="px-5 py-4 text-xs font-bold">
                    <GenderLabel sex={user.sex} />
                  </td>

                  <td className="px-5 py-4 text-xs">
                    {user.address_count.toLocaleString("fa-IR")}
                  </td>

                  <td className="px-5 py-4">
                    <UserStatus active={user.active_sessions} />
                  </td>

                  <td className="px-5 py-4 text-xs text-gray-500">
                    {formatDate(user.created_at)}
                  </td>

                  <td className="px-5 py-4">
                    <Link
                      href={`/panel/users/${user.id}`}
                      aria-label={`مشاهده کاربر ${user.id}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E413C]/10 text-[#1E413C] transition hover:bg-[#1E413C] hover:text-white"
                    >
                      <Eye size={17} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
