#!/bin/bash
# Every page test, a few at a time.  ./suite.sh [port] [jobs]   prints only what matters
cd "$(dirname "$0")"; PORT=${1:-8123}; JOBS=${2:-3}; R=$(mktemp -d ./run-XXXX); T0=$(date +%s)
export NODE_OPTIONS="-r $(cd ../kit && pwd -P)/awake.js" # no title in front of the pond
one() { n=$1; shift; s=$(date +%s); mkdir -p $R/$n; sed "s#localhost:8123#localhost:$PORT#g" $1 > $R/$n/$(basename $1); cp scenes.js $R/scenes.js; f=$(basename $1); shift; (cd $R/$n && sed -i "s#'\./scenes\.js'#'../scenes.js'#g; s#'\.\./scenes\.js'#'../scenes.js'#g; s#\.\./shots/#../../../shots/#g" $f && timeout 260 node $f "$@" > ../$n.log 2>&1); c=$?; e=$(( $(date +%s) - s )); if [ $c -ne 0 ] || grep -q "FAIL\|ERROR\|ERR \|PAGE ERR\|failed" $R/$n.log; then echo "BAD  $n (${e}s, exit $c)"; grep "FAIL\|ERROR\|ERR \|Error:\|failed" $R/$n.log | head -5 | cut -c1-260; else echo "ok   $n (${e}s) $(tail -1 $R/$n.log | cut -c1-60)"; fi; }
export -f one; export R PORT
cat <<L | xargs -P $JOBS -I{} bash -c 'one {}'
days days.js
finale drive.js ../shots/s-finale 390 844 finale
bugs bugs.js
keys keys.js
cloud cloud.js
mail mail.js
still dir/still.js
open drive.js ../shots/s-open 390 844 open
tabs drive.js ../shots/s-tabs 1280 800 tabs
sets drive.js ../shots/s-sets 390 844 sets
mid drive.js ../shots/s-mid 720 900 mid
egg drive.js ../shots/s-egg 390 844 egg
acts drive.js ../shots/s-acts 1100 800 acts
stack drive.js ../shots/s-stack 1000 860 stack
holes holes.js
hidden hidden.js
return return.js
samespot samespot.js
order order.js
lick lick.js
monkey monkey.js 40 4711
L
echo "suite took $(( $(date +%s) - T0 )) s"
