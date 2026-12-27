# The full game in paper

**Done on 27 December.** What follows is how it was decided and shared out. How things are now: `HANDOFF.md` and `ENGINE.md`.

Decided on 26 December. The owner plays the paper game (`workshop/toy/paper/game`) and wants every feature of the full game in it.

**Changed on 27 December: nothing is hidden, there is no gate.** Everything that has not been cut by hand is shown as the converter makes it. How it is done and who does what: `ENGINE.md`.

## How

The full game (`js/`, `css/`) puts on the paper look. Nothing is built a second time in the small paper game. It stays online as it is until the full one is better in every respect, then the full one takes its place at the same address and takes its ponds over (same save text, `TE.saveText`).

- **The paper edition** is the full game with `TE.sheets` on and a gate: whatever has no paper picture yet does not appear in it at all. It is not offered in the shop, does not fly past, is not mentioned. Old drawings never stand beside paper.
- The gate only ever gets shorter: one parcel handed in is one family let in.
- With the switch off the game stays what it is today, dot for dot. The road to the Moon stays as long as it is.
- Something hidden that is needed for the road to the Moon must not make the road impossible or longer. Then its picture comes first.

## Order

1. garden, moon, water, tongue, hud, page-frame, page-shop: the first screen. In the engine at the same time: you, tongue, star, kinds, flies (PLAN.md 4.8, steps 3 to 5).
2. odd-a, powers, marks-near, icons-first, faces, weather, seats: the first half hour.
3. hats, converted, lives, page-court-pool, kings, cows, page-post, genes-a, kin-wood-cane: the first life to its end, and the second.
4. All other kinds, ponds, landmarks and genes. finale last.

## For whoever cuts a parcel

- Read PAPER.md (all of it), PLAN.md sections 1 and 2, your own parcel in section 3, and its entries in `plan.json` (`entries[<id>]`: what it is, where the game draws it today, sizes, how it moves). Look at `workshop/art/paper/screen.png` and `close.png` first: they are the measure.
- What is approved already is reused, not cut again: `kit/cut/*`, and `workshop/toy/paper/paint/*` with its sheets in `../page/sheets` (sky, land, water, Moon, numbers, the shop slips of `game/game.css`). The owner has seen and liked these.
- Look at finished parcels before you begin: `things/fx.js`, `things/flies.js`, `proof/fx-1.jpg`, `done/fx.json`.
- Your files only: `things/<key>*.js`, `bake/<key>*.json`, `out/<key>*`, `proof/<key>*`, `done/<key>.json`. If something shared has to change, write it into your report. Never change frame objects that other things share: make your own copies.
- One hand: same light from the upper left, same paper, same flat shadows, no gradients, no glow, no outlines all round, no two alike side by side, nothing mirrored that has light on it.
- Pink only for tongues and prices. Gold only for rare, large, royal. Letters only from the font of parcel letters.
- Nobody grins. Every mouth is looked at shut, half open and open.
- Look at your pictures yourself, large and at the size on a phone, on the grounds they will stand on, next to the approved picture. Redo what looks like clip art. Better fewer things that hold up than all of them half good: say what is missing.
- Sheets: as small as they can be without showing it. Write their size into the report.
- The machine is shared: 4 cores, several people. Put `nice -n 10` in front of everything heavy, keep each command under a minute, leave no program running, and stop only what you started.
- Do not commit, do not push, do not touch `js/`, `css/`, `index.html`, `tools/` or anybody else's files.
- The report: what is finished, what is missing, what looks weak, names and numbers the engine needs, which pictures to look at (full paths), what was not tested. One page.
