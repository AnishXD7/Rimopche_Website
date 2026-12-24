"use client";

import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { CALM, MOTION_OK } from "@/lib/media";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

/**
 * Scroll motion for any page. Mark an element with:
 * data-lines (a heading that rises line by line), data-up (words that rise into place), data-drift (a strip that moves with the scroll),
 * data-lotus (the lotus divider that draws itself), data-tone (a section whose dark background warms to maroon and cools again).
 * With device animations off, headings, words and the lotus still light up softly, but nothing travels.
 * Anything already on screen when the page opens is left alone, so nothing blinks.
 */
export default function Reveal() {
  useGSAP(() => {
    const below = (el: HTMLElement) => el.getBoundingClientRect().top > window.innerHeight;
    const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-${name}]`);

    const mm = gsap.matchMedia();
    mm.add(CALM, () => {
      [...all("lines"), ...all("up"), ...all("lotus")].filter(below).forEach((el) => {
        gsap.from(el, { opacity: 0, duration: 0.45, ease: "sine.inOut", clearProps: "opacity", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
    });
    mm.add(MOTION_OK, () => {
      all("up").filter(below).forEach((el) => {
        gsap.from(el, { opacity: 0, y: 60, duration: 0.45, delay: 0.1, ease: "power3.out", clearProps: "opacity,transform", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });

      all("lines").filter(below).forEach((heading) => {
        gsap.set(heading, { opacity: 0 });
        ScrollTrigger.create({
          trigger: heading,
          start: "top 88%",
          once: true,
          onEnter: () => {
            // Split only now, so the lines match the screen as it is.
            const split = SplitText.create(heading, { type: "lines", mask: "lines" });
            gsap.set(heading, { opacity: 1 });
            gsap.from(split.lines, { yPercent: 110, duration: 0.5, ease: "power3.out", stagger: 0.08, onComplete: () => split.revert() });
          },
        });
      });

      all("drift").forEach((strip) => {
        gsap.fromTo(strip, { xPercent: 0 }, { xPercent: -32, ease: "none", scrollTrigger: { trigger: strip, start: "top bottom", end: "bottom top", scrub: 0.15 } });
      });

      all("tone").forEach((section) => {
        gsap
          .timeline({ scrollTrigger: { trigger: section, start: "top 85%", end: "bottom 15%", scrub: 0.15 }, defaults: { ease: "sine.inOut" } })
          .fromTo(section, { "--tone": 0 }, { "--tone": 1, duration: 1 })
          .to(section, { "--tone": 0, duration: 1 }, 1.6);
      });

      all("lotus").filter(below).forEach((divider) => {
        gsap
          .timeline({ scrollTrigger: { trigger: divider, start: "top 94%", once: true }, defaults: { duration: 0.7, ease: "sine.inOut" } })
          .from(divider.querySelectorAll("path"), { drawSVG: "50% 50%", stagger: 0.06 })
          .from(divider.querySelectorAll("span"), { scaleX: 0 }, 0.25)
          // The rest of the footer follows, one part after another.
          .from([...divider.parentElement!.children].slice(1), { opacity: 0, y: 44, duration: 0.45, ease: "power3.out", stagger: 0.08, clearProps: "opacity,transform" }, 0.1);
      });
    });
  });
  return null;
}
