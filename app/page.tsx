import type { Metadata } from "next";
import CollectionGrid from "@/components/CollectionGrid";
import DetailStudy from "@/components/DetailStudy";
import HeroVideo from "@/components/HeroVideo";
import StatueDialog from "@/components/StatueDialog";
import ShrineWalk from "@/components/ShrineWalk";
import { findStatue } from "@/content/statues";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The shrine walk, in order. Phones show the first three. */
const FEATURED = ["buddha", "tara", "manjushree", "guru-rinpoche", "bajrapani"].map((slug) => findStatue(slug)!);

const store = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.name,
  slogan: site.tagline,
  url: `${site.url}/`,
  image: `${site.url}/share.jpg`,
  email: site.email,
  areaServed: "Nepal",
  telephone: ["+9779840151586", "+9779841298757"],
  address: { "@type": "PostalAddress", streetAddress: "Nagbahal", addressLocality: "Lalitpur", addressCountry: "NP" },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "10:00",
    closes: "18:00",
  },
  sameAs: [site.facebook, site.instagram],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(store) }} />
      <HeroVideo />
      <ShrineWalk statues={FEATURED} />
      <DetailStudy statue={findStatue("guru-rinpoche-double-lotus")!} />
      <section id="collection" className="wrap preview" aria-labelledby="collection-title">
        <h2 id="collection-title" className="title">The collection</h2>
        <CollectionGrid />
      </section>
      <StatueDialog />
    </>
  );
}
