import type { Metadata } from "next";
import StatueCard from "@/components/StatueCard";
import DetailStudy from "@/components/DetailStudy";
import HeroVideo from "@/components/HeroVideo";
import StatueDialog from "@/components/StatueDialog";
import ShrineWalk from "@/components/ShrineWalk";
import { findStatue, statues } from "@/content/statues";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The shrine walk, in order. Phones show the first three. */
const FEATURED = ["buddha", "tara", "manjushree", "guru-rinpoche", "bajrapani"].map((slug) => findStatue(slug)!);

/** The product cards at the end of the page. */
const MORE = ["tara-gold", "chenrezig", "namgyalma", "jambhala-gold"].map((slug) => findStatue(slug)!);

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
      <section className="wrap more" aria-labelledby="more-title">
        <div className="more__head">
          <h2 id="more-title" className="title">From the collection</h2>
          <a className="link" href="/collection/">View all {statues.length} statues</a>
        </div>
        <div className="grid grid--row">{MORE.map((s) => <StatueCard key={s.slug} statue={s} />)}</div>
      </section>
      <StatueDialog />
    </>
  );
}
