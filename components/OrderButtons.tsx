"use client";

import Link from "next/link";
import { interestLink, priceOf, type Statue } from "@/content/statues";
import { setCount, useOrder } from "@/lib/order";

export default function OrderButtons({ statue }: { statue: Statue }) {
  const count = useOrder()[statue.slug] ?? 0;
  return (
    <div className="buy">
      <p className="buy__price">{priceOf(statue)}</p>
      <div className="buy__row">
        <a className="button" href={interestLink(statue)}>
          Order on WhatsApp
        </a>
        {count ? (
          <Link className="button button--quiet" href="/order/">In your list. View list</Link>
        ) : (
          <button type="button" className="button button--quiet" onClick={() => setCount(statue.slug, 1)}>
            Add to order list
          </button>
        )}
      </div>
      <p className="buy__note">Your order is confirmed in WhatsApp, not on this site.</p>
      <p className="sr-only" role="status">{count ? `${statue.name} is in your order list` : ""}</p>
    </div>
  );
}
