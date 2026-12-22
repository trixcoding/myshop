"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  ShieldCheck,
  Coins,
  ArrowLeft,
  AlertCircle,
  BadgeCheck,
  Gem,
  Loader2,
} from "lucide-react";

import { updateCartItem, removeCartItem } from "@/actions/cart";

// ------------------------------------
// CONSTANTS
// ------------------------------------

const SHIPPING_THRESHOLD = 2500000;
const SHIPPING_PRICE = 65000;
const MAX_QUANTITY = 99;
const LIARA_BASE_URL = "https://storage.iran.liara.site/monowear";

// ------------------------------------
// HELPERS
// ------------------------------------

const formatPrice = (price) =>
  new Intl.NumberFormat("fa-IR").format(Number(price) || 0);

function resolveImageUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // مسیر نسبی است
  }

  const cleanKey = trimmed.replace(/^\/+/, "");
  if (cleanKey.startsWith("monowear/")) {
    return `https://storage.iran.liara.site/${cleanKey}`;
  }

  return `${LIARA_BASE_URL}/${cleanKey}`;
}

function getProductImage(item) {
  if (!item) return null;

  const directUrl = resolveImageUrl(item.image_url);
  if (directUrl) return directUrl;

  if (typeof item.image === "string") {
    const resolved = resolveImageUrl(item.image);
    if (resolved) return resolved;
  }
  if (item.image && typeof item.image === "object") {
    const resolved = resolveImageUrl(item.image.url);
    if (resolved) return resolved;
  }

  let parsedImages = item.images;
  if (typeof parsedImages === "string") {
    try {
      parsedImages = JSON.parse(parsedImages);
    } catch {
      return resolveImageUrl(parsedImages);
    }
  }

  if (Array.isArray(parsedImages) && parsedImages.length > 0) {
    const primary = parsedImages.find(
      (img) => img && typeof img === "object" && img.is_primary,
    );
    if (primary) {
      const resolved = resolveImageUrl(primary.url);
      if (resolved) return resolved;
    }

    for (const img of parsedImages) {
      const candidate = typeof img === "string" ? img : img?.url;
      const resolved = resolveImageUrl(candidate);
      if (resolved) return resolved;
    }
  }

  return null;
}

function getProductAlt(item) {
  const fallback = item?.name || "محصول MONOWEAR";
  if (!item) return fallback;

  if (item.image && typeof item.image === "object" && item.image.alt) {
    return item.image.alt;
  }

  let parsedImages = item.images;
  if (typeof parsedImages === "string") {
    try {
      parsedImages = JSON.parse(parsedImages);
    } catch {
      return fallback;
    }
  }

  if (Array.isArray(parsedImages)) {
    const imgWithAlt = parsedImages.find(
      (img) =>
        img &&
        typeof img === "object" &&
        resolveImageUrl(img.url) &&
        typeof img.alt === "string" &&
        img.alt.trim(),
    );
    if (imgWithAlt) return imgWithAlt.alt.trim();
  }

  return fallback;
}

function getSafeStock(item) {
  if (item.stock === null || item.stock === undefined || item.stock === "") {
    return null;
  }
  const num = Number(item.stock);
  return Number.isFinite(num) ? Math.max(0, num) : null;
}

// ------------------------------------
// COMPONENT
// ------------------------------------

export default function CartClient({ initialCart = [] }) {
  const [cart, setCart] = useState(() =>
    Array.isArray(initialCart) ? initialCart : [],
  );
  const [brokenImages, setBrokenImages] = useState({});
  const [error, setError] = useState("");
  const [checkoutMessage, setCheckoutMessage] = useState(false);
  const [pendingId, setPendingId] = useState(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setCart(Array.isArray(initialCart) ? initialCart : []);
  }, [initialCart]);

  const coinBalance = 105;

  const subtotal = useMemo(() => {
    return cart.reduce(
      (total, item) =>
        total + (Number(item.price) || 0) * (Number(item.quantity) || 0),
      0,
    );
  }, [cart]);

  const totalItems = useMemo(() => {
    return cart.reduce(
      (total, item) => total + (Number(item.quantity) || 0),
      0,
    );
  }, [cart]);

  const hasInvalidStockItem = useMemo(() => {
    return cart.some((item) => {
      const stock = getSafeStock(item);
      if (stock === null) return false;
      return stock <= 0 || Number(item.quantity) > stock;
    });
  }, [cart]);

  const shipping =
    subtotal === 0 ? 0 : subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_PRICE;

  const remainingForFreeShipping = Math.max(0, SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / SHIPPING_THRESHOLD) * 100),
  );

  const total = subtotal + shipping;

  function changeQuantity(item, amount) {
    if (isPending) return;

    const currentQty = Number(item.quantity) || 1;
    const nextQty = currentQty + amount;
    const stock = getSafeStock(item);

    if (!Number.isInteger(nextQty) || nextQty < 1 || nextQty > MAX_QUANTITY) {
      return;
    }

    if (stock !== null && stock < 1) {
      setError("این ترکیب محصول در حال حاضر ناموجود است.");
      return;
    }

    if (stock !== null && nextQty > stock) {
      setError(`حداکثر موجودی این ترکیب ${formatPrice(stock)} عدد است.`);
      return;
    }

    setError("");
    setCheckoutMessage(false);
    setPendingId(item.id);

    startTransition(async () => {
      try {
        const updatedItem = await updateCartItem(item.id, nextQty);
        const finalQty =
          updatedItem && Number.isInteger(Number(updatedItem.quantity))
            ? Number(updatedItem.quantity)
            : nextQty;

        setCart((current) =>
          current.map((cartItem) =>
            cartItem.id === item.id
              ? { ...cartItem, quantity: finalQty }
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

  function handleCheckout() {
    if (hasInvalidStockItem) {
      setError(
        "لطفاً پیش از ادامه خرید، کالاهای ناموجود یا بیش از موجودی انبار را اصلاح یا حذف کنید.",
      );
      return;
    }
    setError("");
    setCheckoutMessage(true);
  }

  if (cart.length === 0) {
    return (
      <main
        dir="rtl"
        className="min-h-[70vh] bg-[#FAFBFA] px-4 py-10 text-[#1A1A1A] sm:px-6 lg:py-14"
      >
        <div className="mx-auto max-w-6xl">
          <header className="mb-8 border-b border-[#E9ECEA] pb-5">
            <div className="flex items-center gap-2.5">
              <ShoppingBag
                size={20}
                strokeWidth={1.6}
                className="text-[#1E413C]"
              />
              <h1 className="text-xl font-medium tracking-tight sm:text-2xl">
                سبد خرید
              </h1>
            </div>
            <p className="mt-1.5 text-xs text-[#858A87]">
              آیتم‌های انتخاب‌شده در MONOWEAR
            </p>
          </header>

          <section className="border border-[#E9ECEA] bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center bg-[#F3F5F4] text-[#1E413C]">
              <ShoppingBag size={26} strokeWidth={1.5} />
            </div>

            <h2 className="text-base font-medium text-[#1A1A1A]">
              سبد خرید شما خالی است
            </h2>

            <p className="mt-2 text-xs leading-6 text-[#646362]">
              هنوز محصولی به سبد خرید اضافه نکرده‌اید.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 bg-[#1E413C] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#152E2B]"
            >
              مشاهده کالکشن محصولات
              <ArrowLeft size={15} />
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#FAFBFA] px-4 py-8 text-[#1A1A1A] sm:px-6 lg:py-12"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-end justify-between gap-4 border-b border-[#E9ECEA] pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <ShoppingBag
                size={20}
                strokeWidth={1.6}
                className="text-[#1E413C]"
              />
              <h1 className="text-xl font-medium tracking-tight sm:text-2xl">
                سبد خرید
              </h1>
            </div>
            <p className="mt-1.5 text-xs text-[#858A87]">
              محصولات انتخاب‌شده توسط شما
            </p>
          </div>

          <span className="border border-[#E9ECEA] bg-white px-3 py-1.5 text-xs font-medium text-[#1E413C]">
            {formatPrice(totalItems)} عدد
          </span>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2.5 border border-brand-burgundy/20 bg-brand-burgundy/[0.04] px-4 py-3 text-xs font-medium text-brand-burgundy"
          >
            <AlertCircle size={17} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
          <section className="min-w-0 space-y-4">
            <div className="overflow-hidden border border-[#E9ECEA] bg-white">
              <div className="flex items-center justify-between border-b border-[#E9ECEA] px-4 py-4 sm:px-5">
                <h2 className="text-sm font-semibold text-[#1A1A1A]">
                  محصولات سبد خرید
                </h2>
                <span className="text-xs text-[#858A87]">
                  {formatPrice(cart.length)} کالا
                </span>
              </div>

              <div className="divide-y divide-[#E9ECEA]">
                {cart.map((item) => {
                  const stock = getSafeStock(item);
                  const qty = Number(item.quantity) || 1;
                  const maxQuantity =
                    stock !== null
                      ? Math.min(MAX_QUANTITY, stock)
                      : MAX_QUANTITY;

                  const isItemPending = pendingId === item.id;
                  const isOutOfStock = stock !== null && stock <= 0;
                  const exceedsStock =
                    stock !== null && !isOutOfStock && qty > stock;

                  const imageUrl = getProductImage(item);
                  const isImageBroken = !imageUrl || brokenImages[item.id];
                  const imageAlt = getProductAlt(item);
                  const productHref = item.slug
                    ? `/products/${item.slug}`
                    : "/products";

                  return (
                    <article
                      key={item.id}
                      className={`flex gap-3.5 p-4 transition-opacity sm:gap-5 sm:p-5 ${
                        isItemPending ? "opacity-55" : ""
                      }`}
                    >
                      <Link
                        href={productHref}
                        className="relative h-28 w-[88px] shrink-0 overflow-hidden bg-[#F0F2F0] sm:h-36 sm:w-28"
                      >
                        {!isImageBroken ? (
                          <Image
                            src={imageUrl}
                            alt={imageAlt}
                            fill
                            sizes="(max-width: 640px) 88px, 112px"
                            onError={() => {
                              setBrokenImages((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }));
                            }}
                            className="object-cover transition-transform duration-500 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#A0A5A2]">
                            <span className="text-xl font-light tracking-widest">
                              M.
                            </span>
                            <span className="text-[8px] tracking-widest">
                              NO IMAGE
                            </span>
                          </div>
                        )}
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={productHref}
                                className="block truncate text-sm font-medium text-[#1A1A1A] transition hover:text-[#1E413C]"
                              >
                                {item.name}
                              </Link>

                              {item.description && (
                                <p className="mt-1 line-clamp-1 text-[11px] text-[#858A87]">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => deleteItem(item.id)}
                              aria-label={`حذف ${item.name}`}
                              className="shrink-0 p-1.5 text-[#999E9B] transition hover:bg-brand-burgundy/5 hover:text-brand-burgundy disabled:opacity-40"
                            >
                              {isItemPending ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#646362]">
                            {item.color && (
                              <span className="border border-[#E9ECEA] bg-[#FAFBFA] px-2 py-0.5">
                                رنگ: {item.color}
                              </span>
                            )}
                            {item.size && (
                              <span className="border border-[#E9ECEA] bg-[#FAFBFA] px-2 py-0.5">
                                سایز: {item.size}
                              </span>
                            )}
                          </div>

                          {isOutOfStock || exceedsStock ? (
                            <p className="mt-2 text-[11px] font-medium text-brand-burgundy">
                              {isOutOfStock
                                ? "این ترکیب در حال حاضر ناموجود است — لطفاً حذف کنید."
                                : `موجودی انبار فقط ${formatPrice(stock)} عدد است.`}
                            </p>
                          ) : stock !== null && stock <= 5 ? (
                            <p className="mt-2 text-[11px] text-amber-700">
                              تنها {formatPrice(stock)} عدد در انبار موجود است.
                            </p>
                          ) : null}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center border border-[#DFE3E0] bg-white">
                            <button
                              type="button"
                              disabled={
                                isPending || isOutOfStock || qty >= maxQuantity
                              }
                              onClick={() => changeQuantity(item, 1)}
                              aria-label="افزایش تعداد"
                              className="flex size-8 items-center justify-center text-[#646362] transition hover:bg-[#F3F5F4] hover:text-[#1E413C] disabled:opacity-30"
                            >
                              <Plus size={13} />
                            </button>

                            <span className="min-w-8 text-center text-xs font-semibold tabular-nums text-[#1A1A1A]">
                              {formatPrice(qty)}
                            </span>

                            <button
                              type="button"
                              disabled={isPending || qty <= 1}
                              onClick={() => changeQuantity(item, -1)}
                              aria-label="کاهش تعداد"
                              className="flex size-8 items-center justify-center text-[#646362] transition hover:bg-[#F3F5F4] hover:text-[#1E413C] disabled:opacity-30"
                            >
                              <Minus size={13} />
                            </button>
                          </div>

                          <div className="text-left">
                            <p className="text-sm font-bold tabular-nums text-[#1E413C]">
                              {formatPrice((Number(item.price) || 0) * qty)}
                              <span className="mr-1 text-[10px] font-normal text-[#858A87]">
                                تومان
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="flex items-start gap-3 border border-[#E9ECEA] bg-white p-4">
              <div className="flex size-9 shrink-0 items-center justify-center bg-brand-warm-cream text-[#1E413C]">
                <Coins size={18} strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">
                  موجودی سکه شما
                </p>
                <p className="mt-1 text-xs leading-6 text-[#646362]">
                  شما {formatPrice(coinBalance)} سکه دارید. برای دریافت ۲۰۰ هزار
                  تومان تخفیف، به حداقل ۲۰۰ سکه نیاز دارید.
                </p>
              </div>
            </div>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-6">
            <section className="border border-[#E9ECEA] bg-white p-5 sm:p-6">
              <h2 className="mb-5 text-sm font-bold text-[#1A1A1A]">
                خلاصه سفارش
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#646362]">
                    قیمت محصولات ({formatPrice(totalItems)})
                  </span>
                  <span className="font-medium tabular-nums text-[#1A1A1A]">
                    {formatPrice(subtotal)} تومان
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#646362]">هزینه ارسال</span>
                  <span
                    className={`font-medium ${
                      shipping === 0 ? "text-[#1E413C]" : "text-[#1A1A1A]"
                    }`}
                  >
                    {shipping === 0
                      ? "رایگان"
                      : `${formatPrice(shipping)} تومان`}
                  </span>
                </div>

                {shipping > 0 && (
                  <div className="space-y-2 border border-[#E9ECEA] bg-[#FAFBFA] p-3">
                    <p className="text-[11px] leading-5 text-[#646362]">
                      فقط{" "}
                      <span className="font-bold text-[#1E413C]">
                        {formatPrice(remainingForFreeShipping)} تومان
                      </span>{" "}
                      تا ارسال رایگان!
                    </p>
                    <div className="h-1.5 w-full overflow-hidden bg-[#E9ECEA]">
                      <div
                        className="h-full bg-[#1E413C] transition-all duration-500"
                        style={{ width: `${freeShippingProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="border-t border-[#E9ECEA] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      مبلغ قابل پرداخت
                    </span>
                    <div className="text-left">
                      <p className="text-lg font-bold tabular-nums text-[#1E413C]">
                        {formatPrice(total)}
                      </p>
                      <span className="text-[10px] text-[#858A87]">تومان</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={isPending || cart.length === 0 || hasInvalidStockItem}
                onClick={handleCheckout}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 bg-[#1E413C] px-4 text-xs font-medium tracking-wide text-white transition hover:bg-[#152E2B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                ادامه فرایند خرید
                <ArrowLeft size={15} />
              </button>

              {checkoutMessage && (
                <p className="mt-3 border border-[#E9ECEA] bg-[#FAFBFA] p-3 text-center text-xs leading-5 text-[#646362]">
                  اتصال به ثبت سفارش و درگاه پرداخت هنوز پیاده‌سازی نشده است.
                </p>
              )}

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#8B918E]">
                <ShieldCheck size={14} strokeWidth={1.6} />
                پرداخت امن و مطمئن
              </div>
            </section>

            <div className="space-y-3">
              <div className="flex items-center gap-3 border border-[#E9ECEA] bg-white p-4">
                <div className="flex size-10 shrink-0 items-center justify-center bg-[#F3F5F4] text-[#1E413C]">
                  <BadgeCheck size={19} strokeWidth={1.6} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1A1A1A]">
                    استایل منتخب و وارداتی
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-[#858A87]">
                    آنالیز و انتخاب‌شده با معیار برندهای مطرح جهانی
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 border border-[#E9ECEA] bg-white p-4">
                <div className="flex size-10 shrink-0 items-center justify-center bg-[#F3F5F4] text-[#1E413C]">
                  <Gem size={19} strokeWidth={1.6} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1A1A1A]">
                    کیفیت در جزئیات
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-[#858A87]">
                    انتخاب دقیق بر اساس متریال، قواره و دوخت
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 border border-[#E9ECEA] bg-white p-4">
                <div className="flex size-10 shrink-0 items-center justify-center bg-[#F3F5F4] text-[#1E413C]">
                  <Truck size={19} strokeWidth={1.6} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1A1A1A]">
                    ارسال مطمئن به سراسر کشور
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-[#858A87]">
                    بسته‌بندی اصولی و پیگیری تا تحویل سفارش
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
