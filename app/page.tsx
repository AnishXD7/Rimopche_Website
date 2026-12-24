import type { Metadata } from "next";
import DetailStudy from "@/components/DetailStudy";
import HeroVideo from "@/components/HeroVideo";
import NameStrip from "@/components/NameStrip";
import StatueDialog from "@/components/StatueDialog";
import ShrineWalk from "@/components/ShrineWalk";
import StatueSlider from "@/components/StatueSlider";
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
      <ShrineWalk statues={FEATURED} />
      <DetailStudy statue={findStatue("guru-rinpoche-double-lotus")!} />
      <NameStrip />
      <section className="wrap more" data-tone aria-labelledby="more-title">
        <div className="more__head">
          <h2 id="more-title" className="title" data-lines>From the collection</h2>
          <a className="link" href="/collection/" data-up>View all {statues.length} statues</a>
        </div>
        <StatueSlider statues={statues} />
      </section>
      <StatueDialog />
    </>
  );
}
