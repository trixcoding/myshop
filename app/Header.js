"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Headset,
  Shirt,
  Menu,
  X,
  ShoppingCart,
  ChevronLeft,
  ChevronDown,
  Search,
  User,
} from "lucide-react";

const navigation = [
  { title: "سبد خرید", href: "/cart", icon: ShoppingCart },
  { title: "حساب کاربری", href: "/login", icon: User },
];

const FALLBACK_VIDEO_URL = "/heroo.mp4";
const FALLBACK_POSTER_URL = "/1.jpg";

function isVideoMedia(url = "") {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

function toBrowserMediaUrl(value = "") {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("/") ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function MonowearLogo({
  className = "h-5 sm:h-6",
  dotColor = "fill-[#5B202A]",
}) {
  return (
    <svg
      viewBox="0 0 434 68"
      className={`${className} w-auto select-none`}
      fill="none"
      role="img"
      aria-label="MONOWEAR"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 52V16L27 38L42 16V52"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="74"
        cy="34"
        r="17.5"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      <path
        d="M109 52V16L137 52V16"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="171"
        cy="34"
        r="17.5"
        stroke="currentColor"
        strokeWidth="6.5"
      />
      <path
        d="M205 16L216 52L229 28L242 52L253 16"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M295 16H271V52H295M271 34H290"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M313 52L330 16L347 52M320 39H340"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M365 52V16H382C389 16 394 20.5 394 26.5C394 32.5 389 37 382 37H365M380 37L395 52"
        stroke="currentColor"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Header({ categories = [], heroUrl = "" }) {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [fetchedHeroUrl, setFetchedHeroUrl] = useState("");
  const [mediaError, setMediaError] = useState(false);
  const scrollYRef = useRef(0);

  const normalizedPropHero = toBrowserMediaUrl(heroUrl || "");
  const normalizedFetchedHero = toBrowserMediaUrl(fetchedHeroUrl || "");

  useEffect(() => {
    setMediaError(false);
    if (normalizedPropHero) return;

    let active = true;
    fetch("/panel/hero/api", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const raw = data.option?.hero || data.previewUrl || "";
        if (raw) setFetchedHeroUrl(raw);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [normalizedPropHero]);

  const candidateHeroUrl = normalizedPropHero || normalizedFetchedHero;
  const activeHeroUrl =
    !mediaError && candidateHeroUrl ? candidateHeroUrl : FALLBACK_VIDEO_URL;
  const heroIsVideo = isVideoMedia(activeHeroUrl);

  const closeMenu = () => {
    setMenuOpen(false);
    setProductsOpen(false);
  };

  useEffect(() => {
    setMounted(true);
    setMenuOpen(false);
    setProductsOpen(false);
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    document.documentElement.style.overflow = "";

    const handlePageShow = () => {
      setMenuOpen(false);
      setProductsOpen(false);
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";
      document.documentElement.style.overflow = "";
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    scrollYRef.current = window.scrollY;

    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyWidth = document.body.style.width;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollYRef.current}px`;
    document.body.style.width = "100%";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollYRef.current);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleSearch(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    closeMenu();
    router.push(`/products?query=${encodeURIComponent(value)}`);
  }

  return (
    <header
      dir="rtl"
      className="relative isolate h-[93vh] min-h-[620px] overflow-hidden bg-[#141A19] text-white"
    >
      <div className="absolute inset-0 z-0">
        {!heroIsVideo && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('${activeHeroUrl}')`,
            }}
          />
        )}
        {heroIsVideo ? (
          <video
            key={activeHeroUrl}
            src={activeHeroUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={FALLBACK_POSTER_URL}
            aria-hidden="true"
            onError={() => setMediaError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center motion-reduce:hidden"
          />
        ) : (
          <img
            key={activeHeroUrl}
            src={activeHeroUrl}
            alt="هیرو MONOWEAR"
            onError={() => setMediaError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/45 to-transparent" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-between">
        <nav className="relative z-20 flex h-20 items-center justify-between px-5 sm:h-24 sm:px-10 lg:px-16">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="group flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/15 backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white hover:text-[#1E413C]"
            >
              <Menu size={21} strokeWidth={1.6} />
            </button>
          </div>

          <Link
            href="/"
            prefetch
            aria-label="MONOWEAR Home"
            className="absolute left-1/2 -translate-x-1/2 text-[#F3F5F4] drop-shadow-sm transition-opacity duration-300 hover:opacity-80"
          >
            <MonowearLogo
              className="h-5 sm:h-6 lg:h-7"
              dotColor="fill-brand-burgundy"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              prefetch
              aria-label="حساب کاربری"
              className="hidden size-10 items-center justify-center rounded-full border border-white/20 bg-black/15 text-white/90 backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-[#1E413C] sm:flex"
            >
              <User size={18} strokeWidth={1.6} />
            </Link>

            <Link
              href="/cart"
              prefetch
              aria-label="سبد خرید"
              className="flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/15 text-white/90 backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-[#1E413C]"
            >
              <ShoppingCart size={18} strokeWidth={1.6} />
            </Link>
          </div>
        </nav>

        <div
          dir="rtl"
          className={`relative z-10 flex flex-col items-center px-5 pb-12 text-center transition-opacity duration-300 sm:pb-14 ${
            menuOpen
              ? "pointer-events-none invisible opacity-0"
              : "visible opacity-100"
          }`}
        >
          <p
            dir="ltr"
            className="mb-5 text-[10px] font-medium tracking-[0.42em] text-brand-warm-cream/85 sm:text-[11px]"
          >
            ...
          </p>

          <div className="flex items-center justify-center gap-6 sm:gap-10">
            <Link
              href="/products?gender=men"
              prefetch
              className="group relative py-2 text-xl font-light tracking-wide text-white transition-opacity hover:opacity-80 sm:text-3xl lg:text-4xl"
            >
              مردانه
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-right scale-x-0 bg-brand-warm-cream transition-transform duration-300 group-hover:scale-x-100" />
            </Link>

            <span className="h-6 w-px bg-white/40 sm:h-8" />

            <Link
              href="/products?gender=women"
              prefetch
              className="group relative py-2 text-xl font-light tracking-wide text-white transition-opacity hover:opacity-80 sm:text-3xl lg:text-4xl"
            >
              زنانه
              <span className="absolute inset-x-0 bottom-0 h-[1.5px] origin-center scale-x-0 bg-brand-warm-cream transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          </div>
        </div>
      </div>

      {mounted &&
        createPortal(
          <>
            <div
              className={`fixed -inset-y-24 inset-x-0 z-[9999] touch-none bg-black/75 transition-opacity duration-500 ${
                menuOpen
                  ? "pointer-events-auto visible opacity-100"
                  : "pointer-events-none invisible opacity-0"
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

            <div
              aria-hidden="true"
              className={`fixed top-0 right-0 z-[10000] h-[100dvh] min-h-dvh w-full max-w-[420px] bg-brand-burgundy transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                menuOpen
                  ? "visible translate-x-0"
                  : "pointer-events-none invisible translate-x-full"
              }`}
            />

            <aside
              id="mobile-menu"
              dir="rtl"
              aria-label="منوی اصلی"
              aria-hidden={!menuOpen}
              className={`fixed top-0 right-0 bottom-0 z-[10001] flex h-[100dvh] min-h-dvh w-full max-w-[420px] flex-col overflow-y-auto overscroll-contain bg-brand-burgundy px-7 pt-[calc(1.75rem+env(safe-area-inset-top))] pb-[calc(2.25rem+env(safe-area-inset-bottom))] text-[#F3F5F4] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-10 ${
                menuOpen
                  ? "visible translate-x-0"
                  : "pointer-events-none invisible translate-x-full"
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-7">
                <Link
                  href="/"
                  prefetch
                  onClick={closeMenu}
                  tabIndex={menuOpen ? 0 : -1}
                  aria-label="MONOWEAR Home"
                  className="text-brand-warm-cream transition-opacity hover:opacity-80"
                >
                  <MonowearLogo className="h-5" dotColor="fill-brand-green" />
                </Link>

                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="بستن منو"
                  tabIndex={menuOpen ? 0 : -1}
                  className="flex size-10 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:bg-brand-warm-cream hover:text-[#1A1A1A]"
                >
                  <X size={19} strokeWidth={1.6} />
                </button>
              </div>

              <form onSubmit={handleSearch} role="search" className="mt-8">
                <div className="flex items-center gap-2.5 border border-white/20 bg-white/5 px-3.5 transition-colors focus-within:border-brand-warm-cream">
                  <Search
                    size={18}
                    strokeWidth={1.6}
                    className="shrink-0 text-white/60"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="محصول، رنگ یا برند ..."
                    aria-label="جستجوی محصولات"
                    tabIndex={menuOpen ? 0 : -1}
                    className="h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/45"
                  />
                  <button
                    type="submit"
                    tabIndex={menuOpen ? 0 : -1}
                    disabled={!query.trim()}
                    className="bg-brand-green px-3.5 py-1.5 text-xs font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    جستجو
                  </button>
                </div>
              </form>

              <nav aria-label="لینک‌های اصلی" className="mt-7 flex flex-col">
                <div className="border-b border-white/10">
                  <button
                    type="button"
                    onClick={() => setProductsOpen((prev) => !prev)}
                    aria-expanded={productsOpen}
                    aria-controls="products-accordion"
                    tabIndex={menuOpen ? 0 : -1}
                    className="group flex w-full items-center justify-between py-5 text-sm font-medium transition-colors duration-300 hover:text-brand-warm-cream sm:text-base"
                  >
                    <span className="flex items-center gap-4">
                      <Shirt
                        size={19}
                        strokeWidth={1.6}
                        className="text-white/65 transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-brand-warm-cream"
                      />
                      <span>محصولات</span>
                    </span>
                    <ChevronDown
                      size={17}
                      className={`text-white/50 transition-transform duration-300 group-hover:text-brand-warm-cream ${
                        productsOpen ? "rotate-180 text-brand-warm-cream" : ""
                      }`}
                    />
                  </button>

                  <div
                    id="products-accordion"
                    className={`grid transition-all duration-300 ease-out ${
                      productsOpen
                        ? "grid-rows-[1fr] pb-4 opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="relative mr-[26px] flex flex-col border-r border-white/25 pr-4">
                        <Link
                          href="/products"
                          prefetch
                          onClick={closeMenu}
                          tabIndex={menuOpen && productsOpen ? 0 : -1}
                          className="group/sub relative flex items-center gap-2.5 rounded-sm py-2 text-xs font-medium text-brand-warm-cream transition hover:translate-x-[-4px] sm:text-sm"
                        >
                          <span
                            aria-hidden="true"
                            className="h-px w-3 shrink-0 bg-white/30 transition-colors group-hover/sub:bg-brand-warm-cream"
                          />
                          <span>تمام محصولات</span>
                        </Link>

                        {categories.map((category) => (
                          <Link
                            key={category.slug}
                            href={`/products?category=${category.slug}`}
                            prefetch
                            onClick={closeMenu}
                            tabIndex={menuOpen && productsOpen ? 0 : -1}
                            className="group/sub relative flex items-center gap-2.5 rounded-sm py-2 text-xs text-white/80 transition hover:translate-x-[-4px] hover:text-brand-warm-cream sm:text-sm"
                          >
                            <span
                              aria-hidden="true"
                              className="h-px w-3 shrink-0 bg-white/25 transition-colors group-hover/sub:bg-brand-warm-cream"
                            />
                            <span>{category.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch
                      onClick={closeMenu}
                      tabIndex={menuOpen ? 0 : -1}
                      className="group flex items-center justify-between border-b border-white/10 py-5 text-sm font-medium transition-colors duration-300 hover:text-brand-warm-cream sm:text-base"
                    >
                      <span className="flex items-center gap-4">
                        <Icon
                          size={19}
                          strokeWidth={1.6}
                          className="text-white/65 transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-brand-warm-cream"
                        />
                        <span>{item.title}</span>
                      </span>
                      <ChevronLeft
                        size={17}
                        className="text-white/35 transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-brand-warm-cream"
                      />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto border-t border-white/15 pt-6">
                <Link
                  href="/contact"
                  prefetch
                  onClick={closeMenu}
                  tabIndex={menuOpen ? 0 : -1}
                  className="group flex items-center gap-3 text-sm text-white/80 transition-colors hover:text-brand-warm-cream"
                >
                  <Headset size={18} strokeWidth={1.6} />
                  <span>ارتباط با پشتیبانی</span>
                </Link>
              </div>
            </aside>
          </>,
          document.body,
        )}
    </header>
  );
}
