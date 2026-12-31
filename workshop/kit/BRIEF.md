# Toadal Eclipse: brief for builders

A finished browser idle game about toads and frogs. The owner's words: "i want to make an idle game, it's themed as toads
and frogs. you have to catch flies. every fly is a point. you have to start by clicking each fly. but there upgrades, like
auto catching flies. or getting more toads. make this the best idle game thats ever existed." And now: "playtest and make
any upgrades to make it more fun, satisfying, or visually appealing."

Six playtesters have reported (full texts in ../reports/*.txt: feel, art, fun, poke, bench). You are building one part of
what they asked for. Others are building other parts at the same time, and everything is merged afterwards.

## What must never be lost (the owner, after reaching the Moon for the first time)
"i really like that i finally got to the moon, and it felt valuable and worked towards. and then at the end of that, there was another set of moons to get to. like it felt like there was a concrete goal to work towards, that was
difficult but visible, and once after hours of work, i finally got there, it opened a whole new world of things to do. i really liked how the scale built in that case. we absolutely must keep that."
So: ONE concrete goal, seen from the first minute (the Moon hangs over the pond and comes nearer), hard, hours away, reached by your own growing tongue, landmark by landmark, each on a larger scale than the last. And when it is reached, a
new world opens. Nothing may shorten that road, hand it out early, hide the Moon, explain it away, or put a second large goal beside it. An attentive player needs about four hours (the owner, 31 December); `node pace.js folder` (in kit/) measures it
and fails if a change moves it by more than a tenth. Phases two and three are to be built the same way: one visible, difficult goal, and behind it the next world.

## House rules
- Voice: toads, frogs, flies. Dry, warm, short, British spelling, never explains the joke, no exclamation marks, no emoji.
  Most things should happen without words. A line that is said once ever is worth ten that repeat.
- Look: flat shapes with a dark outline (#0d3a35 round words, each toad's own ink round toads), evening colours.
  Pink is only ever a tongue, or a price button. Rare or large: gold #ffe27a. Ordinary numbers: cream #fff6d6.
  Good things that are not money: mint #d6f7c0. Water drops: #e8fbf2, #bfe9dc.
- It has to hold up from one catch every few seconds to twenty a second with 46 toads and 44 flies on a phone. No per-frame
  blur, shadowBlur or ctx.filter. Anything heavy is painted once to a small canvas and stamped. Caps on every list.
- Whoever keeps such a canvas says so: TE.lost.keep(new Map()), or TE.lost.on(() => (key = '')). Safari sometimes loses all of
  them at once, and then everybody has to paint his again (js/lost.js).
- A sheet nobody has cut from for a while is asleep (js/sheets.js). TE.sheets.draw with keep sees to that by itself; whoever calls cut() asks
  handy() or wake() a few frames before. A canvas you are done with goes to TE.draw.scrap(cv): Safari is slow to notice.
- Calm (V.calm, also set by reduced motion): no shaking, flashing, lurching or bouncing; colours and meaning stay.
- Nothing that nags, nothing daily, nothing to buy, no pop-ups, no new corner of permanent interface.
- The opening (one toad, one fly, one sentence, until about the third toad) looks exactly as bare as it does now.
- Catching a fly under the finger always wins. Nothing you add may take a tap away from a fly or delay one.
- Old saves must load and play. New saved state goes into freshState() in core.js with a default, or into S.flags / S.life
  read with "|| 0". Keep it tiny.
- Economy: whatever you add for active play may pay a few seconds of income a minute at most (g.bonus(seconds) pays that way).
  People who only look in now and then must lose nothing. (One exception, the owner's: the Surinam toad slows down after an hour, X.ALONE.)
- Browsers: plain scripts, no modules, no build step, no lookbehind in regular expressions, no external files or requests.
- Reads well: short comments that say why, in the same voice as the rest of the code. Lines up to 150 characters.

## How the code is laid out
js/art.js drawing helpers. toads.js the toads (drawToad with a pose). light.js one light for the whole pond (every toad and
pad is stamped in the light of the hour). flies.js, props.js (landmarks), hats.js, backdrop.js + ponds-a/b.js (the places),
icons-*.js. data.js all content and numbers. text.js the words. core.js the rules (no drawing, runs in Node). audio.js the
synthesiser. scene.js the pond: flies, tongues, the long lick, drawing, pointer. moments.js the big moments. ui.js the
panels. finale.js the ending. callers.js/guests.js visitors who come if you sit still. letters.js, sky.js. main.js the clock
and who gets told about what.

TE.scene is called V in most files (inside scene.js itself it is S). TE.game is g, g.state is S, g.derived is D.
V.t is the pond's own time in seconds, V.W, V.H its size in CSS pixels, V.U the "pond unit": every size is a share of it.

### Joining in without editing the big files
Put your work in your own new file (named below), loaded in index.html after moments.js, and use the hooks at the top of
scene.js (read that comment first):
  V.join('step', dt => {})                         every frame
  V.join('sky' | 'water' | 'middle' | 'flies' | 'front' | 'top', (c, W, H, U) => {})   painted in that order
  V.join('touch', (x, y, r, how, w) => bool)       before the flies are looked at; how is 'tap' or 'hold' (the long tongue's tip)
  V.join('hand', (what, x, y, e) => bool)          'down', 'move', 'up' of the pointer itself
  V.join('pose', (q, pose) => {})                  change how a toad is drawn this frame
  q.away = { x, y, size, v }                       a toad that is somewhere else for a while
  V.after(seconds, fn)                             later, in the pond's own time
  V.pop(x, y, text, { size, col, life })  V.say(q, text, name, secs)  V.burst  V.smack  V.puffs.push  V.splash  V.ripple
  V.shoot(q, target, { w, hold, onHit(tongue), onHome })  V.strike(q)  V.hop(q, k)  V.volley(id)  V.stop = .06 (hit-stop)
  TE.moments.stream(x, y, n)                       small flies fly up and are counted
  g.on('event', fn), g.emit, g.bonus(seconds), g.seconds(s)
  TE.main.voice(text, { p: 0..9 })                 the narrator; TE.main.once(id) is true the first time ever
  Object.assign(TE.audio.SFX, { mysound(d, t, o) {} }) with the tools in TE.audio.kit; then TE.audio.sfx('mysound', { pan })
If you need something the hooks do not give you, add a small general hook to scene.js (a few lines) rather than your feature.
Edits to shared files should be few and small, because eight people are editing them. Never reformat a file.

## Where to work
Main copy (do not edit): /tmp/claude-0/s/994539699558/scratchpad/repo , branch main. Make your own worktree and branch:
  cd /tmp/claude-0/s/994539699558/scratchpad/repo && git worktree add ../wt-<key> -b <key> main
Commit there as you go (git -c user.name=builder -c user.email=builder@example.invalid commit ...). Do not merge, rebase onto
others or push. Do not touch /home/user, other worktrees, or processes you did not start.

## Trying it
Tools are in /tmp/claude-0/s/994539699558/scratchpad/kit . Copy them into your worktree's sibling folder
/tmp/claude-0/s/994539699558/scratchpad/work-<key>/ (cp -r kit work-<key>) and run them from there. Serve your worktree on your
own port:   GAME=/tmp/claude-0/s/994539699558/scratchpad/wt-<key> PORT=<port> nohup node serve.js > serve.log 2>&1 &
(stop it by its process id when you are done). PORT=<port> in front of every tool.
  CLIP=1 PORT=.. SLOW=.4 node film.js shots/name 900 720 MOMENT 16 120    film strip of the pond (SLOW slows the pond down)
     MOMENT: catch catchmid gold buy buy10 stretch mark croak up all shopbuy meta hatch rain idle late streak great taps held ...
     SAVE=mid8b (or early6 early10 mid8a late later) in front starts from a saved pond. Add your own moments to your copy.
  python3 strip.py sheet.png COLUMNS WIDTH shots/name-frames              one picture to look at with the Read tool
  PORT=.. node look.js name:W:H:stage:time:pond:rain ...                  stills; stage m0 m1 m5 m15 late vlate; time .25 noon .5 dusk .75 night 0 dawn
  PORT=.. node perf.js 390 844 2 1 / node count2.js                       milliseconds and canvas calls in the late pond
  PORT=.. node monkey.js 40 4711                                          forty seconds of a child hitting everything; must find nothing
  PORT=.. node keys.js / node bugs.js / node order.js                     keyboard, the ending, the order of the narrator's lines
  node lost.js <edition folder> [scene ..]                                every picture is lost on purpose: does everything come back
  node memory.js <edition folder> [sums|title|egg|ponds|tabs|hours]       how many megabytes all the pictures take, and who made them (WHO=20)
  node <worktree>/tools/check.js                                          the rules; add checks for any rule you add
Look at your own work the way a stranger would: film it, put the frames on one sheet, look, fix, film again. Judge timing,
weight, silhouette, overlap with the counter (top left), buttons (top right), the climb (right edge), the narrator (bottom) and
the Croak and Stretch buttons (bottom corners on a phone). Check 900x720 and 390x844, dusk and night, Calm, and the late pond.
The machine has four cores and is shared: one browser at a time, no command longer than about a minute, no waiting in loops.

## When you are done
Everything committed on your branch, tools/check.js passes, monkey.js finds nothing, no page errors in any film. Then report:
what you built (with the numbers you settled on), what you left out and why, every shared file you touched and where, new saved
state, new words, new sounds, the cost per frame, what you are least sure about, and paths of your two or three best sheets.
