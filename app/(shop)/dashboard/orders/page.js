import { redirect } from "next/navigation";

import {
  ArrowDownLeft,
  ArrowUpLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Hash,
  MapPin,
  Package,
  PackageCheck,
  ReceiptText,
  RefreshCcw,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";

import { sql } from "@/neon";
import { getCurrent } from "@/auth/auth";

const orderStatuses = {
  pending: {
    label: "در انتظار پرداخت",
    icon: Clock3,
    color: "bg-brand-warm-cream text-brand-green",
  },
  paid: {
    label: "پرداخت شده",
    icon: CheckCircle2,
    color: "bg-brand-green/10 text-brand-green",
  },
  processing: {
    label: "در حال پردازش",
    icon: Package,
    color: "bg-brand-warm-cream text-brand-green",
  },
  shipped: {
    label: "ارسال شده",
    icon: Truck,
    color: "bg-brand-green/10 text-brand-green",
  },
  delivered: {
    label: "تحویل داده شده",
    icon: PackageCheck,
    color: "bg-brand-green text-white",
  },
  cancelled: {
    label: "لغو شده",
    icon: XCircle,
    color: "bg-brand-burgundy/10 text-brand-burgundy",
  },
  refunded: {
    label: "مبلغ بازگشت داده شده",
    icon: RefreshCcw,
    color: "bg-brand-burgundy/10 text-brand-burgundy",
  },
};

const paymentStatuses = {
  pending: {
    label: "در انتظار پرداخت",
    icon: Clock3,
    color: "text-amber-700",
  },
  success: {
    label: "پرداخت موفق",
    icon: CheckCircle2,
    color: "text-brand-green",
  },
  failed: {
    label: "پرداخت ناموفق",
    icon: XCircle,
    color: "text-brand-burgundy",
  },
};

const paymentProviders = {
  zarinpal: "زرین‌پال",
  snappay: "اسنپ‌پی",
  snapp_pay: "اسنپ‌پی",
  digipay: "دیجی‌پی",
  digi_pay: "دیجی‌پی",
  idpay: "آیدی‌پی",
  nextpay: "نکست‌پی",
  mellat: "بانک ملت",
  sep: "پرداخت سامان",
  test: "پرداخت آزمایشی",
};

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price)) + " تومان";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export default async function OrdersPage() {
  const user = await getCurrent();

  if (!user) redirect("/login");

  const orders = await sql`
    SELECT
      o.id,
      o.order_number,
      o.status,
      o.subtotal,
      o.shipping_cost,
      o.discount,
      o.total,
      o.shipping_address,
      o.tracking_code,
      o.created_at,

      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', oi.id,
              'product_id', oi.product_id,
              'product_name', oi.product_name,
              'product_slug', oi.product_slug,
              'sku', oi.sku,
              'color', oi.color,
              'size', oi.size,
              'quantity', oi.quantity,
              'unit_price', oi.unit_price,
              'total_price', oi.total_price
            )
            ORDER BY oi.id
          )
          FROM order_items oi
          WHERE oi.order_id = o.id
        ),
        '[]'::json
      ) AS items,

      (
        SELECT json_build_object(
          'id', p.id,
          'amount', p.amount,
          'provider', p.provider,
          'reference_id', p.reference_id,
          'status', p.status,
          'paid_at', p.paid_at
        )
        FROM payments p
        WHERE p.order_id = o.id
        ORDER BY p.created_at DESC, p.id DESC
        LIMIT 1
      ) AS latest_payment

    FROM orders o

    WHERE o.user_id = ${user.id}

    ORDER BY o.created_at DESC;
  `;

  return (
    <main dir="rtl" className="space-y-6 pb-10">
      {/* Page Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag size={21} className="text-brand-green" />

            <h1 className="text-lg font-bold text-brand-green sm:text-xl">
              سفارش‌های من
            </h1>
          </div>

          <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
            تاریخچه خریدها و وضعیت سفارش‌های شما
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-warm-cream text-brand-green">
          <Package size={21} />
        </div>
      </header>

      {/* Orders Count */}
      {orders.length > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-brand-green px-4 py-4 text-white">
          <div className="flex items-center gap-2">
            <ReceiptText size={19} />

            <span className="text-sm">تعداد سفارش‌های ثبت شده</span>
          </div>

          <span className="text-lg font-bold">
            {new Intl.NumberFormat("fa-IR").format(orders.length)}
          </span>
        </div>
      )}

      {/* Empty State */}
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-green/20 bg-brand-warm-cream/40 px-5 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-warm-cream text-brand-green">
            <ShoppingBag size={30} />
          </div>

          <h2 className="mt-5 font-bold text-brand-green">
            هنوز سفارشی ثبت نکرده‌اید
          </h2>

          <p className="mt-2 text-sm leading-7 text-gray-500">
            اولین خرید خود را از فروشگاه انجام دهید.
          </p>
        </div>
      ) : (
        /* Orders List */
        <div className="space-y-4">
          {orders.map((order) => {
            const status = orderStatuses[order.status] || {
              label: order.status,
              icon: Package,
              color: "bg-gray-100 text-gray-600",
            };

            const StatusIcon = status.icon;

            const payment = order.latest_payment;

            const paymentStatus = payment
              ? paymentStatuses[payment.status] || {
                  label: payment.status,
                  icon: CreditCard,
                  color: "text-gray-500",
                }
              : null;

            const PaymentIcon = paymentStatus?.icon;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 sm:px-5 sm:py-5">
                  <div className="min-w-0">
                    <p className="text-[11px] text-gray-400">شماره سفارش</p>

                    <div className="mt-1 flex items-center gap-2">
                      <Hash size={14} className="shrink-0 text-brand-green" />

                      <span className="break-all text-sm font-bold text-brand-green">
                        {order.order_number}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium ${status.color}`}
                  >
                    <StatusIcon size={14} />

                    {status.label}
                  </span>
                </div>

                <div className="space-y-5 p-4 sm:p-5">
                  {/* Order Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-gray-50 p-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                        <CalendarDays size={14} />
                        تاریخ سفارش
                      </div>

                      <p className="mt-2 text-xs font-medium text-gray-700">
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-brand-warm-cream/50 p-3">
                      <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                        <CreditCard size={14} />
                        مبلغ نهایی
                      </div>

                      <p className="mt-2 text-sm font-bold text-brand-green">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </div>

                  {/* Products */}
                  <section>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                        <Package size={17} className="text-brand-green" />
                        محصولات سفارش
                      </h3>

                      <span className="text-[11px] text-gray-400">
                        {new Intl.NumberFormat("fa-IR").format(
                          order.items.length,
                        )}{" "}
                        محصول
                      </span>
                    </div>

                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-800">
                              {item.product_name}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-400">
                              <span>سایز: {item.size || "-"}</span>

                              <span>رنگ: {item.color || "-"}</span>

                              <span>
                                تعداد:{" "}
                                {new Intl.NumberFormat("fa-IR").format(
                                  item.quantity,
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="shrink-0 text-left">
                            <p className="text-xs font-bold text-brand-green">
                              {formatPrice(item.total_price)}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-400">
                              هر عدد: {formatPrice(item.unit_price)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Price Details */}
                  <section className="space-y-3 rounded-xl bg-gray-50 p-4">
                    <div className="flex justify-between gap-2 text-xs text-gray-500">
                      <span>مجموع محصولات</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>

                    <div className="flex justify-between gap-2 text-xs text-gray-500">
                      <span>هزینه ارسال</span>
                      <span>{formatPrice(order.shipping_cost)}</span>
                    </div>

                    <div className="flex justify-between gap-2 text-xs text-brand-burgundy">
                      <span>تخفیف</span>
                      <span>{formatPrice(order.discount)}</span>
                    </div>

                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-gray-800">
                          مبلغ قابل پرداخت
                        </span>

                        <span className="text-base font-bold text-brand-green">
                          {formatPrice(order.total)}
                        </span>
                      </div>
                    </div>
                  </section>

                  {/* Payment */}
                  <section className="rounded-xl border border-brand-green/10 p-4">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800">
                      <CreditCard size={17} className="text-brand-green" />
                      اطلاعات پرداخت
                    </h3>

                    {payment ? (
                      <div className="mt-4 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-gray-500">روش پرداخت</span>

                          <span className="font-bold text-gray-800">
                            {paymentProviders[
                              payment.provider?.toLowerCase()
                            ] || payment.provider}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-gray-500">وضعیت تراکنش</span>

                          <span
                            className={`flex items-center gap-1 font-medium ${paymentStatus.color}`}
                          >
                            <PaymentIcon size={14} />
                            {paymentStatus.label}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-gray-500">مبلغ تراکنش</span>

                          <span className="font-medium text-gray-800">
                            {formatPrice(payment.amount)}
                          </span>
                        </div>

                        {payment.reference_id && (
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs">
                            <span className="text-gray-500">کد پیگیری</span>

                            <span
                              dir="ltr"
                              className="break-all font-medium text-gray-700"
                            >
                              {payment.reference_id}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-gray-400">
                        هنوز تراکنشی برای این سفارش ثبت نشده است.
                      </p>
                    )}
                  </section>

                  {/* Shipping */}
                  {order.tracking_code && (
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-brand-warm-cream p-4">
                      <div className="flex min-w-0 items-center gap-2">
                        <Truck
                          size={19}
                          className="shrink-0 text-brand-green"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-bold text-brand-green">
                            کد رهگیری مرسوله
                          </p>

                          <p
                            dir="ltr"
                            className="mt-1 truncate text-xs text-gray-600"
                          >
                            {order.tracking_code}
                          </p>
                        </div>
                      </div>

                      <PackageCheck
                        size={19}
                        className="shrink-0 text-brand-green"
                      />
                    </div>
                  )}

                  {/* Shipping Address */}
                  {order.shipping_address && (
                    <div className="flex items-start gap-2 border-t border-gray-100 pt-4">
                      <MapPin
                        size={16}
                        className="mt-0.5 shrink-0 text-brand-green"
                      />

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-700">
                          آدرس تحویل
                        </p>

                        <p className="mt-1 text-xs leading-6 text-gray-500">
                          {[
                            order.shipping_address.province,
                            order.shipping_address.city,
                            order.shipping_address.address,
                            order.shipping_address.plaque
                              ? `پلاک ${order.shipping_address.plaque}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join("، ")}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
