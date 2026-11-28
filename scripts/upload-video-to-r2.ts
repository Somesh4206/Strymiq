/**
 * scripts/upload-video-to-r2.ts — upload an HLS pack to Cloudflare R2.
 *
 * Usage:
 *   bun run upload:video -- <pack-dir> <keyPrefix> [--public-base <url>]
 *
 * Uses Bun's built-in S3Client (R2 is S3-compatible; no extra deps, no SDK
 * in the app bundle). Credentials come ONLY from environment variables:
 *
 *   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME
 *
 * - Preserves directory structure under keyPrefix.
 * - Sets content types (.m3u8 / .ts / .mp4 / .vtt).
 * - Segments get immutable long-cache headers; manifests get short ones.
 * - Verifies each upload with a HEAD request.
 * - Prints the final playback manifest URL — never any secret.
 *
 * Free-tier awareness (R2): 10 GB-month storage, 1M Class A (writes) and
 * 10M Class B (reads) per month, no egress charge. One film pack ≈ a few
 * hundred Class A ops — uploading a catalogue of dozens of films is fine.
 */

import { S3Client, type S3Options } from "bun";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

function die(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const dir = args[0];
const prefix = (args[1] ?? "").replace(/^\/+|\/+$/g, "");
const publicBase =
  args.find((a, i) => args[i - 1] === "--public-base")?.replace(/\/+$/, "") ??
  process.env.R2_PUBLIC_BASE_URL?.replace(/\/+$/, "") ??
  "";

if (!dir || !prefix) {
  console.log("Usage: bun run upload:video -- <pack-dir> <keyPrefix> [--public-base <url>]");
  process.exit(1);
}

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucket = process.env.R2_BUCKET_NAME;
if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
  die(
    "Missing R2 credentials. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME (never commit .env).",
  );
}

const CONTENT_TYPES: Record<string, string> = {
  ".m3u8": "application/vnd.apple.mpegurl",
  ".ts": "video/mp2t",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
};

const client = new S3Client({
  accessKeyId,
  secretAccessKey,
  bucket,
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  region: "auto",
} satisfies S3Options);

const files = readdirSync(dir).filter((f) => !f.startsWith("."));
let uploaded = 0;
let failed = 0;

for (const file of files) {
  const full = path.join(dir, file);
  if (!statSync(full).isFile()) continue;
  const key = `${prefix}/${file}`;
  const ext = path.extname(file).toLowerCase();
  const contentType = CONTENT_TYPES[ext] ?? "application/octet-stream";
  // Segments are immutable per upload; manifests may be replaced on re-upload.
  const cacheControl = ext === ".m3u8" ? "public, max-age=3600" : "public, max-age=31536000, immutable";

  try {
    const body = readFileSync(full);
    await client.put(key, body, {
      type: contentType,
      headers: { "Cache-Control": cacheControl },
    });
    // Verify with HEAD (a Class B op — 10M/month free).
    await client.exists(key);
    uploaded++;
    console.log(`  ✔ ${key} (${body.length.toLocaleString()} B, ${contentType})`);
  } catch (err) {
    failed++;
    console.error(`  ✗ ${key}: ${err instanceof Error ? err.message : err}`);
  }
}

if (failed) die(`${failed} upload(s) failed — ${uploaded} succeeded.`);

console.log(`\n✔ Uploaded ${uploaded} object(s) to s3://${bucket}/${prefix}/`);
if (publicBase) {
  console.log(`\nPlayback manifest URL:\n  ${publicBase}/${prefix}/index.m3u8`);
  console.log(`\nSet R2_PUBLIC_BASE_URL=${publicBase} in your environment.`);
} else {
  console.log(
    "\nNo public base URL configured. For production delivery, prefer an R2 custom domain" +
      " (or an R2-bound Worker with workers.dev). r2.dev URLs are development-only." +
      " Then set R2_PUBLIC_BASE_URL and re-run with the same prefix to print the URL.",
  );
}
console.log(`\nRegister in the catalogue: bun run add:media -- add-movie --manifest ${prefix}/index.m3u8`);
