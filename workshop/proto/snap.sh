#!/bin/bash
# A frozen copy of a commit, so that tests can run while the merging goes on. snap.sh [name] [port] [rev]
S=/tmp/claude-0/s/994539699558/scratchpad; N=${1:-a}; P=${2:-8151}; R=${3:-HEAD}
rm -rf "$S/snap/$N"; mkdir -p "$S/snap/$N"
git -C "$S/wt-all" archive "$R" | tar -x -C "$S/snap/$N"
curl -s -o /dev/null "http://127.0.0.1:$P/index.html" || { cd "$S/snap/$N" && nohup python3 -m http.server "$P" --bind 127.0.0.1 >/dev/null 2>&1 & echo $! > "$S/snap/$N.pid"; sleep 0.5; }
git -C "$S/wt-all" rev-parse --short "$R"
