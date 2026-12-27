# Boxes, breeding and giga frogs, cut out of paper

The owner, 27 December: "Add the giga frogs and breeding to the paper version". The code of `giga-test` is merged into branch `giga-paper` and works
in the paper game, but everything it draws itself is still in the old look: outlines, gradients, glossy. This is the plan for cutting it.

## Rules
- The look: `PAPER.md`, and `workshop/art/paper/screen.png` is the measure. The engine: `ENGINE.md`. Flat cut paper, a hard shadow to the lower left, a
  thin lit edge to the upper right, grain, no dark outline, no gradients that look like plastic. A giant is a larger sheet of paper, not a blown-up small one.
- The old look stays as it is in `giga-test`: with an empty sheet table nothing changes, dot for dot.
- Rules and numbers (`rares.js`, `core.js`, `data.js`) are not touched. The road to the Moon is as long as it is.
- Text is not touched unless it is about something that looks different now. No exclamation marks. Pink only for tongues and prices, gold for rare, large, royal.
- Never slower than the old look of the same scene (`cost.js`). Nothing may read pixels back (`getImageData`): the game also runs from a folder, and there a
  picture out of a file cannot be read. Whoever still does (`rarepage.js` frame) gets another way.
- Sheets: fetched when needed, first come first drawn: `want`, `soon` (all sheets are fetched quietly once the pond is open), `coming` (paint nothing, not
  the old drawing). **An online page holds 512 files and 454 are taken.** Each part below has a budget of files; one sheet is two files. Put many small things on one sheet.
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
