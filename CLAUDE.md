# Toadal Eclipse

Read `HANDOFF.md` first: what is on which branch, what comes next, what the owner wants, how to test. Open findings are in `workshop/OPEN.md`, house rules in `workshop/kit/BRIEF.md`.

- No build step: plain script files, one global `window.TE`. It must also run when `index.html` is opened from a folder.
- After every change: `node tools/check.js`. After anything that touches numbers: `node workshop/kit/pace.js .` (the road to the Moon stays as long as it is) and `node workshop/kit/moons.js .` (ten to fourteen hours from there to eating the Earth; the rules after the Moon are in `workshop/PLANETS.md`).
- Game text: dry, warm, short, British, no exclamation marks, no emoji. Pink only for tongues and prices, gold only for what is rare, large or royal.
- The new look is `workshop/art/paper/screen.png`; its rules are in `workshop/paper/PAPER.md`.
