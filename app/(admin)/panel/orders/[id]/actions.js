"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { sql } from "@/neon";

export async function UpdateOrderStatusAction(prevState, formData) {
  try {
    const orderId = formData.get("orderId");
    const status = formData.get("status");

    if (!orderId || !/^\d+$/.test(String(orderId))) {
      return { success: false, message: "شناسه سفارش نامعتبر است." };
    }

    if (!status || typeof status !== "string") {
      return { success: false, message: "وضعیت را انتخاب کنید." };
    }

    // فقط وضعیت‌هایی مجاز هستند که قبلاً در جدول orders ثبت شده‌اند.
    const [validStatus] = await sql`
      SELECT status
      FROM orders
      WHERE status = ${status}
      LIMIT 1
    `;

    if (!validStatus) {
      return { success: false, message: "وضعیت انتخاب‌شده معتبر نیست." };
    }

    const [updatedOrder] = await sql`
      UPDATE orders
      SET status = ${status},
          updated_at = NOW()
      WHERE id = ${orderId}
      RETURNING id, status
    `;

    if (!updatedOrder) {
      return { success: false, message: "سفارش پیدا نشد." };
    }

    revalidatePath("/panel/orders");
    revalidatePath(`/panel/orders/${orderId}`);

    return {
      success: true,
      message: "وضعیت سفارش بروزرسانی شد.",
      status: updatedOrder.status,
    };
  } catch (error) {
    console.error("UPDATE ORDER STATUS:", error);

    return {
      success: false,
      message: "خطا در بروزرسانی وضعیت سفارش.",
    };
  }
}
