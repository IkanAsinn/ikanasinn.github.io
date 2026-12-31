#!/usr/bin/env bash
# Render a frame range at 2160x2160 and push it, eight frames at a time.
#   bash tools/render/farm.sh <case|phone> <from> <to> <branch>
set -uo pipefail
MODE=$1; A=$2; B=$3; BR=$4
cd "$(dirname "$0")/../.."
V=/opt/bl; [ -x $V/bin/python ] || { python3.13 -m venv $V && $V/bin/pip -q install "bpy==5.3.1" pillow; }
SPP=28; [ "$MODE" = phone ] && SPP=48
OUT=/tmp/frames-$MODE; mkdir -p frames/$MODE
git checkout -B "$BR"
for ((i=A;i<=B;i+=8)); do
  j=$((i+7)); [ $j -gt $B ] && j=$B
  for try in 1 2; do $V/bin/python tools/render/scene.py $MODE $OUT 2160 $SPP $i-$j 2>&1 | grep -iE 'Traceback|Error:' ; done
  $V/bin/python - "$MODE" "$i" "$j" <<'P'
import sys
from PIL import Image
m,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
for f in range(a,b+1):
    Image.open(f'/tmp/frames-{m}/{f:04d}.png').save(f'frames/{m}/{f:04d}.webp',quality=95,method=4,exact=False)
P
  git add -f frames && git commit -qm "Render frames $MODE $i-$j" && for k in 1 2 3 4; do git push -q -u origin "$BR" && break; sleep $((k*5)); done
  echo "pushed $MODE $i-$j $(date +%T)"
done
echo FARM-DONE
