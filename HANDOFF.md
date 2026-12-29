# Toadal Eclipse: handoff, 26 December 2026

A finished browser idle game about a bored toad whose tongue grows until it reaches the Moon. Plain script files, one global `window.TE`, a 2D canvas with a page around it, **no build step**: open `index.html`, or serve the folder. `README.md` says what every file does.

New here? Read this file, then `workshop/kit/BRIEF.md` (house rules). To continue with Claude Code, paste `HANDOFF_PROMPT.md` into a new session opened on this repository.

## 1. What is where

| branch | what it is | state |
|---|---|---|
| `main` | the version that is **live** (kings and queens event), plus this handoff and `workshop/` | live, all tests passed |
| `first` | the new first fifteen minutes: his tongue fetches the shop, Gerald's first catch, the fly that gets away across the Moon, a clearer shop | as it was at the handoff. Its 8 findings are mended on the branch below, not here |
| `paper` | `first` plus an engine that can take in pictures cut out of paper; nothing visible has changed yet | steps 0 to 2 of `workshop/paper/PLAN.md` 4.8 are done and committed. **Nobody has checked them independently** |
| `claude/wonderful-tesla-g16o6u` | `first` with its 8 findings mended, what four fresh readers found in the whole code mended as well, and all paper work since the handoff | **work goes on here.** Not merged into anything, not live |
| `r-*`, `all` | phase two, put on the shelf by the owner: boxes, rare and giant frogs, breeding, abilities | all 11 joined in a test build (`workshop/giga/README.md`), not merged into anything that is released (`workshop/kit/PHASE2.md`) |

The live game is a private claude.ai artifact of the owner: https://claude.ai/artifact/2tLPQ6VwdUnsTVo9nHJtbF . It serves `index.html`, `css/` and `js/` of `main` (without `workshop/`). Only the owner can share or update it. The ponds of its players are saved in the artifact's own database; Settings, "Copy", gives a pond as text that can be pasted into any other copy of the game.

## 2. Where it stands now

Work was taken up again on 26 December, on `claude/wonderful-tesla-g16o6u`.

- **The next release** is commit `bc67101` of that branch (`index.html`, `css/`, `js/`), the one before the engine of `paper` was merged in. The merge changes nothing one can see (checked dot for dot by somebody who did not write it), but it has not been through the page tests as a release. In `bc67101` the 8 findings are mended. The whole code has been read once more by four readers, and what they found is mended too: several ways to lose a pond (`workshop/proto/ponds/`, tests for each), flies nobody could catch, the Moon that could not be pressed out of the stomach through the goldfish bowl, credits that began at their end, and smaller things (see the log). **The live game still has the ways to lose a pond.** Before this goes live the owner has to say so.
- **A private copy to try it**, not the live game: https://claude.ai/artifact/HWrT6wxAzT6uUEeEf35SJe (old look, for how it plays).
- **The small paper game**, the first thing one could really play in the new look (six kinds, always the same evening). It stood at the public address below until 27 December. Source in `workshop/toy/paper/game/`, put together by `make.sh`; artifact version `1798325976-94cf` was the last one.
- **A page to test boxes, breeding and giga frogs**, old look: https://claude.ai/artifact/5eqgkP4dxtxMiV595aavVo . It asks which of six ponds you want. Phase two joined with `bc67101`; what it is, how to get the code back and what is open: `workshop/giga/README.md`. 
- These pages and the one below were made by the session that works on this branch, in the owner's account. None touches the live game or its ponds.
- **The full game in paper is there** (the owner's wish of 26 December). Everything the game draws has been cut: 17 kinds, 8 ponds, all flies, callers, hats, landmarks with the views behind them, genes, the shop, the ending, the evening between two lives. It is the same code and the same rules as the old look; with an empty `js/sheet-table.js` the same files are the old look dot for dot.
  - Put together: `node workshop/paper/edition.js <folder>`, then `node workshop/paper/online.js <folder> <folder2>` for claude.ai (a page there may hold 512 files; that joins the scripts).
  - **Online and public** since 27 December, at the owner's word: https://claude.ai/artifact/VHgzpxwKUKMco1bE7BUaHd . The owner, 27 December: push every update straight to this page, there is no need to ask each time. It reaches players, so only what is finished, checked and looked at goes there. This is about the paper page alone: the original game (`2tLPQ6VwdUnsTVo9nHJtbF`) stays as it is until the owner says otherwise. The private copy (https://claude.ai/artifact/Jbmp8v9QekACu9dPxKSxWQ) is not used any more
  - What is on the public page is the commit "The name Jill: a wizard's cape, with stars on it" of this branch (local branch `paper-public`; version `1798497882-034e`, 28 December; the version before is `1798495171-a132`): **the road after the first Moon** (see section 4: five golden toads a Moon, a Moon that is flung out and drifts back, dearer genes), **the giga golden frog** (`js/gild.js` how a hundred become one and where it sits, `workshop/paper/things/gild.js` the drawing, `X.SPRING` its ability; the golden toads have a row of their own at the top of the toads in the shop, with a Moon where the price would be, and the button is under it: `drawGold` in `js/ui.js`, the owner's wish of 28 December; in the Guide there is only the story; a pond to try it: `workshop/kit/saves/g-golden.save`, made by `node workshop/kit/golden.js`), eyes of its own for every kind of Moon (`FACES` in `workshop/paper/things/moon.js`, pressed with `sh workshop/paper/bake/moon-bake.sh`), what putting the Moon back does in its window. Before that: **hats are for life** (the owner's rule: `wear()` in `js/core.js` only works in the egg, a click in the You tab says so on the hat), the menu pads are whatever one sits on in the pond of this life (`KINDS` in `js/title-pads.js`), the whole Moon behind you in the eclipse (`foot`, `wide` in `light.data.json`), and in the clawed frog and the Surinam toad as well, the name ToadIsPretty (every wart), **a title page every time the game is opened** (`js/title.js` the scene, `js/title-pads.js` the menu on three lily pads, `css/title.css`; the owner chose it out of five), with a wart for catching the fly on your nose, the Moon does not lift a lid any more, the name Matte and a small monstera, the giants no longer sit in front of each other's eyes (`apart()` in `js/giants.js`, tested in `tools/check.js`; who lies flat goes in front, under the Moon), the boxes in front of the spadefoot next to you, the outline of every hat, true words about recruits (`R.wants(kind)`: how many there are still to buy for a giga frog), the fox of somebody called Fox and the cape of Michael, the capybara of Zo, nothing written across your eyes on a telephone, MakeItSaucy, the weak spots of the giga part mended, "Words on the pond" in Settings for the pond, the other tabs and the windows, and the Moon's left lid mended (it goes up by way of a picture between half and wide). The version before is `1798488669-f5d0`. The four menus that were not chosen are kept in `workshop/title/` (pictures: `workshop/title/shots/`). Whatever opens the game in a browser to look at the pond needs `require('../kit/awake')` first, or it looks at the title; the title has tools of its own, `workshop/title/try.js` and `shot.js`. It holds everything from the owner's play-test of 27 December, and since that evening **boxes, rare frogs, breeding and giga frogs, all of it out of paper** (the owner: "Add the giga frogs and breeding to the paper version"). Ponds of the version before go on in it unchanged; the first box comes after about half a minute. The version before is commit `a6af532`.
  - How the giga part is built, part by part: `workshop/paper/GIGA.md`. 491 of the 512 files a page may hold are used. `node workshop/paper/everyact.js <edition folder>` presses all 14 giants and all 36 abilities of hatched frogs, says which did not start or did not end (exit code 1), and who still paints by hand.
  - **Words on the pond** (Settings, Comfort; the owner's wish of 28 December): all of them, small, only the useful ones. `S.set.words` 0, 1, 2; `TE.wordy` in `js/core.js`, `V.words`, `<html data-words>`. What is painted goes through `V.small` and `V.spare` in `js/scene.js`; a line says `need: true` or `false` where the rule there gets it wrong. The page is in `css/words.css`; what the narrator says is only seen in the third stage if it has `need: 1` or a priority of 8. It changes what is painted and never what is paid.
  - Some names do something hidden (`js/names.js`, the owner's wish of 27 December): Seb holds a Negroni, Maxwell a beer, and with Zo sits a very young capybara with a satsuma on its head (28 December; in front of the toad and not in the arm, or the satsuma is gone under the chin); Fox has a fox asleep there. Michael wears a dark cape and Jill a wizard's, with stars on it (`js/cape.js`, the two cloths are in `CLOTH`): one cut for each of the fourteen bodies and for the common toad, cut while the game runs, so it needs no sheet. **A new body needs a line in `CUT` there**, and `tools/check.js` says so; ToadLikeFly, ToadStretchTongue and ToadGoGiga are wishes that come true once. MakeItSaucy puts a produced beat under the frogs' song for as long as you are called that (`js/saucy.js`; every sample is worked out in numbers). **The song itself is perfect, says the owner, and stays as it is**: `node workshop/kit/song.js <folder> prove` before and after anything near `js/audio.js` must print the same. Nothing in the game mentions them, and nothing should.
  - Ponds of the small paper game are taken over by themselves, from the browser, from the account and from an open tab (`small()` in `js/main.js`, tests in `workshop/proto/ponds/h.js`). Fewer than 20 flies caught: he starts afresh. A pond from another page comes over through the box in Settings.
  - How it is built and what to keep to: `workshop/paper/ENGINE.md`. What is weak: `workshop/OPEN.md`, part 4.
- **The engine for paper**: `js/sheets.js` and one new file per family, `js/paper-*.js`. In the old files there is one line where a thing is painted.

## 3. What to do next, in this order

**A. Release it.** The 8 findings are mended. Then the tests of section 5, show the owner, and after their yes merge into `main` and hand the files to the owner for the artifact. Old ponds must not show anything of a first life.

**B. The new look, cut out of paper.** The owner chose it on 25 December from two finished pictures: `workshop/art/paper/screen.png` (approved, this is the measure of everything), `close.png`, `strike.png`, `cast.png`. It is done; the owner has to play it. After that:
- What the owner and the players find. The question whether it takes the place of the live game is still open (never without asking).
- A real telephone, Safari, Firefox: nobody has tried it there.
- `workshop/paper/PAPER.md`: the rules of the look, for whoever draws more. `workshop/paper/things/` are the drawings, `bake/` how they are pressed into sheets, `out/` the sheets, `proof/` pictures to look at.
- Tools, all in `workshop/paper/`: `shot.js` (pictures of any scene), `cost.js` (is it slower than the old look), `same.js` (is the old look the same dot for dot), `leftovers.js` (what is still painted the old way), `names.js` (is everything there that the code asks for), `press.js` (press on everything, any errors).

**D. Later.** The tongue that lies about at rest, eyes in the hedge for the crowd, a lick that changes with every improvement, "Send it on" under the postcards and a preview picture for links (all in `workshop/kit/PHASE1.md`; they wait for the new drawings). Then phase two, more frogs behind stretch goals included, then phase three (frogs on the Moon and in other galaxies).

## 4. What the owner wants, in their own words

- The road to the Moon: "there was a concrete goal to work towards, that was difficult but visible, and once after hours of work, i finally got there, it opened a whole new world of things to do. [...] **we absolutely must keep that**". And: "the pacing right now feels pretty good". So no price, distance or landmark changes; `node workshop/kit/pace.js <folder>` must say ok (the Moon after 3 to 4.2 hours, the first life 8.5 to 13 minutes).
- **After the first Moon** (29 December, takes the place of eating the Moon twenty times): "the player toad starts eating every planet, and after all the planets are done, the sun. And after the sun is done, the earth itself. [...] all the planets have their own distinct personality. [...] So once you eat the sun, you'll have 100 golden toads. You can make the Giga Golden Toad, and then the final frontier will be eating the earth itself. [...] it is the only thing floating in space. And then the player can do a new game plus, which goes into the new galaxy that was made in the frog's belly." "I want the Moon and each planet to each give one strong permanent buff, shown in the You tab." "Each planet should also get in-between stretch goals, [...] just a couple". "all of these changes should add around 10-14 hours of gameplay after the player first eats the moon". The rules, function by function: `workshop/PLANETS.md`. In short:
  - `X.MEALS` in `js/data.js`: Moon, Venus, Mars, Mercury, Jupiter, Saturn, Uranus, Neptune, Sun, Earth; what each does for good, how many golden toads (10 each, 20 for the Sun, 100 in all) and everything that is said. `X.FAR`: two landmarks on every leg. `X.GOLD`: 5% each, always 100 for a giga golden frog. Five genes with `after: 1`.
  - `X.ORBIT`: how long each takes to come round. Everything there is counted from how many flies the last one took, and gets easier while it comes round: the stretches on the way as well as the pull. Fixed prices do not work: with them one pond stood in front of Mars for eight hours and another ran past it in one minute.
  - `X.DEAR`: genes above 150 spawn cost far more than their rows say. Below that nothing has changed.
  - `X.DEEPER`: how much more the Moon takes in the galaxy inside (`S.galaxy`).
  - Ponds from before (`mend` in `js/rares.js`): the Moon has been eaten once and for all, the other times still count 1.5 each (`S.moons`), Venus is next.
  - `node workshop/kit/moons.js .` plays on after the first Moon and must say ok (10 to 14 hours from there to the Earth).
- "phase one being fun off-rip to be playable and marketable. We can flesh out phase two and three later on". Early lives are about "get more flies!".
- "Don't make the King Queen idea crazy."
- "no rush, i want quality over urgency", "keep me updated with small lookbooks each step of the way".
- The look: "everything needs to be in the same art style", "the whole thing should be like a painting", "it cant be laggy, thats critical", "there's something fun and comical about the current cartoon 2d. i dont want to lose that, but i need better precision in terms of the frogs", "it needs to have it's own style but also derived from what works".
- Turned down, with these words: "too blurry and uncanny valley", "vibecoded", "not something a real game designer would publish". About mouths, five times: "something a little bit off on the mouths", "it doesn't look like the tongue is protruding from the mouth". Look at every mouth, shut, open and in between, before showing anything.
- Phase two, when its time comes: boxes with rare frogs, breeding, eggs, armies that turn into giant frogs, abilities to press, frogs behind stretch goals, depth for people with a thousand hours of Isaac, Gungeon and Slay the Spire.
- Never: real money, anything daily, anything that nags. Odds and numbers shown to the player are true.
- Text in the game: dry, warm, short, British spelling, no exclamation marks, no emoji, clear beats clever. Pink is for tongues and prices only, gold for what is rare, large or royal.
- Don't spoil the ending for them.

## 5. Running and testing

```
node tools/check.js                      rules and numbers, about 17,000 checks, 15 s
sh workshop/setup.sh                     once: puts the workshop where its scripts expect it, checks out first and paper beside it
node workshop/kit/pace.js .              whole games by a bot: how long is the road to the Moon, 2 min
node workshop/kit/moons.js .             the same bot after the first Moon, up to the Earth: how long that takes and what it waits for, 2 min
GAME=$PWD PORT=8160 node workshop/kit/serve.js &     serves a folder
bash workshop/proto/suite.sh 8160 3      22 page tests in a real browser, about 4 min
bash workshop/proto/one.sh 8160 still dir/still.js   one test alone (still is real time and fails on a busy machine: run it alone)
cd workshop/paper/kit && node sheet.js common0,cow out.png          looks at drawings of the new look
```
Needs Node 20 or newer, Playwright with Chromium, `@napi-rs/canvas` for the paper kit, Python 3 with Pillow for pressing WebP. `setup.sh` installs the two Node packages if they are missing.

The notes and scripts in `workshop/` name an old folder, `/tmp/claude-0/s/994539699558/scratchpad`; `setup.sh` makes that path a link to `workshop/`, so everything runs unchanged. `wt-first` and `wt-paper` in the notes are the two branches, checked out inside `workshop/`.

Never tested: a real phone, Safari, Firefox, the sound by ear. Everything was measured in Chromium that paints with the processor alone.

## 6. Left out of this repository on purpose

- Photographs and pictures of other people's games that were used to learn from (`refs/` in the notes): they belong to others. `workshop/artkit/animals/` has what was learned from them, with sources. Where a note tells an artist to open `refs/`, look up photographs of the real animal instead.
- Most films, contact sheets and trial pictures: the tools paint them again. What is here: small copies in `workshop/paper/proof/` and `workshop/toy/paper/look/`, both looks in `workshop/lookbooks/both-looks.jpg`, and the new opening as a film, `workshop/lookbooks/new-opening-first-90-seconds.mp4` (still with the old drawings, one round of repairs before the current state).
- The bold ink look (the other candidate) is only here as pictures and code, `workshop/art/ink/`: it is not going to be used.
