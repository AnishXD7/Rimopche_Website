"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import details from "@/content/details.json";
import type { Statue } from "@/content/statues";
import { CALM, MOTION_OK } from "@/lib/media";
import StatueLink from "./StatueLink";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PARTS = [
  { key: "petals", picture: details.petals, text: "Two rows of petals, each edged in gold.", alt: "Close view of two rows of gold-edged lotus petals on the statue's base", sizes: "(min-width: 900px) 75vw, 100vw" },
  { key: "bowl", picture: details.bowl, text: "A small vase rests in the bowl, held in an open hand.", alt: "Close view of a gold hand holding a bowl with a small vase", sizes: "(min-width: 900px) 38vw, 80vw" },
  { key: "hand", picture: details.hand, text: "Scrolls run along the hem of the sleeve.", alt: "Close view of a raised hand and a sleeve with a patterned gold hem", sizes: "(min-width: 900px) 28vw, 70vw" },
];

export default function DetailStudy({ statue }: { statue: Statue }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CALM, () => {
        gsap.utils.toArray<HTMLElement>(".study__part").forEach((part) => {
          if (part.getBoundingClientRect().top < window.innerHeight) return;
          gsap.from(part, { opacity: 0, duration: 0.8, ease: "sine.inOut", scrollTrigger: { trigger: part, start: "top 80%", once: true } });
        });
      });
      // Two close-ups stand side by side on wide screens and pass each other at different speeds.
      mm.add(`${MOTION_OK} and (min-width: 900px)`, () => {
        ([[".study__part--bowl", 25], [".study__part--hand", 70]] as const).forEach(([part, y]) => {
          gsap.fromTo(part, { y }, { y: -y, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center top", scrub: 0.15 } });
        });
      });
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".study__part").forEach((part) => {
          const picture = part.querySelector(".study__picture");
          // The close-up drifts inside its frame while the page scrolls.
          gsap.fromTo(part.querySelector("img"), { yPercent: -3.5, scale: 1.08 }, { yPercent: 3.5, scale: 1.08, ease: "none", scrollTrigger: { trigger: part, start: "top bottom", end: "bottom top", scrub: 0.15 } });
          gsap.timeline({ scrollTrigger: { trigger: part, start: "top 78%", once: true } })
            .from(picture, { clipPath: "inset(0% 50% 0% 50%)", y: 80, duration: 0.8, ease: "power3.out", clearProps: "transform" })
            .from(part.querySelector("img"), { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 0)
            .from(part.querySelector("figcaption"), { opacity: 0, y: 40, duration: 0.5, ease: "power3.out" }, 0.3);
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="details" className="study wrap" data-tone aria-labelledby="study-title">
      <div className="study__head">
        <h2 id="study-title" className="title" data-lines>Look closer</h2>
        <p data-up>Three details from one statue, Guru Rinpoche on double lotus.</p>
        <StatueLink className="link" statue={statue}>See the whole statue</StatueLink>
      </div>
      {PARTS.map((p) => (
        <figure key={p.key} className={`study__part study__part--${p.key}`}>
          <div className="study__picture"><StatuePicture picture={p.picture} alt={p.alt} sizes={p.sizes} /></div>
          <figcaption>{p.text}</figcaption>
        </figure>
      ))}
    </section>
  );
}
