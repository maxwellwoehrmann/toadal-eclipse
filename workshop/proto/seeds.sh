#!/bin/bash
# whole games, three at a time, old against new
cd "$(dirname "$0")"; rm -f seeds.txt
{ for s in 1 2 3 4 5; do echo "../wt-rel active $s - {}"; echo "../wt-court active $s random {\"scale\":0.5,\"couple\":1.5}"; done; for s in 2 3 4; do echo "../wt-rel mixed $s - {}"; echo "../wt-court mixed $s random {\"scale\":0.5,\"couple\":1.5}"; done; echo '../wt-court active 1 best {"scale":0.5,"couple":1.5}'; echo '../wt-court active 2 best {"scale":0.5,"couple":1.5}'; } | xargs -P 3 -d '\n' -I{} bash -c 'read -r d y s c p <<< '{}'; PATCH="$p" timeout 280 node reign.js $d $y $s $c >> seeds.txt 2>&1'
echo done >> seeds.txt
