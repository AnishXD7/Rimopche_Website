import type { Metadata } from "next";
import Link from "next/link";
import StatuePicture from "@/components/StatuePicture";
import details from "@/content/details.json";
import Fact from "@/components/Fact";
import { shop } from "@/content/shop";

export const metadata: Metadata = {
  title: "Craft",
  description: "Finishes, patterns and painted details on the metal statues at Rimpoche Aruna Handicraft in Lalitpur, Nepal.",
  alternates: { canonical: "/craft/" },
};

const FINISHES = [
  { picture: details.petals, alt: "Gold-edged lotus petals on a brown base", name: "Gold and brown", text: "Gold on the face, jewellery and edges, set against a brown robe or base." },
  { picture: details.bowl, alt: "Gold hand holding a bowl", name: "Raised pattern", text: "Scrolls, beads and borders follow the folds of the cloth and the rim of the base." },
];

export default function Craft() {
  return (
    <div className="wrap page">
      <h1 className="title title--page">Craft</h1>
      <p className="lead">What you can see when you look closely at a statue from the shop.</p>
      <div className="craft">
        {FINISHES.map((f) => (
          <figure key={f.name}>
            <StatuePicture picture={f.picture} alt={f.alt} sizes="(min-width: 900px) 42vw, 92vw" />
            <figcaption><h2 className="title">{f.name}</h2><p>{f.text}</p></figcaption>
          </figure>
        ))}
      </div>
      {(shop.makingMethod || shop.metals || shop.makers) && (
        <section className="making" aria-labelledby="making-title">
          <h2 id="making-title" className="title">How the statues are made</h2>
          <Fact value={shop.makingMethod} />
          <Fact label="Metals" value={shop.metals} />
          <Fact label="Made by" value={shop.makers} />
        </section>
      )}
      <p className="craft__end"><Link className="button" href="/collection/">View the collection</Link></p>
    </div>
  );
}
