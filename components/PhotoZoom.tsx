"use client";

import { useRef, useState } from "react";
import type { Picture } from "@/content/statues";
import StatuePicture from "./StatuePicture";

export default function PhotoZoom({ photos, name }: { photos: Picture[]; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<Picture | null>(null);
  const [large, setLarge] = useState(false);

  return (
    <>
      <ul className="photos" data-count={photos.length}>
        {photos.map((p, i) => (
          <li key={p.base}>
            <button
              type="button"
              onClick={() => {
                setShown(p);
                setLarge(false);
                dialog.current?.showModal();
                dialog.current?.focus({ preventScroll: true });
              }}
            >
              <StatuePicture picture={p} alt={`${name}, photo ${i + 1} of ${photos.length}`} sizes="(min-width: 640px) 32rem, 92vw" />
              <span className="photos__hint">Look closer</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="zoom" tabIndex={-1} aria-label={`Photo of ${name}`} data-lenis-prevent onClose={() => setShown(null)}>
        <div className="zoom__bar">
          <button type="button" onClick={() => setLarge(!large)} aria-pressed={large}>{large ? "Fit to screen" : "Full size"}</button>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        {shown && (
          <div className="zoom__view" data-large={large || undefined} tabIndex={0}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${shown.base}-${shown.width}.webp`} width={shown.width} height={shown.height} alt={name} onClick={() => setLarge(!large)} />
          </div>
        )}
      </dialog>
    </>
  );
}
