#!/bin/sh
# The way from planet to planet (things/way.js): two sheets of seven, each with the sky behind them, and one with all of them small.
# Whoever changes its outline when it is licked has two whole pictures. The others have a patch, which can only add something (patch in the lists).
#   sh workshop/paper/bake/way-bake.sh [1] [2] [small]
cd "$(dirname "$0")/.."
bake() { node kit/bake.js "bake/$1.json" --out out --name "$1" --density 2 --q "$2"; }
for n in ${@:-1 2 small}; do case $n in small) bake way-small 82 ;; *) bake "way-$n" 70 ;; esac; done
