import type { Metadata } from "next";
import Draft from "@/components/Draft";
import Fact from "@/components/Fact";
import { shop } from "@/content/shop";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this website keeps on your device, and what happens when you message us.",
  alternates: { canonical: "/privacy/" },
};

export default function Privacy() {
  return (
    <Draft title="Privacy" draft>
      <p>This website has no accounts, forms, payments, advertising or visitor tracking.</p>
      <h2>What stays on your device</h2>
      <p>Your order list is saved in your own browser so it is there when you come back. We cannot see it. The site also remembers, until you close the tab, that you have seen the opening animation. Clearing your browser data removes both.</p>
      <h2>When you message us</h2>
      <p>The order button opens WhatsApp with your list already written. Nothing is sent until you press send. After that we receive your message, phone number and WhatsApp name, and WhatsApp&rsquo;s own privacy policy applies.</p>
      <Fact label="How long we keep order messages" value={shop.keepMessages} />
      <h2>Other websites</h2>
      <p>Links to WhatsApp, Google Maps, Facebook and Instagram open those services, which have their own rules.</p>
      <Fact label="Web host, and the visit records it keeps" value={shop.webHost} />
      <h2>Questions</h2>
      <p>Call or message <a href={site.phone.href}>{site.phone.label}</a>. Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
    </Draft>
  );
}
