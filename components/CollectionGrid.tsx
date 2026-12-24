"use client";

import { useState } from "react";
import { statues, type Statue } from "@/content/statues";
import StatueGrid from "./StatueGrid";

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

const SORTS = ["Featured", "Price: low to high", "Price: high to low"];
/** Statues without a price in numbers always come last. */
const byPrice = (way: 1 | -1) => (a: Statue, b: Statue) => {
  const [x, y] = [Number(a.price) || 0, Number(b.price) || 0];
  return x && y ? (x - y) * way : y - x;
};

export default function CollectionGrid() {
  const [chosen, setChosen] = useState(NONE);
  const [sort, setSort] = useState(SORTS[0]);
  const found = statues.filter((s) => FILTERS.every(({ key }) => !chosen[key] || s[key] === chosen[key]));
  const shown = sort === SORTS[0] ? found : found.toSorted(byPrice(sort === SORTS[1] ? 1 : -1));
  const active = Object.values(chosen).some(Boolean);

  return (
    <>
      <div className="filters intro intro--2">
        {groups.map((g) => (
          <label key={g.key}>
            <span>{g.label}</span>
            <select value={chosen[g.key]} onChange={(e) => setChosen({ ...chosen, [g.key]: e.target.value })}>
              <option value="">All</option>
              {g.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
        ))}
        <label>
          <span>Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <p role="status">{shown.length === 1 ? "1 statue" : `${shown.length} statues`}</p>
        {active && <button type="button" className="link" onClick={() => setChosen(NONE)}>Clear filters</button>}
      </div>
      {shown.length ? (
        <StatueGrid statues={shown} className="grid--first" />
      ) : (
        <p className="empty">No statue matches both filters. Clear one to see more.</p>
      )}
    </>
  );
}
