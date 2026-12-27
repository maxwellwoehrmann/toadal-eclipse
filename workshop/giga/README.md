# Boxes, breeding and giga frogs: the test build

Phase two in the old look, joined on 26 December because the owner asked to try it. The page: https://claude.ai/artifact/5eqgkP4dxtxMiV595aavVo (private to the owner). It is not part of the release, of the live game or of the paper game.

- `giga-test.bundle`: the branch `giga-test`, commit `91d028e`: `all`, the eleven `r-*` branches and `bc67101`, with what had to be mended on the way. Get it back with `git fetch workshop/giga/giga-test.bundle giga-test:giga-test` (fetch all branches of origin first).
- `test-ponds.js`: the page before the game with six ponds. In the page it takes the place of `js/main.js` in `index.html` and loads `js/main.js` itself; there `js/main.js` saves under `toadal-eclipse-giga` instead of `toadal-eclipse`.

`node tools/check.js` in it: 49,393 checks passed. Tried with real presses in Chromium at 1280x800: box, breeding, egg, hatching, in charge, "Become one", seven abilities, taps, and save and reload in all six ponds. At 390x844: the same, but not the abilities one by one, nor all six ponds.

## Mended on 27 December

1. **The road to the Moon.** `pace.js`: 3.48 h (six games, 3.30 to 3.99), first life 10.3 minutes. Before: 2.15 h. 24 games of the bot with everything used: 3.45 h on average, from 2.61 to 4.37; 5 of the 24 are below 3 h. What changed, all in `js/rares.js`: in charge gives 5 to 27% (`X.TIERS`), a giga frog catches half as much again as its kind did (`X.WORTH`), the next one of a kind takes five times as many (`X.MORE`), boxes come from the third life on (`X.FROM`), recruits come slower and stop at two for every one bought (`X.CALL`), the young of the Surinam toad do not count towards five hundred, abilities pay about a third of what they did and rest a third longer.
2. **A giant asks first.** A tap on it brings up a sign, a tap on the sign does it. Taps in the middle of catching flies, and taps with a fly in reach, do neither: 80 quick taps set off nothing on either size.
3. **Speed.** Processor time per picture, same machine, before and now: the giants 191 and 141 ms at 1280x800, 74 and 48 at 390x844; five hundred 121 and 86, 45 and 37. The gain is mostly in things every late pond has (eyes, empty edges of pictures, flies), so it can be brought into the released rules as well.
4. Four sound names that two files used have been told apart. No note is asked for that nobody can hear.

## Open

1. On a phone a giant seldom gets to ask, because there is nearly always a fly within reach of the finger: in the test one of five did. The round button is the sure way there.
2. With 14 giants the abilities fill two rows and the streak badge sits on them. In paper it is above them, and above what is said (`js/paper-rares.js`, `above`).
3. "In charge" on a phone: narrow, long columns. In paper everybody in charge has a slip as wide as the page (`row`).
4. `r-actsd` was marked unfinished by its builder and is in. Of the 36 abilities of hatched frogs only a few have been pressed.
5. Choosing a rare frog as yourself for the next life has not been tried.
6. Not tried on a real phone, in Safari or in Firefox. Nobody has listened to it.
