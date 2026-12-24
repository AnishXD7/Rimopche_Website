import { statues } from "@/content/statues";

const names = [...new Set(statues.map((s) => s.deity))];

/** A quiet band of names that drifts only while the visitor scrolls. For decoration, so screen readers skip it. */
export default function NameStrip() {
  return (
    <div className="names" aria-hidden="true">
      <p data-drift>{[...names, ...names].map((name, i) => <span key={i}>{name}</span>)}</p>
    </div>
  );
}
