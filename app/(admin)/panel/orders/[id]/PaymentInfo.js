export default function PaymentInfo({ payments }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-brand-green/10 bg-white shadow-sm">
      <h2 className="border-b border-gray-100 p-5 font-black text-brand-green">
        تراکنش‌های پرداخت
      </h2>

      {payments.length === 0 ? (
        <p className="p-5 text-sm text-gray-400">تراکنشی ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {payments.map((payment) => (
            <article
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-3 p-5"
            >
              <div>
                <p className="text-sm font-bold">درگاه: {payment.provider}</p>

                <p className="mt-2 text-xs text-gray-500">
                  کد پیگیری: {payment.reference_id || "-"}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Authority: {payment.authority || "-"}
                </p>
              </div>

              <div className="text-left">
                <p className="font-black text-brand-green">
                  {Number(payment.amount).toLocaleString("fa-IR")} تومان
                </p>

                <span
                  className={`mt-2 inline-block rounded-lg px-3 py-1 text-xs font-bold ${
                    payment.status === "success"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {payment.status === "success"
                    ? "موفق"
                    : payment.status === "pending"
                      ? "در انتظار"
                      : payment.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
