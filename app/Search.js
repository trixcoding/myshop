"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

export default function SearchInput() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!query.trim()) return;

    console.log("Search:", query);
  }

  return (
    <form
      dir="rtl"
      onSubmit={handleSubmit}
      className={`flex h-11 items-center overflow-hidden rounded-lg border text-white transition-all duration-500 ease-in-out ${
        isOpen
          ? "w-72 border-white/40 bg-black/30 px-3 backdrop-blur-md"
          : "w-[125px] border-transparent"
      }`}
    >
      {/* Search Icon + Label */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="جستجو"
        className="flex shrink-0 items-center gap-3 whitespace-nowrap transition-opacity duration-300 hover:opacity-70"
      >
        <Search size={25} strokeWidth={2} />

        <span
          className={`overflow-hidden whitespace-nowrap text-sm transition-all duration-300 ${
            isOpen
              ? "max-w-0 translate-x-2 opacity-0"
              : "max-w-[80px] opacity-100"
          }`}
        >
          جست و جو
        </span>
      </button>

      {/* Input */}
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="جستجوی محصولات..."
        tabIndex={isOpen ? 0 : -1}
        className={`min-w-0 flex-1 bg-transparent text-sm text-white outline-none transition-all duration-500 placeholder:text-white/60 ${
          isOpen ? "mr-3 opacity-100" : "pointer-events-none w-0 opacity-0"
        }`}
      />

      {/* Close Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(false);
          setQuery("");
        }}
        aria-label="بستن جستجو"
        tabIndex={isOpen ? 0 : -1}
        className={`shrink-0 transition-all duration-300 ${
          isOpen
            ? "mr-2 rotate-0 opacity-100"
            : "pointer-events-none mr-0 rotate-90 opacity-0"
        }`}
      >
        <X size={19} />
      </button>
    </form>
  );
}
