"use client";

import { useSyncExternalStore } from "react";

/** Statue slug and how many. Kept in the visitor's own browser. */
export type Order = Record<string, number>;

const KEY = "rimpoche-order";
const EMPTY: Order = {};
let order: Order | null = null;
const listeners = new Set<() => void>();

function read(): Order {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter(([, n]) => Number.isInteger(n) && n > 0 && n < 100));
  } catch {
    return {}; // Storage blocked: the list still works until the page is closed.
  }
}

const current = () => (order ??= read());

export function setCount(slug: string, count: number) {
  const next = { ...current() };
  if (count > 0) next[slug] = Math.min(count, 99);
  else delete next[slug];
  order = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const other = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    order = read();
    listener();
  };
  window.addEventListener("storage", other);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", other);
  };
}

export const useOrder = () => useSyncExternalStore(subscribe, current, () => EMPTY);
