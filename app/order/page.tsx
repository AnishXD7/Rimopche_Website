import type { Metadata } from "next";
import OrderList from "@/components/OrderList";

export const metadata: Metadata = {
  title: "Order list",
  description: "The statues you have chosen. Send the list on WhatsApp to order.",
  robots: { index: false },
};

export default function OrderPage() {
  return (
    <div className="wrap page page--narrow">
      <h1 className="title title--page">Order list</h1>
      <OrderList />
    </div>
  );
}
