#!/bin/bash
# ends as soon as all three artists have changed the way frogs are drawn, or after 25 minutes with whatever there is
S=/tmp/claude-0/s/994539699558/scratchpad; for i in $(seq 1 100); do n=0; for k in a b c; do [ -n "$(cd $S/fw-$k && git diff --stat all -- js/ 2>/dev/null)" ] && n=$((n+1)); done; [ $n -ge 3 ] && break; sleep 15; done; echo "$n of 3 artists have drawn something, $(date -u +%T)"; for k in a b c; do echo "$k: $(cd $S/fw-$k && git diff --stat all -- js/ | tail -1)"; done
