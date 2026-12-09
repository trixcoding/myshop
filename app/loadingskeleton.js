export function LoadingSkeleton() {
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--background)]"
    >
      <div className="flex flex-col items-center gap-6">
        {/* Clothing Rack */}
        <div className="relative h-36 w-64">
          {/* Rack Top Bar */}
          <div className="absolute left-1/2 top-7 h-1 w-52 -translate-x-1/2 rounded-full bg-brand-green" />

          {/* Left Stand */}
          <div className="absolute left-6 top-7 h-28 w-1 rounded-full bg-brand-green/70" />

          {/* Right Stand */}
          <div className="absolute right-6 top-7 h-28 w-1 rounded-full bg-brand-green/70" />

          {/* Bottom Base */}
          <div className="absolute bottom-1 left-4 h-1.5 w-56 rounded-full bg-brand-green/70" />

          {/* Hangers */}
          <div className="absolute left-1/2 top-0 flex -translate-x-1/2 items-start gap-5">
            {/* Hanger 1 */}
            <div className="relative h-28 w-12 animate-[hanger_2s_ease-in-out_infinite]">
              <div className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-t-full border-2 border-brand-green border-b-0" />
              <div className="absolute left-1/2 top-2 h-5 w-0.5 -translate-x-1/2 bg-brand-green" />
              <div className="absolute left-0 top-7 h-0.5 w-12 rotate-[25deg] rounded-full bg-brand-green" />
              <div className="absolute right-0 top-7 h-0.5 w-12 -rotate-[25deg] rounded-full bg-brand-green" />
              <div className="absolute left-1/2 top-8 h-0.5 w-12 -translate-x-1/2 rounded-full bg-brand-green" />
              <div className="absolute left-1/2 top-8 h-20 w-12 -translate-x-1/2 rounded-b-xl bg-brand-burgundy shadow-md" />
            </div>

            {/* Hanger 2 */}
            <div className="relative h-28 w-12 translate-y-2 animate-[hanger_2.4s_ease-in-out_infinite]">
              <div className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-t-full border-2 border-brand-green border-b-0" />
              <div className="absolute left-1/2 top-2 h-5 w-0.5 -translate-x-1/2 bg-brand-green" />
              <div className="absolute left-0 top-7 h-0.5 w-12 rotate-[25deg] rounded-full bg-brand-green" />
              <div className="absolute right-0 top-7 h-0.5 w-12 -rotate-[25deg] rounded-full bg-brand-green" />
              <div className="absolute left-1/2 top-8 h-20 w-12 -translate-x-1/2 rounded-b-xl bg-brand-cream shadow-md" />
            </div>

            {/* Hanger 3 */}
            <div className="relative h-28 w-12 animate-[hanger_2.2s_ease-in-out_infinite]">
              <div className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-t-full border-2 border-brand-green border-b-0" />
              <div className="absolute left-1/2 top-2 h-5 w-0.5 -translate-x-1/2 bg-brand-green" />
              <div className="absolute left-0 top-7 h-0.5 w-12 rotate-[25deg] rounded-full bg-brand-green" />
              <div className="absolute right-0 top-7 h-0.5 w-12 -rotate-[25deg] rounded-full bg-brand-green" />
              <div className="absolute left-1/2 top-8 h-20 w-12 -translate-x-1/2 rounded-b-xl bg-brand-green shadow-md" />
            </div>
          </div>
        </div>

        {/* Loading Text */}
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wide text-brand-green">
            در حال آماده‌سازی فروشگاه
          </p>
          <div className="mt-3 flex justify-center gap-1.5">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-green" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-burgundy [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-green [animation-delay:300ms]" />
          </div>
        </div>
      </div>
    </div>
  );
}
