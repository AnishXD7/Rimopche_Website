import { useSyncExternalStore } from "react";

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Statue on the right with text on the left. Everything else uses the phone layout. */
export const WIDE = "(min-width: 900px) and (orientation: landscape)";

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
