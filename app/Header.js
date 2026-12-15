"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import SearchInput from "./Search";

import { Headset, Shirt, Menu, X } from "lucide-react";

const navigation = [
  { title: "صفحه اصلی", href: "/" },
  { title: "محصولات", href: "/products" },
  { title: "پشتیبانی", href: "/contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  // Client Mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Escape + Body Scroll Lock
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      dir="rtl"
      className="relative isolate h-[93vh] min-h-[600px] overflow-hidden bg-[#171717] text-white"
    >
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
        {/* Poster */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/1.jpg')",
          }}
        />

        {/* Background Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/1.jpg"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center motion-reduce:hidden"
        >
          <source src="/heroo.mp4" type="video/mp4" />
        </video>

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/25" />

        {/* Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />
      </div>

      {/* Header Content */}
      <div className="relative z-10 h-full">
        {/* Navigation */}
        <nav className="relative z-20 flex h-20 items-center justify-between px-5 sm:h-24 sm:px-10 lg:px-16">
          {/* Right Navigation */}
          <div className="flex items-center gap-6 lg:gap-9">
            {/* Products */}
            <Link
              href="/products"
              className="group hidden items-center gap-2.5 text-sm sm:flex"
            >
              <Shirt
                size={22}
                strokeWidth={1.5}
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              />

              <span className="transition-opacity group-hover:opacity-65">
                محصولات
              </span>
            </Link>

            {/* Desktop Search */}
            <div className="hidden w-56 lg:block xl:w-64">
              <SearchInput />
            </div>
          </div>

          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="M BRAND Home"
            className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-serif text-[23px] font-medium tracking-[0.16em] sm:text-[28px] lg:text-[34px]"
          >
            M BRAND
          </Link>

          {/* Left Navigation */}
          <div className="flex items-center gap-3 sm:gap-5 lg:gap-7">
            {/* Support */}
            <Link
              href="/contact"
              aria-label="پشتیبانی"
              className="flex size-11 items-center justify-center gap-2 transition-opacity hover:opacity-60 sm:w-auto"
            >
              <Headset size={23} strokeWidth={1.5} />

              <span className="hidden text-sm sm:inline">پشتیبانی</span>
            </Link>

            {/* Divider */}
            <span className="hidden h-6 w-px bg-white/40 sm:block" />

            {/* Mobile Menu */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="flex size-11 items-center justify-center rounded-full border border-white/30 transition-all duration-300 hover:bg-white hover:text-black sm:hidden"
            >
              <Menu size={23} strokeWidth={1.5} />
            </button>

            {/* Desktop Menu */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="hidden size-11 items-center justify-center transition-opacity hover:opacity-60 sm:flex"
            >
              <Menu size={27} strokeWidth={1.4} />
            </button>
          </div>
        </nav>

        {/* Mobile Search */}
        <div className="relative z-10 mx-5 mt-3 sm:hidden">
          <SearchInput />
        </div>

        {/* Gender Categories */}
        <div
          dir="rtl"
          className={`absolute inset-x-0 bottom-20 z-10 flex items-center justify-center gap-8 transition-opacity duration-300 sm:bottom-10 sm:gap-10 lg:bottom-15 ${
            menuOpen
              ? "invisible opacity-0 pointer-events-none"
              : "visible opacity-100"
          }`}
        >
          <Link
            href="/products?gender=men"
            className="group relative py-3 text-2xl tracking-wide text-white transition-opacity hover:opacity-60 sm:text-3xl lg:text-4xl"
          >
            مردانه
            <span className="absolute inset-x-0 bottom-1 h-px origin-right scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" />
          </Link>

          <span className="h-7 w-px bg-white/50" />

          <Link
            href="/products?gender=women"
            className="group relative py-3 text-2xl tracking-wide text-white transition-opacity hover:opacity-60 sm:text-3xl lg:text-4xl"
          >
            زنانه
            <span className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-white transition-transform duration-300 group-hover:scale-x-100" />
          </Link>
        </div>
      </div>

      {/* Navigation Portal */}
      {mounted &&
        createPortal(
          <>
            {/* Drawer Overlay */}
            <div
              className={`fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${
                menuOpen
                  ? "pointer-events-auto opacity-100"
                  : "pointer-events-none opacity-0"
              }`}
              aria-hidden="true"
            >
              <button
                type="button"
                aria-label="بستن منو"
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
                className="absolute inset-0 size-full cursor-default"
              />
            </div>

            {/* Navigation Drawer */}
            <aside
              id="mobile-menu"
              aria-label="منوی اصلی"
              aria-hidden={!menuOpen}
              className={`fixed inset-y-0 right-0 z-[10000] flex w-full max-w-[420px] flex-col bg-brand-burgundy px-7 py-7 text-brand-cool-white shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-10 ${
                menuOpen
                  ? "translate-x-0"
                  : "translate-x-full pointer-events-none"
              }`}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white/15 pb-7">
                <Link
                  href="/"
                  onClick={closeMenu}
                  tabIndex={menuOpen ? 0 : -1}
                  className="font-serif text-2xl tracking-[0.18em]"
                >
                  M BRAND
                </Link>

                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="بستن منو"
                  tabIndex={menuOpen ? 0 : -1}
                  className="flex size-11 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white hover:text-black"
                >
                  <X size={21} strokeWidth={1.5} />
                </button>
              </div>

              {/* Drawer Navigation */}
              <div className="mt-12 flex flex-col gap-2">
                <p className="mb-5 text-[10px] tracking-[0.35em] text-white/40">
                  NAVIGATION
                </p>

                {navigation.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    tabIndex={menuOpen ? 0 : -1}
                    className="group flex items-center justify-between border-b border-white/10 py-5 text-lg transition-colors hover:text-white/50 sm:text-xl"
                  >
                    <span>{item.title}</span>

                    <span className="text-xs text-white/30">0{index + 1}</span>
                  </Link>
                ))}
              </div>

              {/* Drawer Footer */}
              <div className="mt-auto border-t border-white/15 pt-7">
                <Link
                  href="/contact"
                  onClick={closeMenu}
                  tabIndex={menuOpen ? 0 : -1}
                  className="flex items-center gap-3 text-sm text-white/75 transition-opacity hover:opacity-50"
                >
                  <Headset size={19} strokeWidth={1.5} />
                  ارتباط با پشتیبانی
                </Link>

                <p
                  dir="ltr"
                  className="mt-8 text-[9px] tracking-[0.3em] text-white/30"
                >
                  FASHION · STYLE · LIFESTYLE
                </p>
              </div>
            </aside>
          </>,
          document.body,
        )}
    </header>
  );
}
