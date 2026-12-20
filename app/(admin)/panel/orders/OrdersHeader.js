import Link from "next/link";
import { ShoppingBag, ChartNoAxesCombined } from "lucide-react";

export default function OrdersHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-green text-white">
          <ShoppingBag size={23} />
        </div>

        <div>
          <h1 className="text-xl font-black text-brand-green sm:text-2xl">
            مدیریت سفارشات
          </h1>

          <p className="mt-1 text-xs text-gray-500">
            مدیریت، پیگیری و بررسی فروش فروشگاه
          </p>
        </div>
      </div>

      <Link
        href="/panel/orders/chart"
        className="flex items-center gap-2 rounded-xl bg-brand-warm-cream px-4 py-3 text-sm font-bold text-brand-green transition hover:opacity-80"
      >
        <ChartNoAxesCombined size={18} />
        گزارش فروش
      </Link>
    </header>
  );
}
