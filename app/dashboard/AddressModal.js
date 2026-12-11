"use client";

import { useState } from "react";
import AddressForm from "./AddressForm";
import { Plus } from "lucide-react";

export default function AddAddressModal(userId) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Open Modal */}

      <button
        onClick={() => setIsOpen(true)}
        className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-green)] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-green-hover)]"
      >
        <Plus size={15} />
        افزودن آدرس
      </button>

      {/* Modal */}

      {isOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">افزودن آدرس جدید</h2>

              <button
                onClick={() => setIsOpen(false)}
                className="text-2xl"
                aria-label="بستن مودال"
              >
                ×
              </button>
            </div>

            <AddressForm userId={userId} onSuccess={() => setIsOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
