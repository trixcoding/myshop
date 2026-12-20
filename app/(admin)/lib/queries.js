import "server-only";

import { sql } from "@/neon";
import { getDateRange } from "@/(admin)/lib/date";

const PAGE_SIZE = 15;

function normalizeSearch(value) {
  if (!value) return null;

  return String(value).trim().slice(0, 100) || null;
}

function normalizePeriod(value) {
  return ["day", "month", "year"].includes(value) ? value : "day";
}

function normalizeDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
    return new Date().toISOString().slice(0, 10);
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return new Date().toISOString().slice(0, 10);
  }

  return value;
}

function getFilters(params) {
  const search = normalizeSearch(params.search);
  const date = normalizeDate(params.date);
  const period = normalizePeriod(params.period);
  const range = getDateRange(date, period);

  return {
    search,
    date,
    period,
    start: range.start,
    end: range.end,
  };
}

// --------------------------------------------------
// Orders list
// --------------------------------------------------

export async function getOrders({ search, date, period, page = 1 }) {
  const filters = getFilters({ search, date, period });

  const safePage = Math.max(1, Number(page) || 1);
  const offset = (safePage - 1) * PAGE_SIZE;

  const result = await sql`
    SELECT
      o.id,
      o.order_number,
      o.user_id,
      o.status,
      o.subtotal,
      o.shipping_cost,
      o.discount,
      o.total,
      o.created_at,
      u.name AS customer_name,
      u.number AS customer_number,

      EXISTS (
        SELECT 1
        FROM payments p
        WHERE p.order_id = o.id
          AND p.status = 'success'
      ) AS is_paid

    FROM orders o

    JOIN users u
      ON u.id = o.user_id

    WHERE
      (
        ${filters.search}::text IS NULL
        OR u.number ILIKE '%' || ${filters.search} || '%'
        OR o.user_id::text = ${filters.search}
        OR o.order_number ILIKE '%' || ${filters.search} || '%'
      )

      AND o.created_at >= ${filters.start}::timestamptz
      AND o.created_at < ${filters.end}::timestamptz

    ORDER BY o.created_at DESC

    LIMIT ${PAGE_SIZE}
    OFFSET ${offset}
  `;

  const countResult = await sql`
    SELECT COUNT(*)::int AS total

    FROM orders o
    JOIN users u ON u.id = o.user_id

    WHERE
      (
        ${filters.search}::text IS NULL
        OR u.number ILIKE '%' || ${filters.search} || '%'
        OR o.user_id::text = ${filters.search}
        OR o.order_number ILIKE '%' || ${filters.search} || '%'
      )

      AND o.created_at >= ${filters.start}::timestamptz
      AND o.created_at < ${filters.end}::timestamptz
  `;

  return {
    orders: result,
    total: Number(countResult[0]?.total || 0),
    page: safePage,
    pageSize: PAGE_SIZE,
    totalPages: Math.ceil(Number(countResult[0]?.total || 0) / PAGE_SIZE),
    filters,
  };
}

// --------------------------------------------------
// Summary
// --------------------------------------------------

export async function getOrdersSummary({ search, date, period }) {
  const filters = getFilters({ search, date, period });

  const result = await sql`
    WITH paid_orders AS (
      SELECT
        o.id,
        o.total

      FROM orders o

      JOIN users u ON u.id = o.user_id

      WHERE
        (
          ${filters.search}::text IS NULL
          OR u.number ILIKE '%' || ${filters.search} || '%'
          OR o.user_id::text = ${filters.search}
          OR o.order_number ILIKE '%' || ${filters.search} || '%'
        )

        AND EXISTS (
          SELECT 1
          FROM payments p
          WHERE p.order_id = o.id
            AND p.status = 'success'
            AND COALESCE(
              p.paid_at,
              p.updated_at,
              p.created_at
            ) >= ${filters.start}::timestamptz
            AND COALESCE(
              p.paid_at,
              p.updated_at,
              p.created_at
            ) < ${filters.end}::timestamptz
        )
    )

    SELECT
      (
        SELECT COUNT(*)::int
        FROM paid_orders
      ) AS orders_count,

      (
        SELECT COALESCE(SUM(total), 0)::bigint
        FROM paid_orders
      ) AS total_sales,

      (
        SELECT COALESCE(SUM(oi.quantity), 0)::int
        FROM order_items oi
        JOIN paid_orders po ON po.id = oi.order_id
      ) AS items_sold
  `;

  return {
    ordersCount: Number(result[0]?.orders_count || 0),
    totalSales: Number(result[0]?.total_sales || 0),
    itemsSold: Number(result[0]?.items_sold || 0),
  };
}

// --------------------------------------------------
// Order details
// --------------------------------------------------

export async function getOrderById(id) {
  const orderId = Number(id);

  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    return null;
  }

  const orders = await sql`
    SELECT
      o.*,
      u.name AS customer_name,
      u.number AS customer_number

    FROM orders o

    JOIN users u ON u.id = o.user_id

    WHERE o.id = ${orderId}
    LIMIT 1
  `;

  if (!orders.length) return null;

  const [items, payments] = await Promise.all([
    sql`
      SELECT *
      FROM order_items
      WHERE order_id = ${orderId}
      ORDER BY id ASC
    `,

    sql`
      SELECT *
      FROM payments
      WHERE order_id = ${orderId}
      ORDER BY created_at DESC
    `,
  ]);

  return {
    order: orders[0],
    items,
    payments,
  };
}

export async function getSalesChart({ date, period = "month", search }) {
  const filters = getFilters({ date, period, search });

  const unit = period === "day" ? "hour" : period === "year" ? "month" : "day";

  const result = await sql`
    WITH successful_payments AS (
      SELECT DISTINCT ON (p.order_id)
        p.order_id,
        COALESCE(
          p.paid_at,
          p.updated_at,
          p.created_at
        ) AS payment_date

      FROM payments p

      WHERE p.status = 'success'

      ORDER BY
        p.order_id,
        COALESCE(
          p.paid_at,
          p.updated_at,
          p.created_at
        ) ASC
    ),

    paid_orders AS (
      SELECT
        o.id,
        o.total,
        sp.payment_date

      FROM orders o

      JOIN users u ON u.id = o.user_id

      JOIN successful_payments sp
        ON sp.order_id = o.id

      WHERE
        sp.payment_date >= ${filters.start}::timestamptz

        AND sp.payment_date < ${filters.end}::timestamptz

        AND (
          ${filters.search}::text IS NULL
          OR u.number ILIKE '%' || ${filters.search} || '%'
          OR o.user_id::text = ${filters.search}
          OR o.order_number ILIKE '%' || ${filters.search} || '%'
        )
    )

    SELECT
      date_trunc(
        ${unit},
        payment_date AT TIME ZONE 'Asia/Tehran'
      ) AS date,

      COUNT(*)::int AS orders_count,

      COALESCE(SUM(total), 0)::bigint AS sales,

      COALESCE(
        SUM(
          (
            SELECT COALESCE(SUM(oi.quantity), 0)
            FROM order_items oi
            WHERE oi.order_id = paid_orders.id
          )
        ),
        0
      )::int AS items_sold

    FROM paid_orders

    GROUP BY 1

    ORDER BY 1 ASC
  `;

  return result.map((row) => ({
    date: new Date(
      `${new Date(row.date).toISOString().slice(0, 10)}T12:00:00`,
    ).toISOString(),
    sales: Number(row.sales),
    ordersCount: Number(row.orders_count),
    itemsSold: Number(row.items_sold),
  }));
}
export async function getOrderStatuses() {
  return await sql`
    SELECT DISTINCT status AS code
    FROM orders
    WHERE status IS NOT NULL
    ORDER BY status
  `;
}
