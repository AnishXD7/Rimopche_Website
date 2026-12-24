"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HOVER_OK } from "@/lib/media";

gsap.registerPlugin(useGSAP);

const CLICKABLE = "a, button, select, label, summary";
const WORDS = "p, h1, h2, h3, dt, dd";
/** How far an element leans towards the mouse, as a share of the distance, and its limit in pixels. */
const MAGNETS = [
  [".header__links a", 0.22, 5],
  [".button, .chat, .link, .statue__link", 0.2, 8],
  [".facts__icon a, .sheet__bar button, .zoom__bar button", 0.15, 5],
  [".card__chat", 0.08, 4],
] as const;
const EASE = { duration: 0.7, ease: "power3.out" };

type Mover = { x: gsap.QuickToFunc; y: gsap.QuickToFunc };
type Turner = Mover & { turnX: gsap.QuickToFunc; turnY: gsap.QuickToFunc; figure: Mover };
/** The element under the mouse, with its place on the page before it moved. */
type Held = { el: HTMLElement; left: number; top: number; width: number; height: number };

/**
 * Everything that answers the mouse: the gold cursor, leaning buttons, turning product cards and the
 * lamp that follows the pointer. One set of listeners serves the whole site. Only for a real mouse:
 * touch screens, reduced motion and high contrast never start it.
 */
export default function Interactions() {
  const cursor = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(HOVER_OK, () => {
      const html = document.documentElement;
      const box = cursor.current!;
      const [ring, dot] = Array.from(box.children) as HTMLElement[];
      const mover = (el: Element, duration = EASE.duration): Mover => ({
        x: gsap.quickTo(el, "x", { ...EASE, duration }),
        y: gsap.quickTo(el, "y", { ...EASE, duration }),
      });
      const figureOf = (el: Element) => el.querySelector(".card__figure")!;
      const trail = mover(ring, 0.45);
      const hold = (el: HTMLElement): Held => {
        const r = el.getBoundingClientRect();
        const now = (axis: string) => Number(gsap.getProperty(el, axis)); // It may still be moving back.
        return { el, left: r.left + window.scrollX - now("x"), top: r.top + window.scrollY - now("y"), width: r.width, height: r.height };
      };
      /** Where the mouse is inside an element: -1 to 1 each way. */
      const inside = (h: Held, e: PointerEvent) => ({
        x: gsap.utils.clamp(-1, 1, ((e.pageX - h.left) / h.width) * 2 - 1),
        y: gsap.utils.clamp(-1, 1, ((e.pageY - h.top) / h.height) * 2 - 1),
      });

      let magnet: (Mover & { el: HTMLElement; pull: number; most: number }) | undefined;
      let card: (Held & Turner) | undefined;
      let pressed: HTMLElement | undefined;
      let layer: Element | null = null;
      let shown = false;

      const releaseMagnet = () => {
        if (magnet) gsap.to(magnet.el, { x: 0, y: 0, ...EASE, overwrite: "auto" });
        magnet = undefined;
      };
      const releaseCard = () => {
        if (!card) return;
        const { el } = card;
        gsap.to([el, figureOf(el)], { rotationX: 0, rotationY: 0, x: 0, y: 0, z: 0, duration: 1.1, ease: "power3.out", overwrite: true, clearProps: "transform" });
        card = undefined;
      };
      const show = (value: boolean) => {
        if (shown === value) return;
        shown = value;
        html.toggleAttribute("data-cursor", value);
      };

      const over = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const at = e.target as Element;
        // An open statue or photo sits above the page, so the cursor has to be lifted above it again.
        const top = at.closest("dialog, [popover]");
        if (!box.matches(":popover-open") || top !== layer) {
          layer = top;
          if (box.matches(":popover-open")) box.hidePopover();
          box.showPopover();
        }
        // Over the map the browser takes the mouse, and over plain words the normal text cursor is more useful.
        const click = at.closest(CLICKABLE);
        box.dataset.on = at.closest("iframe") ? "map" : click ? "click" : at.closest(WORDS) ? "words" : "";

        const el = at.closest<HTMLElement>(MAGNETS.map((m) => m[0]).join());
        if (el !== (magnet?.el ?? null)) {
          releaseMagnet();
          const rule = el && MAGNETS.find((m) => el.matches(m[0]));
          if (rule) {
            gsap.killTweensOf(el, "x,y");
            magnet = { el, ...mover(el), pull: rule[1], most: rule[2] };
          }
        }
        const under = at.closest<HTMLElement>(".card");
        if (under !== (card?.el ?? null)) {
          releaseCard();
          if (under) {
            const figure = figureOf(under);
            gsap.killTweensOf([under, figure]);
            gsap.set(under, { transformPerspective: 900 });
            gsap.to(under, { z: 44, duration: 0.5, ease: "power3.out" }); // Pops up off the page.
            card = {
              ...hold(under), ...mover(under),
              turnX: gsap.quickTo(under, "rotationX", EASE), turnY: gsap.quickTo(under, "rotationY", EASE),
              figure: mover(figure, 1),
            };
          }
        }
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return show(false);
        gsap.set(dot, { x: e.clientX, y: e.clientY });
        if (!shown) gsap.set(ring, { x: e.clientX, y: e.clientY });
        trail.x(e.clientX);
        trail.y(e.clientY);
        show(true);

        if (magnet) {
          // Measured each time: the header slides, and the chat button grows while the mouse is on it.
          const { el, pull, most } = magnet;
          const r = el.getBoundingClientRect();
          const near = gsap.utils.clamp(-most, most);
          magnet.x(near((e.clientX - r.left - r.width / 2 + Number(gsap.getProperty(el, "x"))) * pull));
          magnet.y(near((e.clientY - r.top - r.height / 2 + Number(gsap.getProperty(el, "y"))) * pull));
        }
        if (card) {
          const { x, y } = inside(card, e);
          card.turnY(x * 6);
          card.turnX(y * -5);
          card.x(x * 4);
          card.y(y * 4 - 6); // A little higher than its place in the row.
          // The statue moves a little more than its card, which gives depth.
          const drift = Math.min(4, card.width * 0.014); // Less on small cards.
          card.figure.x(x * drift);
          card.figure.y(y * drift * 0.75);
          // The shadow falls away from the light, and the gold frame shines nearest the mouse.
          card.el.style.setProperty("--px", x.toFixed(3));
          card.el.style.setProperty("--py", y.toFixed(3));
        }
        const lit = (e.target as Element).closest<HTMLElement>(".card__stage, [data-glow]") ?? card?.el.querySelector<HTMLElement>(".card__stage");
        if (lit) {
          const r = lit.getBoundingClientRect();
          lit.style.setProperty("--x", `${Math.round(e.clientX - r.left - r.width / 2)}px`);
          lit.style.setProperty("--y", `${Math.round(e.clientY - r.top - r.height / 2)}px`);
        }
      };

      const press = (e: PointerEvent) => {
        const down = e.type === "pointerdown";
        box.toggleAttribute("data-down", down);
        if (pressed) gsap.to(pressed, { scale: 1, duration: 0.5, ease: "power3.out" });
        pressed = down ? ((e.target as Element).closest<HTMLElement>(".button, .chat, .card__chat") ?? undefined) : undefined;
        if (pressed) gsap.to(pressed, { scale: 0.96, duration: 0.15, ease: "power3.out" });
      };
      const leave = () => {
        show(false);
        releaseMagnet();
        releaseCard();
      };

      document.addEventListener("pointerover", over, { passive: true });
      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerdown", press, { passive: true });
      document.addEventListener("pointerup", press, { passive: true });
      document.addEventListener("pointercancel", press, { passive: true }); // Sent instead of pointerup when a link is dragged.
      html.addEventListener("pointerleave", leave);
      window.addEventListener("pagehide", leave);
      return () => {
        document.removeEventListener("pointerover", over);
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerdown", press);
        document.removeEventListener("pointerup", press);
        document.removeEventListener("pointercancel", press);
        html.removeEventListener("pointerleave", leave);
        window.removeEventListener("pagehide", leave);
        leave();
        if (box.matches(":popover-open")) box.hidePopover();
      };
    });
  });

  return (
    <div ref={cursor} className="cursor" popover="manual" aria-hidden="true">
      <span className="cursor__ring" />
      <span className="cursor__dot" />
    </div>
  );
}
