export default function LoadingSkeleton() {
  const hangers = [
    {
      color: "var(--color-brand-burgundy)",
      animation: "hanger-sway-1",
      delay: "0s",
      garment: "garment-coat",
    },
    {
      color: "var(--color-brand-cream)",
      animation: "hanger-sway-2",
      delay: "0.3s",
      garment: "garment-shirt",
    },
    {
      color: "var(--color-brand-green)",
      animation: "hanger-sway-3",
      delay: "0.15s",
      garment: "garment-coat",
    },
  ];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--background)]"
      role="status"
      aria-label="در حال آماده‌سازی"
    >
      <div className="flex flex-col items-center gap-7">
        {/* Clothing Rack */}
        <div className="relative h-40 w-72">
          {/* Top Bar */}
          <div className="absolute left-1/2 top-7 h-[3px] w-60 -translate-x-1/2 rounded-full bg-brand-green shadow-sm" />

          {/* Rack Supports */}
          <div className="absolute left-6 top-7 h-[108px] w-[3px] rounded-full bg-brand-green/70" />
          <div className="absolute right-6 top-7 h-[108px] w-[3px] rounded-full bg-brand-green/70" />

          {/* Rack Feet */}
          <div className="absolute bottom-1 left-4 h-[5px] w-64 rounded-full bg-brand-green/60" />

          {/* Hangers */}
          <div className="absolute left-1/2 top-[18px] flex -translate-x-1/2 items-start gap-5">
            {hangers.map((hanger, index) => (
              <div
                key={index}
                className={`relative h-[112px] w-[54px] ${hanger.animation}`}
                style={{
                  animationDelay: hanger.delay,
                  transformOrigin: "top center",
                }}
              >
                {/* Hanger and Garment */}
                <svg
                  viewBox="0 0 100 180"
                  className="absolute inset-0 h-full w-full overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Metal Hook */}
                  <path
                    d="M50 24 V13 C50 7 56 4 61 7 C67 11 64 19 58 20"
                    stroke="#9A9A91"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Hook Connector */}
                  <path
                    d="M50 24 V39"
                    stroke="#9A9A91"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Wooden Hanger Body */}
                  <path
                    d="M50 39 L8 64 Q5 66 10 69 L46 79 Q50 80 54 79 L90 69 Q95 66 92 64 L50 39Z"
                    fill="#B59A76"
                    stroke="#967C5C"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  {/* Wood Highlight */}
                  <path
                    d="M50 44 L15 65 L46 73"
                    stroke="#D7C2A2"
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity=".7"
                  />

                  {/* Garment */}
                  {hanger.garment === "garment-coat" ? (
                    <path
                      d="M23 75 L8 87 L2 164 Q50 174 98 164 L92 87 L77 75 L65 91 L50 82 L35 91 Z"
                      fill={hanger.color}
                      stroke="rgba(0,0,0,.12)"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  ) : (
                    <path
                      d="M35 78 L17 83 L4 101 L18 115 L25 107 L22 164 Q50 171 78 164 L75 107 L82 115 L96 101 L83 83 L65 78 L50 88 Z"
                      fill={hanger.color}
                      stroke="rgba(0,0,0,.12)"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Garment Details */}
                  <path
                    d="M50 84 V164"
                    stroke="rgba(255,255,255,.18)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M44 91 L50 98 L56 91"
                    stroke="rgba(255,255,255,.28)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            ))}
          </div>

          {/* Ground Shadow */}
          <div className="absolute bottom-0 left-1/2 h-1 w-48 -translate-x-1/2 rounded-full bg-black/5 blur-sm" />
        </div>

        {/* Loading Text */}
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wide text-brand-green">
            در حال آماده‌سازی
          </p>

          <div className="mt-3 flex justify-center gap-1.5">
            <span className="loading-dot bg-brand-green" />
            <span className="loading-dot bg-brand-burgundy [animation-delay:150ms]" />
            <span className="loading-dot bg-brand-green [animation-delay:300ms]" />
          </div>
        </div>
      </div>
    </div>
  );
}
