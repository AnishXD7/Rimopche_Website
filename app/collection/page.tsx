import type { Metadata } from "next";
import CollectionGrid from "@/components/CollectionGrid";
import { statues } from "@/content/statues";

export const metadata: Metadata = {
  title: "Collection",
  description: `${statues.length} metal statues: Buddha, Tara, Guru Rinpoche, Manjushree, Jambhala and more. Order on WhatsApp.`,
  alternates: { canonical: "/collection/" },
};

export default function Collection() {
  return (
    <div className="wrap page">
      <h1 className="title title--page">Collection</h1>
      <CollectionGrid />
    </div>
  );
}
