#!/bin/bash
# bakeall.sh bot robber ..  : the large sheet at density 1,2 and the small one at 2,3 of each odd fly, in the qualities of the ordinary coats. helper: only the large one
cd "$(dirname "$0")/../../kit" || exit 1
for c in "$@"; do nice -n 19 node bake.js ../bake/odd-b-$c.json --out ../out --name odd-b-$c --density 1,2 --q 80,72 | grep KB | cut -c1-150; [ -f ../bake/odd-b-$c-small.json ] && nice -n 19 node bake.js ../bake/odd-b-$c-small.json --out ../out --name odd-b-$c-small --density 2,3 --q 78,64 | grep KB | cut -c1-150; done; true
