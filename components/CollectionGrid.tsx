"use client";

import { useState } from "react";
import { statues } from "@/content/statues";
import StatueCard from "./StatueCard";

const FILTERS = [
  { key: "deity", label: "Deity" },
  { key: "size", label: "Size" },
  { key: "finish", label: "Finish" },
] as const;
type Key = (typeof FILTERS)[number]["key"];

// A filter appears once statues have that detail. Size is waiting for the owner.
const groups = FILTERS.map((f) => ({
  ...f,
  options: [...new Set(statues.map((s) => s[f.key]).filter((v) => v !== undefined))],
})).filter((g) => g.options.length > 1);

const NONE: Record<Key, string> = { deity: "", size: "", finish: "" };

export default function CollectionGrid() {
  const [chosen, setChosen] = useState(NONE);
  const shown = statues.filter((s) => FILTERS.every(({ key }) => !chosen[key] || s[key] === chosen[key]));
  const active = Object.values(chosen).some(Boolean);

  return (
    <>
      <div className="filters">
        {groups.map((g) => (
          <label key={g.key}>
            <span>{g.label}</span>
            <select value={chosen[g.key]} onChange={(e) => setChosen({ ...chosen, [g.key]: e.target.value })}>
              <option value="">All</option>
              {g.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        ))}
        <p role="status">{shown.length === 1 ? "1 statue" : `${shown.length} statues`}</p>
        {active && <button type="button" className="link" onClick={() => setChosen(NONE)}>Clear filters</button>}
      </div>
      {shown.length ? (
        <div className="grid">{shown.map((s, i) => <StatueCard key={s.slug} statue={s} priority={i < 2} />)}</div>
      ) : (
        <p className="empty">No statue matches both filters. Clear one to see more.</p>
      )}
    </>
  );
}
