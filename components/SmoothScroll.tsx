"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MOTION_OK } from "@/lib/media";
import { CHANGED } from "@/lib/open-statue";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function SmoothScroll() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1.25, autoRaf: false, anchors: true, stopInertiaOnNavigate: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      // Opening a statue ends any glide still running, so the page stays put behind it.
      const settle = () => {
        lenis.stop();
        lenis.start();
      };
      window.addEventListener(CHANGED, settle);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        window.removeEventListener(CHANGED, settle);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
      };
    });
  });
  return null;
}
