import Link from "next/link";

export default function OrdersPagination({ page, totalPages, filters }) {
  if (totalPages <= 1) return null;

  function getHref(nextPage) {
    const params = new URLSearchParams();

    if (filters.search) {
      params.set("search", filters.search);
    }

    params.set("date", filters.date);
    params.set("period", filters.period);
    params.set("page", String(nextPage));

    return `/panel/orders?${params.toString()}`;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 p-4">
      <p className="text-xs text-gray-500">
        صفحه {page.toLocaleString("fa-IR")} از{" "}
        {totalPages.toLocaleString("fa-IR")}
      </p>

      <div className="flex gap-2">
        <Link
          href={getHref(Math.max(1, page - 1))}
          aria-disabled={page <= 1}
          className={`rounded-lg px-4 py-2 text-xs font-bold ${
            page <= 1
              ? "pointer-events-none bg-gray-100 text-gray-400"
              : "bg-brand-warm-cream text-brand-green"
          }`}
        >
          قبلی
        </Link>

        <Link
          href={getHref(Math.min(totalPages, page + 1))}
          aria-disabled={page >= totalPages}
          className={`rounded-lg px-4 py-2 text-xs font-bold ${
            page >= totalPages
              ? "pointer-events-none bg-gray-100 text-gray-400"
              : "bg-brand-green text-white"
          }`}
        >
          بعدی
        </Link>
      </div>
    </div>
  );
}
