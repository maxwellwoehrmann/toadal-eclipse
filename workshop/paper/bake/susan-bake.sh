#!/bin/sh
# Susan and her silk, a second.      sh bake/susan-bake.sh
cd "$(dirname "$0")/../kit"
nice -n 10 node bake.js ../bake/susan.json --out ../out --name susan --density 1,2 --q 86,72 | grep webp
