#!/bin/bash
# All stills of the other branch, all stills of this one, and are they the same?   both.sh > both.log
cd "$(dirname "$0")"; rm -rf ../stills/a ../stills/b
node stills.js http://localhost:8575/ ../stills/a > stills-a.log 2>&1; node stills.js http://localhost:8574/ ../stills/b > stills-b.log 2>&1; python3 -W ignore same.py ../stills/a ../stills/b ../stills/ab.png; echo done
