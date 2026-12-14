"use client";

import { useState, useTransition } from "react";
import { ShoppingBag, Check, Loader2 } from "lucide-react";

// مسیر را مطابق محل فایل Server Action خودت تنظیم کن
import { addToCart } from "@/actions/cart";

export default function AddToCartButton({ productId, size, color }) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  function handleAddToCart() {
    if (!size || !color) {
      setMessage("لطفاً سایز و رنگ محصول را انتخاب کنید.");
      setSuccess(false);
      return;
    }

    setMessage("");
    setSuccess(false);

    startTransition(async () => {
      try {
        await addToCart(productId, 1, size, color);

        setSuccess(true);
        setMessage("محصول با موفقیت به سبد خرید اضافه شد.");
      } catch (error) {
        setSuccess(false);
        setMessage(error.message || "خطا در افزودن محصول به سبد خرید");
      }
    });
  }

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={isPending}
        className="group flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-brand-green text-sm font-semibold text-white transition-all duration-300 hover:bg-[#152E2B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? (
          <Loader2 size={18} className="animate-spin" />
        ) : success ? (
          <Check size={18} />
        ) : (
          <ShoppingBag
            size={18}
            strokeWidth={1.8}
            className="transition-transform group-hover:-translate-x-1"
          />
        )}

        {isPending
          ? "در حال افزودن..."
          : success
            ? "به سبد خرید اضافه شد"
            : "افزودن به سبد خرید"}
      </button>

      {message && (
        <p
          role="status"
          className={`mt-3 text-center text-xs ${
            success ? "text-green-700" : "text-red-500"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
