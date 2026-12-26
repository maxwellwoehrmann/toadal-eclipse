#!/bin/sh
# stands in for python in kit/bake.js (PY=..): see fx.press.py
exec /tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python -I "$(dirname "$0")/fx.press.py" "$3"
