"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { HOVER_OK } from "@/lib/media";
import { pages, site } from "@/lib/site";

/** The same on every page. On phones the links open from the Menu button, which works without scripts. */
export default function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);

  // Slides away while reading down. Over the film it only shows at the very top, so it never covers a crown.
  useEffect(() => {
    let last = window.scrollY;
    const closeMenu = () => menu.current?.matches(":popover-open") && menu.current.hidePopover();
    const onScroll = () => {
      const y = window.scrollY;
      const overFilm = [...document.querySelectorAll("[data-film]")].some((film) => {
        const r = film.getBoundingClientRect();
        return r.top < 90 && r.bottom > 90;
      });
      if (Math.abs(y - last) < 4 && y > 40) return;
      if (y !== last) closeMenu();
      bar.current?.toggleAttribute("data-away", y > 40 && (overFilm || y > last));
      bar.current?.toggleAttribute("data-solid", y > 40);
      last = y;
    };
    onScroll();
    const wide = matchMedia("(min-width: 768px)");
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", closeMenu);
    wide.addEventListener("change", closeMenu);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", closeMenu);
      wide.removeEventListener("change", closeMenu);
    };
  }, []);

  // One gold line slides along the menu to the link under the mouse, then back to the current page.
  useEffect(() => {
    const nav = menu.current!;
    const line = nav.querySelector<HTMLElement>(".header__line")!;
    const mouse = matchMedia(`${HOVER_OK} and (min-width: 768px)`);
    const place = (link: HTMLElement | null) => {
      const from = link?.offsetLeft ?? line.offsetLeft;
      line.style.transform = `translateX(${from}px) scaleX(${link?.offsetWidth ?? 0})`;
    };
    const current = () => nav.querySelector<HTMLElement>("[aria-current]");
    const over = (e: PointerEvent) => {
      const link = (e.target as Element).closest("a");
      if (!link || !mouse.matches || e.pointerType !== "mouse") return;
      if (!nav.hasAttribute("data-follow")) {
        // Starts under the current page, or under this link when the page is not in the menu.
        line.style.transition = "none";
        place(current() ?? link);
        void line.offsetWidth;
        line.style.transition = "";
        nav.setAttribute("data-follow", "");
      }
      place(link);
    };
    const leave = () => nav.hasAttribute("data-follow") && place(current());
    // The links move when the window changes, so the plain underline takes over until the next hover.
    const reset = () => nav.removeAttribute("data-follow");
    nav.addEventListener("pointerover", over);
    nav.addEventListener("pointerleave", leave);
    window.addEventListener("resize", reset);
    return () => {
      nav.removeEventListener("pointerover", over);
      nav.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", reset);
    };
  }, []);

  return (
    <header ref={bar} className="header">
      <a href="/" className="header__brand" aria-label={`${site.name}, home page`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__emblem" src="/logo/emblem.webp" width={242} height={300} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__name" src="/logo/name.webp" width={820} height={150} alt="" />
      </a>
      <button type="button" className="header__menu" popoverTarget="menu">Menu</button>
      <nav ref={menu} id="menu" className="header__links" popover="auto" aria-label="Main">
        {pages.map((page) => (
          <a key={page.href} href={page.href} aria-current={path === page.href ? "page" : undefined}><span>{page.label}</span></a>
        ))}
        <span className="header__line" aria-hidden="true" />
      </nav>
    </header>
  );
}
