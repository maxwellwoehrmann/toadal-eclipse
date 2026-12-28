# A menu for the title: brief for whoever draws one

What the owner asked for, in their words: "on every load-in when the player opens the game to have a title page with "new game" if it's a fresh save or "continue" if theres an existing save. Underneath also add a settings button and a guide option. Keep same paper cutout artstyle. I want the player toad sleeping on a lily pad [..] and I want it to wake up once the player hits either "new game" or "continue". There should be a fly on the toad that flies away once the toad wakes up. [..] Give me five different options for what the menu UI might look like design-wise."

So there are five, each by somebody else, at the same time. The owner looks at them and chooses one. **Yours has to be so good and so much its own thing that it could be the one.** Not a variation of a row of buttons.

## What is there already
`js/title.js`: he is asleep on his pad with a fly on his nose, wakes one eye at a time, the fly leaves and can be caught. Read its first comment: that is the whole contract (`TE.title.looks.<name>` with `dress`, `hero`, `under`, `over`, `step`, `leave`). You do not change it. `workshop/title/plain/look.js` is the smallest possible look.

## Where yours goes: `workshop/title/<name>/`, and nowhere else
- `look.js` (plain script, one IIFE, registers `TE.title.looks.<name>`), `look.css` if you need it (every selector begins with `#title`).
- Drawings: `thing.js` with `KIT.thing(..)`, in the paper look, baked into sheets of your own: `cd workshop/paper/kit && node bake.js ../../title/<name>/bake.json --with ../../title/<name>/thing.js --out ../../title/<name>/out --name title-<name>`; a list as in `workshop/paper/bake/drinks.json`. Ids begin with `title.<name>.` or so. px in the list: how large it is on the largest ordinary screen (sheets have it 2 and 3 times as fine). Draw them with `TE.sheets.draw(c, id, x, y, size, { units: 100, z: 'hero', u: x / W })` (js/sheets.js), after `TE.sheets.want('title-<name>')`, or it is never fetched; `draw` is false until it is there.
- Do not touch any other file. Do not commit, do not push, do not publish anything, do not stop anybody else's programs.

## The look
- Read `workshop/paper/PAPER.md` (all of its rules, and the list of what went wrong before) and look at `workshop/art/paper/screen.png` and `workshop/title/base.png` first. Painted paper, cut with scissors, layers with small hard shadows. No outlines, no gradients that look like CSS, no gloss, no glow, no blur, no rounded rectangles with a border. If it looks like a web page with buttons on it, it is wrong.
- Letters are cut out of paper as well. On the canvas: `TE.cut.title` (js/paper-page.js) has set the name of the game before; look at what it does. Otherwise `TE.cut.text(c, x, y, text, z, col, {})`. In the page: `class="cut"` with `text-shadow: var(--cut)`, `font-family: var(--fat)`, and the papers `--cut-cream`, `--cut-straw`, `--cut-gold` .. at the top of `css/paper.css`.
- Pink is only ever a tongue (or a price). Gold only what is rare, large or royal.
- Words: exactly `New game` or `Continue`, `Settings`, `Guide`, and the name of the game, `Toadal Eclipse`, which has to be on it somewhere, large, in the way of your design. No other text.
- The first of the three is the one that matters: larger, or nearer, or first. The other two are underneath or behind it in rank.

## It has to work
- 1280x800, 1920x1080 and a phone held upright, 390x844. On a phone the pond is tall and narrow (he is small, there is much sky and much water). Nothing off the edge, nothing over his face or the fly, everything readable at a glance; what is pressed is at least 44 px high.
- Real `<button data-id="play|settings|guide">` elements inside the box, with a name for a screen reader, in this order, reachable with Tab, with a focus one can see; if the letters are painted on the canvas, clear buttons lie exactly over them (keep them there when the window changes its size). `data-id` is needed for `shot.js`.
- Something small answers the pointer (hover, focus and press), in the way of your design, and the whole of it is alive a little while nobody does anything. With `V.calm` nothing moves except to be answered.
- `leave()`: it goes in `TE.title.GO` seconds, in a way that belongs to it, and has gone when he looks about.
- Any body may be asleep there: at least check `you`, `surinam` (lies flat and wide), `goliath` (wide), `flying` (tall) and one with a tall hat (save `late` has a top hat).
- Fast: nothing heavy in a frame. What does not change is painted once and copied. No getImageData, no filter, no blur.
- The canvas is `V.cv`; `V.W`, `V.H` its size in px, `V.U` the unit every size is a share of, `V.t` the time, `V.hero` { x, y, size }: his feet are at x, y and 100 of his units are `size`. `V.hz * V.H` is where the water begins, `V.moon` { x, y, r } the Moon (js/chase.js has how to get px out of it).

## How to look at it
    node workshop/title/preview.js <scratch folder> <name>
    node workshop/title/shot.js <scratch folder> 1280x800 <out> new - <name> 250,500,1500
    node workshop/title/shot.js <scratch folder> 390x844@2 <out> late redeye <name> 250,500,1500
    node workshop/title/shot.js <scratch folder> 1280x800 <out> late surinam <name> 250
Look at the pictures yourself (Read shows a picture), at the whole and at a part of it enlarged. Be hard on it: would you hang it on a wall? Can one read it in half a second? Does it look like the rest of the game, or stuck on top? Three or four rounds of that, and then stop: a finished good one is wanted, not a perfect one.
Five of you share a machine with four cores: one browser at a time, no command longer than a minute, no loops that wait.

## What to hand in
At most ten lines: what it is, what moves, what is not good yet. And in `workshop/title/<name>/shots/`: `computer-new.png` (1280x800, new), `computer-late.png` (1280x800, save late), `phone-new.png` and `phone-late.png` (390x844@2), all of them asleep, and `leave.png` (about 250 ms after pressing).
