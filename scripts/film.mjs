// Prepares the hero video on the home page from the owner's film.
// Run:  npm run film      Safe to run again.
import { execFile } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import { promisify } from "node:util";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const SOURCE = "assets/videos/hero/himalayan_craftsmanship_4K.mp4";
const OUT = "public/hero";
/** The still picture, in seconds. Keep the same number as OPEN in components/HeroVideo.tsx. */
const STILL = 3.6;
const SETS = {
  desktop: { rate: 1950, filter: "scale=1920:-2:flags=lanczos" },
  // Cut around the statues, so they stay large on a small screen.
  phone: { rate: 1250, filter: "crop=2534:2160:1229:0,scale=960:818:flags=lanczos" },
};

const run = promisify(execFile);
await mkdir(OUT, { recursive: true });
const frame = async (at, filter) =>
  (await run(ffmpeg, ["-v", "error", "-ss", String(at), "-i", SOURCE, "-frames:v", "1", "-vf", filter, "-f", "image2pipe", "-c:v", "png", "-"], { encoding: "buffer", maxBuffer: 1e8 })).stdout;

await Promise.all(Object.entries(SETS).map(async ([name, { rate, filter }]) => {
  const file = `${OUT}/${name}.mp4`;
  await run(ffmpeg, [
    "-v", "error", "-y", "-i", SOURCE, "-an", "-vf", filter,
    "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", `${rate}k`, "-bufsize", `${rate * 2}k`,
    "-aq-mode", "3", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", file,
  ], { maxBuffer: 1e8 });
  const still = await frame(STILL, filter);
  await sharp(still).webp({ quality: 84 }).toFile(`${OUT}/${name}.webp`);
  await sharp(still).avif({ quality: 66 }).toFile(`${OUT}/${name}.avif`);
  console.log(`${name}: ${((await stat(file)).size / 1e6).toFixed(1)} MB`);
}));

// The picture shown when the site is shared on Facebook or WhatsApp: both statues, 17 seconds in.
await sharp(await frame(17, SETS.desktop.filter)).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 86 }).toFile("public/share.jpg");
