#!/bin/bash
# the props and the stage of the sixteen plays
cd "$(dirname "$0")/../../kit" || exit 1
b() { nice -n 19 node bake.js ../bake/$1.json --out ../out --name $1 --density $2 --q $3 | grep KB | cut -c1-150; }
b pairs 1,2 80,72; b pairs-sheet 1,2 78,66
