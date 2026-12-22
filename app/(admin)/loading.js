export default function Loading() {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#F3F5F4] px-4 py-6 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="در حال بارگذاری پنل مدیریت"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Brand Full Vector SVG Loading Banner */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-4 py-10 shadow-sm">
          <svg
            viewBox="0 0 430 68"
            className="h-10 w-auto sm:h-12 md:h-14"
            fill="none"
            role="img"
            aria-label="MONOWEAR"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* M */}
            <path
              d="M12 52V16L27 38L42 16V52"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse stroke-brand-green [animation-delay:0ms]"
            />

            {/* O */}
            <circle
              cx="74"
              cy="34"
              r="18"
              strokeWidth="7"
              className="animate-pulse stroke-brand-burgundy [animation-delay:120ms]"
            />

            {/* N */}
            <path
              d="M108 52V16L136 52V16"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse stroke-brand-green [animation-delay:240ms]"
            />

            {/* O */}
            <circle
              cx="170"
              cy="34"
              r="18"
              strokeWidth="7"
              className="animate-pulse stroke-brand-burgundy [animation-delay:360ms]"
            />

            {/* W */}
            <path
              d="M204 16L215 52L228 28L241 52L252 16"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse stroke-brand-green [animation-delay:480ms]"
            />

            {/* E */}
            <path
              d="M294 16H270V52H294M270 34H289"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse stroke-brand-green [animation-delay:600ms]"
            />

            {/* A */}
            <path
              d="M312 52L329 16L346 52M319 39H339"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse stroke-brand-burgundy [animation-delay:720ms]"
            />

            {/* R */}
            <path
              d="M364 52V16H381C388 16 393 20.5 393 26.5C393 32.5 388 37 381 37H364M379 37L394 52"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse stroke-brand-green [animation-delay:840ms]"
            />

            {/* نقطه‌ی تزئینی انتهای لوگو */}
            <circle
              cx="412"
              cy="48"
              r="4.5"
              className="animate-bounce fill-brand-burgundy"
            />
          </svg>

          {/* نوار پیشرفت سه‌رنگ برند با کلاس Tailwind */}
          <div className="mt-5 flex items-center gap-2">
            <span className="h-1.5 w-8 animate-pulse rounded-full bg-brand-green [animation-delay:0ms]" />
            <span className="h-1.5 w-12 animate-pulse rounded-full bg-brand-burgundy [animation-delay:200ms]" />
            <span className="h-1.5 w-8 animate-pulse rounded-full bg-brand-cream-warm [animation-delay:400ms]" />
          </div>

          <p className="mt-3 text-xs font-medium text-brand-green/70">
            در حال آماده‌سازی اطلاعات پنل مدیریت...
          </p>
        </div>

        {/* Header Skeleton */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <div className="h-3.5 w-32 animate-pulse rounded-md bg-brand-cream-warm" />
            <div className="h-8 w-52 animate-pulse rounded-xl bg-brand-green/15" />
            <div className="h-3.5 w-64 animate-pulse rounded-md bg-gray-200" />
          </div>

          <div className="h-12 w-full animate-pulse rounded-xl bg-brand-green/20 sm:w-44" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`size-10 animate-pulse rounded-xl ${
                    index % 2 === 0
                      ? "bg-brand-cream-warm"
                      : "bg-brand-burgundy/15"
                  }`}
                />
                <div className="h-3 w-16 animate-pulse rounded bg-gray-200" />
              </div>

              <div className="mt-4 flex items-end gap-2">
                <div className="h-8 w-16 animate-pulse rounded-lg bg-brand-green/15" />
                <div className="h-3.5 w-10 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>

        {/* Table / List Skeleton */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-xl bg-brand-green/15" />
              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
                <div className="h-3 w-44 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
            <div className="h-7 w-16 animate-pulse rounded-lg bg-brand-cream-warm" />
          </div>

          <div className="divide-y divide-gray-100">
            {[...Array(5)].map((_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6"
              >
                <div className="flex items-center gap-3">
                  <div className="size-11 shrink-0 animate-pulse rounded-xl bg-brand-cream-warm/80" />
                  <div className="space-y-2">
                    <div className="h-4 w-36 animate-pulse rounded bg-gray-200 sm:w-48" />
                    <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>

                <div className="hidden h-7 w-24 animate-pulse rounded-lg bg-brand-green/10 sm:block" />

                <div className="flex items-center gap-2">
                  <div className="size-9 animate-pulse rounded-lg bg-gray-100" />
                  <div className="size-9 animate-pulse rounded-lg bg-brand-burgundy/10" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
