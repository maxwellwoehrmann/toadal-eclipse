#!/bin/sh
# All sheets of the Moon, about ten seconds.      sh bake/moon-bake.sh
cd "$(dirname "$0")/../kit"
node ../bake/moon-numbers.js
for n in moon moon-acts moon-harvest moon-blue moon-honey moon-paper moon-super; do nice -n 10 node bake.js ../bake/$n.json --out ../out --name $n --density 1,2 --q 82,64 | grep webp; done
nice -n 10 node bake.js ../bake/moon-small.json --out ../out --name moon-small --density 2,3 --q 82,64 | grep webp # in the window they are as large as here
