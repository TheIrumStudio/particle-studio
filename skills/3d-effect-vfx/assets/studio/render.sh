#!/bin/bash
# Usage: bash render.sh OUTPUT_DIR [proof|movie|single] [tide|eclipse|lotus|all] [time] [view]
set -euo pipefail
root="$(cd "$(dirname "$0")" && pwd)"
out="${1:-out}"
task="${2:-proof}"
pick="${3:-all}"
case "$pick" in all|tide|eclipse|lotus) ;; *) echo "Unknown scene" >&2; exit 1;; esac
case "$task" in proof|movie|single|web) ;; *) echo "Unknown output" >&2; exit 1;; esac
node "$root/src/pack.mjs" "$out" "$pick"
if [[ "$task" == web ]]; then exit 0; fi
cd "$out"
clang++ -std=c++17 -O3 "$root/src/render.cpp" -framework OpenGL -o .build/render
names=(none tide eclipse lotus)
peaks=(0 2.64 2.51 2.83)
for id in 1 2 3; do
  name="${names[id]}"
  if [[ "$pick" != all && "$pick" != "$name" ]]; then continue; fi
  if [[ "$task" == movie ]]; then
    .build/render 1920 1080 0 60 300 0 2 1 "$id" | ffmpeg -loglevel error -y -f rawvideo -pixel_format rgba -video_size 1920x1080 -framerate 60 -i - -an -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart -c:v libx264 -crf 15 -preset fast "$name.mp4"
  elif [[ "$task" == proof ]]; then
    .build/render 640 360 .42 2 9 0 1 1 "$id" | ffmpeg -loglevel error -y -f rawvideo -pixel_format rgba -video_size 640x360 -framerate 2 -i - -vf "tile=3x3" -frames:v 1 ".build/$name-sheet.png"
  fi
  .build/render 1920 1080 "${4:-${peaks[id]}}" 60 1 "${5:-0}" 2 1 "$id" | ffmpeg -loglevel error -y -f rawvideo -pixel_format rgba -video_size 1920x1080 -i - -frames:v 1 "$name.png"
done
if [[ "$pick" == all && "$task" == movie ]]; then
  printf "file 'tide.mp4'\nfile 'eclipse.mp4'\nfile 'lotus.mp4'\n" > .reel-list.txt
  ffmpeg -v error -y -f concat -safe 1 -i .reel-list.txt -c copy -movflags +faststart Reel.mp4
fi
