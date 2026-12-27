#!/bin/sh
# The finest cut of the large animals, for large sharp screens only: a third density in out/, next to the 2 and the 3 that castbake.js has put there. No
# telephone ever asks for it (enough() in js/sheets.js takes the first that will do).
#     sh finest.sh              all of them, half a minute each
#     sh finest.sh dart wood    these
# and then  node tools/sheets.js workshop/paper cast kin
# How fine: so that nobody is enlarged in the opened box at two dots a pixel (460 px of stage, and he fills it as paperNest.fit says), nor as the one you
# are on 1920 x 1080 at two dots, nor as a giant on 1440 x 900 at two. A sheet has room for 4096 x 4096, and 'you' and cane fill that.
cd "$(dirname "$0")" || exit 1
FINE="you:4.2 common:4.4 peeper:4.3 wood:5.5 redeye:4.6 glass:4.6 dart:4.6 bullfrog:4.5 surinam:4.4 spadefoot:4.5 cane:4.2 purple:4.2 flying:4.2 goliath:4.2 clawed:4.2 axolotl:4.5 golden:5.8"
[ $# = 0 ] && set -- $FINE
T=${TMP_BAKE:-$(mktemp -d)}
for K in "$@"; do K=${K%:*}; D=$(echo "$FINE" | tr ' ' '\n' | sed -n "s/^$K://p"); N=$(cd bake && ls | grep -- "-L-$K.json" | grep -v marks | sed 's/.json//')
  [ -n "$D" ] && [ -n "$N" ] || { echo "nobody is called $K"; exit 1; }
  nice -n 10 node kit/bake.js "bake/$N.json" --out "$T" --name "$N" --density "$D" --q 62 | tail -1 | cut -c1-120
  node -e 'const fs=require("fs"),[,N,T,D]=process.argv,a=JSON.parse(fs.readFileSync("out/"+N+".json")),b=JSON.parse(fs.readFileSync(T+"/"+N+".json"));
    for(const d of a.densities.filter(d=>d>3)){fs.rmSync("out/"+a.sheets[d].file,{force:true});delete a.sheets[d];for(const n in a.things)delete a.things[n].at[d]}
    a.densities=a.densities.filter(d=>d<=3).concat(+D);a.sheets[D]=b.sheets[D];
    for(const n in b.things)for(const[k,v]of Object.entries(b.things[n].at)){if(v.length!==a.things[n].at[a.densities[0]].length)throw new Error(n+": not as many pictures as in the others");a.things[n].at[k]=v}
    fs.copyFileSync(T+"/"+b.sheets[D].file,"out/"+b.sheets[D].file);fs.writeFileSync("out/"+N+".json",JSON.stringify(a));console.log(N,JSON.stringify(b.sheets[D]))' "$N" "$T" "$D" || exit 1
done
