/** Values GSAP animates and the depth canvas reads. Kept outside React state on purpose. */
export type StatueLight = {
  /** 0 is dark, 1 is the photo's true brightness. */
  level: number;
  /** Position of the light band, 0 to 1. Invisible at both ends. */
  sweep: number;
  /** Pointer, -1 to 1 from the centre. */
  x: number;
  y: number;
  canvasReady: boolean;
  invalidate: () => void;
  redraw: () => void;
};

export function createLight(): StatueLight {
  return { level: 0, sweep: 0, x: 0, y: 0, canvasReady: false, invalidate: () => {}, redraw: () => {} };
}
