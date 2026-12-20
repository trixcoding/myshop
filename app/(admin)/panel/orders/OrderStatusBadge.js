const STATUS = {
  pending: {
    label: "در انتظار پرداخت",
    className: "bg-amber-50 text-amber-700",
  },
  paid: {
    label: "پرداخت شده",
    className: "bg-emerald-50 text-emerald-700",
  },
  processing: {
    label: "در حال آماده‌سازی",
    className: "bg-blue-50 text-blue-700",
  },
  shipped: {
    label: "ارسال شده",
    className: "bg-indigo-50 text-indigo-700",
  },
  delivered: {
    label: "تحویل شده",
    className: "bg-green-100 text-green-800",
  },
};

export default function OrderStatusBadge({ status }) {
  const item = STATUS[status] || {
    label: status || "نامشخص",
    className: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold ${item.className}`}
    >
      {item.label}
    </span>
  );
}
