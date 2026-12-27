#!/bin/bash
# the small things and the display team in the qualities of the flies, the columns coarser: they are thin paper with specks on it
cd "$(dirname "$0")/../../kit" || exit 1
b() { nice -n 19 node bake.js ../bake/$1.json --out ../out --name $1 --density $2 --q $3 | grep KB | cut -c1-150; }
b swarms 2,3 78,68; b swarms-wide 1,2 76,64; b swarms-tall 1,2 76,64; b swarms-ace 1,2 80,72; b swarms-ace-small 2,3 78,64
