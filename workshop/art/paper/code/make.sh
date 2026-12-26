#!/bin/sh
# all five pictures from the code, one after the other: painted at 4 device px per css px, halved, then the phone size. About 30 s.
#   sh code/make.sh           evening: screen, phone, close, strike, cast
#   sh code/make.sh more      also day and night, the black shapes, the mouth in all positions, the flies, and every drawing as a transparent sprite (out/)
cd "$(dirname "$0")/.." && export NODE_PATH=/opt/node-tools/node_modules PY=/tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python
for n in screen close strike cast; do node code/run.js $n $n.png '{"S":4,"half":1}' || exit 1; done
if [ "$1" = more ]; then for l in day night; do node code/run.js screen out/$l.png "{\"S\":4,\"half\":1,\"light\":\"$l\"}" || exit 1; done; node code/run.js sil out/silhouettes.png '{"S":2}'; node code/run.js mouth out/mouth-and-directions.png '{"S":2}'; node code/run.js flies out/flies.png '{"S":2}'; node code/run.js tips out/tongue-tip.png '{"S":2}'; node code/check-worker.js; $PY code/among.py screen.png out/among.png out/squint.png; fi
$PY - <<'P'
from PIL import Image
for n in ('screen', 'close', 'strike', 'cast'):
    im = Image.open(n + '.png').convert('RGB'); im.save(n + '.png', optimize=True); print(n, im.size)
    if n == 'screen': im.resize((390, round(390 * im.height / im.width)), Image.LANCZOS).save('phone.png', optimize=True)
P
