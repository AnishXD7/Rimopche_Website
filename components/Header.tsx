"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pages, site } from "@/lib/site";

/** The same on every page. On phones the links open from the Menu button, which works without scripts. */
export default function Header() {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);

  // Always in place. It gets a dark background once the page moves.
  useEffect(() => {
    let last = window.scrollY;
    const closeMenu = () => menu.current?.matches(":popover-open") && menu.current.hidePopover();
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 4) closeMenu();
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

  return (
    <header ref={bar} className="header">
      <a href="/" className="header__brand" aria-label={`${site.name}, home page`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__emblem" src="/logo/emblem.webp" width={145} height={180} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="header__name" src="/logo/name.webp" width={820} height={150} alt="" />
      </a>
      <button type="button" className="header__menu" popoverTarget="menu">Menu</button>
      <nav ref={menu} id="menu" className="header__links" popover="auto" aria-label="Main">
        {pages.map((page) => (
          <a key={page.href} href={page.href} aria-current={path === page.href ? "page" : page.href !== "/" && path.startsWith(page.href) ? "true" : undefined}>{page.label}</a>
        ))}
      </nav>
    </header>
  );
}
