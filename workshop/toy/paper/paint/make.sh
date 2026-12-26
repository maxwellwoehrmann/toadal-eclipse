#!/bin/sh
# paints everything that is seen, lays it into the sheets, and writes the table of the sheets into page/paper.js (between /*SHEETS*/ and /*END*/; the rest of that file is written by hand)
#   sh paint/make.sh              all of it, a few minutes, most of it for the packing
#   sh paint/make.sh you          one group only: you flies kin land sky moon hud. The others keep their sheets
# bake.js paints with the artist's code in this folder; cuts.js paints him, the flies and those who have a mouth from the parcels in workshop/paper, and comes second
cd "$(dirname "$0")/.." && G=${1:-all} && for S in small large; do node paint/bake.js $G $S && node paint/cuts.js $G $S || exit 1; done && python3 paint/pack.py && node --check page/paper.js && du -cb page/paper.js page/index.html page/sheets/* | tail -1
