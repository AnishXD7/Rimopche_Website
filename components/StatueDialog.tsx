"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MOTION_OK } from "@/lib/media";
import { closeStatue, useOpenStatue } from "@/lib/open-statue";
import StatueInfo from "./StatueInfo";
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
    if (open && !d.open) {
      d.showModal();
      d.focus({ preventScroll: true }); // Not the Close button, which would light up on phones.
    }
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

  return (
    <dialog
      ref={dialog}
      className="sheet"
      tabIndex={-1}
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
            <StatueInfo statue={statue} heading="h2" id="sheet-title" />
          </div>
        </>
      )}
    </dialog>
  );
}
