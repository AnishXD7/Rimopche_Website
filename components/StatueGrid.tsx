"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { CALM, MOTION_OK } from "@/lib/media";
import StatueCard from "./StatueCard";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Product cards. Each row comes out of the dark as it is reached, and again when a filter changes. */
export default function StatueGrid({ statues, className = "" }: { statues: Statue[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const list = statues.map((s) => s.slug).join();
  const before = useRef(list);

  useGSAP(
    () => {
      const filtered = before.current !== list;
      before.current = list;
      const mm = gsap.matchMedia();
      mm.add({ full: MOTION_OK, calm: CALM }, (context) => {
        const full = context.conditions!.full;
        // Cards already on screen when the page opens are left alone, so nothing blinks.
        const cards = gsap.utils
          .toArray<HTMLElement>(".card", root.current)
          .filter((card) => filtered || card.getBoundingClientRect().top > window.innerHeight);
        const lights = (group: Element[]) => group.map((card) => card.querySelector(".card__stage"));
        const words = (group: Element[]) => group.flatMap((card) => [...card.querySelectorAll(".card__name, .card__meta, .card__price, .card__chat")]);
        gsap.set(lights(cards), full ? { opacity: 0, y: 90, scale: 0.88, transformOrigin: "50% 100%" } : { opacity: 0 });
        gsap.set(words(cards), { opacity: 0, y: full ? 36 : 0 });
        ScrollTrigger.batch(cards, {
          start: "top 90%",
          once: true,
          onEnter: (group) => {
            gsap.to(lights(group), full
              ? { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out", stagger: 0.1, clearProps: "opacity,transform" }
              : { opacity: 1, duration: 0.8, ease: "sine.inOut", stagger: 0.1, clearProps: "opacity" });
            // Then one band of light crosses the gold. The styles are in app/globals.css, [data-lit].
            if (full) group.forEach((card, i) => {
              gsap.delayedCall(0.35 + i * 0.1, () => card.setAttribute("data-lit", ""));
              gsap.delayedCall(1.6 + i * 0.1, () => card.removeAttribute("data-lit"));
            });
            gsap.to(words(group), { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.02, delay: 0.15, clearProps: "opacity,transform" });
          },
        });
        ScrollTrigger.refresh();
      });
    },
    { scope: root, dependencies: [list], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={`grid ${className}`}>
      {statues.map((s) => <StatueCard key={s.slug} statue={s} />)}
    </div>
  );
}
