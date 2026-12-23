"use client";

import { useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { MOTION_OK } from "@/lib/media";
import Lotus from "./Lotus";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

export default function OpeningLine() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", once: true } });
        tl.from(".lotus__lines path", { drawSVG: "50% 50%", duration: 1.6, ease: "sine.inOut", stagger: 0.08 });
        const split = SplitText.create(".opening__text", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, {
            yPercent: 110, duration: 1, stagger: 0.12, ease: "power3.out",
            scrollTrigger: { trigger: root.current, start: "top 60%", once: true },
          }),
        });
        return () => split.revert();
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} className="opening">
      <Lotus className="opening__lotus" />
      <p className="opening__text">Buddhas, Taras and protectors in metal, chosen in person or delivered all over Nepal from our shop in Lalitpur.</p>
    </section>
  );
}
