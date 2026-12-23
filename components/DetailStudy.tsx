"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import details from "@/content/details.json";
import { MOTION_OK } from "@/lib/media";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PARTS = [
  { key: "petals", picture: details.petals, text: "Two rows of petals, each edged in gold.", alt: "Close view of two rows of gold-edged lotus petals on the statue's base", sizes: "(min-width: 900px) 75vw, 100vw", speed: 0 },
  { key: "bowl", picture: details.bowl, text: "A small vase rests in the bowl, held in an open hand.", alt: "Close view of a gold hand holding a bowl with a small vase", sizes: "(min-width: 900px) 38vw, 80vw", speed: -50 },
  { key: "hand", picture: details.hand, text: "Scrolls run along the hem of the sleeve.", alt: "Close view of a raised hand and a sleeve with a patterned gold hem", sizes: "(min-width: 900px) 28vw, 70vw", speed: 50 },
];

export default function DetailStudy({ href }: { href: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".study__part").forEach((part, i) => {
          const picture = part.querySelector(".study__picture");
          gsap.timeline({ scrollTrigger: { trigger: part, start: "top 78%", once: true } })
            .from(picture, { clipPath: "inset(0% 50% 0% 50%)", duration: 1.6, ease: "sine.inOut" })
            .from(part.querySelector("img"), { opacity: 0, duration: 1.6, ease: "sine.inOut" }, 0)
            .from(part.querySelector("figcaption"), { opacity: 0, y: 20, duration: 1, ease: "power3.out" }, 0.8);
          // Layers move at different speeds.
          if (PARTS[i].speed)
            gsap.fromTo(part, { y: PARTS[i].speed }, { y: -PARTS[i].speed, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
        });
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="details" className="study wrap" aria-labelledby="study-title" tabIndex={-1}>
      <div className="study__head">
        <h2 id="study-title" className="title">Look closer</h2>
        <p>Three details from one statue, Guru Rinpoche on double lotus.</p>
        <Link className="link" href={href}>See the whole statue</Link>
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
