#!/bin/sh
# Once after cloning. The notes and scripts of the workshop name the folder they were written in; this makes that path a link to here,
# and checks out the two branches that are being worked on, beside each other: workshop/wt-first and workshop/wt-paper.
set -e
HERE=$(cd "$(dirname "$0")" && pwd -P); ROOT=$(cd "$HERE/.." && pwd -P); OLD=/tmp/claude-0/s/994539699558/scratchpad
if [ -e "$OLD" ] && [ ! -L "$OLD" ]; then echo "$OLD is a real folder on this machine, so it is left alone."; else mkdir -p "$(dirname "$OLD")" && ln -sfn "$HERE" "$OLD" && echo "$OLD -> $HERE"; fi
cd "$ROOT"
for b in first paper; do
  [ -d "$HERE/wt-$b" ] && continue
  git show-ref -q --verify "refs/heads/$b" || git fetch -q origin "$b:$b" || true
  git worktree add -q "$HERE/wt-$b" "$b" && echo "workshop/wt-$b: branch $b"
done
cd "$HERE"
node -e "require('playwright')" 2>/dev/null && [ -d /opt/node-tools/node_modules/@napi-rs/canvas ] && { echo "Playwright and the canvas are there."; exit 0; }
npm install --no-audit --no-fund && npx playwright install chromium
echo "For the paper kit: export CANVAS=$HERE/node_modules/@napi-rs/canvas"
