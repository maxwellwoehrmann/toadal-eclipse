# Toadal Eclipse: finding its own look

An idle game about toads and frogs, dry British humour, everything happens at one pond while a very large Moon slowly comes nearer. You are the big toad in the middle; you click flies; your family sits
around you. The owner has rejected every drawing so far. Read their words before you touch anything.

## The owner, in order
- about the first drawings: "some of the frogs don't really look like frogs", "the proportions of them don't make sense", "it doesn't look like the tongue is protruding from the mouth". "pull up real references for actual frogs",
  "relatively sensible. And then also looks cool and is fun. But also all in the same art style."
- "no rush, i want quality over urgency"
- about smoother flat drawings: "all of the art options are kind of lackluster, maybe we need to rethink the art engine"
- about a sculpted toad rendered natural, as clay, and with a painted finish: "i like painted the most. but the whole thing should be like a painting. the individual frogs shouldnt feel too standout. it should feel like one big
  canvas. and it cant be laggy, thats critical"
- about a whole scene made from those 3D models with a paint filter: "im not sure i like this. can we try some other 2d options [...] theyre too blurry and uncanny valley. theres something fun and comical about the current cartoon 2d.
  i dont want to lose that, but i need better precision in terms of the frogs that we have"
- about clean cartoon frogs, a dark even outline, flat bright colour, one crescent of shade, every frog the same template in another colour: "arent cutting it for me at all", "something still feels off and vibecoded about this, uncanny
  valley style", "it's not been looking like something a real game designer would publish. it needs to have it's own style but also derived from what works"
- about mouths: "theres something a little bit off on the mouths. it could be better. use other frog games as reference for what makes sense"

## What that adds up to
YES: crisp. Funny because they are so serious. One picture, one light, one palette, frogs sitting IN it. True animals, simplified by somebody who has looked at them. A look that somebody could name after seeing one screenshot.
NO: anything blurry, glossy or rendered. Emoji, stickers, clip art. An even dark outline round flat bright colours. Perfect mirror symmetry. The same body recoloured. Soft gradients and little white highlights on everything. Every detail
equally loud. Two ridges for a mouth. Eyes like balls glued on top. Thin sticks for limbs with too many little fingers. A flat mint background.

## What published games and good illustrators do (look at the pictures yourself: ../refs/art/steam, ../refs/art/pub, ../refs/art/old, ../refs/art/potter, ../refs/games/_mon.png and _box.png)
1. One bold idea per animal, readable as a silhouette: a square, a potato, a pair of enormous eyes. Then three or four true details, not thirty.
2. A handful of colours for the whole screen, close together, and one loud one (Cult of the Lamb: greys and red). The frogs are made of the same colours as the pond.
3. Values first. Squint: the picture falls into three or four big masses, and you see at once where to look.
4. One light with a direction. Something is lost in the dark, something catches the light.
5. A hand made it: edges wobble, pressure changes, shapes do not quite close, left is not right, rows of marks follow the form. But it is SURE of itself: big confident shapes, no scribble.
6. Attitude: a gesture, a tilt, a look at something. Deadpan is a matter of eyelids and of doing nothing at all.
7. Mouth: shut, it is ONE line, cheek to cheek, low on the head, and the pale jaw begins right at it. Open, the corners stay where they are and it becomes one simple bowl: one dark colour, one broad tongue that starts right behind the
   lower lip in the middle and comes out over it, thick, with a soft round end. The eyes stay as unimpressed as before.
8. Build: head and body are one mass, no neck. Eyes sunk into the head, a third to half as high as the head. Limbs short and sturdy at the top; big simple feet; three or four fat toes are enough where the real one has five.
animals/<kind>.md has, for every kind, the three shapes, the five things that make it itself, and measurements. Those five must survive. ../refs/boards/<kind>.png are the photographs, ../refs/boards/strike.png is the tongue shot.

## The picture to make: the first life, because that is what sells the game
The owner's latest words: "let's focus on phase one", "phase one being fun off-rip to be playable and marketable", early lives are about "get more flies!". So this is the screenshot on the store page, and what somebody sees in the first
quarter of an hour. It has to make a stranger stop scrolling, smile, and want to press something.
840 x 800 css px (draw it twice as large), the pond panel; the shop beside it is not part of this. layout.json, key "desk-mid", has the real seating plan of a first life: [kind, x, y of the seat on the water, size]; "hero" is you. A frog of
size 100 is about 100 px high without its feet. Kinds in it: you, common toads, spring peepers, red-eyed tree frogs, bullfrogs, dart frogs, Surinam toads. You may move the small ones a little and leave out a few if the picture gets better, but it must
stay playable: you in the middle, everybody else around, air above for the flies.
Horizon: the far bank's foot at 0.55 of the height. The Moon at (0.79, 0.22), radius 0.10 of the width. Trees behind the bank between y = 230 and 400, one cow on the bank, a porch light, reeds in both front corners, lily pads under everybody.
12 to 20 flies of about 50 px in the air: they are what one clicks and what one collects, so they are seen at once and look worth catching. One of them is being caught right now: your tongue is out. Top left the count, "24,180 flies" and under
it "312 a second", in letters that belong to the picture. Top right two round buttons (sound, menu).
It is evening. Later the same picture is needed by day and at night, so think in lights, not in fixed colours.

## How it is made
There is no image generator here. Everything is drawn by code that you write, and that is fine: shapes with hand-made edges, brush marks, stamps, texture, cut paper, whatever you build. Work at 2 x size and look at your work at 1 x.
Canvas 2D in Chromium through Playwright, or Python (../studio/env/bin/python has numpy, scipy, scikit-image, opencv, Pillow, Blender), or both. ../studio/ink/pen.js and frogs2d.js hold curve and line tools and first body shapes
(rejected as drawings: use the tools, not the look). ../studio/paint/brush.js has bristle brushes.
In the game everything will be painted ahead of time into pictures and only moved about, so do not worry about the time your painting takes, only that nothing needs repainting in every frame.
