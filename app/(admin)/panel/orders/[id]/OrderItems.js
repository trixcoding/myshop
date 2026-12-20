export default function OrderItems({ items }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-brand-green/10 bg-white shadow-sm">
      <h2 className="border-b border-gray-100 p-5 font-black text-brand-green">
        محصولات سفارش
      </h2>

      <div className="divide-y divide-gray-100">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-4 p-5"
          >
            <div>
              <p className="font-bold text-brand-green">{item.product_name}</p>

              <p className="mt-2 text-xs text-gray-500">
                رنگ: {item.color || "نامشخص"}
                {" | "}
                سایز: {item.size || "نامشخص"}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                SKU: {item.sku || "-"}
              </p>
            </div>

            <div className="text-left">
              <p className="text-sm text-gray-500">
                تعداد: {Number(item.quantity).toLocaleString("fa-IR")}
              </p>

              <p className="mt-2 font-black text-brand-green">
                {Number(item.total_price).toLocaleString("fa-IR")} تومان
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
