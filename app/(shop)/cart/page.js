import CartClient from "./CartClient";
import { getUserCart } from "@/actions/cart";

export const metadata = {
  title: "سبد خرید | M BRAND",
  description: "مشاهده و مدیریت سبد خرید",
};

export default async function CartPage() {
  const initialCart = await getUserCart();

  return <CartClient initialCart={initialCart} />;
}
