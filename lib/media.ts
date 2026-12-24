import { useEffect, useState, useSyncExternalStore } from "react";

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Device animations are off: things may still light up softly while scrolling, but nothing travels. */
export const CALM = "(prefers-reduced-motion: reduce)";
/** A real mouse, on a device that allows motion. Touch screens and high contrast keep the normal cursor. */
export const HOVER_OK = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (prefers-contrast: no-preference) and (forced-colors: none)";
/** Statue on the right with text on the left. Everything else uses the phone layout. */
export const WIDE = "(min-width: 640px) and (orientation: landscape)";

export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

let webgl: boolean | undefined;
const hasWebgl = () => (webgl ??= !!document.createElement("canvas").getContext("webgl2"));

/** True until checked, so the page does not change shape on normal devices. */
export function useWebgl() {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(hasWebgl());
  }, []);
  return ok;
}
