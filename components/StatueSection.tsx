"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { MOTION_OK } from "@/lib/media";
import { createLight } from "@/lib/statue-light";
import StatuePicture from "./StatuePicture";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const StatueCanvas = dynamic(() => import("./StatueCanvas"), { ssr: false });

/** Longest wait for the depth effect before the plain photo is lit instead. */
const CANVAS_WAIT = 2.5;

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia(MOTION_OK);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

let webgl: boolean | undefined;
function depthAllowed() {
  if (!window.matchMedia(MOTION_OK).matches) return false;
  webgl ??= !!document.createElement("canvas").getContext("webgl2");
  return webgl;
}

type Props = {
  statue: Statue;
  /** The statue page: this name is the page title and order buttons replace the link. */
  main?: boolean;
  children?: ReactNode;
};

export default function StatueSection({ statue, main = false, children }: Props) {
  const [near, setNear] = useState(main);
  const root = useRef<HTMLElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const start = useRef<() => void>(() => {});
  const lightRef = useRef(createLight());
  const useDepth = useSyncExternalStore(subscribeMotion, depthAllowed, () => false);

  // The 3D part is only made when the section is close.
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "60%" });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, []);

  useGSAP(
    (_, contextSafe) => {
      const el = root.current!;
      const light = lightRef.current;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(el);
        // One brightness value drives the photo or the depth canvas, whichever is showing.
        const draw = () => {
          gsap.set(photo.current, { opacity: light.canvasReady ? 0 : light.level });
          light.invalidate();
        };
        light.redraw = draw;

        const split = SplitText.create(q(".statue__name"), { type: "lines", mask: "lines" });
        const tl = gsap
          .timeline({ paused: true, defaults: { ease: "power3.out" } })
          .fromTo(light, { level: 0 }, { level: 1, duration: 1.6, ease: "sine.inOut", onUpdate: draw })
          .set(q(".statue__name"), { opacity: 1 }, 0.9)
          .from(split.lines, { yPercent: 110, duration: 1 }, 0.9)
          .add(() => split.revert()) // Removes the line masks, so letters like p are never cut.
          .fromTo(q(".statue__line"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 }, 1.1)
          .fromTo(q(".statue__end"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 }, 1.3)
          .fromTo(
            light,
            { sweep: 0 },
            { sweep: 1, duration: 3.2, ease: "sine.inOut", onUpdate: () => light.invalidate() },
            1.8,
          );

        let entered = false;
        start.current = () => {
          if (entered) tl.play();
        };
        el.dataset.ready = "true";
        draw();
        const timer = gsap.delayedCall(CANVAS_WAIT, () => tl.play()).pause();
        ScrollTrigger.create({
          trigger: el,
          start: "top 65%",
          once: true,
          onEnter: () => {
            entered = true;
            if (light.canvasReady) tl.play();
            else timer.play();
          },
        });

        return () => {
          timer.kill();
          split.revert();
          start.current = () => {};
          light.redraw = () => {};
          delete el.dataset.ready;
        };
      });

      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        const opts = { duration: 1, ease: "power3.out", onUpdate: () => light.invalidate() };
        const toX = gsap.quickTo(light, "x", opts);
        const toY = gsap.quickTo(light, "y", opts);
        const move = contextSafe!((e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          toX(((e.clientX - r.left) / r.width) * 2 - 1);
          toY(1 - ((e.clientY - r.top) / r.height) * 2);
        });
        const leave = contextSafe!(() => {
          toX(0);
          toY(0);
        });
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  const onReady = useCallback(
    (ready: boolean) => {
      const light = lightRef.current;
      light.canvasReady = ready;
      light.redraw();
      if (ready) start.current();
    },
    [],
  );

  const Name = main ? "h1" : "h2";
  const { image } = statue;
  const size = { "--w": image.width, "--h": image.height } as React.CSSProperties;
  const sizes = "(min-width: 900px) and (orientation: landscape) 40vw, 84vw";

  return (
    <section ref={root} className="statue" data-main={main || undefined} style={size} aria-labelledby={`${statue.slug}-name`}>
      <div className="statue__glow" aria-hidden="true" />
      <div className="statue__figure">
        <StatuePicture picture={image} alt={image.alt} sizes={sizes} priority={main} intro imgRef={photo} />
        {useDepth && near && (
          <div className="statue__canvas" aria-hidden="true">
            <StatueCanvas image={image} light={lightRef} onReady={onReady} />
          </div>
        )}
      </div>
      <div className="statue__text">
        <Name id={`${statue.slug}-name`} className="statue__name" data-intro>
          {statue.name}
        </Name>
        <p className="statue__line" data-intro>
          {statue.line}
        </p>
        <div className="statue__end" data-intro>
          {children ?? (
            <Link className="statue__link" href={statue.href}>
              See this statue
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
