// Makes the picture people see when a statue's link is shared: public/share/<short name>.jpg
// The whole statue stands in the middle, so apps that show a square preview never cut it.
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const W = 1200;
const H = 630;
const cutouts = JSON.parse(await readFile("content/cutouts.json", "utf8"));
const back = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="g" cx="50%" cy="58%" r="55%"><stop offset="0" stop-color="#3a0e14"/><stop offset="1" stop-color="#120708"/></radialGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/></svg>`);

await mkdir("public/share", { recursive: true });
for (const [slug, { base, width }] of Object.entries(cutouts)) {
  const input = await sharp(`public${base}-${width}.webp`)
    .resize({ width: 580, height: 570, fit: "inside", withoutEnlargement: true })
    .toBuffer();
  await sharp(back).composite([{ input, gravity: "centre" }]).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/share/${slug}.jpg`);
  console.log(`public/share/${slug}.jpg`);
}
