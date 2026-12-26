#!/bin/bash
# every scenario, three at a time, errors only
cd "$(dirname "$0")"; run() { node drive.js ../shots/all-$1-$2 $2 $3 $1 > all-$1-$2.log 2>&1; }
( run open 390 844; run tabs 1280 800; run sets 390 844 ) & ( run mid 720 900; run egg 390 844; run moons 720 900 ) & ( run finale 390 844 ) & wait
grep -h "no errors\|ERROR\|Error" all-*.log | sort | uniq -c
