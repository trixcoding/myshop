
export function ProductStatus({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-green-500" : "bg-gray-400"
        }`}
      />

      {active ? "فعال" : "غیرفعال"}
    </span>
  );
}

export function StockStatus({ stock }) {
  const available = Number(stock) > 0;

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        available
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      {available
        ? `${Number(stock).toLocaleString("fa-IR")} عدد`
        : "ناموجود"}
    </span>
  );
}
