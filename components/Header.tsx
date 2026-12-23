"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import { useOrder } from "@/lib/order";
import Lotus from "./Lotus";

const LINKS = [
  { href: "/collection/", label: "Collection" },
  { href: "/craft/", label: "Craft" },
  { href: "/story/", label: "Our story" },
  { href: "/visit/", label: "Visit" },
];
const HELLO = whatsappLink(`Namaste, I have a question about a statue from ${site.name}.`);

export default function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const count = Object.values(useOrder()).reduce((a, b) => a + b, 0);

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
  }, [path]);

  const links = LINKS.map((l) => (
    <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined} onClick={() => setOpenOn(null)}>
      {l.label}
    </Link>
  ));

  return (
    <header ref={bar} className="header" data-open={open || undefined} onKeyDown={(e) => e.key === "Escape" && setOpenOn(null)}>
      <Link href="/" className="header__brand" onClick={() => setOpenOn(null)}>
        <Lotus className="header__lotus" />
        <span>
          Rimpoche Aruna <span className="header__long">Handicraft</span>
        </span>
      </Link>
      <nav className="header__links" aria-label="Main">
        {links}
        <a href={HELLO}>WhatsApp</a>
      </nav>
      <Link href="/order/" className="header__order" aria-current={path === "/order/" ? "page" : undefined}>
        Order list
        <span className="header__count" data-empty={count === 0 || undefined}>
          {count}
          <span className="sr-only"> statues</span>
        </span>
      </Link>
      <button type="button" className="header__menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpenOn(open ? null : path)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="menu" className="header__panel" aria-label="Menu" hidden={!open}>
        {links}
        <a href={HELLO}>WhatsApp</a>
      </nav>
    </header>
  );
}
