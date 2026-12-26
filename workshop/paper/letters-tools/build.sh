#!/bin/sh
# rebuilds everything of parcel letters, in this order. The letters themselves are in things/letters.js
set -e
P=/tmp/claude-0/s/994539699558/scratchpad/paper
node $P/letters-tools/tile.js                       # out/letters-paper.webp
cd $P && node letters-font.js                      # out/letters-font.ttf, .woff2, page/letters-font.css, things/letters.metrics.json
node letters-tools/titlelist.js > /dev/null        # the title's list inside page/letters-canvas.js
node letters-tools/css.js                          # the fly on the i inside page/letters.css
node letters-tools/bakelist.js > /dev/null         # bake/letters.json
cd $P/kit && PY=$P/letters-press.py node bake.js ../bake/letters.json --out ../out --name letters --density 1,2
cd $P && node letters-tools/data.js                # things/letters.data.json: one entry for each of the 54 things
node letters-tools/missing.js                      # is there a text in the game with a sign that the font has not got?
python3 letters-tools/game.py                      # page/letters.patch, and a copy of the game that is written with all of it (tmp/letters/game/b)
[ "$1" = proofs ] || exit 0
for n in 1 2 3 4 6; do node letters-tools/proof$n.js $P/proof/letters-$n.png; done      # 6 is photographed in the browser
cd $P/kit && node sheet.js title.sign,hud.count.word.flies,hud.count.word.dot,hud.count.word.dot.far,hud.count.8,cow,common0 ../proof/letters-5.png
# proof 7 is photographed in the running game, a minute for each line:
#   node letters-tools/shots.js tmp/letters/shots croak:0.5,noon,leaves,title phone,wide;  node letters-tools/shots.js tmp/letters/shots eclipse phone2
#   OLDLIGHT=1 node letters-tools/shots.js tmp/letters/shots pond:frozen:0.27 phone2;  python3 letters-tools/proof7.py proof/letters-7.png
