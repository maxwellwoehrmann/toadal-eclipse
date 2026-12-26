#!/bin/bash
# everything of the baseline, one browser at a time
cd "$(dirname "$0")"
node frames.js baseline-frames.json old=http://localhost:8571/ secs=60
node probe.js baseline-probe.json old=http://localhost:8571/ what=first,toad,memory,change,touch
echo "baseline done"
