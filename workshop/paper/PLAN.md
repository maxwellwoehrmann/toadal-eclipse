# Cut paper: who cuts what, and how it gets into the game

Written 25 December. The owner chose the cut paper look; the approved picture is /tmp/claude-0/s/994539699558/scratchpad/art/paper/screen.png. The rules of the look are in paper/PAPER.md, the tools in paper/kit/ (sheet.js to look, bake.js to bake). This file divides the work: 1406 entries in six lists, 1388 different things, 57 parcels, every thing in exactly one of them. The same, for programs, is in paper/plan.json, together with every entry of the lists.

**Artists read** sections 1 and 2, then their own parcel in section 3, and nothing else but PAPER.md. **Whoever works on the code reads** sections 1 and 4.

## 1. Settled, so that nobody has to wait

Points with a star are shown to the owner in the first lookbook; until somebody says otherwise they hold.

1. **Sizes.** You stay as large as today. Everybody else is shown at about 0.72 of the nominal size, because the new animals are 1.4 to 1.55 times as wide as the old ones at the same size. Worked out for a full pond (plan-work/hidden.js, pictures plan-work/seats-*.png): at 1.0 the faces of 17 to 22 of 46 animals are more than a third hidden behind somebody, at 0.72 of four or five, and those get new seats. Parcel seats settles the number for each kind. Your pad grows from 1.06 to about 1.2 of your size. No anchor is a constant in the code any more: all come from the table.
2. **One front, several ways to rest.** Every kind has ONE front animal that does everything: opens its mouth, licks, sings, swallows, is carried, wears hats and crowns. The other drawings (from the side, asleep, sitting up) are for resting only. Somebody who starts to do something turns to the front in the moment of a blink.
3. **One lamp.** The light comes from the upper right, always, also when the Moon is inside you. Nothing is mirrored. Whatever is seen going both ways gets a second cut: flies from the side, the gliding frog, the second and the fourth cow, the rubber duck, the goldfish.
4. **Bare.** Whatever turns, tumbles, flies or serves as a black shape is baked "bare": cut edge yes, outer shadow no. Where it needs a shadow the engine lays one under it. A silhouette is made by laying a picture five times over itself with its own transparency, never by reading pixels, because the game must go on working when it is opened from a folder (tried: plan-work/shape.png; it works even with the shadow still on).
5. **Hours \*.** Dusk is the approved picture, unchanged: a newcomer sees it for the first 3:52. Night is the kit's night, noon its day; dawn is cut by parcel light. So animals and things are baked ONCE, in evening light, and the engine tints them. Tried on six animals (plan-work/tint.png): the kit's own night is the evening picture times 0.84, 0.85, 0.87, off by 3 of 255 on average; its day is nearly the evening picture itself, off by 5. Bright rim, side shadow and glowing eyes go, because the cut edge does that now. Eyes are never tinted.
6. **Water \*.** No mirror image. Five sheets with waved edges that slide against each other, slivers of light, and the Moon's road. What falls in shakes the sheets near it. Only the storm drain keeps its reflection, painted, because that is the idea of the place.
7. **The Moon's face \*.** She has her face from the first minute, and she is asleep: both lids shut. But she is a light sleeper: when something comes near her (his tongue on the first evening, a tap on her, a Stretch that sets a record) ONE lid goes up to the half-open look of the approved picture, the eye looks at it for a second or two, unimpressed, and the lid goes down again. Nobody remarks on it. From 3,474 km on both eyes stay half open: that is what "The Moon has noticed." means. In the ending they are wide open. **Changed on 27 December, after the owner had played it** ("the pupils of the Moon disappear sometimes and don't move when they appear"): she does not sleep any more. Shut and half open had the lid in the same place, so to anybody who had not been told a sleeping Moon was one without pupils. Both eyes are half open from the first minute, as in the approved picture; she blinks, and a shut lid is all the way down; ONE lid still goes up when something comes near her; until 3,474 km she looks at everybody but you, and from then on mostly at you. No baked eye has a pupil in it: the engine puts them in and moves them (`gaze`, `pupil` in js/paper-pond.js), here, in the ending and in the pictures of the ponds. Behind her cloud she looks over it now and then. Proof: proof/moon-3-eyes.jpg and proof/moon-4-sky.jpg; the lids in proof/moon-1-moods.jpg are the old ones.
8. **Light.** What glows is two to four flat rings of paper, one tone lighter each. No gradients, no "lighter", no blur.
9. **Nothing fades.** Things get thinner, smaller, torn or folded away. Transparency only for one flat picture as a whole (a glass frog that is fading, a tracing-paper bubble).
10. **A strip of meadow.** Between far bank and water lies a dark strip of ground, from 0.03 of the pond's width above the horizon to 0.022 below it, in all eight ponds. Otherwise cows, kings and twenty souvenirs hang in the air.
11. **Cards \*.** Every shop picture lies on a dark evening card, because pale things vanish on pale paper (both judges). The card is css behind the canvas, never in it: the picture is licked off, flies away and is also shown as a shape. The 84 improvements of single kinds, which had pink dots so far, become the head of the kind on a card with one to six holes punched along its lower edge, like a ticket.
12. **Letters.** The letters of the approved count become a real font under the old family name "Bagel Fat One", so ten files need no change. (The old one has to leave the line for Google Fonts in index.html, or it can win over ours; ours is embedded in the css, so it is also there when the page is opened from a folder.) The calm text (rules, prices, narrator) keeps its font and stays sharp.
13. **Two cuts of everything small.** Under 50 px: few pieces, eyes a third larger, legs thicker. Above: all pieces.
14. **Pink and gold.** Pink is the tongue and the prices, nothing else (roses, fruits, armchairs, hearts, aerials change). Gold is rare, royal, a lit window or his eyes (bobbles, straps, brooms, cranes change to straw).
15. **Glass and ice.** Tracing paper with a cut edge: a ring, one slanting pale plane, no gleam. The same answer for the round glass, goldfish bowl, helmet, ice, eggs, bubbles.
16. **Sameness that is a joke stays.** The golf course (everything alike) and the badge "Space, says everybody else" (exactly the rocket's picture).
17. **A full stomach.** The engine makes the body picture up to 1.16 wide; the head keeps its size. Nobody draws it.
18. **Faces.** Mouths flat, lids half down. The only smile is the axolotl's, the only wink the price tag's in "Family discount".
19. **The live game changes in whole families.** The Guide and the You page show every odd fly, hat and kind in the first minutes, so half a family in the new look would be seen at once.

## 2. The contract for everything that is handed in

### 2.1 Files, so that nobody gets in anybody's way
- Draw in `paper/things/<key>.js` with `KIT.thing(name, { foot, points, frames, patch, seed }, (h, o) => ..)`. It loads by itself; a broken file is left out and stops nobody. Several files are fine: `<key>-2.js`.
- A thing is called what it is called in the lists (`icon.up.reflex1`, `pond.golf.buggy`), a part or a pose gets one more word (`susan.leg3`, `stork.wings.2`). What the engine needs beyond pictures (outlines of ground, paths, widths, colours) goes into `paper/things/<key>.data.json`.
- Bake list `paper/bake/<key>.json`, result `paper/out/<key>-1.webp`, `-2.webp`, `<key>.json`: `node bake.js ../bake/<key>.json --out ../out --name <key> --density 1,2 --q 80,60` (in paper/kit).
- Tools of parcel cast that everybody uses: `paper/castcheck.js`. Until they are there, plain KIT.thing does.
- Proof pictures `paper/proof/<key>-*.png`. Page parcels: `paper/page/<key>.css` and their pictures beside it.
- Nobody changes `kit/`, the game, or somebody else's file. What you miss in another parcel you ask its artist for. Everything written about your things: `node /tmp/claude-0/s/994539699558/scratchpad/plan-work/src/pshow.js <key> 2000` (from the lists: where it is painted, when it is seen, how it moves); the same stands in plan.json under "entries".

### 2.2 Sizes
Two numbers with a stroke, "38 / 99", are css px on a phone (pond 390 wide) and on a wide page (pond 1000 wide, that is a 1440 px window). In the bake list px = 1.25 x the wide size: density 1 then serves phones and ordinary screens up to full HD, density 2 sharp large ones. Pictures of the page (shop, genes, Guide, faces): px = 44 or their largest size, density 2 only. Something that grows on the screen is baked at its largest size and shrunk, or its edge jumps. Units are the drawing's own, +y is down, (0, 0) is said in your parcel.

### 2.3 CAST: what every animal delivers
`CAST.kind(id, draw, table)` is made by parcel cast in its own file `paper/things/cast.js` (the kit loads the files by the alphabet, so it is there before every kin file). It calls draw once for each part, pose and set, and enters everything as things. `draw(h, o)` paints from back to front, and always with the same seed whatever `o.part` asks for, so that parts fit. Parts in order: legs, back, belly, arms, throat, jaw, inside, shade, head, eyes, lip.
**The front animal has to be able to do this** (o): `open` 0 to 1 (jaw goes down, head up by a tenth, the mouth's rim comes back as a list of points, a dark bowl behind it, no teeth, no floor of a second colour), `puff` 0 to 1 (if it has a sac), `eyes` wide .95, up .72, half .5, bored .34, low .2, shut; `gaze` x, y; `sink` left, right, both (swallowing: the eye goes 12 units into the head), `full` cheeks left, right, `legs` 0 sitting, 1 and 2 hanging with a swing.
Four sets:
- **L, the big one**, for the fourteen one can play as (every kind but common toad, axolotl and golden toad): parts as in toy/paper/paint/sheets.js: body and 7 steps of breath, jaw, head and lip at six mouths, patches for sunk eyes and full cheeks, both eyes at seven lids with the outline of the hole, hind legs hanging; 253 and 380 dots for 100 units, as in the toy. 100 units are 76 to 94 px on a phone and up to 299 on a full HD page.
- **P, in the pond**: whole pictures: rest, mouth .5 and 1, puff 1 to 3, sunk, hanging, and the resting drawings; as patches over them: eyes shut, looking left, right, up. px = 1.25 x 0.72 x the wide size of 100 units given in the parcel.
- **F, far**: the same animal in few pieces, 50 px wide: rest, shut, open, hanging. For phones, babies, small ponds on the egg page.
- **H, the face**: `<kind>.head`, 44 px, filling the square: rest, shut, looking up, open.
**Table, in units**: fit; eyes [x, y, rx, ry, tilt] twice; pupil shape and size; mouth rim, corners, root of the tongue; nose; belly [x, y, rx, ry] for light, heart and Moon; hat [x, y, turn, size]; top of the head without and with eyes; half width; low (how far hands reach below 0); pad radius; line of the water when only forehead and eyes are out; three places for warts or lids.
**Rules**: both eyes visible, middle of the mouth within 6 units of x = 0, everything within -140 .. 140 and -130 .. 45 (the glider may be larger, say so). No outline, no white in an eye except where the photograph has it. Where a hat sits on the approved ones, measured: you (-4, -106), common0 (2, -96), peeper0 (5, -108), redeye0 (-5, -94), bull0 (0, -107), dart0 (-3, -102).
**Proof**: `node castcheck.js <kind> out.png` (parcel cast): 24 poses at 200, 60 and 28 px for 100 units, in four hours, beside common0 and you.

### 2.4 Five ways to deliver
Before them, "bare": `require('/tmp/claude-0/s/994539699558/scratchpad/plan-work/bare.js')` in your own file, then `KIT.bare('caller.duck.bare', 'caller.duck')`: the same thing without the shadow outside its outline (tried on fly, crown and cow, plan-work/bare.png). Two traps, for black shapes as well: a line drawn in the air with `slit` is not part of the shape and vanishes (the cow lost her tail): make it a strip, `h.piece(band(..))`. And a shadow you have painted on the ground yourself stays: leave it out, or make it a thing of its own.
1. A still. 2. Frames (one box for all) or patches (only what is different; works while the outline stays the same). 3. A puppet: parts drawn round their own (0, 0), which is the pin; `points` of the part they hang on say where (`x.leg1` hangs at point leg1 of `x.body`); the order in the bake list is the order of laying, back first; a part reaches 5 units under its neighbour; say how far it may turn. 4. A strip or sheet that repeats: both ends fit, no shadow across the seam. 5. Numbers only, for threads, ropes, tongues, rings: colours, widths along the line, how the ends run out.

### 2.5 Colours
Everything in the pond is baked in evening light (`--light evening`); the engine tints it for the other hours. Only sky, banks, water, trees and pads are cut for all four. Paints: kit/cut/colours.js and the sets in kit/cut/pond.js; a new one only if none will do, matt, a little dirty.

### 2.6 Before you hand it in
`node sheet.js <your things>,cow,common0 ../proof/<key>-1.png --check`: 34, 68 and 200 px, evening, day, shop paper. Then `--on black`: does the shape alone say it? Then open the picture and look at it like somebody who does not know the game. Take pieces away until it breaks, and put the last one back. PAPER.md, chapter 11, is a list of what went wrong before. Hand in: files, one picture of proof, KB of your sheets, what you left out and why, new numbers for the engine.

## 3. The parcels

In the order in which a player meets them. What may start when:

- at once: cast, letters, flies, light, fx, converted, cows, beasts, legs
- after these: garden, moon, water, tongue, hud, page-frame, kin-common-bullfrog, kin-peeper-dart, kin-redeye-surinam, glass, susan, odd-a, swarms, powers, hats, kings, odd-b, kin-wood-cane, kin-spadefoot-purple, kin-glass-flying, kin-goliath-clawed, kin-axolotl-golden
- after those: page-shop, icons-first, faces, tongue-odd, marks-near, seats, weather, icons-later, hats-alive, lives, page-court-pool, genes-a, marks-far, pond-drain, pond-golf, pairs, genes-b, pond-desert, pond-forest, pond-moat, pond-frozen, pond-tarn
- last: views-near, page-post, views-far, finale

### 3.1 cast: You, and the pattern for everybody

Needs: nothing. Hands in things/cast.js, bake/cast.json, out/cast-*, proof/cast-*.

He is approved and he moves: 52 parts in toy/paper (paint/you.js, group 'you' in paint/sheets.js), drawn by toad() in page/paper.js. Do not recut him. Bring him over into the CAST contract (PLAN.md, 2.3) and add what the game asks of him and the toy does not have:

1. Legs that hang when he is thrown, falls out of the egg or floats: legs0, legs1 (left and right swing), 40 units below the ground, painted behind the body.

2. The hind toes as two parts of their own (toeL, toeR) that turn up to 31 degrees about the ankle; the body without them. Today the game cuts a box out of the picture for that, and our hands are in that box.

3. Warts: three warts and a list of 68 places [x, y, size], always filled in the same order; never on eyes, nose, mouth, belly or hands. One for every achievement. No two players look alike, and a wart never moves.

4. A far cut for 29 to 45 px (pond pictures, stamp, egg page) and you.head for 34 px with these faces: bored, shut, looking up, looking aside, cross-eyed, mouth open .5 and 1.

5. Two lids more: wide with fear (open .9) and squeezed shut.

6. you.black: his outline as one black shape, 560 dots for 100 units, for the eclipse. It has to be him from the outline alone.

No blush, no smile, no white streak (they go). The stomach is done by the engine: the body picture up to 1.16 wide, the head not. All thirteen acts (poked in the eye, both eyes sinking and popping up one by one, a boop on the nose, sneeze, belly drum, tickled, stroked, licked by a cow, watching, soaked, hat over the eyes, cactus) are lids, pupils, mouth levels and squash out of these parts: nothing to draw, but your proof sheet shows each.

Sizes: 100 units are 84 px on a phone, 215 on a 1440 page, 267 on full HD. Anchors now: eyes (-36, -93.6) and (34, -94.8); mouth line y -62 to -66; tongue root (-4, -14) behind the lower lip; the dip between his eyes, where hats sit, (-4, -106). Everybody else copies your file, so keep it readable: this is the pattern.

LOOKS.moon, the stripes, and the two small toads on the Croak button are never shown: do not draw them.

**Proof.** castcheck sheet: 24 poses at 84, 215 and 400 px per 100 units, the thirteen acts, eight warts and sixty-eight; a film of a lick, a gulp and a burp in 24 pictures; all of it once in black.

**The 49 things.** you.big, you.face, you.portrait, me.portrait, you.cheeks, you.skin.warts, part.torso, part.head, part.belly, part.chin, part.thighs, part.arms, part.hands.blunt, part.feet, part.sockets, part.nostrils, part.shine, live.eye.bar, live.eye.lid, live.eye.sunk, live.mouth.shut, live.mouth.open, tongue.mouth, live.cheeks, live.wings, tongue.wings, live.legs, live.stomach, live.warts, live.flash, you.toes, act.eye, act.sink, act.nose, act.sneeze, act.belly, act.tickle, act.stroke, act.licked, act.watch, act.soaked, act.dark, act.ow, hatch.toad, hatch.leap, moon.look, stripes.look, croak.fallback, btn.croak.spare

### 3.2 letters: The alphabet, as a font

Needs: nothing. Hands in things/letters.js, bake/letters.json, out/letters-*, proof/letters-*.

The big count in the approved picture is cut from paper: fat, uneven, no two edges parallel. 31 signs exist (kit/cut/letters.js, y and + in the toy): the figures , . a c d e f g h i l m n o r s t u w y +. Forty-two are missing: b j k p q v x z, A to Y without Z, and # % ' - / : ? the times sign and the minus. Cut Z ( ) & as well, because names are typed in by people.

Cut them as closed polygons, 100 units high like the others, with the same corners, the same slight lean and the same weight; counters are small. Read them at 10 px first: B against 8, O against 0, I against l, S against 5. Two versions of the letters that come twice in a row (e, o, l, t, 0) if there is time.

plan-work/font.js already turns the polygons into a TrueType font: 31 signs, 7 KB, read correctly by FreeType and looking like the picture (plan-work/cut.png); no browser has seen it yet. The family name stays 'Bagel Fat One', so that nothing in ten files has to change; anything not in it falls back to a system font.

Where it is used: count 33 and 58 px (each figure in its own cell, so all figures have ONE width; the toy's digits show how), numbers in the air 10 to 74, headings 18 to 26, tabs, 'short by 384,399,999.9 m' as wide as four fifths of the pond, BRE KE KE KEX 39 and 84, 'Toadal Eclipse' three times: across the sky 44 and 105, behind the eclipse 44 to 168, on the credits 40 and 64.

On the canvas a letter is its paper colour, a dark copy 2 to 4 px lower left and a pale one half a px upper right: no outline. Only the title and the count also come as real cut pictures with grain (three words, 0 to 9 and the comma, densities as in the toy). Colours: cream, gold, mint, orange, pale green, steel blue, pale blue; all are readable on evening water and on the pale noon sky (that is what the dark copy is for).

The calm letters (rules, prices, narrator) stay as they are.

**Proof.** All signs at 10, 20, 44 and 124 px; every name, heading and number of the game set in it on one page (names from js/data.js); 'Toadal Eclipse' as a sign across the evening sky.

**The 54 things.** font.fat, type.heading, hud.count, hud.count.word, hud.count.gold, hud.rate, number.catch, number.still, number.lucky, number.hot, number.others, number.lick, number.lick.words, number.sum, number.gerald, number.tag, number.nothing, number.hoard, number.burp, number.bot, number.thaw, number.plusone, number.midges, number.crown, number.nine, number.short, pop.number, pop.words, odd.hoard, sign.double, sign.count, sign.name, title.sign, title.sky, croak.word.brekekekex, croak.word.koax, croak.sum, croak.self, times2.pop, moon.short, stretch.label, brow.prize, travel.number, glass.words, glass.prize, hand.pay, bye.count, court.gift, eclipse.title, credits.title, voice.grand, btn.stretch.word, badge.number, bet.tag.number

### 3.3 flies: The ordinary fly, its nine coats and everything it does

Needs: nothing. Hands in things/flies.js, bake/flies.json, out/flies-*, proof/flies-*.

What one clicks. Thirteen poses are approved in two coats (kit: fly.*). Sizes, wing tip to wing tip: the very first fly 29 px on a phone and 75 on a wide page, later 17 to 29 and 44 to 74 (1.45 times that with the setting for larger flies), 14 to 19 streaming to the count, 9 in the ice, 125 for the one in front of the Moon.

Coats: the ordinary one IS the approved blue. Worth a thousand: the approved green. Then a million (dark navy, cream bands), a billion (clay brown), a trillion (black suit, red tie; no pinstripes, they are ribs at 25 px), a quadrillion (plum), a quintillion (silver paper, blue eyes), a sextillion (pearl, dusky eyes), a septillion (black, top hat, monocle on a thread). 'They get grander as each is worth more.' They must be told apart at 25 px by light and dark, not by hue alone. And gold, all of it gold: the only gold fly.

Poses for every coat: arms, side (cut once for each direction, the lamp stays right), up, back, sitting (walk) with three wing beats each; the rest only in blue and green. Two cuts: near (100 px) and far (mite, 40 px, few pieces, thick legs). Flies come in pairs of coats, so one file per coat.

Special ones: sitting on a pad or a head, from the side, upright, wings up, with a ring of small snips creeping round it; knocked over by your burp, on its back in the air, thinking about it (a pose of its own, not a fly upside down), with three small discs circling and a paler second picture beside it; the fly WITH THE BENT WING, the fly of the whole story: half of one wing folded over like a dog's ear, facing and from the side, flying and sitting very still, from 19 px on the ladder to 125, also as a flat black shape in front of the Moon, and as a hat on your head, where it is allowed. What sticks out of a shut mouth (leftover). In css: the fly in front of every price as a one-colour shape, 17 x 15.

A shadow far below it belongs to a fly in the air, not to one that sits; dazed, tumbling and stuck ones are bare. Two wings hanging evenly are a bow tie. The brass horn (fly.blow) is never seen.

Sixteen icons borrow a fly at 10 to 30 px: fly.mite0 to 4 are for them.

**Proof.** Nine coats and gold at 25, 60 and 125 px on evening, day and night; the bent one from 19 to 125 px, in colour and in black; dazed; six flies on six heads.

<details><summary>What the two judges said about the converted pictures</summary>

- hat.fly: first judge: Take ours: a clump of legs; our fly from above, one wing bent. second: OURS: a black tangle between two white brackets. Our fly with the bent wing
- fly.green: first judge: Take ours: old mirrored fly, wings a bow tie; ours in a green coat. second: OURS in a green coat (tested). Eight flies here have one and the same black shape: sausage wings, a comb for legs
- fly.blue: first judge: Take ours: the same stamp again; ours in a blue coat, another pose. second: OURS in a coat of blue (tested), another pose
- fly.brown: first judge: Take ours: the same stamp again; ours in a brown coat, another pose. second: OURS in a coat of brown (tested), another pose
- fly.suit: first judge: Anew: the pinstripes are ribs, a skeleton; our fly in a suit. second: CUT the suit for our fly; the pinstripes are a bar code
- fly.plum: first judge: Take ours: red eyes on a red body; ours in plum. second: OURS in a coat of plum (tested), another pose; the plum has turned red
- fly.silver: first judge: Anew: a bib and a drip; our fly in silver paper. second: OURS in silver, another pose
- fly.pearl: first judge: Take ours: the same stamp, cream on cream; ours in pearl. second: OURS in pearl, another pose
- fly.tophat: first judge: Anew: the hat cuts off his eyes, the monocle is a washer; our fly with hats.top. second: CUT hat and monocle for our fly in black; the monocle is a magnifying glass
- fly.gold: first judge: Take ours: half of it is cream, a wasp; ours, gold all over. second: OURS in gold (tested); this one is cream with a gold belly
- fly.blow: first judge: Leave out: nobody ever sees it. second: OUT: nothing in the game calls it
- fly.grey: first judge: passes. second: OURS, but the wrong one: fly.arms (28 pieces) at every size. Under 50 px fly.mite0 to 4

</details>

**The 53 things.** fly.part.wings, fly.part.eyes, fly.part.legs, fly.part.insect, fly.grey, fly.green, fly.blue, fly.brown, fly.suit, fly.plum, fly.silver, fly.pearl, fly.tophat, fly.gold, fly.far, fly.sitting, fly.sitting.ring, fly.dazed, fly.dazed.double, fly.dazed.stars, fly.bent, fly.bent.shadow, fly.worn, hat.fly, fly.price, price.fly, fly.pill, pill.awake, fly.wall, wallfly, fly.web, fly.ice, ice.flies, fly.toss, bet.toss, fly.bet, fly.bet.hat, bet.hat, fly.snack, hand.snacks, fly.stream, travel.flies, fly.cow, cow.flies, fly.edge, fly.icons, climb.fly, postcard.fly, glass.fly, ride.fly, ending.fly, part.up.wing, fly.blow

### 3.4 garden: The garden: sky, far bank and the house

Needs: light. Hands in things/garden.js, bake/garden.json, out/garden-*, proof/garden-*.

Everybody's first picture. kit/cut has sky, hills, six kinds of trees, willow, house, tufts, all approved. Take them apart into layers, because the engine slides, tints and cuts them: sky with rings (behind the Moon), clouds, hills, trees and house, willow, shore. Four hours each.

Shape: a phone's pond is 390 x 506 px with the horizon at 0.6; a wide one 1000 x 900 (0.55), up to 1482 x 1080. The sky must be right with the Moon at 0.64 and at 0.79 of the width, 0.17 to 0.25 down, radius 0.1 of the width, and with no Moon at all: so the rings are a layer of their own that follows her. The far layer must be bare and cut clean along its upper edge: the Moon rises behind it, and lightning uses it as a black shape.

Trees: the Moon hangs over x 0.64 to 0.885, so keep them low there; none of them twice. Leave the outline of each tree as a number list: one tap on a tree lets one leaf go, and js/answers.js must know where they are. The house stands at 0.2 of the width; its two square windows (11 / 28 px) are switches: lit, dark, and once somebody looks out, head and shoulders. 'The flies have taken it personally.' The house is 0.14 of the width across; smoke comes out of the chimney at 0.29 of that to the right of its middle and 1.1 of it up, and a tap there has to find a chimney.

Between hills and water a dark strip of meadow, from 0.03 of the width above the horizon to 0.022 below: today the bank is pale mist, and twenty cows' feet and souvenirs would hang in the air. Same strip in all ponds.

Clouds: three torn ones, 94 to 400 px, drifting in front of trees and Moon, pressed flat when somebody squeezes them, a flat shadow on the water at noon; no fluff balls. Stars: 230 uneven snips of 1 to 4 px in three sizes, not round, no four points; one falls when it is knocked down and lies in the water, glowing not at all, just paler.

The spider's web hangs on the left edge, middle at 0.7 of the height of the horizon, 66 x 121 / 170 x 310 px: keep the willow behind it dark and quiet.

**Proof.** Four hours, phone and 1440 x 900 and 1920 x 1080, with and without Moon; the far layer alone in black; both windows in three states.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Repaint and recut: pink cliffs, one mint tree over and over; our own bank exists. second: OURS: pink and mint balls with crescents, every tree the same; the approved bank exists

</details>

**The 23 things.** sky.paper, sky.halo, hill.back, hill.front, trees.back, trees.front, house, house.windows, house.face, shore.grass, shore.line, bank.mist, bank.air, souvenir.shadow, star.dot, star.many, star.falling, star.wink, star.sunk, cloud, cloud.shadow, mirror.bank, pond.all.water.streaks

### 3.5 moon: The Moon in all her moods

Needs: light. Hands in things/moon.js, bake/moon.json, out/moon-*, proof/moon-*.

She is approved: a cream disc with seas, two awnings for lids, a flat mouth, 78 px on a phone, 200 on a wide page, and 281 to 894 when she comes down in the ending, so one cut of about 1,000 dots across, besides the ordinary one. One Moon in the whole game: every picture that has her uses this face.

Parts: disc without face; each eye as hole, lid and pupil, because she blinks and her pupils follow you; mouth. Lids: shut, half, open.

What the story needs. Until your tongue is as long as she is wide nobody knows that she can see. In the old game two eyes open in her only then: 'You were only measuring. The Moon has noticed.' The approved picture shows her awake in the first minute. Settled here, to be shown to the owner: from the start she has her face with both lids SHUT, asleep, which nobody remarks on; at that sentence they go up. 'The old stories say it is a toad' stays: leave her seas a little toad-shaped.

Phases: the real phase of tonight, for the player's own half of the Earth. A piece of dark sky paper is laid over the lit part: an ellipse and a half disc, two pieces, so any phase can be made; no soft edge. Red, for a real eclipse: 'It was not you.'

After you have licked her she sulks, one of these for half a minute: switched off (dark disc, rim, only her eyes); turned round (the back: plain, a crooked label on a thread, DO NOT LICK, letters 11 and 27 px); behind a cloud, only her brow showing, then rain; as a lamp, under an orange shade with a fringe of seven threads, 87 x 46 / 224 x 117, eyes just under it: 'It says it has always been a lamp.' And she throws a rock at you: today nobody has ever drawn it: a lump of her own paper, 40 / 100 px, turning, bare.

The lamp shade and the cloud must stay within 1.7 of her radius. Five small Moons for a window (Harvest, Blue, Honeymoon, Paper, Super), 72 px, and four 24 px pictures for the pills: neither has a picture today. DECIDED SINCE, and changed again on 27 December, see point 7 at the top: she is a light sleeper. When something comes near her (his tongue on the first evening, a tap, a Stretch that sets a record) ONE lid goes up to the half-open look, the eye looks at it for a second or two, unimpressed, and the lid goes down again. So each eye has its own lid and pupil, and the proof shows her with one eye open as well.

**Proof.** All moods at 78 and 200 px at the right place in the sky; eleven phases; at 720 px with lids in three positions; behind the trees.

<details><summary>What the two judges said about the converted pictures</summary>

- mark.moon: first judge: Take ours. second: OURS: the kit's moon

</details>

**The 21 things.** moon.disc, moon.phase, moon.red, moon.eyes, moon.off, moon.back, moon.lamp, moon.cloud, moon.rising, moon.rising.glow, moon.rock, mark.moon, ride.moon, ride.moon.eyes, ending.moon, eclipse.moon, window.moons, pill.moon, pill.moon.off, pill.moon.lamp, pill.moon.back

### 3.6 water: Water, the Moon's road, lily pads and reeds

Needs: light. Hands in things/water.js, bake/water.json, out/water-*, proof/water-*.

WATER. There is no mirror image any more (that is a gradient's trick): trees, Moon, animals and reeds are not repeated upside down. The approved picture has five sheets with waved upper edges, pale at the far bank, dark at our feet, and slivers on them. Bake each sheet 6 % wider than the pond so that it can slide against the next; the engine moves them and shakes the ones near a splash. In the hole in the ice and in the desert's puddle the same sheets, smaller. The storm drain keeps its reflection: that is the idea of the place.

THE ROAD. About 25 slivers of cream under the Moon down to your pad, each with ends that run out to nothing (kit: P.sliver), 10 to 111 px long on a phone, 25 to 284 wide, 1 to 9 thick: ten shapes, the engine widens and slides them. A short yellow set for when the Moon is inside you.

PADS. Six papers and notches for others (46 to 125 px on a phone, 118 to 320 wide), yours larger and nicer (about 200 and 520 now, because he is broader): turned-up rim, seven pale ribs, notch at a different place each; flat dark oval under it as a picture of its own. Pads tilt, bob and pop up. Lily: white, five steps from shut to open; it shuts when touched, thinks, and opens again.

REEDS in both front corners, before everything: nine blades (59 to 211 / 152 to 540 px high) and two bulrushes a side, all different, dark, one lit edge. The engine bends each picture in four slices, so give each upright on its own, foot at (0, 0). The brown head has to be the top sixth of the stalk, because a tap there bursts it: 'There was one in there.' Then a bare stalk, and a small head growing again in three sizes. Six ponds use the same blades.

TADPOLE, the one for the whole game: a dark comma with two pale beads for eyes, 16 / 42 px, tail on a joint; with two legs, with four; seen from above. 'One of them has legs now.'

**Proof.** The pond without animals at four hours, still and with the sheets shifted; the lily in five steps; every reed upright and bent; the tadpole at 16 and 42 px beside a fly.

**The 24 things.** water.paper, water.mirror.far, water.mirror.fade, water.streaks, water.night, water.road, water.road.own, water.strips, water.moon, mirror.moon, mirror.strips, mirror.hole, mirror.stands, pad.leaf, pad.yours, court.pads, deliver.pads, pond.all.pad.shadow, lotus, reed.blade, reed.cattail, reed.bare, tadpole, tadpole.legs

### 3.7 light: The hours, and light without glow

Needs: nothing. Hands in things/light.js, bake/light.json, out/light-*, proof/light-*.

Two jobs, both mostly numbers, and everybody waits for them, so this comes early.

1. FOUR SETS OF PAINTS. kit/cut/pond.js has evening, day and night; the game also has dawn. Evening IS the approved picture and is what a newcomer sees for the first 3:52: do not touch it. Cut dawn (blue-green above, straw at the horizon, water like sand; it lasts 60 s in a day of seven minutes). Then translate all four into the game's own list, ART.garden.light in js/backdrop.js: sky (three colours), far, mid, near, water (three), frame (the reeds and the page behind the pond), glow, shade, all as #rrggbb, because the code mixes them as numbers; everything new (rings, willow, road, pad papers) gets new names beside them. The seven ponds follow this list.

For animals and things: one colour to multiply a finished evening picture with, for the far, middle and near rows at each hour, and a little haze for the far ones. Measured on six animals: the kit's own night is the evening picture times 0.84, 0.85, 0.87, its day nearly the picture itself; start there. The game's old, stronger numbers make loud orange out of brown paper. A blue frog must still be blue at midnight. Eyes are left out: they stay as cut. There is no bright rim, no side shadow, no light round the eyes any more: the cut edge does it.

2. LIGHT IS PAPER TOO. One lamp, upper right, never blurred. What glows today becomes two to four flat rings of paper, each a tone lighter, with uneven edges: a set in warm (lamp, belly, golden toads, egg), one in cream (Moon), one in pale blue; sizes 40, 120, 300 and 720 px, whole and flattened to a third for the water. Slivers for a light on water. Used by: porch lamp 117 / 300 px; the Moon in your stomach, 43 / 109, seen through the belly between your hands (radius 16 to 26 units; a place for each of 14 bodies in js/light.js, BELLY) with two rings round it and a pool of light round the pad; 34 golden toads, one pool each; a parcel in the web; the egg, the only light in a dark pond; three rings behind the Moon in the eclipse and forty-six uneven pointed rays, 205 to 490 px long; a hiccup of light out of a mouth, 390 / 920.

A tap on a golden toad makes its pool step up one ring.

**Proof.** The approved pond at four hours with six animals of different colours on it; the rings at all sizes on black and on evening water; you with the Moon in your belly, in the dark.

**The 33 things.** light.air, light.own, light.shade, light.haze, light.rim, light.eyes, light.wash, light.lamp.air, light.lamp.water, light.belly, light.dawn, light.noon, light.dusk, light.night, lit.edge, lit.shade, lit.eyes, belly.moon, belly.glow, belly.pool, golden.halo, golden.glow, web.glow, lamp.glow, lamp.water, egg.lamp, egg.wake, egg.morning, ending.belly, ending.hic, ride.moon.glow, eclipse.glow, eclipse.rays

### 3.8 tongue: The tongue in the pond

Needs: cast. Hands in things/tongue.js, bake/tongue.json, out/tongue-*, proof/tongue-*.

The approved tongue is a sheet of hot pink paper, cut anew for every length and direction, and it runs already: path(), short(), bend(), draw() in toy/paper/page/paper.js (his units, about 60 broad at the root, 16 beside the eyes, a flat lobe of 36 with a dent). It is the one thing drawn live. Your job is to make it fit all the shapes the game throws at it, in node, as pictures and as numbers for the engine:

1. Out in 0.05 to 0.11 s, stuck for three frames, home in 0.1 to 0.24 s: the fly lies on the FRONT of the lobe, flat, hands and feet pressed in, eyes huge. Nothing is ever wrapped round it. The bare end is the slanting fold of the toy.

2. A corner at every fly, up to eight flies one after another (off the wing): the strip is folded over at each corner like a page.

3. Held down, it stays out and follows your finger, bends like something with a will of its own, with up to 21 flies stuck along both sides; they sit across it, a third of them over the edge.

4. Others' tongues, up to 24 at once, 3 to 6 px wide on a phone and 8 to 15 wide: one tapering shape with one darker half, no crease, no shadow under 6 px.

5. At full stretch, taut, for the Moon ('short by 384,399,999.9 m'), for the edge of the shop, and across the whole page: from card to card with up to 16 pictures stuck to it; there it is painted twice in the same frame, in the pond and on the glass over the page, so nothing may be left to chance.

6. Other papers, same shape: hot (orange, pale down the crease) for 14 s, going out in four blinks; everybody's 1.4 times as thick after a horse fly; pink is #ff5c7c and nothing else in the game is.

7. The css tongues: the strip on the ladder (12 px wide, any height) and the one in the groove of Stretch (18 px high, any length): three pictures each, root, middle that repeats, tip.

It must never cover an eye or a corner of the mouth; roots differ per kind (a point and a lip line in the table).

NOT LISTED ANYWHERE, but decided (PHASE1.md, 7): the tongue that lies about. From the first Stretch on, what he has bought stays out of his mouth while he does nothing: the tip at the corner; hanging to his chin (30 cm); one loop on the pad (1 m); two loops (2.5 m); rolled up like a garden hose (5.5 m), thicker with each landmark. He looks over it as if it belonged to somebody else. Five stills, also in the hot paper.

**Proof.** mouths and lobes in eight directions; a bounce over four flies; the held tongue with 21 flies; 24 thin ones on a phone; five stills of the tongue at rest, 200 px wide, that a stranger puts in the right order.

**The 31 things.** tongue.strip, tongue.out, tongue.stuck, tongue.home, tongue.air, tongue.bounce, tongue.riders, tongue.lucky, tongue.others, tongue.gerald, tongue.long, tongue.long.flies, tongue.midges, tongue.stretch, tongue.strip.ladder, climb.tongue, stretch.tongue, tongue.shop, page.tongue, page.tongue.load, tongue.edge, tongue.moon, tongue.hot, tongue.cooling, tongue.thick, tongue.croak, tongue.parcel, tongue.yours, tongue.theirs, tongue.end, tongue.press

### 3.9 fx: Snips: everything that flies apart, splashes, puffs and falls

Needs: nothing. Hands in things/fx.js, bake/fx.json, out/fx-*, proof/fx-*.

Eighty things, ten families, each a handful of small stamps the engine throws about, up to 260 at once and 40 rings: so every stamp is ONE piece, at most one plane on it, no shadow, no grain, bare. Nothing fades in this look: it gets thinner, smaller, or is torn in steps; give each family its last frames.

1. The star where your own tongue lands, for three frames: an uneven cream burst of nine points, 64 to 95 px under a finger, 75 to 111 with a mouse; gold 90 to 163. Then nine strokes that taper at both ends; seven small ones for others' tongues, eleven gold ones for a crown.

2. Snippets, 5 to 17 px on a phone and 12 to 43 wide: two shapes, front and back, in gold, cream, mint, white (silk), pale blue (ice), two greens (grass), brown (mud), gold for a coronation.

3. Water: a drop (1 to 7 / 3 to 17 px, long when fast), its shadow, a crown of seven or nine points in three heights, a jet of three pieces that bends over, up to 170 px high.

4. Rings: one ellipse a third as high as wide, cut four times, each thinner and more broken: from 14 px to 900. The engine picks by age. Bubbles, three sizes.

5. Puffs, torn, three steps from whole to rags: mint (burp), cream (steam), white (fluff, spray, spit), sand (dust), slate (smoke out of the chimney, as rings).

6. Wakes: a sliver that runs out to a point, on ice a scratch with a blue lower edge.

7. Ice and mud: chip, star of three to five tapering cracks, hole with a ragged edge and dark water in it ('There is a pond in it.'), the same in clay.

8. Falling: leaf, front, back and edge on (18 / 47 px) and afloat; seed under three hairs; rose petal; snow, pebble, spore.

9. A note, 10 x 12 to 42 x 50, cream and gold. 10. Ember: fire.embers borrows snippet and puff.

The four-pointed sparkle is forbidden: spark() and the glint on the crown become one uneven snip.

**Proof.** One page with every stamp at phone and wide size on evening, day and night; a catch, a splash, a burp and a coronation as eight pictures each, put together from the stamps.

**The 80 things.** star.hit, star.gold, star.strokes, star.smack, star.smack.gold, hit.star, hit.star.gold, hit.rays, hit.rays.small, hit.rays.gold, page.star, hand.hits, bits.catch, bits.odd, bits.armour, bits.silk, bits.pair, bits.ice, bits.grass, bits.drops, bit, parcel.bits, court.glitter, rings.water, water.ring, splash.crown, drop.water, drop.shadow, drop.crown, drop.jet, drop.ring, wake, court.wake, hand.wake, hand.wake.ice, caller.wake, caller.rings, king.water, band.drip, band.ball, water.bubble, puff.burp, puff.steam, puff.bubbles, puff.spit, puff.fluff, puff.dust, puff.spray, puff.green, house.smoke, you.sneeze.spray, nap.burst, hand.drops, glass.drops, egg.drops, hatch.drops, fall.drop, hat.raincloud.shower, hat.boot.water, hat.mushroom.spores, speck.snow, speck.tree, speck.pebble, speck.spore, spark, hat.crown.glint, seed.fluff, seed.petal, leaf.falling, leaf.afloat, note, note.gold, court.notes, ice.chip, mud.crumb, mud.scar, mud.hole, ice.scar, ice.crack, ice.hole

### 3.10 hud: What stands on the water: buttons, pills, ladder, bubble

Needs: letters, light. Hands in things/hud.js, bake/hud.json, out/hud-*, proof/hud-*.

Small things that are always there, over every pond and every hour: they must be read on pale noon and on black.

BUTTONS: two nibbled lily pads, 44 px, a bite out of each at a different place (kit: sound, menu; approved): loudspeaker with waves, crossed out, three crooked bars. Pressed 2 px down, darker under the mouse.

PILLS under the count, 34 px high, up to 300 wide: a dark strip of paper with cut ends (left end, middle that repeats, right end), words in the calm letters, fly picture of 28 px in front; the words fold away after 4.6 s.

THE LADDER beside the pond: a dotted line, 342 / 684 px high, holes punched in a thin strip, one every 6 px; it runs on behind the trees to the rim of the Moon with the same dots, drawn by the engine from the same measure. Plates of 40 px, dark, uneven, two shapes, with a landmark on each; the name to the left of it.

BUBBLE: 'that is my head'. Cream, 54 to 220 px wide, 23 to 33 high, one line or two, a tail that points at the speaker: nine pieces (corners, edges that stretch, middle) and the tail in two directions; words in dark ink. For koax, for a burp's marks out of ten, for everybody who is touched.

THE NARRATOR's sentence and 'You were gone 8 hours' (a cream card, 343 / 360 x 130 px, crooked by one degree): words are plain text and stay sharp, no paper behind the narrator, only a dark copy under the letters.

A TADPOLE sits beside the count for 6.5 seconds, once ever, at a hundred thousand: that is how ancient Egypt wrote the number. 64 x 46 px, from the side, the one tadpole of the game (parcel 'water' cuts it from above).

Save up on the water: a small pill, green when set.

Everything as svg or webp in its own css file; hit areas stay 44 px.

**Proof.** Phone and 1440 x 900 over noon, dusk, night and the frozen lake: count, three pills, both buttons, ladder with three plates, two bubbles, the card.

**The 16 things.** btn.round, icon.sound.on, icon.sound.off, icon.menu, hud.tadpole, btn.saveup.water, voice, bubble, climb.rope, climb.rope.moon, climb.line, climb.dots, climb.stop, climb.stop.name, climb.far, welcome

### 3.11 page-frame: The page as an object: ground, edge, tabs, windows

Needs: letters, light. Hands in things/page-frame.js, bake/page-frame.json, out/page-frame-*, proof/page-frame-*.

css and a few svg or webp pieces, in files of your own: page/page-frame.css, loaded after style.css. style.css itself is not touched while others work.

Things a machine checks and nobody may break: colours are named tokens in ONE line each, light-dark(#aaaaaa, #bbbbbb), every pair of ink and paper at least 4.5 to 1, both in light and in dark; the hour tints them (dawn 12, dusk 20, night 28 per cent); nothing changes its height because you can or cannot pay; hit areas of 44 px; the golden focus ring.

PAPER: one grey grain tile, 256 px, half see-through, laid over the token colour, so it works in both schemes and at all hours. No filter, no blur, no clip-path on what scrolls. An edge that catches light: 1 px pale at the upper right; a hard shadow, 2 to 3 px, lower left, no blur.

Where the shop begins on a phone: a row of blades growing up into the pond, 20 px, repeating every 236: cut them uneven. On a wide page an edge somebody has cut by hand, 16 x 260 repeating, seven reed blades leaning over it (72 x 200) and one bulrush in garden, golf and frozen lake: its colour follows pond and hour, so it stays a mask of one colour with one lighter half.

Tabs, 44 px: paper tabs with a crooked upper edge; the chosen one belongs to the sheet below; small red figures or a dot (a pink dot is money here, keep it).

Buttons: big, 52 px, tongue pink with a dark lower edge, goes down 4; quiet, 44, goes down 2. Two uneven outlines in turn, by border-radius, not by mask. The dark pill at the edge of the list.

Window: one large sheet, one corner cut off, a cross of two slips; the pond goes dark behind it. Sliders: a strip of paper in a groove with a round knob (four of them); ticks: a cut hook in a square hole; both have to be styled in all browsers. The box with your whole pond in it stays plain.

In the dark scheme cards are dark green paper; edges light, shadows black. The page shows this ground before any picture has come.

**Proof.** Shop, Guide, Settings and a window in light and dark at 390 x 844 and 1440 x 900, dawn to night; tools/check.js passes.

**The 31 things.** font.text, type.small, page.colours.light, page.colours.dark, page.hours, page.ground, page.focus, page.scrollbar, bank.strip, bank.sheet, bank.water, bank.edge.grass, bank.edge.grass.egg, bank.edge.cut, bank.edge.blades, bank.edge.cattail, bank.arrives, bank.arrives.calm, tab, tab.count, tab.dot, window.sheet, window.shade, window.close, settings.slider, settings.tick, settings.text, share.button, button.big, button.quiet, btn.edge

### 3.12 page-shop: The shop: cards, rows, prices, automatic buying

Needs: page-frame, letters. Hands in things/page-shop.js, bake/page-shop.json, out/page-shop-*, proof/page-shop-*.

Rules of 'page-frame' hold (tokens, contrast, no height that changes, 44 px). Your file: page/page-shop.css.

IMPROVEMENT CARD, 412 x 54 on a wide page, 290 x 86 on a phone in a row to push sideways, later ones as single lines of 36 to 44 px with a flap that comes out under the mouse: laid paper, two or three outlines in turn, each turned by less than half a degree. The picture lies on its own dark evening card, 42 (32, 30, 34) px and 8 px larger (kit: card@1 to 4), drawn in css BEHIND the canvas, never in it. Your tongue licks the picture off: the dark card stays, empty, and the paper is pressed flat ('taken', then 'going'). What goes to somebody else flies off as a round sticker, cream with a dark rim, 42 px.

ROW of a toad, 412 x 60 / 362 x 56: portrait 56 x 49 on nothing but the paper, name, how many in fat green, what they do in grey, a thin bar to the next doubling (js reads its background colour: keep one plain colour), a gold pill with the word for twice.

PRICE: not yet: pale pink paper that fills with a deeper pink from the left in 200 steps, straight edge; yes: tongue pink, white figures, dark lower edge of 3 px, goes down at once; breathes once when it comes within reach; shakes for a no. A little fly shape, 17 x 15, before each figure. Sizes 92 x 36, 80 x 34, 92 x 28.

Three-way switch, 170 x 42: a strip that slides in a groove. 'All of them.' Save up, 100 x 22, green when set.

STRETCH: the groove your tongue lies in, 378 x 12: a slit in the paper with the tongue (18 px, from parcel 'tongue') in it.

AUTOMATIC BUYING, a tray that stays at the top, 48 px, nothing may shine through it: a large switch, 60 x 27, with On or Off written in the groove, two bars when it waits; three small ones, 32 x 18; the bar that fills while you save up, gold when it is bought.

The order of the parts in a row and all class names stay: js finds them.

**Proof.** The shop of minute 1, minute 10 and life 5 in light and dark, phone and wide; a card before, during and after the lick; tools/check.js passes.

**The 25 things.** stretch.card, stretch.rail, stretch.say, idea.card, idea.line, idea.flap, idea.plate, idea.sent, idea.more, btn.all, seg, row, row.line, row.number, row.bar, row.twice, row.until, price.no, price.yes, btn.saveup, auto.tray, auto.switch.big, auto.switch.small, auto.aim, auto.aim.got

### 3.13 kin-common-bullfrog: Common toad and bullfrog

Needs: cast. Hands in things/kin-common-bullfrog.js, bake/kin-common-bullfrog.json, out/kin-common-bullfrog-*, proof/kin-common-bullfrog-*.

COMMON TOAD. Five on the far bank, the first is Gerald, bored since 1994. 100 units are 25 to 28 px on a phone, 72 on a 1440 page, shown at 0.72: a toad is 43 to 125 px wide. Approved stills: common0 (front), common1 (from the side, looks right), common2 (sits up), common3 (asleep). common0 is the one who acts and gets the parts: mouth at 0, .4 and 1 with a bowl and a tongue root, eyes, gulp, legs that hang, crown on. 1 to 3 are for resting: keep them, add eyes shut and a look aside. He has no throat sac: he croaks with his mouth half open (.55). He is not a body to play as, so no large version. Warts on back and shoulders only, the face stays smooth. He is also: the baby (14 to 35 px, far cut), the dozen who walk along the bank to the right (use common1, from the side; the old ones walked like crabs), and the prince the princess throws: crown, mouth .8, legs out, turning over (bare), then only eyes, crown and an expression above the water.

BULLFROG. Three, near the front: 49 to 64 px on a phone, 163 wide; as the big one 93 and 238 for 100 units. bull0 acts, bull1 (in the water) is for swimming. He has a sac: the yellow throat blows up in three steps, wider than the head at the last. As the big one he needs six mouth levels like you and the widest mouth of all, 0.95 of his head, so that it ends outside the eyes. Eardrum with a button behind each eye, bigger than the eye: it stays with the cheek when the mouth opens. Green face only, the rest is brown. He looks at you as if deciding something, and does not blink while he does.

Heads for the shop: common0.head, bull0.head, 34 px, plus the portrait on a pad.

**Proof.** castcheck for both; five common toads in their seats at phone size (plan-work/seats.js); the prince in six turns; a bullfrog licking, 12 pictures, at 238 px per 100 units.

**The 19 things.** common.pond, common.face, common.baby, common.walkers, common.prince, common.prince.wet, common.warts, common.glands, arrive.common, walk.toads, toadlet, moat.prince, moat.prince.up, bullfrog.pond, bullfrog.big, bullfrog.face, bullfrog.ears, bullfrog.blotches, arrive.bullfrog

### 3.14 icons-first: Shop pictures of the first minutes

Needs: cast, flies, tongue. Hands in things/icons-first.js, bake/icons-first.json, out/icons-first-*, proof/icons-first-*.

The first things anybody buys, 42 px on a wide page, 32 on a phone, 30 in a line, 34 in the tray: judge at 34 px, on the dark evening card. One thing and a half per picture, seven pieces at the most, and it fills the square: 34 of 34. The picture is licked off the card, flies to the pond and may be shown as a shape, so the card is never part of it. Use our own heads, flies, pads and tongue; never a whole frog.

Reflex, the very first: the doctor's rubber hammer has just knocked on his head, and the tongue has shot out by itself. Today it is a carrot in his forehead: hammer from the upper left with a clear T, his face large, tongue to the edge. Better spit: a fly stuck in a long pale-blue drop at the end of the tongue; one drop, no second one, not a vase or a bowling pin. Close enough: the red and cream target, tongue only just touching its RIM from outside, or it is a frying pan. It counts. Hold and sweep: a broom with bristles in tongue pink (allowed: it is a tongue), ring in straw, two flies. 'Flies, Dan'l, flies': his eyes over a counter that is longer than he is wide, one fly in a cream bubble (dark enough behind its wings). Swallow with your eyes: his face from the front, both lids squeezed down, two wings out of the MOUTH, not the cheek. Look again: silver magnifying glass, one enormous fly. Off the wing: the tongue bends at one fly and hits a second one, who was lying under a parasol. Eat with the family: ONE toad and you, mouths full, a wing each. Finish your plate: a plate with a mint rim, two wings on it that have a dark edge, fork and knife with straight tines. The Big Croak: one bullfrog head with a full yellow throat, two sound marks that taper. Bigger lily pads: the pad very thick, on it a very small common toad with elbow room.

Sound marks: two or three uneven slips, straw. V_served is never shown: leave it out.

**Proof.** All at 34 px and 200 px on the evening card, beside cow and hats.leaf; as black shapes; the row of the first six as they stand in the shop.

<details><summary>What the two judges said about the converted pictures</summary>

- icon.up.reflex1: first judge: Anew: the hammer is a carrot with a knife through it, stuck in his forehead. second: CUT, and first: it is the first thing anybody buys. The hammer is a carrot with a knife through it, stuck in his forehead
- icon.up.spit1: first judge: Anew: the big drop is a bowling pin, the small one an eye with a black rim. second: CUT: a blue vase or a guitar; the second drop kept its black backing
- icon.up.aim1: first judge: Mend: tongue 5-7 is a lollipop, so the whole is a pan or the magnifying glass of ups.still; lay our tongue on the rim. second: CUT: the tongue is the handle of a magnifying glass; as a black shape it is ups.still
- icon.up.hold: first judge: Mend, tested: gold ring, 5 to #d0a067. second: passes
- icon.up.reflex2: first judge: Mend: his face is pushed to the end of the counter, a cut corner hangs over; put 0 in the middle. second: MEND: his head is wider than the counter, a green sliver hangs out at the right end. Cut a longer counter; the fly loses its white wings on the cream bubble
- icon.up.eyes: first judge: Anew: the shut eyes stand up like feelers, the wings grow out of his cheek. second: CUT: two dark hooks of the old lashes on his lids; the wings sit on his cheek, not in his mouth
- icon.up.still: first judge: Mend, tested: black round the handle; drop 0 and 5, glass 3 to #a9cdd8 so that the wings show, brass 2 to #d8c27c. second: MEND, tested: drop 0 and 5 (black backing, gleam), ring 2 in silver; then fly.mite0 instead of fly.arms
- icon.up.bounce1: first judge: Anew: the parasol is a pickaxe, the tongue two pink laths. second: CUT: a letter N beside an umbrella; the tongue is two ruled planks
- icon.up.share1: first judge: Anew: three heads, wings on their cheeks, nobody at 34 px. second: CUT: three heads in one picture, wings like mittens over their mouths
- icon.up.streak1: first judge: Anew: cutlery from a road sign, two black seeds for the gaps of the fork, the wings cream on cream. second: CUT the wings: white on a white plate they are a heart in milk foam. The tines are coffee beans until straight cuts stay straight
- icon.up.croak1: first judge: Anew: three whole frogs and four sound marks, a heap at 34 px. second: CUT: three whole frogs are nobody; the sound marks are sausages
- icon.up.pads: first judge: Take ours: two slices of lime; our pad with common0 on it. second: OURS: a slice of lime with a brown lump on it. The kit's pad, thicker, with a toad's head
- icon.up.V_served: first judge: Leave out: nobody ever sees it. second: OUT: nothing in the game calls it

</details>

**The 15 things.** icon.up.reflex1, icon.up.spit1, icon.up.aim1, icon.up.hold, icon.up.reflex2, icon.up.eyes, icon.up.still, icon.up.bounce1, icon.up.share1, icon.up.streak1, icon.up.croak1, icon.up.pads, part.up.marks, icon.up.V_served, idea.picture

### 3.15 kin-peeper-dart: Spring peeper and dart frog

Needs: cast. Hands in things/kin-peeper-dart.js, bake/kin-peeper-dart.json, out/kin-peeper-dart-*, proof/kin-peeper-dart-*.

PEEPER. Five, crowded, in the middle distance: 100 units are 21 to 27 px on a phone, 70 on a 1440 page, at 0.72. As the big one 76 and 195. peeper0 acts, peeper1 (arms folded) and peeper2 (from the side) rest. The size of a paper clip and very loud: his balloon is the show. Three steps (tenor1 to 3 exist), the last wider than the head and twice as high as the face, single, under a shut mouth, eyes shut. On arrival it goes to 1.15 times that and three rings go over the water. As the big one the balloon lies over belly and hands. He licks as well, so he needs the open mouth he does not have: three levels small, six large. The crooked X is on the back, a V between the eyes. At 34 px only the pale snout triangle between two dark bands is left.

DART FROG. Four on the far bank, the smallest of all: 21 to 25 px on a phone, 64 wide; big 78 and 199. dart0 acts, dart1 (side) and dart2 (waves) rest. Very blue, very calm. The pale spotted half-moon cap over a darker jaw is the whole likeness; spots differ on every frog, so dart1 and dart2 have others. Black eyes: the only eyes with a light in them, a small slit window, and it is the slit that tells where he looks: left, right, up, down, four positions. He taps one toe three times on arrival: the outer toe of his right hand as a part of its own (toe), with three small snips of light beside it. Mouth: one dead straight line; open it is a dark blue bowl. He has a small sac, one step.

Both kinds have pads or little axes at the fingertips (bead, axe in LIMBS.fingers).

**Proof.** castcheck for both; the balloon in four steps at 27, 70 and 195 px per 100 units; four dart frogs side by side, no two with the same spots; toe tap in three pictures.

**The 16 things.** peeper.pond, peeper.big, peeper.face, peeper.cross, arrive.peeper, live.throat, band.throats, part.hands.pads, dart.pond, dart.big, dart.face, dart.spots.body, dart.spots.head, arrive.dart, arrive.dart.tap, live.eye.black

### 3.16 faces: Faces for the shop, the Guide, the king's card and the stamp

Needs: kin-common-bullfrog, kin-peeper-dart, kin-redeye-surinam, kin-wood-cane, kin-spadefoot-purple, kin-glass-flying, kin-goliath-clawed, kin-axolotl-golden. Hands in things/faces.js, bake/faces.json, out/faces-*, proof/faces-*.

Fifteen portraits (fourteen kinds and the axolotl), one of you, one golden. They are drawn by one function, face(), and each of them has to be told from the others at 24 px.

Sizes, css px: shop row 56 x 49 (46 x 40 on a phone, 48 x 42 once you own one), Guide 96 x 84, egg page 66 x 58, king's card 56 x 52 with a crown and 44 x 41 on a phone, the line of whoever reigns 30 x 28 and 24 x 22. Two cuts are enough: whole animal on a small pad above 60 px, head with two hands on the rim of a pad below. Everybody looks up to the right, at the price. Frame them by their paper box, not by a table: goliath, the widest, is the smallest today. Leave 22% above the head for the crown on the king's pictures.

The 84 improvements of single kinds have no picture of their own, only the kind and one to six dots; dots are nothing at 34 px and pink means tongue. New: the head on its evening card, and the CARD has one to six holes punched along its lower edge, as in a ticket. The card is css behind the canvas (never in the canvas: the picture is licked off, flies to the pond and is turned into a silhouette). When it has been licked off, the card stays behind with its holes. Six card pictures, 42 px, plus their pale-edged version for a dark page.

Silhouettes of whoever you have not met: the same portrait without pad and without shadow (bare), one flat colour: 'You will hear them before you see them.' Each kind has to be recognised as a shape: check all fifteen side by side.

The Croak button: your own face, 72 px, cut off at a radius of 31, holding a throat that fills like a balloon in six steps, lids going up with it. Your head on a postage stamp, 32 px, for 14 bodies, looking up at a small Moon. The last postcard: your face from very close, 150 px for 100 units, cut off by the picture, both eyes on the fly on your nose; for all 14 bodies the hero's parts will do.

**Proof.** A wall of all portraits at 24, 34, 56 and 96 px on cream, on dark green and as shapes; six punched cards; the Croak button in six steps; a stamp of each body.

<details><summary>What the two judges said about the converted pictures</summary>

- improvements of surinam: first judge: Mend: ours, but at 34 px a crab from above; show only her front half, head and two star hands, filling the square. second: CUT a small one, head and hands: approved when large, but at 34 px a crab; 23 of 49 pieces are under 2 px
- improvements of wood: first judge: Anew, one frog for all six: gold balls with lashes glued on, white bib, mirrored. second: CUT: old template: ball eyes glued on top, a white bib that grins, mirrored
- improvements of cane: first judge: Anew, one frog for all six: mirrored doll, open cream grin, green slabs at the temples. second: CUT: old template: white bib for a mouth, green ear muffs, mirrored
- improvements of spadefoot: first judge: Anew, one frog for all six: two pale eyeballs with slits, white plaster for a mouth, mirrored. second: CUT: old template: two huge cat's eyes with white rings, bib, mirrored
- improvements of glass: first judge: Anew, one frog for all six: he smiles, and the belly is a pink and red muddle. second: CUT: old template: it smiles; belly and feet are a rash of red dots
- improvements of flying: first judge: Anew, one frog for all six: run over flat, four mirrored leaves for hands, the dots lie on its feet. second: CUT: old template: a jumping jack, both sides the same; at step 6 the dots lie on its feet
- improvements of purple: first judge: Anew, one frog for all six: a plum pudding with one tooth, the cuts in the belly are mouths. second: CUT: a plum pudding with a clown's nose; three cuts in the belly are gills or a grille
- improvements of goliath: first judge: Anew, one frog for all six: the nearest of the eight, but still a mirrored doll with a cream grin, and small. second: CUT: old template: a second wide mouth where the bib ends; he should be enormous and is small
- improvements of clawed: first judge: Anew, one frog for all six: a white ring round a mint blob, face and helmet are lost. second: CUT: old template: a white ring and two dots, the face is the colour of the water
- improvements of common: both pass it
- improvements of peeper: both pass it
- improvements of redeye: both pass it
- improvements of bullfrog: first judge: passes. second: OURS: bull0.head. The largest frog is the smallest picture (27 of 34 px, factor 0.82 for the old wide one), his face is 11 px; as a head it is 31
- improvements of dart: both pass it

</details>

**The 20 things.** row.face, row.face.mist, guide.toads, guide.shape, eggpage.body, court.card.face, court.face, court.reign.face, improve.dots, idea.picture.kin, stamp.you, thumb.you, card.nose, postcard.nose, icon.ui.croak, btn.croak, part.up.head, part.gene.head, part.gene.toad, part.gene.eye

### 3.17 tongue-odd: The tongue where it has no business

Needs: tongue. Hands in things/tongue-odd.js, bake/tongue-odd.json, out/tongue-odd-*, proof/tongue-odd-*.

The same sheet of paper in places where the approved picture never had it. Each is a path with widths; you say which, and cut what has to be cut.

Your own eyebrow, the first thing you ever reach: out of the corner of the mouth, round the side of the face, along the top of one eye and back twice, 1.9 s, for all 14 bodies, 9 px wide on a phone and 24 on a wide page. 'You have licked your own eyebrow. You do not have eyebrows.' It may cross the lid, that is the joke; the other eye stays free and follows it.

The slap: let go of the tongue empty and it goes home by way of your face, over one eye, left or right, 0.15 s flat, then in.

Your own tongue in your hand: thick when it is short, thin when it is long, sagging when slack; its end flat against your finger (a print of 20 x 34 px, not a cap), and two threads of spit when you pull harder than it will go: thread, not paper. The pink patch at the root goes, the new root is broad.

In the round glass, from a long way off: a thread that arrives as a tongue, 20 to 52 px broad where it licks, from the bottom to the top in 0.46 s; the thing is wet down one side afterwards (a darker plane with a cut edge that runs up behind the tongue, no shine).

The tip that is just showing when you tap your own nose, 22 x 18 units, to one side.

The cow's: broader than yours, 52 px, out across the pond, lands on top of your head, all the way down the face, home, 0.7 s. She has one as well.

The ending: every tongue in the pond going the same way, slowly; then seven strands wound like a rope for thirteen seconds, thick lobe on top, 34 to 88 px: a repeating piece of rope and a tip, not seven live strips.

In pictures 40 px large it is 3 to 6 px thick: two shapes for the icon artists, straight and curled, each with a crease and a lobe.

**Proof.** The eyebrow in eight pictures on you, bullfrog, surinam and clawed; the slap left and right; the rope at two lengths; the cow's lick in six pictures.

**The 28 things.** tongue.pulled, tongue.pulled.end, tongue.pulled.threads, tongue.pulled.root, hand.pad, hand.spit, hand.root, tongue.slap, hand.slap, tongue.brow, brow.tongue, tongue.glass, glass.tongue, tongue.glass.slap, glass.slap, glass.wet, tongue.tip, you.tongue.tip, tongue.cow, cow.tongue, tongue.ending, ending.tongues, tongue.ride, ride.tongue, ride.tip, tongue.icons, part.up.tongue, part.gene.tube

### 3.18 marks-near: Landmarks from the eyebrow to the parachute

Needs: cast, kin-common-bullfrog, tongue. Hands in things/marks-near.js, bake/marks-near.json, out/marks-near-*, proof/marks-near-*.

What your tongue has reached. Each is seen five ways: 31 px on a dark plate on the ladder, 17 to 52 px on the far bank as a souvenir for the rest of the life, 59 in the Guide, 69 to 92 on a postcard, and once, 103 to 114 px on a phone and 261 to 289 wide, in the round glass at the moment of the first lick. So two cuts: small (few pieces) and rich. 40 units, stands on y = 19, about (-19 .. 19).

In the glass the thing notices: give the frames in brackets. js/views.js holds for each where your tongue comes in and licks (at, lick) and where a fly sits (fly): if a shape moves, hand in new numbers.

Your own eyebrow: you.head with a tongue, no glass. Daisy (petals ripple; the eleventh comes off): the approved one from the cow's mouth, no grey spokes, not a clock. Bulrush: ours twice, different (eleven seeds fly). The gnome's front is in 'converted'; his BACK is here, 12 x 19 / 30 x 49 px, same height and hat: 'he would like you to know that it makes no difference to him'. Giraffe: you look at each other's tongues (tongue pink, long, flat; eye wide, looks away, lid falls, tongue goes in). Oak: a trunk with a hole and a small crown, no broccoli; two eyes in the hole; a squirrel having a difficult morning. Redwood: a trunk that does not fit into the picture, needles, a cone: does not notice at all. Eiffel Tower as a brass keyring: no lattice at small size; in the glass a lit restaurant with four people, none of whom looks up. Cloud: two torn layers; out of it falls a frog (ours, all legs out, turning, bare). Andes: two torn peaks; on the top sits a toad (ours) who nods: eyes shut, head down. The airliner is in 'converted'; its passenger in 14A comes up in the window, stares, pulls down the blind: three pictures of 27 px. Parachute, orange and cream, and the man under it, who let go on purpose: cords as thread, no gold helmet.

On dark plate and evening bank all must have a light edge: test on both.

**Proof.** Each at 31, 52, 92 and 289 px; its frames; all of them in a row on the approved bank; the ladder with three plates.

<details><summary>What the two judges said about the converted pictures</summary>

- mark.eyebrow: first judge: Anew: old goggles, and the brow is a slug; our head and tongue. second: OURS: this is not his face. you.head and a tongue
- mark.daisy: first judge: Mend, tested: the grey spokes make it a clock, drop 11 to 19. second: passes
- mark.cattail: first judge: Take ours: two cigars between tulip leaves; our bulrush twice, different. second: MEND, tested: drop 5 and 7 (gleams). Then it passes
- mark.giraffe: first judge: Mend, tested: a red tongue is blood, 5 to #ff5c7c. second: MEND, tested: 5 in tongue pink, 14 in straw, drop 12. As it is, a turkey's wattle and a moustache
- mark.oak: first judge: Anew: broccoli, and nobody looks out of the hole any more. second: CUT: a broccoli, with an acorn as big as its trunk
- mark.redwood: first judge: Anew: a saw-toothed toy fir, small; tall and dark, cut with our needles. second: CUT: a Christmas tree and an egg, half the card empty. A trunk that does not fit in is tall
- mark.eiffel: first judge: Anew: right at 34 px, but a salt cellar in the glass at 280; no lattice, white nought on top. second: passes
- mark.cloud: first judge: Anew: old goggle-eyed frog under a cloud without folds. second: CUT: the small old frog; cloud and drops can stay
- mark.andes: first judge: Anew: old toad, and he laughs. second: CUT: the old frog with a white grin; the mountain can stay
- mark.jump: first judge: Mend: five black planks for cords, the man a peg with a gold ball. second: passes

</details>

**The 21 things.** mark.eyebrow, mark.daisy, mark.cattail, gnome.back, mark.giraffe, mark.oak, mark.oak.squirrel, mark.redwood, mark.eiffel, mark.eiffel.diners, mark.cloud, mark.cloud.frog, mark.andes, mark.andes.toad, mark.plane.passenger, mark.jump, mark.jump.man, glass.sight, glass.fall, stretch.goal, guide.sights

### 3.19 views-near: Behind the landmarks: ten places on the ground

Needs: marks-near. Hands in things/views-near.js, bake/views-near.json, out/views-near-*, proof/views-near-*.

What one sees in the round glass behind the thing: 156 px across on a phone, 336 wide, up to 505. Each is shown ONCE in a save, for two to five seconds, with the landmark filling the middle two thirds: put the story round the rim, keep the middle quiet, and spend no more than ten pieces a picture beyond the grass. Round pictures, square canvas, no edge of their own. One still picture each.

Six papers for sky, hills, cloud, grass, firs and fields are shared: cut those first; then the ten go fast.

Down in the grass, among blades as thick as trees, with a ladybird who also lives here (daisy). The garden: hedge, white picket fence, lawn (gnome). The pond itself, seen from the top of a bulrush, with four lower ones. Dry grass, a pale sun and one flat thorn tree: 'Nobody knows where it found this' (giraffe). Fields from above, a house with a GREEN roof, and next to it a pond: it is yours, and your tongue comes up out of it, so house and pond stay where they are (oak: house 16 x 15 px, pond 25 x 9 on a phone). Three rows of treetops in the mist: everybody else in this forest is below you (redwood); mist is a torn sheet. Paris in the evening: the white church on its hill, two rows of slate roofs, some windows lit (gold allowed), the sky plum and straw, not pink (tower). From the cloud downwards: a thin sheet of cloud, fields, and your pond in one of them, 12 x 5 px: the tongue comes out of that one too. Two white peaks, a snowfield and a very cold pond with a streak of ice (Andes). Three layers of cloud from above, torn, with three curved cuts (airliner).

Each picture appears twice in the lists (view.x and glass.back.x): it is one picture.

Numbers that must stay or be handed in new: at and lick in js/views.js.

**Proof.** Ten round pictures at 156 and 336 px, each with its landmark, the ring and the tongue laid over it.

**The 35 things.** view.kit.sky, view.kit.ground, view.kit.cloud, view.kit.grass, view.kit.pines, view.kit.fields, view.daisy, view.daisy.ladybird, view.gnome, view.gnome.fence, view.cattail, view.cattail.reeds, view.giraffe, view.giraffe.acacia, view.oak, view.oak.home, view.redwood, view.eiffel, view.eiffel.church, view.eiffel.roofs, view.cloud, view.andes, view.andes.peaks, view.andes.pond, view.plane, glass.back.daisy, glass.back.gnome, glass.back.cattail, glass.back.giraffe, glass.back.oak, glass.back.redwood, glass.back.eiffel, glass.back.cloud, glass.back.andes, glass.back.plane

### 3.20 page-post: Postcards, letters and the pages of the Guide

Needs: page-frame, letters, marks-near, marks-far, flies. Hands in things/page-post.js, bake/page-post.json, out/page-post-*, proof/page-post-*.

Rules of 'page-frame' hold. Your file: page/page-post.css and pictures.

A POSTCARD lies on the water, 56 px, tilted by 7 degrees, bobs, goes after a minute: back of a card, two lines of writing, a blue stamp with a Moon. Opened: 360 px wide on a phone, 480 at most, about 130 high: thick cream paper with two cut corners, left the picture, a dashed line, right three or four sentences in the calm letters, signed 'The fly'.

The picture: 112 x 128 / 150 x 128 px, CROPPED at the sides on a phone, so keep the middle 100 px: two skies as papers (day: teal into straw in three sheets; space: navy with six snips), before it the landmark at 92 px (parcels marks-near and marks-far, the small cut), and in the lower right corner, in front of everything, the fly with the bent wing, 30 px, from behind, as somebody who stands before a sight to be photographed. Eighteen of them, put together by the engine from sky, thing and fly: you make the two skies, a place and a size for each, and what each needs to be more than an icon (a strip of ground, a cloud, a horizon). 'Paris. Everybody here is in twos.' 'With a giraffe. It did not catch the fly either.' 'Nothing here to sit on.' The last one, on your nose, is in 'faces'.

ANSWERS: a leaf, 200 to 340 x 90, on which your sentence stands, laid down from below; three leaves to choose from, 44 px high; a stamp, 56 x 66 px with twelve teeth, crooked, with your head and a small Moon ('1 fly'); you lick it.

THE GUIDE: seven pills to choose from, entries with a picture of 96 x 84 or 64 x 64 on a pale card, facts as small plaques, a table of sums: laid paper, no two outlines alike in a row. The field with your name (24 px), the strip at the foot that says what a wart is for, the hat cards, 177 / 202 px wide, pink ring when worn, only a shape when not yet found.

The spare card without a picture (post.spare) is never shown: leave it out.

**Proof.** All eighteen cards at phone and wide size; the stamp before and after; the Guide's seven pages and the wardrobe in light and dark.

**The 34 things.** postcard, postcard.sky.day, postcard.sky.space, postcard.daisy, postcard.gnome, postcard.cattail, postcard.giraffe, postcard.oak, postcard.redwood, postcard.eiffel, postcard.cloud, postcard.andes, postcard.plane, postcard.jump, postcard.space, postcard.station, postcard.moonwide, postcard.earth, postcard.geo, postcard.half, postcard.moon, letter.leaf, letter.choice, letter.stamp, icon.ui.card, post, post.spare, guide.chip, guide.entry, guide.plaque, guide.sums, me.name, wart.say, hat.card

### 3.21 kin-redeye-surinam: Red-eyed tree frog and Surinam toad

Needs: cast. Hands in things/kin-redeye-surinam.js, bake/kin-redeye-surinam.json, out/kin-redeye-surinam-*, proof/kin-redeye-surinam-*.

TREE FROG. Four in the middle distance: 100 units are 30 to 37 px on a phone, 94 wide, at 0.75; big 82 and 211, and with this body it is always night. redeye0 acts, redeye2 (asleep, a plain green lump: 'Eyes shut. A leaf.') rests; redeye1 climbs a reed and is one picture with it, only for wide ponds. She opens her eyes and you wish she had done it more slowly: the lid needs five steps, and on arrival she lands shut and opens them after 0.6 s. Red half balls, upright slit; when she is startled the slit gets broad. No bored lid: she is never sleepy, she is awake or shut. Orange hands, blue flanks with cream bars, air between arm and body. She licks and sings (sac in two steps), so: three mouth levels small, six large. Flanks show most when arms are up (carried): put the bars on the body, not on the arm.

SURINAM TOAD. Three, near, without a pad: 43 to 57 px on a phone, 145 wide; big 86 and 221. surinam0, seen from 40 degrees above, is her only way to be. No mouth that opens, no tongue, no sac, never carried, only tugged. What moves: eyes (shut, left, right), the two fans (open and folded: two pictures), and the lids on her back: one opens and a small face looks out, waves, goes back (three pictures of 12 units, any of five places); a common toad climbs out there once a minute. Room for one more. No holes that make people shudder: round lids of paper, mostly shut. Hats lie on the front of her back, just behind the eyes (old place (0, -50); hand in the new one). For the shop at 34 px only her front half fills the square: head, two star hands, one lid with a face. Her dark shape glides under the water before she comes up: outline only (bare).

**Proof.** castcheck for both; eyes opening in five pictures; surinam at 34 px next to the crab she must not be; her back with a face coming out, in six pictures.

**The 16 things.** redeye.pond, redeye.big, redeye.face, redeye.flanks, arrive.redeye, live.eye.slit, surinam.pond, surinam.big, surinam.face, surinam.shadow, surinam.pits, surinam.young, surinam.fans, surinam.stars, arrive.surinam, arrive.surinam.shadow

### 3.22 glass: What is made of glass and ice

Needs: cast. Hands in things/glass.js, bake/glass.json, out/glass-*, proof/glass-*.

Paper cannot shine. One answer for everything one can see through: a cut RING with its bright edge, one slanting plane of tracing paper across a corner (a flat pale tint, a quarter strong, with a hard edge), and inside it everything stays readable. No white curves, no gleams.

THE ROUND GLASS through which you see the far end of your tongue: 166 px on a phone, 357 wide, 505 on full HD. A cream ring between two dark ones, slightly uneven; it grows out of the tip of the tongue in 0.24 s, quivers at the lick, shuts round the thing. The hole is 0.94 of it. Flat shadow lower left. It has to stand out from a pale noon sky and from the black space view inside it.

GOLDFISH BOWL, a hat worn upside down over the whole face: 'For the vacuum. The goldfish was very understanding.' 130 x 108 units on a head (60 px in the wardrobe). Two parts, back and front, his head between them; three leaves of weed that hang down on joints; the goldfish 37 x 18 units, tail on a joint, seen from both sides (two cuts), who swims once round behind and in front of the face. Hats go on top of the bowl. The knock on the glass: eyes wide open, that is all.

THE CLAWED FROG'S HELMET: bowl 88 x 80 units, ring 62 x 12, on a head whose place parcel 'kin-goliath-clawed' gives (about (0, -68), 48 x 34, wider and lower than before). It lifts off by up to 52, so its underside is seen.

THE BLOCK OF ICE round a wood frog: 'He says it is fine.' 43 x 31 / 111 x 81 px, on the frozen lake round everybody. Crooked block of tracing paper, slightly blue, a pale upper face, one plane. Seven points of its outline are fixed: the shards are cut along them (EDGE in js/prizes.js; new numbers are fine, for both). Four states: clear, half white, white with a thin crack, three cracks at once; then seven large shards that turn and fall. It grows back from below: the same picture, revealed.

**Proof.** Ring, bowl, helmet and block each over a pale and a dark ground; bowl on you, bullfrog and surinam; the fish in eight places; the thaw in six pictures.

<details><summary>What the two judges said about the converted pictures</summary>

- hat.bowl: first judge: Anew: a cream outline round nothing, mirrored. second: CUT: a white outline and nothing else, wider than its frame

</details>

**The 13 things.** ice.block, ice.cracks, ice.breaking, ice.shards, hat.bowl, hat.bowl.weed, hat.bowl.goldfish, clawed.helmet, act.knock, glass.rim, glass.shadow, glass.glint, glass.edge

### 3.23 susan: Susan, her web and the present

Needs: flies. Hands in things/susan.js, bake/susan.json, out/susan-*, proof/susan-*.

Susan is a spider. She came with the pond. She has the left edge of the picture; the web's hub is ON the edge, at 0.7 of the height of the horizon, radius 0.17 of the width, so one sees half of it: 66 x 121 px on a phone and 170 x 310 wide. She keeps odd flies that you missed: 'She will keep that one for you.' Later she catches one herself.

WEB: thread, not paper. Lines stay lines here, 1 to 3 px, cream, uneven, knots at the crossings: six spokes and four rounds. The engine draws them live (each spoke is a string you can pluck, and all shiver when something is pulled out), so you give points, widths and colours, not a picture. The same for the thread that pairs two flies: pale on dark, four small drops of dew, now and then a short brighter piece that runs along; cut in the middle, both halves swing home.

SUSAN: plump, violet (aubergine), 39 px with her legs on a phone, 100 wide, body 17 / 44. A puppet: body with two planes, eight legs in two pieces each on a joint, two lids, pupils. No white goggles: small cream beads under heavy lids, close together. She looks at what she wants, leans, hops, nods, taps four feet to the music, shuts her eyes and wipes her face twice when she is licked, shrugs, lets herself down on a thread to be alone for a moment and climbs back in four pulls; she is offended by nothing, surprised by nothing.

PARCEL: an odd fly wound up: four uneven white bands with gaps, 23 / 60 px, and any of the sixteen odd flies has to be recognised underneath (38 to 96 px while she is winding). Three threads that hold it, stretch and snap.

PRESENT, from 24 December to 6 January: a fly wrapped in a lily leaf and tied with straw by somebody with no thumbs, 40 x 36 / 102 x 92 px; the label says not until tomorrow; it trembles: three pictures. Beside the pad, front left.

**Proof.** Web and Susan at both sizes before the willow; eight moods of her; five different flies as parcels at 23 and 60 px; the present shut and shaking.

**The 16 things.** susan.line, susan.bundle, susan.web, susan.body, susan.thread, susan, web, web.parcel, silk, silk.thread, silk.dew, silk.light, silk.cut, parcel.silk, parcel.threads, present

### 3.24 odd-a: Odd flies: house, horse, fruit, butter, dragon, fire, May, crane

Needs: flies. Hands in things/odd-a.js, bake/odd-a.json, out/odd-a-*, proof/odd-a-*.

Every one is a real insect taken at its word, and only the family's red eyes and wings (FLYPARTS.eye, wing, leg) make a fly of it. 38 px on a phone and 99 on a wide page, 66 and 170 when it meets another one, 51 in the Guide, 22 in a pill. (0, 0) is the middle of the body and stays there: touch goes by it. The engine beats the wings (three pictures) and moves joints; everything else is still.

House fly: two up, two down, six legs; eyes for windows, door that opens (somebody lives in it and is spat out as a free toad); the converted one passed one judge, it needs our wings. Horse fly: one horsepower, a brown horse's head, long jaw, one eye on each side as we see it, galloping in bounds (three pictures of the mane). Fruit fly: a strawberry with a green collar; it came with the peach. Butterfly: a pat of butter on a dish, melting at one corner, salted; yellow is butter, not gold. Dragonfly: two horns, four wings, a ringed tail of six joints that hangs 0.7 of its size below the middle, sways and has an orange tip; it fills up while it waits and grows by half, so bake it at 148 px. The bands of the tail must not have the colour of the water. Firefly: two or three tongues of flame with a small cross face in it, tip in three pictures; it is a beetle and has left its light on. Mayfly: a page of a calendar with MAY in cut letters and one day in red; gone almost at once. Crane fly: mast, arm, hook, counterweight and nothing else, or it is a dozen sticks at 34 px; the hook hangs on a joint.

Places the pairs need, as points: roof ridge, chimney and eyes of the house; the top of the horse's head; the dragon's mouth; the crane's hook; the top of the page.

Each also as a flat shape (not caught yet) and in the dark pill under the count.

**Proof.** All eight at 34, 66 and 170 px on evening, day and night, and as shapes; the dragonfly in five sizes with its tail in four positions; the horse's gallop.

<details><summary>What the two judges said about the converted pictures</summary>

- fly.horse: first judge: Anew: both eyes on one side, the jaw is a mitten. second: CUT: a hare with sunglasses; the mane is a strap
- fly.fruit: first judge: Mend: dark red eyes without lids drown in the red; FLYPARTS.eye. second: MEND: caps for its eyes (tested) and our wings
- fly.butter: first judge: Anew: the black backing stayed, a television. second: CUT: a television on a plate, the black frame stayed
- fly.dragon: first judge: Anew: the tail is a ruled strip with an arrow, and it has to hang and grow. second: CUT: the stripes in its tail have the colour of the water, so they are holes
- fly.fire: first judge: Anew: the mask of an alien in a drop; two or three tongues of flame. second: CUT: an onion; the flame has lost its heat
- fly.may: first judge: Anew: MAY has become three teeth. second: CUT: the word is three teeth in red gums
- fly.crane: first judge: Anew: too many sticks at 34 px; mast, arm, hook, enough. second: CUT: a dozen thin parts, hook and cabin lost at 34 px
- fly.house: first judge: passes. second: MEND: only the wings, ours instead of the sausages (tested at 34 px). Then it passes

</details>

**The 15 things.** fly.house, fly.horse, fly.fruit, fly.butter, fly.dragon, fly.fire, fly.may, fly.crane, pill, pill.horse, pill.fire, pill.butter, fly.guide, guide.odd, fly.guide.unknown

### 3.25 swarms: What happens in the sky: midges and the fly-past

Needs: flies. Hands in things/swarms.js, bake/swarms.json, out/swarms-*, proof/swarms-*.

MIDGES. Every evening three columns come up off the water for a quarter of a minute, 280 px high on a phone and 450 wide, and the light runs up them: dusk below, gold on top. 96 to 150 of them fly by themselves, 6 to 13 px on a phone and 11 to 23 wide, thousands more stand behind as specks. Paper has no smoke. Settle it like this: the column is three torn sheets of thin dusk-coloured paper, one behind the other, each sliding a little; on them snips: dark at the foot, straw in the middle, cream and a few gold ones on top. A midge is a bent splinter with two pale slips: two wing positions, five ways turned, three tones, no edge, no shadow. On the second evening the middle column comes to a point: 'In 1736 people thought Salisbury Cathedral was on fire. It was gnats.' So one sheet in the shape of a spire. On the water below three pale slivers. No glow. In every frame at most 150 stamps and 12 sheets. A mouthful of midges on the tongue: twelve in a heap, 38 to 98 px, three pictures.

THE FLY-PAST. Nine flies of a display team in red pullovers with a cream belt, leather cap, goggles and a cream scarf. 'You cannot have a display team without scarves.' 27 px on a phone and 70 wide; they come out of the trees at a fifth of that. From the side, one cut for each direction (scarf and lamp), three wing beats, one with the wing man looking across. They fly figures that have to be read from nine dots: arrow, line, diamond, wheel, slant, a heart that comes apart and thinks better of it, a question mark. Behind three of them ribbons of thin paper, cream, pale blue, pale green, that run out to a point at the back and curl instead of fading: a strip 9 to 40 px wide, a quarter of the pond long.

**Proof.** The evening in four pictures, phone and wide; a midge at 6, 13 and 23 px; the nine in all seven figures at phone size; the ribbons.

**The 14 things.** midge.one, midge.glow, midges.crowd, midges.dust, midges.smoke, midges.haze, midges.mirror, midges.steeple, midges.caught, midges.mouthful, fly.ace, fly.ace2, past.smoke, past.shapes

### 3.26 powers: What an odd fly does to the pond, the badge and the pointer

Needs: light, cast. Hands in things/powers.js, bake/powers.json, out/powers-*, proof/powers-*.

Mostly rings, discs and arcs that the engine draws live as flat shapes; you decide widths, paints and the few real pictures.

Behind an odd fly in the sky, instead of today's glow: a flat ring of straw paper, 65 px on a phone, 167 wide, 2 and 5 thick, that runs down like a clock; no disc behind it. Tough ones: up to ten small snips in a row underneath, slate, not pink. Kept in numbers: start at the top, clockwise.

The badge beside your head (55 / 105 px): dark disc, ring that fills in mint and turns gold; its number comes from the font. The fuse round the pointer (68 / 102) and round your pad (196 x 74 / 503 x 189): a cord of orange or gold paper with a small burning end in two pictures. Pointer and mouse ring: a pink dot of 7 px and a thin dashed ring of cream, 92 to 220 px.

Big Croak: everybody breathes in, one thin ring draws together round your pad; then broad cream rings go out over the water, each a dark edge, a band and a paler one behind. The burp: fifteen torn clouds in a ring, mint; the great one tips everything over. The flash on every toad becomes a hop, no light.

Hot tongue: an orange patch on the belly in three flat rings, seen through the skin; embers. A lucky mouthful bumps his heart: 21 to 34 / 54 to 88 px in the middle of the belly for half a second, a real, crooked little heart with two tubes, not a card heart; two sizes.

Butter: a melting pat on EVERY pad, 151 x 60 / 388 x 155 under you, three outlines (spreading, whole, shrinking), pale yellow, not gold; and the same butter running down over every price button as a css picture.

Horse fly: hoofprints across the water, cream, 15 to 20 / 38 to 51. Dance fly: the Moon as a mirror ball over her own face (about twenty crooked tiles in four turns), nine tiles that look at you, and 26 flat spots in cream, mint and pale blue on one sheet that slides over the pond. Upside down: the pond goes dark by a flat blue sheet, and each fly lies on a small pale disc.

warmth goes away. A round cream tag with a fly and a green clock (20 / 42 px) over whoever makes a bet.

**Proof.** Each at phone and wide size over the evening pond; the great burp and the croak in six pictures; ten pads with butter.

**The 32 things.** croak.breath, croak.wave, croak.flash, burp.cloud, burp.wave, rush.dim, rush.lights, badge.disc, badge.ring, badge.glow, fuse.pointer, fuse.pad, fuse.spark, fire.belly, fire.embers, heart, heart.light, butter.pat, butter.prices, price.butter, horse.prints, dance.moon, dance.tiles, dance.lights, warmth, effect.flight, odd.halo, odd.clock, odd.licks, bet.tag.fly, pointer, cursor

### 3.27 hats: Hats, and how they sit on heads

Needs: cast, converted. Hands in things/hats.js, bake/hats.json, out/hats-*, proof/hats-*.

Hats are what a player collects: eighteen, up to four at once and a propeller on top ('Aircraft have been informed.'). Here: party hat, cone, golf ball, bobble hat, Wellington boot, seedling, and the two caps; the five finished ones come from 'converted', the living ones from 'hats-alive', bowl from 'glass', crown from 'kings', the fly from 'flies'.

Rules for all. Units of the head: 100 = the head's size; (0, 0) is the middle of the underside, slightly curved, so that it sits in the dip between your eyes at (-4, -106); drawn for a head 60 wide. HAT_TALL, the height of the next hat above this one, stays as it is: party 44, cone 37, golf 30, bobble 42, boot 52, pot 40, jockey 33, sou'wester 36 (js/hats.js, js/powers.js). Reach up to 85 units to each side. On a phone 33 to 72 px, on a wide page 71 to 156, in the wardrobe 64 x 54, at 34 px in genes. Every hat also bare, because it is thrown up, turned and knocked off, and lies upside down once: the inside of the top hat is seen from below.

Judges: party hat, one paint for the ball, no blue and white earth; it wants an elastic (two threads to the cheeks). Cone: run over once: the dent must not be a mouth. Golf ball: round, half the dimples. Bobble hat: 'Knitted by someone who had only been told about heads': stripes that do not meet; bobble in straw, not gold, on a thread of its own, swings. Boot: green, upside down, label with an L; longer toe, clear heel, or it is a drill, or a crocodile. Pot: a stalk with two leaves nods in the hole.

Jockey's cap (17 / 45 px on a small one) goes on EVERYBODY in the pond while the horse fly works: turquoise and cream, peak forward; you cannot see the horse. Sou'wester, straw yellow, 57 / 145 px, on spadefoots who have dressed for a storm. Both must fit fourteen heads.

Then try every hat on all fourteen heads and write down place, turn and size for each (LOOKS.hat): the most important hour of this parcel. Unknown hats are shown as bare shapes.

**Proof.** Eighteen hats on you, bullfrog, surinam and dart frog; a stack of four; a hat turned by 40 degrees at a time; the wardrobe at 64 x 54 with half of it as shapes.

<details><summary>What the two judges said about the converted pictures</summary>

- hat.golf: first judge: Mend: on his head a quail's egg; cut it round, half the dimples, drop 20. second: passes
- hat.bobble: first judge: Mend, tested: gold bobble, 7 to #d8c27c. second: passes
- hat.boot: first judge: Mend: a boot on his head, but a cordless drill alone in the wardrobe; longer toe, clear heel, no seeds in the sole. second: CUT: a crocodile's head with three teeth until you find the label
- hat.party: first judge: passes. second: MEND, tested: 5 and 6 in one paint, drop 7 to 10. The bobble is a small planet Earth
- hat.cone: first judge: passes. second: MEND, tested: drop 6. The dent is a mouth. Then it passes

</details>

**The 18 things.** hat.party, hat.party.elastic, hat.cone, hat.golf, hat.bobble, hat.bobble.pompom, hat.boot, hat.pot.seedling, hat.top.inside, hat.jockey, horse.cap, hat.souwester, awake.hat, hat.tower, hat.play, hatch.hats, hat.picture, hat.picture.mist

### 3.28 converted: What both judges passed

Needs: nothing. Hands in things/converted.js, bake/converted.json, out/converted-*, proof/converted-*.

Twelve pictures that both judges passed at 34 px; take them from the converter (old.ups.blink, old.ups.aim2, old.genes.bones, old.genes.jewel, old.marks.gnome, plane, galaxy, old.hats.leaf, cowboy, mushroom, pot, top). Both also passed the standing cow and the 24 pictures of common toad, peeper, tree frog and dart frog: the cow needs joints and lies in 'cows', the 24 become heads in 'faces'.

What passed is the small picture only. Still to do: (1) all sizes: icons 34, 42 and 44 px; hats up to 230 px wide, (0, 0) in the middle of the underside; landmarks 17 to 92 px, standing on y = 19 of 40 units. (2) The rich version of the three landmarks for the round glass: gnome 265 px, airliner 285, galaxy 281. Nobody has judged those: convert with near = true, look at full size, and cut by hand whatever has a face. The gnome has three frames: straight ahead, looking aside to see what it was this time, straight ahead again with his hat askew. The airliner has an empty window for 14A; the passenger is another parcel. The galaxy turns, so bake it bare (no outer shadow). (3) A hat throws no shadow of its own on the ground; the engine lays one on the head.

All twelve stand on the dark card in the shop. On bare shop paper stopwatch, bone and airliner lose half their edge.

**Proof.** All twelve at 34, 68 and 200 px beside cow and common0; the three landmarks at 289 px; the five hats on you.head at 215 px per 100 units.

<details><summary>What the two judges said about the converted pictures</summary>

- icon.up.blink: both pass it
- icon.up.aim2: both pass it
- gene.bones: both pass it
- gene.jewel: both pass it
- mark.gnome: both pass it
- mark.plane: both pass it
- mark.galaxy: both pass it
- hat.leaf: both pass it
- hat.cowboy: both pass it
- hat.mushroom: both pass it
- hat.pot: both pass it
- hat.top: both pass it

</details>

**The 12 things.** icon.up.blink, icon.up.aim2, gene.bones, gene.jewel, mark.gnome, mark.plane, mark.galaxy, hat.leaf, hat.cowboy, hat.mushroom, hat.pot, hat.top

### 3.29 seats: Everybody at once: who sits where, on what, and in whose way

Needs: kin-common-bullfrog, kin-peeper-dart, kin-redeye-surinam, kin-wood-cane, kin-spadefoot-purple, kin-glass-flying, kin-goliath-clawed, kin-axolotl-golden, water. Hands in things/seats.js, bake/seats.json, out/seats-*, proof/seats-*.

Nobody has yet seen the finished animals in the game's own arrangement. Start from plan-work/seats.js: it puts the approved ones on the game's SEATS at the game's sizes. At their nominal size the faces of 17 to 22 of the 46 are more than a third hidden behind somebody; at 0.72 only four or five are, while you stay at 1.0 (plan-work/seats-*.png; plan-work/hidden.js <factor> works it out for a full pond). Yours to settle, for a pond of 390 x 506 and one of 1000 x 900, with 6, 24 and all 46 of them:

1. The factor of each kind (0.70 to 0.80), the radius of its pad (yours 1.2 of your size, others 0.98 x factor x 1.35), and new places for the six that stay hidden: peeper 4 (behind a cane toad), Surinam toad 2 (behind you), 1 and 3 (behind bullfrogs), spadefoot 2, axolotl 1. Seats stay plain pairs of numbers in js/scene.js.

2. Who rests how: for each seat the resting picture (no two neighbours alike). Whoever licks, sings, is carried or gets a crown turns to the front, in the moment of a blink.

3. A flat dark oval of paper on the pad under everybody, left of the feet, as a picture of its own: it stays down when they hop. New, nobody has listed it.

4. Under each pad two or three slivers of the animal's own colour instead of the mirror image, which goes.

5. The court: three who want to be king, side by side in front of you on their own pads, crowns on (31 to 42 px on a phone, 90 wide for 100 units); king at your left, queen at your right; swimmers with only crown, forehead and eyes out of the water, a dark patch and a pale sliver at the water line: check the cut of each kind.

6. Moods seen together: a yawn that goes round, two nods and a nap with a paper bubble at the nose (three sizes, then it bursts), one leaning on another who does not move out of politeness, bows, everybody pressed flat when the stork lands, everybody floating with legs out.

7. Eyes in the dark (the farewell, the ending): only lids, irises and pupils of all fifteen kinds on black; the black-eyed ones get a pale green ring.

8. The black toad of the eclipse for all 14 bodies, with one, two and four hats: the neck between hat and head must be closed.

**Proof.** The pond with 6, 24 and 46 animals, phone and wide, evening and night; the court; a stack of four; the eyes in the dark; fourteen black toads in front of the Moon.

**The 38 things.** mother.bank, mother, crowd.drops, arrive.drop, arrive.calm, spat.toad, house.toad, court.waiting, court.king, court.queen, court.swimmer, court.kids, hand.somebody, hand.shadow, hand.swimmer, mood.yawn, mood.nap, mood.lean, mood.leant, mood.miss, mood.glance, mood.blinks, nap.bubble, band.stamp, king.bow, king.fear, deliver.float, mirror.toads, mirror.eyes, water.toads, shadow.padless, eyes.farewell, bye.eyes, bye.peek, eyes.finale, ending.eyes, eclipse.shape, eclipse.toad

### 3.30 weather: Rain, thunder, rainbow and snow

Needs: garden. Hands in things/weather.js, bake/weather.json, out/weather-*, proof/weather-*.

First rain at 4:50. It is behind and in front of everybody, so it must be cheap: tiles that repeat, never 600 single lines.

Cloud: comes down from the top edge as two layers with torn lower edges, 507 x 94 px on a phone, 1300 x 180 wide, each repeating sideways, slate over darker slate; it slides, and goes up again at the end. No fluff balls: long torn strips.

Rain: thin slips of pale paper, slanting 9 degrees. Two tiles that repeat in both directions: far (26 slips of 8 to 15 px in 205, dull, behind the animals), near (long ones of 29 to 101 px, few, in front). No shadow on them. In the storm drain it rains only outside the tunnel. A ring in three steps where a drop lands, five droplets off a head (9 to 38 px).

Lightning: 0.22 s of a pale sheet behind black trees, and one bolt, torn out of white paper with a pale blue one behind it, 267 / 436 px high. Another one every time: cut nine pieces of zigzag and four twigs that can be put together. Everybody jumps, and so does the player. No flash in Calm.

Rainbow: five flat bands without feet, 484 / 1130 px wide, matt (rust, straw, moss, teal, aubergine), stopping above the trees. 'Everybody has decided that it is not food.' After the rain a broad warm sheet comes in low under the cloud for twelve seconds.

Snow on the frozen lake: cream snips, two tiles, 1.5 to 12 px, five uneven shapes, falling slowly and swaying; no six-pointed flakes.

Veils (grey-green for rain, pale for snow) are plain colours; say which.

Two pictures of 24 px for the pills 'Rain: toads +50%' and 'Snow: toads +50%': there are none today.

**Proof.** The garden and the frozen lake in full weather, phone and wide; each tile laid four times without a seam; six different bolts; rainbow over the approved bank.

**The 17 things.** rain.roof.back, rain.roof.front, rain.veil, rain.far, rain.near, rain.ring, rain.splash, rain.after, rain.bow, lightning.flash, lightning.bolt, lightning.trees, snow.far, snow.near, snow.veil, pill.rain, pill.snow

### 3.31 kings: King Log, King Stork, the porch light and the sandwich

Needs: light. Hands in things/kings.js, bake/kings.json, out/kings-*, proof/kings-*.

What the shop brings to the pond late in a life.

CROWN: one crown in the whole game, the kit's, with four uneven points. 71 x 43 units on a head (60 / 129 px), (0, 0) middle of the underside, 20 units high for whatever stands on it. It falls out of the sky, turns once (bare), and sits on frogs, log and stork.

KING LOG: 'He does nothing. He does it every day.' Mossy trunk with twig, one leaf, rings at the cut end; 136 x 79 / 348 x 202 px as a king, a third of that as one of the three who want to be. Drifts, bumps, tilts. Crown place (14, -56) of 100. Drop the white water line of the converted one (judges: a tray); dry on ice and mud. As a picture in the shop he fills the card.

KING STORK: the kit's stork, taller than everything, 123 x 110 / 316 x 281. 'Very decisive.' Looks down at everybody and chooses. Puppet: body and legs, neck, head, beak in two halves (he throws his head back and clatters), lid. Three pictures more: arriving, legs trailing, wings up and down; landing, wings back and legs in front; folding. Wings join at (-6, -56). He stands at 0.47 of the width with his feet in the grass of the far bank, 0.008 of the width above the horizon; the log floats at the same place, at the water's far edge. In the shop: head and crown, beak shut, two small legs hanging out of it.

PORCH LIGHT: the approved picture has a small Moon with one ring on the wall of the house. Bracket at the left eave (house x - 0.083 of the width, 0.088 up), 17 x 13 / 44 x 33 px; in the other seven ponds the same lamp on a wooden post at 0.128 of the width, 9 x 53 / 24 x 135 px: 'Nobody has said who put it up.' Off and on (on is straw and gold: a lit window may be gold); two moths with a wing beat, 4 / 11 px, that look like moths and not like eggs. In the shop one fly goes to it.

SANDWICH: egg, a triangle, with a fly on it; 31 x 26 / 79 x 67. Bread, egg white and yolk are three different paints, or it is cream cake. One picture falling (bare), one in the water with its crust below the surface: cut off along the water line.

**Proof.** Log and stork in the approved pond at both sizes, as king and as candidate; the stork landing in five pictures; lamp off and on at the house and on the post; five icons at 34 px.

<details><summary>What the two judges said about the converted pictures</summary>

- icon.up.light: first judge: Anew: teal lamp on a teal card, and nothing in it shines; a jam jar. second: MEND, tested: 3 in gold (it is a lit window), 5 and 7 in slate. As it is, a mint bird house
- icon.up.log: first judge: Mend: the log is good, the crown smiles; put on our crown (or drop 19, tested). second: passes
- icon.up.stork: first judge: Anew: a penguin with a hole for an eye, sawn off below; our stork, head and crown, two legs in the beak. second: OURS: a penguin with sunglasses and a plank for a beak. The kit has a stork
- icon.up.sandwich: first judge: Anew: a slice of cream cake; bread, egg white and edge are one cream. second: passes
- hat.crown: first judge: Take ours: this one smiles, and there would be two crowns in the game. second: OURS: the kit's crown has four uneven points; this one is mirrored and smiles
- king.log: first judge: Mend, tested: the white line is a tray, drop 20 to 22; our crown; Mend, tested: the white line is a tray, drop 16 and 17. second: MEND, tested: drop 21 and 22 (the water line is a white stick), then the kit's crown; MEND, tested: drop 16 and 17 (the white stick). Then it passes
- king.stork: first judge: Take ours: two red planks without feet; our stork with our crown. second: OURS: the kit's stork with a crown; here pipes without feet and a comma for an eye
- king.stork.wings: first judge: Anew: planks for legs, wings too small to carry; our stork, legs trailing; Anew: the same bird again; our stork, wings back, legs in front; Anew: one loose wing, belongs to the bird; cut it as a part of our stork. second: OURS: the kit's stork with wings cut for him; OURS: as arriving; OURS: as arriving; here one lonely petal
- king.crown: first judge: Take ours: the crown that smiles. second: OURS: the kit's crown
- lamp.bracket: first judge: Anew: a golf club holds it, pebbles for moths, a flat olive disc for light; Anew: iron and roof vanish in the teal, the glass is mint. second: CUT: two eggs for moths, a hockey stick for an arm. The approved porch light is a small Moon with one ring; CUT: as lamp.on; the glass is mint
- lamp.post: first judge: Anew: a thread of dark on dark at 34 px, eggs for moths. second: CUT: as lamp.on, on a bent stick
- sandwich.fall: first judge: Anew: cream cake, as ups.sandwich, cut off square below. second: passes

</details>

**The 16 things.** king.log, king.stork, king.stork.wings, king.crown, hat.crown, court.log, court.stork, icon.up.log, icon.up.stork, lamp.bracket, lamp.post, lamp.moths, icon.up.light, sandwich.water, sandwich.fall, icon.up.sandwich

### 3.32 cows: Cows

Needs: nothing. Hands in things/cows.js, bake/cows.json, out/cows-*, proof/cows-*.

The black and white cow stands already, approved in the picture and passed by both judges as a still. But she has to walk in from the left on four legs, chew, look at whoever is there, and lick you. Up to five in a herd: 'The first one was lonely.' And there is a small joke in every one: they are more interested in you than you are in them.

A puppet: body; four legs in two pieces, turning about the hip at y -44 of her 100 units; tail with a tuft; head on the neck, turning by 12 degrees; jaw that goes sideways while she chews; two ears; lids; the daisy in her mouth as a part that goes with the jaw (9 / 24 px). For a moo: head up by 20 degrees, jaw down, a dark mouth, flat tongue. For the lick: both eyes shut, mouth at (0.54, -0.46) of her size.

Sizes, nose to tail: 106 x 57 px on a phone, 273 x 147 wide, in the herd 78 and 200; far off in the tarn 9 px (parcel pond-tarn cuts that one). Her feet are 0.012 of the width below the horizon, on the meadow strip. The place on her back where the flying frog or a hat lands: (-0.1, -0.75).

Coats: black and white, cream with red-brown patches (looks LEFT: a cut of her own, not mirrored, or patches and shadows are wrong), brown, fawn. Judges: the herd is one cow in four coats, same pose, same patches. Move the patches, turn one head away, let one graze.

Pictures for the shop, 32 and 42 px: icon.up.cow, the front half of ours with one fly; cow2, two heads of ours that differ, sharing one stalk, not two muzzles grown together; cow3, one and a half cows: 'a herd' cut off by the edge of the card. At 34 px five heads are nobody.

Her eyes are small and dark under a lid; white in them made her sad.

**Proof.** The walk in eight pictures; the herd of five on the approved bank, phone and wide; moo, chew, lick; three icons at 34 px on the card.

<details><summary>What the two judges said about the converted pictures</summary>

- icon.up.cow: first judge: Take ours: old cow with sad whites and square legs; our cow and one fly. second: OURS: an old cow with horns and white eyes. Front half of the kit's cow
- icon.up.cow2: first judge: Anew: big sad eyes, two muzzles run into one; twice the head of our cow, not the same twice. second: CUT: two muzzles grown together, one beast with four eyes. From the kit's cow
- icon.up.cow3: first judge: Anew: five sad faces, a heap at 34 px. second: CUT: five old heads are nobody at 34 px. From the kit's cow, one and a half
- cow.black: first judge: Anew: she stands; the approved cow needs a step; passes. second: CUT: she stands; passes
- cow.red: first judge: passes. second: MEND: cow0 in brown, the same to the last patch, and the herd stands side by side. Move the patches, turn the head; MEND: as cow1, in red; MEND: as cow1, in fawn

</details>

**The 6 things.** cow.black, cow.red, icon.up.cow, icon.up.cow2, icon.up.cow3, part.up.daisy

### 3.33 icons-later: Shop pictures of later lives, the lock, the spawn and the wart

Needs: cast, flies, tongue, kin-spadefoot-purple. Hands in things/icons-later.js, bake/icons-later.json, out/icons-later-*, proof/icons-later-*.

Rules as in 'icons-first': 34 px on the evening card, one thing and a half, seven pieces, fills the square.

Two-cushion shot: a corner of a green billiard table, pocket, tongue off two cushions: corners rounded, taper, or it is a share price. Eating in your sleep: his head in a striped nightcap that SITS (it hovers above him today), both eyes shut, a fly on the tongue. Swallow with feeling: a crooked real little heart with two tubes and a fly that bumps into it; no card heart. Head of the table: a roast on a steel dish, scored, a knife stuck in it, two wings: not a pineapple, not a turtle. Nobody saw it: the tongue has drawn a star; one large fly in the middle instead of five of 8 px. Eating for four hundred: a pram with a hood, one large egg looking out: 'The doctor used the word clutch.' No row of eyeballs. Sixteen tesla: red horseshoe magnet with steel ends, a very small you hovering between them with air underneath. From the belly: you as an opera singer: all throat and chest, arms out, small head; our skin, not a teddy bear's. Breathe through your skin: a clothes peg that PINCHES his nose, both pupils on it. It sounds like thunder: a spadefoot's head under a sou'wester.

Money of the Gene Pool: one egg of jelly (a ring of tracing paper) with a curled tadpole, 26 px; the same as a one-colour shape, 17 x 15, before every price in spawn. The gene you cannot make out: murky water in an egg, a darker curl: 'Something is in there. It is not saying.' 30 / 35 px.

A wart, seen close, one for each of 68 achievements, 34 px: a lime bump in three planes with a freckle; seven different ones so that a page of them is not a pattern; not yet earned: only its outline, cut into the paper as a slit ring.

Star and book are never shown: leave them out.

**Proof.** All at 34 and 200 px on the card, beside two approved things, and as black shapes; a page of 68 warts, forty of them earned.

<details><summary>What the two judges said about the converted pictures</summary>

- icon.up.bounce2: first judge: Mend: the fly wears the black pocket as a hat (drop 6, tested); tongue is an even lath, let it taper. second: CUT: a framed red zigzag is a share price chart
- icon.up.reflex3: first judge: Anew: the nightcap hovers above him, and he is awake. second: CUT: the cap floats above him, and he is asleep with both eyes open
- icon.up.heart: first judge: Mend, tested: two matchsticks in the air, drop 3 and 4. second: CUT: the red heart of every other game. Two sand sticks (3, 4) nobody can name; without them (tested) it is still an emoji
- icon.up.share2: first judge: Anew: a turtle with wings, the salad is its feet. second: CUT: a pineapple with wings; knife, wing and plate are one cream
- icon.up.bounce3: first judge: Anew: a pink pentagram, five flies of 8 px. second: CUT: a pentagram of five planks and five flies, six things in one picture
- icon.up.share3: first judge: Anew: a pram full of staring eyeballs. second: CUT: a pram full of eyeballs, and the wheels look at you too
- icon.up.croak2: first judge: Anew: our head on the old balloon, mirrored, mittens for hands. second: CUT: our head on the body of an old teddy bear, stumps for arms
- icon.up.croak4: first judge: Anew: old spadefoot, white plaster for a mouth; the hat straw, not gold. second: CUT: old template under the hat; only the hat can stay
- icon.up.tesla: first judge: passes. second: MEND, tested: drop 3 (two black wedges in the magnet). Then lift him: he sits on the right pole and does not hover
- icon.up.croak3: first judge: passes. second: CUT: two planks and a blue button; the peg pinches nothing and he does not squint at it

</details>

**The 23 things.** icon.up.bounce2, icon.up.reflex3, icon.up.heart, icon.up.share2, icon.up.bounce3, icon.up.share3, icon.up.tesla, icon.up.croak2, icon.up.croak3, icon.up.croak4, part.up.egg, icon.ui.spawn, icon.spawn, price.spawn, icon.ui.lock, icon.lock, icon.ui.wart.on, icon.ui.wart.off, icon.wart, icon.ui.star, icon.ui.book, icon.star, icon.book

### 3.34 odd-b: Odd flies: bot, robber, soldier, dance, stone, time, lord, space, star; and the robot that helps

Needs: flies. Hands in things/odd-b.js, bake/odd-b.json, out/odd-b-*, proof/odd-b-*.

As in 'odd-a': our eyes, wings and legs, (0, 0) in the middle, 38 px on a phone, 99 wide, 66 and 170 in a pair, 51 in the Guide.

Bot fly: a robot's head with a screen for its eyes, two feet, an aerial with a lamp (two pictures); red, not pink. Robber fly: striped shirt, mask, cap, a bag with a dollar cut out of it, not drawn on it; ours under the mask, no white goggles. This one did not think it through. Soldier fly: steel helmet, moustache of authority, takes three licks and shakes at each. He will tell you about the war. It was with a window. Dance fly: a mirror ball with eyes, hung from a thread: about twelve large tiles, each a flat tone, three pictures in which the tones change places. Stonefly: a grey stone with a lit side; not happy about flying either; eight licks. The crack was read as a crooked nose: leave it out. Time fly: a red alarm clock, two bells, two hands on joints; the hands must not make a face. Not a real insect. Lord of the flies: ours in aubergine, broad wings, our crown, 24 units above the middle; twenty licks; prefers Keith. Points for the pairs: his eyes, the soldier's hands, the stone's flat top, the ball's loop.

Space fly: the ordinary one in a glass helmet, because your tongue ends where there is no air by now: a ring with a cut edge and one slanting plane, the face stays readable. Star fly: when you have eaten the Moon every second fly is a small star with wings, a crumpled five-pointed snip of paper with our eyes; rocks from side to side.

The helper: the bot fly did not agree with being swallowed, so it has come out again to help, and has picked up your eyelids. 55 px on a phone, 120 wide; lids half down, screen dark when it runs out, an arm of three steel tubes, one inside the other (a strip and a round steel hand), then it falls into the water.

**Proof.** All nine at 34, 66 and 170 px, on three lights and as shapes; the helper with its arm out at two lengths, running down, and falling.

<details><summary>What the two judges said about the converted pictures</summary>

- fly.space: first judge: Anew: a blue sheet over everything, eyes and helmet drown. second: CUT: all of it is see-through blue, the face is gone
- fly.star: first judge: Anew: wire wings, muddy eyes. second: CUT: wings that are outlines, a star with sunglasses
- fly.bot: first judge: Mend, tested: pink aerial, 5 to #c93d26. second: MEND, tested: 5 in red, not pink; our wings. Then it passes
- fly.robber: first judge: Anew: white goggles, he is no fly of ours; the money bag is a cave. second: CUT: eyes with whites, the dollar is a black door in a loaf
- fly.soldier: first judge: Anew: the dome of the helmet is gone, a plank with a star stayed. second: CUT: the helmet is a plank with a star on it, old body
- fly.dance: first judge: Anew: patchwork, no mirrors; ruled tiles across the eyes. second: CUT: pale confetti on a ball; no mirror, no thread
- fly.stone: first judge: Mend, tested: a green spot nobody can name, drop 7; moss belongs on the edge. second: MEND, tested: drop 6 (the crack is a crooked nose); our wings. Then it passes
- fly.time: first judge: Mend: the hands 12 and 13 are a nose and a moustache; the bells are ears. second: CUT the dial: the hands are a nose and a smirk, the bells a mouse's ears
- fly.lord: first judge: Take ours: old mirrored fly; ours in plum under our crown. second: OURS in aubergine with the kit's crown; old body, wider than its frame

</details>

**The 15 things.** fly.bot, fly.robber, fly.soldier, fly.dance, fly.stone, fly.time, fly.lord, fly.space, fly.star, pill.dance, pill.bot, bot.helper, bot.arm, bot.hand, bot.wreck

### 3.35 beasts: The animals who come down to drink

Needs: nothing. Hands in things/beasts.js, bake/beasts.json, out/beasts-*, proof/beasts-*.

If nobody touches anything for a while, somebody comes. They are far larger than anybody in the pond, cut off by the edges, silent. All are puppets; water line at y = 0, nothing below it.

FOX: head and neck only, at the right edge, 170 x 190 px on a phone, 440 x 490 wide. She drinks (tongue, two pictures), her eye follows you (pupil free), she blinks, turns one ear, looks at you the way you look at flies, and leaves. Rust, cream throat, black ear tips. Red enough to be a fox and dull enough for the evening.

HERON: 174 x 261 / 446 x 668. 'Everybody has agreed to be a rock.' Two stilts, a grey body cut off by the edge, a neck that goes from an S to straight down (bent by the engine in six slices: give the neck as a strip), beak down, eye that looks along it. Three toes in front, one behind.

DUCK with four young, 85 x 50 / 217 x 127 (kit: duck, not yet seen by the owner); young ones 55 x 41 / 141 x 106, straw, dark cap, one more puzzled than the others: the last one stops, turns its head round to look at you, and hurries after them. They swim from right to left, so they look LEFT.

HEDGEHOG: something is swimming, and it is mostly pins, 101 x 44 / 260 x 113. Two poses: swimming with only nose, eyes and pins out; chin and two paws on the edge of your pad, having a rest. Pins: one sheet with a torn edge and four rows of cuts, not sixty needles.

In the Guide each at 64 px, and until you have seen them only their prints: two large webbed feet and two small ones; six tiny hands going uphill; two paws with four toes; two enormous thin feet, three toes and one. Prints are flat cut-outs in mud colour, no edge.

Wakes and rings come from parcel fx.

**Proof.** Each at phone and wide size at its place in the evening pond; fox drinking in four pictures; heron's neck in five positions; all prints at 64 px side by side.

**The 11 things.** caller.fox, caller.heron, caller.duck, caller.duckling, caller.hedgehog, print.web, print.hands, print.paw, print.toes, guide.callers, guide.prints

### 3.36 legs: Nine people, from the knees down

Needs: nothing. Hands in things/legs.js, bake/legs.json, out/legs-*, proof/legs-*.

Somebody stands on the far bank and one sees only legs: the picture ends above them. 123 x 311 px on a phone, 190 to 314 x 508 wide, cut off by the top. They come from the left, one foot at a time, stand, and go.

A puppet of a few pieces: left leg, right leg (two different cuts, never mirrored), left shoe, right shoe, and what hangs over them (gown, shorts, hem), which sways a little. Drawn in units of 560 for the whole height: feet 34 to each side of the middle, a leg 17 wide, a step lifts the shoe by 13 and tilts it by 4 degrees. Foot line at y = 0; flat shadow (102 x 12 / 262 x 30) as a picture of its own.

Who: slippers, striped pyjamas, wine-red dressing gown with a cord, tartan slippers: he left the porch light on, and he is looking at the Moon. One boot: a child with bare legs, blue shorts, ONE green wellington marked R and one striped sock with a toe through it (the other boot may be on your head, it is marked L: letters from the font). Golfer: checked plus fours, diamond socks, two-tone brogues, here about a ball. Road worker: orange trousers with two silver bands, tan boots; he counts his cones twice. Cowboy: jeans, stitched boots with a spur, here about a hat. Princess: mauve gown down to the ground, scalloped hem, the tips of satin shoes: here about a crown; mauve, not pink. Explorer: khaki shorts, bare legs, green boots. Climber: dark green trousers, boots with red laces; he has come up here to be alone. Felt boots, slate trousers, here about the fish; there are no fish, and he knows.

Checks, diamonds and tartan are cut and laid on in at most three colours and few, large, crooked pieces: a ruled pattern is a computer's.

Seven kinds of shoes are shared: slipper, wellington, sock, brogue, laced boot in three colours, cowboy boot, satin shoe. Prints of all of them, 64 px, flat, in mud colour, with soles one can tell apart (five holes, ribs, a point, a toe).

**Proof.** All nine on the approved bank, wide, and two on a phone; one walking in four pictures; the nine at 64 px as they stand in the Guide; the prints.

**The 23 things.** caller.legshadow, caller.slippers, caller.oneboot, caller.golfer, caller.cones, caller.cowboy, caller.satin, caller.explorer, caller.climber, caller.felt, shoe.slipper, shoe.boot, shoe.sock, shoe.brogue, shoe.work, shoe.cowboy, shoe.satin, print.slipper, print.bootsock, print.brogue, print.work, print.cowboy, print.satin

### 3.37 hats-alive: Hats that are somebody

Needs: cast, hats. Hands in things/hats-alive.js, bake/hats-alive.json, out/hats-alive-*, proof/hats-alive-*.

Four hats that move, and they are on your head all the time, so each is one still picture for most of the time and wakes up for a moment. Units and places as in 'hats': (0, 0) middle of the underside; heights for the next hat: toucan 51, snail 47, cloud 50, toad 44, propeller 47 (HAT_TALL).

TOUCAN: 'It is not a hat. It has been told.' 86 x 58 units, 72 px on a phone, 156 wide. Black, straw bib, a beak as long as he is, a bead with a hanging lid (no white, no bar: his eye is right above yours). Blinks every six seconds; tapped, he flies once round your head: from both sides, wings on joints, two beats.

SNAIL: 'He is in no hurry. You are his bus.' 84 x 56. Shell in four planes and one cut spiral, body, two stalks on joints, small dark eyes with lids (never white balls: the owner named those). When touched he goes in, and the eyes come out again one after the other over four seconds: stalk in three lengths.

A VERY SMALL CLOUD that followed you down: 69 x 41, floats above the head by 8 units, two torn layers in slate and cream, three drops below it at different heights (single pieces, the engine lets them fall), squeezed flat for a proper shower.

A SMALLER TOAD, who is wearing a party hat too, 'but you would need to get closer': common0 at 46 units with the party hat at 0.42 of its size, sitting in the dip of its own forehead and not a hand above it; blinks; says 'higher' when touched. Below 100 px he is a far cut.

PROPELLER BEANIE: always on top, 65 x 40 units. Cap of four gores, dull red, straw, moss, teal, red band, gold button allowed. Two blades on a pin, foreshortened: cut them in six turns, the far one behind the pin; above 6 turns a second they are one pale ring of tracing paper. The more flies you get, the faster. 'You are quite sure that it does not fly.' It must look right at a standstill, because most of a phone's life it stands still.

**Proof.** Each on your head at 84 and 215 px per 100 units, asleep and awake; toucan in the air in six pictures; snail coming out in five; propeller in six turns and as a ring.

<details><summary>What the two judges said about the converted pictures</summary>

- hat.raincloud: first judge: Mend, tested: gloss like a window, drop 5. second: MEND, tested: drop 5 (a gleam). Then it passes
- hat.snail: first judge: Mend: two white goggles look at you; 7 to 10 become small dark eyes with a lid. second: MEND, tested: 7 and 9 in cream, 8 and 10 black. White ball eyes are what the owner named
- hat.toad: first judge: Mend: his party hat hovers a head too high, 1 to 11 must come down. second: MEND: his hat hovers a hand above him; set it on the new head
- hat.propeller.cap: first judge: Mend, tested: black outline round the cap, drop 9. second: MEND, tested: drop 5, 6, 7 and 9 (black outline and seams). Then it passes
- hat.toucan: first judge: passes. second: MEND: an eye with a white and a bar through it, right above his own eyes. Drop 12 to 16, PARTS.bead with a hanging lid

</details>

**The 10 things.** hat.toucan, hat.toucan.wings, hat.snail, hat.snail.eyes, hat.raincloud, hat.raincloud.drops, hat.toad, hat.propeller.cap, hat.propeller.blades, hat.propeller.blur

### 3.38 lives: Between two lives: spawn, egg and hatching

Needs: cast, light, water. Hands in things/lives.js, bake/lives.json, out/lives-*, proof/lives-*.

The tenderest minute of the game, once per life, and the most looked at. Everything clear is tracing paper: a ring with a cut edge, a flat pale tint inside, no spot of light.

SPAWN. You lay it on the water: two long clear ribbons with black beads in two rows, 4 to 11 / 8 to 23 px thick, wound in among the pads. The engine lays pieces along a path: give a piece 60 long that joins itself, a start and an end. They stay, faint, round the egg of every later life. Then the light goes, by a plain dark sheet, and only eyes are left (parcel 'seats').

THE EGG, on your pad, 68 px on a phone, 210 wide, 311 on full HD: an uneven sphere of three sheets, pops up, breathes, wobbles when tapped, goes flat at the end. In it somebody who keeps turning over: the game's tadpole curled up, 44 / 135 px, in the colours of what you WILL be: one shape with three papers (body, belly, eye), tinted by the engine for 14 bodies: black-eyed, red-eyed, gold-eyed. Four pictures of the turn. Cracks: two tapering cuts more with every tap, three stages. In the very first egg fifty more float all round, 8 to 13 / 24 to 41 px, 'a few of the few thousand': three shapes.

HATCHING. The skin goes outwards as a torn ring in three pictures; a tadpole swims once round the pad, seen from above, body 31 to 46 / 66 to 99 px, tail up to twice that as a strip that waves, two legs, then four; a flat shadow under it; then the leap (your own picture, legs hanging) with the last of a tail still on, 21 / 46 px, that shrinks away; your hats leave when you do and come down a little after you.

Light: the egg's own, in flat rings from parcel 'light', and the morning that comes nearer with every tap: warm sheets behind the trees, four steps.

The green sheet over the shop that drains away is css: one waved upper edge.

**Proof.** Laying in four pictures; the egg in four stages at three sizes; the hatching in twelve pictures for you, tree frog and Surinam toad.

**The 12 things.** bye.strings, bye.dark, egg.jelly, egg.sleeper, egg.shine, egg.cracks, egg.brood, hatch.skin, hatch.swimmer, hatch.swimmer.shadow, hatch.tail, bank.drain

### 3.39 page-court-pool: The king's card, the Gene Pool and the egg page

Needs: page-frame, letters, water. Hands in things/page-court-pool.js, bake/page-court-pool.json, out/page-court-pool-*, proof/page-court-pool-*.

Rules of 'page-frame' hold. Your file: page/page-court-pool.css and pictures.

THE FROGS WANT A KING: a card at the top of the shop, 362 x 235 / 412 x 270 px, three rows with portrait (56 x 52, 44 x 41), title, what they bring, and Choose. Royal, so gold is allowed: a frame of straw paper with a gold cut edge 3 px wide, not a glow. Choose, 84 x 44, is the only gold button in the game: its colour stays #ffe27a, the checker looks for it. The two who are not chosen go pale, a row lights up when you touch that toad in the pond. After a minute the card folds down to its heading, 46 px, along a visible crease; a small cut corner shows that it opens. For the rest of the life one line, 30 px, for whoever reigns, a second one for a couple.

THE GENE POOL is water, not a diagram: a dark green sheet with two lighter ones, waved, no gradient. Thirty-six eggs, 49 / 56 / 72 px: rings of tracing paper with an uneven edge, four shapes, picture inside (30, 35, 44), hung on strands of jelly, 11 to 21 px, drawn on one canvas behind them: pale, one lighter edge, clearer once you own one end. States: can be paid (pink ring, cut), bought (full, pale green), picked (larger, cream ring), murky (only a darker curl in it). A dark badge with the level. No point of light on them. The gene you have picked stands on a leaf at the lower edge, 362 x 90 / 412 x 100.

THE EGG PAGE: who will you be, and where. Eight small ponds, 150 x 92 px, each an uneven window with a thick cut edge, the chosen one with a pink ring; the pictures come from the pond parcels (each delivers its own), you only frame them. Three stars each, today only words in pills: small uneven five-pointed cut-outs, gold when earned, a hole when not. At the foot a waved dark sheet out of which the button Hatch looks.

One sleeping tadpole and a tone for each body come from parcel 'lives'.

**Proof.** King's card open, chosen and folded; the pool at life 2 and with everything bought; the egg page with three ponds open and with eight; phone and wide, light and dark.

**The 19 things.** court.card, court.card.folded, court.row, court.arrow, court.who, court.choose, court.reign, court.here, pool.jelly, pool.egg, pool.egg.can, pool.egg.got, pool.egg.on, pool.egg.mist, pool.egg.level, gene.card, eggpage.pond, eggpage.star, eggpage.foot

### 3.40 kin-wood-cane: Wood frog and cane toad

Needs: cast. Hands in things/kin-wood-cane.js, bake/kin-wood-cane.json, out/kin-wood-cane-*, proof/kin-wood-cane-*.

Both are new. Notes with photographs: artkit/animals/wood.md and cane.md. Cut a front one who acts and one who rests, then the head.

WOOD FROG. Three on the far bank, always in a block of ice (parcel 'glass' cuts the ice: his outline has to stay inside x -78 to 80, up to -110 at the middle, foot at 5, in hundredths of his size on the screen). 100 units are 24 to 29 px on a phone, 75 wide, at 0.72; big, without ice, 81 and 209. At 40 px it needs only four things: two black bars from the eyes through the nostrils to the lip with a pale tie between them (a bandit's mask), the cream lip stripe under it, and high knees. Pointed wedge of a head with two balls on its corners, small egg of a body hanging free, two folded rulers for legs. Leaf brown. He says it is fine. Joke: chin up he is a bandit waiting for a train, chin down the bars are raised eyebrows; that is the resting pose. Sac: over EACH shoulder a grey-pink balloon, one step (it looks as if he had put on headphones).

CANE TOAD. Five, middle and near, large: 43 to 57 px on a phone, 146 wide; big 90 and 231. You only bought the one. A box of a head with two hard lids standing up at its corners and rust ridges running down in a V to the nostrils: a scowling visor over a CALM level mouth; the frown is never in the mouth. Shoulder pads behind the face: the glands. A bell of a body, sandy, warts on the back. Nearly black eyes with one thin gold line. No sac: he croaks with the mouth at .55. Open mouth: the lower jaw drops to a blunt point like the spout of a jug, both eyes shut and sunk. Two resting ones, since five sit together: one looking left past everybody, one flat like a cushion that has been patted.

Three mouth levels small, six large. Do not take the old ones from the converter: they are mirrored dolls with a white bib.

**Proof.** castcheck for both; wood frog at 40 px in black: is the mask still a mask in colour, and does his outline fit the ice; five cane toads side by side.

**The 12 things.** wood.pond, wood.big, wood.face, wood.mask, arrive.wood, cane.pond, cane.big, cane.face, cane.glands, cane.scowl, cane.warts, arrive.cane

### 3.41 genes-a: Pictures of the genes, first half

Needs: cast, flies, tongue, kin-common-bullfrog, kin-wood-cane, kin-glass-flying. Hands in things/genes-a.js, bake/genes-a.json, out/genes-a-*, proof/genes-a-*.

Each lies in an egg of dark water: 30 px on a phone, 35 wide, 44 on large screens, at 0.8 until it is bought. So: fewer pieces than anywhere (five), light things on dark, round enough for an egg. Judges rejected nearly all of the converted ones; bones and jewel are finished in 'converted'. Tested mends stand in PLAN.md beside each id.

You remember this: the game's tadpole with your two bored lids. A long memory for lunch: our fly on a plate (not a puddle). Instinct, company: common toad's head over a red suitcase with brown straps: 'You did not invite them.' Somebody else: half you, half peeper, cut down the middle, edge on edge, NO bar between. Hand-me-down pad: one patch with four stitches, one real hole. Cold stone: a grey boulder, asleep under it a toad, not bothered: 'The witches were counting.' Kaeru: a red purse with a clasp, a glass frog's head looking out: frog and to return are one word in Japanese. Big family: a cane toad and ONE child looking out from behind: 'She says she is fine.' Family discount: a price tag with your face, one lid folded down: a wink (the only one in the game: 'They all say they know somebody'). Born with the wrist: tongue swung like a lasso, one loop, fly at the end. Slightly forked: your face, tongue from the LOWER lip with two tips, looking elsewhere: 'We do not discuss it.' Rhythm: a quaver whose head is a sleepy toad's. Good manners: fork, pad, knife, straight tines. Elastic: a wooden catapult strung with a tongue, taut, or it is underwear. Longing: you asleep, tongue up and patting our Moon. Self-improvement: two eyes over a red book, spine #7d2015, not black. More eggs: seven eggs, none like another, some empty, dots off centre, or it is a blossom of eyes.

**Proof.** All at 35 px in an egg of dark water and at 200 px; as black shapes; beside 'converted' bones and jewel.

<details><summary>What the two judges said about the converted pictures</summary>

- gene.memory: first judge: Anew: old goggles, blushes, and a banana for a tail. second: CUT: old template with blushing cheeks, the tail a banana
- gene.lunch: first judge: Take ours: the old fly poses on a blue puddle; our fly lying on a plate. second: OURS: the old fly in a bird bath. Our fly, and the plate without its blue (part 1)
- gene.toadbuy: first judge: Mend, tested: gold straps, 3 and 4 to #7a4a38; also larger, and no toes under the suitcase. second: passes
- gene.bodies: first judge: Anew: a black post stands between two halves of different size. second: CUT: a black bar between two halves; at 34 px you see the bar
- gene.lily: first judge: Anew: a slice of lime, patch and stitches a white burst; our pad, one patch, four stitches. second: OURS: the kit's pad with one patch; here the stitches are a noughts and crosses grid
- gene.coldstone: first judge: Anew: a mint iceberg, and he lies in a black box with square corners. second: MEND, tested: 2 and 3 in grey, drop 0. As it is, a mint glove with a black hole
- gene.kaeru: first judge: Anew: black halo round an old frog who smiles. second: CUT: a black ring round an old frog, and it smiles
- gene.born: first judge: Anew: four heads round a black hole. second: CUT: a totem pole of four heads, the big one old
- gene.rock: first judge: Anew: a green disc over one eye is no wink; face too small on a pale tag. second: CUT: his wink is a green disc stuck over the eye, the string a cream worm
- gene.wrist: first judge: Anew: a pink bow and a tangle of old legs; our tongue, our fly held at its end. second: CUT: a sausage bent into a 9, with an old fly
- gene.fork: first judge: Anew: the tongue is stuck on his upper lip and ends as a fish tail. second: CUT: the tongue hangs from his upper lip and ends in a fish's tail
- gene.rhythm: first judge: Anew: old goggles, face and note one green. second: CUT: ball eyes glued on, wide awake, old template
- gene.table: first judge: Anew: the same road sign as ups.streak1, with a slice of lime. second: MEND: with straight cuts and steel (both tested) the cutlery is right; the pad is a slice of lime, take ours
- gene.stretchbuy: first judge: Anew: a pink stick stands in his mouth, the Moon is a fried egg. second: CUT: he should be asleep; the tongue hides his nose and misses the Moon, which is not ours
- gene.upbuy: first judge: Mend, tested: the black spine is a cat's eye in the red; 3 to #7d2015. second: MEND, tested: part 3 in dark red. The black spindle in the spine is a cat's pupil. Then it passes
- gene.eggs: first judge: Anew: seven eyes look at you. second: CUT: one egg seven times: a blossom of eyes, or skin with holes
- gene.elastic: first judge: passes. second: CUT: pink underwear on a branch; the ends are round lumps

</details>

**The 18 things.** gene.memory, gene.lunch, gene.toadbuy, gene.bodies, gene.lily, gene.coldstone, gene.kaeru, gene.born, gene.rock, gene.wrist, gene.fork, gene.rhythm, gene.table, gene.elastic, gene.stretchbuy, gene.upbuy, gene.eggs, pool.gene

### 3.42 marks-far: Landmarks from space to the edge of everything

Needs: cast, moon. Hands in things/marks-far.js, bake/marks-far.json, out/marks-far-*, proof/marks-far-*.

Sizes, frames and rules as in 'marks-near' (31, 17 to 52, 59, 69 to 92 px, and 103 to 289 in the glass; 40 units, y = 19). Out here everything floats: bare, and it is seen on black.

Rocket ('NASA says this is space'), with the frog that the launch has thrown into the air, ours, upside down, drifting off: 'Its condition is uncertain.' A sewn-on badge with the rim of the Earth ('It looks about the same'): stitches cut, two uneven snips for stars. Space station: blue panels without bars, or they are waffles; in a round window an astronaut lying on his side with a clipboard has logged this as weather. The Moon with a tape measure across her: OUR Moon, straight marks; in the glass her two eyes open and look at the tape. A ball made of mirrors, crooked tiles, no sparkle; it shows you three times. Television satellite: two dishes, one gets knocked round: 'Half a continent has lost the football.' Once round the world: a globe, and you on top from the side, your tongue all the way round to the back of your own head. Halfway: a signpost in the middle of nothing: 'You may keep it.' Its upper arm swings round, and then both point the same way. The stone is grey, or it is a third sign.

Past the Moon, never on the bank, and as seven snips in the sky, one colour each (16 / 34 px): the Sun, sister of our Moon: awnings, flat mouth, uneven rays, not blushing; opens one eye. One will do. Pluto: clay, a torn heart with unequal lobes; 'It says it is a planet.' A light-year: a torch, and its beam marked like a ruler. The next star: a red dwarf in a bad temper: a lump with a lid, no starfish. The galaxy is in 'converted'. Andromeda: pale plum with dark arms, so that the three do not look alike. The edge of everything: an uneven dark disc with a torn rim of snips, a bit missing, and a fly on it: 'There is a fly on it.'

The nineteen as they go past in the ending (78 / 207 px): the small cuts.

**Proof.** Each at 31, 52, 92 and 289 px on black and on evening; frames; the seven snips in the night sky; the row of all of them, no two confused at 31 px.

<details><summary>What the two judges said about the converted pictures</summary>

- mark.space80: first judge: Anew: old frog; the rocket may stay. second: CUT: the small old frog; the rocket can stay
- mark.space: first judge: Mend: two dashes on the Earth (drop 5 and 6, tested), and the four-pointed sparkle of every AI button; a small crooked star. second: MEND: the four-pointed sparkle (7) is on every AI button; two uneven snips instead
- mark.station: first judge: Anew: four gold waffles on a dog's bone. second: MEND, tested: panels in blue without their bars. As it is, four waffles
- mark.moonwide: first judge: Take ours: not our Moon, melon seeds on the tape. second: MEND: with straight cuts and our Moon's paint (both tested) it is right; now the marks are melon seeds
- mark.earth: first judge: Anew: a ruled grid with a sparkle; fewer, crooked tiles. second: MEND, tested: drop 43 (the sparkle). Then it passes
- mark.geo: first judge: Anew: a sweet or a robot insect, black stars for panels. second: CUT: two eggs with red pins, sparkles for solar cells
- mark.round: first judge: Anew: old one-eyed frog in a pink ring. second: CUT: old frog with one glued eye in a pink swimming ring
- mark.half: first judge: Mend, tested: the green stone is a third signpost, 1 to #7c8794. second: MEND, tested: 1 in grey. The mint stone is a third signpost
- mark.sun: first judge: Anew: blushing, sleeping, cute; our awning lids and a flat mouth. second: CUT: the emoji sun, blushing. Make her the sister of our Moon: awnings, flat mouth, uneven rays
- mark.ly: first judge: Anew: a hand saw, melon seeds along the edge. second: MEND: with straight cuts (tested) it is right; now a slice of melon with seeds
- mark.proxima: first judge: Anew: an emoji starfish. second: CUT: a starfish emoji with an O for a mouth
- mark.andromeda: first judge: Mend, tested: navy on the teal card, half its edge is gone; 0 to #8a7a98, warmer middle. second: MEND: beside galaxy and edge the third blue disc in a row, and it sinks into the evening card (45% of its edge stands out). Pale disc, dark arms
- mark.edge: first judge: Anew: the flag of Europe or a casino chip, its edge is lost on teal. second: MEND: drop 19 to 21 (sparkles, tested), and the ring of 18 equal dots is a casino chip: uneven snips
- mark.pluto: first judge: passes. second: MEND: a sticker heart on a ball of skin. Tear the heart, lobes unequal; body in clay

</details>

**The 19 things.** mark.space80, mark.space80.frog, mark.space, mark.station, mark.station.astronaut, mark.moonwide, mark.earth, mark.geo, mark.round, mark.round.you, mark.half, mark.sun, mark.pluto, mark.ly, mark.proxima, mark.andromeda, mark.edge, sky.far, ride.sights

### 3.43 kin-spadefoot-purple: Spadefoot and purple frog, the two in the mud

Needs: cast. Hands in things/kin-spadefoot-purple.js, bake/kin-spadefoot-purple.json, out/kin-spadefoot-purple-*, proof/kin-spadefoot-purple-*.

Both are new; notes in artkit/animals/spadefoot.md and purple.md. Both live in a heap of mud at the front, and the heap is yours too: a flat lump 1.64 x 0.4 of their size, two browns, cut edge, with a front lip laid OVER the animal (two parts: back, lip). They rise out of it: the picture is cut off along the mud, so no shadow and no cut edge may show along that line. A dome that swells and sinks in half a second, clods that fly, and two small letters z cut from paper.

SPADEFOOT. Three: 100 units are 51 to 59 px on a phone, 151 wide, at 0.72; big, all of him on a pad, 83 and 213. Asleep only what lies above y -56 is seen: two shut lids and a snore. 'The mud is snoring.' Thunder wakes him: up he comes, in a sou'wester if it was only your croak. Large gold eyes with an upright pupil at the corners of a round neckless lump; heavy lids: a pensioner who has been woken too early. One eye opens to see what year it is. Olive hill, white loose throat, white arms, a black spade on the hind foot. Sac: one white balloon.

PURPLE FROG. One: 57 to 64 and 165; big 87 and 223. It would rather nobody looked. A bag of dusk with a tiny offended face set INTO it: the back is higher than the eyes, two humps with a dent. A pale pearl of a nose, two tiny gold eyes far apart, a wide mouth whose corners hang like an awning, bowed forearms with pale tips. No warts, matt, no shine. In four steps out of the mud: pearl, grey plate, eyes, shoulders; it sniffs twice (pearl up and down), meets your eye and goes back. No sac: mouth at .55. Tiny eyes: to blink pull the gold in until only the rim is left. Its tongue, only as the big one, is a short peg out of a small round mouth under the pearl.

A purple body lying down was read as 'a stone, a piece of liver': sit it up on its hands.

**Proof.** castcheck for both; spadefoot rising in six pictures and opening one eye; purple in its four steps; both as shapes in black without the mud.

**The 18 things.** spadefoot.pond, spadefoot.big, spadefoot.face, spadefoot.marbling, arrive.spadefoot, mood.peek, purple.pond, purple.big, purple.face, purple.snout, purple.eyerings, purple.folds, purple.spades, arrive.purple, mud.heap, mud.dome, mud.zzz, bits.mud

### 3.44 pond-drain: The storm drain

Needs: light, garden, water. Hands in things/pond-drain.js, bake/pond-drain.json, out/pond-drain-*, proof/pond-drain-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

You sit in a brick tunnel and look out at a town, always at night, so one hour is enough. The idea of the place: the round mouth and its reflection close to a full circle. This is the only pond that keeps a mirror image: paint the arch once more upside down, broken into slivers. The mouth follows the Moon, so tunnel and town are two pictures; six courses of dark bricks (crooked, no ruled pattern), lit on the left, a course of pale stone round the mouth.

The converted town was the best of the eight banks (KIT.old, far.drain): keep it, drop the pink strips, cut six street lamps with one flat ring of light each and slivers under them. A few lit windows, gold allowed.

A ladder up the left wall: 'The way out, for anybody with hands.' A shopping trolley, nose down, half under water: one cut, ends at the water line. It keeps still when the water moves. A yellow rubber duck, 26 / 56 px, that swims from side to side all night and has seen nothing: two cuts, left and right, and one from the front for the turn. Front left a sunk bicycle: the wheel is a part of its own, 137 / 295 px, and turns; spokes as thread, one amber reflector. Front right a traffic cone on holiday, leaning. Dark blades in both corners.

Pads: yours is a pizza in its open box, seven slices of sausage; twelve manhole covers (one says nothing, one has a bird's mess on it), twenty-two broken slabs of concrete with two rusty rods.

A drop falls every 3.4 seconds, each time somewhere else.

**Proof.** Phone and wide, with the Moon at 0.64 and 0.79; the circle seen whole; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Nearest of the eight: towers good; the street lamps went out, plum leftovers behind. second: MEND: the town is the best of the eight and can stay; drop the pink strips, cut the lamps

</details>

**The 28 things.** pond.drain.light, pond.drain.town.back, pond.drain.town.front, pond.drain.trees, pond.drain.quay, pond.drain.lamps, pond.drain.lamps.glow, pond.drain.water, pond.drain.lamps.water, pond.drain.barrel, pond.drain.barrel.stone, pond.drain.ladder, pond.drain.barrel.water, pond.drain.trolley, pond.drain.trolley.water, pond.drain.trolley.rings, pond.drain.drip, pond.drain.drip.ring, pond.drain.duck, pond.drain.duck.water, pond.drain.bicycle, pond.drain.bicycle.wheel, pond.drain.bicycle.reflector, pond.drain.cone, pond.drain.grass, pond.drain.pad.pizza, pond.drain.pad.lid, pond.drain.pad.rubble

### 3.45 pond-golf: The seventh hole

Needs: light, garden, water. Hands in things/pond-golf.js, bake/pond-golf.json, out/pond-golf-*, proof/pond-golf-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

Everything here has been told how to look, and that is the joke, so this is the ONE place in the game where things are the same: seven round trees, all alike, the same distance apart; reeds all one height; pads mown in stripes that all point one way. Cut by hand all the same: alike in shape, not dot for dot.

Hills in two mown greens whose stripes run to one point. A clubhouse, white, with columns, red roof, small round clock: 'There is a waiting list.' Lit windows at dusk and night. Two bunkers in pale sand, not black holes. The green with a dark edge and a hole; a buggy with a bag; straight planks along the water, 'because a pond ought to have straight sides'.

The flag, red with a cream 7 (from the font), 37 x 28 / 81 x 61 px on a pole of 81 / 175: cloth in four pictures; it whips round when touched. The pole stands at the hole. Every 23 seconds somebody's ball flies in from the side: a ball of 9 / 18 px and a tapering sliver behind it; nine balls lie in the shallows, one hops out of the hole when you tap it and rolls along the green into the pond, so hand in the outline of the green as numbers. Balls: round, eight dimples at most.

Front: eight bulrushes, five left and three right, all the same, twelve blades a side mown to one line, and a seven iron, bent, stuck in the mud. It rings.

Pads: lily pads with two mown greens, a ball on yours and on ten others.

The colour is the freshest in the game, but matt: no lawn green out of a tin.

**Proof.** Phone and wide at noon and dusk; flag in four pictures; ball in flight and out of the hole; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Cream lollipops for trees, the bunkers are oil. second: MEND: the bunkers are black holes and the clubhouse is burnt; pale sand, white house

</details>

**The 23 things.** pond.golf.light, pond.golf.hills, pond.golf.lollipops, pond.golf.hill, pond.golf.clubhouse, pond.golf.bunker.far, pond.golf.mound, pond.golf.bunker.near, pond.golf.green, pond.golf.buggy, pond.golf.timber, pond.golf.water, pond.golf.balls.sunk, pond.golf.flag, pond.golf.flag.cloth, pond.golf.ball.flying, pond.golf.ball.splash, pond.golf.cattails, pond.golf.blades, pond.golf.iron, pond.golf.pad, pond.golf.pad.ball, golf.ball

### 3.46 kin-glass-flying: Glass frog and flying frog

Needs: cast. Hands in things/kin-glass-flying.js, bake/kin-glass-flying.json, out/kin-glass-flying-*, proof/kin-glass-flying-*.

Both are new; notes in artkit/animals/glass.md and flying.md.

GLASS FROG. Three in the middle distance: 100 units are 27 to 32 px on a phone, 82 wide, at 0.72; big 78 and 200. A wide pale green bun of a head, two gold eyes set in the FRONT of the face, looking straight at you: the one that stares back. What you can see through it: cut a window in the belly (cutout) and lay behind it a white pouch, one dark red vein, and the shadow of a fly. 'You can see what it had for lunch. It was a fly.' No see-through paint over other paint, no pink muddle: a window with things behind it. Arms and legs two tones lighter than the back with a thin bright edge: that alone says glass. While you leave things alone it fades: give a second picture, the frog in tracing paper (outline, eyes and lunch, the rest at a third), and the engine lays one over the other as whole pictures. On arrival there is a splash and nobody, then the lunch (the fly alone, at 0.42 of its size, 22 units up), then the rest. Yellow round spots in a green net. Sac: one clear bubble. Resting pose: flat on the pad like a drop.

FLYING FROG. Never sits in the pond as a small one: it glides across the sky, both ways. 100 units are 29 to 39 px on a phone, 100 wide; as the first one arriving 59 and 150; big 85 and 218. So two animals: GLIDING, a small body, four zigzag limbs and four kites, yellow with black wedges, on orange feet, eyes perfectly calm; cut it once for each direction, because the lamp stays on the right; mouth shut and open; bare, it turns somersaults. 'Technically falling. Beautifully falling.' And SITTING, for the big one, the king and the shop: a green dumb-bell with a pale eye at each end, falling slits, dead straight white lip, arms crossed over a white bib, the feet folded like umbrellas. It has just flown and does not wish to discuss it. The first one lands on your head with a slap: a flat picture, all four hands and feet down, eyes shut, in the middle of your hats, then it looks both ways.

Mouths: glass three levels small, six large, falling like a drawer; flying the same for the sitting one. The old gliding frog's feet reached below its box: yours may be 210 wide and 150 high, say so in the bake list.

**Proof.** castcheck for both; the glass frog on dark and on pale water, whole, faded and half faded; the glider in both directions and upside down; the slap on your head, five pictures.

**The 15 things.** glass.pond, glass.big, glass.face, glass.insides, glass.freckles, arrive.glass, arrive.glass.lunch, fly.lunch, flying.glider, flying.big, flying.face, flying.slap, flying.umbrellas, arrive.flying, glider

### 3.47 pairs: Two odd flies that belong together: sixteen small plays

Needs: odd-a, odd-b. Hands in things/pairs.js, bake/pairs.json, out/pairs-*, proof/pairs-*.

When two odd flies in the sky belong together they are pulled at each other on a thread, meet, squashed, and play a scene of about a second on a card in the pond. Each fly is 66 px on a phone and 170 on a wide page; in the Guide the whole play is 96 x 84. The flies are done; the engine moves them. Yours are the stage, the props and the still in which each play is best looked at.

Stage: today a cobweb on a soft dark glow. New: a sheet of evening paper with a cut edge, slightly crooked, 196 x 150 px and 503 x 386, a web of thread laid on it; it unfolds in 0.3 s. Name in cut gold letters, up to 24 letters long; what it was good for underneath.

Props, each one picture, bare if it turns: five flames for the roof (two pictures each); a slice of toast and a puddle of butter ('Butter side down.'); the dragon's breath, five puffs of paper from straw to rust; a top hat for the horse (hats.top); a lance and a flag with a red cross that bends in four pieces; the arrow time flies along and the banana the fruit fly flies like, both growing along their length; a second, smaller house; two standing stones, a strip of grass, a line for the crane; gold for the stone (the stonefly cut once more in gold paper, revealed from left to right) and six small snips of glint; two pairs of eyelids that fit house and lord exactly; three letters z; two dancing legs in hard shoes, two pictures each ('He did not move his arms.'); a disco of nine pale snips; two puffs of dust.

Plays: onfire, toast, dragon, heist, fingers, dressage, robot, cavalry, george, contains, arrow, extension, henge, philosopher, lords, lordofdance. For each: one still at 96 x 84 that tells the joke without its title. Three things at the most in each.

Unknown pairs in the Guide are two shapes side by side.

**Proof.** Sixteen stills at 96 x 84 and at 503 x 386, shown to somebody without the titles; two plays in six pictures each.

**The 45 things.** pair.meeting, pair.web, pair.shade, pair.name, pair.paid, pair.guide, pair.guide.unknown, pair.onfire, pair.toast, pair.dragon, pair.heist, pair.fingers, pair.dressage, pair.robot, pair.cavalry, pair.george, pair.contains, pair.arrow, pair.extension, pair.henge, pair.philosopher, pair.lords, pair.lordofdance, pair.flame, pair.slice, pair.puddle, pair.breath, pair.coins, pair.specks, pair.string, pair.tophat, pair.dust, pair.lance, pair.flag, pair.shaft, pair.banana, pair.craneline, pair.uprights, pair.grass, pair.gilt, pair.glints, pair.lids, pair.zeds, pair.legs, guide.pairs

### 3.48 genes-b: Pictures of the genes, second half

Needs: cast, converted, hats, kings, moon, kin-peeper-dart, kin-axolotl-golden. Hands in things/genes-b.js, bake/genes-b.json, out/genes-b-*, proof/genes-b-*.

Rules as in 'genes-a': 30, 35, 44 px in an egg of dark water, five pieces, light on dark.

Springy: a peeper's head on a steel spring; the back of the spring must be seen (#a9cdd8): 'Boing is not a word you use lightly.' A hat: you, looking up at the leaf that lies ON your head, stalk in moss. Itchy feet: a frog's foot from below, one toe rust red, three short marks: a foot, not a coral. A hat on a hat; on a hat; 'This is getting silly': towers from the finished hats (cowboy, party; with our crown; with the top hat, and a small red lamp for aircraft), tilted, three wide things are enough at 35 px; no band may be a smile. The four old copies inside the genes file (part.gene.hat.*) simply go. Interesting smell: you with your eyes shut and two green torn wisps: 'You are the smell.' Pleasant company: our gold fly in a blue armchair, legs crossed if it can be done. Sweet tooth: a molar striped like a cane, no gleam. Night person: our Moon in a sleeping mask, mouth flat. Heaven's uncle: common toad under a red paper parasol, looking up, about to complain; the jacket is one blue collar; no third arm. Opinions: a speech bubble that is itself a toad: open mouth from our own parts, not an emoji. Brekekekex: a peeper with a full balloon and two tapering marks. Head start: your head coming out of the split egg, a fly already on the tongue: 'You come out of the egg licking.' Ancestors: a slab of SLATE, the skull, spine and two folded legs of a sitting frog, seven bones, 'still sitting very still'. Keep the gills: your face with six red feathers of an axolotl, each its own: 'She says you can borrow them.' You keep looking at it: his gold eye, huge, half under its lid, our Moon in the pupil: 'It keeps looking at you.'

**Proof.** All at 35 px in an egg and at 200 px; as black shapes; the four towers side by side.

<details><summary>What the two judges said about the converted pictures</summary>

- gene.springy: first judge: Mend, tested: the back of the spring vanishes and leaves bandages; 0 and 1 to #a9cdd8. second: passes
- gene.hat1: first judge: Mend: the leaf hovers, green over green; lay hats.leaf down on his head. second: MEND: the leaf floats, lay it on his head; stalk (3) in moss, not black
- gene.ponds: first judge: Anew: without its outline the foot is a cactus. second: CUT: a coral with an orange ball; the three marks are petals
- gene.hat2: first judge: Mend: the hat band is a mouth, the party hat stands in front; stack the new hats.cowboy and hats.party. second: OURS: put together from hats.cowboy and hats.party. The band is a grin (drop 1, tested)
- gene.hat3: first judge: Mend: the hat laughs; stack the new hats and our crown. second: OURS: from the finished hats; the band is a laughing mouth
- gene.hat4: first judge: Mend: the hat laughs, pink ball, too thin for the square; stack the new hats. second: OURS: from the finished hats; five things half a card wide, pink bobble
- gene.luck: first judge: Anew: three cream sausages in the air. second: CUT: three cream sausages in the air; the smell has lost its green
- gene.linger: first judge: Anew: chair, wings and eyes make a red face with a moustache. second: OURS: the old fly is a cat with whiskers, red eyes on a red chair. Our gold fly, and the chair blue
- gene.sweet: first judge: Mend, tested: gloss makes a hole in the stripe, drop 8. second: MEND, tested: drop 8 (a gleam). Then it passes
- gene.night: first judge: Take ours: not our Moon, and the mask smiles; our moon, mask, flat mouth. second: OURS: the mask on the kit's moon. There is one Moon in this game, and this one is white with a hole for a mouth
- gene.uncle: first judge: Anew: too much for 34 px, and the toad has a third arm. second: CUT: his arm is a mitten, the jacket a blue rag; four things
- gene.croakbuy: first judge: Anew: an emoji, old goggles over a red oval. second: CUT: ringed ball eyes and a cartoon shout, old template
- gene.loud: first judge: Anew: four loose sticks, and his throat is empty. second: CUT: four cream sausages far away from him, and his throat is empty
- gene.head: first judge: Anew: a face painted on an onion, with an old fly. second: CUT: the face lies on the egg and not in it; old fly without caps
- gene.ancestors: first judge: Anew: salmon-pink slab, bones drawn with a marker; slate, fewer bones. second: CUT: a gingerbread man on pink skin; the slab must be stone
- gene.gills: first judge: Anew: mirrored chicken wings; six feathers, each its own. second: CUT: antlers with red leaves, left and right the same
- gene.moonlust: first judge: Anew: a target of even rings; our own gold eye, huge, our moon in its pupil. second: CUT: a target: ring in ring, no lid. PARTS.goldeye, large

</details>

**The 21 things.** gene.springy, gene.hat1, gene.ponds, gene.hat2, gene.hat3, gene.hat4, gene.luck, gene.linger, gene.sweet, gene.night, gene.uncle, gene.croakbuy, gene.loud, gene.head, gene.ancestors, gene.gills, gene.moonlust, part.gene.hat.cowboy, part.gene.hat.crown, part.gene.hat.top, part.gene.hat.party

### 3.49 pond-desert: What is left of a pond in the desert

Needs: light, garden, water. Hands in things/pond-desert.js, bake/pond-desert.json, out/pond-desert-*, proof/pond-desert-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

Clay, copper and sand, not the loud red of the converted trial: rust for the near rocks, two tones paler each step back, violet at night. Four pale table mountains far away in flat bands, one with a thumb beside it at x 0.15, a smaller one at 0.45, a long low one under the Moon at 0.83.

A cactus at x 0.3, 42 x 84 / 90 x 180 px, both arms up: 'An arm takes seventy-five years, so this is a slow wave.' By hand: columns with three planes, short cuts for spines, no orange outline. You lick it and it hurts. A second one far off.

The ground is dried mud, plate beside plate, larger as they come near: about sixty plates in three papers, dark ground showing between, not 530 strokes. The puddle has an odd shape (SHORE in js/ponds-a.js; new numbers are fine, the engine cuts the moving water with them), a wet edge and three darker bands round it: last week, yesterday, this morning.

At x 0.8 a cow's skull in a cowboy hat ('converted' has the hat): 'It was a cow. Then it was a cowboy.' Touched, it says moo. A tumbleweed, 21 / 46 px, made of eight loose strips, bare, turning, hops past every 23 seconds; its shadow is a picture of its own.

Front left 26 blades of dry grass leaning in, six with seed heads; front right a prickly pear, six flat pads and five fruits in dark red, NOT pink.

Pads are flat warm stones, each another shape, two cracks; they do not rock.

**Proof.** Phone and wide at noon, dusk and night; the puddle alone with moving water; tumbleweed in four turns; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Good shapes, but the loudest red in the game; clay, and no orange outline on the cactus. second: MEND: all rocks in the loud red and without their bands; clay and copper, cactus by hand

</details>

**The 21 things.** pond.desert.light, pond.desert.buttes.pale, pond.desert.butte.thumb, pond.desert.butte.middle, pond.desert.butte.low, pond.desert.dunes.far, pond.desert.dunes.near, pond.desert.bushes, pond.desert.saguaro, pond.desert.saguaro.far, pond.desert.mud, pond.desert.tidemarks, pond.desert.water, pond.desert.water.edge, pond.desert.skull, pond.desert.tumbleweed, pond.desert.tumbleweed.shadow, pond.desert.grass, pond.desert.pear, pond.desert.pear.fruit, pond.desert.pad

### 3.50 pond-forest: The rainforest

Needs: light, garden, water. Hands in things/pond-forest.js, bake/pond-forest.json, out/pond-forest-*, proof/pond-forest-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

Green at every hour, in at least four greens that differ in light and dark, or it is one brown wall, as in the trial. Everything here is somebody.

Back: pale hills; a cliff, highest in the middle, with a dark gorge at x 0.43 and a waterfall in it: one long cream strip, wider below, with three tapering cuts; 27 x 153 / 57 x 329 px. The engine lets three pieces run down it, and sometimes it coughs: a pale lump goes down (three pictures). A thin second one beside it. Mist and spray are torn sheets. Sunbeams: three broad pale sheets, a quarter strong, hard edges, from the upper right. Two giants above everybody else (x 0.235 and 0.62), two rows of crowns, no balls in rows: each crown a torn cloud of three pieces. Five palms.

Two trunks go up out of the picture (x 0.15 and 0.968) with buttresses, creepers in two loops, and bromeliads with one red spike each: rust, the only loud colour here.

Front: seven leaves bigger than any toad, three torn banana leaves and four monstera, 41 to 208 / 88 to 448 px, that sway on their stalks; three vines with nine leaves each hang from above and part before a finger. Between the leaves on the left a dark gap with two yellow eyes that look about, blink and go: parts (gap, eye, lid). Tap elsewhere in the leaves and another pair opens, 14 to 25 / 37 to 65 px, in three paints. Nobody ever finds out who.

On a phone the leaves must not cover the Moon at 0.64 or the count.

Pads: the giant water lily, a plate with a turned-up edge, green inside, wine red outside, ribs like a leaf's.

**Proof.** Phone and wide at noon, dusk and night; the cough in three pictures; eyes shut, half and open; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Rows of balls on a biscuit cliff, sunbeams of green foil. second: CUT: one brown for everything, potatoes along the cliff

</details>

**The 38 things.** pond.forest.light, pond.forest.hills, pond.forest.cliff, pond.forest.cliff.trees, pond.forest.gorge, pond.forest.cliff.clefts, pond.forest.waterfall, pond.forest.waterfall.thin, pond.forest.waterfall.stones, pond.forest.mist, pond.forest.sunbeams, pond.forest.giant.right, pond.forest.giant.left, pond.forest.canopy.far, pond.forest.spray, pond.forest.palms, pond.forest.canopy.near, pond.forest.trunk.left, pond.forest.trunk.right, pond.forest.lianas, pond.forest.bromeliads.trunk, pond.forest.water, pond.forest.bank.ferns, pond.forest.bank.bromeliads, pond.forest.waterfall.live, pond.forest.spray.live, pond.forest.vines, pond.forest.leaf.banana.left, pond.forest.leaf.monstera.high, pond.forest.leaf.monstera.low, pond.forest.leaf.banana.right, pond.forest.leaf.banana.small, pond.forest.leaf.monstera.right, pond.forest.leaf.monstera.top, pond.forest.somebody, pond.forest.pad, forest.cough, forest.eyes

### 3.51 kin-goliath-clawed: Goliath and clawed frog

Needs: cast. Hands in things/kin-goliath-clawed.js, bake/kin-goliath-clawed.json, out/kin-goliath-clawed-*, proof/kin-goliath-clawed-*.

Both are new; notes in artkit/animals/goliath.md and clawed.md.

GOLIATH. Two on the far bank without a pad, the largest there is: 100 units are 47 to 56 px on a phone, 143 wide, at 0.75; big 94 and 241. 'You thought that was a hill.' And it was one: on arrival a hill in the paint of the bank with nine blades of grass and a daisy rises shaking, two eyes open in it, blink, look at you, and it jumps clean out of the picture. The hill is his own outline in one colour (bare shape), so grass and daisy are parts with places on that outline, and give the two eyes by themselves. One broad flat dome, near-black bark brown, mouth a deep U with a pale rim, thick horseshoe arms, long white fingertips that meet in front like somebody waiting for his turn. No round warts. He cannot be lifted, others may stand on him, he does not hop. No sac: the mouth opens at .55, and out comes a thin whistle. In the shop he must not be the smallest of all, as today: his head fills the square. Resting pose: low, chin on the water.

CLAWED FROG. Two in the middle distance: 33 to 40 px on a phone, 101 wide; big 83 and 212. Has been cloned, has been to space. She does not sit, she hovers: a flat pale loaf, small round eyes ON the head looking up, a little worried and a little devout; thin arms held out like a sleepwalker's, three black claws on webbed fans, white stitches down her sides. No tongue in the pond: three pictures of eating with both hands, left, right, left. As the big one the tongue is borrowed and comes out through the helmet. The helmet itself is in parcel 'glass'; hers must be lower and wider than the old one: about (0, -68), 48 x 34, rim under the chin; leave room between head and rim. She floats down, takes it off, looks left and right, puts it back on. Two pale copies of her slide into one: the engine does that with one flat picture. Black round eyes with a pale rim.

**Proof.** castcheck for both; the hill in five pictures; clawed with a stand-in helmet up and down; both in black: a boulder with a mouth, and a loaf with two fans.

**The 18 things.** goliath.pond, goliath.big, goliath.face, goliath.hill, goliath.warts, arrive.goliath, arrive.goliath.hill, bits.turf, clawed.pond, clawed.big, clawed.face, clawed.stitches, clawed.feet, clawed.hands, clawed.copies, arrive.clawed, arrive.clawed.copies, live.eye.round

### 3.52 pond-moat: The moat

Needs: light, garden, water. Hands in things/pond-moat.js, bake/pond-moat.json, out/pond-moat-*, proof/pond-moat-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

Lilac and slate, with a castle at x 0.345 of the width that is ONE picture, 300 x 163 px with its bridge on a phone and 646 x 351 wide. The trial read at once: keep that outline, drop the hairlines. Three hazy towers behind, the keep with nine teeth, a long wall, a corner tower with a blue cone, her tower with the largest roof, a gatehouse with an arch of light, a drawbridge of ten planks on two chains (thread), a few dark slits. Not every tooth the same.

On the keep there is the mark of a frog, 22 / 48 px: 'In the old version of the story she does not kiss him, she throws him at the wall.' A flat splayed stain with four hands, funny and not cruel.

In her window (lit arch, gold allowed, 22 x 28 / 48 x 61 px) the princess: a dark profile with OUR crown, holding a toad slightly too tightly. Touched, she waves: an arm of its own, 13 / 34 px long, pinned at (0.345 of the width less 0.034, 0.272 above the horizon), with a handkerchief in two pictures. After that she throws something: the prince is in 'kin-common-bullfrog', his ring of water is here.

Five pennants with split ends, one on each roof, three pictures each, blowing away from the Moon: filled strips, not outlines, and never part of the far layer, because they move. Narrow poplars, 26 far and eight near, no two alike. A white swan crosses from left to right in four minutes, 30 x 21 / 64 x 45 px: one cut, two planes.

Front: briars curled like the border of an old book, two a side, right ones cut anew and 1.16 as tall, with thorns, pairs of leaves and three roses each, dusky plum or cream, NOT pink; petals come off.

Pads: 27 lily pads in blue green, a gold crown lying on nine of them, never on yours; seven fallen pieces of the castle with ivy, which do not rock.

**Proof.** Phone and wide at dusk and night; the wave in three pictures; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Best outline of all; pink hills, and a green something in the window. second: MEND: reads at once; drop the hairlines in the towers, cut the flags, they are outlines

</details>

**The 36 things.** pond.moat.light, pond.moat.hills.far, pond.moat.hills.near, pond.moat.poplars.far, pond.moat.castle.towers.back, pond.moat.castle.keep, pond.moat.castle.splat, pond.moat.castle.tower, pond.moat.castle.window, pond.moat.princess, pond.moat.castle.glow, pond.moat.castle.wall, pond.moat.castle.corner, pond.moat.castle.gate, pond.moat.castle.slits, pond.moat.castle.stones, pond.moat.castle.foot, pond.moat.bridge, pond.moat.bridge.chains, pond.moat.flags, pond.moat.bank, pond.moat.bank.pier, pond.moat.poplars.near, pond.moat.water, pond.moat.swan, pond.moat.swan.water, pond.moat.pad.lily, pond.moat.pad.crown, pond.moat.pad.stone, pond.moat.briar.tall, pond.moat.briar.short, pond.moat.roses, pond.moat.blades, moat.arm, moat.hanky, moat.prince.ring

### 3.53 pond-frozen: The frozen lake

Needs: light, garden, water. Hands in things/pond-frozen.js, bake/pond-frozen.json, out/pond-frozen-*, proof/pond-frozen-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

Snow is the point, and the trial lost it: pale layers lying on dark firs. Paper white here is cream or pale blue, never #ffffff.

Back: two rows of snowy hills; 24 pale firs, 13 darker, five large ones (77 to 110 / 167 to 237 px) with four layers of snow; tapped, a fir drops its snow, so give the five with snow and without. Somebody's hut on runners at x 0.69, 75 x 67 / 161 x 144 px: planks, stovepipe, thick snow on the roof, a white fish over the window. In the window, lit, somebody in a very tall hat with a bobble. Tap it and the light goes out, and he puts it on again: window lit, dark, light on the ice as its own sheet. A rod out of the wall, its line down to a small hole.

Northern lights only at night: three torn curtains, moss, teal and mauve, brightest along the lower edge, behind the hills.

The lake: pale ice, five slanting lighter bars, skating tracks as cuts, one of them a figure of eight, eight tapering cracks running out from a large hole (HOLE in js/ponds-b.js; the water in it moves, new numbers are fine): cut edge, snow line, dark water lying lower. 'You have made a hole. There is a pond in it.' Ice does not slide.

Front: seven blades a side with snow on every second one, two bulrushes a side with a cap that falls off with the head, a drift in each corner, a fir bough across each upper corner with four icicles: two different boughs, today it is one, mirrored.

Pads: 25 floes, thick blue edge and snow on top, yours is one; nine drifts. They do not rock. Nobody hops here, they slide.

Smoke from the pipe: puffs of parcel fx, blowing left.

**Proof.** Phone and wide at noon, dusk and night with the lights; fir dropping its snow; window in three states; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. Firs good; the hut has lost its snow and its light. second: MEND: the snow is gone, and it was the point; pale layers on dark firs, hut by hand

</details>

**The 34 things.** pond.frozen.light, pond.frozen.aurora, pond.frozen.hills.far, pond.frozen.hills.near, pond.frozen.pines.far, pond.frozen.pines.mid, pond.frozen.pines.near, pond.frozen.hut, pond.frozen.hut.fish, pond.frozen.hut.window, pond.frozen.hut.somebody, pond.frozen.hut.rod, pond.frozen.bank, pond.frozen.ice, pond.frozen.ice.sheen, pond.frozen.skates, pond.frozen.hole, pond.frozen.hole.glints, pond.frozen.hole.floes, pond.frozen.cracks, pond.frozen.drifts, pond.frozen.hut.light, pond.frozen.hut.hole, pond.frozen.smoke, pond.frozen.snow, pond.frozen.blades, pond.frozen.blades.snow, pond.frozen.cattails, pond.frozen.cattails.caps, pond.frozen.corners, pond.frozen.bough, pond.frozen.icicles, pond.frozen.pad.floe, pond.frozen.pad.drift

### 3.54 pond-tarn: The pond on the mountain

Needs: light, garden, water. Hands in things/pond-tarn.js, bake/pond-tarn.json, out/pond-tarn-*, proof/pond-tarn-*.

For every pond: the far bank is ONE bare, see-through layer, cut clean along its upper edge, because the Moon rises behind it. Nothing higher than 0.18 of the width between x 0.53 and 0.91, where she hangs. A strip of ground from 0.03 of the width above the horizon to 0.022 below it: lamp post (x 0.128), king (0.47), cows and golden toads (0.885) stand there. Upper left stays quiet for the count, lower left for the Croak button. Four hours, in the form that parcel 'light' lays down, with the place's OWN paints. Pads: as wide as half their box, 0.34 as high, 46 to 125 px on a phone, 118 to 320 wide, yours 200 / 520, each with its flat dark oval as a picture of its own. What stands in front is given stem by stem, foot at (0, 0), at today's places and in today's order, because fingers bend it and tools/check.js counts it. The whole place once more as a picture of 150 x 92 px for the egg page, with you in it.

A deep blue sky with 46 small stars even by day: snips one can see, not crumbs. Below us a sea of cloud: torn long sheets in three rows, not potatoes or balls. Six tops of other people's mountains stick out of it.

At about x 0.45 a hole in the cloud, and at the bottom of it, 122 x 34 / 264 x 73 px, home: a green meadow, seven trees, your old pond, the house with one window lit in the evening, and: 'It is very small. There is a cow.' 9 x 4 / 19 x 10 px: three pieces, and she must be a cow. This is the heart of the picture.

Our own mountains: the big one on the left (152 x 171 / 328 x 368) with torn snow on both sides, one cut by each edge, a low one under the Moon at 0.885. Rock in three planes each, slate and aubergine.

At x 0.625 a needle of rock stands in the water, 40 x 99 / 86 x 213 px, and on its very top a white goat, 29 x 33 / 63 x 70: 'Nobody knows how it got up there. It has no plans to come down.' Four short legs close together, beard, horns, a lid. Not wire: at least 3 px thick everywhere. Two pictures more for the no: head to the left, head to the right; then three pebbles fall. Keep its tip clear of the Moon at 0.64 on a phone: a little lower or further left there.

Small stones along the water; four wisps of cloud come over the edge to have a look, 101 to 183 / 218 to 395 px, sliding past.

Front: two dark boulders on each side, five stones on top of each other that lean from a finger and come back ('Nobody used any glue'): five parts with their places; blue flowers that did not ask anybody, sixteen stalks.

Pads are flat grey stones, six spots of lichen and a crack; they do not rock.

**Proof.** Phone and wide at noon, dusk and night; the hole with home at its real size; the goat saying no; pads with six toads; the 150 x 92 picture.

<details><summary>What the two judges said about the converted pictures</summary>

- far bank: first judge: Bonus. The stars have become black crumbs, the goat a wire. second: CUT: stars are crumbs, clouds are potatoes, the goat is wire

</details>

**The 27 things.** pond.tarn.light, pond.tarn.stars.day, pond.tarn.peaks.far, pond.tarn.clouds.far, pond.tarn.clouds.mid, pond.tarn.home.meadow, pond.tarn.home.trees, pond.tarn.home.pond, pond.tarn.home.house, pond.tarn.home.cow, pond.tarn.clouds.lip, pond.tarn.clouds.near, pond.tarn.peak.edge, pond.tarn.peak.big, pond.tarn.peak.small, pond.tarn.peak.low, pond.tarn.peak.right, pond.tarn.needle, pond.tarn.goat, pond.tarn.shore, pond.tarn.water, pond.tarn.wisps, pond.tarn.pad, pond.tarn.boulders.left, pond.tarn.boulders.right, pond.tarn.cairn, pond.tarn.flowers

### 3.55 kin-axolotl-golden: Axolotl and golden toad

Needs: cast. Hands in things/kin-axolotl-golden.js, bake/kin-axolotl-golden.json, out/kin-axolotl-golden-*, proof/kin-axolotl-golden-*.

Both are new. Neither can be played as, so no large version with six mouths.

AXOLOTL (notes in artkit/animals/axolotl.md). Three at the very front, in the water, no pad: 100 units are 54 to 63 px on a phone, 161 on a 1440 page, at 0.75. In the shop and the Guide, never on the egg page. A wide pebble of a pale rose-cream head (paint: lily and #d0a383, NOT the tongue's pink; the gills are the one red), two small lidless beads well inside the face, a long low mouth whose corners barely turn up. 'It smiles at you. You smile back. Neither of you mentions it.' That is the only smile in the game, and it never changes. Six feathery gills, each its own cut, on three joints (PUPPET: gillL and gillR each turn by 8 degrees): they flick back one after the other in a wave; that is its voice. Flat tail that curls up on the right, turns by 6 degrees. It does not blink: the eyes sink a little (one patch). It sings with a small round hole in the FRONT of the mouth, corners shut. Swimming in from the right with arms folded back: one picture, leaning; a leap out of the water, stretched. Cut off along the water line: no edge there. It stands on four legs like a salamander, not like a frog.

GOLDEN TOAD. Up to 34 along the far bank, each in a pool of light (parcel 'light'); the first one 31 px on a phone and 80 wide for 100 units, the others 23 and 58, at 0.72. 'There has not been one since 1989.' Plain warm orange, the one animal that may be gold; black eyes with a slit of light, smooth, slim, small. Three different sitters so that a crowd is a crowd, each with eyes shut and one look to the left. No tricks at all: at the end of the ending one comes in from the right in five small hops, looks left and blinks. In the Guide 62 px, on a page that has been blank until then. He keeps his colour in the dark.

**Proof.** castcheck for the axolotl without mouths; gills in a wave of six pictures; golden toads: 34 of them along a bank at phone size, and one at 80 px at the edge of the light.

**The 13 things.** axolotl.pond, axolotl.face, axolotl.gills, axolotl.tail, axolotl.blush, arrive.axolotl, arrive.leap, golden.bank, golden.face, golden.first, golden.toad, guide.golden, ending.golden

### 3.56 views-far: Behind the landmarks: sixteen places in space

Needs: marks-far, light. Hands in things/views-far.js, bake/views-far.json, out/views-far-*, proof/views-far-*.

As 'views-near': round, 156 / 336 / 505 px, seen once, thing in the middle, story at the rim. These are black, and paper black is a deep navy with grain, not #000.

One Earth, cut once, large, and reused in eight views: blue and mint sheets, land in moss, cloud as torn strips, night as a dark sheet with one uneven edge, the air as three thin rings, never a glow. Your pond is on it somewhere. Stars: uneven snips of 1 to 6 px in three sizes; never a four-pointed one: the bright ones are larger crooked snips.

Where the sky goes black: stars and the rim of the Earth (parachute). The same, higher up, less Earth, more stars (rocket). 'It looks about the same': the badge shows EXACTLY the rocket's picture; that is the joke, do not cut a new one. A large piece of Earth with night coming over it (station). The Earth has become a ball, half out of the glass (tape measure). All of it, down in the corner, 72 px (mirrors). Smaller, 37 px, with a dashed ring round it (satellite). Day on this side and night on that one: 'You have been through both': two sheets with a curved edge, a pale sun, a cloud, four stars (round the world). The one place on the way with nothing in it: twenty stars, Earth 13 px, Moon 7 (halfway): resist adding anything.

Red to straw in four flat rings, two burnt planets, the Earth as a dot (Sun). Stars, and the Sun as one of them; a grey moon (Pluto). Sixteen slanting strips of light that have been on their way for a year (light-year). Dark red with two other suns (next star). Plum with two long torn hazes and ninety stars (galaxy); the same in mauve and slate, turned the other way (Andromeda). Fifteen tiny galaxies on thin threads, all on the left, and then a bit where there is nothing: the bare back of the paper (the edge).

Each stands in the lists twice (view.x and glass.back.x): one picture.

**Proof.** Sixteen round pictures at 156 and 336 px with thing, ring and tongue; the Earth alone at five sizes.

**The 39 things.** view.kit.stars, view.kit.glint, view.kit.earth, view.jump, view.space80, view.space, view.station, view.moonwide, view.earth, view.geo, view.geo.orbit, view.round, view.half, view.half.moon, view.sun, view.sun.planets, view.pluto, view.pluto.charon, view.ly, view.proxima, view.galaxy, view.andromeda, view.edge, glass.back.jump, glass.back.space80, glass.back.space, glass.back.station, glass.back.moonwide, glass.back.earth, glass.back.geo, glass.back.round, glass.back.half, glass.back.sun, glass.back.pluto, glass.back.ly, glass.back.proxima, glass.back.galaxy, glass.back.andromeda, glass.back.edge

### 3.57 finale: The ride, the eclipse and the credits

Needs: cast, moon, light, garden, tongue-odd, marks-near, marks-far, seats. Hands in things/finale.js, bake/finale.json, out/finale-*, proof/finale-*.

Do not tell anybody what happens here. It is seen once, it lasts about two minutes, and it fills the whole window: up to 1920 x 1080, so everything is baked for 1242 px of width.

THE RIDE, 13 seconds: up past everything you ever licked. SKY: six evenings and nights that lie above each other in ONE tall strip of paper, 7 windows high, from the pond's dusk through teal and slate to navy with grain: torn sheets one behind the other, no gradient; 390 or 1000 wide is enough, it may be stretched sideways. Stars: slips that get longer with speed, three lengths. Seven thin torn clouds, 78 to 405 px, sinking past. The nineteen landmarks come past left and right (small cuts, 78 / 207 px), a note for each. The rope of seven tongues is in 'tongue-odd'. At the top she comes down, 281 / 720 / 894 px, with the fly on her, which does not move.

THE ENDING in the pond: it goes dark by a plain sheet; the Moon is let down on everybody's tongues, 78 / 200 px, and does not get any bigger: 'It was exactly as big as it looked.' Then the light in your stomach is the only light.

THE ECLIPSE: she stands behind you, 211 / 541 / 670 px, three flat rings of paper round her, forty-six uneven pointed rays behind them, all different, reaching 205 / 527 px. Before her you, a black shape with your hats, larger than ever: cast gives a black cut of 560 dots for 100 units, so its edge must be good to look at. The ground is a dark sheet with torn grass and your own pad, not a ruled line. The name of the game above it, cut from cream paper.

CREDITS: nearly black paper, one column, a cut moon as a full stop. The button Skip stays small.

Everything calm: slow moves, no flash; the shop slides out and comes back.

**Proof.** The strip of sky whole; the ride at six heights; the eclipse at 390 x 844, 1280 x 800 and 1920 x 1080 with three bodies and four hats.

**The 9 things.** ride.sky, ride.stars, ride.clouds, eclipse.dark, eclipse.ground, ending.dark, bank.leaves, credits.page, skip

## 4. The engine

### 4.1 How sheets are loaded: two new files
**js/sheet-table.js** is written by a small tool (`tools/sheets.js`, gathers paper/out/*.json): `TE.sheetTable = { things, casts, data }`. A script and not a .json, because a page opened from a folder may not fetch. **js/sheets.js** (after art.js in index.html) gives `TE.sheets`:
- `want(name)` starts loading one sheet, picked once by device pixels (density 1 or 2), with `img.decode()` before it counts as there; tries twice more, then the old painter stays (later: a flat oval in the thing's main colour). `has(id)`, `ready(name)`, `on(fn)`.
- `draw(c, id, x, y, size, { frame, turn, k, alpha })`: one drawImage, (0, 0) of the thing at x, y. `cut(id, px, frame)`: a small canvas at exactly the size on the screen, kept (at most 24 MB, the oldest goes first), because scaling 60 pictures in every frame costs more than stamping them. `puppet(c, name, x, y, size, joints)`. `shape(canvas, colour)`: laid over itself five times with destination-in, then filled with source-in: a clean shape (tried on five things). `tint(canvas, colour, how much)`.
- `TE.sheets.off = true` shows the old painters: for comparing on the same machine.
Order: first you, garden at dusk, Moon, ordinary fly, letters (at most 1 MB; until then the plain ground of the page, no old picture that jumps); then common toad and shop pictures of the first minutes; then each kind as soon as its shape appears in the shop, odd flies after the first gold one, a pond when the egg page opens, another body when it is chosen (only one large body is kept decoded). Everything stays available offline once loaded, as today.

### 4.2 js/toads.js
- `LOOKS[id]`: eye, mouth, hatY, scale stay as names, but come from the table, and get new neighbours: fit, root, rim, nose, top, half, low, pad, belly, hat, sunk. Colours stay (rings, tongues, snips ask for them). `TE.toads.at(id, what, q)` answers all "where is" questions in screen px, with lean, squash and hop; it replaces the constants listed in 4.6.
- `BOX` (-110, -125, 220 x 170) becomes -140, -130, 280 x 180 and is exported; its copies in light.js 220 and 291 to 309, mirror.js 75 to 88 and arrivals.js 635 to 671 read it from there.
- `bodySprite(id, px, full, shut)` keeps its name and arguments (light.belly, mirror, finale call it) and lays pictures from the sheet instead of painting; sizes in steps of a quarter; `full` widens the body, not the head, by up to 16 per cent.
- `drawToad(c, id, x, y, size, pose, dpr, z, side)` keeps its arguments and every word of its pose (32 calls in 14 files). Inside there are two roads. Small (all others): `figure(id, state)` chooses ONE kept picture out of rest, mouth, puff, sunk, hanging, with lids or gaze already laid on it, lit as a whole: one drawImage a toad, as today for the body alone. Large (you, whoever is under your finger, portraits): the toy's stack: body, jaw, inside, head, lip, two lids, pupils live, 8 to 10 stamps; breathing by moving the upper part by whole dots, as in toy/paper/page/paper.js.
- `eye()` and `paintEye()` shrink to pupils within the hole's outline; `mouth()`, `throat()`, `cheeks()` go. `wartSprite` takes its places from the list of 68. Hats: the pile is still one kept picture plus at most one live thing on top, but is only painted again when something in it really moves, not ten times a second. The helmet becomes two pictures. `mouthPoint(id)` reads the root.
- On the way: line 2001 writes `pose.wink` into `pose.blink` of the caller's own object; give it a variable of its own.

### 4.3 js/light.js
`lit(key, base, z, side, u, o)` keeps its name, its cache of 240 and its three repaints a frame, and for paper pictures (`o.paper`) does this: copy; lay the picture over itself four times; multiply with the air of the zone; haze; cut out with the picture's own transparency. The second step is new and must not be forgotten: our pictures carry half see-through shadows, and without it `multiply` turns them into a pale halo round everybody at night (seen and cured, plan-work/tint2.png). The step `color` (own colour back) goes: with paper it makes loud orange out of a brown toad, and a tint of 0.84 leaves a blue frog blue anyway. Side shadow, bright rim and eye glow (three gradients, five passes over the edge canvas) are not run. Eyes are laid on after the tint. `set()` mixes the four paint sets as before; but its old airs are too strong for paper: 1 at dusk and by day, 0.84, 0.85, 0.87 at night, dawn between them; parcel light gives the final numbers. `look()`, `col()`, `zone()`, `wash()` stay. `glow()`, `pool()` and `inside()` stamp rings from parcel light instead of radial gradients; BELLY comes from the table.

### 4.4 js/flies.js
`drawFly(c, id, x, y, size, t, wings, tilt, mist, dpr)` keeps its arguments, picks a pose (arms, side, up, back, sitting) from the way the fly is going and one of three wing beats, near or far cut by its size ON THE SCREEN (it reads the scale of the canvas: a pair magnifies its flies). `FLIES[id](c, f, t)` stays callable, lays the picture in its 40 units (icons-genes, props, swarms call it directly). Mist is one tinted copy per colour and hour, not one per fly. Dragonfly, time fly, bot: puppets. `stamp()` and `soft()` go.

### 4.5 js/backdrop.js and js/mirror.js
- `paintStill()` lays sheets instead of painting: sky, rings behind the Moon, bank; the same three hooks for the ponds (`far`, `water`, `front`), same arguments, because tools/check.js runs them without a screen and counts stems. Windows, lamps and drifts are stamps on top, so a switched lamp repaints nothing.
- When the hour changes, today 46 slightly different pictures are painted. New: two pictures, the old hour and the next, laid over each other by `travel()`, which exists already: one more full drawImage while the change lasts (about 46 seconds), no repainting.
- `hang()` cuts the trees out of the Moon with the bare far layer (destination-out), `skyline()` takes a list of heights from the table: the only two `getImageData` in the game disappear, and with them the reason why pictures would break it when opened from a folder.
- `moonSprite()` gives the disc without a face; lids and pupils in scene.js moonFace(). `pad()`, `lotus()`, `cattail()`, `blade()` stamp; blades and bulrushes are bent by laying the picture in four slices, `stem()` keeps its numbers. `ridge()`, `trees()` stay until the last pond has its own bank.
- mirror.js: `V.water(c, W, H, still, cut, L, made)` keeps its arguments; instead of 34 strips cut from one picture five sheets are laid, each moved by its own slow wave, slower far away; `V.stir` pushes the sheet that is hit; pool (ice, mud) and solid (trolley) stay as clips. `reflect()` is not called for paper ponds; for animals two slivers of their own colour under the pad.

### 4.6 js/scene.js
- `put(q)` lays the flat shadow, then the resting picture of the seat. `padStamp()`: radius from the table, notch by turning between six papers. Constants that know the old proportions and become questions to the table: (numbers of 25 December, commit 8141893 with somebody's unsaved work on top, so search for `size * 1.06` and the like) scene.js 208, 300, 372, 477, 1468 to 1480 (onSelf, feetOf, tallOf, toadAt), 1844 (topOf), 1859 (place), 2465 (mud), 2759, 2768, 2789, 2796 (pads, lotus), 2960 (bubble); hands.js 403, 687; arrivals.js 835, 973, 1109 (TALL), 1241; answers-you.js 401, partAt, 545; answers-hats.js 21 to 30, 417 to 434, 554, 608; crowd.js 219; court.js 389, 411, 611; powers.js 255, 331, 850, 1024, 1129, 1209, 1264; prizes.js 145, 251, 265, 377; lives.js 159 to 179, 411, 484; finale.js 47, 275; bets.js 263; water.js 492; weather.js 81; answers.js 509; answers-far.js 175.
- **Touch** goes on working with the same shapes, only with numbers that fit the new picture: head, eyes, nose, belly, toes out of the table. A finger hits what one sees: the animals are wider than before, so test the neighbours.
- `tonguePath()`, `drawTongue()`, `knob()`, `drawLong()` move into **js/tongue.js** (from the toy: path, short, bend, draw). It takes points and widths instead of a path that is already on the canvas; its callers are scene.js 771 and 1448, hands.js 338, page.js 234, finale.js 77 and moments.js ribbon(). `inkOf()` gives papers (pink, hot, cooling). The end lies at the same place as before, at 94 per cent of the way the hit counts.
- `star()`, `drawSmack()`, bits, rings, puffs: stamps of parcel fx, picked by age, no transparency. `pop1()`: fillText three times (dark copy, pale edge, colour) instead of strokeText, one kept canvas per word while it hangs. `bubble()`: nine pieces. `farBank()`, `scenery()`: stamps. `mud()`, `ice()`, `susan()`, `silk()`: parts and threads.

### 4.7 The rest, file by file
hats.js, propeller.js: HATS[id](c, t, o) lays pictures; heights stay. answers-hats.js stamp(): bare picture. answers-you.js: toes are two parts, the cut box goes. hands.js: shadow, swimmer cut at the table's water line. arrivals.js flat(), hill(), shadow(), falling(). court.js prop(), face(). deliveries.js lampStamp(), glowStamp(), wing(), drawCrown(), drawStork(), drawSandwich(). props.js drawMark(): small or rich picture, frames for what it does when licked. views.js: `back` becomes one picture, `at`, `lick`, `fly` stay as numbers (tools/check.js reads them). moments.js lay(), drawGlass(), halo() goes. icons-ups.js, icons-genes.js: UPS, GENES and UI become pictures, the lines `log(c` and `stork(c` stay for the checker; head(), toad(), tongue(), stack() go. callers.js: puppets. ui.js face(), upIcon(), shadow() (sheets.shape), odd(), mark(), pondView() (eight baked pictures), postcard(); the list FIT goes. lives.js jelly(), thread(), swim(). finale.js: strip of sky, black shape. weather.js: tiles. css: paper-*.css after style.css, @font-face, no change in heights. New **js/rest.js**: the tongue that lies about (PHASE1.md, 7).

### 4.8 Steps, and the game can be played after each
0. Baseline: measure today's game (4.9), save the numbers. Add sheets.js and an empty table: nothing changes.
1. All anchors through `TE.toads.at` and one BOX, with the OLD numbers in the table: pictures must be the same dot for dot (kit/sheet.js, seven stills). This is the dangerous step and it changes nothing one can see.
2. `lit()` with `o.paper`; tongue.js behind the switch.
3. You, tongue, star, snips. 4. The other kinds one after another, each behind `has(id)`: a kind without a sheet keeps the old drawing. 5. Flies. 6. Garden, water, Moon. 7. Font and what stands on the water. 8. The page. 9. Everything else in any order: one parcel is one sheet and one entry in the table.
Last, when nothing calls them: the old painters go, about 470 of 1,828 KB of code.
After every step: `node tools/check.js`, the page opened from a folder, the same seven stills old and new, the timing. The live game gets whole families only (decision 19).

### 4.9 What is measured
Old and new in turn on the same machine, same saved pond (kit/hot.js, a full late pond with 46 animals, and a new game): 390 x 844 at 2, 1280 x 800 at 1 and 2, 1920 x 1080 at 1 and 2, 60 seconds each with taps (toy/paper/tools/perf.js <url> <w> <h> <dots> <seconds> <taps>).
- Time for a frame with painting: middle and 95th of 100 never above the old game. One frame over 50 ms where there was none is a fault.
- The large toad: at most 3 to 4 ms here in software, as today (proto/propcost.js). A small one: one stamp.
- First picture on the screen and KB until then: the page on port 8431, by its size today's game, needed 0.31 to 0.45 s here; not later than that by more than 0.2 s, at most 1 MB.
- Memory: all canvases and decoded sheets together, on a phone at most 120 MB; the longest frame while the hour changes, while a kind arrives, while another body is chosen.
- A tap next to every animal's outline: whoever is seen there answers.

## 5. What nobody has listed and still has the old look

- The tongue that lies about while he does nothing, in five lengths (decided in kit/PHASE1.md, point 7). The sentence in js/text.js line 267, "Your tongue is folded up in your mouth", has to go with it. The stills are in parcel tongue, the code in a new js/rest.js.
- The flat shadow under everybody who sits on a pad or on the water: the approved picture has it, the game has none (parcel seats).
- The strip of ground between far bank and water, in all eight ponds: today a mist hides that cows, kings and souvenirs stand on nothing (parcel garden, the seven ponds).
- The other ways of sitting of each kind, and the turn to the front when somebody starts to do something: today every animal has one pose (kin parcels, seats).
- Second cuts for everything the code mirrors today: flies passing by, the gliding frog, two of the cows, the rubber duck, the goldfish, the aces, floes, briars, fir boughs (in the parcels of these things).
- The dark card behind every shop picture and every gene, and what the 84 improvements of single kinds show on it: the list knows only their pink dots (parcels faces, page-shop, page-court-pool).
- What one sees before the sheets are there, or if one never comes: today everything is drawn at once. Plain ground of the page, then the old painter; at the end a flat oval in the thing's own colour.
- What is in the approved picture and not in the game: a fly sitting on the i of the count, one washing its hands on his brow, one walking over a sleeping toad, one leg looking out of a shut mouth. The drawings exist (fly.dot, fly.rub, fly.walk, fly.leftover); the engine needs places for them.
- Tab icon, picture for sharing, cover: the game has none at all, and the first thing somebody sees of it is the old name without a picture.
- The pink of the tongue as a number in ten files besides the drawings (css --tongue, letters, pairs, page, finale and others): one name, one value.
- Seven small helpers that draw and that no list mentions (swell, distant, strap, seam, unmoved, hull, py): they disappear with the old painters.
- Everything on the shelf for phase two (box, nests, rare and giant frogs, abilities; rk-* and studio): drawn in the old look, not in the lists and not in this plan.

## 6. Numbers

Listed: 1,406 entries, 1,388 different ids (18 stand in two lists), 57 parcels, every id in exactly one (checked by script). By their needs: 9 parcels can start at once, 22 after those, 22 after these, 4 last; no circles.

Both judges passed 12 pictures (parcel converted), a standing cow and 24 whole frogs; the 24 become heads.

425 of the 1,388 are seen in the first minutes; the seven other ponds, half of the genes and the views of space only in later lives.

Measured by me in node: common toad with four ways of sitting and six patches 39 KB at 160 dots for 100 units, 5 KB at 32; 50 to 68 ms a picture. The font: 31 signs, 7 KB, read correctly by FreeType, not yet by a browser; 42 signs are missing. The toy's sheets weigh 120 to 260 KB per million dots at the small density, 50 to 150 at the large one, skies 12 to 19.

The toy (colleague's figures, machine busy, painting included, middle / 95th of 100): phone at 2: 4.1 to 4.7 / 7.4 to 8.9 ms; 1280 at 1: 3.0 / 5.4 to 7.5; 1920 at 1: 5.0 / 8.3 to 9.5; 1280 at 2: 8.2 / 11.8; 1920 at 2: 11.6 / 21.3; 792 KB in all (924 in the large density). A page on port 8431, by its size today's game, in the same run: 10.5 / 19.4, 11.2 / 22.7, 21.4 / 48 ms. The toy does far less than the game, so this shows the technique, not the result.

Estimates, not measured: a kind in the pond about 80 KB, a playable one 230 to 260 KB more (one at a time), a shop picture 2 to 4 KB, a pond 0.2 MB, everything 8 to 9 MB per density, a first life 1.5 to 2 MB, the first picture under 1 MB. Today's code is 1,828 KB (569 KB packed with page and css); about 470 KB of it (114 packed) can go at the end.

Not done: no browser was started, no line of the game was changed, no telephone was measured, nobody but me has read the parcels.
