#!/usr/bin/env python3
"""proof 7: photographs of the running game (letters-tools/game.py makes the copy, letters-tools/shots.js takes them): still the old drawings, in the paints of parcel light, but written with the cut letters.
   Above, telephone at 3 dots: the Big Croak by evening and at noon, how it leaves, the frozen lake at noon. Below: the wide page at 1 dot, the title, the eclipse.
   Before: node letters-tools/shots.js tmp/letters/shots croak:0.5,noon,leaves,title,eclipse phone,wide,phone2; OLDLIGHT=1 .. pond:frozen:0.27 phone2"""
import sys
from PIL import Image
S = '/tmp/claude-0/s/994539699558/scratchpad/paper/tmp/letters/shots/'; P = lambda n: Image.open(S + n).convert('RGB'); L = Image.LANCZOS
o = Image.new('RGB', (4 * 780 + 3 * 20, 860 + 20 + 1000), (12, 24, 27))
for i, (n, box) in enumerate([('croak:0.5-phone-b.png', (0, 0, 1170, 1290)), ('noon-phone-b.png', (0, 0, 1170, 1290)), ('leaves-phone-e.png', (0, 0, 1170, 1290)), ('pond:frozen:0.27-phone2-a.png', (0, 0, 780, 860))]): o.paste(P(n).crop(box).resize((780, 860), L), (i * 800, 0))
o.paste(P('croak:0.5-wide-b.png').crop((0, 0, 1010, 636)).resize((1588, 1000), L), (0, 880)); o.paste(P('title-phone-a.png').crop((0, 0, 1170, 1500)).resize((780, 1000), L), (1600, 880)); o.paste(P('eclipse-phone2-c.png').crop((0, 90, 780, 1090)), (2400, 880)); o.save(sys.argv[1]); print(sys.argv[1], o.size)
