import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { sql } from "@/neon";
import {
  Package,
  Tags,
  Layers,
  AlertTriangle,
  Plus,
  FolderPlus,
  ArrowUpLeft,
  ChevronLeft,
  Box,
  TrendingUp,
  ShoppingBag,
  MapPin,
  User,
} from "lucide-react";

export const dynamic = "force-dynamic";

// ==========================================
// Main Page (Streams each section independently)
// ==========================================

export default function AdminDashboard() {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#F3F5F4] px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header (renders immediately) */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
              <span>پنل مدیریت</span>
              <ChevronLeft size={13} />
              <span className="text-brand-green">نمای کلی</span>
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#1A1A1A] sm:text-3xl">
                داشبورد مدیریت
              </h1>
              <p className="mt-1.5 text-sm text-gray-500">
                خلاصه وضعیت محصولات، دسته‌بندی‌ها، سفارش‌ها و موجودی انبار
                فروشگاه
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/panel/categories/add"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:border-brand-green hover:text-brand-green sm:flex-none"
            >
              <FolderPlus size={18} />
              افزودن دسته‌بندی
            </Link>

            <Link
              href="/panel/products/add"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-green px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#152E2B] active:scale-[0.98] sm:flex-none"
            >
              <Plus size={18} />
              افزودن محصول
            </Link>
          </div>
        </header>

        {/* 1. KPI Stats Section */}
        <Suspense fallback={<StatsSkeleton />}>
          <StatsSection />
        </Suspense>

        {/* 2. Today's Orders Section */}
        <Suspense fallback={<TodayOrdersSkeleton />}>
          <TodayOrdersSection />
        </Suspense>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 3. Recent Products Section */}
          <Suspense fallback={<RecentProductsSkeleton />}>
            <RecentProductsSection />
          </Suspense>

          {/* Right Side Stack */}
          <div className="space-y-6">
            {/* 4. Low Stock Section */}
            <Suspense
              fallback={<SideCardSkeleton title="هشدار کمبود موجودی" />}
            >
              <LowStockSection />
            </Suspense>

            {/* 5. Top Categories Section */}
            <Suspense fallback={<SideCardSkeleton title="دسته‌بندی‌ها" />}>
              <CategoriesSummarySection />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// 1. Async Server Component: Stats
// ==========================================

async function StatsSection() {
  const statsResult = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM products) AS total_products,
      (SELECT COUNT(*)::int FROM categories) AS total_categories,
      (SELECT COUNT(*)::int FROM product_variants) AS total_variants,
      (SELECT COALESCE(SUM(stock), 0)::int FROM product_variants) AS total_stock
  `;

  const stats = statsResult[0] || {
    total_products: 0,
    total_categories: 0,
    total_variants: 0,
    total_stock: 0,
  };

  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatCard
        icon={<Package size={21} />}
        label="کل محصولات"
        value={stats.total_products}
        unit="محصول"
        tone="green"
      />
      <StatCard
        icon={<Tags size={21} />}
        label="دسته‌بندی‌ها"
        value={stats.total_categories}
        unit="دسته"
        tone="cream"
      />
      <StatCard
        icon={<Layers size={21} />}
        label="تعداد تنوع (سایز/SKU)"
        value={stats.total_variants}
        unit="مورد"
        tone="green"
      />
      <StatCard
        icon={<Box size={21} />}
        label="مجموع موجودی انبار"
        value={stats.total_stock}
        unit="عدد"
        tone="burgundy"
      />
    </section>
  );
}

// ==========================================
// 2. Async Server Component: Today's Orders
// ==========================================

const ORDER_STATUS_STYLES = {
  pending: {
    label: "در انتظار پرداخت",
    className: "bg-amber-50 text-amber-700",
  },
  paid: {
    label: "پرداخت‌شده",
    className: "bg-[#E8EFED] text-brand-green",
  },
  processing: {
    label: "در حال پردازش",
    className: "bg-indigo-50 text-indigo-700",
  },
  shipped: {
    label: "ارسال‌شده",
    className: "bg-blue-50 text-blue-700",
  },
  delivered: {
    label: "تحویل‌داده‌شده",
    className: "bg-emerald-50 text-emerald-700",
  },
  cancelled: {
    label: "لغوشده",
    className: "bg-brand-burgundy/10 text-brand-burgundy",
  },
  refunded: {
    label: "مستردشده",
    className: "bg-gray-100 text-gray-600",
  },
};

function formatShippingAddress(addr) {
  if (!addr) return null;
  if (typeof addr === "string") return addr;

  const parts = [
    addr.province,
    addr.city,
    addr.address || addr.full_address || addr.street,
  ].filter(Boolean);

  const text = parts.join("، ");
  const postalCode = addr.postal_code || addr.postalCode;

  return {
    text: text || JSON.stringify(addr),
    postalCode,
    receiver: addr.full_name || addr.receiver_name || addr.name,
  };
}

async function TodayOrdersSection() {
  const orders = await sql`
    SELECT
      o.id,
      o.order_number,
      o.status,
      o.subtotal,
      o.shipping_cost,
      o.discount,
      o.total,
      o.shipping_address,
      o.tracking_code,
      o.created_at,
      u.name AS customer_name,
      u.number AS customer_number,
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'product_name', oi.product_name,
              'product_slug', oi.product_slug,
              'sku', oi.sku,
              'color', oi.color,
              'size', oi.size,
              'quantity', oi.quantity,
              'unit_price', oi.unit_price,
              'total_price', oi.total_price
            )
            ORDER BY oi.id ASC
          )
          FROM order_items oi
          WHERE oi.order_id = o.id
        ),
        '[]'::json
      ) AS items
    FROM orders o
    JOIN users u ON u.id = o.user_id
    WHERE (o.created_at AT TIME ZONE 'Asia/Tehran')::date = (now() AT TIME ZONE 'Asia/Tehran')::date
    ORDER BY o.created_at DESC
    LIMIT 10
  `;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-brand-warm-cream p-2.5 text-brand-green">
            <ShoppingBag size={19} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1A1A1A] sm:text-base">
              سفارش‌های امروز
            </h2>
            <p className="mt-0.5 text-xs text-gray-400">
              جزئیات خریداران، محصولات، مبالغ و آدرس ارسال
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-brand-green/10 px-2.5 py-1 text-xs font-bold text-brand-green">
            {orders.length.toLocaleString("fa-IR")} سفارش
          </span>
          <Link
            href="/panel/orders"
            className="hidden items-center gap-1 text-xs font-bold text-brand-green hover:underline sm:inline-flex"
          >
            همه سفارش‌ها
            <ArrowUpLeft size={14} />
          </Link>
        </div>
      </div>

      {orders.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {orders.map((order) => {
            const statusInfo = ORDER_STATUS_STYLES[order.status] || {
              label: order.status || "نامشخص",
              className: "bg-gray-100 text-gray-600",
            };

            const items = Array.isArray(order.items) ? order.items : [];
            const addressInfo = formatShippingAddress(order.shipping_address);

            return (
              <div
                key={order.id}
                className="flex flex-col gap-4 px-5 py-4 transition hover:bg-[#FAFBFA] lg:flex-row lg:items-start lg:justify-between"
              >
                {/* Customer & Order Info */}
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      dir="ltr"
                      className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-bold text-gray-600"
                    >
                      #{order.order_number}
                    </span>

                    <span className="inline-flex items-center gap-1 text-sm font-bold text-[#1A1A1A]">
                      <User size={14} className="text-brand-green" />
                      {order.customer_name || "کاربر بدون نام"}
                    </span>

                    {order.customer_number && (
                      <span dir="ltr" className="text-xs text-gray-400">
                        {order.customer_number}
                      </span>
                    )}

                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Items list */}
                  {items.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {items.map((item, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg border border-gray-100 bg-gray-50 px-2.5 py-1 text-xs text-gray-700"
                        >
                          {item.product_name}
                          {(item.size || item.color) && (
                            <span className="text-gray-400">
                              {" "}
                              (
                              {[item.size, item.color]
                                .filter(Boolean)
                                .join(" / ")}
                              )
                            </span>
                          )}
                          <span className="mr-1 font-bold text-brand-green">
                            ×{Number(item.quantity).toLocaleString("fa-IR")}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Address */}
                  {addressInfo && (
                    <p className="flex items-start gap-1.5 text-xs leading-5 text-gray-500">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />
                      <span>
                        {typeof addressInfo === "string" ? (
                          addressInfo
                        ) : (
                          <>
                            {addressInfo.receiver && (
                              <span className="font-semibold text-gray-700">
                                {addressInfo.receiver}:{" "}
                              </span>
                            )}
                            {addressInfo.text}
                            {addressInfo.postalCode && (
                              <span className="mr-2 text-gray-400">
                                (کدپستی: {addressInfo.postalCode})
                              </span>
                            )}
                          </>
                        )}
                      </span>
                    </p>
                  )}
                </div>

                {/* Financial summary & Tracking */}
                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-gray-100 pt-3 lg:flex-col lg:items-end lg:justify-start lg:gap-1.5 lg:border-t-0 lg:pt-0">
                  <div className="text-left text-base font-black tabular-nums text-brand-green">
                    {Number(order.total).toLocaleString("fa-IR")}
                    <span className="mr-1 text-[10px] font-medium text-gray-400">
                      تومان
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-400">
                    {Number(order.discount) > 0 && (
                      <span className="rounded bg-brand-burgundy/10 px-1.5 py-0.5 text-brand-burgundy">
                        تخفیف: {Number(order.discount).toLocaleString("fa-IR")}
                      </span>
                    )}
                    {Number(order.shipping_cost) > 0 && (
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-500">
                        ارسال:{" "}
                        {Number(order.shipping_cost).toLocaleString("fa-IR")}
                      </span>
                    )}
                  </div>

                  {order.tracking_code && (
                    <span
                      dir="ltr"
                      className="rounded-lg bg-[#E8EFED] px-2.5 py-1 font-mono text-[10px] font-bold text-brand-green"
                    >
                      {order.tracking_code}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-5 py-10 text-center text-sm text-gray-400">
          امروز هنوز سفارشی ثبت نشده است.
        </div>
      )}
    </section>
  );
}

// ==========================================
// 3. Async Server Component: Recent Products
// ==========================================

async function RecentProductsSection() {
  const recentProducts = await sql`
    SELECT
      p.id,
      p.name,
      p.price,
      p.gender,
      c.name AS category_name,
      (
        SELECT url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.is_primary DESC, pi.position ASC
        LIMIT 1
      ) AS image_url,
      (
        SELECT COALESCE(SUM(stock), 0)::int
        FROM product_variants pv
        WHERE pv.product_id = p.id
      ) AS total_stock
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ORDER BY p.id DESC
    LIMIT 5
  `;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white lg:col-span-2">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-brand-green/10 p-2.5 text-brand-green">
            <TrendingUp size={19} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1A1A1A] sm:text-base">
              آخرین محصولات ثبت‌شده
            </h2>
            <p className="mt-0.5 text-xs text-gray-400">
              جدیدترین آیتم‌های اضافه‌شده به فروشگاه
            </p>
          </div>
        </div>

        <Link
          href="/panel/products"
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-green hover:underline"
        >
          مشاهده همه
          <ArrowUpLeft size={14} />
        </Link>
      </div>

      {recentProducts.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {recentProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-[#FAFBFA]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                  <Image
                    src={product.image_url || "/1.jpg"}
                    alt={product.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[#1A1A1A]">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-gray-400">
                    {product.category_name || "بدون دسته‌بندی"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-4 text-left">
                <div className="hidden sm:block">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      product.total_stock === 0
                        ? "bg-brand-burgundy/10 text-brand-burgundy"
                        : product.total_stock <= 5
                          ? "bg-amber-50 text-amber-700"
                          : "bg-[#E8EFED] text-brand-green"
                    }`}
                  >
                    {product.total_stock === 0
                      ? "ناموجود"
                      : `${product.total_stock.toLocaleString("fa-IR")} عدد`}
                  </span>
                </div>

                <div className="text-sm font-black tabular-nums text-brand-green">
                  {Number(product.price).toLocaleString("fa-IR")}
                  <span className="mr-1 text-[10px] font-medium text-gray-400">
                    تومان
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-5 py-12 text-center text-sm text-gray-400">
          هنوز محصولی ثبت نشده است.
        </div>
      )}
    </section>
  );
}

// ==========================================
// 4. Async Server Component: Low Stock
// ==========================================

async function LowStockSection() {
  const lowStockVariants = await sql`
    SELECT
      pv.id,
      pv.sku,
      pv.size,
      pv.color,
      pv.stock,
      p.name AS product_name
    FROM product_variants pv
    JOIN products p ON p.id = pv.product_id
    WHERE pv.stock <= 5
    ORDER BY pv.stock ASC, pv.id DESC
    LIMIT 5
  `;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-brand-burgundy/10 p-2 text-brand-burgundy">
            <AlertTriangle size={18} />
          </div>
          <h2 className="text-sm font-bold text-[#1A1A1A]">
            هشدار کمبود موجودی
          </h2>
        </div>
        <span className="rounded-md bg-brand-burgundy/10 px-2 py-0.5 text-[11px] font-bold text-brand-burgundy">
          {lowStockVariants.length}
        </span>
      </div>

      {lowStockVariants.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {lowStockVariants.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#1A1A1A]">
                  {item.product_name}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-400">
                  سایز {item.size} • {item.color}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  item.stock === 0
                    ? "bg-brand-burgundy text-white"
                    : "bg-brand-burgundy/10 text-brand-burgundy"
                }`}
              >
                {item.stock === 0
                  ? "ناموجود"
                  : `${item.stock.toLocaleString("fa-IR")} عدد`}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center text-xs text-gray-400">
          موجودی تمام سایزها در وضعیت مطلوب است.
        </div>
      )}
    </section>
  );
}

// ==========================================
// 5. Async Server Component: Categories
// ==========================================

async function CategoriesSummarySection() {
  const categoriesSummary = await sql`
    SELECT
      c.id,
      c.name,
      c.slug,
      c."imageUrl",
      COUNT(p.id)::int AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY product_count DESC, c.id DESC
    LIMIT 5
  `;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-brand-warm-cream p-2 text-brand-green">
            <Tags size={18} />
          </div>
          <h2 className="text-sm font-bold text-[#1A1A1A]">دسته‌بندی‌ها</h2>
        </div>

        <Link
          href="/panel/categories"
          className="text-xs font-bold text-brand-green hover:underline"
        >
          مدیریت
        </Link>
      </div>

      {categoriesSummary.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {categoriesSummary.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-3 px-5 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                {cat.imageUrl ? (
                  <div className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-gray-100">
                    <Image
                      src={cat.imageUrl}
                      alt={cat.name}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-warm-cream text-brand-green">
                    <Tags size={15} />
                  </div>
                )}

                <span className="truncate text-xs font-bold text-[#1A1A1A]">
                  {cat.name}
                </span>
              </div>

              <span className="shrink-0 rounded-md bg-gray-100 px-2 py-1 text-[11px] font-semibold text-gray-600">
                {cat.product_count.toLocaleString("fa-IR")} محصول
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-5 py-8 text-center text-xs text-gray-400">
          دسته‌بندی‌ای ثبت نشده است.
        </div>
      )}
    </section>
  );
}

// ==========================================
// UI Helpers & Skeletons
// ==========================================

function StatCard({ icon, label, value, unit, tone = "green" }) {
  const toneClasses = {
    green: "bg-[#E8EFED] text-brand-green",
    cream: "bg-brand-warm-cream text-brand-green",
    burgundy: "bg-brand-burgundy/10 text-brand-burgundy",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 transition hover:shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className={`rounded-xl p-2.5 ${toneClasses[tone]}`}>{icon}</div>
        <span className="text-left text-[11px] font-medium text-gray-400">
          {label}
        </span>
      </div>

      <div className="mt-4 flex items-end gap-1.5">
        <span className="text-2xl font-black tabular-nums text-[#1A1A1A] sm:text-3xl">
          {Number(value).toLocaleString("fa-IR")}
        </span>
        <span className="pb-1 text-xs text-gray-400">{unit}</span>
      </div>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="size-10 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-3 w-16 animate-pulse rounded bg-gray-100" />
          </div>
          <div className="mt-4 flex items-end gap-2">
            <div className="h-8 w-14 animate-pulse rounded-lg bg-gray-200" />
            <div className="h-3 w-10 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </section>
  );
}

function TodayOrdersSkeleton() {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="size-10 animate-pulse rounded-xl bg-gray-100" />
          <div className="space-y-2">
            <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
        <div className="h-6 w-16 animate-pulse rounded-lg bg-gray-100" />
      </div>

      <div className="divide-y divide-gray-100">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="space-y-2">
              <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
              <div className="h-6 w-64 animate-pulse rounded-lg bg-gray-100" />
              <div className="h-3 w-72 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="flex items-center gap-3 lg:flex-col lg:items-end">
              <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
              <div className="h-6 w-20 animate-pulse rounded-lg bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RecentProductsSkeleton() {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white lg:col-span-2">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="size-10 animate-pulse rounded-xl bg-gray-100" />
          <div className="space-y-2">
            <div className="h-4 w-36 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-44 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
        <div className="h-3 w-16 animate-pulse rounded bg-gray-100" />
      </div>

      <div className="divide-y divide-gray-100">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-5 py-3.5"
          >
            <div className="flex items-center gap-3.5">
              <div className="size-12 animate-pulse rounded-xl bg-gray-100" />
              <div className="space-y-2">
                <div className="h-4 w-36 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-20 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden h-6 w-14 animate-pulse rounded-lg bg-gray-100 sm:block" />
              <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SideCardSkeleton({ title }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="size-9 animate-pulse rounded-xl bg-gray-100" />
          <h2 className="text-sm font-bold text-[#1A1A1A]">{title}</h2>
        </div>
        <div className="h-5 w-10 animate-pulse rounded bg-gray-100" />
      </div>

      <div className="divide-y divide-gray-100">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center justify-between px-5 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-28 animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-20 animate-pulse rounded bg-gray-100" />
            </div>
            <div className="h-5 w-14 animate-pulse rounded-lg bg-gray-100" />
          </div>
        ))}
      </div>
    </section>
  );
}
