# Boxes, breeding and giga frogs, cut out of paper

The owner, 27 December: "Add the giga frogs and breeding to the paper version". **Done and public since 27 December** (commit `3899891`). This was the plan
for cutting it, and what is there now is written under each part. The branches `giga-*` are all merged.

## Rules
- The look: `PAPER.md`, and `workshop/art/paper/screen.png` is the measure. The engine: `ENGINE.md`. Flat cut paper, a hard shadow to the lower left, a
  thin lit edge to the upper right, grain, no dark outline, no gradients that look like plastic. A giant is a larger sheet of paper, not a blown-up small one.
- The old look stays as it is in `giga-test`: with an empty sheet table nothing changes, dot for dot.
- Rules and numbers (`rares.js`, `core.js`, `data.js`) are not touched. The road to the Moon is as long as it is.
- Text is not touched unless it is about something that looks different now. No exclamation marks. Pink only for tongues and prices, gold for rare, large, royal.
- Never slower than the old look of the same scene (`cost.js`). Nothing may read pixels back (`getImageData`): the game also runs from a folder, and there a
  picture out of a file cannot be read. Whoever still does (`rarepage.js` frame) gets another way.
- Sheets: fetched when needed, first come first drawn: `want`, `soon` (all sheets are fetched quietly once the pond is open), `coming` (paint nothing, not
  the old drawing). **An online page holds 512 files and 491 are taken.** Each part below has a budget of files; one sheet is two files. Put many small things on one sheet.
- Mouths: look at every one, shut, open, in between, and at every tongue: it comes out of the mouth. The owner has complained about mouths five times.
- One file per part, `js/paper-<part>.js`, and one line in the old file where a thing is painted (`if (TE.paperNest.egg(c, ...)) return;`).
- Ponds to test with: `g-the-giants`, `g-two-to-breed`, `g-five-hundred`, `g-eighth-life`, `g-twentieth-life` in `workshop/kit/saves` (shot.js takes them by name).

## Parts
| part | what | files of the old look | budget |
|---|---|---|---|
| kin | rare frogs by their genes, whoever wears the colours of the one in charge, you as a rare, armies on their hills, the flag, giga frogs and becoming one | variants.js, toads.js, giants.js, tales.js | 10 |
| nest | nest, eggs in all their looks and ages, laying, warming, hatching, introducing somebody, the box in the pond and the page where it is opened | nest.js, eggs.js, box.js, their css | 14 |
| pages | the page of the rares, a card of one of them, the two pages of the Guide, the row of faces, hints in the shop | rarepage.js, album.js, strip.js, ui.js, rares.css, strip.css, album.css, giants.css | 8 |
| acts 1 | what ten of the giga frogs do | acts.js, acts-a.js, acts-b.js | 10 |
| acts 2 | the other four, and the six by six of those out of an egg | acts-c.js, acts-d.js | 10 |

"kin" comes first for whoever needs a rare frog in paper: `TE.toads.drawToad(c, TE.variants.look(r), ...)` stays the way to ask for one, on every size.

## acts 1: what is there
- `js/paper-acts1.js` paints, one function for each thing, and says whether it has. Things: `things/acts1.js` (ten buttons, a heart, a stone, frost for one of the small ones) and
  `things/acts1-large.js` (frost ferns, a leaf in slices, a carp). 3 files of the 10. The large sheet is fetched only for whoever has the wood frog, the cane toad or the glass frog.
- Anything that changes its size in every frame is cut on the spot (`TE.paperPowers.pieces`), and is no picture.
- Dark is three sheets with a hole in each, one larger than the other, and you are cut out of them as well.
- `P.over`: something hangs in front of the pond (night, a red light, ice), so the number at the top picks its ink, or its strips, by that and not by the hour (`ground` in paper-page.js).
- `P.strikes` and `P.gapes`: the giant that steps out in front (acts-a.js) is painted by nobody else, so its tongue and the mouth round it are here.
- `P.eats`: a mouth stays open for as long as a string of flies is on its way into it (paper-toads.js asks for that).
- Film strips: `proof/acts1-*.jpg`, each with the giants of giga-kin. `proof/acts1-pond-<pond>.jpg`: all ten in each of the other seven ponds, on both sizes.
- **Cut ahead** (`js/paper-ahead.js`, read its head): what an ability wants all at once is cut a few milliseconds a frame as soon as its giant sits there and has rested. The jobs are at the
  end of `paper-acts1.js`: your widest mouth, how each giant holds himself (`HELD`; those go into whichever of his two drawers is being filled just then, right after himself at rest), a tongue out of every mouth, the pane, the ghosts.
  Nothing in there may ask `P.stands` for a giant who is larger out there than behind the bank: that fills his second drawer to the top, and 8 seconds later it is thrown away (`same`).
  A new pose of a giant in an act belongs into that list, or the first picture of it is a long one.
  Used before that is done, a job that has an `act` goes on in the first frames of its act, 18 ms in each (`TE.ahead.room`), and one that has a `ripe` begins 1.5 s after the pond is there.
- `dusk` is for everybody: three sheets round one place and round you. `P.hush` is the same round the common toad. `P.sum`: a sum that comes and goes by its size, and never gets paler.
- **Nothing that can be read lies on anything else that can be read** (`WHO MAKES WAY` in `js/paper-page.js`). Every line written with `V.text` or `V.pop` is known there with its box, frame by frame.
  Whoever was there first stays; a new line goes to the nearest place that is clear of the others, of the slips with the weather (also while a telephone hides them), of how far you have got, of the
  run, of the narrator and of your mouth. Numbers you catch yourself (`rank: 1`) make way for all of them. For your own things: `V.pop` needs nothing; before `V.text` ask `aside(who, x, y, text, z)`;
  `clear(x, y, half, up, down)` finds room for a few lines that belong together (`over` in acts.js); `hang` and `hold` are for a sign that can wait (giants.js).
- A sum on its way to the count passes behind the lines and the bubbles (`passes` lays them on top once more). A bubble goes beside, waits 2.5 seconds at most, and is dropped then, unless it is one of
  those that ask you something (longer than 2.2 seconds). It keeps off the mouth of whoever stands out in front (`gape`).
- `p._strip = 1` on what `V.pop` gives back puts it on a sign. In front of a giant (`TE.giants.behind`) a number has a strip at any hour.
- Forty tongues at once: `behind` in `paper-toads.js` cuts a tongue loose only as far as somebody sits in front of it, so tell it how much room it takes (`room`).

## acts 2: what is there
- `js/paper-acts2.js` cuts all of it while the game runs, with the scissors of `js/paper-nest.js`. No files: 0 of the 10.
- `box` of a picture is exactly as large as what is in it, shadow and all. What is empty costs as much as the rest as soon as it is turned. `node workshop/paper/snug.js <edition folder>` says how much room each has.
- Cut ahead (`js/paper-ahead.js`): whatever is large in the abilities that are there to be used is cut a few strokes at a time (`strokes`) and lies on `shelf`. Each time all of a picture is gone through again and only
  the next strokes are painted: a cloud that took 145 ms in strips takes about 50.
- What is wanted and is not there yet is cut while the act is on, 18 ms in each frame and none in the first (`hurry`). `P.pic` hands out the picture at once; there is nothing on it until its last stroke, and `P.lit` knows.
  So whoever makes one picture out of several asks `P.late()` first (the roof of clouds in acts-d.js does), and the ice comes in from outside when it is finished (`P.slid`). `P.pic(id, blood, i, true)` cuts all of it now.
  The giants themselves are there in the light of 'far' and 'mid' as well, but not on a telephone.
  A new large picture goes into `LARGE` or `MODS` at the end of the file, or the first use of that ability has one long picture again.
- An edge that has come all the way in (flames, dark, rays, leaves) is four strips and is not cut in every frame.
- What stands in front of a mouth says so with `P.inFront` or `P.stands`, or a tongue starts in front of it: lumps, half a lump, the wall of water, stones.
- `P.above`, `P.snow`, `P.top`, `P.over`: what hangs behind the count and behind a number that rises. On clouds, and on snow where it is dark otherwise, both get a strip.
- The turf on the lumps goes by the pond (`TURF`).

## What it costs
Processor time of a frame, public version before it against this one (`cost.js`): level in ponds that have no giants. With every giant in the pond it is cheaper than the old look
(33.5 against 38.4 ms at 390x844@2). Two things had made it dearer: `TE.sheets.any` counted all sheets every time it was asked, and three boxes were 16 large pictures and twelve
large sheets one can see through (`whole` and `glows` in paper-nest.js: with its lid shut a box is one picture). For the first seconds after loading, the pond with every giant is about a tenth dearer
than the old look at 1280x800.
