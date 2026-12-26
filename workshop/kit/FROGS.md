# Toadal Eclipse: redrawing the frogs

Read BRIEF.md first (house rules, code layout, tools; "Where to work" is replaced by your task). This is about js/toads.js.

## The owner's words
"We don't like the animation of the mouth and tongue. The asset itself for the mouth doesn't quite make sense. It doesn't look like the tongue is
protruding from the mouth when we're going to lick things. And honestly, in general, some of the frogs don't really look like frogs. Like the
proportions of them don't make sense. The purple frog's head doesn't quite make sense. You should pull up real references for actual frogs and use
them to generate the images and make sure everything is kind of proportional and relatively sensible. And then also looks cool and is fun. But also all in
the same art style. Yeah, everything needs to be in the same art style. ... procedural, but within the realms of possibility and not get too ridiculous.
And same thing with the Giga frogs as well. Make no mistakes."

## What is wrong now (look at ../shots/frogs-now.png, large)
- The open mouth is an oval stuck in the middle of the face. The smile disappears, no jaw moves, and the tongue starts in the middle of nowhere.
- They sit like teddy bears: a head on a neck on a narrow body, arms hanging down in front of the tummy, hands together, feet out sideways.
- Most of them are one frog in another colour. The purple frog has a tiny hooded head with a beak. The Surinam toad is a potato with hands.

## What real frogs are like (study the photographs, measure, and correct this list if they say otherwise)
- No neck: the head is as wide as the body behind it, or nearly, and runs straight into it.
- The mouth is a line that runs the whole width of the head, from corner to corner, to below or behind the eyes. When it opens, the lower jaw drops and the
  head tips back; the opening is as wide as the head. There are no teeth to be seen and no lips to speak of, only an edge.
- The tongue is attached at the FRONT of the lower jaw and flips out over the lower lip: wide where it starts, soft, sticky at the end.
- A calling frog keeps its mouth SHUT and blows up its throat (or a sac under it). So singing is throats, not open mouths.
- Eyes sit high on the sides and stand out of the outline like domes, with a lid that belongs to the skin. When a frog swallows they sink in.
- Front legs: elbows out, hands turned in, FOUR fingers. Back legs: great folded thighs at the sides, knees up, long feet with FIVE toes, webs by kind.
- Every kind has a build of its own: a common toad is a low, wide, warty lump with swellings behind the eyes and copper eyes with a level pupil; a red-eyed tree frog
  is a slim thing with huge red eyes with an upright slit, long thin legs, orange hands with round pads, blue and cream sides; a bullfrog is a broad, flat
  head with an eardrum larger than its eye and a yellow throat; a purple frog is a smooth, swollen, dark purple ball with a small, narrow, pointed head at the front of
  it, tiny round eyes, a pale knob at the end of its snout, short strong digging arms.

## The photographs
/tmp/claude-0/s/994539699558/scratchpad/refs/inat/val/*_<Genus>_<species>/*.jpg (ten each, look at every one of your kind with the Read tool, single and large), and contact
sheets in refs/sheets/*.png. refs/sheet.py makes more. More kinds may appear in refs/wiki/<kind>/ while you work. They are for study only: nothing of them goes into the game.
There: Bufo_bufo and Bufo_spinosus (common), Pseudacris_crucifer (peeper), Agalychnis_callidryas (redeye), Lithobates_catesbeianus (bullfrog), Dendrobates_auratus (a cousin of
our dart frog, Dendrobates tinctorius "azureus"), Lithobates_sylvaticus (wood), Rhinella_marina (cane), Scaphiopus_couchii (spadefoot), Xenopus_laevis (clawed), Polypedates and
Kurixalus (cousins of the flying frog), Ranoidea_caerulea and Hyla_* (tree frogs), Kaloula_pulchra (round diggers), Bufotes_viridis (green toad, a cousin of the hero).

## What must stay the same (dozens of files rely on it)
- Seen from the front, sitting, symmetrical, (0,0) on the ground under it, up is negative, an ordinary toad about 120 to 150 wide and 100 tall. The picture box is
  BOX = { x: -110, y: -125, w: 220, h: 170 }.
- TE.toads = { LOOKS, HATS, HAT_TALL, drawToad, eye, bodySprite, mouthPoint, cache } with the same arguments. LOOKS[id] keeps scale, skin, dark, light, belly, ink, throat, hand,
  eye { x, y, r, iris, pupil: h|v|round|none, lid }, mouth { x, y, dip, curl } or null, torso, head (half outlines, first point on the middle line), sac, throatMax, own, custom, hatY,
  and stays plain data: light.js, mirror.js, lives.js, finale.js, hands.js, answers-you.js, answers-hats.js, icons-*.js read them (grep LOOKS). You may change every value and add fields.
- The eyes are drawn live, two of them at (+-eye.x, eye.y), so they can look, blink and sink; hats sit on top of the head (hatY or the highest point between the eyes);
  every pose keeps working: look, looks, blink, wink, wide, open, puff, gulp, side, cheeks, squash, lean, flip, dangle (picked up: the back legs hang), full 0..5 (fatter), glow, warts (one per achievement, always
  in the same places), wings, hats, lift, helm (the clawed frog's helmet comes off), tongue (its colour).
- Still parts are painted once per size and stamped; live parts are cheap. Forty-six of them at once on a phone.
- LOOKS.moon, LOOKS.golden and LOOKS.you ("you", the hero, not any species: a likeable olive-green toad with golden eyes, the face of the game) exist too.
- js/variants.js makes new looks from LOOKS[kind] with other colours and a field genes: { c, p, a, x, e, z, s } (see X.GENOME in js/rares.js: patterns, coloured parts, skin and build that occur in nature). So paint
  from the colours in the look, never from fixed ones, and give the painter a place to put a pattern on back, head, legs and belly (a hook that is called with the clip of each part, and the part's
  name), to colour hands, sides, thighs, belly, lips and throat, and to add warts, spines, fringes, a longer nose, small horns over the eyes, hair, moss.

## New: the strike
When it licks, the whole animal does it. Suggested, improve on it: pose.strike 0..1 (how far into it) and pose.aim (where to, in radians from straight up, minus is left). The head tips back towards
the fly and turns to it, the lower jaw stays, the mouth opens as wide as the head, so that from the front one looks at the chin with the open mouth above it: the lower lip in front, the dark
pink inside, the upper jaw behind it, the eyes to the sides, half shut. The tongue comes from the front of the lower jaw INSIDE the mouth, over the lower lip, wide at the root, and it must be
impossible to mistake where it comes from, for flies above, beside, below and very near. For that somebody must be able to draw the tongue between the back and the front of the mouth:
  TE.toads.mouthAt(id, pose) -> { x, y } where the tongue starts, in the toad's own units, in that pose
  TE.toads.drawJaw(c, id, x, y, size, pose, dpr, z, side) paints again whatever is in front of the tongue (the lower lip and chin). scene.js calls it after the tongue has been drawn.
js/scene.js shoot(), stepTongue(), drawTongue(), tonguePath(), drawLong() (the long tongue you hold), mouthOf(), put() are yours to change for this. A small dip before it, the snap, the ride home,
the mouth closing over the fly, the eyes sinking in to swallow: that is the most repeated moment in the whole game, thousands of times an evening. It has to feel wonderful and be over in a third of a second.
pose.open (0..1) without strike is an ordinary open mouth (surprise, yawning, singing in the old version): the jaw drops, the mouth line opens from corner to corner.

## One art style
The rest of the pond stays as it is (look at screenshots): flat shapes, a dark outline in each animal's own ink, soft two-tone shading with light from above, a small highlight, evening colours. Same line weight, same way
of drawing eyes, hands, toes, folds and warts for every kind. Real build, real markings, real colours, simplified by somebody who loves them; a little humour in the lids and the corners of the mouth, never
in the anatomy. They must read at 40 px (a crowd on a phone), at 100 px and at 500 px.

## More photographs (all kinds, 24 of the best each)
refs/wiki/<kind>/*.jpg for purple, surinam, goliath, flying, glass, axolotl, dart, clawed, common, peeper, redeye, bullfrog, wood, cane, spadefoot, you (green toad); contact sheets refs/sheets/w-<kind>.png.
Purple from the front: 06, 14, 18, 21. Flying frog from the front: 08, 11, 16. Glass frog from the front: 04, 30. Bullfrog from the front: refs/wiki/x-forms/10.jpg.
Rare forms in nature: refs/wiki/x-forms (blue, albino, yellow, piebald true frogs), x-mossy, x-horned (03, 04 from the front), x-pacman, x-starry, x-falseeyes, x-firebelly, x-whitelip, x-hairy, x-titicaca, x-nosed3 (Darwin's frog),
x-reedfrog, x-treehole (milk frog, marbled).
