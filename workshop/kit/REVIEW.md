# Toadal Eclipse: second playtest

A browser idle game about toads and frogs. The owner's words: "i want to make an idle game, it's themed as toads and frogs. you
have to catch flies. every fly is a point. you have to start by clicking each fly. but there upgrades, like auto catching flies.
or getting more toads. make this the best idle game thats ever existed." And now: "playtest and make any upgrades to make it more
fun, satisfying, or visually appealing."

Twelve people have each built one part of an answer to that, at the same time, and it has all just been put together. Nobody has
played the whole of it yet. You are the first. Find out what it is like, what is wrong with it, and what is too much.

## What you are looking at
- The new game, frozen:   http://localhost:8160/   (files in /tmp/claude-0/s/994539699558/scratchpad/snap/review )
- The game as it is live: http://localhost:8123/   (files in /home/user/toadal-eclipse , read only, for comparing)
Read, play, film, measure. DO NOT EDIT either of them, nor anything else outside your own folder
/tmp/claude-0/s/994539699558/scratchpad/work-review-<your name>/ . Do not stop servers you did not start.

## What is new (nobody has explained any of this to the player, and that is on purpose)
Catching: the tongue leaves, lands, pulls and swallows; every catch has a sound of its own; holding keeps the tongue out and flies
stick to it (seven at once); a full stomach ends in a great burp that turns the flies upside down; a catch worth five.
The tongue reaching things: a round glass shows each landmark the first time; it falls down to the bank as a souvenir.
The Big Croak: breath, BREKEKEKEX KOAX KOAX, a wave, everybody takes the nearest flies, the sum counts up and flies to the counter.
Powers you can see: glowing tongue, jockey caps, mirror ball Moon, a robot, butter on the pads and the price buttons, sou'westers.
Everybody arrives like themselves; cows walk in; numbers double out loud; a crowd that yawns; a sum that travels to the counter.
Your own tongue can be pulled out by hand; toads can be picked up, thrown, stacked, dunked; your face, belly, feet and hats answer;
cows, stars, clouds, houses, souvenirs, reeds, water, lily pads, Susan's web answer when tapped or stroked; the pond sings.
Pairs of odd flies that belong together; Susan fetches one if you tap her; midges at dusk; nine flies in formation; small bets.
Light, reflections, rain, lightning, snow, a rainbow; night falls on the shop; a farewell, an egg and a hatching between lives.
Sound: eight ponds, a chorus that gets behind you, a newcomer's solo.

## House rules the game keeps (tell us where it does not)
- Dry, warm, short, British spelling, never explains the joke, no exclamation marks, no emoji. Most things happen without words.
- Pink is only ever a tongue or a price button. Rare or large is gold.
- A fly under the finger always wins. Nothing may take a tap away from a fly or delay one.
- The opening (one toad, one fly, one sentence, until about the third toad) is bare.
- Calm (in the settings, and by the device's reduced motion): no shaking, flashing, lurching.
- Nothing nags, nothing is daily, nothing is for sale. People who only look in now and then lose nothing.
- Old saves load and play.

## Tools
Copy /tmp/claude-0/s/994539699558/scratchpad/kit to your own folder and run things from there. PORT=8160 in front of each.
  CLIP=1 PORT=8160 SLOW=.4 node film.js shots/name 900 720 MOMENT 16 120     a film strip (SLOW slows the pond, so a busy machine can keep up)
     MOMENT: catch catchmid gold buy buy10 stretch mark croak up all shopbuy meta hatch rain idle late streak great held ...  SAVE=mid8b in front
  python3 strip.py sheet.png COLUMNS WIDTH shots/name-frames                  one picture to look at with the Read tool
  PORT=8160 node look.js name:W:H:stage:time:pond:rain ...                    stills; stage m0 m1 m5 m15 late vlate; time .25 noon .5 dusk .75 night 0 dawn
  PORT=8160 node saved.js name:SAVE:W:H:time:pond ...                         stills from real saves -> shots/look/name.jpg
  saves/*.save     real saved games: first early6 early10 mid8a mid8b late later (localStorage key 'toadal-eclipse')
Playwright: require('playwright'), chromium.launch(). Play with real mouse and touch events (page.mouse, page.touchscreen), and look at
screenshots with the Read tool. In the page: TE.game (rules), TE.game.state, TE.scene (the pond; V.flies, V.toads, V.hero), TE.main.
The machine has four cores and is shared with other testers: ONE browser at a time, no command longer than about 100 seconds, no
waiting in loops. If the machine is slow, game time runs slower than the clock: slow the game (SLOW, or your own stepping of
TE.game.tick / V.step / V.draw with requestAnimationFrame switched off) rather than trusting real time.

## What to report
Real findings with evidence: what you did, what happened, what should have happened, how bad it is, and where in the code it comes
from if you can tell (file and line). Check each one twice before you report it. If you suspect that the busy machine did it, find out.
Say what is good as well, so that nobody breaks it. Say what should go: with twelve people adding things, some of it will be too much.
Do not pad the list. Ten things that matter are worth more than forty that do not.
