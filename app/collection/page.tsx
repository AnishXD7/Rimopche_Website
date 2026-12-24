import type { Metadata } from "next";
import CollectionGrid from "@/components/CollectionGrid";
import StatueDialog from "@/components/StatueDialog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Collection",
  description: `See every statue from ${site.name}, ${site.address}, and ask about any of them on WhatsApp.`,
  alternates: { canonical: "/collection/" },
};

export default function Collection() {
  return (
    <section className="wrap page" aria-labelledby="collection-title">
      <h1 id="collection-title" className="title intro">The collection</h1>
      <CollectionGrid />
      <StatueDialog />
    </section>
  );
}
