#!/bin/bash
# merge one builder's newer work; show only what clashes
cd /tmp/claude-0/s/994539699558/scratchpad/wt-all || exit 1
git merge "$1" -m "Merge $1 again" 2>&1 | grep "CONFLICT\|Merge made\|up to date"
for f in $(git diff --name-only --diff-filter=U); do echo "=== $f"; git diff $f | grep -v "^ -" | awk '/<<<<<<</{p=1} p{print} />>>>>>>/{p=0; print "..."}' | head -${2:-120}; done
