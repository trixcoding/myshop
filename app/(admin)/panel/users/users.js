import "server-only";

import { sql } from "@/neon";

const PAGE_SIZE = 20;

const allowedSorts = ["newest", "oldest", "lastLogin"];

function normalizePage(value) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function getUsers(searchParams = {}) {
  const page = normalizePage(searchParams.page);
  const search =
    typeof searchParams.search === "string"
      ? searchParams.search.trim().slice(0, 100)
      : "";

  const sex = ["male", "female"].includes(searchParams.sex)
    ? searchParams.sex
    : "";

  const sort = allowedSorts.includes(searchParams.sort)
    ? searchParams.sort
    : "newest";

  const offset = (page - 1) * PAGE_SIZE;

  const filter = `
    WHERE (
      $1 = ''
      OR COALESCE(u.name, '') ILIKE '%' || $1 || '%'
      OR u.number ILIKE '%' || $1 || '%'
    )
    AND ($2 = '' OR u.sex = $2)
  `;

  const countResult = await sql.query(
    `
      SELECT COUNT(*)::int AS total
      FROM users u
      ${filter}
    `,
    [search, sex],
  );

  const total = countResult[0]?.total ?? 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  // اگر صفحه درخواستی معتبر نبود، آخرین صفحه را نمایش بده.
  const currentPage = Math.max(1, Math.min(page, Math.max(totalPages, 1)));

  const currentOffset = (currentPage - 1) * PAGE_SIZE;

  const orderBy = {
    newest: "u.created_at DESC",
    oldest: "u.created_at ASC",
    lastLogin: "u.login_at DESC NULLS LAST",
  }[sort];

  const users = await sql.query(
    `
      SELECT
        u.id,
        u.name,
        u.number,
        u.sex,
        u.birth::text AS birth,
        u.created_at,
        u.login_at,

        COUNT(DISTINCT a.id)::int AS address_count,

        COUNT(DISTINCT s.id) FILTER (
          WHERE s.expires_at > NOW()
        )::int AS active_sessions

      FROM users u

      LEFT JOIN addresses a
        ON a.user_id = u.id

      LEFT JOIN sessions s
        ON s.user_id = u.id

      ${filter}

      GROUP BY u.id

      ORDER BY ${orderBy}

      LIMIT $3
      OFFSET $4
    `,
    [search, sex, PAGE_SIZE, currentOffset],
  );

  return {
    users,
    filters: { search, sex, sort },
    pagination: {
      page: currentPage,
      pageSize: PAGE_SIZE,
      total,
      totalPages,
    },
  };
}

export async function getUsersStats() {
  const result = await sql`
    SELECT
      COUNT(*)::int AS total_users,

      COUNT(*) FILTER (
        WHERE created_at >= NOW() - INTERVAL '30 days'
      )::int AS new_users,

      COUNT(*) FILTER (
        WHERE login_at >= NOW() - INTERVAL '30 days'
      )::int AS recently_logged_in

    FROM users
  `;

  const activeResult = await sql`
    SELECT COUNT(DISTINCT user_id)::int AS active_users
    FROM sessions
    WHERE expires_at > NOW()
  `;

  return {
    ...result[0],
    active_users: activeResult[0]?.active_users ?? 0,
  };
}

export async function getUserDetails(userId) {
  const id = Number(userId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  const result = await sql`
    SELECT
      u.id,
      u.name,
      u.number,
      u.sex,
      u.birth::text AS birth,
      u.created_at,
      u.login_at,

      COUNT(DISTINCT s.id) FILTER (
        WHERE s.expires_at > NOW()
      )::int AS active_sessions,

      COUNT(DISTINCT s.id)::int AS total_sessions

    FROM users u

    LEFT JOIN sessions s
      ON s.user_id = u.id

    WHERE u.id = ${id}

    GROUP BY u.id

    LIMIT 1
  `;

  if (!result[0]) return null;

  const user = result[0];

  const addresses = await sql`
    SELECT
      id,
      province,
      city,
      address,
      plaque,
      postal_code,
      created_at
    FROM addresses
    WHERE user_id = ${id}
    ORDER BY created_at DESC NULLS LAST, id DESC
  `;

  const sessions = await sql`
    SELECT
      id,
      created_at,
      expires_at,
      expires_at > NOW() AS is_active
    FROM sessions
    WHERE user_id = ${id}
    ORDER BY created_at DESC
    LIMIT 10
  `;

  return {
    ...user,
    addresses,
    sessions,
  };
}
