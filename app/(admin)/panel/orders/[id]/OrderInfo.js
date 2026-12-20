"use client";

import { useActionState } from "react";
import { Check, LoaderCircle, MapPin, RefreshCw } from "lucide-react";

import OrderStatusBadge from "@/(admin)/panel/orders/OrderStatusBadge";
import { UpdateOrderStatusAction } from "./actions";

const initialState = {
  success: false,
  message: "",
};
const ORDER_STATUS_LABELS = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت شده",
  processing: "در حال پردازش",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل داده شده",
  cancelled: "لغو شده",
  failed: "پرداخت ناموفق",
  refunded: "مبلغ بازگشت داده شده",
};
function normalizeAddress(value) {
  if (!value) return {};

  if (typeof value === "object" && !Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch {
      return {};
    }
  }

  return {};
}

export default function OrderInfo({ order, statuses = [] }) {
  const [state, formAction, isPending] = useActionState(
    UpdateOrderStatusAction,
    initialState,
  );

  if (!order) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-5">
        <p className="text-sm font-medium text-red-600">
          اطلاعات سفارش دریافت نشد.
        </p>
      </section>
    );
  }

  const address = normalizeAddress(order.shipping_address);

  return (
    <section className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-sm">
      <h2 className="mb-5 font-black text-brand-green">
        اطلاعات مشتری و سفارش
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-xs text-gray-400">نام مشتری</p>
          <p className="mt-2 font-bold">{order.customer_name || "بدون نام"}</p>
        </div>

        <div>
          <p className="text-xs text-gray-400">شماره موبایل</p>
          <p dir="ltr" className="mt-2 text-right font-bold">
            {order.customer_number || "ثبت نشده"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">شناسه کاربر</p>
          <p className="mt-2 font-bold">{order.user_id ?? "ثبت نشده"}</p>
        </div>

        {/* وضعیت سفارش */}
        <div>
          <p className="text-xs text-gray-400">وضعیت فعلی سفارش</p>

          <div className="mt-2">
            <OrderStatusBadge
              status={state.success ? state.status : order.status}
            />
          </div>

          <form action={formAction} className="mt-4 space-y-3">
            <input type="hidden" name="orderId" value={order.id} />

            <div className="flex flex-wrap items-center gap-2">
              <select
                name="status"
                defaultValue={order.status}
                required
                className="h-11 w-full max-w-[220px] rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-bold text-gray-700 outline-none transition focus:border-brand-green focus:bg-white focus:ring-2 focus:ring-brand-green/10"
              >
                {statuses.map((status) => (
                  <option key={status.code} value={status.code}>
                    {ORDER_STATUS_LABELS[status.code] || status.code}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-green px-4 text-sm font-bold text-white transition hover:bg-brand-green/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    در حال ثبت
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    ثبت تغییرات
                  </>
                )}
              </button>
            </div>

            {state.message && (
              <p
                role="status"
                className={`text-xs font-medium ${
                  state.success ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {state.message}
              </p>
            )}
          </form>
        </div>

        <div>
          <p className="text-xs text-gray-400">شماره پیگیری</p>
          <p className="mt-2 font-bold">{order.tracking_code || "ثبت نشده"}</p>
        </div>

        <div>
          <p className="text-xs text-gray-400">تاریخ ثبت</p>
          <p className="mt-2 font-bold">
            {order.created_at
              ? new Intl.DateTimeFormat("fa-IR", {
                  dateStyle: "long",
                  timeStyle: "short",
                  timeZone: "Asia/Tehran",
                }).format(new Date(order.created_at))
              : "نامشخص"}
          </p>
        </div>
      </div>

      {/* آدرس ارسال */}
      <div className="mt-6 border-t border-gray-100 pt-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-bold text-brand-green">
            <MapPin size={18} />
            آدرس ارسال سفارش
          </h3>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            آدرس ثبت‌شده
          </span>
        </div>

        {Object.keys(address).length > 0 ? (
          <div className="rounded-2xl border border-brand-green/10 bg-[#F8FAF9] p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-3">
                <p className="mb-2 text-xs text-gray-400">استان</p>
                <p className="font-bold text-gray-800">
                  {address.province || "ثبت نشده"}
                </p>
              </div>

              <div className="rounded-xl bg-white p-3">
                <p className="mb-2 text-xs text-gray-400">شهر</p>
                <p className="font-bold text-gray-800">
                  {address.city || "ثبت نشده"}
                </p>
              </div>

              <div className="rounded-xl bg-white p-3">
                <p className="mb-2 text-xs text-gray-400">پلاک</p>
                <p className="font-bold text-gray-800">
                  {address.plaque || "ثبت نشده"}
                </p>
              </div>

              <div className="rounded-xl bg-white p-3">
                <p className="mb-2 text-xs text-gray-400">کد پستی</p>
                <p dir="ltr" className="text-right font-bold text-gray-800">
                  {address.postal_code || "ثبت نشده"}
                </p>
              </div>

              <div className="rounded-xl bg-white p-3 sm:col-span-2">
                <p className="mb-2 text-xs text-gray-400">نشانی دقیق</p>
                <p className="text-sm font-bold leading-8 text-gray-800">
                  {address.address || "ثبت نشده"}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-gray-50 p-5 text-center">
            <p className="text-sm text-gray-400">
              اطلاعات آدرس ارسال موجود نیست.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
