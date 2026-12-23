"use client";

import Link from "next/link";
import { orderLink, priceOf, statues } from "@/content/statues";
import { setCount, useOrder } from "@/lib/order";
import StatuePicture from "./StatuePicture";

export default function OrderList() {
  const order = useOrder();
  const items = statues.filter((s) => order[s.slug]).map((statue) => ({ statue, count: order[statue.slug] }));

  if (!items.length)
    return (
      <div className="empty">
        <p>Your list is empty. Add the statues you like, then send them to us in one WhatsApp message.</p>
        <Link className="button" href="/collection/">View the collection</Link>
      </div>
    );

  return (
    <>
      <ul className="order">
        {items.map(({ statue, count }) => (
          <li key={statue.slug}>
            <Link href={statue.href} className="order__picture" tabIndex={-1} aria-hidden="true">
              <StatuePicture picture={statue.image} alt="" sizes="96px" />
            </Link>
            <div className="order__name">
              <Link href={statue.href}>{statue.name}</Link>
              <p>{statue.finish}</p>
              <p>{priceOf(statue)}</p>
            </div>
            <div className="order__count">
              <button type="button" aria-label={`One fewer ${statue.name}`} disabled={count === 1} onClick={() => setCount(statue.slug, count - 1)}>−</button>
              <span aria-live="polite">{count}</span>
              <button type="button" aria-label={`One more ${statue.name}`} onClick={() => setCount(statue.slug, count + 1)}>+</button>
            </div>
            <button type="button" className="link" aria-label={`Remove ${statue.name}`} onClick={() => setCount(statue.slug, 0)}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="order__send">
        <a className="button" href={orderLink(items)}>Order on WhatsApp</a>
        <p>WhatsApp opens with your list already written. We confirm the order, price and delivery there. Nothing is paid on this site.</p>
      </div>
    </>
  );
}
