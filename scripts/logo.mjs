// Prepares the shop logo for the dark website. The original in assets/logo is only read.
// Run with: npm run logo
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "assets/logo/Company-Logo.png";
const GOLD = [217, 165, 68];
// Parts of the original, in pixels: left, top, width, height.
const PARTS = {
  // "bold" thickens the fine lines, so the drawing stays clear at header size.
  emblem: { box: [587, 170, 363, 450], height: 300, bold: 1.6 },
  name: { box: [360, 645, 820, 150], height: 150 },
  full: { box: [370, 170, 802, 630], height: 630 },
};

await mkdir("public/logo", { recursive: true });
for (const [part, { box, height, bold }] of Object.entries(PARTS)) {
  const [left, top, width, h] = box;
  // Dark lines on a pale background become see-through gold lines.
  const lines = sharp(SOURCE).removeAlpha().extract({ left, top, width, height: h }).greyscale().negate();
  const { data, info } = await lines.raw().toBuffer({ resolveWithObject: true });
  const alpha = Buffer.alloc(width * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = Math.max(0, Math.min(255, ((data[i * info.channels] - 18) / 95) * 255));
  let mask = sharp(alpha, { raw: { width, height: h, channels: 1 } });
  if (bold) mask = sharp(await mask.blur(bold).linear(2.2, 0).toColourspace("b-w").raw().toBuffer(), { raw: { width, height: h, channels: 1 } });
  const a = await mask.toColourspace("b-w").raw().toBuffer();
  const rgba = Buffer.alloc(width * h * 4);
  for (let i = 0; i < a.length; i++) rgba.set([...GOLD, a[i]], i * 4);
  const out = await sharp(rgba, { raw: { width, height: h, channels: 4 } }).resize({ height }).webp({ lossless: true }).toFile(`public/logo/${part}.webp`);
  console.log(`${part}: ${out.width} x ${out.height}, ${Math.round(out.size / 1024)} KB`);
}

// Browser tab icon: only the figure, with a see-through background and no empty space around it.
// The fine lines are thickened so they stay visible at this size.
const ICON = { left: 550, top: 178, width: 436, height: 436 };
const BROWN = [168, 112, 52]; // clear on both light and dark browser tabs

const { data, info } = await sharp(SOURCE).removeAlpha().extract(ICON).greyscale().negate().raw().toBuffer({ resolveWithObject: true });
const lines = Buffer.alloc(ICON.width * ICON.height);
for (let i = 0; i < lines.length; i++) lines[i] = Math.max(0, Math.min(255, ((data[i * info.channels] - 18) / 95) * 255));
const mask = await sharp(lines, { raw: { width: ICON.width, height: ICON.height, channels: 1 } }).blur(3).linear(2.6, 0).toColourspace("b-w").raw().toBuffer();
const figure = Buffer.alloc(mask.length * 4);
for (let i = 0; i < mask.length; i++) figure.set([...BROWN, mask[i]], i * 4);
await sharp(figure, { raw: { width: ICON.width, height: ICON.height, channels: 4 } }).resize(32, 32).png().toFile("app/icon.png");
console.log("icon.png: 32 x 32");
