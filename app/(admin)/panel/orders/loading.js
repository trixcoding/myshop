export default function OrdersLoading() {
  return (
    <main
      dir="rtl"
      className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 animate-pulse"
    >
      <div className="h-12 w-64 rounded-xl bg-brand-warm-cream" />

      <div className="h-32 rounded-2xl bg-gray-100" />

      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="h-32 rounded-2xl bg-brand-warm-cream" />
        ))}
      </div>

      <div className="h-96 rounded-2xl bg-gray-100" />
    </main>
  );
}
