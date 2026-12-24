"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { priceOf } from "@/content/statues";
import { MOTION_OK } from "@/lib/media";
import { closeStatue, useOpenStatue } from "@/lib/open-statue";
import OrderButtons from "./OrderButtons";
import PhotoZoom from "./PhotoZoom";
import StatueStage from "./StatueStage";

gsap.registerPlugin(useGSAP);

/** One statue, shown over the page. */
export default function StatueDialog() {
  const open = useOpenStatue();
  // The last statue stays in place while the window fades out.
  const [statue, setStatue] = useState(open);
  if (open && open !== statue) setStatue(open);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (open) d.scrollTop = 0;
  }, [open]);

  // Name, line, price and details rise in one after another.
  useGSAP(
    () => {
      if (!open) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".sheet__info > :not(dialog)", { opacity: 0, y: 28, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.3, clearProps: "opacity,transform" });
      });
    },
    { scope: dialog, dependencies: [open], revertOnUpdate: true },
  );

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
            <StatueStage key={statue.slug} statue={statue} open={!!open} />
            <div className="sheet__info">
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
