#!/bin/bash
# A copy of the game as it is now, with everything that has been baked and with you out of paper in it: paper/engine/full, on port 8576.   rehearse.sh [families]
S=/tmp/claude-0/s/994539699558/scratchpad; D=$S/paper/engine/full; rm -rf $D; mkdir -p $D; (cd $S/wt-paper && tar cf - --exclude=.git .) | tar xf - -C $D
node $D/tools/sheets.js $S/paper ${@:-cast light flies} --to $D
# the artist lays the body down and what is different over it. TE.sheets.cut() has done that already
sed "s/low('body', 'body'); const b = \(.*\); if (lv) low('body', 'sag' + lv); else if (b) low('body', 'air' + b);/const b = \1; low('body', lv ? 'sag' + lv : b ? 'air' + b : 'body');/" $S/paper/castpose.js > $D/js/castpose.js; grep -c "low('body', lv ?" $D/js/castpose.js
cp $S/paper/engine/tools/rehearsal.js $D/js/; sed -i 's#<script src="js/toads.js"></script>#<script src="js/toads.js"></script>\n<script src="js/castpose.js"></script>\n<script src="js/rehearsal.js"></script>#' $D/index.html
# and the same without the rehearsal: the sheets are there, and nobody has asked for them. plain.html
grep -v "castpose.js\|rehearsal.js" $D/index.html > $D/plain.html
