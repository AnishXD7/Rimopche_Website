/** Values GSAP animates and the shrine walk canvas reads. Kept outside React state on purpose. */
export type ShrineItem = {
  img: HTMLImageElement;
  base: string;
  aspect: number;
  /** Where the photo stands inside the stage, in pixels: centre and height. */
  x: number;
  y: number;
  height: number;
  /** 0 is dark, 1 is the photo's true brightness. */
  level: number;
  sweep: number;
};
export type ShrineState = { progress: number; x: number; y: number; items: ShrineItem[] };

/** Distance between statues, as a share of the viewing distance. */
export const GAP = 1.8;

const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Light for one statue. `u` runs from 0 to 1 while the visitor is with it.
 * One statue is fully dark at .84 before the next starts at .12, so two faces never mix.
 */
export function lightAt(u: number, last: boolean) {
  return {
    level: ramp(0.12, 0.34, u) * (last ? 1 : 1 - ramp(0.7, 0.84, u)),
    text: ramp(0.24, 0.38, u) * (last ? 1 : 1 - ramp(0.66, 0.76, u)),
    sweep: ramp(0.34, 0.72, u),
  };
}

/** Camera position. It drifts slowly while a statue is lit and walks on only in the dark. */
export function cameraStep(progress: number, count: number) {
  const i = Math.min(count - 1, Math.max(0, Math.floor(progress)));
  const u = progress - i;
  const near = 1.05 - 0.05 * ramp(0.12, 0.84, u);
  // First half of the walk happens after the light goes out, the rest before the next light rises.
  const leave = i < count - 1 ? ramp(0.84, 1.12, u) : 0;
  const arrive = i > 0 ? 1 - ramp(0.84, 1.12, u + 1) : 0;
  return -i * GAP + near + arrive * (GAP - 0.05) - leave * (GAP - 0.05);
}

/** Loads a photo that is waiting off screen and gives the address the browser chose. */
export async function loadedPhoto(img: HTMLImageElement) {
  img.loading = "eager";
  await img.decode();
  return img.currentSrc;
}
