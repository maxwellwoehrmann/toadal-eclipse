#!/bin/bash
# Everything that is left to be measured at the end, one after another.   rest.sh > rest.log
cd "$(dirname "$0")"; O=http://localhost:8575/ N=http://localhost:8574/
node cpu.js old=$O new=$N rounds=2 size=1280x800@1 > cpu-wide.log 2>&1; tail -2 cpu-wide.log
node cpu.js old=$O new=$N rounds=2 act=new > cpu-new.log 2>&1; tail -2 cpu-new.log
node arrive.js http://localhost:8576/plain.html
node probe.js after-probe.json old=$O new=$N what=first,memory,touch,change > after-probe.log 2>&1; tail -1 after-probe.log | cut -c1-200
rm -rf ../stills/c; node stills.js $N ../stills/c first,full,court,carry,tongue,poked,arrive,egg,finale > stills-c.log 2>&1; grep -v "no look" stills-c.log | tail -1
echo "rest done"
