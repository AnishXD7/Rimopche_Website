import type { Metadata } from "next";
import VisitDetails from "@/components/VisitDetails";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Visit the shop",
  description: `${site.address}. Open ${site.hours}. Phone and WhatsApp ${site.phone.label}.`,
  alternates: { canonical: "/visit/" },
};

export default function Visit() {
  return <VisitDetails main />;
}
