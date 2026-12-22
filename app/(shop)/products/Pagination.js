import Link from "next/link";

export default function Pagination({
  currentPage,
  totalPages,
  searchParams = {},
  basePath = "/products",
}) {
  if (totalPages <= 1) return null;

  function createPageUrl(page) {
    const params = new URLSearchParams();

    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && key !== "page") {
        params.set(key, String(value));
      }
    });

    params.set("page", String(page));
    return `${basePath}?${params.toString()}`;
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="صفحه‌بندی"
      className="mt-14 flex items-center justify-center gap-2"
    >
      {/* صفحه قبل */}
      {currentPage > 1 ? (
        <Link
          href={createPageUrl(currentPage - 1)}
          className="border border-[#DFE3E0] bg-white px-4 py-2 text-xs text-[#1A1A1A] transition hover:border-[#1E413C]"
        >
          قبلی
        </Link>
      ) : (
        <span className="cursor-not-allowed border border-[#EAECEB] bg-[#F5F6F5] px-4 py-2 text-xs text-[#B0B5B2]">
          قبلی
        </span>
      )}

      {/* شماره صفحات */}
      <div className="flex items-center gap-1.5">
        {pages.map((page) => (
          <Link
            key={page}
            href={createPageUrl(page)}
            aria-current={page === currentPage ? "page" : undefined}
            className={`flex size-9 items-center justify-center border text-xs tabular-nums transition ${
              page === currentPage
                ? "border-[#1E413C] bg-[#1E413C] font-bold text-white"
                : "border-[#DFE3E0] bg-white text-[#1A1A1A] hover:border-[#1E413C]"
            }`}
          >
            {new Intl.NumberFormat("fa-IR").format(page)}
          </Link>
        ))}
      </div>

      {/* صفحه بعد */}
      {currentPage < totalPages ? (
        <Link
          href={createPageUrl(currentPage + 1)}
          className="border border-[#DFE3E0] bg-white px-4 py-2 text-xs text-[#1A1A1A] transition hover:border-[#1E413C]"
        >
          بعدی
        </Link>
      ) : (
        <span className="cursor-not-allowed border border-[#EAECEB] bg-[#F5F6F5] px-4 py-2 text-xs text-[#B0B5B2]">
          بعدی
        </span>
      )}
    </nav>
  );
}
