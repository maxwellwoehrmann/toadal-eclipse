# The full game in paper: how several people do this at once

27 December. FULL.md says why. This file replaces its paragraph about the gate: **nothing is hidden.** The edition is the whole game with all its rules, and a thing that has not been cut by hand yet is shown as the converter makes it (PAPER.md 13: `old.ups.*`, `old.genes.*`, `old.marks.*`, `old.hats.*`, `old.flies.*`, `old.deliveries.*`, `KIT.old(..)` for any other function). What the converter gets wrong is mended (`KIT.fix`) or cut anew.

## What there is
- `node workshop/paper/edition.js <folder> [game folder]` puts the edition together: the game, everything baked in `workshop/paper/out`, `<html class="paper">`. `PAPER=<folder>` takes the paper from somewhere else.
- `node workshop/paper/shot.js <folder> <out-> 1280x800 [wait] late 'later:hour(.85);tab("genes")'` takes pictures of it, no server needed. Read its head.
- `node workshop/paper/cost.js old=<folder> new=<folder> [size] [ponds] [rounds]`: is it slower than today's game?
- `js/sheets.js`: `TE.sheets.any` (is this the edition), `want`, `has`, `draw`, `cut`, `puppet`, `shape`, `tint`, `first(name or fn(save))` for what must be there before the first picture, `soon(fn(save))` for what comes next (once the pond is open all sheets are fetched quietly, one after the other, and stay pressed), `coming(name)`: it has been asked for and will be here any moment, so paint nothing instead of the old drawing. PLAN.md 4.1 to 4.7 says what goes where in which old file.
- `js/paper-ahead.js`: `TE.ahead.add({ name, when, of, steps })` cuts what will be wanted all at once a little at a time, beforehand. Its head says how.
- **How fine**: `want(name, slot, need)` takes the first sheet of a list with `need` dots for a px of what was painted (`TE.paperToads.fineness(id, dots for a unit)`); without `need` it is the usual one of the screen. The third sheet of the large animals exists only where the screen is more than 1400 dots across (`finest()` in `js/sheets.js`), and there only for whoever says that he needs it: the opened box, the one you are, a giant. `sharp(name, need, slot)` asks whether it has come. `ready(name)` asks only whether there is any, and has to stay without further arguments: `paper-pond.js` hands it to `every()`. `seldom(name)`: not fetched ahead.
- **A giant's drawers** (`js/paper-giants.js`): `q.drawer` for behind the bank, `q.tall` for as long as he is up and larger than that. If a pose has a piece in it that nobody has cut, `known()` gives the nearest pose that he has, and fetches the piece. He is never done out of the small sheet once he has a drawer.
- One new file for each: `js/paper-toads.js`, `-flies`, `-pond`, `-icons`, `-page`, and `css/paper.css`, already in index.html.

## The rules
1. **The old look stays dot for dot.** With an empty table nothing may be different. In an old file you add one line where a thing is painted, `if (P.pad(c, ..)) return;`, and everything else lives in your own `js/paper-*.js`. No tidying up in old files, no change of numbers, rules, prices, texts.
2. **What is not there yet is painted the old way** (`has(id)` says no), so somebody else's gap never breaks your picture.
3. **Touch goes by what one sees**: places come from `TE.toads.at` and the table.
4. **Never slower than the old look** (cost.js, `late` at 1280x800 and 390x844@2), nothing blurred: whatever stands still is cut to its size once (`keep: 1`). No getImageData, no fetch: it must run from a folder (file://) as well.
5. `node tools/check.js` passes in your game folder and in your edition. If the edition lacks something a check asks for, say so.
6. Pictures of paper: PAPER.md, all of it. Pink only tongues and prices, gold only rare, large, royal. Nobody grins. No outlines, no gloss, no blur, no gradients.
7. Look at your own work: whole screen at 1280x800 and 390x844@2, dawn, noon, dusk, night, ponds new, mid8b, late; then crops at full size. Beside `workshop/art/paper/screen.png`. Would the person who approved that picture say that this is it? Mend what does not hold up before you hand in, and say what still does not.

## Who, where
- Engine people have a worktree of their own and commit there on their own branch, small commits. Artists work in `/home/user/toadal-eclipse/workshop/paper` directly, only in files with their own key (things/ bake/ out/ proof/ done/), and commit nothing.
- Nobody pushes, merges, touches another branch, opens a pull request or publishes anything.
- The machine has four cores and seven people: `nice -n 10` before anything heavy, one browser at a time, no command over a minute (split it), no servers left running, stop only what you started. Your scratch files go into the scratch folder you are given.
- The report, one page: what is done, what is missing, what looks weak, files and commits, which pictures to look at (full paths), measured numbers, what was not tested.

## The second wave (27 December, evening)
All first tracks are together on the branch `paper-all` (worktree `/tmp/claude-0/s/873851976867/scratchpad/w/all`): start from there, `git merge paper-all` into your own branch if you have one. `node workshop/paper/leftovers.js <edition> late mid8b early6 acts moons finale` says who still paints by hand, by file and function: that list goes to nothing but shadows and threads. Every family has its paragraph in PLAN.md, chapter 3, with sizes and what to look out for: read it before you cut.
In the second wave one person does both, pictures and engine. New files: `js/paper-guests.js`, `js/paper-court.js`, `js/paper-lives.js`, `js/paper-end.js`, `js/paper-susan.js` (put them in index.html and in the list of tools/check.js yourself). `js/paper-bank.js`: who stands on the far bank, where, and what is at their feet; the giraffe with its trees (drawings `things/giraffe.js`, sheet `bank`).
