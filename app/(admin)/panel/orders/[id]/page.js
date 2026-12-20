import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { getOrderById, getOrderStatuses } from "@/(admin)/lib/queries";

import OrderInfo from "@/(admin)/panel/orders/[id]/OrderInfo";
import OrderItems from "@/(admin)/panel/orders/[id]/OrderItems";
import PaymentInfo from "@/(admin)/panel/orders/[id]/PaymentInfo";

export default async function OrderDetailsPage({ params }) {
  const { id } = await params;

  const [data, statuses] = await Promise.all([
    getOrderById(id),
    getOrderStatuses(),
  ]);

  if (!data?.order) notFound();

  return (
    <main dir="rtl" className="mx-auto max-w-5xl space-y-6 p-4 pb-24 sm:p-6">
      <Link
        href="/panel/orders"
        className="inline-flex items-center gap-2 text-sm font-bold text-brand-green"
      >
        <ArrowRight size={18} />
        بازگشت به سفارشات
      </Link>

      <header>
        <h1 className="text-2xl font-black text-brand-green">جزئیات سفارش</h1>

        <p className="mt-2 text-sm text-gray-500">
          شماره سفارش: {data.order.order_number}
        </p>
      </header>

      <OrderInfo order={data.order} statuses={statuses} />

      <OrderItems items={data.items} />

      <PaymentInfo payments={data.payments} />
    </main>
  );
}
