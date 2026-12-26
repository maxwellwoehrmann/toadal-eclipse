#!/bin/bash
# bakeall.sh house horse ..  : the large sheet at density 1,2 and the small one at 2,3 of each odd fly, in the qualities of the ordinary coats
cd "$(dirname "$0")/../../kit" || exit 1
for c in "$@"; do nice -n 19 node bake.js ../bake/odd-a-$c.json --out ../out --name odd-a-$c --density 1,2 --q 80,72 | grep KB | cut -c1-150; nice -n 19 node bake.js ../bake/odd-a-$c-small.json --out ../out --name odd-a-$c-small --density 2,3 --q 78,64 | grep KB | cut -c1-150; done
