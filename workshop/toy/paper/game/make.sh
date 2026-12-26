#!/bin/sh
# puts the game together: rules from the game, the pond from the page to play with. sh game/make.sh
cd "$(dirname "$0")" && R=../../../..
mkdir -p rules sheets && cp $R/js/format.js $R/js/data.js $R/js/text.js $R/js/core.js rules/ && cp ../page/sheets/* sheets/ && cp ../../../paper/out/letters-font.woff2 . && cp ../../../paper/out/letters-paper.webp grain.webp && cp ../../../paper/out/flies-price.svg fly.svg && cp ../page/paper.js paper.js
grep -q 'o.caught' paper.js || python3 hooks.py paper.js
for f in *.js rules/*.js; do node --check $f || exit 1; done; du -sh . | cut -f1
