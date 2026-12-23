"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { shop } from "@/content/shop";
import { MOTION_OK } from "@/lib/media";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Dark opens to cream through a lotus petal. */
export default function CraftPreview() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const petal = { v: 0 };
        const cream = root.current!.querySelector<HTMLElement>(".petal__cream")!;
        // A petal drawn in percent of the section: a point at the top, wide in the middle, growing past every edge.
        const shape = () => {
          // Grows slowly at first, so the petal is seen before the page is cream.
          const v = petal.v ** 2.4;
          const w = 5 + petal.v * 14 + v * 170, top = 8 - petal.v * 7 - Math.max(0, petal.v - 0.75) * 760, bottom = 30 + petal.v * 55 + v * 80;
          const points: string[] = [];
          for (let i = 0; i <= 40; i++) {
            const t = i / 40;
            points.push(`${50 + w * Math.sin(Math.PI * t ** 1.25) ** 1.1}% ${top + (bottom - top) * t}%`);
          }
          for (let i = 39; i > 0; i--) {
            const t = i / 40;
            points.push(`${50 - w * Math.sin(Math.PI * t ** 1.25) ** 1.1}% ${top + (bottom - top) * t}%`);
          }
          gsap.set(cream, { clipPath: petal.v >= 1 ? "none" : `polygon(${points.join(",")})` });
        };
        shape();
        gsap.to(petal, { v: 1, ease: "none", onUpdate: shape, scrollTrigger: { trigger: root.current, start: "top 85%", end: "top top", scrub: 0.4 } });
        gsap.from(".petal__inner > *", { opacity: 0, y: 28, duration: 1, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 18%", once: true } });
        return () => gsap.set(cream, { clearProps: "clipPath" });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="petal" aria-labelledby="craft-title">
      <div className="petal__cream" aria-hidden="true" />
      <div className="wrap petal__inner">
        <h2 id="craft-title" className="title">How it is made</h2>
        <p>Metal, pattern, gold and paint. Every statue in the shop shows its own mix of them.</p>
        {shop.makingMethod && <p className="petal__note">{shop.makingMethod}</p>}
        <Link className="link link--dark" href="/craft/">About the craft</Link>
      </div>
    </section>
  );
}
