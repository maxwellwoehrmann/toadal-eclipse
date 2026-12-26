#!/bin/bash
# bakeall.sh grey green ..  : near at density 1,2 and small at 2,3 for each coat; 'story' the two common sheets; 'more' the four extra poses. Quality 72 at density 2: with 60 the grain of the wings was gone
cd /tmp/claude-0/s/994539699558/scratchpad/paper/kit
for c in "$@"; do
 if [ "$c" = story ]; then node bake.js ../bake/flies.json --out ../out --name flies --density 1,2 --q 80,72 | tail -1 | cut -c1-70; node bake.js ../bake/flies-small.json --out ../out --name flies-small --density 2,3 --q 78,64 | tail -1 | cut -c1-70
 elif [ "$c" = more ]; then for g in grey green; do node bake.js ../bake/flies-$g-more.json --out ../out --name flies-$g-more --density 1,2 --q 80,72 | tail -1 | cut -c1-70; done
 else node bake.js ../bake/flies-$c.json --out ../out --name flies-$c --density 1,2 --q 80,72 | tail -1 | cut -c1-70; node bake.js ../bake/flies-$c-small.json --out ../out --name flies-$c-small --density 2,3 --q 78,64 | tail -1 | cut -c1-70; fi; done
