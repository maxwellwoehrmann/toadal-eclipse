#!/bin/bash
# The other branch and this one, in turn: time for a frame, and everything else.   after.sh > after.log
cd "$(dirname "$0")"; O=http://localhost:8575/ N=http://localhost:8574/
node frames.js after-frames.json old=$O new=$N secs=40 sizes=390x844@2,1280x800@1,1920x1080@1 ponds=late,new rounds=2
node probe.js after-probe.json old=$O new=$N what=first,toad,memory,change,touch
echo "after done"
