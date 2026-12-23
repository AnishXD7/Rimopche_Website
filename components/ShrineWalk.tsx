"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { MOTION_OK, useMedia, WIDE } from "@/lib/media";
import { lightAt, type ShrineState } from "@/lib/shrine";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ShrineCanvas = dynamic(() => import("./ShrineCanvas"), { ssr: false });
/** Phones walk past the first three statues only. */
const PHONE_COUNT = 3;

let webgl: boolean | undefined;
const hasWebgl = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"));

export default function ShrineWalk({ statues }: { statues: Statue[] }) {
  const root = useRef<HTMLElement>(null);
  const state = useRef<ShrineState>({ progress: 0, x: 0, y: 0, items: [] });
  const ready = useRef<boolean[]>([]);
  const redraw = useRef<() => void>(() => {});
  const [near, setNear] = useState(false);
  const [awake, setAwake] = useState(false);
  const motion = useMedia(MOTION_OK);
  const wide = useMedia(WIDE);
  const gl = useWebgl();
  const count = wide ? statues.length : PHONE_COUNT;

  useEffect(() => {
    const el = root.current!;
    const close = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "80%" });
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
      if (!motion || !gl) return;
      const el = root.current!;
      const s = state.current;
      const stage = el.querySelector<HTMLElement>(".walk__stage")!;
      const items = gsap.utils.toArray<HTMLElement>(".walk__item", el).slice(0, count);
      const imgs = items.map((item) => item.querySelector("img")!);
      const texts = items.map((item) => item.querySelector<HTMLElement>(".statue__text")!);

      s.items = items.map((item, i) => ({
        img: imgs[i], base: statues[i].image.base, aspect: statues[i].image.width / statues[i].image.height,
        x: 0, y: 0, height: 1, level: 0, sweep: 0,
      }));

      const measure = () => {
        const box = stage.getBoundingClientRect();
        imgs.forEach((img, i) => {
          const r = img.getBoundingClientRect();
          Object.assign(s.items[i], { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, height: r.height });
        });
      };
      const draw = () => {
        s.items.forEach((item, i) => {
          const { level, text, sweep } = lightAt(s.progress - i, i === s.items.length - 1);
          item.level = level;
          item.sweep = sweep;
          gsap.set(imgs[i], { opacity: ready.current[i] ? 0 : level });
          gsap.set(texts[i], { autoAlpha: text });
          // Name, line and link rise one after another.
          Array.from(texts[i].children).forEach((child, k) =>
            gsap.set(child, { y: Math.max(0, 1 - text * (1.6 - k * 0.3)) * 28 }),
          );
        });
      };
      redraw.current = draw;
      const watch = new ResizeObserver(measure);
      watch.observe(stage);
      measure();
      draw();

      gsap.to(s, {
        progress: count,
        ease: "none",
        onUpdate: draw,
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });

      const toX = gsap.quickTo(s, "x", { duration: 1, ease: "power3.out" });
      const toY = gsap.quickTo(s, "y", { duration: 1, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        toX((e.clientX / window.innerWidth) * 2 - 1);
        toY(1 - (e.clientY / window.innerHeight) * 2);
      };
      el.addEventListener("pointermove", move);

      return () => {
        watch.disconnect();
        el.removeEventListener("pointermove", move);
        redraw.current = () => {};
      };
    },
    { scope: root, dependencies: [motion, gl, count], revertOnUpdate: true },
  );

  const onReady = useCallback((i: number, value: boolean) => {
    ready.current[i] = value;
    redraw.current();
  }, []);

  return (
    <section
      ref={root}
      className="walk"
      data-film
      data-still={!gl || undefined}
      aria-label="Featured statues"
      style={{ "--count": statues.length, "--count-phone": PHONE_COUNT } as React.CSSProperties}
    >
      <div className="walk__stage">
        <a className="walk__skip" href="#details">Skip the shrine walk</a>
        {motion && gl && near && (
          <div className="walk__canvas" aria-hidden="true">
            <ShrineCanvas key={count} state={state} phone={!wide} count={count} awake={awake} onReady={onReady} />
          </div>
        )}
        {statues.map((statue) => (
          <article
            key={statue.slug}
            className="walk__item statue"
            style={{ "--w": statue.image.width, "--h": statue.image.height } as React.CSSProperties}
            aria-labelledby={`walk-${statue.slug}`}
          >
            <div className="statue__glow" aria-hidden="true" />
            <div className="statue__figure">
              <StatuePicture picture={statue.image} alt={statue.image.alt} sizes={`${WIDE} 40vw, 84vw`} />
            </div>
            <div className="statue__text">
              <h2 id={`walk-${statue.slug}`} className="statue__name">{statue.name}</h2>
              <p className="statue__line">{statue.line}</p>
              <div className="statue__end">
                <Link className="statue__link" href={statue.href}>See this statue</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** True until checked, so the page does not change shape on normal devices. */
function useWebgl() {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(hasWebgl());
  }, []);
  return ok;
}
