# The meal after the Moon (29 December)

The owner's wish, in their words: "the player toad starts eating every planet, and after all the planets are done, the sun. And after the sun is done, the earth itself. So that will replace eating the moons over and over again. You can reuse the new eyes that you made for the new moons, just make sure that all the planets have their own distinct personality. [...] the Moon and each planet each give one strong permanent buff, shown in the "You" tab. [...] a few new traits. [...] after the toad eats the earth, there will be an animation that it is the only thing floating in space. And then the player can do a new game plus, which goes into the new galaxy that was made in the frog's belly. It takes place on the earth inside the frog's belly." All of it should be 10 to 14 hours after the first Moon.

## The rules (done: js/data.js X.MEALS, X.ORBIT, X.DEEPER, five genes with `after: 1`; js/core.js)

Order: moon, venus, mars, mercury, jupiter, saturn, uranus, neptune, sun, earth. One hangs in the sky at a time, exactly where the Moon was. What is eaten stays eaten in every life of this galaxy; its buff (`fx`, in words `does`, in short `tag`) stays for good. 10 golden toads each, 20 for the Sun: 100 when the Sun is gone. They become the giga golden frog, and only then the Earth can be eaten. Nobody chooses a Moon any more: X.MOONS, putBack, pickMoon and S.moonType are gone.

- `g.meal()` the row of X.MEALS that is there to be eaten now, or null (the sky is empty for `X.ORBIT.gap` seconds after a meal; after the Sun until the giga golden frog; while adrift)
- `g.upNext()` the row that comes next, there or not. `g.moonM()` how far away it is now, `g.moonW()` how many flies it takes, `g.isReady()`, `g.eat()` (gives back how many golden toads came), `g.coming()` it is still coming round and getting nearer, `g.dark()` the Sun is gone: always night, and the lamp is your stomach (`S.flags.moonless` stays 1)
- `S.course` how many have been eaten in this galaxy (0 to 10), `S.meals` { id: how often ever }, `S.galaxy` 0, 1, 2 .., `S.flags.moonless` the sky is empty, `S.flags.adrift` the Earth has been eaten: there is no pond, he floats
- `g.enter()` new game plus: into the galaxy in your stomach, as an egg. Flies, toads, axolotls, improvements, spawn and genes are gone; hats, warts, rares, golden toads, the giga golden frog, all buffs of the sky and everything licked stay
- events: `arrives` (row) the next one has turned up; `touch` (row); `ready` (row); `eclipse` { golden, meal: row }; `galaxy` { n }; `act` { act } as before (say is the planet's own), `act.id` is one of cloud, rock, off, back, lamp
- words in the rows: come, touch, eaten, taps, act.say. They can be improved, the facts in them are true and have to stay so
- `S.life.eclipses` counts everything ever eaten; "after the first Moon" is still `S.life.eclipses > 0`
- `TE.planets` (js/planets.js): `now()`, `draw(c, id, x, y, r, o)`. A stand-in until the drawings are there

To try things without playing for hours, in the browser: `S = TE.game.state; S.course = 4; S.meals = {moon:1,venus:1,mars:1,mercury:1}; S.life.eclipses = 4; S.flags.moonless = 0; S.run.made = 1e200; S.run.stretch = 200; TE.game.recalc()`.

## The way from planet to planet (the owner's second wish: "Each planet should also get in-between stretch goals, like the goals that were hit before the moon. Just a couple. Each planet needs its own look, with its own eyes and planet features")

- `X.FAR`: fourteen landmarks, two on every leg from the Moon to Neptune, rows like X.MARKS (id, m, name, fx, does, say, plaque; no fly). What they do is for good. `g.ladder` is X.MARKS without the Moon, then X.FAR, then X.BEYOND, and `g.ladder[S.run.marks]` is the next one
- nobody stretches past the planet that is next (as with the Moon) until it has been eaten; from the Sun on nothing is in the way. The distances are fixed (`m` in X.MEALS)
- past the Moon a stretch gets you less far: from planet to planet it is about twelve of them, always. So never reckon with `D.ratio`: `D.further` is how far it is after one more, `g.stretchesTo(m)` how many it takes
- `g.coming()` means only that it takes fewer flies every minute

## Rules for everybody

- Read CLAUDE.md, workshop/kit/BRIEF.md and, for whatever is seen, workshop/paper/PAPER.md first. The look is cut paper: workshop/art/paper/screen.png. Text: dry, warm, short, British, no exclamation marks, no emoji. Pink only for tongues and prices, gold only for what is rare, large or royal. Never spoil what comes next: nobody hears of the Sun, the Earth or what comes after it before it is their turn.
- Eyes and mouths are looked at, large, shut, open and in between, before anybody calls it done. Eyelids stay where they are: nothing lifts a lid.
- It must not be slower than today. Everything that is drawn every frame comes out of a cached picture.
- The page may hold 512 files; there are 496 now, and the five old Moons (moon-harvest, -blue, -honey, -paper, -super, -small) make room for 12.
- The song (js/audio.js) stays exactly as it is.
- The old look (js/sheet-table.js empty) has to go on working: painted by hand, simple is enough.
- Computer (1440x900, 1280x800) and telephone (390x844 at 2). Playwright is installed; use `require('/home/user/toadal-eclipse/workshop/kit/awake.js')` before it, or you only see the title page. Put a pond in with addInitScript; saves are in workshop/kit/saves.
- Paper edition of a folder: `node workshop/paper/edition.js <out> <folder>`.
- After every change `node tools/check.js` and `node --check` on every file touched. Checks about the old Moons are being rewritten by whoever joins everything: leave those alone.
- Work only in your own worktree and only in the files that are yours; if you need a line elsewhere, make it small and say so. Commit often on your own branch, do not push. Four people work on this machine with 4 cores: no more than one browser and one pressing job at a time, and no loops that wait.
- Be quick. The owner is waiting. Good and finished beats perfect: hand over as soon as it is right, with a list of what you looked at and what you did not.
