#!/bin/sh
# sets page/paper.js (or $PAGE/paper.js) in the way the files of the game are set
F="$(dirname "$0")/../${PAGE:-page}/paper.js"; /opt/node22/bin/prettier --print-width 150 --single-quote --arrow-parens avoid --trailing-comma none --tab-width 2 "$F" > "$F.new" && node --check --input-type=commonjs - < "$F.new" && mv "$F.new" "$F" && wc -lc "$F"
