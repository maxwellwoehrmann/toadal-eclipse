#!/bin/sh
# paints everything that is seen, lays it into the sheets, and writes the table of the sheets into page/paper.js (between /*SHEETS*/ and /*END*/; the rest of that file is written by hand)
#   sh paint/make.sh              all of it, about three minutes, most of it for the packing
#   sh paint/make.sh you          one group only: you flies kin land sky moon hud
cd "$(dirname "$0")/.." && G=${1:-all} && node paint/bake.js $G small && node paint/bake.js $G large && /tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python paint/pack.py && node --check page/paper.js && du -cb page/paper.js page/index.html page/sheets/* | tail -1
