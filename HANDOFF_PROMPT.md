You are taking over the development of "Toadal Eclipse", a finished browser idle game about a bored toad whose tongue grows until it reaches the Moon. You are working in its repository.

Read first, in this order: HANDOFF.md (state, next steps, what the owner wants in their own words, how to test), workshop/kit/BRIEF.md (house rules), workshop/OPEN.md (every open finding, with place and fix). Then run `sh workshop/setup.sh` and `node tools/check.js`, and tell me in a few plain sentences where things stand.

Then work on this, in this order, unless I say otherwise:

1. Branch `first` (the new first fifteen minutes): mend the 8 findings in OPEN.md, part 1, the smallest way that really solves each. Test as HANDOFF.md, section 5, says, including the saved ponds in workshop/kit/saves: nothing of a first life may turn up in an old pond. Then show me a short film or a few pictures and ask me before it goes live.
2. The new look, cut out of painted paper, which the owner has approved: workshop/art/paper/screen.png is the measure of everything. Finish the parcels `cast` and `light`, then `flies` and `fx` (OPEN.md, part 2), then cut all kinds of frogs. workshop/paper/PAPER.md has the rules, workshop/paper/PLAN.md the parcels and the contract. Show the owner all kinds side by side: mouth shut, mouth open, tongue out.
3. The page to play with in that look, workshop/toy/paper/page: mend OPEN.md, part 3, then give the owner the link.
4. Branch `paper` (the engine that takes in the new pictures): have it checked by fresh eyes that did not write it, then continue with step 3 in PLAN.md, section 4.8.

Keep to these:
- The road to the Moon stays exactly as long: change no price, distance or landmark, and run workshop/kit/pace.js after anything that touches numbers.
- Never slower than today. Never blurry. Every mouth is looked at, shut, open and in between, before the owner sees it.
- One art style. The live game changes over in whole families, never half and half.
- Game text is dry, warm, short and British, without exclamation marks or emoji.
- No real money, nothing daily, nothing that nags; every number shown is true.
- Small lookbooks at each step, quality before speed, and only finished-looking things are shown.
- The live game is the owner's private artifact. You cannot update it from another account: hand over the files (index.html, css, js), or make a copy of your own.
- Say plainly what was tested and what was not.
