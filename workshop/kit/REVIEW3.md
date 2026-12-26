# Toadal Eclipse: what else is like this?

A browser idle game about toads and frogs, live since yesterday. The owner and friends played it and wrote this:

> - crane visual glitch. The legs are in front of the water even though the crane should be in the background
> - moon visual glitch. The moon is in front of the trees instead of behind
> - the number of flies and flies per second UI disappears sometimes
> - why would we ever want the "half as much" improvements? They don't seem like improvements
> - the present doesn't open ever, even after a few in-game days pass
> - visual glitch: the axolotls are behind the present of the main lily pad, they should be in front
> - visual glitch: the ducks land and swim on top of the axolotls

THOSE SEVEN ARE BEING FIXED BY SOMEBODY ELSE RIGHT NOW (causes: the king stork stands at waterY(.2) but is painted with the far bank;
the Moon is painted after sky and trees; visitors hide #hud with the class "shy", and a tadpole replaces the number at 100,000 flies;
"half as much again" means +50%; the present waits for the real 25 December; the present, the ducks and the hedgehog are painted after
all the toads). Do not report them again. Your job is to find MORE OF THE SAME KIND, before the owner has to: things an ordinary player
would notice and call a glitch, or would misunderstand.

## Where
- The game as it is live, frozen: http://localhost:8160/   files in /tmp/claude-0/s/994539699558/scratchpad/snap/review
READ ONLY. Do not edit it, nor anything outside your own folder /tmp/claude-0/s/994539699558/scratchpad/work-v3-<your name>/ .
Do not stop servers you did not start. Never send anything to a service outside this machine.

## Tools
Copy /tmp/claude-0/s/994539699558/scratchpad/kit to your own folder, mkdir shots in it, and run things from there with PORT=8160 in front.
  node seven.js NAME moon|stork|ducks|present 390x844 1280x800     stills of all eight ponds (read it: it shows how to set up and step a pond)
  node callers7.js NAME 1280x800 0/3 POND                          every visitor at three moments
  node one7.js NAME visitorId|- 1280x800 seconds save pond x0 y0 x1 y1    one close-up at double size
  node saved.js name:save:w:h:time:pond ...                        whole page from a real save -> shots/look/name.jpg (time .25 noon .5 dusk .75 night 0 dawn)
  node talk.js save minutes seed full                              the page on a clock of its own, playing by itself
  CLIP=1 SLOW=.4 node film.js shots/name 900 720 MOMENT 16 120     a film strip; python3 strip.py sheet.png COLUMNS WIDTH shots/name-frames
  python3 sheet7.py PREFIX OUT COLUMNS                             shots/PREFIX-*.png on one sheet
  saves: first early6 early10 mid8a mid8b late later               ponds: garden drain golf forest desert moat frozen tarn
In the page: TE.game (rules), TE.game.state, TE.scene (V: the pond; V.toads, V.hero, V.flies, V.waterY(v)), TE.data, TE.text, TE.ui, TE.guests.
Put frames on one sheet and LOOK at it with the Read tool; describe what is there, not what should be there. Zoom in before you call it a fault.
The machine has four cores and is shared: ONE browser at a time, no command longer than about 90 seconds, no waiting in loops. Never pipe a
command that starts a server.

## House style (so you do not report it)
Dry, short, British, never explains the joke, no exclamation marks. Pink is only a tongue or a price. Clear beats clever: if a player could
take a line the wrong way, that is a finding.

## Report
The owner is waiting. You have twenty minutes: look at the clock now (date) and hand in when they are up. At most eight findings, worst
first, each checked twice, with evidence (a picture you looked at, or numbers), the exact place in the code, and the smallest change that
puts it right. No padding. What you looked at and found right belongs in checked_and_fine. Nothing that is only taste.
