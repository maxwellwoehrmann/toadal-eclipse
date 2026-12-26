#!/bin/bash
# The page tests that touch what has been changed, one after another.   pages.sh port > pages.log
cd /tmp/claude-0/s/994539699558/scratchpad/proto; P=$1
./one.sh $P eng-smoke smoke.js; ./one.sh $P eng-carry carry.js; ./one.sh $P eng-lick lick.js; ./one.sh $P eng-taphat taphat.js; ./one.sh $P eng-bets bets.js; ./one.sh $P eng-first first.js 1280 800
./one.sh $P eng-stack drive.js ../shots/s-stack 1000 860 stack; ./one.sh $P eng-acts drive.js ../shots/s-acts 1100 800 acts; ./one.sh $P eng-egg drive.js ../shots/s-egg 390 844 egg; ./one.sh $P eng-callers callers.js 1280 800; ./one.sh $P eng-order order.js; ./one.sh $P eng-keys keys.js; echo done
