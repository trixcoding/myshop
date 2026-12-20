import Link from "next/link";

import { getOrders, getOrdersSummary } from "@/(admin)/lib/queries";

import OrdersHeader from "@/(admin)/panel/orders/OrdersHeader";
import OrdersFilters from "@/(admin)/panel/orders/OrdersFilters";
import OrdersSummary from "@/(admin)/panel/orders/OrdersSummary";
import OrdersTable from "@/(admin)/panel/orders/OrdersTable";
import OrdersPagination from "@/(admin)/panel/orders/OrdersPagination";

export const metadata = {
  title: "مدیریت سفارشات | M BRAND",
};

export default async function OrdersPage({ searchParams }) {
  const params = await searchParams;

  const filters = {
    search: params.search || "",
    date: params.date || new Date().toISOString().slice(0, 10),
    period: params.period || "day",
    page: Number(params.page || 1),
  };

  const [data, summary] = await Promise.all([
    getOrders(filters),
    getOrdersSummary(filters),
  ]);

  return (
    <main dir="rtl" className="mx-auto max-w-7xl space-y-6 p-4 pb-24 sm:p-6">
      <OrdersHeader />

      <OrdersFilters filters={filters} />

      <OrdersSummary summary={summary} />

      <section className="overflow-hidden rounded-2xl border border-brand-green/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
          <div>
            <h2 className="font-bold text-brand-green">لیست سفارشات</h2>

            <p className="mt-1 text-xs text-gray-500">
              {data.total.toLocaleString("fa-IR")} سفارش
            </p>
          </div>

          <Link
            href="/panel/orders/chart"
            className="flex items-center gap-2 rounded-xl bg-brand-burgundy px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
          >
            مشاهده آمار فروش
          </Link>
        </div>

        <OrdersTable orders={data.orders} />

        <OrdersPagination
          page={data.page}
          totalPages={data.totalPages}
          filters={filters}
        />
      </section>
    </main>
  );
}
