#!/bin/bash
# pa.sh out cols base-query "variant&..." "variant&..." : several views of ponds-a.html side by side
cd /tmp/claude-0/s/994539699558/scratchpad/proto; out=$1; cols=$2; base=$3; shift 3; urls=(); for v in "$@"; do urls+=("http://localhost:8123/proto/ponds-a.html?$base&$v"); done
timeout 55 node multi.js ../shots/$out.png $cols "${urls[@]}"
