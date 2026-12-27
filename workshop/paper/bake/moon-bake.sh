#!/bin/sh
# All sheets of the Moon, about ten seconds.      sh bake/moon-bake.sh
cd "$(dirname "$0")/../kit"
for n in moon moon-acts moon-harvest moon-blue moon-honey moon-paper moon-super moon-small; do nice -n 10 node bake.js ../bake/$n.json --out ../out --name $n --density 1,2 --q 82,64 | grep webp; done
