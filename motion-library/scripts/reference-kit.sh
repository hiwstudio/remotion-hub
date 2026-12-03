#!/usr/bin/env bash
# Reference intake: turn a video (URL or local file) into analysable evidence.
# Usage: bash reference-kit.sh <url-or-path> <slug>
# Output: ../references/<slug>/  {video.mp4, transcript.txt, cuts.txt, stats.txt, frames/, grid_*.jpg}
set -u
SRC="$1"; SLUG="$2"
DIR="$(cd "$(dirname "$0")/.." && pwd)/references/$SLUG"
mkdir -p "$DIR/frames"; cd "$DIR" || exit 1

# 1. Get the video (+ auto-captions when it's a URL)
if [ -f "$SRC" ]; then
  cp "$SRC" video.mp4
else
  # Cap on the SHORT side, not height — a 9:16 master is 1080x1920, so a height<=1080
  # filter silently excludes it and hands you a 480p variant instead.
  yt-dlp -f "bv*[width<=1080][height<=1920]+ba/b[width<=1080][height<=1920]" \
    --merge-output-format mp4 -o video.mp4 "$SRC"
  yt-dlp --skip-download --write-auto-sub --sub-lang en --sub-format vtt -o sub "$SRC" 2>/dev/null
  [ -f sub.en.vtt ] && python -c "
import re,sys
seen='';out=[]
for l in open('sub.en.vtt',encoding='utf-8'):
    if '-->' in l or l.startswith(('WEBVTT','Kind:','Language:')) or not l.strip(): continue
    t=re.sub(r'<[^>]+>','',l).strip()
    if t and t!=seen: out.append(t); seen=t
open('transcript.txt','w',encoding='utf-8').write(' '.join(out))"
fi

# 2. Cut detection — the editing rhythm, measured not guessed
# NOTE: showinfo logs at *info* level, so `-v error` here silently swallows every line
# this greps for and cuts.txt always comes out empty. Do not add -v error back.
# Threshold 0.1, not 0.3: motion-graphics pieces change by wipe and accretion rather
# than hard cuts, and 0.3 scores zero on them.
ffmpeg -i video.mp4 -vf "select='gt(scene,0.1)',showinfo" -f null - 2>&1 |
  grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | sort -n > cuts.txt

# 2b. Second opinion from scdet — scored, so you can see how strong each change is
ffmpeg -v info -i video.mp4 -vf "scdet=threshold=8" -f null - 2>&1 |
  grep -o 'lavfi.scd.time: [0-9.]*' | cut -d' ' -f2 | sort -n > scdet.txt

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4 | cut -d. -f1)
N=$(wc -l < cuts.txt)
{
  echo "duration_s: $DUR"
  echo "cuts: $N"
  [ "$N" -gt 0 ] && echo "avg_shot_len_s: $(python -c "print(round($DUR/$N,2))")"
  [ "$N" -gt 0 ] && echo "cuts_per_min: $(python -c "print(round($N/($DUR/60),1))")"
  echo "resolution: $(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x video.mp4 | tr -d '\r' | sed 's/x*$//')"
  echo "fps: $(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 video.mp4 | tr -d '\r' | sed 's/[^0-9/]*$//')"
} > stats.txt

# 3. Frames: one per cut (what each new shot opens on) + a uniform 2s sample
ffmpeg -v error -i video.mp4 -vf "select='gt(scene,0.1)',scale=720:-1" -fps_mode vfr frames/cut_%03d.jpg
ffmpeg -v error -i video.mp4 -vf "fps=1/2,scale=720:-1" frames/t_%03d.jpg

# 4. Contact sheets for a whole-video read at a glance
ffmpeg -v error -i video.mp4 -vf "fps=1/3,scale=320:-1,tile=5x5" -vsync vfr grid_%02d.jpg

echo "Done -> $DIR"; cat stats.txt
