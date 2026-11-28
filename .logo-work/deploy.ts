/**
 * Deploy Strymiq production branding (Netflix-style wordmark + S icon).
 * Usage: bun run .logo-work/deploy.ts
 */
import sharp from "sharp";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";

const WORK = new URL(".", import.meta.url).pathname; // .logo-work/
const PUB = `${WORK}../public/`;

const icon = readFileSync(`${WORK}icon-s.svg`, "utf-8");
const wordmark = readFileSync(`${WORK}wordmark.svg`, "utf-8");
const iconSquare = icon.replace('rx="118"', 'rx="0"'); // full-bleed for maskable/apple

async function render(input: string, size: number, out: string) {
  await sharp(Buffer.from(input), { density: 144 })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log("rendered", out);
}

// App icon (favicon + PWA + compact square uses)
copyFileSync(`${WORK}icon-s.svg`, `${PUB}logo.svg`);
console.log("copied icon-s.svg -> public/logo.svg");

// Netflix-style wordmark (header, footer, auth)
copyFileSync(`${WORK}wordmark.svg`, `${PUB}logo-wordmark.svg`);
console.log("copied wordmark.svg -> public/logo-wordmark.svg");

// PWA icons from the S tile
await render(icon, 192, `${PUB}icons/icon-192.png`); // purpose: any
await render(icon, 512, `${PUB}icons/icon-512.png`); // purpose: any
await render(iconSquare, 512, `${PUB}icons/icon-512-maskable.png`); // purpose: maskable
await render(iconSquare, 180, `${PUB}icons/apple-touch-icon.png`); // iOS home screen
console.log("production assets deployed");
