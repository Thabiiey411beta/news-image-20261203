// news-image-20261203 — the day's news of Thursday 3 December 2026 in one image.
// The front page is drawn from stories.json by the template v5 renderer;
// this program only ships the finished PNG, byte for byte, to the output dir.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const out = join(outDir, "entry.png");

const buf = readFileSync(src);
if (buf.length > 1048576) {
  throw new Error(`entry.png is ${buf.length} bytes, over the 1 MiB limit`);
}
if (buf.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
  throw new Error("entry.png is not a PNG");
}
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}
const tail = buf.subarray(buf.length - 12);
if (tail.readUInt32BE(0) !== 0 || tail.subarray(4, 8).toString("ascii") !== "IEND") {
  throw new Error("entry.png has no IEND trailer");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(out, buf);
const back = readFileSync(out);
if (!back.equals(buf)) {
  throw new Error("output differs from entry.png");
}
console.log(`wrote ${out} (${buf.length} bytes, 1024x1024)`);
