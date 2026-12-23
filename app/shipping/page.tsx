import type { Metadata } from "next";
import Draft from "@/components/Draft";
import Fact from "@/components/Fact";
import { shop } from "@/content/shop";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shipping and returns",
  description: "We deliver statues all over Nepal. Arrange delivery on WhatsApp.",
  alternates: { canonical: "/shipping/" },
};

export default function Shipping() {
  return (
    <Draft title="Shipping and returns">
      <p className="lead">{shop.deliveryArea} We arrange it with you in WhatsApp.</p>
      <Fact heading="Delivery time" value={shop.deliveryTime} />
      <Fact heading="Delivery cost" value={shop.deliveryCost} />
      <h2>Collect from the shop</h2>
      <p>The shop is at {site.address}. It is open {site.hours}.</p>
      <Fact heading="Returns" value={shop.returns} />
      <Fact heading="If a statue arrives damaged" value={shop.damaged} />
      <p className="prose__actions"><a className="button" href={whatsappLink("Namaste, I have a question about delivery.")}>Ask about delivery</a></p>
    </Draft>
  );
}
