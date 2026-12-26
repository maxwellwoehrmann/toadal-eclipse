#!/bin/sh
# the corner of the mouth, magnified, going out and coming home, to both sides
cd "$(dirname "$0")/.." && node tools/film.js look/zip-a.png '{"at":[[38,560,"rub"]],"n":5,"first":0,"cols":5,"scale":2.6,"crop":[105,660,90,66],"plain":0}' && node tools/film.js look/zip-b.png '{"at":[[352,560,"rub"]],"n":5,"first":0,"cols":5,"scale":2.6,"crop":[195,660,90,66],"plain":0}' && node tools/film.js look/zip-c.png '{"at":[[38,560,"rub"]],"n":5,"first":7,"cols":5,"scale":1.02,"crop":[80,600,230,170],"plain":0}' && node tools/film.js look/zip-d.png '{"at":[[352,560,"rub"]],"n":5,"first":7,"cols":5,"scale":1.02,"crop":[80,600,230,170],"plain":0}' && /tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python - <<'P'
from PIL import Image
R='/tmp/claude-0/s/994539699558/scratchpad/toy/paper/look/'
a=[Image.open(R+'zip-%s.png'%i).convert('RGB') for i in 'abcd']
W=Image.new('RGB',(a[0].width,sum(i.height+6 for i in a)),(17,17,17)); y=0
for i in a: W.paste(i,(0,y)); y+=i.height+6
W.save(R+'zip.png'); print(W.size)
P
