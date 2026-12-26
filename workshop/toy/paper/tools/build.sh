#!/bin/sh
# after a change by hand in page/paper.js: is it still a programme, and does the table fit the sheets?
cd "$(dirname "$0")/.." && /tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python paint/pack.py | tail -1 && node --check page/paper.js && echo built
