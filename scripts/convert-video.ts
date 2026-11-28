/**
 * scripts/convert-video.ts — FFmpeg → HLS VOD pack (local, one-time).
 *
 * Usage:
 *   bun run convert:video -- input.mp4 movies/my-film/
 *
 * - Validates the input with ffprobe before converting.
 * - H.264 + AAC, 6s segments, VOD playlist (broad browser compatibility).
 * - Refuses to overwrite an existing pack without --force.
 * - Prints duration/dimensions/codecs for the ingestion CLI.
 *
 * FFmpeg runs on YOUR machine — this app never runs an FFmpeg server.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";

function die(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const positional = args.filter((a) => !a.startsWith("--"));
const input = positional[0];
const outDir = positional[1];

if (!input || !outDir) {
  console.log("Usage: bun run convert:video -- <input.(mp4|mkv|mov)> <output-dir> [--force]");
  process.exit(1);
}
if (!existsSync(input)) die(`Input file not found: ${input}`);

function ffprobeJson(file: string): Record<string, unknown> {
  const res = spawnSync(
    "ffprobe",
    ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file],
    { encoding: "utf8" },
  );
  if (res.status !== 0) die(`ffprobe failed: ${res.stderr?.trim() || "unknown error"}`);
  return JSON.parse(res.stdout) as Record<string, unknown>;
}

const probe = ffprobeJson(input);
const streams = (probe.streams ?? []) as Array<{ codec_type?: string; codec_name?: string; width?: number; height?: number }>;
const videoStream = streams.find((s) => s.codec_type === "video");
const audioStream = streams.find((s) => s.codec_type === "audio");
if (!videoStream) die("Input has no video stream — not a video file.");
const duration = Math.round(Number((probe.format as { duration?: string } | undefined)?.duration ?? 0));

console.log(
  `Input OK: ${videoStream.width}x${videoStream.height}, ` +
    `${duration}s, video=${videoStream.codec_name}, audio=${audioStream?.codec_name ?? "none"}`,
);

const manifest = path.join(outDir, "index.m3u8");
if (existsSync(manifest) && !force) {
  die(`Output pack already exists at ${manifest} — pass --force to overwrite.`);
}
mkdirSync(outDir, { recursive: true });

const segmentFile = path.join(outDir, "segment_%03d.ts").replaceAll("\\", "/");
const manifestFile = manifest.replaceAll("\\", "/");

// Plan reference command: libx264 + aac, hls_time 6, VOD playlist.
const ffmpegArgs = [
  "-y",
  "-i",
  input,
  "-c:v",
  "libx264",
  "-preset",
  "veryfast",
  "-pix_fmt",
  "yuv420p",
  ...(audioStream ? ["-c:a", "aac", "-b:a", "128k"] : ["-an"]),
  "-hls_time",
  "6",
  "-hls_playlist_type",
  "vod",
  "-hls_segment_filename",
  segmentFile,
  manifestFile,
];

console.log("Converting (this can take a while)…");
const res = spawnSync("ffmpeg", ffmpegArgs, { encoding: "utf8" });
if (res.status !== 0) die(`ffmpeg failed:\n${res.stderr?.split("\n").slice(-12).join("\n")}`);

if (!existsSync(manifest)) die("ffmpeg reported success but no playlist was written.");
const packSize = spawnSync("du", ["-sh", outDir], { encoding: "utf8" }).stdout.trim();

console.log(`\n✔ HLS pack written to ${outDir} (${packSize.split("\t")[0]})`);
console.log(`  manifest : ${manifest}`);
console.log(`  duration : ${duration}s  (expected ~${Math.ceil(duration / 6)} segments of 6s)`);
console.log(`  size     : ${statSync(manifest).size} bytes playlist + segments`);
console.log(`\nNext: bun run validate:video -- ${outDir}`);
