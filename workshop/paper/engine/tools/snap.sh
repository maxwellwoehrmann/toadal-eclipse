#!/bin/bash
# A copy of the new game as it is just now, so that one can go on writing while it is being looked at.   snap.sh   -> paper/engine/new, on port 8574
S=/tmp/claude-0/s/994539699558/scratchpad; rm -rf $S/paper/engine/new.next; mkdir -p $S/paper/engine/new.next $S/paper/engine/new
(cd $S/wt-paper && tar cf - --exclude=.git .) | tar xf - -C $S/paper/engine/new.next
rm -rf $S/paper/engine/new/*; mv $S/paper/engine/new.next/* $S/paper/engine/new/; rmdir $S/paper/engine/new.next 2>/dev/null; ls $S/paper/engine/new | tr '\n' ' '
