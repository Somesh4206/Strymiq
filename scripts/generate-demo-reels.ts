/**
 * scripts/generate-demo-reels.ts — reproducible local demo content.
 *
 * Generates two short, project-owned films with FFmpeg and packs them as
 * HLS under public/hls/movies/… (the documented development delivery path
 * for the R2 provider). No external content, no rights ambiguity.
 *
 * Run: bun run demo:reels   (then bun run seed:movies)
 */

import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

function run(cmd: string, args: string[], label: string) {
  const res = spawnSync(cmd, args, { encoding: "utf8" });
  if (res.status !== 0) {
    console.error(`✗ ${label} failed:\n${res.stderr?.split("\n").slice(-8).join("\n")}`);
    process.exit(1);
  }
  console.log(`✔ ${label}`);
}

const packs = [
  {
    dir: "public/hls/movies/calibration-reel",
    video: "testsrc2=size=1280x720:rate=24:duration=180",
    audio: "sine=frequency=440:duration=180",
  },
  {
    dir: "public/hls/movies/signal-test",
    video: "smptebars=size=1280x720:rate=24:duration=120",
    audio: "sine=frequency=440:duration=120",
  },
];

for (const pack of packs) {
  mkdirSync(pack.dir, { recursive: true });
  run(
    "ffmpeg",
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      pack.video,
      "-f",
      "lavfi",
      "-i",
      pack.audio,
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-shortest",
      "-hls_time",
      "6",
      "-hls_playlist_type",
      "vod",
      "-hls_segment_filename",
      `${pack.dir}/segment_%03d.ts`,
      `${pack.dir}/index.m3u8`,
    ],
    `HLS pack → ${pack.dir}`,
  );
}

console.log("\nDemo reels ready. Next: bun run seed:movies");
