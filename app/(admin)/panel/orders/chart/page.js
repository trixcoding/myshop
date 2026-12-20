import Link from "next/link";

import { getSalesChart } from "@/(admin)/lib/queries";
import SalesChart from "@/(admin)/panel/orders/chart/SalesChart";
import SalesSummary from "@/(admin)/panel/orders/chart/SalesSummary";
import ChartFilters from "@/(admin)/panel/orders/chart/ChartFilters";

export const metadata = {
  title: "آمار فروش | M BRAND",
};

export default async function OrdersChartPage({ searchParams }) {
  const params = await searchParams;

  const filters = {
    date: params.date || new Date().toISOString().slice(0, 10),
    period: params.period || "month",
    search: params.search || "",
  };

  const chartData = await getSalesChart(filters);

  const summary = chartData.reduce(
    (acc, item) => ({
      sales: acc.sales + item.sales,
      orders: acc.orders + item.ordersCount,
      items: acc.items + item.itemsSold,
    }),
    { sales: 0, orders: 0, items: 0 },
  );

  return (
    <main dir="rtl" className="mx-auto max-w-7xl space-y-6 p-4 pb-24 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-brand-green">
            گزارش و آمار فروش
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            تحلیل عملکرد فروش M BRAND
          </p>
        </div>

        <Link
          href="/panel/orders"
          className="rounded-xl bg-brand-green px-5 py-3 text-sm font-bold text-white"
        >
          بازگشت به سفارشات
        </Link>
      </header>

      <ChartFilters filters={filters} />

      <SalesSummary summary={summary} />

      <SalesChart data={chartData} period={filters.period} />
    </main>
  );
}
