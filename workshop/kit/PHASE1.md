# Phase one: the changes that were decided (25 December)

The owner: "let's focus on phase one", "fun off-rip", "playable and marketable", early lives are about "get more flies!", and "the pacing right now feels pretty good". No price, no distance and no landmark changes. The road to the Moon stays exactly as long.

## Note for whoever joins the branches (25 December, 16:35 UTC)
The king event went live today (commit efbd508), and branch `first` already contains exactly that version (merge 0a7803a). Compared with 8221d49, on which the three branches stand, it has six small repairs. Keep every one of them when you merge:
- `js/court.js` page(): after a purchase the card folds only if you are already past it, and a minute begins anew when you come back to the page.
- `js/ui.js` drawShop(): the number of improvement cards changes for the card's sake only while the shop is scrolled to its top (`fewer`). Nothing may jump under a finger when the three arrive or when the card folds. With the slim lines of f-shop the same must hold.
- `js/ui.js` show(): `b._new = false`, so that the dot on the tab comes back.
- `js/scene.js` bubble(): on a phone whoever waits for the crown keeps clear of the Croak button.
- King Spadefoot brings a drizzle, without thunder, and says the percentage that is true in this pond (`air()` in court.js).
- Wood Frog and Log multiply what the genes do while you are away (`off.rate` in core.js and data.js, checked in tools/check.js).
A page test for all of this: copy S/work-ct-final into your own folder and run `PORT=<port> node final.js A,D`, then `E`, `F`, `G`, `B`, `B2` one after the other (selectors may need the new names of the rows).

## 1. What you can pay for is in sight, and the shop says when a kind doubles
**what**: After one minute, on a 1366x650 laptop page and on a phone alike, the only toad a newcomer can pay for lies below the edge of the shop. And the best purchase carries the worst label: one more common toad says 'pond +1.1%' when two more would double all 25.
(a) With a mouse and a wide page only the next improvement is a whole card. Those after it take one line each: small picture, name, time, price. What they do appears when you point at them.
(b) A toad you already own drops its rule (it stays in the Guide and the tooltip) and says under its green bar '8 more: twice as good'. Once you can pay for all of them the line turns red and adds what they bring and cost: '8 more: twice as good, pond +54%, 1,997'.
(c) The middle switch reads 'to ×2' instead of '10' and buys exactly that many. 'pond +x%' stays under the price whichever switch is on.
(d) Stretch says '3 to go', and at the last step 'gets there', instead of 'all flies +3%', which looks poor next to a tree frog's +37%. The percentage moves to the tooltip.
(e) While the pond makes less than 3 flies a second and 30 or fewer are missing, the price tag counts flies: '4 more flies'. Today it can say 'a while yet' when you have 6 of 10.
(f) In the first life the Genes tab shows how far this life has come: 'Genes 12%'. The wrong distance on that page is already mended in branch first (9006c71).
(g) On a phone the pond gets three fifths of the screen and the shop two (55 to 45 on screens lower than 740 px). Improvement cards are 86 px high with two lines of text. The Moon moves from 0.79 to 0.64 of the width, clear of the sound button and the ladder. The pill at the edge says '2 improvements above' even while a cheap toad is in sight.

**when**: From the sixth catch to the end of the first life. It matters most between 0:45 and 3:00, and again from 5:00 to the first egg.

**where**: Build all seven in branch first, worktree /tmp/claude-0/s/994539699558/scratchpad/wt-first. js/ui.js: drawShop (row template, .pips, the text under the price), buildPond and howMany for the switch, drawStretch, wait, tabs, edges. g.nextStep, g.toadCost and g.wouldAdd already give every number. css/style.css: .row, .idea, and #game[data-stage='2'] under max-width 639px. js/scene.js: S.moon.x in resize(). My trial styles: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shop.css, and how they look: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shots/stable-shops.png

**proof**: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/phone.js opens the veteran's saved ponds and counts what can be paid for and how much of it is in sight. With my trial styles: 1366x650 at minute 1, one of 1 (today none); minute 4, six of 7 (four); minute 10, four of 7 (two). 1280x800 at minute 7, two of 3 (none); minute 10, six of 7 (three). Phone at minute 1, one of 1 (none). Somebody who buys only what can be seen should have about eight toads at 2:08; the tester who did so today had three. kit/pace.js must not move, because no price or effect changes.

**careful**: No row may change its height because you suddenly can or cannot pay, or the list jumps under the finger. That is why the next improvement is the card, and not every affordable one. Keep the second and a half in which nothing moves above a finger that is buying, the sliding when a card goes, Save up and the auto-buy bar, and leave room for the king's card at the top of this page. Surinam toads and axolotls never double, so for them 'to ×2' buys one. On a touch screen a card whose text is cut short unfolds when it is pressed without enough flies. The skyline in the storm drain (js/ponds-a.js) is lower at 0.79, where the Moon stands, and has to follow it.

## 2. Gerald catches one, and everybody you buy is there
**what**: On a phone the toads you have paid for never put out their tongues. In three runs of seventy seconds, with eleven toads at the end, I counted no catch by a friend at all, and this is the moment in which an idle game explains itself. Toads four to nine are never drawn either: one tester went from 9 toads to 26 and saw one more.
(a) A friend may only catch while more than six flies are free, and a phone hardly ever has that many. Six becomes three.
(b) The first five of every kind are drawn one for one.
(c) Gerald's first real catch, about four seconds after you buy him, is a small scene, once ever. The flies hang still for a third of a second, you and he look at the same fly in the open sky, his tongue goes out as thick as yours and lands with a gold star, and his '+1' is as large as yours and flies into the count. The narrator says: 'Gerald has caught one. He says you can count it.' After that everything is as it is now.

**when**: (a) and (b) from the first toad on, about 0:11. The scene once, at about 0:15.

**where**: js/scene.js: autoLick (free <= Math.max(6, ...)), showCount, and autoShoot for the thickness, the star and the number. Hang the scene on the first 'lick' event of a common toad from js/core.js, so that the +1 has really been earned. S.hushed holds the flies still, TE.ui.travel carries the number to the count, TE.main.once and voice(text, { p: 5, cue: 1 }) say the line once. The two one-line repairs can go in at once, before anything else.

**proof**: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/try.js plays seventy seconds on a phone and counts. Today: 0, 0 and 0 catches by friends. With three instead of six and the larger pond of the first change: 95, 88 and 84, the first about four seconds after Gerald is bought, and about as many catches of my own as before (150 to 160). On the desktop their number hardly changes (25 before, 23 after, in forty seconds). After the fifth common toad, five are sitting there.

**careful**: A tap on a fly works during that third of a second as well, and friends go on leaving alone the flies near the pointer. The most that are ever drawn stays 46, so the late pond costs the same. The scene does not come again after a reload or in another life. In Calm the flies do not freeze and there is no star.

## 3. A first time waits for its sentence
**what**: The best jokes are told over the wrong picture. The lick of your own eyebrow is over in half a second, or is skipped because a fly is still on the tongue, and the sentence has come up to seven seconds later. In seven of twelve first times that one tester compared, the picture had gone when the words came.
(a) A remark that belongs to something on the screen goes to the front of the narrator's queue, whatever else is waiting.
(b) The eyebrow waits until the tongue is home, 1.5 s at most, and then the tongue stays on it for 1.5 s.
(c) The round glass stays open until its sentence could be read, 4 s at most, and a tap no longer makes it hurry.
(d) The very first thing he eats off a price card takes a second instead of a third, and 'You did not do that. Your tongue did that.' is said as he swallows it.
(e) The two sentences about the fly on the wall and the one about the Moon come at the touch as well.
(f) In the first minute the other remarks step aside. The twitching neck is dropped once Reflex is bought, the flies that sit still wait until 1:10, and 'Your tongue is longer than it was' is said at the second Stretch and not over the eyebrow.

**when**: About 0:10 for the first purchase and 0:36 for the eyebrow, then the daisy (about 1:50), the gnome, the bulrush, the giraffe and the first fly on the wall. Each happens once ever, so nothing is slower afterwards.

**where**: js/ui.js: voice() has to sort by cue before p; serve() and answer() for the first purchase (TE.page.lick takes slow: 3). js/moments.js: stepFace; in stepGlass the two places that set L.fast = 2.6, and a halt between T.back and T.shut. js/main.js: SAY.wall, SAY.wallGot and the line in moonTap get cue: 1. js/text.js: the beats twitch, reflex, still and eleven. Trials: 'cue' and 'order' in /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/patches.js, 'brow' in /tmp/claude-0/s/994539699558/scratchpad/work-p1-bus/patch.js. The next change and the sixth need (a), so this one comes before them.

**proof**: Film the first ten minutes of five games while something taps flies three times a second. For every one of these first times there is at least one second with the picture and the whole sentence on the screen together, in every game (today in five of twelve). The eyebrow is licked in every game. kit/order.js finds nothing out of order.

**careful**: A fly under the finger still wins. During the eyebrow the tongue goes for the fly at once and then back to the eyebrow, once. In the glass the far end goes on licking while the near end catches. No sentence is said twice. A burp that is due waits, as it already does for the glass. After a night of stretching several landmarks come one after another, and those go by quickly as they do now.

## 4. It gets away across the Moon
**what**: The story hangs on one fly, and nobody can pick it out among fifteen others. The Moon is only mentioned to somebody who taps it, mostly by mistake. The name of the game is nowhere before the ending.
At the twentieth catch all other flies leave: again one toad and one fly. The one with the bent wing, almost twice as large as now (0.125 U), flies to the middle of the Moon in about 1.3 s and hangs there, black against it. 'This one has a bent wing.' You tap it, or after four seconds he tries by himself. The tongue goes half-way up the sky, stops, and stays there at full stretch for 1.5 s. Over its tip, large: 'short by 384,399,999.9 m'. Together with it: 'That is the Moon. It is 384,400 kilometres away. You have 10 cm.' On a phone, in one piece: 'The Moon. 384,400 km away. You have 10 cm.' Then the fly leaves without hurrying, the others come back, Stretch and the ladder appear, and: 'It is sitting on a daisy, 30 cm away. You could start there.'
Three things follow from it. (1) About a second after the eyebrow, which is the first thing Stretch brings, 'Toadal Eclipse' stands across the sky for three seconds like the title of a film, with one quiet croak, and not again before the ending. (2) 30 to 45 seconds after the eyebrow the fly writes for the first time: 'I am writing this on a daisy. It is thirty centimetres from your face. You look well. You look hungry, actually.' (3) The dotted line beside the pond runs on from its top stop to the rim of the Moon, with '384,400 km' small underneath.

**when**: 0:25 to 0:31, in place of today's scene with the bent wing. The title at about 0:40. The postcard between 1:10 and 1:45, where little that is new happens today.

**where**: A new file, js/chase.js, for the scene, the title and the line to the Moon. js/scene.js: bringBent and dodge; S.noFlies already sends everybody away except the bent one. js/main.js: story(), bentGone, moonTap (this counts as the first try at the Moon, so the running joke and the bet open for everybody), and cardAt in on('mark'). js/text.js: SAY.bent, SAY.daisy, and one new row in CARDS with at: 'daisy'; on('mark') already asks for that card and finds none. I ran the scene on a wide page and on a phone: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/lead-moon.js and /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/title.js. The whole new first minute on a phone: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shots/all-1.jpg and /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shots/all-2.jpg

**proof**: In ten runs of two minutes, with early taps, late taps and none, the order is always bent wing, Moon, daisy, eyebrow, title, postcard. A still at full stretch, at 390x844 and at 1280x800, shows mouth, tongue, number, fly and Moon with nothing lying across them, and can be read at 200 pixels' width. Ask five people after one minute what this is about: at least four say something about that fly or the Moon.

**careful**: It takes about six seconds of flies away, once ever, so the run of catches is held meanwhile. It waits while an odd fly is in the sky, or while a first arrival, the glass or a postcard is on, and remarks about warts wait until it is over. A tap that comes before the fly has arrived is kept until the first sentence has stood for 0.9 s; in my first trial an early tap turned the two sentences round. If the Moon has been tapped before, its sentence is not repeated and 'It got away.' is said as today. The first great burp waits for the title to go, and taps go through the title. Paint the black fly once on a small canvas, not with a filter in every frame. Prices, Stretch and the landmarks stay as they are: the Moon is named, not brought nearer.

## 5. The catch lands, and always counts
**what**: The tongue lies on the fly for two frames before anything happens, and the strokes around it are thin. From 3:00 to 5:00 a tap stays at about +30 while the pond grows from 346 to 14,100 a second. Three of the four testers stopped caring about their own hand there.
(a) The hit counts as soon as the tongue is seen to touch, at 94% of its way (about 50 ms after the press instead of 83), and holds for three frames.
(b) At the contact there is a nine-pointed cream star with the dark edge for three frames, 0.03 U in radius, at least 24 px and on touch at least 40, then nine strokes flying apart for 170 ms. The end of the tongue is pressed flat. Every fly that sticks to the long tongue gets the same star at half the size.
(c) Your number comes two frames later and a little higher. What you catch within 0.45 s adds up in one number, +4, +8, +12, instead of lying in a heap. The friends' numbers get a third smaller.
(d) From the first toad on every catch brings at least 1% of what the pond makes in a second, and what rounding leaves over is kept for the next catch, so that the ×1.2 of a run really pays. 'Eat with the family' raises it to 2%, as it says.
(e) On touch the tip of the long tongue stays 55 px above the finger (today 20).
(f) Buying something and the Big Croak no longer end a run.

**when**: Every catch from the first second on. The 1% is felt most between 2:30 and 5:30.

**where**: js/scene.js: snap and stepTongue (for your own taps only), smack and drawSmack, tell and pop, stickTo, stepLong (gy), and the friends' number in autoShoot. js/core.js: in recalc, cut = D.perSecAll * Math.max(D.total ? 0.01 : 0, add('share')); in eat, st.rest for single catches too. holdStreak from purchase() in js/ui.js and from bigCroak in js/powers.js. The feel tester's trial: /tmp/claude-0/s/994539699558/scratchpad/work-p1-feel/better.js. Before and after: /tmp/claude-0/s/994539699558/scratchpad/work-p1-feel/shots/cmp-old.jpg, /tmp/claude-0/s/994539699558/scratchpad/work-p1-feel/shots/cmp-new.jpg and /tmp/claude-0/s/994539699558/scratchpad/work-p1-feel/shots/mash2.jpg

**proof**: On a film at sixty frames a second the hit comes no later than 67 ms after the press, the contact can be seen for three frames or more, and the mouth shuts in about the same frame as today. At three taps a second another number covers yours in fewer than 5% of frames (today 49%). In eight bot games a tap at 4:00 brought about 70 with (d) (today 25), and at 5:00 about 430 (34). I played sixteen whole games with (d) and sixteen without, on the version with the king: 3.59 hours to the Moon on average and a first life of 10.2 minutes, both times. (f) was not in that test, so run kit/pace.js again.

**careful**: The start of the lick stays as it is: out on the next frame, no tap refused, a second tap turns the tongue round in the air. The friends' tongues keep their beat. Golden flies, lucky catches and 'five at once' keep numbers of their own and are not added up. Caps on every list, no blur, and in Calm the strokes without the star. The star is one function, so that the painters can give it the new look.

## 6. His tongue fetches the shop
**what**: At the sixth catch a wide page jumps. From one frame to the next the toad is 220 px and the Moon 350 px further left, the tongue has vanished, and a third of the picture is a price list. It is the only moment of the opening that feels like a program.
Instead, once the sixth fly is down, his tongue goes out to the right-hand edge of the picture, on a phone down to the lower edge, and sticks there with a slap. He pulls, eyes half shut, and the shop comes in on the end of it in about 0.4 s, going a little too far and back. Then he lets go: 'That was not a fly. It has prices on it.' About a second and a half in all.

**when**: At the sixth swallow, between 0:04 and 0:10, once ever.

**where**: js/main.js: story(), where U.stage(stage) is called every quarter of a second; stage 2 belongs to the swallow. js/ui.js: stage(). css/style.css: transition: none for #game[data-stage='2'] from 980 px on. The tongue is an ordinary V.shoot with a hold, whose target moves along with the edge. Do it after the first change, which settles how much room the shop takes. Trials: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/lead-shop.js for the phone (film: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shots/shop-phone.jpg) and /tmp/claude-0/s/994539699558/scratchpad/work-p1-store/proto-b.js for the wide page.

**proof**: On film the toad never moves more than 30 px between two frames (today 220), the tongue touches the shop until he lets go, and it is over 1.5 s after the swallow. Ten quick taps during it catch as many flies as before.

**careful**: A tap on a fly takes the tongue at once, and the shop comes the rest of the way by itself. The background is painted anew at every width, and many steps took 60 to 135 ms on the busy test machine. Measure it, and if a step costs more than a frame, slide picture and shop with a transform and lay the pond out once at the end. With an old save, a reload or a later life the shop is simply there. With reduced motion it fades in. Nothing new is on the screen before the sixth catch.

## 7. The tongue lies about
**what**: The one thing that grows in this game cannot be seen. The toad of minute fifteen, with 21 m of tongue, looks exactly like the toad of second one. From the first Stretch on, what he has bought stays out of his mouth while he is doing nothing. First the tip sticks out at the corner. From the daisy (30 cm) it hangs to his chin, from the gnome (1 m) it lies in a loop on the lily pad in front of him, from the bulrush (2.5 m) in two, and from the giraffe (5.5 m) it is rolled up like a garden hose, which gets a little thicker with every landmark after that. He looks over it as if it belonged to somebody else. The moment he licks it is gone, and a tenth of a second after the swallow it drops back. After the egg his mouth is empty again.

**when**: From the first Stretch, at about 0:36, for good. A quick player sees all five stages in the first quarter of an hour, a calm one gets as far as the loop.

**where**: A new file, js/rest.js. V.join('worn', ...) paints on the hero once he has been drawn; the stage comes from S.run.marks and the colours from S.ink, so that a tongue that is on fire stays on fire. Not drawn while V.whip, V.lent, V.egg or TE.moments.face is set, while one of his own tongues is out, or for a body without a tongue. Build it last, together with whoever is painting the new toad: tip, chin, loop and roll are four small drawings of theirs, and the rest is about thirty lines. Trial: /tmp/claude-0/s/994539699558/scratchpad/work-p1-store/proto-e.js. All stages on a phone: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shots/rest-phone.jpg

**proof**: Give somebody five stills, 200 pixels wide and in any order, one of each stage, from an empty mouth to the roll: they put them in the right order without being told what to look at. In a film of fifty quick taps no frame shows a tongue at rest and a licking one together.

**careful**: Until the first Stretch nothing hangs out, so the opening stays bare. It must leave the disc with the run of catches readable, and lie behind the three who want to be king and behind the parcel at Christmas. It is not a thing to tap: a fly, a poke or a stroke goes through it. The line 'Your tongue is folded up in your mouth' in js/text.js has to go. The ending, the egg and the tadpole paint him themselves and stay as they are. Paint it once for each stage and stamp it.

## Turned down, do not build
- A bar with what your flies weigh, from paper clip to bus (veteran): a second ladder beside the Moon and a new corner of permanent interface; the percentage on the Genes tab says how far this life has come.
- Pairs of odd flies sent on purpose, and something new every 75 seconds (veteran): the king arrives at 80 million flies, about minute 12 to 15; put in the doublings and the king first, then measure the gap from 9:00 to 12:00 again.
- The great burp as a harvest (veteran): the 1% already pays the hand, and two rules for one complaint are one too many.
- Eyes in the hedge for the crowd (veteran) and a lick that changes with every improvement (feel): both are good and both are drawings, so they go on the painters' list and are not built twice.
- The name on the first screen (veteran): that screen stays bare; the name lands harder after fly, Moon and eyebrow.
- 'Send it on' under the postcards and a preview picture for links (veteran, store): both need a public address and the new drawings; they are the first thing after phase one.
- The round glass showing the daisy as early as 0:30 (bus): its first appearance belongs to the first thing you really lick.
- Flies low over the water and out of the grass on phones (bus): it empties the sky and sends the tongue sideways, and the tongue going up the sky is our picture; the larger pond and the tip above the thumb have to do.
- 'You can put this away' in the third minute (bus): we do not show people the door in the minute in which they leave; coming back says it better ('Gerald did not notice').
- Stretch pinned to the top of the shop (bus): once the list nearly fits the page there is little left to scroll.
- Restaging the first lick (feel): it already made the testers laugh exactly as it is.
- The first fly on the wall in the second minute (store): the tongue would leave the pond three times within about a minute; it keeps its place at about seven.
- A gold payment with every eighth catch (feel): the kept remainder makes the run pay without another ceremony.
- Vibration (feel): iPhones cannot do it in the browser, and it would need a switch of its own.
- The toad trying the Moon again at every nightfall (veteran): once, at 0:25, is the joke; the ladder and the bet keep it alive.
## hook
You are a toad, the fly is on the Moon, and your tongue is 384,399,999.9 metres too short.
## clip
Seconds 0:26 to 0:36 of the new first minute, on a phone held upright, with 25 flies already in hand so that Stretch can be bought at once. The sky is empty and one fly hangs black in front of the Moon (1.5 s). He licks, the tongue stops half-way up and stays there: 'short by 384,399,999.9 m', 'The Moon. 384,400 km away. You have 10 cm.' (3 s). The fly leaves without hurrying (1 s). A thumb presses Stretch and he licks his own eyebrow: 'You have licked your own eyebrow. You do not have eyebrows.' (2.5 s). 'Toadal Eclipse' across the evening sky, and one croak (2 s). Only the game's own sound, and no added words.
## screenshot
The moment of full stretch, the pond only, without the shop. His mouth is wide open and both eyes are turned up; the tongue rises diagonally to the middle of the sky and stops there, with 'short by 384,399,999.9 m' over its tip. Far above it is the large Moon with one fly in front of it, a black shape with one bent wing. The rest of the evening sky is empty, and three small toads on the bank look the same way. It has to be readable at 200 pixels' width: a toad, a pink diagonal, a Moon with a fly on it. Caption: 'That is the Moon. It is 384,400 kilometres away. You have 10 cm.' With today's drawings it looks like this: /tmp/claude-0/s/994539699558/scratchpad/work-p1-lead/shots/poster-now.png