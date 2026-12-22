"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import {
  ShoppingBag,
  Ruler,
  Loader2,
  X,
  ArrowLeft,
  PackageCheck,
  AlertCircle,
  Check,
} from "lucide-react";

import { toast } from "sonner";
import { addToCart } from "@/actions/cart";

// نمایش نوتیفیکیشن اختصاصی MONOWEAR
function showCartSuccess({ size, color }) {
  toast.custom(
    (id) => (
      <div
        dir="rtl"
        className="w-[calc(100vw-24px)] overflow-hidden border border-[#E9ECEA] bg-white shadow-2xl shadow-black/10 sm:w-[400px]"
      >
        {/* Header */}
        <div className="flex items-start gap-3 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center bg-[#1E413C]/10 text-[#1E413C]">
            <PackageCheck size={20} strokeWidth={1.7} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#1A1A1A]">
                به سبد خرید اضافه شد
              </h3>

              <button
                type="button"
                onClick={() => toast.dismiss(id)}
                aria-label="بستن اعلان"
                className="p-1 text-[#858A87] transition hover:bg-[#F3F5F4] hover:text-[#1A1A1A]"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-1 text-xs text-[#646362]">
              سایز <span className="font-semibold text-[#1A1A1A]">{size}</span>
              {" • "}
              رنگ <span className="font-semibold text-[#1A1A1A]">{color}</span>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2 px-4 pb-4">
          <Link
            href="/cart"
            onClick={() => toast.dismiss(id)}
            className="flex h-11 items-center justify-center gap-1.5 bg-[#1E413C] text-xs font-medium text-white transition hover:bg-[#152E2B] active:scale-[0.98]"
          >
            <ShoppingBag size={14} />
            سبد خرید
            <ArrowLeft size={13} />
          </Link>

          <button
            type="button"
            onClick={() => toast.dismiss(id)}
            className="flex h-11 items-center justify-center border border-[#E9ECEA] bg-[#FAFBFA] text-xs font-medium text-[#1A1A1A] transition hover:border-[#1E413C] active:scale-[0.98]"
          >
            ادامه خرید
          </button>
        </div>

        {/* Brand Footer */}
        <div className="border-t border-[#E9ECEA] bg-[#FAFBFA] px-4 py-2 text-center">
          <span
            dir="ltr"
            className="text-[9px] font-semibold tracking-[0.38em] text-[#1E413C]/80"
          >
            MONOWEAR
          </span>
        </div>
      </div>
    ),
    {
      duration: 5500,
    },
  );
}

// نمایش خطا
function showCartError(message) {
  toast.custom(
    (id) => (
      <div
        dir="rtl"
        className="flex w-[calc(100vw-24px)] items-start gap-3 border border-brand-burgundy/20 bg-white p-4 shadow-xl sm:w-[380px]"
      >
        <div className="flex size-9 shrink-0 items-center justify-center bg-brand-burgundy/10 text-brand-burgundy">
          <AlertCircle size={18} strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1A1A1A]">
              امکان افزودن به سبد خرید نیست
            </p>

            <button
              type="button"
              onClick={() => toast.dismiss(id)}
              aria-label="بستن اعلان"
              className="text-[#858A87] hover:text-[#1A1A1A]"
            >
              <X size={15} />
            </button>
          </div>

          <p className="mt-1 text-xs leading-5 text-[#646362]">{message}</p>
        </div>
      </div>
    ),
    {
      duration: 4500,
    },
  );
}

export default function ProductPurchase({ productId, variants = [] }) {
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
  const allColors = [
    ...new Set(availableVariants.map((variant) => variant.color)),
  ];

  // رنگ‌های قابل انتخاب برای سایز انتخاب‌شده
  const availableColors = selectedSize
    ? allColors.filter((color) =>
        availableVariants.some(
          (variant) => variant.size === selectedSize && variant.color === color,
        ),
      )
    : allColors;

  // Variant انتخاب‌شده
  const selectedVariant = availableVariants.find(
    (variant) =>
      variant.size === selectedSize && variant.color === selectedColor,
  );

  function handleSizeChange(size) {
    setSelectedSize(size);

    // پیدا کردن رنگ‌های موجود برای این سایز
    const colorsForSize = [
      ...new Set(
        availableVariants.filter((v) => v.size === size).map((v) => v.color),
      ),
    ];

    // اگر فقط ۱ رنگ وجود دارد، خودکار انتخاب شود
    if (colorsForSize.length === 1) {
      setSelectedColor(colorsForSize[0]);
    } else if (!colorsForSize.includes(selectedColor)) {
      setSelectedColor("");
    }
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
        showCartSuccess({ size: selectedSize, color: selectedColor });
      } catch (error) {
        showCartError(error.message || "خطایی هنگام افزودن محصول رخ داد.");
      }
    });
  }

  const isLowStock = selectedVariant && Number(selectedVariant.stock) <= 3;

  const buttonLabel = isPending
    ? "در حال افزودن..."
    : availableVariants.length === 0
      ? "ناموجود"
      : !selectedSize
        ? "سایز را انتخاب کنید"
        : !selectedColor
          ? "رنگ را انتخاب کنید"
          : "افزودن به سبد خرید";

  return (
    <div className="space-y-6">
      {/* Size Selection */}
      <div className="mt-7">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold text-[#1A1A1A] sm:text-sm">
              انتخاب سایز
            </h2>
            {selectedSize && (
              <span className="bg-[#F3F5F4] px-2 py-0.5 text-[11px] font-medium text-[#1E413C]">
                {selectedSize}
              </span>
            )}
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1E413C] transition hover:opacity-70"
          >
            <Ruler size={14} strokeWidth={1.6} />
            راهنمای سایز
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {sizes.map((size) => {
            const isSelected = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => handleSizeChange(size)}
                disabled={isPending}
                aria-pressed={isSelected}
                className={`flex h-11 min-w-12 items-center justify-center border px-3.5 text-xs font-medium transition-all active:scale-[0.96] sm:h-12 sm:text-sm ${
                  isSelected
                    ? "border-[#1E413C] bg-[#1E413C] text-white"
                    : "border-[#DFE3E0] bg-white text-[#4A4E4C] hover:border-[#1E413C]"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {size}
              </button>
            );
          })}
        </div>

        {sizes.length === 0 && (
          <p className="mt-2 text-xs text-brand-burgundy">
            در حال حاضر هیچ سایزی موجود نیست.
          </p>
        )}
      </div>

      {/* Color Selection */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-xs font-semibold text-[#1A1A1A] sm:text-sm">
            انتخاب رنگ
          </h2>
          {selectedColor && (
            <span className="bg-[#F3F5F4] px-2 py-0.5 text-[11px] font-medium text-[#1E413C]">
              {selectedColor}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {availableColors.map((color) => {
            const isSelected = selectedColor === color;
            return (
              <button
                key={color}
                type="button"
                onClick={() => handleColorChange(color)}
                disabled={isPending}
                aria-pressed={isSelected}
                className={`inline-flex h-11 items-center gap-1.5 border px-4 text-xs font-medium transition-all active:scale-[0.96] ${
                  isSelected
                    ? "border-[#1E413C] bg-[#1E413C] text-white"
                    : "border-[#DFE3E0] bg-white text-[#4A4E4C] hover:border-[#1E413C]"
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {isSelected && <Check size={13} strokeWidth={2.5} />}
                {color}
              </button>
            );
          })}
        </div>

        {selectedSize && availableColors.length === 0 && (
          <p className="mt-2 text-xs text-brand-burgundy">
            برای این سایز رنگی موجود نیست.
          </p>
        )}
      </div>

      {/* Stock Status */}
      {selectedVariant && (
        <div
          className={`flex items-center gap-2 border px-3.5 py-2.5 text-xs ${
            isLowStock
              ? "border-brand-burgundy/20 bg-brand-burgundy/[0.04] text-brand-burgundy"
              : "border-[#E3EAE7] bg-[#F3F5F4]/80 text-[#1E413C]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLowStock ? "bg-brand-burgundy" : "bg-[#1E413C]"
            }`}
          />
          {isLowStock ? (
            <span>
              تنها{" "}
              <strong className="tabular-nums">
                {Number(selectedVariant.stock).toLocaleString("fa-IR")}
              </strong>{" "}
              عدد از این سایز و رنگ باقی مانده است.
            </span>
          ) : (
            <span>
              موجود در انبار (
              <strong className="tabular-nums">
                {Number(selectedVariant.stock).toLocaleString("fa-IR")}
              </strong>{" "}
              عدد)
            </span>
          )}
        </div>
      )}

      {/* Static Full-Width Add To Cart Button (Mobile & Desktop) */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isPending || availableVariants.length === 0}
        className="group flex h-13 w-full items-center justify-center gap-2.5 bg-[#1E413C] text-sm font-medium tracking-wide text-white transition-all duration-300 hover:bg-[#152E2B] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <ShoppingBag
            size={18}
            strokeWidth={1.7}
            className="transition-transform group-hover:-translate-x-0.5"
          />
        )}

        {buttonLabel}
      </button>
    </div>
  );
}
