/**
 * Build the Strymiq Netflix-style wordmark + S icon from Anton glyph paths.
 * Uses a custom command serializer (opentype.js toPathData emits NaN for some values).
 * Usage: bun run .logo-work/build-wordmark.ts
 */
import opentype from "opentype.js";
import { readFileSync, writeFileSync } from "node:fs";

const WORK = new URL(".", import.meta.url).pathname;
const font = opentype.parse(readFileSync(`${WORK}Anton-Regular.ttf`, "buffer"));

// ---- metrics ----
const upem = font.unitsPerEm as number;
const os2 = font.tables.os2 as { sCapHeight?: number };
const capUnits = os2.sCapHeight && os2.sCapHeight > 0 ? os2.sCapHeight : upem * 0.72;
const CAP = 100; // cap height in output units
const scale = CAP / capUnits;
const fontSize = upem * scale;

type Cmd = { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number };

/** Deterministic serializer — no caching, no optimization, no NaN. */
function cmdsToD(cmds: Cmd[], decimals = 2): string {
  const f = (v: number) => {
    const r = Number(v.toFixed(decimals));
    return String(r);
  };
  const parts: string[] = [];
  for (const c of cmds) {
    if (c.type === "M") parts.push(`M${f(c.x!)} ${f(c.y!)}`);
    else if (c.type === "L") parts.push(`L${f(c.x!)} ${f(c.y!)}`);
    else if (c.type === "Q") parts.push(`Q${f(c.x1!)} ${f(c.y1!)} ${f(c.x!)} ${f(c.y!)}`);
    else if (c.type === "C") parts.push(`C${f(c.x1!)} ${f(c.y1!)} ${f(c.x2!)} ${f(c.y2!)} ${f(c.x!)} ${f(c.y!)}`);
    else if (c.type === "Z") parts.push("Z");
  }
  return parts.join("");
}

/** Bounding box of rendered path commands (output units). */
function cmdsBBox(cmds: Cmd[]) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  const add = (x?: number, y?: number) => {
    if (x === undefined || y === undefined) return;
    x1 = Math.min(x1, x); x2 = Math.max(x2, x);
    y1 = Math.min(y1, y); y2 = Math.max(y2, y);
  };
  for (const c of cmds) {
    add(c.x, c.y); add(c.x1, c.y1); add(c.x2, c.y2);
  }
  return { x1, y1, x2, y2 };
}

// ---- wordmark: STRYMIQ, native Anton letterforms incl. its proper Q tail ----
const word = "STRYMIQ";
const TRACK = 12; // extra gap between letters (output units) — air for small sizes
let x = 0;
const parts: string[] = [];
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

for (const ch of word) {
  const p = font.getPath(ch, x, CAP, fontSize);
  const bb = cmdsBBox(p.commands as Cmd[]);
  minX = Math.min(minX, bb.x1); maxX = Math.max(maxX, bb.x2);
  minY = Math.min(minY, bb.y1); maxY = Math.max(maxY, bb.y2);
  parts.push(cmdsToD(p.commands as Cmd[]));
  x += font.getAdvanceWidth(ch, fontSize) + TRACK;
}

const wmW = (maxX - minX).toFixed(1);
const wmH = (maxY - minY).toFixed(1);
const wordmark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX.toFixed(1)} ${minY.toFixed(1)} ${wmW} ${wmH}" role="img" aria-label="STRYMIQ">
  <defs>
    <linearGradient id="sq-wm" x1="0" y1="0" x2="1" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#A78BFA"/>
      <stop offset="0.45" stop-color="#7C3AED"/>
      <stop offset="1" stop-color="#C084FC"/>
    </linearGradient>
  </defs>
  <g fill="url(#sq-wm)">
    ${parts.map((d) => `<path d="${d}"/>`).join("\n    ")}
  </g>
</svg>
`;
writeFileSync(`${WORK}wordmark.svg`, wordmark);
console.log(`wordmark.svg: ${wordmark.length}B, viewBox ${wmW}x${wmH}, letters laid at fontSize ${fontSize.toFixed(1)}`);

// ---- S icon (Netflix-N style): Anton S on dark tile ----
const sGlyph = font.charToGlyph("S");
const sBB = sGlyph.getBoundingBox();
const sHUnits = sBB.y2 - sBB.y1;
const INK_H = 300; // target ink height on 512 tile
const iconScale = INK_H / (sHUnits * scale);
const sP = font.getPath("S", 0, CAP, fontSize * iconScale);
const sInk = cmdsBBox(sP.commands as Cmd[]);
const inkW = sInk.x2 - sInk.x1;
const inkH = sInk.y2 - sInk.y1;
const sD = cmdsToD(sP.commands as Cmd[]);
const tx = (512 - inkW) / 2 - sInk.x1;
const ty = (512 - inkH) / 2 - sInk.y1;

const iconTmpl = (rx: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Strymiq logo — bold S">
  <defs>
    <linearGradient id="sq-tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#221748"/>
      <stop offset="0.5" stop-color="#150F30"/>
      <stop offset="1" stop-color="#0B0F19"/>
    </linearGradient>
    <linearGradient id="sq-s" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#A78BFA"/>
      <stop offset="0.45" stop-color="#7C3AED"/>
      <stop offset="1" stop-color="#C084FC"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="500" height="500" rx="${rx}" fill="url(#sq-tile)"/>
  <path transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})" fill="url(#sq-s)" d="${sD}"/>
</svg>
`;
writeFileSync(`${WORK}icon-s.svg`, iconTmpl(118));
console.log(`icon-s.svg written; S ink ${inkW.toFixed(1)}x${inkH.toFixed(1)} at translate(${tx.toFixed(1)},${ty.toFixed(1)})`);
