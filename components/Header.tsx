"use client";

import { useEffect, useRef } from "react";
import { site } from "@/lib/site";

/** Only the logo. It slides away while reading down. */
export default function Header() {
  const bar = useRef<HTMLElement>(null);

  // Slides away while reading down. Over the film it only shows at the very top, so it never covers a crown.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const overFilm = [...document.querySelectorAll("[data-film]")].some((film) => {
        const r = film.getBoundingClientRect();
        return r.top < 90 && r.bottom > 90;
      });
      if (Math.abs(y - last) < 4 && y > 40) return;
      bar.current?.toggleAttribute("data-away", y > 40 && (overFilm || y > last));
      bar.current?.toggleAttribute("data-solid", y > 40);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={bar} className="header">
      <a href="/#top" className="header__brand" aria-label={`${site.name}, top of the page`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__emblem" src="/logo/emblem.webp" width={242} height={300} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__name" src="/logo/name.webp" width={820} height={150} alt="" />
      </a>
    </header>
  );
}
