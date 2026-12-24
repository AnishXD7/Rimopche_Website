"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { CALM, MOTION_OK, useMedia, useWebgl, WIDE } from "@/lib/media";
import { useOpenStatue } from "@/lib/open-statue";
import StatueLink from "./StatueLink";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DustCanvas = dynamic(() => import("./DustCanvas"), { ssr: false });

/**
 * The featured statues, one after another. A short dark moment, then scrolling brings the statue into the light,
 * the statue waits, and scrolling on brings its words. Everything follows the scroll, forwards and backwards.
 * Phones show the first three only (app/globals.css, .walk__item).
 */
export default function ShrineWalk({ statues }: { statues: Statue[] }) {
  const root = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [awake, setAwake] = useState(false);
  const motion = useMedia(MOTION_OK);
  const wide = useMedia(WIDE);
  const gl = useWebgl();
  const covered = !!useOpenStatue(); // Rests while a statue is open over it.

  useEffect(() => {
    const el = root.current!;
    const close = new IntersectionObserver(([e]) => {
      setNear(e.isIntersecting);
      if (!e.isIntersecting) return;
      // All photos load before they are reached, so no empty dark space scrolls past.
      el.querySelectorAll<HTMLElement>(".walk__item").forEach((item) => {
        if (!item.offsetHeight) return;
        const img = item.querySelector("img")!;
        img.loading = "eager";
        img.decoding = "sync"; // Drawn together with its words, never a moment later.
        img.decode().catch(() => {});
      });
    }, { rootMargin: "80%" });
    const seen = new IntersectionObserver(([e]) => setAwake(e.isIntersecting));
    close.observe(el);
    seen.observe(el);
    return () => {
      close.disconnect();
      seen.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const items = gsap.utils.toArray<HTMLElement>(".walk__item", root.current);
      const figure = (item: Element) => item.querySelector(".statue__figure");
      const words = (item: Element) => item.querySelector(".statue__text")!.children;
      mm.add(MOTION_OK, () => {
        items.forEach((item) => {
          gsap.from(figure(item), { opacity: 0, y: 90, ease: "power1.out", scrollTrigger: { trigger: item, start: "top 45%", end: "top -25%", scrub: 0.15 } });
          // Then, while the statue waits (.walk__stand): name, then line, then link.
          gsap.from(words(item), { opacity: 0, y: 70, ease: "power1.out", stagger: 0.12, scrollTrigger: { trigger: item, start: "top -22%", end: "top -32%", scrub: 0.1 } });
        });
      });
      // Device animations off: the same order, with light only. Nothing travels or waits.
      mm.add(CALM, () => {
        items.forEach((item) => {
          gsap.from(figure(item), { opacity: 0, ease: "none", scrollTrigger: { trigger: item, start: "top 55%", end: "top 25%", scrub: true } });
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
          {motion && gl && near && <DustCanvas phone={!wide} awake={awake && !covered} />}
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
              <StatuePicture picture={statue.image} alt={statue.image.alt} sizes={`${WIDE} 36vw, 76vw`} />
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
