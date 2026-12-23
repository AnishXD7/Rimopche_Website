// Runs by itself after "npm run build".
// On Windows, Next.js saves some preload files in folders (__next.craft/__PAGE__.txt),
// but the website asks for one flat name (__next.craft.__PAGE__.txt). This moves them.
import { readdir, rename, rmdir } from "node:fs/promises";
import path from "node:path";

let moved = 0;
async function flatten(dir, home, prefix) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const from = path.join(dir, e.name);
    if (e.isDirectory()) await flatten(from, home, `${prefix}.${e.name}`);
    else {
      await rename(from, path.join(home, `${prefix}.${e.name}`));
      moved++;
    }
  }
  await rmdir(dir);
}
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "_next") continue;
    const next = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) await flatten(next, dir, e.name);
    else await walk(next);
  }
}
await walk("out");
console.log(`Preload files corrected: ${moved}`);
