"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Home,
  LayoutDashboard,
  ShoppingCart,
  Package,
  Headset,
} from "lucide-react";

const navItems = [
  {
    title: "خانه",
    href: "/",
    icon: Home,
  },
  {
    title: "داشبورد",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "سبد خرید",
    href: "/cart",
    icon: ShoppingCart,
  },
  {
    title: "محصولات",
    href: "/products",
    icon: Package,
  },
  {
    title: "ارتباط با ما",
    href: "/contact",
    icon: Headset,
  },
];

export default function DashboardHeader() {
  const pathname = usePathname();

  return (
    <header
      className="
        fixed z-50
        bottom-0 left-0 right-0
        md:top-0 md:bottom-auto

        bg-white
        border-t md:border-t-0 md:border-b
        border-gray-200
        shadow-sm
      "
    >
      <nav className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 py-2 md:py-3">
        <ul
          className="
          flex items-center justify-around
          md:justify-start md:gap-3
        "
        >
          {navItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    flex flex-col md:flex-row
                    items-center justify-center
                    gap-1 md:gap-2

                    px-2.5 sm:px-3 md:px-4
                    py-2

                    rounded-xl
                    text-[11px] sm:text-xs md:text-sm
                    font-medium
                    whitespace-nowrap

                    transition-colors duration-200

                    ${
                      isActive
                        ? "bg-brand-green text-white"
                        : "text-gray-500 hover:bg-brand-green hover:text-white"
                    }
                  `}
                >
                  <Icon size={21} strokeWidth={1.8} className="shrink-0" />

                  <span>{item.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
