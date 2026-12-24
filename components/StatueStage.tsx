"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { MOTION_OK, useMedia, useWebgl, WIDE } from "@/lib/media";
import type { ShrineState } from "@/lib/shrine";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP);

const ShrineCanvas = dynamic(() => import("./ShrineCanvas"), { ssr: false });

/**
 * The large statue in the product view. It rises from the dark, one band of light crosses the gold,
 * and it turns very slightly with the mouse. Same 3D relief as the shrine walk. Without 3D the photo stays.
 */
export default function StatueStage({ statue, open }: { statue: Statue; open: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const state = useRef<ShrineState>({ progress: 0, x: 0, y: 0, items: [] });
  const ready = useRef(false);
  const redraw = useRef<() => void>(() => {});
  const motion = useMedia(MOTION_OK);
  const wide = useMedia(WIDE);
  const gl = useWebgl();
  const live = motion && open;

  useGSAP(
    () => {
      if (!live) return;
      const el = root.current!;
      const box = el.querySelector(".sheet__canvas")!;
      const img = el.querySelector("img")!;
      const s = state.current;
      const { width, height, base } = statue.image;
      const item = { img, base, aspect: width / height, x: 0, y: 0, height: 1, level: 0, sweep: 0 };
      Object.assign(s, { progress: 0, x: 0, y: 0, items: [item] });

      const measure = () => {
        const b = box.getBoundingClientRect();
        const r = img.getBoundingClientRect();
        Object.assign(item, { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, height: r.height });
      };
      const draw = () => void (img.style.opacity = String(ready.current ? 0 : item.level));
      redraw.current = draw;
      const watch = new ResizeObserver(measure);
      watch.observe(box);
      watch.observe(img);
      draw();

      gsap
        .timeline({ onUpdate: draw, defaults: { duration: 1.6, ease: "sine.inOut" } })
        .to(item, { level: 1 }, 0.35)
        .to(s, { progress: 1, duration: 2.4 }, 0.35)
        .to(item, { sweep: 1, duration: 2.4 }, 1.2);

      const toX = gsap.quickTo(s, "x", { duration: 1, ease: "power3.out" });
      const toY = gsap.quickTo(s, "y", { duration: 1, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        toX((e.clientX / window.innerWidth) * 2 - 1);
        toY(1 - (e.clientY / window.innerHeight) * 2);
      };
      const sheet = el.closest("dialog")!;
      sheet.addEventListener("pointermove", move);
      return () => {
        sheet.removeEventListener("pointermove", move);
        watch.disconnect();
        redraw.current = () => {};
        img.style.opacity = "";
      };
    },
    { scope: root, dependencies: [live, statue], revertOnUpdate: true },
  );

  const onReady = useCallback((_: number, value: boolean) => {
    ready.current = value;
    redraw.current();
  }, []);

  return (
    <div ref={root} className="sheet__stage">
      <div className="sheet__canvas" aria-hidden="true">
        {live && gl && <ShrineCanvas state={state} phone={!wide} count={1} awake onReady={onReady} bare />}
      </div>
      <StatuePicture picture={statue.image} alt={statue.image.alt} sizes="(min-width: 900px) 36vw, 70vw" priority />
    </div>
  );
}
