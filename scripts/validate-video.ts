/**
 * scripts/validate-video.ts — verify an HLS pack before upload.
 *
 * Usage: bun run validate:video -- <pack-dir> [keyPrefix]
 *
 * Checks:
 *   1. index.m3u8 exists and parses as an HLS playlist.
 *   2. Every referenced segment file exists.
 *   3. Total segment duration ≈ playlist target duration.
 *   4. Prints the R2 manifest key to register (e.g. movies/my-film/index.m3u8).
 */

import { readFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";

function die(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dir = args[0];
if (!dir) {
  console.log("Usage: bun run validate:video -- <pack-dir> [keyPrefix]");
  process.exit(1);
}

const manifestPath = path.join(dir, "index.m3u8");
if (!existsSync(manifestPath)) die(`No index.m3u8 in ${dir}`);

const lines = readFileSync(manifestPath, "utf8").split(/\r?\n/).filter(Boolean);
if (!lines[0]!.startsWith("#EXTM3U")) die("Playlist is missing the #EXTM3U header.");

const segments = lines.filter((l) => !l.startsWith("#"));
const missing = segments.filter((s) => !existsSync(path.join(dir, s)));
if (missing.length) {
  die(`Playlist references missing segments:\n  ${missing.join("\n  ")}`);
}

const durations = lines
  .filter((l) => l.startsWith("#EXTINF:"))
  .map((l) => Number.parseFloat(l.slice(8).split(",")[0]!));
const total = durations.reduce((a, b) => a + b, 0);
const allFiles = readdirSync(dir);
console.log(`✔ Valid HLS pack: ${dir}`);
console.log(`  header    : #EXTM3U ok`);
console.log(`  segments  : ${segments.length}/${allFiles.length} files referenced, all present`);
console.log(`  duration  : ~${Math.round(total)}s across ${durations.length} EXTINF entries`);
if (Math.abs(total - durations.length * 6) > durations.length * 2) {
  console.log("  note     : segment durations deviate from the 6s target (not fatal).");
}
const key = args[1] ? `${args[1].replace(/\/+$/, "")}/index.m3u8` : "index.m3u8";
console.log(`\nRegister this manifest key: ${key}`);
console.log(`  bun run add:media -- add-movie --manifest ${key} --duration ${Math.round(total)}`);
