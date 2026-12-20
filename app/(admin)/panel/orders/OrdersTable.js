import Link from "next/link";
import { Eye, Phone, Package } from "lucide-react";

import OrderStatusBadge from "@/(admin)/panel/orders/OrderStatusBadge";

function formatPrice(value) {
  return `${Number(value).toLocaleString("fa-IR")} تومان`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(value));
}

export default function OrdersTable({ orders }) {
  if (!orders.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <Package size={40} className="text-gray-300" />

        <p className="font-bold text-brand-green">سفارشی پیدا نشد</p>

        <p className="text-sm text-gray-400">فیلترهای جستجو را تغییر دهید.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[850px] text-right">
          <thead className="bg-brand-green text-white">
            <tr>
              {[
                "شماره سفارش",
                "مشتری",
                "شناسه کاربر",
                "مبلغ",
                "وضعیت",
                "پرداخت",
                "تاریخ",
                "جزئیات",
              ].map((title) => (
                <th
                  key={title}
                  className="whitespace-nowrap px-4 py-4 text-xs font-bold"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="transition hover:bg-brand-warm-cream/30"
              >
                <td className="px-4 py-4 text-sm font-bold text-brand-green">
                  {order.order_number}
                </td>

                <td className="px-4 py-4">
                  <div className="text-sm font-bold">
                    {order.customer_name || "بدون نام"}
                  </div>

                  <div className="mt-1 text-xs text-gray-500" dir="ltr">
                    {order.customer_number}
                  </div>
                </td>

                <td className="px-4 py-4 text-sm">
                  {order.user_id.toLocaleString("fa-IR")}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm font-bold">
                  {formatPrice(order.total)}
                </td>

                <td className="px-4 py-4">
                  <OrderStatusBadge status={order.status} />
                </td>

                <td className="px-4 py-4">
                  {order.is_paid ? (
                    <span className="text-xs font-bold text-emerald-600">
                      موفق
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-amber-600">
                      پرداخت نشده
                    </span>
                  )}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-500">
                  {formatDate(order.created_at)}
                </td>

                <td className="px-4 py-4">
                  <Link
                    href={`/panel/orders/${order.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-warm-cream px-3 py-2 text-xs font-bold text-brand-green hover:opacity-80"
                  >
                    <Eye size={15} />
                    مشاهده
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="space-y-3 p-3 md:hidden">
        {orders.map((order) => (
          <article
            key={order.id}
            className="rounded-xl border border-brand-green/10 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-black text-brand-green">
                  {order.order_number}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  کاربر #{order.user_id}
                </p>
              </div>

              <OrderStatusBadge status={order.status} />
            </div>

            <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
              <p className="text-sm font-bold">
                {order.customer_name || "بدون نام"}
              </p>

              <a
                href={`tel:${order.customer_number}`}
                className="flex items-center gap-2 text-xs text-gray-500"
                dir="ltr"
              >
                <Phone size={14} />
                {order.customer_number}
              </a>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500">مبلغ سفارش</span>

                <strong className="text-sm text-brand-green">
                  {formatPrice(order.total)}
                </strong>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500">پرداخت</span>

                <span
                  className={
                    order.is_paid
                      ? "text-xs font-bold text-emerald-600"
                      : "text-xs font-bold text-amber-600"
                  }
                >
                  {order.is_paid ? "موفق" : "پرداخت نشده"}
                </span>
              </div>
            </div>

            <Link
              href={`/panel/orders/${order.id}`}
              className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-green text-xs font-bold text-white"
            >
              <Eye size={16} />
              مشاهده جزئیات سفارش
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
