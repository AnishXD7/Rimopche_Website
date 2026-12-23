// Makes clean cut-outs and depth maps from the photos in assets/images.
// Run:  npm run cutout          (all statues)
//       npm run cutout tara     (one statue)
// It only removes the background. It never repaints a statue. Safe to run again.
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// gaps: a point inside each small hole where velvet still shows, in photo pixels.
// keep: an outline around a red part of the statue itself, so it is never taken for velvet.
// drop: an outline around a piece of another statue at the edge of the photo, to leave out.
// red: true for photos taken on the bright red velvet. Others compare with the colour around the statue.
const W = "assets/images/WhatsApp Image 2026-12-22 at 2.";
const STATUES = {
  tara: {
    photo: "assets/images/Tara2.png",
    red: true,
    gaps: [[901, 919], [188, 896], [470, 337], [650, 330], [199, 971], [394, 705], [375, 740], [797, 747], [342, 650], [230, 1009]],
  },
  buddha: { photo: "assets/images/Buddha.png", red: true, gaps: [] },
  manjushree: { photo: "assets/images/Manjushree.png", red: true, gaps: [[697, 468], [547, 316], [230, 940], [892, 890], [616, 324], [889, 955], [263, 960], [727, 681], [762, 603]] },
  "guru-rinpoche": { photo: "assets/images/Guru.png", red: true, gaps: [[623, 262], [509, 256], [517, 463], [435, 737]] },
  "guru-rinpoche-staff": { photo: "assets/images/Guru2.png", red: true, gaps: [[433, 863], [751, 367], [523, 303], [560, 298], [795, 223]] },
  bajrapani: { photo: "assets/images/Bajrapani.png", red: true, gaps: [],
    keep: "735,350 850,350 864,400 869,440 870,505 868,560 861,592 852,625 844,665 832,690 825,720 815,760 806,783 775,783 766,768 762,756 738,756 722,740 700,735 700,560 720,400" },
  "buddha-brown": { photo: "assets/images/105571678_120865533013577_9208778171644514231_n.jpg", gaps: [] },
  namgyalma: { photo: "assets/images/106923655_123060389460758_5433697895689076579_n.jpg", gaps: [] },
  "guru-rinpoche-double-lotus": { photo: "assets/images/178412145_292085455891583_8629124554886026963_n.jpg", gaps: [] },
  ganesh: { photo: "assets/images/482004647_1411977363300592_2482389154394514824_n.jpg", gaps: [] },
  "tara-gold": { photo: W + "15.38 PM.jpeg", gaps: [] },
  "namgyalma-gold": { photo: W + "15.42 PM.jpeg", gaps: [], drop: "1146,732 1204,725 1204,800 1186,795 1178,772 1160,758 1146,750" },
  "guru-rinpoche-gold": { photo: W + "16.06 PM.jpeg", gaps: [] },
  "jambhala-painted": { photo: W + "16.07 PM.jpeg", gaps: [] },
  "jambhala-gold": { photo: W + "16.08 PM.jpeg", gaps: [] },
  chenrezig: { photo: W + "16.10 PM.jpeg", gaps: [] },
};

const CACHE = ".cache/cutout"; // slow results are kept here; delete a file to remake it
const OUT = "public/statues";
const WIDTHS = [640, 1080, 1600];

const exists = (p) => access(p).then(() => true, () => false);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

let tools;
async function loadTools() {
  const { AutoModel, AutoProcessor, RawImage, pipeline } = await import("@huggingface/transformers");
  const id = "onnx-community/BiRefNet_lite-ONNX";
  return {
    RawImage,
    model: await AutoModel.from_pretrained(id, { dtype: "fp32" }),
    processor: await AutoProcessor.from_pretrained(id),
    estimate: await pipeline("depth-estimation", "onnx-community/depth-anything-v2-small", { dtype: "fp32" }),
  };
}

async function analyse(photo, maskFile, depthFile) {
  tools ??= await loadTools();
  const { RawImage, model, processor, estimate } = tools;
  const image = await RawImage.read(photo);
  if (!(await exists(maskFile))) {
    const { pixel_values } = await processor(image);
    const { output_image } = await model({ input_image: pixel_values });
    const m = await RawImage.fromTensor(output_image[0].sigmoid().mul(255).to("uint8")).resize(image.width, image.height);
    await sharp(Buffer.from(m.data), { raw: { width: m.width, height: m.height, channels: m.channels } }).png().toFile(maskFile);
  }
  if (!(await exists(depthFile))) {
    const { depth } = await estimate(image);
    await sharp(Buffer.from(depth.data), { raw: { width: depth.width, height: depth.height, channels: 1 } }).png().toFile(depthFile);
  }
}

const channel = (file, W, H) =>
  sharp(file).resize(W, H, { fit: "fill" }).extractChannel(0).raw().toBuffer();

/** The background colour near every pixel, filled in behind the statue. */
async function surroundings(rgb, mask, W, H) {
  const w = 200, h = Math.round((200 * H) / W);
  const sum = Buffer.alloc(W * H * 3), weight = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++)
    if (mask[i] < 6) {
      weight[i] = 255;
      for (let k = 0; k < 3; k++) sum[i * 3 + k] = rgb[i * 3 + k];
    }
  const small = (buf, channels, sigma) =>
    sharp(buf, { raw: { width: W, height: H, channels } }).resize(w, h, { fit: "fill" }).toColourspace(channels === 1 ? "b-w" : "srgb").raw().toBuffer()
      .then((b) => sharp(b, { raw: { width: w, height: h, channels } }).blur(sigma).toColourspace(channels === 1 ? "b-w" : "srgb").raw().toBuffer());
  const [s1, w1, s2, w2] = await Promise.all([small(sum, 3, 3), small(weight, 1, 3), small(sum, 3, 22), small(weight, 1, 22)]);
  return (i, k) => {
    const j = Math.min(h - 1, Math.floor((Math.floor(i / W) * h) / H)) * w + Math.min(w - 1, Math.floor(((i % W) * w) / W));
    return w1[j] > 40 ? (s1[j * 3 + k] * 255) / w1[j] : (s2[j * 3 + k] * 255) / Math.max(w2[j], 1);
  };
}

async function make(slug, { photo, gaps, red, keep, drop }) {
  const maskFile = `${CACHE}/${slug}-mask.png`;
  const depthFile = `${CACHE}/${slug}-depth.png`;
  if (!(await exists(maskFile)) || !(await exists(depthFile))) await analyse(photo, maskFile, depthFile);

  const { data: rgb, info } = await sharp(photo).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const N = W * H;
  const mask = await channel(maskFile, W, H);
  const rawDepth = await channel(depthFile, W, H);
  for (const [shape, value] of [[keep, 255], [drop, 0]]) {
    if (!shape) continue;
    const area = await sharp(Buffer.from(`<svg width="${W}" height="${H}"><rect width="100%" height="100%"/><polygon points="${shape}" fill="#fff"/></svg>`)).removeAlpha().extractChannel(0).raw().toBuffer();
    for (let i = 0; i < mask.length; i++) if (area[i] > 127) mask[i] = value;
  }

  // How much a pixel looks like background, 0 to 1.
  const around = red ? null : await surroundings(rgb, mask, W, H);
  const velvet = (i) => {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    // Bright velvet is almost pure red: hardly any green or blue.
    if (red) return 1 - smooth(0.1, 0.3, Math.max(g, b * 0.8) / Math.max(r, 1));
    const B = [around(i, 0), around(i, 1), around(i, 2)];
    const a = r + g + b + 12, c = B[0] + B[1] + B[2] + 12;
    return 1 - smooth(0.05, 0.16, Math.hypot(r / a - B[0] / c, g / a - B[1] / c, b / a - B[2] / c));
  };
  if (process.argv.includes("--gaps")) return listGaps(slug, { rgb, mask, velvet, W, H });

  // 1. Tighten the outline slightly, so the last red pixel falls outside it.
  const alpha = new Float32Array(N);
  for (let i = 0; i < N; i++) alpha[i] = smooth(0.35, 0.97, mask[i] / 255);

  // 2. Clear the listed gaps by spreading out from each point across velvet only.
  for (const [gx, gy] of gaps) {
    let start = -1;
    for (let r = 0; r < 6 && start < 0; r++)
      for (let y = gy - r; y <= gy + r && start < 0; y++)
        for (let x = gx - r; x <= gx + r && start < 0; x++) if (velvet(y * W + x) > 0.8) start = y * W + x;
    if (start < 0) {
      console.warn(`${slug}: no velvet found at gap ${gx},${gy}`);
      continue;
    }
    const seen = new Set([start]);
    const queue = [start];
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k];
      const v = velvet(i);
      alpha[i] = Math.min(alpha[i], 1 - smooth(0.25, 0.8, v));
      if (v < 0.5) continue;
      for (const j of [i - 1, i + 1, i - W, i + W]) {
        const near = Math.hypot((j % W) - gx, Math.floor(j / W) - gy) < 32;
        if (near && !seen.has(j)) {
          seen.add(j);
          queue.push(j);
        }
      }
    }
  }

  // 3. Remove red light from the edge: borrow colour from the statue just inside it.
  const inside = new Uint8Array(N);
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      const i = y * W + x;
      let ok = alpha[i] > 0.98;
      for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2 && ok; dx++) ok = alpha[i + dy * W + dx] > 0.9;
      inside[i] = ok ? 1 : 0;
    }
  const rgba = Buffer.alloc(N * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let c = [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]];
      if (alpha[i] > 0 && !inside[i]) {
        const sum = [0, 0, 0];
        let total = 0;
        for (let dy = -5; dy <= 5; dy++)
          for (let dx = -5; dx <= 5; dx++) {
            const X = x + dx, Y = y + dy;
            if (X < 0 || Y < 0 || X >= W || Y >= H || !inside[Y * W + X]) continue;
            const w = 1 / (1 + dx * dx + dy * dy);
            for (let k = 0; k < 3; k++) sum[k] += rgb[(Y * W + X) * 3 + k] * w;
            total += w;
          }
        const amount = velvet(i);
        if (total) c = c.map((v, k) => v + (sum[k] / total - v) * amount);
        else alpha[i] *= 1 - amount;
      }
      rgba[i * 4] = c[0];
      rgba[i * 4 + 1] = c[1];
      rgba[i * 4 + 2] = c[2];
      rgba[i * 4 + 3] = Math.round(alpha[i] * 255);
    }

  // 4. Crop to the statue with a small clear border.
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < N; i++)
    if (alpha[i] > 0.1) {
      const x = i % W, y = Math.floor(i / W);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  const pad = 4;
  if (x0 < pad || y0 < pad || x1 > W - 1 - pad || y1 > H - 1 - pad) console.warn(`${slug}: the statue touches the edge of its photo`);
  const box = { left: Math.max(0, x0 - pad), top: Math.max(0, y0 - pad) };
  box.width = Math.min(W, x1 + pad + 1) - box.left;
  box.height = Math.min(H, y1 + pad + 1) - box.top;

  const cut = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract(box).png().toBuffer();
  const widths = [...WIDTHS.filter((w) => w < box.width), box.width];
  await Promise.all(
    widths.flatMap((w) => [
      sharp(cut).resize(w).sharpen({ sigma: 0.7, m1: 0.5, m2: 1.2 }).webp({ quality: 93, alphaQuality: 100, effort: 5 }).toFile(`${OUT}/${slug}-${w}.webp`),
      sharp(cut).resize(w).sharpen({ sigma: 0.7, m1: 0.5, m2: 1.2 }).avif({ quality: 80, effort: 4 }).toFile(`${OUT}/${slug}-${w}.avif`),
    ]),
  );

  // 5. Depth map. Outside the statue it copies the nearest statue depth, so edges do not stretch.
  const dw = 384;
  const dh = Math.round((dw * box.height) / box.width);
  const at = (x, y) => {
    const i = (box.top + Math.min(box.height - 1, Math.floor(((y + 0.5) * box.height) / dh))) * W +
      box.left + Math.min(box.width - 1, Math.floor(((x + 0.5) * box.width) / dw));
    return alpha[i] > 0.9 ? rawDepth[i] : -1;
  };
  let field = new Float32Array(dw * dh);
  for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) field[y * dw + x] = at(x, y);
  const values = field.filter((v) => v >= 0).sort();
  const lo = values[Math.floor(values.length * 0.01)], hi = values[Math.floor(values.length * 0.99)];
  for (let left = true; left; ) {
    left = false;
    const next = field.slice();
    for (let y = 0; y < dh; y++)
      for (let x = 0; x < dw; x++) {
        const i = y * dw + x;
        if (field[i] >= 0) continue;
        let s = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const X = x + dx, Y = y + dy;
            if (X >= 0 && Y >= 0 && X < dw && Y < dh && field[Y * dw + X] >= 0) { s += field[Y * dw + X]; n++; }
          }
        if (n) next[i] = s / n; else left = true;
      }
    field = next;
  }
  const depth = Buffer.from(field.map((v) => Math.min(255, Math.max(0, ((v - lo) / (hi - lo)) * 255))));
  await sharp(depth, { raw: { width: dw, height: dh, channels: 1 } }).blur(2.2).webp({ quality: 90 }).toFile(`${OUT}/${slug}-depth.webp`);

  await writeFile(`${CACHE}/${slug}.json`, JSON.stringify({ width: box.width, height: box.height, widths }, null, 2));
  console.log(`${slug}: ${box.width} x ${box.height}, widths ${widths.join(", ")}`);
}

/** Helper: numbers every spot of velvet left inside a statue, so real gaps can be chosen by eye. */
async function listGaps(slug, { rgb, mask, velvet, W, H }) {
  const N = W * H, seen = new Uint8Array(N), found = [];
  const is = (i) => mask[i] > 90 && velvet(i) > 0.75;
  for (let i = 0; i < N; i++) {
    if (seen[i] || !is(i)) continue;
    const q = [i];
    seen[i] = 1;
    for (let k = 0; k < q.length; k++)
      for (const j of [q[k] - 1, q[k] + 1, q[k] - W, q[k] + W])
        if (j >= 0 && j < N && !seen[j] && is(j)) { seen[j] = 1; q.push(j); }
    if (q.length > 45) found.push({ n: q.length, i: q[q.length >> 1] });
  }
  const top = found.sort((a, b) => b.n - a.n).slice(0, 24);
  const img = sharp(rgb, { raw: { width: W, height: H, channels: 3 } });
  const tiles = await Promise.all(top.map(async ({ i }, k) => {
    const x = i % W, y = Math.floor(i / W);
    const box = { left: Math.max(0, Math.min(W - 80, x - 40)), top: Math.max(0, Math.min(H - 80, y - 40)), width: 80, height: 80 };
    const big = await img.clone().extract(box).resize(200, 200).modulate({ brightness: 1.4 }).png().toBuffer();
    const cx = (x - box.left) * 2.5, cy = (y - box.top) * 2.5;
    const input = await sharp(big).composite([{ input: Buffer.from(`<svg width="200" height="200"><circle cx="${cx}" cy="${cy}" r="5" fill="none" stroke="#0f0" stroke-width="2"/><text x="4" y="24" font-size="22" fill="#fff" stroke="#000" stroke-width=".6">${k}</text></svg>`) }]).png().toBuffer();
    return { input, left: (k % 12) * 204, top: Math.floor(k / 12) * 204 };
  }));
  await sharp({ create: { width: 2448, height: 408, channels: 3, background: "#000" } }).composite(tiles).png().toFile(`${CACHE}/${slug}-gaps.png`);
  console.log(slug, top.map(({ n, i }, k) => `${k}:[${i % W},${Math.floor(i / W)}]x${n}`).join(" "));
}

await mkdir(CACHE, { recursive: true });
await mkdir(OUT, { recursive: true });
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
for (const [slug, config] of Object.entries(STATUES)) {
  if (only.length && !only.includes(slug)) continue;
  const [m, d] = [`${CACHE}/${slug}-mask.png`, `${CACHE}/${slug}-depth.png`];
  if (process.argv.includes("--masks")) { if (!(await exists(m)) || !(await exists(d))) await analyse(config.photo, m, d); console.log(slug, "outline ready"); }
  else await make(slug, config);
}

// The website reads picture sizes from this one file.
if (!process.argv.includes("--masks") && !process.argv.includes("--gaps")) {
  const sizes = {};
  for (const slug of Object.keys(STATUES)) {
    const file = `${CACHE}/${slug}.json`;
    if (await exists(file)) sizes[slug] = { base: `/statues/${slug}`, ...JSON.parse(await readFile(file, "utf8")) };
  }
  await writeFile("content/cutouts.json", JSON.stringify(sizes, null, 1));
}
