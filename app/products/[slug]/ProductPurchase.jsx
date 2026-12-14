"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import {
  ShoppingBag,
  Ruler,
  Check,
  Loader2,
  X,
  ArrowLeft,
  PackageCheck,
  AlertCircle,
} from "lucide-react";

import { toast } from "sonner";
import { addToCart } from "@/actions/cart";

// نمایش نوتیفیکیشن اختصاصی M BRAND
function showCartSuccess() {
  toast.custom(
    (id) => (
      <div
        dir="rtl"
        className="w-[calc(100vw-32px)] overflow-hidden rounded-xl border border-[#E9ECEA] bg-white shadow-2xl shadow-black/10 sm:w-[420px]"
      >
        {/* Header */}
        <div className="flex items-start gap-3 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1E413C]/10">
            <PackageCheck size={23} className="text-brand-green" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1A1A1A]">
                محصول به سبد خرید اضافه شد
              </h3>

              <button
                type="button"
                onClick={() => toast.dismiss(id)}
                aria-label="بستن اعلان"
                className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={17} />
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-6 text-gray-500">
              انتخاب شما با موفقیت ثبت شد. می‌توانید سفارش خود را بررسی کنید یا
              به خرید ادامه دهید.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 px-4 pb-4">
          <Link
            href="/cart"
            onClick={() => toast.dismiss(id)}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-green text-xs font-semibold text-white transition hover:bg-[#152E2B] active:scale-[0.98]"
          >
            <ShoppingBag size={15} />
            مشاهده سبد خرید
            <ArrowLeft size={14} />
          </Link>

          <button
            type="button"
            onClick={() => toast.dismiss(id)}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-burgundy text-xs font-semibold text-white transition hover:bg-[#451820] active:scale-[0.98]"
          >
            ادامه خرید
          </button>
        </div>

        {/* Brand Footer */}
        <div className="border-t border-[#E9ECEA] bg-[#F8F9F8] px-4 py-2.5 text-center">
          <span className="text-[9px] font-semibold tracking-[0.35em] text-brand-green">
            M BRAND
          </span>
        </div>
      </div>
    ),
    {
      duration: 6000,
    },
  );
}

// نمایش خطا
function showCartError(message) {
  toast.custom(
    (id) => (
      <div
        dir="rtl"
        className="flex w-[calc(100vw-32px)] items-start gap-3 rounded-xl border border-[#5B202A]/15 bg-white p-4 shadow-xl sm:w-[380px]"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5B202A]/10">
          <AlertCircle size={21} className="text-brand-burgundy" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#1A1A1A]">
              افزودن به سبد خرید ناموفق بود
            </p>

            <button
              type="button"
              onClick={() => toast.dismiss(id)}
              aria-label="بستن اعلان"
              className="text-gray-400 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          </div>

          <p className="mt-1.5 text-xs leading-6 text-gray-500">{message}</p>
        </div>
      </div>
    ),
    {
      duration: 4500,
    },
  );
}

export default function ProductPurchase({ productId, variants }) {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  const [isPending, startTransition] = useTransition();

  // فقط Variantهای دارای موجودی
  const availableVariants = variants.filter(
    (variant) => Number(variant.stock) > 0,
  );

  // سایزهای موجود
  const sizes = [...new Set(availableVariants.map((variant) => variant.size))];

  // رنگ‌های موجود
  const colors = [
    ...new Set(availableVariants.map((variant) => variant.color)),
  ];

  // رنگ‌های قابل انتخاب برای سایز انتخاب‌شده
  const availableColors = selectedSize
    ? colors.filter((color) =>
        availableVariants.some(
          (variant) => variant.size === selectedSize && variant.color === color,
        ),
      )
    : colors;

  // Variant انتخاب‌شده
  const selectedVariant = availableVariants.find(
    (variant) =>
      variant.size === selectedSize && variant.color === selectedColor,
  );

  function handleSizeChange(size) {
    setSelectedSize(size);
    setSelectedColor("");
  }

  function handleColorChange(color) {
    setSelectedColor(color);
  }

  function handleAddToCart() {
    if (!selectedSize || !selectedColor) {
      showCartError("لطفاً ابتدا سایز و رنگ موردنظر خود را انتخاب کنید.");
      return;
    }

    if (!selectedVariant) {
      showCartError("این ترکیب سایز و رنگ در حال حاضر موجود نیست.");
      return;
    }

    startTransition(async () => {
      try {
        await addToCart(productId, 1, selectedSize, selectedColor);

        showCartSuccess();
      } catch (error) {
        showCartError(error.message || "خطایی هنگام افزودن محصول رخ داد.");
      }
    });
  }

  return (
    <div>
      {/* Size Selection */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1A1A1A]">انتخاب سایز</h2>

          <button
            type="button"
            className="flex items-center gap-1.5 text-xs text-brand-green transition hover:opacity-70"
          >
            <Ruler size={14} />
            راهنمای سایزبندی
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => handleSizeChange(size)}
              disabled={isPending}
              aria-pressed={selectedSize === size}
              className={`flex h-12 min-w-12 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-all ${
                selectedSize === size
                  ? "border-brand-green bg-brand-green text-white"
                  : "border-[#E1E4E2] text-[#555] hover:border-brand-green"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {size}
            </button>
          ))}
        </div>

        {sizes.length === 0 && (
          <p className="text-xs text-brand-burgundy">
            در حال حاضر سایزی موجود نیست.
          </p>
        )}
      </div>

      {/* Color Selection */}
      <div className="mt-7">
        <h2 className="mb-4 text-sm font-bold text-[#1A1A1A]">انتخاب رنگ</h2>

        <div className="flex flex-wrap gap-2.5">
          {availableColors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => handleColorChange(color)}
              disabled={isPending}
              aria-pressed={selectedColor === color}
              className={`rounded-lg border px-4 py-2.5 text-xs transition-all ${
                selectedColor === color
                  ? "border-brand-green bg-brand-green text-white"
                  : "border-[#E1E4E2] text-[#555] hover:border-brand-green"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {color}
            </button>
          ))}
        </div>

        {selectedSize && availableColors.length === 0 && (
          <p className="mt-2 text-xs text-brand-burgundy">
            برای این سایز رنگی موجود نیست.
          </p>
        )}
      </div>

      {/* Stock */}
      {selectedVariant && (
        <p className="mt-4 text-xs text-gray-500">
          موجودی:
          <span className="mr-1 font-semibold text-brand-green">
            {Number(selectedVariant.stock).toLocaleString("fa-IR")} عدد
          </span>
        </p>
      )}

      {/* Add To Cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isPending || availableVariants.length === 0}
        className="group mt-8 flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-brand-green text-sm font-semibold text-white transition-all duration-300 hover:bg-[#152E2B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <ShoppingBag
            size={18}
            strokeWidth={1.8}
            className="transition-transform group-hover:-translate-x-1"
          />
        )}

        {isPending ? "در حال افزودن..." : "افزودن به سبد خرید"}
      </button>
    </div>
  );
}
