#!/bin/bash
# Page tests that need the old saves or bring a port of their own.   pages2.sh > pages2.log
cd /tmp/claude-0/s/994539699558/scratchpad/proto; export PORT=8572 OLD=8571; T=../paper/engine/tools/pt
for f in "smoke" "first 1280 800" "bets" "carry"; do set -- $f; n=$1; shift; s=$(date +%s); timeout 280 node $T/$n.js "$@" > $T/$n.log 2>&1; echo "$n: exit $? after $(( $(date +%s) - s )) s. $(tail -1 $T/$n.log | cut -c1-200)"; done; echo done
