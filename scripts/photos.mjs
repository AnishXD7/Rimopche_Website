// Prepares the full photos shown on each statue page.
// Run:  npm run photos      Safe to run again.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const A = "assets/images/";
const W = A + "WhatsApp Image 2026-12-22 at 2.";
const PHOTOS = {
  tara: [A + "Tara2.png"],
  buddha: [A + "Buddha.png"],
  manjushree: [A + "Manjushree.png"],
  "guru-rinpoche": [A + "Guru.png"],
  "guru-rinpoche-staff": [A + "Guru2.png"],
  bajrapani: [A + "Bajrapani.png"],
  "buddha-brown": [A + "105571678_120865533013577_9208778171644514231_n.jpg"],
  namgyalma: [A + "106923655_123060389460758_5433697895689076579_n.jpg", A + "product_image-12-namkhel-(2)-0648.png"],
  "guru-rinpoche-double-lotus": [A + "178412145_292085455891583_8629124554886026963_n.jpg"],
  ganesh: [A + "482004647_1411977363300592_2482389154394514824_n.jpg"],
  "tara-gold": [W + "15.38 PM.jpeg", W + "15.57 PM.jpeg", W + "16.11 PM.jpeg"],
  "namgyalma-gold": [W + "15.42 PM.jpeg"],
  "guru-rinpoche-gold": [W + "16.06 PM.jpeg"],
  "jambhala-painted": [W + "16.07 PM.jpeg"],
  "jambhala-gold": [W + "16.08 PM.jpeg"],
  chenrezig: [W + "16.10 PM.jpeg"],
};
const WIDTHS = [480, 800, 1200];
const OUT = "public/photos";

await mkdir(OUT, { recursive: true });
const manifest = {};
for (const [slug, files] of Object.entries(PHOTOS)) {
  manifest[slug] = await Promise.all(
    files.map(async (file, n) => {
      const { width, height } = await sharp(file).metadata();
      const widths = [...WIDTHS.filter((w) => w < width * 0.9), width];
      const base = `/photos/${slug}-${n + 1}`;
      await Promise.all(widths.flatMap((w) => [
        sharp(file).resize(w).webp({ quality: 80 }).toFile(`public${base}-${w}.webp`),
        sharp(file).resize(w).avif({ quality: 58, effort: 4 }).toFile(`public${base}-${w}.avif`),
      ]));
      return { base, width, height, widths };
    }),
  );
}
await writeFile("content/photos.json", JSON.stringify(manifest, null, 1));
console.log(`${Object.keys(manifest).length} statues done`);
