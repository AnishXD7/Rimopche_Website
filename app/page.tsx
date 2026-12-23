import type { Metadata } from "next";
import Link from "next/link";
import CraftPreview from "@/components/CraftPreview";
import DetailStudy from "@/components/DetailStudy";
import HeroVideo from "@/components/HeroVideo";
import OpeningLine from "@/components/OpeningLine";
import StatueCard from "@/components/StatueCard";
import ShrineWalk from "@/components/ShrineWalk";
import VisitDetails from "@/components/VisitDetails";
import { findStatue, statues } from "@/content/statues";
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
      <OpeningLine />
      <ShrineWalk statues={FEATURED} />
      <DetailStudy href={findStatue("guru-rinpoche-double-lotus")!.href} />
      <CraftPreview />
      <section className="wrap preview" aria-labelledby="preview-title">
        <div className="preview__head">
          <h2 id="preview-title" className="title">The collection</h2>
          <Link className="link" href="/collection/">See all {statues.length} statues</Link>
        </div>
        <div className="grid">
          {statues.filter((s) => !FEATURED.includes(s)).slice(0, 6).map((s) => <StatueCard key={s.slug} statue={s} />)}
        </div>
      </section>
      <VisitDetails />
    </>
  );
}
