"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { MOTION_OK, WIDE } from "@/lib/media";
import { site } from "@/lib/site";
import Lotus from "./Lotus";

gsap.registerPlugin(useGSAP, SplitText);

/** The still picture shows this moment of the film, in seconds. Same number as STILL in scripts/film.mjs. */
const OPEN = 3.6;
const LOADER = { min: 1.5, max: 5 };

export default function HeroVideo() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Only the file for this screen is loaded. It pauses while off screen.
  useEffect(() => {
    const v = video.current!;
    const html = document.documentElement;
    const wide = window.matchMedia(WIDE);
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    // The owner wants the film to play for everyone, also when device animations are off.
    let visible = true;
    v.muted = true; // Browsers only allow a film to start by itself without sound.

    const play = () => {
      if (visible && v.paused) v.play().catch(() => {});
    };

    const load = (from: number) => {
      v.src = `/hero/${wide.matches ? "desktop" : "phone"}.mp4`;
      // Carries on from the still picture. After the loader it starts in the dark instead.
      v.currentTime = from;
      play(); // If refused, for example to save battery, it starts at the first touch instead.
    };
    if (!saving) load("loader" in html.dataset ? 0.9 : OPEN);

    const change = () => v.src && load(v.currentTime);
    const watch = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!v.src) return;
      if (!e.isIntersecting) v.pause();
      else play();
    });
    watch.observe(root.current!);
    const first = () => {
      if (v.src) play();
    };
    window.addEventListener("pointerdown", first, { once: true });
    wide.addEventListener("change", change);
    return () => {
      window.removeEventListener("pointerdown", first);
      watch.disconnect();
      wide.removeEventListener("change", change);
      v.pause();
      v.removeAttribute("src");
      v.load();
    };
  }, []);

  useGSAP(
    () => {
      const html = document.documentElement;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        if (!("loader" in html.dataset)) return;
        const v = video.current!;
        let alive = true;
        const state = { fill: 0 };
        const fill = gsap.quickTo(state, "fill", {
          duration: 0.6,
          ease: "power3.out",
          onUpdate: () => gsap.set(".lotus__fill", { clipPath: `inset(${100 - state.fill}% 0% 0% 0%)` }),
        });
        const split = SplitText.create(".hero__text h1", { type: "lines", mask: "lines" });
        // One opening: the lotus leaves, light rises on the film, then the words follow.
        const reveal = gsap
          .timeline({ paused: true, defaults: { duration: 1, ease: "power3.out" } })
          .addLabel("curtain", 0)
          .to(".loader", { opacity: 0, duration: 0.4, ease: "sine.inOut", onComplete: () => void delete html.dataset.loader }, "curtain")
          .addLabel("light", "curtain+=0.2")
          .from(".hero__film", { opacity: 0, duration: 1.6, ease: "sine.inOut" }, "light")
          .addLabel("headline", "light+=0.5")
          .from(split.lines, { yPercent: 110, stagger: 0.12 }, "headline")
          .add(() => split.revert()) // Removes the line masks, so letters like g are never cut.
          .addLabel("details", "headline+=0.45")
          .from("[data-rise]", { opacity: 0, y: 24, stagger: 0.15 }, "details");

        const wait = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
        const step = () => fill([10, 40, 65, 85, 100][v.readyState]);
        const events = ["loadedmetadata", "loadeddata", "canplay", "canplaythrough"];
        const ready = new Promise<void>((done) => {
          events.forEach((e) => v.addEventListener(e, step));
          v.addEventListener("canplaythrough", () => done(), { once: true });
          if (v.readyState === 4) done();
        });
        Promise.race([Promise.all([ready, document.fonts.ready, wait(LOADER.min)]), wait(LOADER.max)]).then(() => {
          if (!alive) return;
          try {
            sessionStorage.setItem("lotus-seen", "1");
          } catch {}
          // The film begins again from the dark as the lotus leaves.
          if (!v.paused) v.currentTime = 0.9;
          fill(100);
          reveal.play();
        });
        return () => {
          alive = false;
          events.forEach((e) => v.removeEventListener(e, step));
          delete html.dataset.loader;
        };
      });
    },
    { scope: root },
  );

  const poster = (set: string, type: string) => `/hero/${set}.${type}`;

  return (
    <section ref={root} className="hero" data-film aria-label="Welcome">
      <div className="loader" aria-hidden="true">
        <Lotus className="loader__lotus" filled />
      </div>
      <div className="hero__film">
        <picture>
          <source media={WIDE} type="image/avif" srcSet={poster("desktop", "avif")} />
          <source media={WIDE} srcSet={poster("desktop", "webp")} />
          <source type="image/avif" srcSet={poster("phone", "avif")} />
          <img src={poster("phone", "webp")} alt="Gold and brown statue with three faces and eight arms, lit against a dark red background" fetchPriority="high" />
        </picture>
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={(e) => void (e.currentTarget.dataset.live = "true")}
        />
      </div>
      <div className="hero__text">
        <h1>{site.tagline}</h1>
        <p data-rise>Metal statues from {site.address}.</p>
        <div className="hero__actions" data-rise>
          <Link className="button" href="/collection/">View the collection</Link>
        </div>
      </div>
    </section>
  );
}
