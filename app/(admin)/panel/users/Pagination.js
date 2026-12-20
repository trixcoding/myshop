import Link from "next/link";

function createHref(page, filters) {
  const params = new URLSearchParams();

  if (filters.search) params.set("search", filters.search);
  if (filters.sex) params.set("sex", filters.sex);
  if (filters.sort) params.set("sort", filters.sort);

  params.set("page", String(page));

  return `/panel/users?${params.toString()}`;
}

export default function Pagination({ pagination, filters }) {
  const { page, totalPages } = pagination;

  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));

    return start + index;
  });

  const buttonClass =
    "flex h-10 min-w-10 items-center justify-center rounded-xl border border-gray-200 px-3 text-xs font-bold transition hover:border-[#1E413C] hover:text-[#1E413C]";

  return (
    <nav
      aria-label="صفحه‌بندی کاربران"
      className="flex flex-wrap items-center justify-center gap-2 py-3"
    >
      {page > 1 && (
        <Link href={createHref(page - 1, filters)} className={buttonClass}>
          قبلی
        </Link>
      )}

      {pages.map((item) => (
        <Link
          key={item}
          href={createHref(item, filters)}
          aria-current={page === item ? "page" : undefined}
          className={`${buttonClass} ${
            page === item
              ? "border-[#1E413C] bg-[#1E413C] text-white hover:bg-[#152E2B] hover:text-white"
              : "bg-white text-gray-600"
          }`}
        >
          {item.toLocaleString("fa-IR")}
        </Link>
      ))}

      {page < totalPages && (
        <Link href={createHref(page + 1, filters)} className={buttonClass}>
          بعدی
        </Link>
      )}

      <span className="mr-2 text-[11px] text-gray-400">
        صفحه {page.toLocaleString("fa-IR")} از{" "}
        {totalPages.toLocaleString("fa-IR")}
      </span>
    </nav>
  );
}
