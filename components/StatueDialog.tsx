"use client";

import { useEffect, useRef } from "react";
import { priceOf } from "@/content/statues";
import { closeStatue, useOpenStatue } from "@/lib/open-statue";
import OrderButtons from "./OrderButtons";
import PhotoZoom from "./PhotoZoom";
import StatuePicture from "./StatuePicture";

/** One statue, shown over the page. */
export default function StatueDialog() {
  const statue = useOpenStatue();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current!;
    if (statue && !d.open) d.showModal();
    if (!statue && d.open) d.close();
    d.scrollTop = 0;
  }, [statue]);

  const details = statue
    ? [
        ["Deity", statue.deity],
        ["Finish", statue.finish],
        ["Metal", statue.material],
        ["Height", statue.height],
        ["Weight", statue.weight],
        ["Availability", statue.availability],
        ["Price", priceOf(statue)],
      ].filter(([, value]) => value) // Empty details stay hidden until the owner adds them.
    : [];

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      data-lenis-prevent
      onClose={(e) => e.target === e.currentTarget && closeStatue()}
    >
      {statue && (
        <>
          <div className="sheet__bar">
            <button type="button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          <div className="wrap sheet__inner">
            <div className="sheet__stage">
              <StatuePicture key={statue.slug} picture={statue.image} alt={statue.image.alt} sizes="(min-width: 900px) 36vw, 70vw" priority />
            </div>
            <div>
              <h2 id="sheet-title" className="title title--page">{statue.name}</h2>
              <p className="lead">{statue.line}</p>
              <OrderButtons statue={statue} />
              <p className="sheet__text">{statue.description}</p>
              <dl className="sheet__facts">
                {details.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <PhotoZoom photos={statue.photos} name={statue.name} />
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
