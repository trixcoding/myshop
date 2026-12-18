import Link from "next/link";

function createPageUrl(filters, page) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.set(key, String(value));
    }
  });

  params.set("page", String(page));

  return `/panel/products?${params.toString()}`;
}

export default function Pagination({ pagination, filters }) {
  const { total, page, limit, totalPages, hasNextPage, hasPreviousPage } =
    pagination;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);

  if (total === 0) return null;

  const pages = [];

  const startPage = Math.max(1, page - 2);
  const endPage = Math.min(totalPages, page + 2);

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div
      dir="rtl"
      className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="text-xs text-gray-500">
        نمایش{" "}
        <span className="font-bold text-gray-800">
          {start.toLocaleString("fa-IR")}
        </span>{" "}
        تا{" "}
        <span className="font-bold text-gray-800">
          {end.toLocaleString("fa-IR")}
        </span>{" "}
        از{" "}
        <span className="font-bold text-gray-800">
          {total.toLocaleString("fa-IR")}
        </span>{" "}
        محصول
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasPreviousPage ? (
          <Link
            href={createPageUrl(filters, page - 1)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"
          >
            قبلی
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-gray-100 px-3 py-2 text-xs text-gray-300">
            قبلی
          </span>
        )}

        {startPage > 1 && (
          <>
            <Link
              href={createPageUrl(filters, 1)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600"
            >
              ۱
            </Link>

            {startPage > 2 && <span className="px-1 text-gray-400">...</span>}
          </>
        )}

        {pages.map((number) => (
          <Link
            key={number}
            href={createPageUrl(filters, number)}
            aria-current={number === page ? "page" : undefined}
            className={`min-w-9 rounded-lg border px-3 py-2 text-center text-xs font-semibold ${
              number === page
                ? "border-[#1E413C] bg-[#1E413C] text-white"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {number.toLocaleString("fa-IR")}
          </Link>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && (
              <span className="px-1 text-gray-400">...</span>
            )}

            <Link
              href={createPageUrl(filters, totalPages)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600"
            >
              {totalPages.toLocaleString("fa-IR")}
            </Link>
          </>
        )}

        {hasNextPage ? (
          <Link
            href={createPageUrl(filters, page + 1)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-600 hover:bg-gray-50"
          >
            بعدی
          </Link>
        ) : (
          <span className="cursor-not-allowed rounded-lg border border-gray-100 px-3 py-2 text-xs text-gray-300">
            بعدی
          </span>
        )}
      </div>
    </div>
  );
}
