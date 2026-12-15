"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  Coins,
  ArrowRight,
  AlertCircle,
  BadgeCheck,
  Gem,
} from "lucide-react";

import { updateCartItem, removeCartItem } from "@/actions/cart";

// ------------------------------------
// CONSTANTS
// ------------------------------------

const SHIPPING_THRESHOLD = 2500000;
const SHIPPING_PRICE = 65000;
const FALLBACK_IMAGE = "/1.jpg";
const MAX_QUANTITY = 99;

// ------------------------------------
// HELPERS
// ------------------------------------

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price) || 0);

function getProductImage(images) {
  let parsedImages = images;

  if (typeof parsedImages === "string") {
    try {
      parsedImages = JSON.parse(parsedImages);
    } catch {
      return FALLBACK_IMAGE;
    }
  }

  if (!Array.isArray(parsedImages)) {
    return FALLBACK_IMAGE;
  }

  const image = parsedImages.find(
    (item) => typeof item?.url === "string" && item.url.trim(),
  );

  if (!image) {
    return FALLBACK_IMAGE;
  }

  const url = image.url.trim();

  // اعتبارسنجی URL
  if (url.startsWith("/")) {
    return url;
  }

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") {
      return url;
    }
  } catch {
    return FALLBACK_IMAGE;
  }

  return FALLBACK_IMAGE;
}

function getProductAlt(images, fallback) {
  let parsedImages = images;

  if (typeof parsedImages === "string") {
    try {
      parsedImages = JSON.parse(parsedImages);
    } catch {
      return fallback;
    }
  }

  if (!Array.isArray(parsedImages)) {
    return fallback;
  }

  const image = parsedImages.find(
    (item) => typeof item?.url === "string" && item.url.trim(),
  );

  return image?.alt || fallback;
}

// ------------------------------------
// COMPONENT
// ------------------------------------

export default function CartClient({ initialCart = [] }) {
  const [cart, setCart] = useState(initialCart);

  const [error, setError] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState(false);
  const [pendingId, setPendingId] = useState(null);

  const [isPending, startTransition] = useTransition();

  // موجودی سکه (آزمایشی)
  const coinBalance = 105;

  // ------------------------------------
  // CALCULATIONS
  // ------------------------------------

  const subtotal = useMemo(() => {
    return cart.reduce(
      (total, item) => total + Number(item.price) * Number(item.quantity),
      0,
    );
  }, [cart]);

  const totalItems = useMemo(() => {
    return cart.reduce((total, item) => total + Number(item.quantity), 0);
  }, [cart]);

  const shipping =
    subtotal === 0 ? 0 : subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;

  const total = subtotal + shipping;

  // ------------------------------------
  // UPDATE QUANTITY
  // ------------------------------------

  function changeQuantity(item, amount) {
    if (isPending) return;

    const quantity = Number(item.quantity) + amount;
    const stock = Number(item.stock);

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      return;
    }

    if (!Number.isFinite(stock) || stock < 1) {
      setError("این ترکیب محصول در حال حاضر موجود نیست.");
      return;
    }

    if (quantity > stock) {
      setError(`حداکثر موجودی این ترکیب ${formatPrice(stock)} عدد است.`);
      return;
    }

    setError("");
    setCheckoutMessage(false);
    setPendingId(item.id);

    startTransition(async () => {
      try {
        const updatedItem = await updateCartItem(item.id, quantity);

        setCart((current) =>
          current.map((cartItem) =>
            cartItem.id === updatedItem.id
              ? {
                  ...cartItem,
                  quantity: updatedItem.quantity,
                }
              : cartItem,
          ),
        );
      } catch (err) {
        setError(err?.message || "خطا در تغییر تعداد محصول");
      } finally {
        setPendingId(null);
      }
    });
  }

  // ------------------------------------
  // REMOVE ITEM
  // ------------------------------------

  function deleteItem(itemId) {
    if (isPending) return;

    setError("");
    setCheckoutMessage(false);
    setPendingId(itemId);

    startTransition(async () => {
      try {
        await removeCartItem(itemId);

        setCart((current) => current.filter((item) => item.id !== itemId));
      } catch (err) {
        setError(err?.message || "خطا در حذف محصول");
      } finally {
        setPendingId(null);
      }
    });
  }

  // ------------------------------------
  // CHECKOUT
  // ------------------------------------

  function handleCheckout() {
    setCheckoutMessage(true);
  }

  // ------------------------------------
  // EMPTY CART
  // ------------------------------------

  if (cart.length === 0) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[var(--brand-cool-white)] px-4 py-8 sm:px-6 lg:py-12"
      >
        <div className="mx-auto max-w-6xl">
          <header className="mb-8">
            <div className="mb-2 flex items-center gap-2">
              <ShoppingBag size={20} className="text-[var(--brand-green)]" />

              <h1 className="text-xl font-bold text-[var(--brand-black)] sm:text-2xl">
                سبد خرید
              </h1>
            </div>

            <p className="text-xs text-gray-500 sm:text-sm">
              محصولات انتخاب‌شده توسط شما
            </p>
          </header>

          <section className="rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-[var(--brand-cool-white)]">
              <ShoppingBag size={30} className="text-gray-400" />
            </div>

            <h2 className="mb-2 text-base font-bold text-[var(--brand-black)]">
              سبد خرید شما خالی است
            </h2>

            <p className="mb-6 text-sm text-gray-500">
              هنوز محصولی به سبد خرید اضافه نکرده‌اید.
            </p>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-green)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-green-hover)]"
            >
              مشاهده محصولات
              <ArrowRight size={16} />
            </Link>
          </section>
        </div>
      </main>
    );
  }

  // ------------------------------------
  // MAIN CART
  // ------------------------------------

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[var(--brand-cool-white)] px-4 py-8 sm:px-6 lg:py-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}

        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <ShoppingBag size={20} className="text-[var(--brand-green)]" />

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

        {/* ERROR */}

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600"
          >
            <AlertCircle size={17} className="shrink-0" />

            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_350px]">
          {/* PRODUCTS */}

          <section className="min-w-0 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)]">
              {/* PRODUCTS HEADER */}

              <div className="flex items-center justify-between border-b border-[var(--brand-light-gray)] px-4 py-4 sm:px-5">
                <h2 className="text-sm font-semibold text-[var(--brand-black)]">
                  محصولات سبد خرید
                </h2>

                <span className="text-xs text-gray-400">
                  {formatPrice(cart.length)} کالا
                </span>
              </div>

              {/* PRODUCTS LIST */}

              <div className="divide-y divide-[var(--brand-light-gray)]">
                {cart.map((item) => {
                  const stock = Number(item.stock);

                  const maxQuantity = Number.isFinite(stock)
                    ? Math.min(MAX_QUANTITY, stock)
                    : 0;

                  const isItemPending = pendingId === item.id;

                  const isOutOfStock = !Number.isFinite(stock) || stock <= 0;

                  const imageUrl = getProductImage(item.images);

                  const imageAlt = getProductAlt(item.images, item.name);

                  return (
                    <article
                      key={item.id}
                      className={`flex gap-3 p-4 transition-opacity sm:gap-5 sm:p-5 ${
                        isItemPending ? "opacity-50" : ""
                      }`}
                    >
                      {/* IMAGE */}

                      <Link
                        href={`/products/${item.slug}`}
                        className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--brand-cool-white)] sm:h-32 sm:w-28"
                      >
                        <img
                          src={imageUrl}
                          alt={imageAlt}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </Link>

                      {/* DETAILS */}

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/products/${item.slug}`}
                                className="truncate text-sm font-semibold text-[var(--brand-black)] hover:text-[var(--brand-green)]"
                              >
                                {item.name}
                              </Link>

                              {item.description && (
                                <p className="mt-1 line-clamp-2 text-[11px] text-gray-400">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            {/* DELETE */}

                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => deleteItem(item.id)}
                              aria-label={`حذف ${item.name}`}
                              className="shrink-0 rounded-lg p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-[var(--brand-burgundy)] disabled:opacity-40"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>

                          {/* VARIANT */}

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500">
                            <span>رنگ: {item.color || "انتخاب نشده"}</span>

                            <span>سایز: {item.size || "انتخاب نشده"}</span>
                          </div>

                          {/* STOCK */}

                          <p
                            className={`mt-2 text-[10px] ${
                              isOutOfStock ? "text-red-500" : "text-gray-400"
                            }`}
                          >
                            {isOutOfStock
                              ? "ناموجود"
                              : `موجودی: ${formatPrice(stock)} عدد`}
                          </p>
                        </div>

                        {/* QUANTITY AND PRICE */}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          {/* QUANTITY */}

                          <div className="flex items-center gap-3 rounded-lg border border-[var(--brand-light-gray)] px-2 py-1.5">
                            <button
                              type="button"
                              disabled={
                                isPending ||
                                isOutOfStock ||
                                item.quantity >= maxQuantity
                              }
                              onClick={() => changeQuantity(item, 1)}
                              aria-label="افزایش تعداد"
                              className="text-gray-500 transition hover:text-[var(--brand-green)] disabled:opacity-30"
                            >
                              <Plus size={14} />
                            </button>

                            <span className="min-w-4 text-center text-xs font-semibold tabular-nums text-[var(--brand-black)]">
                              {formatPrice(item.quantity)}
                            </span>

                            <button
                              type="button"
                              disabled={isPending || item.quantity <= 1}
                              onClick={() => changeQuantity(item, -1)}
                              aria-label="کاهش تعداد"
                              className="text-gray-500 transition hover:text-[var(--brand-green)] disabled:opacity-30"
                            >
                              <Minus size={14} />
                            </button>
                          </div>

                          {/* PRICE */}

                          <div className="text-left">
                            <p className="text-sm font-bold tabular-nums text-[var(--brand-green)]">
                              {formatPrice(
                                Number(item.price) * Number(item.quantity),
                              )}
                            </p>

                            <span className="text-[10px] text-gray-400">
                              تومان
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* COINS */}

            <div className="flex items-start gap-3 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4">
              <Coins size={19} className="mt-0.5 shrink-0 text-[#8A6A32]" />

              <div>
                <p className="text-sm font-semibold text-[var(--brand-black)]">
                  موجودی سکه شما
                </p>

                <p className="mt-1 text-xs leading-6 text-gray-500">
                  شما {formatPrice(coinBalance)} سکه دارید. برای دریافت ۲۰۰ هزار
                  تومان تخفیف، به حداقل ۲۰۰ سکه نیاز دارید.
                </p>
              </div>
            </div>
          </section>

          {/* ORDER SUMMARY */}

          <aside className="space-y-4 lg:sticky lg:top-6">
            <section className="rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-5">
              <h2 className="mb-5 text-sm font-bold text-[var(--brand-black)]">
                خلاصه سفارش
              </h2>

              <div className="space-y-4">
                {/* SUBTOTAL */}

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    قیمت محصولات ({formatPrice(totalItems)})
                  </span>

                  <span className="font-medium tabular-nums text-[var(--brand-black)]">
                    {formatPrice(subtotal)} تومان
                  </span>
                </div>

                {/* SHIPPING */}

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">هزینه ارسال</span>

                  <span
                    className={`font-medium ${
                      shipping === 0
                        ? "text-[var(--brand-green)]"
                        : "text-[var(--brand-black)]"
                    }`}
                  >
                    {shipping === 0
                      ? "رایگان"
                      : `${formatPrice(shipping)} تومان`}
                  </span>
                </div>

                {/* SHIPPING MESSAGE */}

                {shipping > 0 && (
                  <p className="rounded-lg bg-[var(--brand-cool-white)] p-3 text-[11px] leading-5 text-gray-500">
                    با خرید حداقل {formatPrice(SHIPPING_THRESHOLD)} تومان، ارسال
                    شما رایگان می‌شود.
                  </p>
                )}

                {/* TOTAL */}

                <div className="border-t border-[var(--brand-light-gray)] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[var(--brand-black)]">
                      مبلغ قابل پرداخت
                    </span>

                    <div className="text-left">
                      <p className="text-lg font-bold tabular-nums text-[var(--brand-green)]">
                        {formatPrice(total)}
                      </p>

                      <span className="text-[10px] text-gray-400">تومان</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* CHECKOUT */}

              <button
                type="button"
                disabled={isPending || cart.length === 0}
                onClick={handleCheckout}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-green)] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-green-hover)] disabled:opacity-50"
              >
                ادامه فرایند خرید
                <ArrowRight size={16} />
              </button>

              {checkoutMessage && (
                <p className="mt-3 rounded-lg bg-[var(--brand-cool-white)] p-3 text-center text-xs leading-5 text-gray-600">
                  اتصال به ثبت سفارش و درگاه پرداخت هنوز پیاده‌سازی نشده است.
                </p>
              )}

              <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-gray-400">
                <ShieldCheck size={14} />
                پرداخت امن و مطمئن
              </div>
            </section>

            {/* BRAND BENEFITS */}

            <div className="flex flex-col gap-3">
              {/* AUTHENTICITY */}

              <div className="group flex items-center gap-3 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4 transition-all duration-300 hover:border-[var(--brand-green)]/30">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-cool-white)] text-[var(--brand-green)] transition-colors duration-300 group-hover:bg-[var(--brand-green)] group-hover:text-white">
                  <BadgeCheck size={21} strokeWidth={1.6} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[var(--brand-black)]">
                    استایل منتخب از سراسر جهان
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-gray-500">
                    مجموعه‌ای از پوشاک وارداتی و انتخاب‌شده از برندهای
                    بین‌المللی
                  </p>
                </div>
              </div>

              {/* QUALITY */}

              <div className="group flex items-center gap-3 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4 transition-all duration-300 hover:border-[var(--brand-green)]/30">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-cool-white)] text-[var(--brand-green)] transition-colors duration-300 group-hover:bg-[var(--brand-green)] group-hover:text-white">
                  <Gem size={21} strokeWidth={1.6} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[var(--brand-black)]">
                    کیفیت در جزئیات
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-gray-500">
                    انتخاب دقیق بر اساس متریال، طراحی و دوخت
                  </p>
                </div>
              </div>

              {/* SHIPPING */}

              <div className="group flex items-center gap-3 rounded-2xl border border-[var(--brand-light-gray)] bg-[var(--brand-card-white)] p-4 transition-all duration-300 hover:border-[var(--brand-green)]/30">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-cool-white)] text-[var(--brand-green)] transition-colors duration-300 group-hover:bg-[var(--brand-green)] group-hover:text-white">
                  <Truck size={21} strokeWidth={1.6} />
                </div>

                <div>
                  <p className="text-xs font-bold text-[var(--brand-black)]">
                    ارسال مطمئن
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-gray-500">
                    بسته‌بندی اصولی و ارسال سفارش تا مقصد
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
