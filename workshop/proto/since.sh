#!/bin/bash
# since.sh <branch> <last merged commit> : bring over only what changed since then, and remember that it is merged
cd /tmp/claude-0/s/994539699558/scratchpad/wt-all || exit 1
git diff "$2" "$1" > ../since.patch
[ "$1" = light ] && sed -i 's#js/water\.js#js/mirror.js#g' ../since.patch
git apply --3way ../since.patch 2>&1 | grep -v "cleanly\|Falling back\|Performing three-way\|^warning"
for f in $(git diff --name-only --diff-filter=U); do echo "=== $f"; git diff $f | grep -v "^ -" | awk '/<<<<<<</{p=1} p{print} />>>>>>>/{p=0; print "..."}' | head -${3:-80}; done
