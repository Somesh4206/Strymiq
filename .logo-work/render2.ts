/**
 * Render Strymiq logo assets (Netflix-style wordmark + S icon) for review.
 * Usage: bun run .logo-work/render2.ts
 */
import sharp from "sharp";
import { readFileSync } from "node:fs";

const WORK = new URL(".", import.meta.url).pathname; // .logo-work/

const wordmark = readFileSync(`${WORK}wordmark.svg`, "utf-8");
const icon = readFileSync(`${WORK}icon-s.svg`, "utf-8");
const iconSquare = icon.replace('rx="118"', 'rx="0"');

async function render(input: string, width: number, height: number | null, out: string) {
  let p = sharp(Buffer.from(input), { density: 200 });
  if (height) p = p.resize(width, height, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } });
  else p = p.resize({ width, background: { r: 0, g: 0, b: 0, alpha: 0 } });
  await p.png().toFile(out);
  console.log("rendered", out);
}

// Wordmark reviews: large + header height (28px) + auth height
await render(wordmark, 1400, 300, `${WORK}wm-preview-large.png`);
await render(wordmark, 131, 28, `${WORK}wm-preview-28.png`);
// Icon reviews: 1024 detail + 32px header size + 16px favicon size
await render(icon, 1024, 1024, `${WORK}icon-preview-1024.png`);
await render(icon, 64, 64, `${WORK}icon-preview-64.png`);
await render(icon, 16, 16, `${WORK}icon-preview-16.png`);
console.log("done");
