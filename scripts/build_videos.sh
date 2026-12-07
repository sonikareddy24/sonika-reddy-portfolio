#!/usr/bin/env bash
set -euo pipefail

FFMPEG="/opt/homebrew/bin/ffmpeg"
if [ ! -x "$FFMPEG" ]; then
  FFMPEG="$(command -v ffmpeg)"
fi

CLIPS="video_build/clips"
WORK="video_build/processed"
OUT="output"

mkdir -p "$WORK" "$OUT"

echo "Normalizing & speed-ramping clips to 1920x1080 30fps with cinematic camera motion..."

# Scene 01: Opening motion graphics (7.5s)
"$FFMPEG" -y -i "$CLIPS/scene01_opening.webm" -t 7.5 \
  -vf "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset fast -crf 17 -an "$WORK/s01.mp4"

# Scene 02: Hero Experience (trim initial 3.5s load, speed-ramp 34.7s -> 9.0s, subtle push-in zoom)
"$FFMPEG" -y -ss 3.5 -i "$CLIPS/scene02_hero.webm" \
  -vf "setpts=0.26*PTS,fps=30,scale=2112:1188:flags=lanczos,crop=1920:1080:'(iw-1920)*0.35*(t/9)':'(ih-1080)*0.35*(t/9)',format=yuv420p" \
  -t 9.0 -c:v libx264 -preset fast -crf 17 -an "$WORK/s02.mp4"

# Scene 03: About / Multidisciplinary Modes (trim 4s load, speed-ramp -> 8.5s)
"$FFMPEG" -y -ss 4.0 -i "$CLIPS/scene03_about.webm" \
  -vf "setpts=0.25*PTS,fps=30,scale=2060:1158:flags=lanczos,crop=1920:1080:'(iw-1920)*0.5':'(ih-1080)*0.55',format=yuv420p" \
  -t 8.5 -c:v libx264 -preset fast -crf 17 -an "$WORK/s03.mp4"

# Scene 04A: NS-IR Compiler + 5-Stage Pipeline PLAY (trim 5s, speed-ramp -> 11.0s)
"$FFMPEG" -y -ss 5.0 -i "$CLIPS/scene04_nsir.webm" \
  -vf "setpts=0.30*PTS,fps=30,scale=2080:1170:flags=lanczos,crop=1920:1080:'(iw-1920)*0.5':'(ih-1080)*0.45',format=yuv420p" \
  -t 11.0 -c:v libx264 -preset fast -crf 17 -an "$WORK/s04a.mp4"

# Scene 04B: VeriDocs, NFT Trust Score & DeepFake Voice Detection (trim 4s, speed-ramp -> 6.5s)
"$FFMPEG" -y -ss 4.0 -i "$CLIPS/scene04b_projects.webm" \
  -vf "setpts=0.25*PTS,fps=30,scale=2040:1148:flags=lanczos,crop=1920:1080:'(iw-1920)*(1-t/6.5)*0.5':'(ih-1080)*0.5',format=yuv420p" \
  -t 6.5 -c:v libx264 -preset fast -crf 17 -an "$WORK/s04b.mp4"

# Scene 05: Research & Interactive Figures (trim 4s, speed-ramp -> 12.0s)
"$FFMPEG" -y -ss 4.0 -i "$CLIPS/scene05_research.webm" \
  -vf "setpts=0.23*PTS,fps=30,scale=2060:1158:flags=lanczos,crop=1920:1080:'(iw-1920)*0.65':'(ih-1080)*0.45',format=yuv420p" \
  -t 12.0 -c:v libx264 -preset fast -crf 17 -an "$WORK/s05.mp4"

# Scene 06: Experience & Skill Constellation (trim 4s, speed-ramp -> 13.0s)
"$FFMPEG" -y -ss 4.0 -i "$CLIPS/scene06_exp_skills.webm" \
  -vf "setpts=0.21*PTS,fps=30,scale=2080:1170:flags=lanczos,crop=1920:1080:'(iw-1920)*(t/13)':'(ih-1080)*0.5',format=yuv420p" \
  -t 13.0 -c:v libx264 -preset fast -crf 17 -an "$WORK/s06.mp4"

# Scene 07A: Contact section (trim 4s, speed-ramp -> 4.5s)
"$FFMPEG" -y -ss 4.0 -i "$CLIPS/scene07_contact.webm" \
  -vf "setpts=0.25*PTS,fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" \
  -t 4.5 -c:v libx264 -preset fast -crf 17 -an "$WORK/s07a.mp4"

# Scene 07B: Closing card (7.5s)
"$FFMPEG" -y -i "$CLIPS/scene07_closing.webm" -t 7.5 \
  -vf "fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset fast -crf 17 -an "$WORK/s07b.mp4"

echo "Compositing Primary 1080p Showreel (~76s) with transitions & audio..."
"$FFMPEG" -y \
  -i "$WORK/s01.mp4" \
  -i "$WORK/s02.mp4" \
  -i "$WORK/s03.mp4" \
  -i "$WORK/s04a.mp4" \
  -i "$WORK/s04b.mp4" \
  -i "$WORK/s05.mp4" \
  -i "$WORK/s06.mp4" \
  -i "$WORK/s07a.mp4" \
  -i "$WORK/s07b.mp4" \
  -i "video_build/audio_primary.wav" \
  -filter_complex "\
    [0:v][1:v]xfade=transition=wiperight:duration=0.45:offset=7.05[v01]; \
    [v01][2:v]xfade=transition=slideleft:duration=0.45:offset=15.60[v02]; \
    [v02][3:v]xfade=transition=wiperight:duration=0.45:offset=23.65[v03]; \
    [v03][4:v]xfade=transition=fade:duration=0.4:offset=34.20[v04]; \
    [v04][5:v]xfade=transition=slideleft:duration=0.45:offset=40.30[v05]; \
    [v05][6:v]xfade=transition=wiperight:duration=0.45:offset=51.85[v06]; \
    [v06][7:v]xfade=transition=fade:duration=0.4:offset=64.40[v07]; \
    [v07][8:v]xfade=transition=fade:duration=0.5:offset=68.50[vout]" \
  -map "[vout]" -map 9:a \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart \
  "$OUT/sonika-reddy-showreel-1080p.mp4"

echo "Compositing Short 1080p Showreel (~38s) with transitions & audio..."
"$FFMPEG" -y -i "$WORK/s01.mp4" -t 4.5 -c copy "$WORK/sh01.mp4"
"$FFMPEG" -y -i "$WORK/s02.mp4" -t 6.5 -c copy "$WORK/sh02.mp4"
"$FFMPEG" -y -i "$WORK/s03.mp4" -t 5.5 -c copy "$WORK/sh03.mp4"
"$FFMPEG" -y -i "$WORK/s04a.mp4" -t 7.5 -c copy "$WORK/sh04.mp4"
"$FFMPEG" -y -i "$WORK/s05.mp4" -t 6.0 -c copy "$WORK/sh05.mp4"
"$FFMPEG" -y -i "$WORK/s06.mp4" -ss 3.0 -t 5.5 -c:v libx264 -preset fast -crf 17 -an "$WORK/sh06.mp4"
"$FFMPEG" -y -i "$WORK/s07b.mp4" -t 5.5 -c copy "$WORK/sh07.mp4"

"$FFMPEG" -y \
  -i "$WORK/sh01.mp4" \
  -i "$WORK/sh02.mp4" \
  -i "$WORK/sh03.mp4" \
  -i "$WORK/sh04.mp4" \
  -i "$WORK/sh05.mp4" \
  -i "$WORK/sh06.mp4" \
  -i "$WORK/sh07.mp4" \
  -i "video_build/audio_short.wav" \
  -filter_complex "\
    [0:v][1:v]xfade=transition=wiperight:duration=0.4:offset=4.1[v01]; \
    [v01][2:v]xfade=transition=slideleft:duration=0.4:offset=10.2[v02]; \
    [v02][3:v]xfade=transition=wiperight:duration=0.4:offset=15.3[v03]; \
    [v03][4:v]xfade=transition=fade:duration=0.4:offset=22.4[v04]; \
    [v04][5:v]xfade=transition=slideleft:duration=0.4:offset=28.0[v05]; \
    [v05][6:v]xfade=transition=fade:duration=0.45:offset=33.1[vout]" \
  -map "[vout]" -map 7:a \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart \
  "$OUT/sonika-reddy-showreel-short-1080p.mp4"

echo "Done! Exports in $OUT/"
ls -lh "$OUT/"
