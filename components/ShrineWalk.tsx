"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { CALM, MOTION_OK, WIDE } from "@/lib/media";
import DustCanvas from "./DustCanvas";
import StatueLink from "./StatueLink";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * The featured statues, one after another. A short dark moment, then scrolling brings the statue into the light,
 * the statue waits, and scrolling on brings its words. Everything follows the scroll, forwards and backwards.
 * Phones show the first three only (app/globals.css, .walk__item).
 */
export default function ShrineWalk({ statues }: { statues: Statue[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    // All photos load before they are reached, so no empty dark space scrolls past. The hero film goes first.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      el.querySelectorAll<HTMLElement>(".walk__item").forEach((item) => {
        if (!item.offsetHeight) return;
        const img = item.querySelector("img")!;
        img.fetchPriority = "low";
        img.loading = "eager";
        img.decoding = "sync"; // Drawn together with its words, never a moment later.
        img.decode().catch(() => {});
      });
    }, { rootMargin: "80%" });
    near.observe(el);
    return () => near.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const items = gsap.utils.toArray<HTMLElement>(".walk__item", root.current);
      const figure = (item: Element) => item.querySelector(".statue__figure");
      const words = (item: Element) => item.querySelector(".statue__text")!.children;
      mm.add(MOTION_OK, () => {
        items.forEach((item, i) => {
          // The first one is lit as soon as it comes in, so there is no dark gap after the opening.
          gsap.from(figure(item), { opacity: 0, y: i ? 90 : 40, ease: "power1.out", scrollTrigger: { trigger: item, start: i ? "top 45%" : "top 95%", end: i ? "top -25%" : "top 45%", scrub: 0.15 } });
          // Then, while the statue waits (.walk__stand): name, then line, then link.
          gsap.from(words(item), { opacity: 0, y: 70, ease: "power1.out", stagger: 0.12, scrollTrigger: { trigger: item, start: "top -17%", end: "top -23%", scrub: 0.05 } });
        });
      });
      // Device animations off: the same order, with light only. Nothing travels or waits.
      mm.add(CALM, () => {
        items.forEach((item, i) => {
          gsap.from(figure(item), { opacity: 0, ease: "none", scrollTrigger: { trigger: item, start: i ? "top 55%" : "top 95%", end: i ? "top 25%" : "top 60%", scrub: true } });
          gsap.from(words(item), { opacity: 0, ease: "none", stagger: 0.12, scrollTrigger: { trigger: item, start: "top 22%", end: "top 15%", scrub: true } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="walk" aria-label="Featured statues">
      <div className="walk__back" aria-hidden="true">
        <div className="walk__view">
          <DustCanvas />
        </div>
      </div>
      {statues.map((statue) => (
        <article
          key={statue.slug}
          className="walk__item"
          style={{ "--w": statue.image.width, "--h": statue.image.height } as React.CSSProperties}
          aria-labelledby={`walk-${statue.slug}`}
        >
          <div className="walk__stand statue">
            <div className="statue__figure">
              <StatuePicture picture={statue.image} alt={statue.image.alt} sizes={`${WIDE} 33vw, 61vw`} />
            </div>
            <div className="statue__text">
              <h2 id={`walk-${statue.slug}`} className="statue__name">{statue.name}</h2>
              <p className="statue__line">{statue.line}</p>
              <div className="statue__end">
                <StatueLink className="statue__link" statue={statue}>See this statue</StatueLink>
              </div>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
