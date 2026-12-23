"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PackagePlus,
  ShoppingBag,
  Users,
  Tags,
  Store,
  MessageSquare,
  Film,
  Settings,
  ChevronLeft,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const menuItems = [
  {
    title: "داشبورد",
    href: "/panel",
    icon: LayoutDashboard,
  },
  {
    title: "محصولات",
    icon: Package,
    children: [
      {
        title: "همه محصولات",
        href: "/panel/products",
        icon: Package,
      },
      {
        title: "افزودن محصول",
        href: "/panel/products/add",
        icon: PackagePlus,
      },
    ],
  },
  {
    title: "هیرو",
    href: "/panel/hero",
    icon: Film,
  },
  {
    title: "سفارشات",
    href: "/panel/orders",
    icon: ShoppingBag,
  },
  {
    title: "کاربران",
    href: "/panel/users",
    icon: Users,
  },
  {
    title: "دسته‌بندی‌ها",
    href: "/panel/categories",
    icon: Tags,
  },
  {
    title: "برندها",
    href: "/panel/brands",
    icon: Store,
  },
  {
    title: "نظرات",
    href: "/panel/reviews",
    icon: MessageSquare,
  },
  {
    title: "تنظیمات",
    href: "/panel/settings",
    icon: Settings,
  },
];

export default function AdminHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(
    pathname.startsWith("/panel/products"),
  );

  function isActive(href) {
    if (href === "/panel") return pathname === href;

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <header dir="rtl" className="relative z-50">
      {/* Top Header */}
      <div className="bg-brand-green text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-xl p-2 transition hover:bg-white/10 lg:hidden"
              aria-label="باز کردن منو"
            >
              {mobileOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            <Link href="/panel" className="flex flex-col">
              <span className="text-xl font-black tracking-[0.2em]">
                M BRAND
              </span>
              <span className="text-[10px] tracking-widest text-white/60">
                ADMINISTRATION PANEL
              </span>
            </Link>
          </div>

          <div className="hidden text-sm text-white/70 sm:block">
            پنل مدیریت فروشگاه
          </div>

          <Link
            href="/"
            target="_blank"
            className="rounded-xl border border-white/20 px-4 py-2 text-xs transition hover:bg-white/10"
          >
            مشاهده فروشگاه
          </Link>
        </div>
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden border-b border-gray-200 bg-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-1 px-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = item.href
              ? isActive(item.href)
              : item.children?.some((child) => isActive(child.href));

            if (item.children) {
              return (
                <div key={item.title} className="group relative">
                  <button
                    className={`flex items-center gap-2 border-b-2 px-4 py-5 text-sm transition ${
                      active
                        ? "border-brand-green font-bold text-brand-green"
                        : "border-transparent text-gray-600 hover:text-brand-green"
                    }`}
                  >
                    <Icon size={17} />
                    {item.title}
                    <ChevronLeft size={14} className="-rotate-90" />
                  </button>

                  <div className="invisible absolute right-0 top-full min-w-48 translate-y-2 rounded-b-xl border border-gray-100 bg-white p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const childActive = isActive(child.href);

                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                            childActive
                              ? "bg-brand-warm-cream font-bold text-brand-green"
                              : "text-gray-600 hover:bg-gray-50 hover:text-brand-green"
                          }`}
                        >
                          <ChildIcon size={17} />
                          {child.title}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 border-b-2 px-4 py-5 text-sm transition ${
                  active
                    ? "border-brand-green font-bold text-brand-green"
                    : "border-transparent text-gray-600 hover:text-brand-green"
                }`}
              >
                <Icon size={17} />
                {item.title}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="absolute inset-x-0 top-full border-b border-gray-200 bg-white p-3 shadow-xl lg:hidden">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = item.href
                ? isActive(item.href)
                : item.children?.some((child) => isActive(child.href));

              if (item.children) {
                return (
                  <div key={item.title}>
                    <button
                      onClick={() => setProductsOpen(!productsOpen)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm ${
                        active
                          ? "bg-brand-warm-cream font-bold text-brand-green"
                          : "text-gray-700"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={18} />
                        {item.title}
                      </span>
                      <ChevronLeft
                        size={17}
                        className={`transition-transform ${
                          productsOpen ? "-rotate-90" : "rotate-180"
                        }`}
                      />
                    </button>

                    {productsOpen && (
                      <div className="mr-7 mt-1 space-y-1 border-r border-gray-200 pr-3">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;

                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={closeMobile}
                              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${
                                isActive(child.href)
                                  ? "font-bold text-brand-green"
                                  : "text-gray-500"
                              }`}
                            >
                              <ChildIcon size={16} />
                              {child.title}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobile}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    active
                      ? "bg-brand-warm-cream font-bold text-brand-green"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon size={18} />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
