# Boxes, breeding and giga frogs: the test build

Phase two in the old look, joined on 26 December because the owner asked to try it. The page: https://claude.ai/artifact/5eqgkP4dxtxMiV595aavVo (private to the owner). It is not part of the release, of the live game or of the paper game.

- `giga-test.bundle`: the branch `giga-test`, commit `9595088`: `all`, the eleven `r-*` branches and `bc67101`, with what had to be mended on the way. Get it back with `git fetch workshop/giga/giga-test.bundle giga-test:giga-test` (fetch all branches of origin first).
- `test-ponds.js`: the page before the game with six ponds. In the page it takes the place of `js/main.js` in `index.html` and loads `js/main.js` itself; there `js/main.js` saves under `toadal-eclipse-giga` instead of `toadal-eclipse`.

`node tools/check.js` in it: 49,377 checks passed. Tried with real presses at 1280x800 and 390x844: box, breeding, egg, hatching, in charge, "Become one", the abilities of all 14 kinds (desktop), the next life with rares kept, save and reload, seven old ponds.

## Open

1. **With rares the Moon comes too soon**: 2.15 h by `pace.js`, where 3 to 4.2 h is the rule. The same build with rares left alone: 4.14 h. Must be settled before any of this is released.
2. Pressing a giant in the pond sets off its ability. So does a tap at a fly that misses and lands on the giant behind it.
3. Five giants make the pond heavier: 18 pictures a second at 1280x800 against 24 in a late pond without them (Chromium, painting with the processor alone; 42 against 46 at 390x844).
4. With 14 giants the abilities fill two rows and the streak badge sits on them.
5. "In charge" on a phone: narrow, long columns.
6. Four sound names are used in two files each (`leap`, `surface`, `hush`, `blink`); some notes are too high to play.
7. `r-actsd` was marked unfinished by its builder and is in. Of the 36 abilities of hatched frogs only a few have been pressed.
8. Choosing a rare frog as yourself for the next life has not been tried.
