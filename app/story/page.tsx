import type { Metadata } from "next";
import Link from "next/link";
import Draft from "@/components/Draft";
import Fact from "@/components/Fact";
import { shop } from "@/content/shop";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our story",
  description: `${site.name}, a statue shop in ${site.address}.`,
  alternates: { canonical: "/story/" },
};

export default function Story() {
  return (
    <Draft title="Our story">
      <p className="lead">{site.name} is a statue shop in {site.address}. Our promise is in our line: “{site.tagline}”.</p>
      <p>On our shelves you will find Buddhas, Taras, Guru Rinpoche, Jambhala, Ganesh and fierce protectors, in gold, brown and painted finishes.</p>
      <Fact heading="How the shop began" value={shop.howItBegan} />
      <Fact heading="The people behind it" value={shop.people} />
      <p className="prose__actions"><Link className="button" href="/visit/">Visit the shop</Link></p>
    </Draft>
  );
}
