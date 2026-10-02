#!/usr/bin/env bash
# Encode one LICENSED master clip into the landing's scene-video renditions
# (docs/operations/landing-video-assets.md · design/landing/DIRECTION.md §10).
#
#   scripts/landing-encode-video.sh <master.mov|mp4> <scene-id> [focal-x 0..1 = 0.5] [start-seconds = 0] [duration-seconds = 8]
#
# Writes to apps/web/public/zenith/landing/video/:
#   <scene>-1920.mp4   H.264 High, 1920×1080, CRF 24, +faststart, no audio, 2 s GOP
#   <scene>-1920.webm  VP9, CRF 34, no audio
#   <scene>-720x1280.mp4 / .webm   dedicated portrait crop around the focal point, lower bitrate
#   <scene>-1920.avif / <scene>-720x1280.avif   poster stills (first frame of the loop)
# and prints the SCENE_VIDEOS entry to paste into apps/web/lib/landing/scene-journey.ts —
# which still needs the licence record (source, terms, reference, date) before it plays.
#
# Never run this on footage whose commercial rights are not established.
set -euo pipefail

master="${1:?master clip}"
scene="${2:?scene id (run, ride, mtb, football, court, tennis, swim, row, fight, bjj, lift, summit)}"
fx="${3:-0.5}"
start="${4:-0}"
dur="${5:-8}"
case "$scene" in run|ride|mtb|football|court|tennis|swim|row|fight|bjj|lift|summit) ;; *) echo "unknown scene: $scene" >&2; exit 2 ;; esac

root="$(cd "$(dirname "$0")/.." && pwd)"
out="${OUT_DIR:-$root/apps/web/public/zenith/landing/video}"
mkdir -p "$out"
fps=24
gop=$((fps * 2))
trim=(-ss "$start" -t "$dur")
desk="scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=$fps,format=yuv420p"
# portrait: crop a 9:16 window centred on the focal point, then scale
mob="crop='min(iw,ih*9/16)':ih:'(iw-min(iw,ih*9/16))*$fx':0,scale=720:1280,fps=$fps,format=yuv420p"

ffmpeg -hide_banner -loglevel error -y "${trim[@]}" -i "$master" -an -vf "$desk" -c:v libx264 -profile:v high -preset slow -crf 24 -g $gop -keyint_min $gop -movflags +faststart "$out/$scene-1920.mp4"
ffmpeg -hide_banner -loglevel error -y "${trim[@]}" -i "$master" -an -vf "$desk" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -g $gop "$out/$scene-1920.webm"
ffmpeg -hide_banner -loglevel error -y "${trim[@]}" -i "$master" -an -vf "$mob" -c:v libx264 -profile:v high -preset slow -crf 27 -g $gop -keyint_min $gop -movflags +faststart "$out/$scene-720x1280.mp4"
ffmpeg -hide_banner -loglevel error -y "${trim[@]}" -i "$master" -an -vf "$mob" -c:v libvpx-vp9 -crf 37 -b:v 0 -row-mt 1 -g $gop "$out/$scene-720x1280.webm"
ffmpeg -hide_banner -loglevel error -y -ss "$start" -i "$master" -frames:v 1 -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080" -c:v libaom-av1 -still-picture 1 -crf 32 "$out/$scene-1920.avif"
ffmpeg -hide_banner -loglevel error -y -ss "$start" -i "$master" -frames:v 1 -vf "crop='min(iw,ih*9/16)':ih:'(iw-min(iw,ih*9/16))*$fx':0,scale=720:1280" -c:v libaom-av1 -still-picture 1 -crf 34 "$out/$scene-720x1280.avif"

echo "── sizes"
for f in "$out/$scene"-*; do printf "%8d KB  %s\n" $(( $(stat -c %s "$f") / 1024 )) "${f#$root/}"; done
for f in "$out/$scene-1920.mp4" "$out/$scene-720x1280.mp4"; do
  ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$f" | grep -q audio && { echo "audio track found in $f" >&2; exit 3; }
done
cat <<EOF
── paste into SCENE_VIDEOS (apps/web/lib/landing/scene-journey.ts) and complete the licence record:
  $scene: {
    desktop: { mp4: "/zenith/landing/video/$scene-1920.mp4", webm: "/zenith/landing/video/$scene-1920.webm", width: 1920, height: 1080 },
    mobile: { mp4: "/zenith/landing/video/$scene-720x1280.mp4", webm: "/zenith/landing/video/$scene-720x1280.webm", width: 720, height: 1280 },
    poster: { desktop: "/zenith/landing/video/$scene-1920.avif", mobile: "/zenith/landing/video/$scene-720x1280.avif" },
    objectPosition: "$(awk "BEGIN{printf \"%d\", $fx*100}")% 50%",
    durationSeconds: $dur,
    licence: { status: "pending", source: "", licence: "", reference: "", clearedOn: undefined }
  },
EOF
