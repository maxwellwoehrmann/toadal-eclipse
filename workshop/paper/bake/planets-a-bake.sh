#!/bin/sh
# The sheets of Venus, Mars, Mercury and the Sun.      sh bake/planets-a-bake.sh [venus mars ..]
# One density each, because there may be 512 files and no more; js/sheets.js takes the only one there is.
cd "$(dirname "$0")/../kit"
node ../bake/planets-a-numbers.js
for n in ${*:-venus mars mercury sun}; do nice -n 10 node bake.js ../bake/planet-$n.json --out ../out --name planet-$n --density 2 --q 72 | grep webp; done
nice -n 10 node bake.js ../bake/planet-small-a.json --out ../out --name planet-small-a --density 2,3 --q 82,64 | grep webp
