// Makes the hero film on the home page: three statues, one after another, each turning slowly.
// It turns the real cut-out photos in 3D. Nothing is drawn or invented, so the turn stays small (ANGLE).
// Run:  npm run turn      Needs Google Chrome on this computer. Safe to run again.
import { spawn } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import http from "node:http";
import ffmpeg from "ffmpeg-static";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { fragmentShader, vertexShader } from "../lib/relief.ts";

/** Short names from content/statues.ts. Thin staffs and swords bend, so choose statues without them. */
const STATUES = ["tara", "buddha", "guru-rinpoche"];
const EACH = 7; // seconds for one statue
const FPS = 30;
/** Degrees each way. Above 14 the edges of a photo start to stretch. */
const ANGLE = 13;
/** The still picture, in seconds. Keep the same number as OPEN in components/HeroVideo.tsx. */
const STILL = 3.6;
/** Where the statue stands: `x` across the picture, `tall` and `foot` as a share of its height. */
const SETS = {
  desktop: { width: 1920, height: 1080, x: 0.64, tall: 0.83, foot: 0.07, rate: 2600 },
  phone: { width: 960, height: 818, x: 0.5, tall: 0.88, foot: 0.06, rate: 1500 },
};

/** In the dark a statue takes the page colour, so no black shape is left behind. */
const light = "vec3 lit = base * uLevel;";
if (!fragmentShader.includes(light)) throw new Error("lib/relief.ts has changed: update `light` in scripts/turn.mjs");
const paint = fragmentShader.replace(light, "vec3 lit = base * uLevel + vec3(18.0, 7.0, 8.0) / 255.0 * (1.0 - uLevel);");

const cutouts = JSON.parse(await readFile("content/cutouts.json"));

/** Depth picture whose edge values are carried past the outline, so the outline does not fray when it turns. */
async function depthOf(slug) {
  const { base, width, height, widths } = cutouts[slug];
  const W = 512;
  const H = Math.round((W * height) / width);
  const read = (file, pick) => pick(sharp(file).resize(W, H, { fit: "fill" })).raw().toBuffer();
  const alpha = await read(`public${base}-${widths.at(-1)}.webp`, (s) => s.ensureAlpha().extractChannel(3));
  const depth = await read(`public${base}-depth.webp`, (s) => s.greyscale());
  const near = (x, y, r, visit) => {
    for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++)
      for (let i = Math.max(0, x - r); i <= Math.min(W - 1, x + r); i++) visit(j * W + i);
  };
  let known = new Uint8Array(W * H);
  let value = Float32Array.from(depth);
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      let inside = 1;
      near(x, y, 2, (p) => void (alpha[p] <= 200 && (inside = 0)));
      known[y * W + x] = inside;
    }
  for (let step = 0; step < 60; step++) {
    const nextKnown = known.slice();
    const nextValue = value.slice();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const at = y * W + x;
        if (known[at]) continue;
        let sum = 0;
        let n = 0;
        near(x, y, 1, (p) => void (known[p] && ((sum += value[p]), n++)));
        if (n) [nextValue[at], nextKnown[at]] = [sum / n, 1];
      }
    [known, value] = [nextKnown, nextValue];
  }
  const out = Buffer.from(value.map((v, i) => Math.round(known[i] ? v : 128)));
  return sharp(out, { raw: { width: W, height: H, channels: 1 } }).blur(2).png().toBuffer();
}

const page = `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}</style>
<script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script>
<script type="module">
import * as THREE from "three";
const { statues, set, EACH, ANGLE, vertexShader, fragmentShader } = await (await fetch("/plan")).json();
const TOTAL = EACH * statues.length, wide = set.width / set.height;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(set.width, set.height);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(20, wide, 0.05, 40);
camera.position.z = 0.5 / Math.tan(Math.PI / 18);
const x = (set.x - 0.5) * wide, y = set.foot + set.tall / 2 - 0.5;
const flat = { transparent: true, depthTest: false, depthWrite: false };

// Dark room, maroon glow behind the statue and a pool of light where it stands. Fades to the page colour at every edge.
const room = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...flat,
  uniforms: { uLevel: { value: 0 }, uAt: { value: new THREE.Vector2(set.x * wide, set.foot) }, uWide: { value: wide }, uTime: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: \`varying vec2 vUv; uniform float uLevel, uWide, uTime; uniform vec2 uAt;
    float noise(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
    void main(){
      vec2 p = vec2(vUv.x * uWide, vUv.y);
      float glow = pow(max(1.0 - length((p - uAt - vec2(0.0, 0.4)) / vec2(0.78, 0.66)), 0.0), 1.35);
      float pool = pow(max(1.0 - length((p - uAt) / vec2(0.44, 0.075)), 0.0), 1.6);
      float edge = smoothstep(0.0, 0.08, vUv.y) * smoothstep(0.0, 0.08, 1.0 - vUv.y) * smoothstep(0.0, 0.05, 1.0 - vUv.x);
      vec3 c = vec3(18.0, 7.0, 8.0) / 255.0;
      c += (vec3(0.30, 0.055, 0.085) * glow * uLevel + vec3(0.34, 0.15, 0.06) * pool * uLevel) * edge;
      gl_FragColor = vec4(c + (noise(gl_FragCoord.xy) - 0.5) / 160.0, 1.0);
    }\` }));
room.frustumCulled = false;
room.renderOrder = 0;
scene.add(room);

// Gold dust. Every speck repeats exactly once per film, so the loop has no jump.
const COUNT = Math.round(110 * wide), place = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT);
let a = 7;
const random = () => (a = (a * 1664525 + 1013904223) % 4294967296) / 4294967296;
for (let i = 0; i < COUNT; i++) { place.set([(random() - 0.5) * 2.2 * wide, random(), (random() - 0.5) * 1.4], i * 3); seed[i] = random(); }
const cloud = new THREE.BufferGeometry();
cloud.setAttribute("position", new THREE.BufferAttribute(place, 3));
cloud.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
const dust = new THREE.Points(cloud, new THREE.ShaderMaterial({ ...flat, blending: THREE.AdditiveBlending,
  uniforms: { uLoop: { value: 0 }, uSize: { value: set.height * 0.019 } },
  vertexShader: \`uniform float uLoop, uSize; attribute float seed; varying float vA;
    void main(){ vec3 p = position; float turn = 6.2831853;
      p.x += sin(turn * (uLoop * (1.0 + floor(seed * 2.0)) + seed)) * 0.04;
      p.y = fract(p.y + uLoop) * 1.3 - 0.65;
      vec4 v = modelViewMatrix * vec4(p, 1.0);
      vA = (0.25 + 0.75 * seed) * (0.6 + 0.4 * sin(turn * (uLoop * 4.0 + seed * 9.0))) * smoothstep(0.65, 0.5, abs(p.y));
      gl_PointSize = uSize * (0.4 + seed) / -v.z; gl_Position = projectionMatrix * v; }\`,
  fragmentShader: "varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.95, 0.72, 0.36) * smoothstep(0.5, 0.0, d) * vA * 0.8, 1.0); }" }));
dust.frustumCulled = false;
dust.renderOrder = 3;
scene.add(dust);

const loader = new THREE.TextureLoader();
const figures = await Promise.all(statues.map(async ({ slug, photo, aspect }) => {
  const [map, depth] = await Promise.all([loader.loadAsync(photo), loader.loadAsync("/depth/" + slug)]);
  map.premultiplyAlpha = true;
  map.anisotropy = 8;
  depth.generateMipmaps = false;
  depth.minFilter = THREE.LinearFilter;
  for (const t of [map, depth]) t.colorSpace = THREE.NoColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 300, 440), new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, premultipliedAlpha: true,
    uniforms: { uMap: { value: map }, uDepth: { value: depth }, uRelief: { value: 0.2 }, uLevel: { value: 0 }, uSweep: { value: 0 }, uPointer: { value: new THREE.Vector2() }, uAspect: { value: aspect } } }));
  mesh.scale.set(set.tall * aspect, set.tall, set.tall);
  mesh.position.set(x, y, 0);
  mesh.renderOrder = 2;
  scene.add(mesh);
  return mesh;
}));
const ramp = (from, to, v) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
window.frame = (time) => {
  let light = 0;
  figures.forEach((mesh, i) => {
    const t = time - i * EACH;
    // Fully dark before the next statue is lit, so two faces never mix.
    const level = ramp(0.35, 1.9, t) * (1 - ramp(EACH - 1.5, EACH - 0.25, t));
    mesh.visible = level > 0.001;
    mesh.rotation.y = THREE.MathUtils.degToRad(ANGLE * (2 * t / EACH - 1));
    mesh.material.uniforms.uLevel.value = level;
    mesh.material.uniforms.uSweep.value = ramp(1.4, EACH - 1.4, t);
    light = Math.max(light, level);
  });
  room.material.uniforms.uLevel.value = light;
  room.material.uniforms.uTime.value = time % 1;
  dust.material.uniforms.uLoop.value = time / TOTAL;
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL("image/jpeg", 0.98).slice(23);
};
window.ready = true;
</script>`;

const depths = Object.fromEntries(await Promise.all(STATUES.map(async (s) => [s, await depthOf(s)])));
let set;
const send = async (url) => {
  if (url === "/") return ["text/html", page];
  if (url === "/plan") {
    const statues = STATUES.map((slug) => ({ slug, photo: `${cutouts[slug].base}-${cutouts[slug].widths.at(-1)}.webp`, aspect: cutouts[slug].width / cutouts[slug].height }));
    return ["application/json", JSON.stringify({ statues, set, EACH, ANGLE, vertexShader, fragmentShader: paint })];
  }
  if (url.startsWith("/depth/")) return ["image/png", depths[url.slice(7)]];
  if (url.startsWith("/three/")) return ["text/javascript", await readFile(`node_modules/three/build/${url.slice(7)}`)];
  return ["image/webp", await readFile(`public${url}`)];
};
const server = http.createServer((req, res) =>
  send(req.url).then(([type, body]) => res.writeHead(200, { "content-type": type }).end(body), () => res.writeHead(404).end()),
);
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-gpu"] });
const only = process.argv[2];
try {
  for (const [name, size] of Object.entries(SETS).filter(([n]) => !only || n === only)) {
    set = size;
    const tab = await browser.newPage({ viewport: { width: size.width, height: size.height } });
    await tab.goto(`http://127.0.0.1:${server.address().port}/`);
    await tab.waitForFunction(() => window.ready);
    const shot = async (t) => Buffer.from(await tab.evaluate((time) => window.frame(time), t), "base64");
    const file = `public/hero/${name}.mp4`;
    const film = spawn(ffmpeg, [
      "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-an",
      "-vf", "scale=in_range=full:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", `${size.rate}k`, "-bufsize", `${size.rate * 2}k`,
      "-aq-mode", "3", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", file,
    ], { stdio: ["pipe", "inherit", "inherit"] });
    const saved = new Promise((done, fail) => film.on("close", (code) => (code ? fail(new Error(`ffmpeg stopped with ${code}`)) : done())));
    for (let i = 0; i < EACH * STATUES.length * FPS; i++) {
      if (!film.stdin.write(await shot(i / FPS))) await new Promise((next) => film.stdin.once("drain", next));
    }
    film.stdin.end();
    await saved;
    const still = await shot(STILL);
    await sharp(still).webp({ quality: 84 }).toFile(`public/hero/${name}.webp`);
    await sharp(still).avif({ quality: 66 }).toFile(`public/hero/${name}.avif`);
    console.log(`${name}: ${((await stat(file)).size / 1e6).toFixed(1)} MB`);
    await tab.close();
  }
} finally {
  await browser.close();
  server.close();
}
