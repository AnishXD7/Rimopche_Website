import type { Metadata } from "next";
import Draft from "@/components/Draft";
import Fact from "@/components/Fact";
import { shop } from "@/content/shop";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "How ordering a statue through this website and WhatsApp works.",
  alternates: { canonical: "/terms/" },
};

export default function Terms() {
  return (
    <Draft title="Terms" draft>
      <h2>Ordering</h2>
      <p>This website shows statues and helps you write an order. It does not take payment. An order is agreed only when {site.name} confirms it with you in WhatsApp.</p>
      <h2>Prices and payment</h2>
      <p>Where you see “Price on request”, ask us and we will tell you the price in WhatsApp.</p>
      <Fact label="Payment" value={shop.payment} />
      <h2>The statues</h2>
      <p>Colours can look a little different on each screen. Ask for more photos before you order.</p>
      <Fact heading="Cancelling" value={shop.cancelling} />
      <h2>The business</h2>
      <p>{site.name}, {site.address}</p>
      <Fact label="Registration" value={shop.registration} />
      <Fact label="Law that applies" value={shop.law} />
    </Draft>
  );
}
