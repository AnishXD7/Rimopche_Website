"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { MOTION_OK, WIDE } from "@/lib/media";
import { site } from "@/lib/site";
import Lotus from "./Lotus";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** The still picture shows this moment of the film, in seconds. Same number as STILL in scripts/film.mjs. */
const OPEN = 3.6;
/** How fast the statues turn and change over. 1 is the speed of the film itself. */
const SPEED = 1.6;
/** How fast the opening plays after the lotus. 1 is the normal speed. */
const OPENING = 1.35;
const LOADER = { min: 1, max: 2.5 };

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
    v.defaultPlaybackRate = SPEED; // Kept when the file changes.
    v.playbackRate = SPEED;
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
        // The hero light goes down before the first statue of the walk is lit. The words leave a little faster.
        const leave = { trigger: root.current, start: "top top", end: "bottom 15%", scrub: true };
        gsap.to(root.current, { opacity: 0, ease: "sine.in", scrollTrigger: leave });
        gsap.to(".hero__text", { y: -160, ease: "none", scrollTrigger: leave });
        if (!("loader" in html.dataset)) return;
        const v = video.current!;
        let alive = true;
        const state = { fill: 0 };
        const fill = gsap.quickTo(state, "fill", {
          duration: 0.6,
          ease: "power3.out",
          onUpdate: () => {
            gsap.set(".lotus__fill", { clipPath: `inset(${100 - state.fill}% 0% 0% 0%)` });
            gsap.set(".loader__name", { clipPath: `inset(0% ${100 - state.fill}% 0% 0%)` });
          },
        });
        const split = SplitText.create(".hero__text h1", { type: "lines", mask: "lines" });
        // One opening: lotus and name leave, the headline rises, then light comes up on the statue.
        const reveal = gsap
          .timeline({ paused: true, defaults: { duration: 1, ease: "power3.out" } })
          .addLabel("curtain", 0)
          .to(".loader", { opacity: 0, duration: 0.4, ease: "sine.inOut", onComplete: () => void delete html.dataset.loader }, "curtain")
          .addLabel("headline", "curtain+=0.25")
          .from(split.lines, { yPercent: 110, stagger: 0.12 }, "headline")
          .add(() => split.revert()) // Removes the line masks, so letters like g are never cut.
          .addLabel("light", "headline+=0.45")
          .from(".hero__film", { opacity: 0, duration: 1.6, ease: "sine.inOut" }, "light")
          .addLabel("details", "light+=0.4")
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
          reveal.timeScale(OPENING).play();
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
    <section ref={root} className="hero" aria-label="Welcome">
      <div className="loader" aria-hidden="true">
        <Lotus className="loader__lotus" filled />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="loader__name" src="/logo/name.webp" width={820} height={150} alt="" />
      </div>
      <div className="hero__film">
        <picture>
          <source media={WIDE} type="image/avif" srcSet={poster("desktop", "avif")} />
          <source media={WIDE} srcSet={poster("desktop", "webp")} />
          <source type="image/avif" srcSet={poster("phone", "avif")} />
          <img src={poster("phone", "webp")} alt="Gold and brown Namgyalma statue with three faces and eight arms, lit against a dark red background" fetchPriority="high" />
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
        <div className="hero__actions" data-rise>
          <a className="button" href="/collection/">View the collection</a>
        </div>
      </div>
    </section>
  );
}
