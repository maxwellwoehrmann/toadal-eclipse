# PAPER: how this game looks, and how you cut for it

The owner chose this picture: `/tmp/claude-0/s/994539699558/scratchpad/art/paper/screen.png`. Open it before you read on. About twenty people cut the rest; it has to look like one hand.
Everything below lives in `/tmp/claude-0/s/994539699558/scratchpad/paper/`. The crops are in `ref/`.

## The look in ten sentences
1. Everything is cut out of painted paper with scissors and laid on other paper; there are no lines, only pieces.
2. What separates two pieces is the cut edge that catches the light (upper right) and one hard short shadow (lower left).
3. A dark line exists only where a knife went through: a lid, a mouth, a nostril, a seam.
4. There is one lamp, the Moon at the upper right: a round thing gets two or three flat planes of ONE paint, dark at the lower left, light at the upper right, with a cut border between them.
5. The higher a thing lies, the longer its shadow; nothing is ever blurred, faded or shiny.
6. The paints are few, matt and a little dirty; pink is only for tongues and prices, gold only for the rare, the large and the royal.
7. Nothing is mirrored and nothing is cut twice: left is never right, two trees are two trees.
8. Few pieces, one idea; if it does not read as a black shape, no detail will save it.
9. Everybody is serious: mouths are flat, lids are half down, nobody looks at you to see whether you laughed.
10. It is funny because of what happens, never because of a face that is being funny.

## Start here (five minutes)
```
cd /tmp/claude-0/s/994539699558/scratchpad/paper/kit
node sheet.js kettle,cow,house /tmp/claude-0/s/994539699558/scratchpad/paper/tmp/me.png --with example.js --check     # open the picture with the Read tool
```
Copy `kit/example.js` (a kettle, 14 lines) to `things/<yourname>.js`, rename the thing, cut. Files in `things/` are loaded by themselves; one that breaks is reported and left out. No browser is needed.
Do not change anything in `kit/cut/`: that is the approved picture. (`node workshop/paper/kit/workshop/approved.js` proves that it still is.)
Look at `ref/1-piece.png` to `ref/12-not-so-but-so.png` once, in that order. Then read `kit/cut/parts.js`: a duck, a stork, a hand, a crown.

## 1. Pieces, not lines  (`ref/1-piece.png`, `ref/12-not-so-but-so.png`)
- `h.piece(points, colour, { v, lift })` is one piece of paper. Points: `[x, y]` on a curve, `[x, y, 1]` a sharp corner. Give FEW points (6 to 14); the scissors make the edge.
- Build from the back to the front. What lies behind goes on under what lies in front; never butt two pieces edge to edge.
- A limb and its fingers are one piece, cut in one go: `sheet(arm(line, widths), fingers(..))`.
- A mark that has no height (stripe, patch, window, spot) is paint on a piece: `h.on(P, () => h.flat(points, colour))`. It ends where the piece ends.
- A thin thing (rope, stalk, whisker) is a strip: `h.piece(band(line, [w0, w1, w2]), ..)`. A hoop is `ring(line, w)`, a hole is `cutout(outline, hole)`.
- No strip of dark paper round a shape, not even "a thin one, for contrast". If it does not stand out, change its paint or what lies behind it.

## 2. Where a knife may cut  (`ref/3-slits.png`)
- `h.slit(line, width)`: thin at both ends, widest in the middle. Black (`#0c181b`) for lids, mouth, nostrils; in a darker tone of its own paper (`{ col }`) for a seam, a fold, a vein, the crease of a tongue.
- Width on something 100 px large: mouth 2 to 3, lid 2, seam or fold 1.2 to 1.6. Never under 1 px on the screen.
- At most five cuts on a thing. A cut needs paper round it: it never runs through the air and never along an edge.

## 3. How a piece ends  (`ref/9-edges.png`)
- Scissors, short nearly straight bites: that is the default. A large round thing takes more bites: `{ turn: 13, soft: 0.4 }`. Tiny things: `{ cut: 0 }`.
- Torn (`{ torn: 0.8 }`): only dusk, clouds, and one tree. Nothing that somebody made, nothing alive.
- Leaves have their own scissors: `TREES.leafy` (bites), `TREES.needles` (pine), `TREES.flames` (poplar).
- Strips and slivers of light run out to a point at both ends. No square ends, no edge that looks ruled for longer than a third of the thing (houses may).

## 4. Planes and light  (`ref/2-planes.png`)
- `v` is the plane: -1 turned right away from the Moon, 0 neutral, 1 facing her. Same colour, another `v`. Usual: middle 0 to 0.3, dark side 0.4 lower, light side 0.4 higher.
- The dark plane covers a quarter to a third at the LOWER LEFT, the light one a narrow strip at the UPPER RIGHT. Under 45 px one plane, under 100 px two, above that three. Flat things (a roof, a sign) have one.
- Parts on the left of an animal are darker as a whole (`v` -0.4) than those on the right (0.2).
- Pale paper turned away gets warm, not grey: lily `#d9cba0`, cream `#d2bc85`, belly `#baa96c`.
- Four lights: `evening` (the approved one), `day`, `night`, `lamp` (indoors, for the shop). You never paint for a light; you only look at all of them.

## 5. The length of the shadow  (`ref/4-shadow.png`)
| lies | `lift` | who |
|---|---|---|
| on the horizon | 0.8 to 1.4 | hills, trees, bank, grass |
| part of a thing | 1 to 2.6 | an arm on a belly, a lid on a pot, a petal |
| a head on a body | 2.8 to 3.6 | also a roof, a sign, a card in the shop |
| in the air | `h.cast(..)`, 5 to 10 px | flies, falling things: one shadow for all of it |
| high up | 9 to 15, wide at the tip | the end of the tongue |

`lift` and `edge` are px of a thing 100 px large; the kit makes them a little shorter for small ones and longer for large ones. Do not scale them yourself. Whoever stands on something also throws a flat dark oval on it: `h.flat(ell(x - 5, y + 3, w, w * 0.13), '#06151b', { a: 0.34, tk: 0 })`.

## 6. The grain
`tex` is the paper, `tk` how much one sees of it. It is felt, not seen: if you notice it before the thing, halve it.
| paper | `tex` | `tk` |
|---|---|---|
| skin, cloth, wood, most things | brush | 0.6 (default) |
| pale: belly, Moon, wings, letters, plates | chalk | 0.4 to 0.7 |
| foliage | sponge | 0.8 |
| sky, water, cards | roll, `grain: 0` (strokes lie level) | 0.4 to 0.8 |
| dabs, eyes, black paper | brush | 0 to 0.2 |

## 7. The paints  (`ref/11-paints.png`)
- Use those on the sheet, five to seven for one thing. In code: `COLOURS` and `CONVERT.PAINTS`; `CONVERT.paint([r, g, b])` gives the nearest one.
- **Pink `#ff5c7c`: tongues and prices. Nothing else, not even a pig.** Noses, udders, ears: `#d0a383`, `#c98d7e`. What used to be pink becomes red or clay.
- **Gold `#efb137`: rare, very large or royal; also a lit window, an egg yolk, his own eyes.** Ordinary yellow is straw `#d8c27c` or sand `#d0a067`.
- Black is never paint: it is bare paper (pupil, nostril, cut) or soot `#26333f` and `#12202a` for things that are black. White is lily `#f4eedb`, never `#fff`.
- Red `#c93d26` is loud: fly's eyes, one hat, one roof. Two red things in one picture fight.
- Pale things vanish on the pale paper of the shop. There every picture lies on a card of evening water (`card@1` to `card@4`); the look tool shows it.

## 8. Eyes, lids, mouths, hands, feet
**Frogs** (`ref/5-eyes-frogs.png`, `ref/8-hands.png`)
- The eye is a hole in the head with coloured paper under it: `PARTS.goldeye(h, skin, x, y, r, { lid, look })`. Gold for him and the bullfrog, copper and small for toads, a red ball with an upright slit for tree frogs, a black ball for dart frogs (the only eye with a light in it, a small slit window). The pupil is a lying oval.
- The lid is the skin of the head. It covers the upper third, one cut along its lower edge, level or falling towards the nose. Shut: a cushion and one line that HANGS.
- Shut mouth: one cut from cheek to cheek, 0.9 of the head wide, low down, its ends a touch lower. Under it a thread of pale lip, then the lower jaw, a piece of its own and a step darker. Never a second line that could be a mouth.
- Open mouth: the upper lip stays a flat bar; only the jaw drops, from the same two corners. One dark bowl. The tongue starts behind the lower lip in the middle and has a crease.
- Four fingers in front, thick, one piece with the arm. Tips tell the kind: round (toads), coins (tree frogs), little axes (dart frogs), stars (Surinam). `fingers(x, y, list, 'blunt' | 'disc' | 'axe' | 'star' | 'bead')`.
- You need a frog? They are cut: `you`, `common0`-`3`, `peeper0`-`2`, `redeye0`-`2`, `dart0`-`2`, `bull0`-`1`, `surinam0`. Only their heads: `you.head`, `common0.head`, `peeper1.head` .. Borrow, never redraw.

**Flies** (`ref/6-flies.png`): two red half balls that take up the whole face, each under a dark cap. `FLYPARTS.eye(h, x, y, r, [outside, inside])`: where the cap hangs low (0.2), it is cross; outside high (-0.4), inside low is the family look. Snout: a short black trunk. Wings: lily petals from one root with two grey cuts, `FLYPARTS.wing`. Legs: black strips with a knee that is a corner, 5 of 100 thick, `FLYPARTS.leg`. A house with these eyes and wings is a housefly; nothing else is needed.

**Everybody else** (`ref/7-others.png`): small eyes. `PARTS.bead(h, x, y, r, { on, lid })`: a dab of black paper 2 to 3 of 100 large; on dark fur a pale disc under it; a cut over it that hangs at one end is the whole expression. No whites, no lashes, no lights.
- Beaks are two pieces, the upper over the lower, and the cut between them falls a little at the end: `PARTS.beak`. Muzzles are one pale piece laid on, two dabs.
- Hoofed legs: straight strips with a dark end, the far pair darker and shorter. Water birds: `PARTS.web`. Waders: thin strips with a knot for a knee, three toes.
- A person is a hand and a sleeve, never a face. Hand: palm and four fingers one piece, cuts between the fingers, thumb a piece on top, cuff, sleeve (`hand`). Nails are paint, no gleam.
- Large things with a face (Moon, sun, house): `PARTS.awning`, a slot with a folded half disc over it, and a short flat mouth.

## 9. Small things: the 34 px rules  (`ref/10-small.png`)
The shop shows most pictures at 32 to 42 px on a telephone. Cut for that size first, then add for the large one. In the code: `const far = h.px < 50`.
- One thing and a half: the thing, and half of a second one. Three animals are nobody.
- At most 7 pieces. No piece under 4 px, no strip under 2 px, no cut under 1.1 px, at most 3 cuts.
- Eyes a third larger, legs and handles half as thick again, planes one or two, no warts, ribs, veins or toes.
- Cut off what does not fit: a head instead of a toad, the front half of a cow. Fill the square: 90% of its longer side.
- 45 to 90 px: two planes, no detail under 2 px. Over 90 px: everything.

## 10. Funny
- The joke is the situation, told with a straight face: a fly on a toad's head, and the toad has not moved, but his eyes know.
- Lids and doing nothing are the acting. A brow, a tilt of 5 degrees, a look to the side. No sweat drops, stars, hearts, wavy lines, blushes, tongues out for fun.
- Nobody smiles, nobody winks, nobody looks into the camera to share the joke. Not cute: no big heads on small bodies, no round shining eyes, no little feet together.
- Things may have an opinion (a kettle that has been waiting), but only by how they stand.
- If you want to explain it with a second thing, take the second thing away.

## 11. Never again: what was criticised in four rounds
**It was not paper:** a dark painting that swallowed the toad, heavy black, a rash of warts; at phone size flat vector drawing with grain; one drop shadow at one distance under a hand, a cloud and a tree ("a layer effect"); rings round a moon like stock paper-cut art.
**The same twice:** two dart frogs with the same head; patches in pairs left and right; one tuft of grass six times; every tree a ball with the same pale crescent; two bent reeds flipped into both corners ("half-sunk tyres"); fifteen flies from four drawings, one size, evenly strewn ("wallpaper", "cherries with petals").
**Ruled:** a tongue with two straight edges and a square end ("a plank", "a sticking plaster"); light on water with square ends ("chips", "wood splinters"); a body cut off level between the hands.
**The tongue:** any fold round what it holds is a bun, a mitten, a slipper; a pale tip is a fingernail or a hoof; a level end is a goose's head on a neck; without a crease it is a sock. It covered an eye and a corner of the mouth; the eye beside it needs air.
**The catch:** the fly behind the tongue; white wings on the cream Moon, so that she had a moustache and a red nose.
**Mouths:** jaw and belly in one ("a bag with a hole", "an apron"); a dark wedge near the eye read as a second open mouth; even light rims become a smile; the open mouth is a slice of melon as soon as its rim is even.
**Bodies nobody could read:** a frog on a reed, all straps, whose orange thing is which hand; hands together between the legs ("needs the toilet"); a purple toad lying down ("a stone, a piece of liver"); a swimmer ("a crocodile, or two animals"); a sleeper on another one's head ("a beret"); a throat bag ("a cabbage"); holes on a back that make people shudder.
**Small parts that became something else:** straps on a chest are dungarees, dashes under a mouth are tears, two wings hanging evenly are a bow tie, one nostril alone is a mole, brows that float are slugs, a dark ring for a mouth is a pig's snout, legs up is dead, fleshy lids are uncanny (fold paper instead), ear discs are headphones.
**Lost at 390 px:** violet bodies on teal, legs of one pixel, pads in the colour of the water, whatever sat where a letter should be.
**Leftovers:** boxes, rhombs and patches on the far shore that nobody could name; an edge of the sky that ran exactly into a brow; a hand with another animal's fingers; paper whose grain jumps between two frames.
**From the owner, about everything before:** outlines round flat bright colours, "vibecoded", emoji, stickers, gloss, blur, thin sticks with too many fingers, eyes like balls glued on top.

## 12. Before you hand it in
1. `node sheet.js yours,cow,common0 out.png --check`. Look at the 34 px ones FIRST. Two approved things always stand beside yours: would somebody pick out yours?
2. `--on evening,black`: is it still what it is as a black shape? Say aloud three wrong things it could be. If one is easy, change the outline.
3. Look at it upside down: any second mouth, any smile, any face where none should be? Look at every place where two edges touch or run on in one line.
4. The word test: cover your own knowledge. A stranger has one second.
5. The checker counts pink, gold, paints, pieces too small, mirrored outlines, and whether the edge stands out on all three grounds. "Hard to see" on the bare shop paper is allowed for pale things, because there they lie on a card.
6. `node bake.js yours:68 --out .. --name ..` says KB and ms. Usual: 2 KB at 34 px, 3 to 4 KB at 68 px, 15 to 40 ms.
If it moves: `frames: [{..}, {..}]` in `KIT.thing` (or in the list for `bake.js`); a frame may carry `set: { shut: 1 }` for the hand. `patch: 1` keeps only what changes; use it only while the outline stays the same, for a patch cannot take anything away. Give every moving part a hand of its own (`h.at(x, y, 1, turn, { seed: 505 })`), or everything cut after it gets another edge and other grain, and it flickers.

## 13. Old drawings that were converted
All old drawings stand in the register, converted: `old.ups.<id>`, `old.genes.<id>`, `old.marks.<id>`, `old.hats.<id>`, `old.flies.<id>`, `old.deliveries.<id>`. `trial/` shows each beside the old one. When one is nearly right, mend it instead of cutting it anew:
```
node convert.js --parts ups.hold                                    # says which part has which number, its old colour and its paint
KIT.fix('icon.up.hold', 'old.ups.hold', { drop: [6], paint: { 0: '#d0a067' }, after(h) { KIT.THINGS['fly.mite1'].draw(h.at(9, -9, 0.17, 12, { seed: 8 }), { high: 1.4 }); } });
KIT.old('garden.far', [0, 60, 390, 210], (c, TE, load) => { const A = TE.backdrop.ART.garden; A.far(c, 390, 200, 390, A.light.dusk); }, { unit: 1, warp: 0 });      // any other old function
```
For a whole scene give `unit: 1, warp: 0` and, for the place, its own paints: `paint: { '#7a7468': '#133039' }`. If the function is in a file that is not loaded: `load('ponds-a.js')` first. `trial/ponds-far.png` shows the far banks of all eight ponds.
**Cut these by hand:** the eight kinds of frog we have not cut (wood, cane, spadefoot, glass, flying, purple, goliath, clawed); ups: eyes, share1, croak1, croak4, cow3; genes: bodies, born, kaeru, rock, luck, uncle; marks: moon (take ours), cloud, andes, space80, round (little frogs of the old kind); hats: toad, fly; flies: butter, may, robber; deliveries: cow.walking.
The converter knows shapes, not meanings. In every other one look for: pale on pale, a black backing that stayed, two things that only their outlines held apart, a gold that is not rare, dots that say nothing at 34 px. All it cannot do is listed at the end of `kit/convert.js`.

## 14. The calls
```
KIT.thing(id, { foot, points, frames, patch, seed, coats }, (h, o) => ..)      KIT.paint(ctx, id, x, y, px, { light, flip, rot, arg, set })      KIT.sprite(id, { px, dpr, light })
const { ell, band, ring, cutout } = PAPERKIT, { arm, fingers, sheet } = LIMBS
h.piece(pts, col, { v 0, lift 2, edge .7, tex 'brush', tk .62, turn 23, soft .26, cut 1, torn 0, a 1 }) -> P      h.flat(..) the same without height      h.on(P, () => ..) inside P only
h.slit(line, w, { col, shine })      h.hole(pts, q => .., { deep, rim }) a window with something behind it      h.dab(x, y, rx, ry, turn, col, { v, lift }) one touch
h.at(x, y, size, turn, { flip, seed, far, gloom }) a hand working elsewhere      h.cast(fn, px, { r }) the shadow of a whole thing in the air      h.px how large it will be
PARTS.goldeye bead awning mouth beak web fold      FLYPARTS.eye wing leg belts stripe      KIN.limb warts spots mouth chin nose      TREES.leafy needles flames      KIT.word(h, x, y, height, text, col)
node sheet.js <ids> out.png [--with f.js] [--on evening,day,lamp,night,black] [--sizes 34,68,200] [--rows 6] [--dpr 2] [--check]
node bake.js <id:px,..|list.json> --out dir --name sheet [--with f.js] [--density 2,3] [--light evening] [--q 80,60]
sh finest.sh [kinds]        the third, finest sheet of a large animal, after castbake.js. Its places go to sheets/fine.<hash>.js and not into the table (tools/sheets.js), because no telephone reads them
```
