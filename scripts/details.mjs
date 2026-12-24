// Prepares the close-up pictures for the detail study on the home page.
// Run:  npm run details      Safe to run again.
// Every crop starts below the face, so no head is ever cut.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const PHOTO = "assets/images/178412145_292085455891583_8629124554886026963_n.jpg";
const CROPS = {
  petals: { left: 170, top: 1490, width: 1140, height: 500 },
  bowl: { left: 560, top: 960, width: 540, height: 540 },
  hand: { left: 190, top: 1020, width: 400, height: 460 },
};

await mkdir("public/details", { recursive: true });
const out = {};
for (const [name, box] of Object.entries(CROPS)) {
  const widths = [...[400, 720].filter((w) => w < box.width), box.width];
  for (const w of widths) {
    const img = sharp(PHOTO).extract(box).resize(w);
    await img.clone().webp({ quality: 82 }).toFile(`public/details/${name}-${w}.webp`);
    await img.clone().avif({ quality: 62, effort: 4 }).toFile(`public/details/${name}-${w}.avif`);
  }
  out[name] = { base: `/details/${name}`, width: box.width, height: box.height, widths };
}
await writeFile("content/details.json", JSON.stringify(out, null, 1));
console.log("details done");
