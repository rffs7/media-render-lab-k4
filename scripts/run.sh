#!/usr/bin/env bash
set -euo pipefail
PROJ="${1:?project folder under app/projects}"; TOTAL="${2:?total frames}"; BLOCO="${3:-450}"; CONC="${4:-4}"
cd app
python3 -c "import json,sys; d=json.load(open('projects/$PROJ/final.json')); assert d['scale']==0.66, d.get('scale'); print('scale 0.66 ok')"
mkdir -p ../saida/blocos
ini=0; n=0
while [ "$ini" -lt "$TOTAL" ]; do
  fim=$((ini+BLOCO-1)); [ "$fim" -ge "$TOTAL" ] && fim=$((TOTAL-1))
  out="../saida/blocos/parte${n}.mp4"
  if [ -s "$out" ] && ffprobe -v error -show_entries format=duration -of csv=p=0 "$out" >/dev/null 2>&1; then
    echo "[bloco $n] ja existe, pulando"
  else
    echo "[bloco $n] frames $ini-$fim $(date +%H:%M:%S)"
    t0=$(date +%s)
    npx remotion render src/index.ts Final "$out" --props="projects/$PROJ/final.json" --frames="${ini}-${fim}" --concurrency="$CONC" --timeout=180000 --bundle-cache --log=error --crf=16
    echo "[bloco $n] $(( $(date +%s)-t0 ))s para $((fim-ini+1)) frames"
  fi
  ini=$((fim+1)); n=$((n+1))
done
cd ..
for f in $(ls saida/blocos/parte*.mp4 | sort -V); do echo "file '$(basename "$f")'"; done > saida/blocos/list.txt
ffmpeg -y -v error -f concat -safe 0 -i saida/blocos/list.txt -c copy saida/final.mp4
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames -show_entries format=duration,size -of default=noprint_wrappers=1 saida/final.mp4
