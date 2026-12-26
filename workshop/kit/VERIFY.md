# Toadal Eclipse: is it really fixed?

A browser idle game about toads and frogs. The owner played it and reported seven things. Somebody has fixed them, and about twenty more
of the same kind. You have not seen any of it. Your job is to prove that something is NOT fixed, or that a fix broke something else.

> 1. crane visual glitch. The legs are in front of the water even though the crane should be in the background
> 2. moon visual glitch. The moon is in front of the trees instead of behind
> 3. the number of flies and flies per second UI disappears sometimes
> 4. why would we ever want the "half as much" improvements? They don't seem like improvements
> 5. the present doesn't open ever, even after a few in-game days pass
> 6. visual glitch: the axolotls are behind the present of the main lily pad, they should be in front
> 7. visual glitch: the ducks land and swim on top of the axolotls

What was done about each:
1. King Stork (the improvement "stork") now stands on the far bank with the cows (V.kingAt() in js/scene.js) and lands there.
2. The Moon, its face and everything drawn on it are painted on a separate paper and the trees are cut out of it (hang() in js/backdrop.js);
   stars behind trees are left out as well (skyline()).
3. Visitors no longer hide the count (the buttons go to half strength), the tadpole at 100,000 flies sits beside the number, a new word
   ("million") makes the digits hop instead of fading in, and "a second" stays for an egg and at the start of a life.
4. Every "half as much again" says "50% more"; many other lines that sounded like a loss were reworded; useless ones changed.
5. The present opens after the pond's own next morning (S.life.days, S.flags.parcelDay), or on the real 25 December to 6 January.
6. and 7. The present, the ducks, the hedgehog, toadlets, the swan (moat) and the rubber duck (drain) are painted in among the toads by depth
   (among() in js/scene.js, and mid/LANE in js/guests.js). The present stands at the front of your lily pad.

Also changed: the fox and the heron stand nearer; flies that take off no longer jump to the far bank; a visitor who is leaving goes on
leaving when you lift a toad; on short phones the narrator waits until a landmark's picture has gone, and the "You were gone" card may lie over
the bank; the number under a toad's price is what the whole pond would gain ("pond +0.6%"); loading a save from the box asks first; hats and
warts that could not be had can be had; the Moon's five tricks come sooner; dots on the Guide tab lead to the page with the news.

## Where
- The new version, frozen: http://localhost:8170/   files in /tmp/claude-0/s/994539699558/scratchpad/snap/check
- The old version, for comparing: http://localhost:8160/   files in /tmp/claude-0/s/994539699558/scratchpad/snap/review
- Everything that changed: /tmp/claude-0/s/994539699558/scratchpad/kit/changes.diff
READ ONLY, all of it. Work only in your own folder /tmp/claude-0/s/994539699558/scratchpad/work-v4-<your name>/ . Do not stop servers you did
not start. Never send anything to a service outside this machine.

## Tools
Copy /tmp/claude-0/s/994539699558/scratchpad/kit to your folder, mkdir shots in it, run things from there with PORT=8170 in front.
  node seven.js NAME moon|stork|ducks|present 390x844 1280x800 ...  stills in all eight ponds
  node order7.js / more7.js / king7.js                               swan, duck, fox, heron, toadlets / present, hedgehog, king / king landing
  node callers7.js NAME 1280x800 0/3 POND ; node one7.js NAME visitorId|- 1280x800 seconds save pond x0 y0 x1 y1
  node present.js ; node hudwatch.js SAVE w h minutes seed ; node takeoff.js
  node saved.js name:save:w:h:time:pond ... ; node talk.js save minutes seed full
  python3 sheet7.py PREFIX OUT COLUMNS                               shots/PREFIX-*.png on one sheet
  saves: first early6 early10 mid8a mid8b late later                 ponds: garden drain golf forest desert moat frozen tarn
In the page: TE.game, TE.game.state, TE.scene (V), TE.data, TE.text, TE.ui, TE.guests. LOOK at pictures with the Read tool, zoomed in.
Four cores, shared: ONE browser at a time, no command over 90 seconds, no waiting in loops, never pipe a command that starts a server.

## House style (do not report): dry, short, British, no exclamation marks, never explains the joke. Pink only for tongues and prices.

## Report
The owner is waiting: hand in after fourteen minutes (look at the clock now). At most eight findings, worst first, each checked twice, with a
picture you looked at or numbers, the exact place and the smallest fix. If you could not break something, say that you tried and how.
