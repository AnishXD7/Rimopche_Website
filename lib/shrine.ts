/** Values GSAP animates and the product view canvas reads. Kept outside React state on purpose. */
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

/** How far the camera walks up to a statue while its light rises, as a share of the viewing distance. */
const APPROACH = 0.3;

const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Camera distance. It walks up to the statue as its light rises. */
export const cameraStep = (progress: number) => 1 + APPROACH * (1 - ramp(0.14, 0.5, progress));

/** Loads a photo that is waiting off screen and gives the address the browser chose. */
export async function loadedPhoto(img: HTMLImageElement) {
  img.loading = "eager";
  await img.decode();
  return img.currentSrc;
}
