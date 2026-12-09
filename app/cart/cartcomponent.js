
"use client";

import { useMemo, useState } from "react";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  Coins,
  BadgePercent,
  ArrowRight,
  Shirt,
  Package,
  Tag,
} from "lucide-react";

const initialCart = [
  {
    id: 1,
    name: "هودی مینیمال",
    description: "هودی با پارچه دورس باکیفیت",
    color: "سبز زیتونی",
    size: "L",
    price: 1890000,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400",
  },
  {
    id: 2,
    name: "تیشرت اورسایز",
    description: "تیشرت پنبه‌ای با برش آزاد",
    color: "کرم",
    size: "XL",
    price: 790000,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
  },
  {
    id: 3,
    name: "شلوار کتان",
    description: "شلوار کتان استایل روزمره",
    color: "مشکی",
    size: "M",
    price: 1250000,
    quantity: 1,
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400",
  },
];

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(price);

const SHIPPING_THRESHOLD = 2500000;
const SHIPPING_PRICE = 65000;

export default function CartPage() {
  const [cart, setCart] = useState(initialCart);
  const [checkoutMessage, setCheckoutMessage] = useState(false);

  const coinBalance = 105;

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    [cart]
  );

  const shipping = subtotal === 0
    ? 0
    : subtotal >= SHIPPING_THRESHOLD
      ? 0
      : SHIPPING_PRICE;

  const total = subtotal + shipping;

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  function updateQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: Math.max(1, item.quantity + amount),
              }
            : item
        )
    );
  }

  function removeItem(id) {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  function handleCheckout() {
    setCheckoutMessage(true);
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--brand-cool-white)] px-4 py-8 sm:px-6 lg:py-12"
    >
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <ShoppingBag
                size={20}
                className="text-[var(--brand-green)]"
              />
              <h1 className="text-xl font-bold text-[var(--brand-black)] sm:text-2xl">
                سبد خرید
              </h1>
            </div>

            <p className="text-xs text-gray-500 sm:text-sm">
              محصولات انتخاب‌شده توسط شما
            </p>
          </div>

          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-600">
            {formatPrice(totalItems)} محصول
          </span>
        </header>

        {cart.length === 0 ? (
          /* Empty Cart */
          <section className="rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-[var(--brand-cool-white)]">
              <ShoppingBag
                size={30}
                className="text-gray-400"
              />
            </div>

            <h2 className="mb-2 text-base font-bold text-[var(--brand-black)]">
              سبد خرید شما خالی است
            </h2>

            <p className="text-sm text-gray-500">
              هنوز محصولی به سبد خرید اضافه نکرده‌اید.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_350px]">

            {/* Products */}
            <section className="min-w-0 space-y-4">

              <div className="overflow-hidden rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)]">

                <div className="flex items-center justify-between border-b border-[var(--brand-light-gray)] px-4 py-4 sm:px-5">
                  <h2 className="text-sm font-semibold text-[var(--brand-black)]">
                    محصولات سبد خرید
                  </h2>

                  <span className="text-xs text-gray-400">
                    {formatPrice(cart.length)} کالا
                  </span>
                </div>

                <div className="divide-y divide-[var(--brand-light-gray)]">
                  {cart.map((item) => (
                    <article
                      key={item.id}
                      className="flex gap-3 p-4 sm:gap-5 sm:p-5"
                    >
                      {/* Product Image */}
                      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--brand-cool-white)] sm:h-32 sm:w-28">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between">

                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-[var(--brand-black)]">
                                {item.name}
                              </h3>

                              <p className="mt-1 text-[11px] text-gray-400">
                                {item.description}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={`حذف ${item.name}`}
                              className="shrink-0 rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-[var(--brand-burgundy)]"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500">
                            <span>
                              رنگ: {item.color}
                            </span>
                            <span>
                              سایز: {item.size}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">

                          {/* Quantity */}
                          <div className="flex items-center gap-3 rounded-lg border border-[var(--brand-light-gray)] px-2 py-1.5">

                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label="افزایش تعداد"
                              className="text-gray-500 transition hover:text-[var(--brand-green)]"
                            >
                              <Plus size={14} />
                            </button>

                            <span className="min-w-4 text-center text-xs font-semibold tabular-nums text-[var(--brand-black)]">
                              {formatPrice(item.quantity)}
                            </span>

                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              disabled={item.quantity <= 1}
                              aria-label="کاهش تعداد"
                              className="text-gray-500 transition hover:text-[var(--brand-green)] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Minus size={14} />
                            </button>

                          </div>

                          {/* Price */}
                          <div className="text-left">
                            <p className="text-sm font-bold tabular-nums text-[var(--brand-green)]">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                            <span className="text-[10px] text-gray-400">
                              تومان
                            </span>
                          </div>

                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Coin Information */}
              <div className="flex items-start gap-3 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4">

                <Coins
                  size={19}
                  className="mt-0.5 shrink-0 text-[#8A6A32]"
                />

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--brand-black)]">
                    موجودی سکه شما
                  </p>

                  <p className="mt-1 text-xs leading-6 text-gray-500">
                    شما {formatPrice(coinBalance)} سکه دارید.
                    برای دریافت ۲۰۰ هزار تومان تخفیف،
                    به حداقل ۲۰۰ سکه نیاز دارید.
                  </p>
                </div>

              </div>
            </section>

            {/* Order Summary */}
            <aside className="space-y-4 lg:sticky lg:top-6">

              <section className="rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-5">

                <h2 className="mb-5 text-sm font-bold text-[var(--brand-black)]">
                  خلاصه سفارش
                </h2>

                <div className="space-y-4">

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">
                      قیمت محصولات ({formatPrice(totalItems)})
                    </span>
                    <span className="font-medium tabular-nums text-[var(--brand-black)]">
                      {formatPrice(subtotal)} تومان
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">
                      هزینه ارسال
                    </span>

                    <span className={`font-medium ${shipping === 0 ? "text-[var(--brand-green)]" : "text-[var(--brand-black)]"}`}>
                      {shipping === 0
                        ? "رایگان"
                        : `${formatPrice(shipping)} تومان`}
                    </span>
                  </div>

                  {shipping > 0 && (
                    <p className="rounded-lg bg-[var(--brand-cool-white)] p-3 text-[11px] leading-5 text-gray-500">
                      با خرید بیشتر از {formatPrice(SHIPPING_THRESHOLD)} تومان، ارسال شما رایگان می‌شود.
                    </p>
                  )}

                  <div className="border-t border-[var(--brand-light-gray)] pt-4">

                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--brand-black)]">
                        مبلغ قابل پرداخت
                      </span>

                      <div className="text-left">
                        <p className="text-lg font-bold tabular-nums text-[var(--brand-green)]">
                          {formatPrice(total)}
                        </p>
                        <span className="text-[10px] text-gray-400">
                          تومان
                        </span>
                      </div>
                    </div>

                  </div>

                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-green)] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-green-hover)] active:scale-[0.99]"
                >
                  ادامه فرایند خرید
                  <ArrowRight size={16} />
                </button>

                {checkoutMessage && (
                  <p className="mt-3 rounded-lg bg-[var(--brand-cool-white)] p-3 text-center text-xs leading-5 text-gray-600">
                    این نسخه نمایشی است؛ اتصال به ثبت سفارش و درگاه پرداخت هنوز پیاده‌سازی نشده است.
                  </p>
                )}

                <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-gray-400">
                  <ShieldCheck size={14} />
                  پرداخت امن و مطمئن
                </div>

              </section>

              {/* Shipping Note */}
              <div className="flex items-start gap-3 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4">

                <Truck
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--brand-green)]"
                />

                <div>
                  <p className="text-xs font-semibold text-[var(--brand-black)]">
                    ارسال سفارش
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-gray-500">
                    سفارش شما پس از تأیید پرداخت پردازش و ارسال خواهد شد.
                  </p>
                </div>

              </div>

            </aside>

          </div>
        )}
      </div>
    </main>
  );
}
