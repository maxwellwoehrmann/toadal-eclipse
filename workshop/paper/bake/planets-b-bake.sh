#!/bin/sh
# The sheets of Jupiter, Saturn, Uranus, Neptune and the Earth, six files, about ten seconds. One of them only: sh bake/planets-b-bake.sh saturn
# There is one of each, at two dots a pixel: a page may only have so many files, and that is as fine as the Moon's finer one.
cd "$(dirname "$0")/../kit"
node ../bake/planets-b-numbers.js
for n in ${1:-jupiter saturn uranus neptune earth}; do nice -n 10 node bake.js ../bake/planet-$n.json --out ../out --name planet-$n --density 2 --q 72 | grep webp; done
nice -n 10 node bake.js ../bake/planet-small-b.json --out ../out --name planet-small-b --density 3 --q 68 | grep webp
