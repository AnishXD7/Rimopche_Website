"use client";

import type { MouseEvent, ReactNode } from "react";
import type { Statue } from "@/content/statues";
import { openStatue } from "@/lib/open-statue";

/** Opens a statue over the page. Without scripts, or in a new tab, it goes to the statue's own page. */
export default function StatueLink({ statue, className, children }: { statue: Statue; className?: string; children: ReactNode }) {
  const open = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    e.stopPropagation(); // Keeps the page where it is.
    openStatue(statue);
  };
  return <a href={statue.href} className={className} onClick={open}>{children}</a>;
}
