"use client";

import { useEffect, useState } from "react";
import AddressForm from "./AddressForm";
import { Plus, X } from "lucide-react";

export default function AddAddressModal({ userId }) {
  const [isOpen, setIsOpen] = useState(false);

  // قفل کردن اسکرول صفحه پس‌زمینه
  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;

    const previousStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };

    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    document.body.style.overflow = "hidden";

    // بستن مودال با کلید Escape
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.position = previousStyles.position;
      document.body.style.top = previousStyles.top;
      document.body.style.width = previousStyles.width;
      document.body.style.overflow = previousStyles.overflow;

      window.removeEventListener("keydown", handleKeyDown);

      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  return (
    <>
      {/* Open Modal */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-green)] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-green-hover)]"
      >
        <Plus size={15} />
        افزودن آدرس
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false);
            }
          }}
          className="
            fixed inset-0 z-50
            flex items-center justify-center
            bg-black/50
            p-0 sm:p-4
            overscroll-none
          "
          style={{
            paddingTop: "env(safe-area-inset-top)",
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-address-title"
            className="
              flex w-full flex-col
              h-full max-h-[100dvh]
              bg-[#FAFBFA]
              shadow-2xl
              overflow-hidden
              rounded-none
              sm:h-auto
              sm:max-h-[90dvh]
              sm:max-w-[680px]
              sm:rounded-2xl
            "
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              className="
              flex shrink-0 items-center justify-between
              border-b border-gray-100
              px-5 py-4
              sm:px-7 sm:py-5
            "
            >
              <h2
                id="add-address-title"
                className="text-base font-bold text-gray-900 sm:text-xl"
              >
                افزودن آدرس جدید
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-full text-gray-500
                  transition hover:bg-gray-100 hover:text-gray-900
                "
                aria-label="بستن مودال"
              >
                <X size={21} />
              </button>
            </div>

            {/* Modal Body */}
            <div
              className="
                min-h-0 flex-1
                overflow-y-auto overscroll-contain
                touch-pan-y
                px-4 py-5
                sm:px-7 sm:py-7
              "
              style={{
                WebkitOverflowScrolling: "touch",
              }}
            >
              <AddressForm userId={userId} onSuccess={() => setIsOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
