"use client";

import { useEffect, useState } from "react";
import AddressForm from "./AddressForm";
import { Plus, X } from "lucide-react";

export default function AddAddressModal({ userId }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;

    const previousStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      htmlOverflow: html.style.overflow,
    };

    // Lock background scrolling
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      body.style.position = previousStyles.position;
      body.style.top = previousStyles.top;
      body.style.left = previousStyles.left;
      body.style.right = previousStyles.right;
      body.style.width = previousStyles.width;
      body.style.overflow = previousStyles.overflow;

      html.style.overflow = previousStyles.htmlOverflow;

      window.removeEventListener("keydown", handleKeyDown);

      window.scrollTo({
        top: scrollY,
        left: 0,
        behavior: "instant",
      });
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-green)] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-green-hover)]"
      >
        <Plus size={15} />
        افزودن آدرس
      </button>

      {isOpen && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false);
            }
          }}
          className="
            fixed inset-0 z-50
            flex h-[100dvh] items-start justify-center
            overflow-hidden
            bg-black/50
            overscroll-none
            sm:items-center sm:p-4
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
              flex h-full w-full min-h-0 flex-col
              overflow-hidden
              bg-[#FAFBFA]
              shadow-2xl
              sm:h-auto
              sm:max-h-[90dvh]
              sm:max-w-[680px]
              sm:rounded-2xl
            "
            onClick={(event) => event.stopPropagation()}
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7 sm:py-5">
              <h2
                id="add-address-title"
                className="text-base font-bold text-gray-900 sm:text-xl"
              >
                افزودن آدرس جدید
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                aria-label="بستن مودال"
              >
                <X size={21} />
              </button>
            </div>

            {/* Body */}
            <div
              className="
                min-h-0 flex-1
                overflow-y-auto overscroll-contain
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
