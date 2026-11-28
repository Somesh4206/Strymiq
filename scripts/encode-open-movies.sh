#!/bin/bash
# scripts/encode-open-movies.sh — one-time local HLS pack build for the
# Blender Foundation open movies (CC BY licensed).
#
# Downloads the official releases from download.blender.org (if not already
# present in demo-videos/) and packs them — plus a ~112s trailer cut with
# fade in/out — into public/hls/movies/<slug>/ using the same FFmpeg→HLS VOD
# pipeline as scripts/convert-video.ts. The resulting packs are seeded into
# the catalogue by scripts/seed-public-domain.ts (bun run seed:movies).
#
# Usage: bash scripts/encode-open-movies.sh
set -e
cd "$(dirname "$0")/.."

V="demo-videos"
mkdir -p "$V"

fetch () {
  local out="$1" url="$2"
  if [ ! -s "$V/$out" ]; then
    echo "Downloading $out…"
    curl -sL --max-time 500 -o "$V/$out" "$url"
  fi
}

fetch BBB.zip "https://download.blender.org/peach/bigbuckbunny_movies/BigBuckBunny_640x360.m4v.zip"
fetch Sintel.zip "https://download.blender.org/durian/movies/Sintel.2010.720p.mkv.zip"
fetch ToS.mov "https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov"
fetch ED.avi "https://download.blender.org/ED/ED_1024.avi"

[ -f "$V/BBB-extracted/BigBuckBunny_640x360.m4v" ] || unzip -o "$V/BBB.zip" -d "$V/BBB-extracted" >/dev/null
[ -f "$V/Sintel-extracted/Sintel.2010.720p.mkv" ] || unzip -o "$V/Sintel.zip" -d "$V/Sintel-extracted" >/dev/null

encode_main () {
  local in="$1" slug="$2"
  mkdir -p "public/hls/movies/$slug"
  (cd "public/hls/movies/$slug" && ffmpeg -y -i "../../..//$in" \
    -vf "scale='min(854,iw)':-2" -c:v libx264 -preset superfast -b:v 850k -maxrate 950k -bufsize 1700k \
    -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 \
    -hls_time 6 -hls_playlist_type vod -hls_segment_filename "segment_%04d.ts" index.m3u8 \
    2>/dev/null && echo "MAIN $slug ok")
}

encode_trailer () {
  local in="$1" slug="$2"
  mkdir -p "public/hls/movies/$slug/trailer"
  (cd "public/hls/movies/$slug/trailer" && ffmpeg -y -ss 0 -t 112 -i "../../../../$in" \
    -vf "scale='min(854,iw)':-2,fade=t=in:st=0:d=0.7,fade=t=out:st=109.5:d=2.5" \
    -c:v libx264 -preset superfast -b:v 700k -maxrate 800k -bufsize 1400k \
    -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 \
    -hls_time 4 -hls_playlist_type vod -hls_segment_filename "segment_%04d.ts" index.m3u8 \
    2>/dev/null && echo "TRAILER $slug ok")
}

encode_main "$V/BBB-extracted/BigBuckBunny_640x360.m4v" "big-buck-bunny" &
encode_main "$V/Sintel-extracted/Sintel.2010.720p.mkv" "sintel" &
encode_main "$V/ToS.mov" "tears-of-steel" &
encode_main "$V/ED.avi" "elephants-dream" &
wait

encode_trailer "$V/BBB-extracted/BigBuckBunny_640x360.m4v" "big-buck-bunny" &
encode_trailer "$V/Sintel-extracted/Sintel.2010.720p.mkv" "sintel" &
encode_trailer "$V/ToS.mov" "tears-of-steel" &
encode_trailer "$V/ED.avi" "elephants-dream" &
wait

echo "All HLS packs ready — run: bun run seed:movies"
