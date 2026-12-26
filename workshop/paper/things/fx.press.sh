#!/bin/sh
# stands in for python in kit/bake.js (PY=..): see fx.press.py. Any python with numpy and Pillow will do
OWN=/tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python; [ -x "$OWN" ] || OWN=$(command -v python3)
exec "$OWN" -I "$(dirname "$0")/fx.press.py" "$3"
