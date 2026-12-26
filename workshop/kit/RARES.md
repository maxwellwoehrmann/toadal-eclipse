# Toadal Eclipse: rares, boxes, eggs, giga frogs, abilities

Read BRIEF.md first (house rules, code layout, hooks, tools). This is the plan for the largest addition the game has had. About a dozen
people are building it at the same time, each in files of their own. **A plain version of everything already works** (branch `all`): you
replace your part's plain version by something wonderful. Nobody waits for anybody.

## What the owner asked for (dictated, so read "loop box" as loot box)
"We need a loot box mechanic. You need a random chance to get a loot box where you spend flies, and the more flies you spend, the rarer
chance you have of getting a rare frog, a unique frog that you can then make breed with other rare frogs, you have to lay eggs, and then
you hatch frog eggs and you get rare egg frogs. There are unique variants of each of the frogs that already exist, and these are only
acquirable through the loot box. And it's pure randomized. And then there's also some cool interplay between them breeding and creating
special abilities. And maybe these could either be the starter frogs, or the frogs that you can actually build the armies with. But then
also there should be ways that the frogs mature. If you get like 500 of the same type of frog, they can all coalesce into one giga frog of
that type, and then it would have some special ability, because like when you hit a breakpoint at 100 frogs, you get 2x on that frog. It's
kind of like that, but it's also visual and it affects the ability and maybe unlocks more abilities. We have like that one ability with the
sonic croak where all of the frogs chirp at once. That's great, but we need more things like that, abilities that you can click and go off
and have different mechanics at different times. And the way the eggs look are procedurally generated."
And later: "We don't like the animation of the mouth and tongue, it doesn't look like the tongue is protruding from the mouth. Some of the
frogs don't really look like frogs, the proportions don't make sense. Pull up real references for actual frogs. Make sure everything is
proportional and relatively sensible, and then also looks cool and is fun, but also all in the same art style. The breeding needs to be
procedural, but within the realms of possibility and not get too ridiculous. And same thing with the Giga frogs. Make no mistakes."

So: **playful things happen, but the animals are real animals.** No wings, no halos, no cartoon monsters. A giga frog is a believable, enormous
frog. (All frogs are being redrawn from photographs by another group at the same time, behind the same functions: drawToad() and its pose stay.
Do not draw frogs yourself; call drawToad(). Never edit js/toads.js.)

## How it fits together
1. **Box.** Now and then (about every six minutes) a box floats by. Tap it, and it is yours; if you do not, it gets stuck in the reeds and waits.
   Up to D.boxRoom (3) wait for you. To open one you pour flies in: the more, measured in minutes of what your pond makes, the better the odds.
   Always flies, never money. The odds on the page are the real ones: R.odds(flies).
2. **Rare.** One frog that there is only one of: a kind, a tier (X.TIERS), something in its blood (X.ELEMENTS), one to three knacks (X.KNACKS),
   real frog genes (X.GENOME: two of each, one copy shows a little, two in full) and a name.
3. **In charge.** A rare can be put in charge of its kind (D.leadSlots: one place at first, a second for the first egg you hatch, a third for your
   first giga frog, more from genes). Its whole kind then wears its colours, catches more, and recruits turn up by themselves: that is the army.
   A cross between two kinds is in charge of both, of the second at half strength.
4. **You.** At the start of a life you can be one of your rares. You have its look, its knacks and its ability, and it takes no place in charge.
5. **Breeding.** Two rares lay an egg. It takes minutes, less if you sit on it (tap). Out comes a frog with the body of one parent and genes of
   both, and with two things in its blood, one from each: together they make an **ability** you cannot get any other way (X.VERBS x X.MODS, named in
   X.BLENDS: 36 of them). "Unheard of", the highest tier, only ever comes out of an egg.
6. **Growing up.** A hundred of a kind are grown up: now and then they do a small trick of their own accord. Five hundred can become **one giga
   frog**: it catches twice what they all did together, keeps what they had learned, and their price starts again from the bottom. The next one takes
   twice as many. Each kind of giga frog has its own **ability** (X.ABILITIES), and every one works differently.
7. **Abilities** all sit in one row of round buttons (js/strip.js, keys 1 to 9). A click alone pays most of it; playing along pays the rest. Many
   are twice as good at a certain time (at night, in the rain, in a streak ...).

## The rules: js/rares.js (tables at the top, rules below), reached as R = g.rares
State: S.rares, S.lead [u, u, u], S.me, S.eggs, S.box {have, next, afloat, dry, kind}, S.giga {kind: {n, m, o, k, lv}}, S.cool {key: secs}.
S.life.{boxes, hatched, laid, gigas, giga{kind: n}, casts, freed, tier, grown{kind}}. A rare is { u, k, w, t, e, n, l, g, m, v, z, p } (top of file).
R.of(u) R.led() R.mass(kind) R.need(kind) R.ready() R.calls(kind) recruits a minute, R.leads(r) how much better its kind is with it in charge
R.lead(u, slot) R.unlead(u) R.merge(kind)
R.minute() a minute of the pond in flies, R.least() the smallest pour, R.odds(flies) six numbers, R.luck(flies) R.patience() R.keepBox('tap') R.openBox(flies)
R.match(a, b) { tiers, kinds, blends, knacks, cost, secs, why: '' | 'nest' | 'rest' | 'room' } R.lay(ua, ub) R.warm(egg.u) R.hatchEgg(egg.u) R.release(u) R.rename(u, name) R.full()
R.abilities() [{ key, from: 'giga' | 'rare', kind, rare, name, does, best, lv, secs (how long it rests), left, now (twice as good this moment), verb, mod }]
R.cast(key) R.settle(t, 0..1) R.dare(t) (cane toad) R.dig(t, i) (purple frog)
D.dress {kind: u} D.leadSlots D.nests D.boxRoom; D.toad[kind].giga what the giga frog catches a second.
TE.rares.shown(l) what can be seen of the genes: { c: { id, k, also }, p, a, x, e, z, s }. TE.rares.words(l) the same in words.
Do not change numbers in there: the pacing is being tuned separately. If you need another small function or field, add it, and say so in your report.
Events: box, boxKept {how: tap | stuck | away | dug}, opened {rare, spent, odds}, laid {egg, a, b}, ripe {egg}, hatched {rare, egg}, lead, unlead, released,
recruit {kind, n, by}, grown {kind, first}, army {kind, n}, giga {kind, n, own, lv, first, by}, cast t, castEnd {cast, n, score}, trick {kind, n}, abilityReady key.

## The looks
TE.variants.look(r) the name to draw a rare by, .dress(kind) a kind as it looks in the pond today, .of(q) one of the toads in the pond.
TE.toads.drawToad(c, name, x, y, size, pose, dpr, z, side); TE.ui.face(canvas, name, w, h, pose) for pictures on the page.
TE.eggs.draw(c, egg, x, y, size, { t, k, squash, ripe }).

## Who does what (your files are yours alone; anything else: few, small edits, and list them)
| key | part | files |
| --- | --- | --- |
| box | the box in the pond, pouring, the odds, and what is in it | js/box.js css/box.css |
| page | the Rares page, putting in charge, breeding, letting go; rares as something to be at the start of a life | js/rarepage.js css/rares.css, tabs and eggPage in js/ui.js |
| nest | the eggs themselves, each one different, the nest in the pond, laying and hatching | js/eggs.js js/nest.js css/nest.css |
| giants | recruits, armies, five hundred becoming one, giga frogs in the pond, and in the shop | js/giants.js css/giants.css |
| strip | the row of abilities, keys, the small tricks | js/strip.js js/acts.js css/strip.css |
| actsa | what a giga common toad, peeper, red-eyed tree frog, bullfrog and dart frog do | js/acts-a.js |
| actsb | Surinam toad, wood frog, cane toad, spadefoot, glass frog | js/acts-b.js |
| actsc | flying frog, purple frog, goliath, clawed frog | js/acts-c.js |
| actsd | the six verbs and six mods out of eggs | js/acts-d.js |
| words | everything the narrator says, names, genes, warts, the Guide, the README | js/tales.js, tables in rares.js/data.js/text.js, js/icons-genes.js, Guide in ui.js |
| rules | hardening and testing the rules | js/rares.js js/core.js tools/ |

## Where to work
  cd /tmp/claude-0/s/994539699558/scratchpad/wt-all && git worktree add ../rw-<key> -b r-<key> all
Work only in ../rw-<key>, commit there often (git -c user.name=builder -c user.email=builder@example.invalid commit). Never edit wt-all, never merge, never
push. Own tools and pictures: cp -r ../kit ../rk-<key>. Serve: GAME=/tmp/claude-0/s/994539699558/scratchpad/rw-<key> PORT=<yours> nohup node serve.js > serve.log 2>&1 & and stop it by its
process id when you are done.
Useful: raretry.js (the whole chain once in the page), frogs.js (every frog on a sheet), saves/*.save (late, mid8a, mid8b, early6, early10, later),
film.js + strip.py (film strips), perf.js, count2.js, monkey.js, keys.js. Playwright is installed: require('playwright'), chromium.launch() with no options.
About fifteen people share four cores: one browser at a time, close it, no command longer than a minute, no sleeping loops, scripts that finish by themselves.

## The bar
- Look at your own work the way the owner will: on a phone (390x844: the pond is only 390x380 there) and a desktop (1280x800), at noon, dusk and night, in
  the late, crowded pond, with Calm on. Film it, put the frames on a sheet, look at them with the Read tool, fix, film again. At least three rounds.
- Satisfying: anticipation, a peak, a reward you can read. Then out of the way. Never blocks catching flies for longer than it must; a fly under the finger wins.
- Clear beats clever. Somebody who has never read a word about it must see what to do. British spelling, dry, warm, short, no exclamation marks, no emoji.
- One art style: flat shapes, dark outline, soft two-tone shading, the evening's colours, like everything else in the pond.
- Pink only for tongues and price buttons. Gold for rare and large.
- Sounds of your own go at the bottom of your file (Object.assign(TE.audio.SFX, {...}) with TE.audio.kit), quiet, on the pond's scale; look how sounds.js does it.
- Works by touch, by mouse and by keyboard; buttons at least 40 px for a finger; labels for screen readers; prefers-reduced-motion = Calm.
- No errors in the page, ever. Old saves load. tools/check.js passes; add checks for what you add.
- 60 frames a second in the late pond on a phone: anything heavy is painted once and stamped; caps on every list; nothing allocated per frame if it can be helped.

## Your report (your final answer)
What you built; which shared files you touched and exactly where; new state, new words, new sounds; what you tested, with results; what you are unsure about;
what somebody else has to know; the commit hash; absolute paths of your three best sheets.
