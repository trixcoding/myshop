import { Banknote, ShoppingBag, PackageCheck } from "lucide-react";

export default function SalesSummary({ summary }) {
  const cards = [
    {
      title: "مجموع فروش",
      value: `${summary.sales.toLocaleString("fa-IR")} تومان`,
      icon: Banknote,
      color: "bg-brand-burgundy",
    },
    {
      title: "تعداد سفارش موفق",
      value: summary.orders.toLocaleString("fa-IR"),
      icon: ShoppingBag,
      color: "bg-brand-green",
    },
    {
      title: "تعداد کالای فروخته‌شده",
      value: summary.items.toLocaleString("fa-IR"),
      icon: PackageCheck,
      color: "bg-brand-green",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.title}
            className="rounded-2xl border border-brand-green/10 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-gray-500">
                {card.title}
              </span>

              <div
                className={`flex size-10 items-center justify-center rounded-xl text-white ${card.color}`}
              >
                <Icon size={20} />
              </div>
            </div>

            <p className="mt-5 break-words text-xl font-black text-brand-green">
              {card.value}
            </p>
          </article>
        );
      })}
    </section>
  );
}
