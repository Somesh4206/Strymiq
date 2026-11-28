/**
 * Render the Strymiq production logo (Signal Eye) into all public/ assets.
 * Source of truth: .logo-work/logo-prod.svg
 * Usage: bun run .logo-work/render.ts
 */
import sharp from "sharp";
import { readFileSync } from "node:fs";

const WORK = new URL(".", import.meta.url).pathname; // .logo-work/
const PUB = `${WORK}../public/`;
const svg = readFileSync(`${WORK}logo-prod.svg`, "utf-8");
const square = svg.replace('rx="118"', 'rx="0"'); // full-bleed variant (maskable / apple)

async function render(input: string, size: number, out: string) {
  await sharp(Buffer.from(input), { density: 144 })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9, palette: false })
    .toFile(out);
  console.log("rendered", out);
}

// Review copies (kept out of public/)
await render(svg, 1024, `${WORK}preview-1024.png`);
await render(svg, 64, `${WORK}preview-64.png`);
await render(square, 512, `${WORK}preview-square-512.png`);

// PWA icons
await render(svg, 192, `${PUB}icons/icon-192.png`); // purpose: any
await render(svg, 512, `${PUB}icons/icon-512.png`); // purpose: any
await render(square, 512, `${PUB}icons/icon-512-maskable.png`); // purpose: maskable
await render(square, 180, `${PUB}icons/apple-touch-icon.png`); // iOS home screen

console.log("production assets done");
