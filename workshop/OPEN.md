# Open findings, 26 December 2026

Each was found and tried by somebody who did not build the thing. Paths beginning with /tmp/claude-0/s/994539699558/scratchpad are `workshop/` (see setup.sh); pictures named there were left out of the repository.

## Part 1. Branch `first`, the new first fifteen minutes

**All eight are mended on `claude/wonderful-tesla-g16o6u`** and were looked at before and after, side by side. They stay here because each says what to look for.

Found on commit 2d823ed. All findings of the round before are mended.

### Right after the great burp he says it was worth 4 flies, and the run of 72 is gone (must fix)

- Steps: New game, any window. Catch flies and buy up to four toads. After the Moon scene, let "It is sitting on a daisy" stand for at least four seconds. Press Stretch, then take your hand off for four seconds to watch the eyebrow and the title. Go on catching.
- Seen: This comes from the last round of repairs. The great burp now waits for the eyebrow and the title. A run ends after 1.8 s without a catch, so it ends while you watch, and the small burp introduces itself late.
- 1280x800, real time: Stretch at 39.3 s, run lost at 41.4, great burp and "That was you." at 49.2, then at 51.7 "You have burped. It was worth 4 flies."
- 1366x650, real time: 39.0, 41.1, 48.7 and 51.2 s. The golden flies were just paying +45 and +80.
- Fast clock: 3 of 3 the same. On first1: 0 of 2.
- In two ordinary games the sentence came before the great burp, about five seconds after the small burp it belongs to.
- If you press Stretch sooner, the sentence is dropped but the run is still lost (2 of 2).
- Place: js/chase.js:342 stepTitle(); js/main.js:549 on('burp')
- Fix: 1. At the top of stepTitle(), after `const S`: `if (title !== null || S.flags.title === 1) TE.game.waitStreak();`
2. In main.js:549 give the voice options `until: () => !!S.flags.b_bigburp`.

Tried 4 times on the fast clock and once in real time: the run survives, and there is one burp and one sentence.

### From minute four or five the best buy lies below the edge of the window and nothing points to it (should fix)

- Steps: 1366x650. Play normally and buy what is in sight, without scrolling. Or load /tmp/claude-0/s/994539699558/scratchpad/work-play-desk2/saves/B1-0880-now.save and look at the shop, then scroll down.
- Seen: - At 14:40 with 2.1 million flies, in sight: Dart frog 807K for +4.4%. Below the edge: Bullfrog "15 more: twice as good, pond +85%, 1.63M".
- At 9:10, in sight: Bullfrog 17,097 for +8.7%. Below: +6.7% for 1,017 and +12% for 1,644.
- A whole first life at 1366x650 (fast clock, buying only what is in sight): for 368 of 688 s the best buy in the shop was a red line of 8% or more out of sight. Two red lines were pressed in the whole life, and the common toads stayed at 18 from 2:48 to the end.
- 1280x800 in real time: 218 of 696 s.
- The tab at the lower edge ignores kinds you already own as long as anything in sight can be paid for. A king's Choose button counts as well.
- Place: js/ui.js edges(), lines 2387 and 2397
- Fix: Let a red line that is worth something count like somebody new:
1. After `k` is declared: `deal = k === 'toad' && (worths['all ' + n.dataset.id] || {}).v >= 0.08 && n.querySelector('.until.now')`
2. `q = (deal || buy || n).getBoundingClientRect()`
3. In line 2397: `k === 'toad' ? deal || !n.matches('.known') : far === up`

Tried: the tab says "You can afford 1 below" in both saved ponds. In the same minute from the same save the first hidden line was bought after 4.6 s instead of 35.8 s. Not tried on a phone; add `innerWidth >= 640` if it should stay out there.

### At 6:34 the income halves in one second and nobody says why (should fix)

- Steps: Any first game with some red-eyed tree frogs. Play until 6:34, when the first night ends, and watch the line under the count.
- Seen: It happened in three of three games:
- 1366x650, real time: 492 to 230 a second.
- 1280x800, real time: 101,095 to 52,931. Three seconds earlier I had paid 1.08 million flies for "pond +31%", so it looked as if the purchase had done it.
- Fast clock: 24,787 to 12,175.

The sky has already been light for about ten seconds, so it does not look like the end of the night. Rain and the horse fly have a pill with a countdown under the count, but the night has none, although it is the largest effect of the first life. That it gives all toads a quarter more is said nowhere in the first life.
- Place: js/ui.js drawHud(), beside the line for the rain (1617)
- Fix: Add one line for the night: `if (D.night && D.total > 0) list.push({ id: 'night', q: { name: `Night: toads +${Math.round(25 * D.x('night.power'))}%${S.toads.redeye ? `, tree frogs ×${+(3 * D.x('redeye.night')).toFixed(1)}` : ''}`, fly: '' }, left: D.x('always.night') > 1 ? 0 : (0.96 - S.time) * X.DAY * D.x('night.len') });`

Tried: it counts down to the second in which the income falls.

### A calm newcomer is never introduced to Gerald (should fix)

- Steps: New game. First click after about three seconds, then one fly a second. Buy Reflex when it turns red. At about 0:27 the other flies leave for the Moon scene and the common toad has just turned red. Nothing else is there to do, so buy it.
- Seen: "This is Gerald. He was already on his way." is never said. Ten to twelve seconds later comes "Gerald has caught one. He says you can count it.", about somebody you have not heard of.
- Real time: 3 of 3 (1366x650 twice, 1280x800 once).
- Fast clock: 5 of 5 calm players, who bought him between 28.0 and 28.8 s.
- Quicker hands, who buy him before about 0:25, do hear it.

During the Moon scene his introduction loses its right to be said at once. Then his own silence holds it back, and after 4.5 s his first catch throws it away.
- Place: js/gerald.js:60 and :72
- Fix: 1. Line 60: `![TE.data.TOAD.common.hello, TE.text.SAY.daisy].some(TE.ui.telling)` instead of `!TE.ui.telling(TE.text.SAY.daisy)`.
2. Line 72: `due.told += TE.ui.telling(TE.data.TOAD.common.hello) ? 0 : dt`.

Tried 3 of 3: he is introduced, and catches his first fly three seconds later. Raising TURN instead fails tools/check.js.

### The window stays white until the font server has answered (should fix)

- Steps: Open the page while the answer to fonts.googleapis.com/css2 takes four seconds. I made the answer up on this machine; nothing was sent out.
- Seen: The first picture appears after 4.12 s, against 0.27 s when the answer comes at once. The live version does the same (4.14 s). In an office network that silently blocks Google, the visitor from the store page would look at white for as long as the browser waits.
- Place: index.html:10
- Fix: Give the stylesheet link `media="print" onload="this.media='all'"`. Tried with the same four seconds: first picture after 0.41 s, the right letters appear when they arrive, no errors.

### For a quick hand the plainest sentence of the opening is told twice, around its climax (small)

- Steps: New game, about two or three catches a second, so that the run reaches fifty before or during the Moon scene. Press Stretch as soon as you can.
- Seen: "You have a new wart. In the zone. All flies +1%."
- 1280x800: earned at 27 s, said at 43.3 s between the title and the great burp, cut short by "That was you.", then said again in full at 48.5 s.
- 1366x650 with animations switched off: 45.7 and 48.9 s.
- Fast clock: told twice in 3 of 3 quick openings.

That is about six of the ninety seconds.
- Place: js/main.js:523 on('ach')
- Fix: Until the title has been shown it is only small talk: `{ p: D.warts > 3 || (!S.life.metas && S.flags.title !== 2) ? 0.5 : 1 }`. Tried twice: it is no longer repeated, and nothing comes between the title and the burp.

### He goes on telling his jokes behind an open postcard (small)

- Steps: Catch the first golden fly at about 1:11 and open the first postcard as soon as it comes, about 1:16.
- Seen: "Golden fly. The Egyptians wore them as jewellery. Not this one." is told once ever. It began behind the dark veil at 1:18 and is not repeated when the card is shut. In two games this happened with 3 of 10 cards; the others were "That was air." at 1:24 and "Gerald has been looking at the same reed for an hour." at 7:02. An arranged test gave the same result.
- Place: js/ui.js update(), lines 2417 to 2422
- Fix: While a dialog is open, do not call `speak(dt)`, and keep the waiting sentences fresh: `talk.forEach(q => (q.at += dt * 1000))`. Tried: the joke comes half a second after the card is shut. Do it in update() and not inside speak(), or tools/check.js fails.

### The toads slide away under a resting mouse when somebody new arrives (small)

- Steps: 1366x650. Load /tmp/claude-0/s/994539699558/scratchpad/work-play-desk2/saves/B1-0550-now.save. Rest the mouse on the price of the red-eyed tree frog (13,521) and wait six seconds without pressing.
- Seen: The Surinam toad arrives on top, everybody moves down a row, and the mouse is now on the bullfrog (17,097). It happened 2 of 2 times. It also happened by itself in my first game: my steered hand meant two peepers for 724 and got a tree frog for 13,521. The rule that nothing moves under a thumb only covers the four seconds after a press. This is related to the improvements that push the list, which the maker already knows about, but it concerns new kinds of toad.
- Place: js/ui.js:732
- Fix: Use the check that already exists for a mouse: `stay = thumb() && ([...box.children].find(n => n.matches('.offer:hover')) || (the present expression))`. Tried: the same price stays under the mouse.

## Part 2. Parcels of the new look that have been cut but not passed

### letters: passed

Same hand as the approved picture? Yes. I laid the approved count and the new one above each other at the same height: same snips, same slight climb to the right, same small counters, same pale edge upper right and hard shadow lower left. The added letters (b j k q v x z, the capitals, the signs) do not stand out from the old ones, and no two edges run parallel. The second cuts are truly different pieces, so nobody sees the KE of BREKEKEKEX twice. The only strange thing is in the page itself: there the count is flat, without the chalk grain of the approved picture, while the large words on the canvas have it. Nothing is rude, cute, glossy, blurred or uncanny. The one face, the Moon asleep on the i, has a flat mouth and shut lids; the second time she has been eaten and nobody says a word.

- should: hud.count and hud.rate, grain: in the page the largest writing of the game is flat; in the approved picture it has chalk grain (paper/look/letters-45.png). Plain css can do it; I tried it in Chromium in cream and gold (paper/look/letters-46.png, recipe in paper/look/letters-r2-grain.html, class g): -webkit-text-fill-color transparent, letters-paper.webp over linear-gradient(currentColor, currentColor) with background-blend-mode overlay and background-clip text, and the two copies as drop-shadow on the line. Measure on a telephone what it costs while the count runs.
- should: hud.count, the 1: in cells of one width '24,180' has a hole after the comma and '311.347' falls apart. A second 1 with a foot, for the cells only, closes it and nothing trembles: [57, [[2,-72],[22,-102],[43,-104],[42,-24],[57,-26],[56,1],[1,2],[0,-22],[15,-23],[16,-64],[7,-61]]], tried in paper/look/letters-49.png, third row. The approved 1 has no foot, so show the owner both.
- should: sign.double by day: several doublings at once come in two golds, one bright and one brown, because each looks at the water and not at the animals it lies on (paper/look/letters-42.png, above). In page/letters.patch, js/arrivals.js: { keep: s, on: the colour of that kind }; then all are bright and read as well (same picture, below).
- should: glass.prize at noon on a telephone: the second line, 14 px and dark by force, crosses the poplars, and the first word of 'All your toads catch 25% more, for good.' is lost there (contrast 1.3 to 1). Light paper reads from end to end (paper/look/letters-40.png, second strip): in js/moments.js the pop with L.mark.does gets pale: 0, and js/scene.js hands it on as { keep: p, pale: p.pale }. Do not use a deeper green: at dawn it splits the line into two papers (paper/look/letters-48.png).
- should: Gold round 17 px by day: 'all flies +26%' is #a35c0c while it springs in, #b5740c while it hangs and #a35c0c again as it leaves (seen frame by frame). keep should also hold the size the number will have.
- should: Two ways of leaving: numbers and the croak get smaller, but the doubling, the names, the +7 over a kind, 'short by' and the title still fade through globalAlpha (arrivals.js, chase.js, moments.js). Use one way for all. For the title, only: n already exists: let the letters land one after another.
- should: credits.title: the quotation and 'These parts are true' are still in the old cream #fff6d6 beside the new #efdfae of the title; put all three in --cut-cream. The third time, the i could do without its dot (ss02): he has eaten her.
- should: hud.rate stands 1 px left of the count; in the approved picture it stands 2 px right of it: margin-left 0.11em.
- should: For the engine: page/letters.patch goes through on wt-paper (dry run on 72a0475 with the unsaved work there, all hunks). Nobody has seen the letters in Safari or Firefox; the font file has the same vertical metrics in all three tables, so line heights should agree.

### cast: not passed yet

Same hand as the approved picture? Yes. Sitting, croaking and swallowing, he could be lifted straight out of the approved picture: same pieces, edges and short shadow, nothing mirrored, and the small ones really are cut anew. The four musts of the first round are mended, the mouths among them. Two things set him apart. Pressed into the sheet he has kept only about a quarter of his paper grain (still more than the toy has). And in the air he is a toad who is still sitting.

- **must** Hanging in the air: you.L (body), you.far 'hanging', castexample.js, and the rule for it in things/cast.js: The arms and legs hang now, but the body is still cut off level between them, as if it lay on a table. Between x -54 and 54 the lower edge goes up and down by 5.5 units on him, 2.3 in the far cut and 1.5 on the pattern frog. As a black shape it is a footstool on four short legs (look/cast-44.png). At pond size, 60 px for 100 units, it is a tabletop with eyes (look/cast-55.png, first and third). PAPER.md chapter 11 lists exactly this as already criticised: 'a body cut off level between the hands'. Chapter 3 forbids an edge that looks ruled for longer than a third of the thing. It is not a rare pose: every bought toad falls from the sky in it, every carried one hangs in it for as long as the finger likes, and he floats in it for 3.4 s when everything is lifted. Eight artists are about to copy it from the pattern. The artist names it himself under 'weak'. Fix: One other outline for the belly when o.legs is set. I tried it on copies in look/cast-r2 (youB.js, exampleB.js, castB.js, castposeB.js). Pictures: look/cast-55.png, cast-64.png, cast-66.png. No seams, and it costs 5 KB with two dots, 10 KB with three. (1) cast.you.js, belly(): b = [[-52,-54],[-60,-34],[-59.6,-12],[-57,5],[-42,18.6],[-8,26],[22,24],[46,13],[60.6,-5],[61,-35],[53,-54]], its dusk plane [[-80,-60],[-50,-46],[-43,-20],[-33,1],[-8,14],[26,12.6],[70,-5],[70,38],[-80,38]]. (2) far(): b = [[-54,-62],[-60,-34],[-61,-8],[-54,9],[-38,20],[-4,27],[28,24],[52,11],[63,-8],[61,-35],[54,-62]], its dusk plane down to y 40. (3) castexample.js: belly [[-42,-56],[-50,-34],[-52,-8],[-42,11],[-8,21],[18,19],[42,8],[53,-10],[52,-36],[44,-56]], shade [[-70,-60],[-36,-50],[-34,-18],[-14,6],[22,8],[70,-10],[70,34],[-70,34]]. (4) cast.js: in CAST.big the body gets one more patch at the end, hang: { legs: 1 }. Chapter 1 gets the rule: belly: if o.legs it sags at least 10 units, for it lies on nothing. (5) castpose.js: after the patch of breath or jaw, if (hangs) low('body', 'hang'). He holds his breath in the air, and nobody will miss it. (6) A trap: CASTPOSE.cut lays a patch into the box of the first body picture, so the hanging belly is cut off level again, more ruled than before (look/cast-62.png). Make the canvas 'both' as large as the two boxes together (castposeB.js, line 77). (7) castcheck.js: measure this edge and complain when it moves by less than 10 units (look/cast-r2/edge.js does the measuring). Then bake cast and cast-L-you again and renew the proofs with 'hangs', 'is thrown', 'hatched' and the full stomach in the air.
- should: His paper is ironed out in the press. Forehead roughness: 2.3 in the approved picture, 2.55 unpressed, 0.66 at quality 75. At 82 it is 1.28 for about 30 per cent more KB, at 88 it is 1.93 for 80 per cent more (four parts tried, three dots). Press his big set at 82 or a little above in castbake.js; he is what one looks at all day. See look/cast-41.png and cast-58.png.
- should: Sneeze, second moment: pressed eyes over mouth .6 laugh just like the tickled one beside it (look/cast-59.png). Take .4 with nod 6. It is only a number in CAST.ACTS and castplay.js.
- should: Full stomach: his half width is then 135, his leaf 120, so his feet stand in the water beside it (look/cast-53.png, cast-57.png). Give the table a number for it, such as pad 120 + 18 x stomach, and tell the parcels water and seats.
- should: The pattern frog has a thin bow on its belly whose ends are 12 units higher than its middle, right under the mouth. That is a second smile, and PAPER.md chapter 8 forbids a second line that could be a mouth. Make the fold a piece like his throat, or raise its ends by 4 units at most, before eight people copy it.
- should: The empty tongue exists twice: the toy lays a low smooth mound in the mouth, CAST a standing slab with a crease. If the engine takes both, it jumps. Agree on one with parcel tongue, and let it be yours: I tried a mound on him and it was a laughing emoji at once (look/cast-43.png).
- should: For the engine: a 1440 page with two dots a px wants 430 dots for 100 units, and the finest sheet has 380. There he is enlarged by 1.13 and a little soft (look/cast-58.png). Cap his size there or bake a third sheet for such screens. 'Blurry' is the owner's oldest word.
- should: you.far@shut, @open, @hanging and @up silently give the resting picture, because the far set has frames but no names, unlike you.head. Give it coats: FAR, so that others can borrow a pose by name and not get the wrong one.
- should: Pattern frog in the air at 60 px: hand and foot of one side are one clump. Hang its feet some 8 units further out, or lower like his (55 below the ground).

### fx: not passed yet

Same hand as the approved picture? Yes, now all of it. I laid the pressed sheet out whole, on three grounds: it looks like one afternoon with one pair of scissors. Lit edge upper right, one flat dark plane lower left, few corners, the right paints, nothing glossy, nothing blurred. The torn family, which was the stranger last time, now lies level like the dusk and belongs. I threw everything into the approved pond on a phone (390 px) and on a wide page, by evening, day and night, with other chances than yours. All five old musts are mended: burp, steam and spit are clouds that pass between the eyes, for him and for four other kinds; no face is left in the smoke or in the burst bubble; the two drops of a catch fall behind him; the glint lies on the gold; the wire box is gone from the wake. All 80 names are there and every one paints. It goes back for one thing only: an order of painting that is written down differently from the way the proof was painted.

- **must** The nine strokes of your own star (star.strokes, hit.rays, the gold ones too): X.hits in things/fx-3.js, how.order in fx.data.json, ORDER OF PAINTING in the numbers: In proof fx-3 the star and its strokes lie behind him altogether. The numbers for the engine say something else: he, then star and strokes, then the tongue. FXPLAY does the same. When he licks a fly off his own head on a phone, cream tusks stand in his open mouth, a splinter lies across his open eye and hooks hang at the corners of his lips, for about 0.17 s. With an odd fly they are gold. See /tmp/claude-0/s/994539699558/scratchpad/paper/look/fx-9.png, upper row, and look/fx-10.png, rows 1 and 2.

This is not rare. perch() in scene.js puts four in ten of the sitting flies on somebody's head. In the first minutes his is the only head there is, and a sitting fly pays three times as much. I tried 4,000 chances of each kind with the star a finger makes (r 40 px). Off his own head, strokes reached the open mouth practically every time. With low flies just above his head it was 78 in 100. With flies anywhere in the sky, 14 in 100 touched an eye or the mouth, and 30 in 100 for odd ones. On a wide page with the mouse it is milder: splinters round the eyes, now and then one small tooth at the lip.

It is his mouth, the owner's sore point, and it breaks your own sentence that a face stays free of everything that is not in it. Fix: The star stays where it is for its three pictures, whole and loud, between him and his tongue. Only its strokes go into X.behind, which is painted before the first animal and not just before him.

1. One line, the beginning of X.own in things/fx-3.js: const his = /star|gold/.test(s.kind), star = his && !calm ? 0.055 : 0, first = his && s.t < star; if (which !== (first ? 'own' : (his || s.back) && S.backAt === S.t ? 'back' : his ? 'own' : 'rest')) continue; if (first) { .. the star as now .. }. It is tried in /tmp/claude-0/s/994539699558/scratchpad/paper/look/fx-r2/fx-3-mended.js; the result is the lower row of look/fx-9.png. It is also right at the edge of his leaf and beside his head (look/fx-r2/n21-edge.png). On the page, where nobody calls X.behind, the line leaves everything as it is.

2. Correct the text wherever it says otherwise: how.order and uses star.hit, star.gold, star.strokes, hit.rays in fx.data.json; the comment at the head of fx-3.js; ORDER OF PAINTING in the numbers. New order: rings and shadows; X.behind (drops of a catch, snippets of an odd one, a coronation, the strokes of your own star); the animals; X.hits (your own star only); tongue and fly; X.air.

3. Give proof fx-3 one more row: a fly off his own head, on a phone, r 40, eight pictures. Paint it in exactly that order, not with X.hits called first as in rows 1 and 2.
- should: X.caught: if the fly is caught lower than the water behind him (pad minus 0.17 U), z is negative. Both drops then die in the first picture and two rings appear out of nothing. Take z: Math.max(0.03 * U, w - y).
- should: X.shine: turn the offset with the crown. A crown leaning 5 degrees to the right already has the glint in the notch between two teeth; at 12 degrees it hangs over the edge (/tmp/claude-0/s/994539699558/scratchpad/paper/look/fx-11.png, the left one of each pair; the right one is mended). With a the turn: x + w * (0.3 cos a + 0.2 sin a), y + w * (0.3 sin a - 0.2 cos a).
- should: Sneeze: with the mouth 0.4 open its corner lies at 0.124 U and your drops begin at 0.095. For the first two pictures they are crumbs or small teeth inside the corner. Begin at 0.13 to 0.165 U, and make them half as large again: at 4 to 6 px on a phone nobody sees that he has sneezed.
- should: Burp and steam are the same film every time, to the pixel, whatever the chance. Let chance choose which side is which (sideways offset and side speed times 1 or -1) and which cut begins.
- should: Steam: four puffs instead of five, as you suspected yourself. From 0.9 s on, five make a stack of slivers.
- should: water.bubble up to 35 px on a wide page: an even rim round an even circle looks like a washer. Cut the rim 7 to 12 thick, thickest at the lower left, as you did with the first smoke ring.
- should: puff.slate lies on the sheet with six pictures and nothing in uses asks for it. Take it off, or say who burns something.
- should: Dust on clay is too quiet, as you say. When the desert pond is cut, give puff.sand a paler top (straw #d8c27c) and look at it there at 4 to 24 px.

### light: not passed yet

Same hand as the approved picture? Yes. The first review's five musts are really mended; I tried each myself. On black it is painted paper now: dot for dot I cannot tell the sheets of the eclipse from the approved sky, on a phone and on a wide page (/tmp/claude-0/s/994539699558/scratchpad/paper/look/light-31.png, light-45.png). Dusk under the veils is 1.18 of 255 from the approved picture. Dawn, night and noon could hang beside it, and so could the states half way between them. The lamp behind the house, the discs in the web and the light on the egg's leaf are straw and amber, no longer olive. She fits his baked parts in all twelve poses, at 84 and 215 px. Her mouth is flat, both lids hang, nobody smiles. What stops me is not the cutting. It is two faults in the numbers, both after the ending, and both go straight into the game.

- **must** belly.places, G.belly: the cane toad has no place for her (light.data.json, light-2.js): The list asks for a place in each of the 14 bodies one can live as. You have 14 names, but one is the axolotl, which nobody can be, and the cane toad is missing (js/data.js, X.BODIES). You copied an old mistake, but the old code fell back on 'you' and yours throws: Cannot destructure property 'at' of 'B.places[kind]' as it is undefined. Whoever swallows her as a cane toad gets an error in every frame instead of the last picture of the game. Writing the numbers again does not cure it, because the list 'kinds' in light-numbers.js is fixed. Fix: In /tmp/claude-0/s/994539699558/scratchpad/paper/bake/light-numbers.js put cane in place of axolotl in 'kinds', with OLD.cane = [26, 23], and write the data anew. In G.belly: B.places[kind] || B.places.you (tried, works: look/light-57.js). Better still, let G.belly take at and r from outside, because the new engine already works out the place of each kind from its own table (wt-paper/js/toads.js, stomach). If belly.glow.<kind> is not in the sheet yet, lay her alone instead of failing. Test: node /tmp/claude-0/s/994539699558/scratchpad/paper/look/light-38.js has to say 'she lies there' fourteen times.
- **must** The Moon inside him by day: veils.gone, G.veilAt, G.steps, belly.pool.steps: 'Whatever the clock says' is wrong. After the credits the clock goes on, and she stays in him until the player presses his stomach. A few minutes later it is noon. Then 'gone' lies on everybody at 0.34 to 0.41, more than midnight has (0.15 to 0.28), in front of a noon sky, noon water and a noon meadow. The white lily is dead grey (#a5a7a6 instead of #f3f4ed), he is #76833f instead of #b0c15a, and the cow looks dirty. They look pasted in from another picture. No proof shows this hour. See /tmp/claude-0/s/994539699558/scratchpad/paper/look/light-48.png: left yours, right with noon's own veil. The third sheet of his pool is then a dull stain, darker than the water; your own note says never more than two by day, but belly.pool.steps is always 3. And G.steps(golden.steps, { gone: 1 }) gives 0, so the golden toads, who come because he swallowed her, would sit without light. Fix: At noon she gives no light, so nothing is taken away when she is gone. Write how much of 'gone' counts at each hour: dawn 0.5, noon 0, dusk 1, night 1. The engine hands over the shares of the hour as always, with gone: 1 beside them. G.veilAt mixes the two by that share, so noon and gone together give the veil of noon. G.steps must work from the hour alone. belly.pool.steps: dawn 2, noon 1, dusk 3, night 3, touched one more. Correct veilNotes.gone and the head of light-2.js ('gone: 1 (alone)'). Tell whoever writes the engine: wt-paper/js/light.js, line 155, already takes you at your word. The code is tried in /tmp/claude-0/s/994539699558/scratchpad/paper/look/light-57.js, the look in look/light-49.png (noon above right, dawn below left). Add noon with her inside him to the proof.
- should: Hiccup: with the mouth at 0.2 the slot of light is a shallow bowl with its ends up, which is a grin. It stands alone in the dark for 0.07 s and comes back from 0.44 to 0.6 s. At 0.36 it is a letter box. hic.mouth: [[0, 0.36], [0.6, 0]]. See /tmp/claude-0/s/994539699558/scratchpad/paper/look/light-42.png.
- should: Eclipse at 1.3: a sliver of her right lid still looks out in the dip between his domes, 30 px long on a wide page (look/light-46.png). Lay her without a face there (MOON.moon with face: 0) and say so in eclipse.order. Put the ground at 0.87 instead of 0.93, or one toe sticks out on the right like a ball (look/light-47.png). Both tried: look/light-56.png, middle.
- should: For finale: the endings after the first have no dark (finale.js, again()). There the three sheets one cannot look through wipe out the pond for 0.8 s. Use tracing paper there: G.rings 'cream', four sheets, one after the other. Tried: look/light-52.png, middle.
- should: done/cast.json still says ECLIPSE 100 units = .95 of the Moon's radius. The artist is right, it is 1.3. Neither he nor I may write there, so whoever runs the workshop has to correct it before finale starts.
- should: I looked at the two veils nobody had seen (look/light-53.png). Rain is good as it is. The one after rain turns black patches milky at night: multiply it by 1 minus the share of night. The engine has both as constants in js/light.js.
- should: For parcel susan: on the game's five hooks some parcels hang 28 px apart and the discs are 32 px wide, so they overlap (look/light-33.png). It still looks like paper, but 0.085 of the pond's width from middle to middle would be cleaner.
- should: For the parcels that cut the other bodies: the light in the belly works for them; I tried it on cast's example animal (look/light-54.png). Somebody has to be told to bake belly.glow.<kind> and run light-numbers.js again after each kind.
- should: done/light.json of 00:23 was again written by the artist before the review. I have not touched it. It has to be written anew after this mending.

### flies: not passed yet

Same hand as the approved picture? Yes. Few pieces, scissor edges with the light at the upper right, one hard short shadow, matt paints: the same hand as the approved picture. The two approved coats equal the approved cut dot for dot (same.js, run again). The new cuts (looking left, sitting, lying dazed, the crumpled wing, hat, monocle) stand beside the approved flies and I cannot pick them out. Nothing is mirrored. Nothing is blurred: baked and freshly cut look alike at 44 to 74 px with one dot per px. The body does not shimmer between wing beats in the compressed sheets. The first look's points that the artist lists are mended: the small caught face, one fly instead of two at the Moon's rim, the leftover at his size, the price fly. 52 of the 53 things are there; only the brass horn is left out, as the plan says. One thing stops it, and it is a mouth.

- **must** fly.suit.caught, the large cut (sheet flies-suit, used from 50 px up: the wide page, at every catch while the flies wear the suit): The red tie grows straight out of the mouth. Its root (0, 9) to (4.4, 7) starts at the lower end of the black ring, which reaches down to y 9.6. It has the red of the eyes, curls to the right and ends in a point. That is a fly with its tongue hanging out, in a game about tongues, and it reads so at every angle (look/flies-40.png, first two flies; look/flies-52.png, second row). The owner has complained about mouths five times. The small cut was mended (there the tie starts below the mouth, with white shirt between), the large one was overlooked. It only appears in proof flies-6, shrunk to 25 px in the last pair, and there it is a tongue as well. Fix: things/flies.js line 261, Object.assign(AT.caught, ..): replace tie with [[-1.4, 19, 1], [4.6, 17.4, 1], [12, 21], [23, 20.4, 1], [28.4, 26, 1], [21.6, 29.6, 1], [10, 27]]. That leaves about 8 units of white shirt between mouth and tie, and the tie blows out through the gap between the lower arm and the leg. No knot above it. I tried it at 60 and 74 px on the tongue and at 56 px in eight angles: it is a tie again (look/flies-41.png, second column; look/flies-53.png, second row and the second and fourth fly on the tongue). Then bake the suit again (bakeall.sh suit), run baked.js flies-suit, and show the large caught suit at 74 px in proof flies-6.
- should: Suit lying dazed, large cut (F.dazed, things/flies.js line 151): that leg has five points, so the rule for sleeves gives ONE foot a white cuff, a white fleck on one toe. Paint that leg with { ...c, cuff: null }. Tried, look/flies-53.png bottom right. It goes into the same bake as the tie.
- should: Proof: show every coat once in the large caught pose. The tie slipped through because the suit is never shown large there.
- should: Small caught one, all coats: the grey wing veins begin right beside the black mouth and look like whiskers when enlarged (look/flies-23.png). Let them begin beyond the arm (x 26 of 43) or leave them out in G.caught. At true size one hardly sees it, so only when the small sheets are baked again anyway.
- should: Large caught one in silver and pearl: the seam between breast and belly is a thin dark bow under the mouth, on pale paper nearly a smile. Give the breast half the lift in these two coats.
- should: flies.data.json: say that large or small is chosen ONCE per fly, by its full size, not by its size of the moment. Flies grow when they appear and shrink to 0.4 when swallowed; at 50 px they would change heads in mid-air.
- should: bent.left before the Moon: level and beating down, the far wing lies on the belly and gives the black shape a thick back. Round head, trunk and six bent legs still make it a fly, so it is not worth a round of its own. If somebody cuts there again: a little more light between wing and belly.
- should: For parcel moon: on a phone the hanging fly covers both her eyes, so the lid that goes up cannot be seen. Hang it on her forehead.
- should: The file done/flies.json that lies there is the artist's own, not a pass. I wrote none. It has to be replaced after the mend.

A third round had just begun for cast, flies, fx and light when work stopped, so some of this may already be mended in `workshop/paper/things/`: look first.

## Part 3. The page to play with, `workshop/toy/paper/page`

Almost. The catch moves as well as the picture stood still: every mouth from shut to wide is well drawn, and on all the flies I tapped the tongue comes out of the mouth, bends without a kink and reaches the fly. At the page's own size nothing is soft and no cut-out has a pale or dark rim. Yes, the last bored look is funny: half-shut lids, pupils cut off by them, mouth turned down, and he holds it for a second.

I would still not hand it over today. If you tap just above his head and miss, the bare tongue folds across his own eye with a kink and a stray blob, and in the middle it stands up as a blunt pink post. Those are the owner's oldest complaints, and everyone will tap him on the head. Close that strip and I would show it.

What I looked at: nine catches at 390x844 and nine at 1280x800, frame by frame at 1/60 s; ten misses; ten quick taps, twice on the phone and once on the desk; ten seconds of nothing at both sizes. All of it was in Chromium on this machine, not on a real phone.

- **must** The bare tongue lies over his own eye. On a miss just above his head it folds over sideways, covers up to 90% of an eye for 5 to 6 frames, and has a kink with a small dark blob at the fold. In the middle of the same strip it stands upright between his eyes as a blunt pink post with a slit at its foot, which looks rude. Where: 390x844, taps on nothing at x 140 to 260, y 574 to 591, the strip between the top of his head and the water; 50 of 224 test taps there put pink on an eye. At 1280x800 the same strip (x 550 to 730, y 454 to 484) does it even with a fly, up to 88% of an eye, but in 270 ordinary catches there it never came up. Pictures: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/G-strip-586.png, /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/G-above.png, /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Z-brow.png Fix: Count that strip as poking him: in poke(), let the head reach up to about -148 of his units instead of -122. He then shuts his eyes, which is the better joke anyway. For flies, push them away from his head the way they are already pushed away from the Moon, so none can hang there.
- **should** In fast tapping, a fly that is running home leaves the tongue and slides through the empty air beside it. It cuts the corner of the bend. Where: 390x844, ten quick taps 9 frames apart, frames 031 to 033 and 086 to 087. Over 180 quick taps, 18% of the pictures of a running fly have it more than 10 px from the middle of the tongue, 4% more than 30 px, 61 px at the worst. Picture: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Z-q9-rider.png Fix: In drawTongue the pull towards the middle of the mouth (x = -3) starts by time, at 35% of the run, when the fly has covered only a quarter of the way. Start it by place instead: keep the fly on the line until it is within about 40 of his units of the gap between his eyes.
- **should** A phone with three dots per pixel turns softer for good after about two seconds at 30 pictures a second. The page takes a steady 30 for a phone that is too slow and drops to two dots, and it never goes back. iPhones run at 30 in Low Power Mode, so this is where a complaint about "blurry" would come from. Where: 390x844 with three dots per pixel, simulated by feeding steps of 33 ms, not seen on a real phone: the canvas went from 1170x2532 to 780x1688 within 3.3 s and was still 780x1688 four seconds after returning to 60. Picture, sharp on the left and dropped on the right: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/three-dots.png Fix: Decide by how long step() and draw() themselves take, not by the gap between two pictures. If they fit into the time there is, keep three dots, whatever the rate.
- **should** On a desk the caught fly is too small, so the second face of the joke, the horrified fly, is lost. Measured against him it is two thirds the size it has in the picture. On the phone it is right (0.86 for ordinary flies, 1.15 for the big one). Where: 1280x800, every catch. Side by side with the toad at equal size: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/compare-fly-size-2.png; at real size: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/film/desk/upright/006.png Fix: Leave the free flies as they are, but let the fly swell to the size in the picture at the moment it sticks: about one and a half times today's size on wide windows, with the end of the tongue broadened to match.
- **small** Fast tapping leaves litter in the sky. The cream "+1" comes to lie on white wings, where nobody can read it, and up to seven of them hang there at once. The yellow star also stays behind for one frame with nobody in it when the tongue has already gone on. Where: 390x844: in 360 taps, 31 of the "+1" lay on a fly for more than a tenth of a second, for example on the big fly in frames 090 to 118 of the ten quick taps. Empty star: taps 5 frames apart, frames 010 and 040. Pictures: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Q9-4.png, /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Q5-0.png, /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Q5-1.png Fix: plusFor() avoids the Moon, the number, the button and the neighbours, but not the flies: add them, and the places to which arriving flies are on their way. Fade the oldest "+1" as soon as there are more than three. Remove the star when the tongue leaves that spot.
- **small** The first frame of every sideways catch has a second dark lobe hanging over the corner of his lip, and the cream edge of the lip ends there in a square stump. It looks like two tongues. Where: One frame each: 390x844 with flies at 40,640 and 350,640; 1280x800 with a fly at 1220,330. Picture, upper row: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Z-side-first.png Fix: It comes from the shallow lip of the half-open mouth. For sideways catches, open the mouth fully in the first frame; from the second frame on it is clean.
- **small** When he misses downwards, the tongue does not come from the floor of his mouth. It hangs from behind the upper lip like a towel, and one frame later it lies on the floor of the mouth, so its root jumps. Where: 390x844, a tap in the water under him at 195,800, frames 001 to 009 and then 010. Rare, because only a miss goes there. Picture: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Z-below.png Fix: Let the tongue begin low in the dark of the mouth with its root in shadow, and roll over the lower lip from there, so that nothing pink touches the upper lip.
- **small** On the phone a few things lie on top of each other that are apart in the picture. His finger stands on the striped frog's nose, where the picture has water between them. Now and then a fly sits in front of the Moon, and two flies hang in one clump. Where: 390x844 at rest: the finger all the time, a fly in front of the Moon 10% of the time, two flies overlapping by a fifth or more 11% of the time, for up to 1.6 s. Pictures, the approved one on the left: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/Z-striped.png; ten seconds of nothing: /tmp/claude-0/s/994539699558/scratchpad/toy/paper-eyes/r3/sheets/I-phone-2.png Fix: Move the striped frog and its leaf about 14 px to the left. Push flies off the Moon and off each other about twice as hard, and let the ones that fly past turn back before they reach her.

## Part 4. The full game in paper, 27 December

Weak, seen by whoever made it or played it through, none of it in the way of playing:

- Nobody has tried it on a real telephone, in Safari or in Firefox, or with a finger. Everything was measured in Chromium that paints with the processor alone.
- If the finger that pulls your tongue is on his eye, the tongue lies over that eye. The turning blades of the propeller hat are not cut out of a tongue behind them.
- The large figures of the count stay bare over pale clouds at dawn.
- The big gold splinters after a catch can lie across the toad's face for a moment.
- The wide eyes of the first look round hardly show under a cap. The strings of spawn in the evening are mostly behind the toads, as in the old look.
- The hill that opens its eyes sits half behind the reeds at the left edge.
- If a game is opened between two hours and one sheet is late, the light can jump once.
- With reduced motion the round picture of a landmark still fades like glass (`js/moments.js`).
- On a slow line a sheet that has been asked for can still be on its way: then a toad or a fly is missing for a moment (four seconds at most, after that he is painted the old way). Before 27 December he flashed up in the old look. The tiny fly at the end of the climb in the shop still does, for a few frames.
- While the pond changes its height: two ice holes show through each other for half a second at a hatching, the garden's reeds come all at once, and the rain does not follow.
- In the old look, at 1280 px, leaving flies hang in a column beside the Moon during the ending: they aim at the width the pond had before (`js/scene.js`). Mended in paper only.

Boxes, breeding and giga frogs, on the page since the evening of 27 December:

- With every giant in the pond, the first seconds after loading are about a tenth dearer than in the old look at 1280 px. Afterwards it is cheaper.
- The first time an ability is seen, one picture could take 100 to 240 ms. Mended (`js/paper-ahead.js`; what goes into it is in `paper/GIGA.md`). What is left at 1280x800 is 20 to 50 ms more than a usual frame, and that is painting: forty tongues at once are 30 ms. The old look has the same.
- An ability used two seconds after the pond is there took 110 to 310 ms at once in the ten worst cases (a hailstorm the longest). Mended for the thirty-six: what could be used at once is begun 1.5 s after the pond is there, unless giant frogs are being cut just then, and what is still missing is cut while the ability is on, 18 ms in a frame. Most are now 30 to 70 ms over a usual frame. At twenty pictures a second the ice at the edges is complete after 0.6 to 0.85 s; it comes in from outside when it is finished.
- Still longer on a telephone, two seconds after opening: the spadefoot's first frame (85 to 110 ms over a usual one, his two banks of cloud are cut in it; his job in `js/paper-acts1.js` waits until he is there himself, and could begin sooner), and the moss abilities at 3.3 s (75 to 160 ms over). There the first showing has ended, the button is introduced (`introduce` in `js/strip.js`) and the pond gets smaller again, all in two frames; which of them costs the most has not been taken apart.
- About 2.2 seconds after the pond is there one frame is 25 to 50 ms longer, whether an ability is used or not: `makeRoom` in `js/box.js` asks how large something on the page is, and all of the page is laid out for it.
- A giant frog whose ability is used in the first seconds is still cut from the small sheet, and soft, until his own pieces are there. The act does not wait for that.
- On a screen of 2560x1440 at two dots a pixel the one you are is about 1.3 times his finest sheet. At 1920x1080 the red-eyed giant out in the water is 1.13 times.
- A giant who comes forward on a telephone is enlarged for up to ten frames, until his pieces have been cut. On all others they lie there before (`ahead` in `js/paper-giants.js`); a telephone has not got the room (`TE.sheets.roomy`).
- A rare one on its card and on the You page is there out of the small sheet, 1.4 times as large, until the large one has been unpacked.
- A tongue from behind the short wall of water, or behind half a lump of mud, starts in front of it.
- "Jungle" (moss with moss) may cost up to a tenth more on a desktop; the rounds disagree.
- Nobody has watched all 36 abilities of the hatched frogs from start to end on a phone; they were looked at in strips. Nobody has listened to the new sounds.
- On a machine that paints fewer than about ten pictures a second an ability starts and is paid, but it is cut short: the pond goes on by a tenth of a second a picture at most, and the rules (`t.left` in `js/rares.js`) go by the clock on the wall. At three pictures a second "Hold your breath" has 7 of its 15 seconds.
- The sign over a giant, tapped while something else is on, goes away. Next to its button it says "One thing at a time." It would be better if the sign stayed as well (`press` in `js/giants.js`).
- The abilities of acts 1 (acts-a.js, acts-b.js) have been looked at in all eight ponds, on both sizes, and in calm mode in the usual one. Those of acts 2: in the usual pond.
- With all the giants out the first seconds after opening cost 5 to 10 % more than in the version before (what an ability will need is cut then); settled it is the same.
- Lines in the air: three bubbles close together on a telephone still touch, "you have done this before" can stand without a strip on pale ice, numbers you tap out of the ice can lie on the slips, and single frames overlap when several things arrive at once.

"Words on the pond" (Settings), on the page since 28 December, for the other tabs and windows as well:

- Nobody has seen the dial of a bet with the small letters, nor tried any of it with a screen reader. The ending and the window for answering a letter have been looked at (28 December).
- On a telephone the slips at the top go away while a sum is being read (`aloud()` in `js/paper-page.js`), or there is no room for it above your eyes. In a wide window they only make way for the letters of the Big Croak.

## Part 5. Put off by the owner on 29 December, done on the 31st

### The name ToadStretchTongue makes the tongue endless at the Sun and at the Earth (mended, 31 December)

**Mended:** from the Sun on the wish goes as far as Neptune, and adrift it does nothing. It was worse than written below: income and flies were no longer numbers either, and after loading both were nought. tools/check.js tries the wish at every step, saved and loaded again.

- Steps: Neptune is eaten, so the Sun or the Earth is next. In the You tab call yourself ToadStretchTongue. Up to and including Neptune it is right.
- Seen: `S.run.stretch` and the reach are Infinity. In the saved pond that is `null`, so after loading there is no stretch at all: 0.1 m again.
- Place: js/core.js, `wish('stretch')`. It stretches as far as `topMark()`, and after the last planet that is Infinity.
- Fix, not tried: as far as `Math.min(topMark(), moonM())`, and `false` if there is nobody left up there. In tools/check.js: the wish at every `S.course` from 0 to `X.MEALS.length`, saved and loaded again.
