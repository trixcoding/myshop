import Image from "next/image";
import { ShoppingBag, LogIn, Menu, Headset, Grid2X2, ShirtIcon, Shirt } from "lucide-react";
import Link from "next/link";
import SearchInput from "./Search";
import Categories from "./Category";
export default function HomePage() {
  return (
    <main className="min-h-screen bg-white p-3 sm:p-5">
      <section className="relative h-[93vh] w-full overflow-hidden rounded-xl">
        {/* Background */}
        {/* Background Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/hero2.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20" />

        {/* Header */}
        <header
          dir="rtl"
          className="absolute top-0 z-10 flex w-full items-start justify-between px-6 py-6 text-white sm:px-12"
        >
          {/* Right Menu */}
          <div className="flex flex-col items-start gap-6">
            <button className="flex items-center gap-3 transition hover:opacity-60">
              <Shirt size={25} strokeWidth={1.8} />
              <span className="text-sm">
                <Link href="/products">محصولات</Link>
              </span>
            </button>

            <SearchInput />
            {/* Contact */}
            <Link
              href="/contact"
              className="flex items-center gap-2 text-sm transition hover:opacity-60"
            >
              <Headset size={24} strokeWidth={2} />
              <span>پشتیبانی</span>
            </Link>
          </div>

          {/* Logo */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 text-xl font-semibold tracking-[0.2em] sm:text-2xl"
          >
            M BRAND
          </Link>
        </header>

        {/* Categories */}
        <div
          dir="rtl"
          className="absolute inset-x-0 bottom-20 z-10 flex items-center justify-center gap-2 text-white sm:bottom-24 sm:gap-8"
        >
          <Link
            href="/men"
            className="text-2xl font-light transition hover:opacity-60 sm:text-5xl"
          >
            مردانه
          </Link>

          <span className="h-9 w-px bg-white/70 sm:h-14" />

          <Link
            href="/women"
            className="text-2xl font-light transition hover:opacity-60 sm:text-5xl"
          >
            زنانه
          </Link>
        </div>

        {/* Latest Collection */}
        <Link
          href="/collections"
          className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 border-b border-white pb-2 text-xl font-medium tracking-wide text-white transition hover:opacity-60 sm:bottom-5 sm:text-2xl"
        >
          جدیدترین‌ها
        </Link>
      </section>

      <Categories />
    </main>
  );
}
