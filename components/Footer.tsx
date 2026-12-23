import Link from "next/link";
import { site } from "@/lib/site";
import Lotus from "./Lotus";

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <Lotus className="footer__lotus" />
        <p className="footer__name">{site.name}</p>
        <p>{site.tagline}</p>
      </div>
      <address>
        <p>{site.address}</p>
        <p>{site.hours}</p>
        <p><a href={site.phone.href}>{site.phone.label}</a></p>
        <p><a href={site.phone2.href}>{site.phone2.label}</a></p>
        <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
      </address>
      <nav aria-label="Footer">
        <Link href="/collection/">Collection</Link>
        <Link href="/craft/">Craft</Link>
        <Link href="/story/">Our story</Link>
        <Link href="/visit/">Visit the shop</Link>
        <Link href="/order/">Order list</Link>
        <a href={site.facebook}>Facebook</a>
        <a href={site.instagram}>Instagram</a>
      </nav>
      <nav aria-label="Shop information">
        <Link href="/shipping/">Shipping and returns</Link>
        <Link href="/privacy/">Privacy</Link>
        <Link href="/terms/">Terms</Link>
      </nav>
    </footer>
  );
}
