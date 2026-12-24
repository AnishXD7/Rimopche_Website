"use client";

import { useSyncExternalStore } from "react";
import { findStatue, type Statue } from "@/content/statues";

/** The address decides which statue is open, on any page with a StatueDialog: /collection/#statue-tara. So the Back button closes it. Shared links use the statue's own page, /collection/tara/. */
const PREFIX = "#statue-";
export const CHANGED = "statue-change";
/** True when the visitor opened the statue here, so going back stays on this page. */
let opened = false;

const announce = () => window.dispatchEvent(new Event(CHANGED));

/**
 * Changes the address without telling the Next.js router. The router reloads the whole page
 * when the visitor goes back to an address it only half knows.
 */
const write = (how: "pushState" | "replaceState", url: string) => History.prototype[how].call(history, null, "", url);

export function openStatue(statue: Statue) {
  // Forget the last section link first, or closing would jump back to that section.
  if (location.hash && !location.hash.startsWith(PREFIX)) write("replaceState", location.pathname);
  write("pushState", PREFIX + statue.slug);
  opened = true;
  announce();
}

export function closeStatue() {
  if (!location.hash.startsWith(PREFIX)) return;
  if (opened) history.back();
  else {
    write("replaceState", location.pathname);
    announce();
  }
  opened = false;
}

function subscribe(listener: () => void) {
  const events = [CHANGED, "hashchange", "popstate"];
  events.forEach((e) => window.addEventListener(e, listener));
  return () => events.forEach((e) => window.removeEventListener(e, listener));
}

const slug = () => (location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : "");

export const useOpenStatue = () => findStatue(useSyncExternalStore(subscribe, slug, () => ""));
