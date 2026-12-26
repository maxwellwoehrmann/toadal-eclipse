# How the new look gets into the game (plan, 25 December; waits for the owner's choice of one of three looks)

Every toad in the game, in the pond, in the shop and on every card, goes through ONE function: drawToad(c, id, x, y, size, pose, dpr, z, side) in js/toads.js (about 25 callers). If that function draws the new animals, the whole game has them. Nothing else about the game has to change: seats, tongues, hats, taps and reflections stay.

## What drawToad needs of every animal
- body: painted once per size and kept (bodySprite). Two versions: mouth shut (the mouth line is part of the picture) and without it.
- pose.open 0..1 (mouth), pose.puff 0..1 (throat), pose.look {x,y} -1..1 (pupils; pose.looks one per eye), pose.blink 0..1 (lids; pose.wink one per eye), pose.wide / pose.awake (lids up), pose.gulp with pose.side (an eye sinks into the head and pushes the fly down), pose.cheeks, pose.wings (the last of the fly between the lips), pose.full (belly), pose.warts, pose.hats, pose.lift, pose.dangle (legs in the air), pose.squash, pose.lean, pose.flip, pose.glow, pose.helm (clawed frog's bowl).
- mouthPoint(id): where the tongue starts. LOOKS[id].eye, .mouth, .hatY, .scale: also read by moments.js (the eyebrow), hats.js, answers-*.js, arrivals.js.
- z / side: evening, night, lamp and depth come from TE.light.lit(key, picture, z, lamp, ...), which recolours a finished picture and keeps it until the light changes. It works on any picture, also on painted ones.

## How it gets there without a single slow frame
1. The artist's code paints every part ahead of time, on this machine, large (hero 900 px, others 512 px), into sheets: body; head with the mouth at 0, .2, .4, .6, .8, 1; eyeball; pupil; lid at 0 .. 1 in six steps; throat at 0 .. 1 in six steps. Anchors go into one small JSON per kind.
2. The sheets are saved as WebP (about 40 to 120 KB per animal, to be measured) in art/, loaded when the game starts, with the old drawing as a stand-in until they are there. First the seven kinds of the first life, the others after that.
3. In the game nothing is painted by brush: drawImage only. Measure against the old drawing with proto/propcost.js: it must not cost more than today (a whole toad: 3 to 4 ms in this slow software browser).
4. The pond itself (sky in rings, trees, bank, pads, reeds, Moon) is painted ahead in the same way, in layers, for day, evening and night, and the layers are blended.
5. The phone gets sheets of half the size.

## Order of work, each step shown to the owner in a small lookbook
a. the hero alone in the running game (idle, blink, look, lick, gulp, burp), b. the six others of the first life, c. pond and Moon, d. flies, shop pictures, letters, e. the other eight kinds, bodies, hats, visitors, ponds.
