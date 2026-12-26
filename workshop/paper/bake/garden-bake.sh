#!/bin/sh
# All sheets of the garden, about ten seconds.      sh bake/garden-bake.sh
cd "$(dirname "$0")/../kit" && node ../bake/garden-rows.js && node ../bake/garden-numbers.js
for n in garden-dusk garden-night garden-dawn garden-noon garden; do nice -n 10 node bake.js ../bake/$n.json --out ../out --name $n --density 1,2 --q 80,60 | grep webp; done
nice -n 10 node bake.js ../bake/garden-paper.json --out ../out --name garden-paper --density 1 --q 80 | grep webp
