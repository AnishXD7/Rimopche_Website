"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Statue } from "@/content/statues";
import { CALM, MOTION_OK } from "@/lib/media";
import StatueCard from "./StatueCard";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** How fast the row slides, in pixels a second. */
const SPEED = 55;
/** Seconds without mouse movement before the row slides on under the mouse. */
const IDLE = 1.5;

/**
 * Every statue in one row that slides by itself and never ends. Drag it with the mouse, or swipe it with a
 * finger or on a laptop touchpad. It rests while the mouse moves over it, while a card has the keyboard focus, while it is held, and off screen.
 * The owner wants it to slide for everyone, also when device animations are off, and without buttons.
 */
export default function StatueSlider({ statues }: { statues: Statue[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const view = el.querySelector<HTMLElement>(".slider__view")!;
      const track = el.querySelector<HTMLElement>(".slider__track")!;
      const items = Array.from(track.children) as HTMLElement[];
      const rests = new Set<string>(["off screen"]);
      const row = { pos: 0, run: 0 };
      let step = 1;
      let width = 1;
      let edge = 0;
      let glide: gsap.core.Tween | undefined;

      /** Where a card stands, measured from the left edge of the content. Cards that leave on the left join again on the right. */
      const place = (i: number) => {
        const from = -(width + edge + 40);
        return gsap.utils.wrap(from, from + step * items.length, i * step - row.pos);
      };
      const shifts = items.map(() => 0);
      const draw = () => {
        const total = step * items.length;
        const at = gsap.utils.wrap(0, total, row.pos);
        gsap.set(track, { x: -at });
        items.forEach((item, i) => {
          const shift = Math.round((place(i) - i * step + at) / total) * total;
          if (shift === shifts[i]) return;
          shifts[i] = shift;
          gsap.set(item, { x: shift });
        });
      };
      const measure = () => {
        const at = row.pos / step;
        step = items[1].offsetLeft - items[0].offsetLeft;
        width = items[0].offsetWidth;
        edge = items[0].offsetLeft;
        row.pos = at * step;
        draw();
      };
      const rest = (why: string, value: boolean) => {
        if (rests.has(why) === value) return;
        if (value) rests.add(why);
        else rests.delete(why);
        gsap.to(row, { run: rests.size ? 0 : 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      };
      const glideTo = (pos: number) => {
        glide?.kill();
        glide = gsap.to(row, { pos, duration: 0.8, ease: "power3.out", onUpdate: draw });
      };

      view.scrollLeft = 0;
      el.dataset.live = "";
      measure();
      const size = new ResizeObserver(measure);
      size.observe(view);
      const seen = new IntersectionObserver(([e]) => rest("off screen", !e.isIntersecting));
      seen.observe(view);
      // The photos wait outside the screen, where a browser would load them too late. They load as the row comes near.
      const near = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        track.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
      }, { rootMargin: "100%" });
      near.observe(view);

      const tick = (_: number, ms: number) => {
        if (row.run < 0.01 || glide?.isActive() || document.querySelector("dialog[open]")) return;
        row.pos += (SPEED * row.run * Math.min(ms, 50)) / 1000;
        draw();
      };
      gsap.ticker.add(tick);

      // Mouse or finger: drag sideways. With a finger the page still scrolls up and down.
      let swiped = false;
      let drag: { id: number; x: number; pos: number; last: number; time: number; speed: number; moved: boolean } | undefined;
      const down = (e: PointerEvent) => {
        swiped = false;
        if (e.button !== 0 || drag) return;
        glide?.kill();
        drag = { id: e.pointerId, x: e.clientX, pos: row.pos, last: e.clientX, time: e.timeStamp, speed: 0, moved: false };
        rest("held", true);
      };
      const pull = (e: PointerEvent) => {
        if (e.pointerId !== drag?.id) return;
        if (!drag.moved && Math.abs(e.clientX - drag.x) < 8) return;
        if (!drag.moved) view.setPointerCapture(e.pointerId);
        drag.moved = true;
        drag.speed = (e.clientX - drag.last) / Math.max(1, e.timeStamp - drag.time);
        drag.last = e.clientX;
        drag.time = e.timeStamp;
        row.pos = drag.pos - (e.clientX - drag.x);
        draw();
      };
      const up = (e: PointerEvent) => {
        if (e.pointerId !== drag?.id) return;
        swiped = drag.moved;
        if (drag.moved) glideTo(Math.round((row.pos - drag.speed * 250) / step) * step);
        drag = undefined;
        rest("held", false);
      };
      // Otherwise the browser drags the picture or the link itself.
      const still = (e: Event) => e.preventDefault();
      // A swipe must not open the statue under it.
      const click = (e: MouseEvent) => {
        if (!swiped) return;
        swiped = false;
        e.preventDefault();
        e.stopPropagation();
      };
      // Rests while the mouse really moves over it. A mouse that only lies there does not stop the row for long.
      let mouse = "";
      const wake = gsap.delayedCall(IDLE, () => rest("mouse", false)).pause();
      const hover = (e: PointerEvent) => {
        const at = `${e.clientX} ${e.clientY}`; // Browsers also report a move when the cards slide under a still mouse.
        if (e.pointerType !== "mouse" || at === mouse) return;
        const first = mouse === "";
        mouse = at;
        if (first && !e.movementX && !e.movementY) return;
        rest("mouse", true);
        wake.restart(true);
      };
      const leave = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        wake.pause();
        rest("mouse", false);
      };
      // Laptop touchpad: two fingers sideways. Up and down still scrolls the page.
      const settle = gsap.delayedCall(0.6, () => rest("touchpad", false)).pause();
      const wheel = (e: WheelEvent) => {
        if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault(); // Also stops the browser from going back a page.
        e.stopPropagation();
        glide?.kill();
        row.pos += e.deltaX * (e.deltaMode ? 16 : 1);
        draw();
        rest("touchpad", true);
        settle.restart(true);
      };
      const focus = (e: FocusEvent) => {
        const at = e.target as Element;
        if (!at.matches(":focus-visible")) return;
        rest("keyboard", true);
        const i = items.findIndex((item) => item.contains(at));
        if (i < 0) return;
        const x = place(i);
        if (x < 0 || x + width > view.clientWidth - edge * 2 + 1) glideTo(row.pos + x);
      };
      const blur = () => rest("keyboard", false);

      view.addEventListener("pointerdown", down);
      view.addEventListener("pointermove", pull);
      view.addEventListener("pointerup", up);
      view.addEventListener("pointercancel", up);
      view.addEventListener("dragstart", still);
      view.addEventListener("click", click, true);
      view.addEventListener("wheel", wheel, { passive: false });
      el.addEventListener("pointermove", hover);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("focusin", focus);
      el.addEventListener("focusout", blur);

      // The first cards come in from the right, out of the dark, one after another.
      const mm = gsap.matchMedia();
      mm.add({ full: MOTION_OK, calm: CALM }, (context) => {
        if (view.getBoundingClientRect().top < window.innerHeight) return;
        const first = items.slice(0, 6);
        const enter = gsap.timeline({ scrollTrigger: { trigger: view, start: "top 85%", once: true } });
        enter.from(first, { opacity: 0, duration: 0.25, ease: "sine.inOut", stagger: 0.06, clearProps: "opacity" });
        // The row itself moves the list items, so the stage inside each card travels instead.
        if (context.conditions!.full) enter.from(first.map((item) => item.querySelector(".card__stage")), { x: 240, duration: 0.65, ease: "power3.out", stagger: 0.06, clearProps: "transform" }, 0);
      });

      return () => {
        gsap.ticker.remove(tick);
        glide?.kill();
        gsap.killTweensOf(row);
        size.disconnect();
        seen.disconnect();
        near.disconnect();
        view.removeEventListener("pointerdown", down);
        view.removeEventListener("pointermove", pull);
        view.removeEventListener("pointerup", up);
        view.removeEventListener("pointercancel", up);
        view.removeEventListener("dragstart", still);
        view.removeEventListener("click", click, true);
        wake.kill();
        settle.kill();
        view.removeEventListener("wheel", wheel);
        el.removeEventListener("pointermove", hover);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focusin", focus);
        el.removeEventListener("focusout", blur);
        delete el.dataset.live;
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="slider" role="group" aria-roledescription="carousel" aria-label="All statues">
      <div className="slider__view">
        <ul className="slider__track">
          {statues.map((s) => <li key={s.slug}><StatueCard statue={s} /></li>)}
        </ul>
      </div>
    </div>
  );
}
