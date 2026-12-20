"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

function formatPrice(value) {
  return `${Number(value).toLocaleString("fa-IR")} تومان`;
}

function formatLabel(value, period) {
  const date = new Date(value);

  const options =
    period === "year"
      ? { month: "short" }
      : period === "day"
        ? { hour: "2-digit", minute: "2-digit" }
        : { day: "numeric", month: "short" };

  return new Intl.DateTimeFormat("fa-IR", {
    ...options,
    timeZone: "Asia/Tehran",
  }).format(date);
}

function SalesTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;

  return (
    <div
      dir="rtl"
      className="rounded-xl border border-brand-green/10 bg-white p-4 shadow-xl"
    >
      <p className="mb-3 text-xs font-bold text-gray-500">{label}</p>

      <p className="text-sm font-black text-brand-green">
        فروش: {formatPrice(item.sales)}
      </p>

      <p className="mt-2 text-xs text-gray-500">
        سفارش: {item.ordersCount.toLocaleString("fa-IR")}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        کالا: {item.itemsSold.toLocaleString("fa-IR")}
      </p>
    </div>
  );
}

export default function SalesChart({ data, period }) {
  const chartData = data.map((item) => ({
    ...item,
    label: formatLabel(item.date, period),
  }));

  return (
    <section className="rounded-2xl border border-brand-green/10 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="font-black text-brand-green">نمودار روند فروش</h2>

        <p className="mt-1 text-xs text-gray-500">
          مبلغ فروش بر اساس پرداخت‌های موفق
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-gray-400">
          اطلاعاتی برای نمایش نمودار وجود ندارد.
        </div>
      ) : (
        <div className="h-72 w-full sm:h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 8,
                left: 8,
                bottom: 10,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E9ECEA"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                minTickGap={20}
              />

              <YAxis
                orientation="right"
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => Number(value).toLocaleString("fa-IR")}
                width={65}
              />

              <Tooltip
                content={<SalesTooltip />}
                labelFormatter={(value) => value}
              />

              <Line
                type="monotone"
                dataKey="sales"
                stroke="#1E413C"
                strokeWidth={3}
                dot={{
                  r: 3,
                  fill: "#5B202A",
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 6,
                  fill: "#5B202A",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
