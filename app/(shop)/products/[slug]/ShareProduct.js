"use client";

import { useState } from "react";
import { Share2, Check, Copy, Send, MessageCircle } from "lucide-react";

export default function ShareProduct({ title, description, url, price }) {
  const [copied, setCopied] = useState(false);

  const shareText = price
    ? `${title}\nقیمت: ${new Intl.NumberFormat("fa-IR").format(Number(price))} تومان`
    : title;

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;
  // بله لینک مستقیم وب‌شیر استاندارد دارد و می‌توان متن و لینک را با هم فرستاد
  const baleUrl = `https://ble.ir/share/url?url=${encodedUrl}&text=${encodedText}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback برای مرورگرهای قدیمی
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: description || shareText,
          url,
        });
      } catch (err) {
        // اگر کاربر پنجره share را بست، خطایی نمایش داده نمی‌شود
        if (err?.name !== "AbortError") {
          handleCopy();
        }
      }
    } else {
      handleCopy();
    }
  }

  return (
    <div className="mt-6 border border-[#E9ECEA] bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#1A1A1A]">
          اشتراک‌گذاری محصول
        </span>

        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 bg-[#1E413C] px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#152E2B]"
        >
          <Share2 size={13} />
          اشتراک‌گذاری
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {/* Telegram */}
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 border border-[#E9ECEA] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#229ED9] transition hover:border-[#229ED9] hover:bg-[#229ED9]/5"
        >
          <Send size={13} />
          تلگرام
        </a>

        {/* WhatsApp */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 border border-[#E9ECEA] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#25D366] transition hover:border-[#25D366] hover:bg-[#25D366]/5"
        >
          <MessageCircle size={13} />
          واتس‌اپ
        </a>

        {/* Bale */}
        <a
          href={baleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 border border-[#E9ECEA] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#00BFA5] transition hover:border-[#00BFA5] hover:bg-[#00BFA5]/5"
        >
          <Send size={13} />
          بله
        </a>

        {/* Copy Link */}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 border border-[#E9ECEA] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#646362] transition hover:border-[#1E413C] hover:text-[#1E413C]"
        >
          {copied ? (
            <>
              <Check size={13} className="text-[#1E413C]" />
              کپی شد
            </>
          ) : (
            <>
              <Copy size={13} />
              کپی لینک
            </>
          )}
        </button>
      </div>
    </div>
  );
}
