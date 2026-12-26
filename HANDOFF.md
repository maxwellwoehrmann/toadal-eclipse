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
| `r-*`, `all` | phase two, put on the shelf by the owner: boxes, rare and giant frogs, breeding, abilities | 8 of 11 parts finished, not merged (`workshop/kit/PHASE2.md`) |

The live game is a private claude.ai artifact of the owner: https://claude.ai/artifact/2tLPQ6VwdUnsTVo9nHJtbF . It serves `index.html`, `css/` and `js/` of `main` (without `workshop/`). Only the owner can share or update it. The ponds of its players are saved in the artifact's own database; Settings, "Copy", gives a pond as text that can be pasted into any other copy of the game.

## 2. Where it stands now

Work was taken up again on 26 December, on `claude/wonderful-tesla-g16o6u`.

- **The next release** is commit `bc67101` of that branch (`index.html`, `css/`, `js/`), the one before the engine of `paper` was merged in. The merge changes nothing one can see (checked dot for dot by somebody who did not write it), but it has not been through the page tests as a release. In `bc67101` the 8 findings are mended. The whole code has been read once more by four readers, and what they found is mended too: several ways to lose a pond (`workshop/proto/ponds/`, tests for each), flies nobody could catch, the Moon that could not be pressed out of the stomach through the goldfish bowl, credits that began at their end, and smaller things (see the log). **The live game still has the ways to lose a pond.** Before this goes live the owner has to say so.
- **A private copy to try it**, not the live game: https://claude.ai/artifact/HWrT6wxAzT6uUEeEf35SJe (old look, for how it plays).
- **The paper game**, the first thing one can really play in the new look: https://claude.ai/artifact/VHgzpxwKUKMco1bE7BUaHd . Source in `workshop/toy/paper/game/`; `sh workshop/toy/paper/game/make.sh` puts it together out of the game's own rules (`js/`) and the pond of the page to play with (`../page`). Only what has been cut can be had there: six kinds, no odd flies, no landmarks as pictures, always the same evening.
- **A page to test breeding**, old look: https://claude.ai/artifact/5eqgkP4dxtxMiV595aavVo . It asks which of three ponds you want (first egg, eighth life, twentieth life). It holds `bc67101` and so far only spawn, eggs and genes. On 26 December the owner asked to try phase two there (boxes, breeding of rare frogs, giant frogs, abilities): the `r-*` branches are being joined for that in a separate working copy which is not in this repository yet. Until that is done, the paper work rests.
- All three pages were made by the session that works on this branch, in the owner's account. None touches the live game or its ponds.
- **The full game in paper** is the owner's wish of 26 December; how and in what order: `workshop/paper/FULL.md`. Cut since then, first round, seen by nobody but their makers and the session: three pairs of kinds (`kin-*`), `garden`, `water`, `hud`, `odd-a`. Their reports in short are in `workshop/paper/done/*.json`; what the engine has to do for `hud` is in `workshop/paper/page/hud.patch`. Next: `moon`, `tongue`, `page-frame`, `page-shop`, `powers`.
- **The engine for paper**: the findings of the independent look are mended (`ee9b363`). 109 stills are equal to `bc67101` in the pond. Not compared: tongue, poked, crowd, lamp, bodies, golf, powers, finale, courtphone. The table of sheets is still empty, so nothing in paper shows in the full game.

## 3. What to do next, in this order

**A. Release it.** The 8 findings are mended. Then the tests of section 5, show the owner, and after their yes merge into `main` and hand the files to the owner for the artifact. Old ponds must not show anything of a first life.

**B. The new look, cut out of paper.** The owner chose it on 25 December from two finished pictures: `workshop/art/paper/screen.png` (approved, this is the measure of everything), `close.png`, `strike.png`, `cast.png`.
- `workshop/paper/PAPER.md`: the rules of the look, for whoever draws. `workshop/paper/PLAN.md`: all 1,388 drawings of the game in 57 parcels, what is settled, the contract for sheets, and in section 4 what changes in the code. `plan.json` is the same for programs.
- `workshop/paper/kit/`: scissors, paper, light; `sheet.js` to look at things, `bake.js` to bake sheets.
- Parcels so far: `letters` passed. `cast` (the big toad, and the pattern every other animal follows), `flies`, `fx` and `light` are cut and went through two looks; one or two musts are open in each (`OPEN.md`, part 2). The other 52 have not been begun. `cast` and `light` come first, because nearly everybody waits for them.
- **In the middle of being changed when work stopped** (their third round; the code is newer than what the critic saw, so look at it with fresh eyes): `cast` (the big toad got a body for when he hangs in the air), `flies`, `fx`, `light`. The sheets in `paper/out/` are baked from the newest code; `paper/out-round2/` holds the ones the critic judged. `paper/proof/*.jpg` shows every parcel so far, `cast-now.jpg` the toad as he is now.
- Decided on the way and only written down in PLAN.md: the Moon sleeps at first, opens one eye now and then to look at you, and keeps both half open from "The Moon has noticed." on. Shop pictures lie on dark cards. Water has no mirror image. The other frogs are shown at 0.72 of your scale.
- Then the frogs. **The owner has been promised, as the next lookbook, all kinds side by side: mouth shut, mouth open, tongue out.**
- `workshop/toy/paper/page/`: a small page in the new look to play with (tap a fly, he catches it). It runs at about half the cost per frame of today's game. The owner has been promised the link once it holds up; 8 findings are open (`OPEN.md`, part 3), one a must: the empty tongue must not lie across his own eye.
- The live game changes to the new look in whole families only, never half and half.

**C. The engine for it.** Have `paper` checked by somebody who did not write it (is every picture still the same dot for dot, is nothing slower: `workshop/paper/engine/BASELINE.md`), then go on with step 3 of PLAN.md 4.8.

**D. Later.** The tongue that lies about at rest, eyes in the hedge for the crowd, a lick that changes with every improvement, "Send it on" under the postcards and a preview picture for links (all in `workshop/kit/PHASE1.md`; they wait for the new drawings). Then phase two, more frogs behind stretch goals included, then phase three (frogs on the Moon and in other galaxies).

## 4. What the owner wants, in their own words

- The road to the Moon: "there was a concrete goal to work towards, that was difficult but visible, and once after hours of work, i finally got there, it opened a whole new world of things to do. [...] **we absolutely must keep that**". And: "the pacing right now feels pretty good". So no price, distance or landmark changes; `node workshop/kit/pace.js <folder>` must say ok (the Moon after 3 to 4.2 hours, the first life 8.5 to 13 minutes).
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
