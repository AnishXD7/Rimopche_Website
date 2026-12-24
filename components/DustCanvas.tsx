"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MOTION_OK, WIDE } from "@/lib/media";

gsap.registerPlugin(useGSAP);

/** Distance at which 1 unit fills the height of the canvas. */
const D = 2.84;

/** Same numbers every time, so the dust does not jump between visits. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}
const smooth = (a: number, b: number, v: number) => {
  const t = gsap.utils.clamp(0, 1, (v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** One soft gold speck, drawn once and then copied. */
function speck() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const glow = g.createRadialGradient(16, 16, 3, 16, 16, 16);
  glow.addColorStop(0, "rgb(255 224 168)");
  glow.addColorStop(0.5, "rgb(255 224 168 / 0.5)");
  glow.addColorStop(1, "rgb(255 224 168 / 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 32, 32);
  return c;
}

/** Fine gold dust floating behind the featured statues on the home page. A plain canvas, so no 3D code has to load. */
export default function DustCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const canvas = ref.current!;
      const pen = canvas.getContext("2d");
      if (!pen) return;
      const dot = speck();
      const next = random(7);
      const specks = Array.from({ length: window.matchMedia(WIDE).matches ? 280 : 90 }, () => {
        const x = (next() - 0.5) * 4;
        return { x, far: next() * 4 * D - 0.2 * D, seed: next() };
      }).filter((s) => s.far > 0.35 && s.far < 9);
      let seen = false;
      let time = 0;

      const size = new ResizeObserver(() => {
        const sharpness = Math.min(1.5, window.devicePixelRatio);
        canvas.width = canvas.clientWidth * sharpness;
        canvas.height = canvas.clientHeight * sharpness;
      });
      size.observe(canvas);
      const watch = new IntersectionObserver(([e]) => void (seen = e.isIntersecting));
      watch.observe(canvas);

      const tick = (_: number, ms: number) => {
        // Rests off screen, and while a statue is open over it.
        if (!seen || document.querySelector("dialog[open]")) return;
        time += Math.min(ms, 100) / 1000;
        const { width: w, height: h } = canvas;
        pen.clearRect(0, 0, w, h);
        for (const { x, far, seed } of specks) {
          const zoom = (h * D) / far;
          const left = w / 2 + (x + Math.sin(time * 0.11 + seed * 40) * 0.05) * zoom;
          const top = h / 2 - (((time * 0.008 * (0.5 + seed) + seed * 7) % 1.7) - 0.85) * zoom;
          const wide = Math.min((h * 0.026 * (0.5 + seed)) / far, h * 0.0416);
          if (left < -wide || left > w + wide || top < -wide || top > h + wide) continue;
          pen.globalAlpha = smooth(0.35, 1.2, far) * (1 - smooth(4, 9, far)) * (0.55 + 0.45 * seed) * (0.8 + 0.2 * Math.sin(time * 0.6 + seed * 50));
          pen.drawImage(dot, left - wide / 2, top - wide / 2, wide, wide);
        }
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        size.disconnect();
        watch.disconnect();
        pen.clearRect(0, 0, canvas.width, canvas.height);
      };
    });
  });
  return <canvas ref={ref} className="walk__dust" />;
}
