"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { CALM, MOTION_OK } from "@/lib/media";
import StatueCard from "./StatueCard";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Done when the photo of a card, and its shape for the band of light, can be drawn. Never waits longer than 1.5 s. */
function photoReady(card: Element) {
  const img = card.querySelector("img")!;
  img.loading = "eager";
  const shape = new Image();
  shape.src = getComputedStyle(card.querySelector(".card__shine")!).getPropertyValue("--shape").replace(/^url\(["']?|["']?\)$/g, "");
  const late = new Promise<void>((done) => setTimeout(done, 1500));
  return Promise.race([Promise.allSettled([img.decode(), shape.decode()]), late]);
}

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
        if (!cards.length) return;
        let alive = true;
        const lights = (group: Element[]) => group.map((card) => card.querySelector(".card__stage"));
        const words = (group: Element[]) => group.flatMap((card) => [...card.querySelectorAll(".card__name, .card__meta, .card__price, .card__chat")]);
        gsap.set(lights(cards), full ? { opacity: 0, y: 120, scale: 0.8, transformOrigin: "50% 100%" } : { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(words(cards), { opacity: 0, y: full ? 36 : 0 });
        const show = (card: Element, delay: number) => {
          // Lit first, so the movement is seen in full light. With device animations off it is uncovered from the top instead.
          gsap.to(lights([card]), { opacity: 1, duration: 0.2, delay, ease: "sine.inOut", clearProps: "opacity" });
          gsap.to(lights([card]), full
            ? { y: 0, scale: 1, duration: 0.6, delay, ease: "power3.out", clearProps: "transform" }
            : { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, delay, ease: "power3.out", clearProps: "clipPath" });
          gsap.to(words([card]), { opacity: 1, y: 0, duration: 0.4, delay: delay + 0.1, ease: "power3.out", stagger: 0.04, clearProps: "opacity,transform" });
          if (!full) return;
          // Then one band of light crosses the gold. The styles are in app/globals.css, [data-lit].
          gsap.delayedCall(delay + 0.2, () => card.setAttribute("data-lit", ""));
          gsap.delayedCall(delay + 1, () => card.removeAttribute("data-lit"));
        };
        ScrollTrigger.batch(cards, {
          start: "top 85%",
          once: true,
          onEnter: (group) => group.forEach((card, i) => {
            // Waits for the photo, so an empty card never moves and the statue never pops in late.
            photoReady(card).then(() => {
              if (alive) context.add(() => show(card, i * 0.06));
            });
          }),
        });
        ScrollTrigger.refresh();
        return () => {
          alive = false;
          cards.forEach((card) => card.removeAttribute("data-lit"));
        };
      });
    },
    { scope: root, dependencies: [list], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={`grid ${className}`}>
      {statues.map((s, i) => <StatueCard key={s.slug} statue={s} priority={i < 4} />)}
    </div>
  );
}
