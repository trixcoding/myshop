import { PackageCheck, Banknote, ShoppingBasket } from "lucide-react";

function formatPrice(value) {
  return `${Number(value).toLocaleString("fa-IR")} تومان`;
}

export default function OrdersSummary({ summary }) {
  const cards = [
    {
      title: "تعداد اجناس فروخته‌شده",
      value: Number(summary.itemsSold).toLocaleString("fa-IR"),
      suffix: "عدد",
      icon: ShoppingBasket,
      color: "bg-brand-green",
    },
    {
      title: "جمع کل فروش",
      value: formatPrice(summary.totalSales),
      suffix: "",
      icon: Banknote,
      color: "bg-brand-burgundy",
    },
    {
      title: "تعداد سفارشات پرداخت‌شده",
      value: Number(summary.ordersCount).toLocaleString("fa-IR"),
      suffix: "سفارش",
      icon: PackageCheck,
      color: "bg-brand-green",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.title}
            className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-gray-500">
                {card.title}
              </p>

              <div
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-white ${card.color}`}
              >
                <Icon size={21} />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-2">
              <strong className="text-xl font-black text-brand-green sm:text-2xl">
                {card.value}
              </strong>

              {card.suffix && (
                <span className="text-xs text-gray-400">{card.suffix}</span>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
