export const meta = {
  name: 'toad-phase-one-build',
  description: 'Three builders make the six decided changes to the first fifteen minutes, one joins them, three fresh players try them, and what they find is mended',
  phases: [
    { title: 'Build', detail: 'shop, catch, Moon: three copies of the game' },
    { title: 'Join', detail: 'one version out of three, all tests' },
    { title: 'Play', detail: 'a stranger with a phone, a stranger at a desk, the owner with an old pond' },
    { title: 'Mend', detail: 'what they found, and one last look' },
  ],
}
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const LINES = `(your own attribution lines)
`
const MACHINE = `The machine has four cores and is shared with several others: one browser at a time, no command over 75 seconds, no waiting in loops, long measurements split into parts. If something fails only because the machine is slow, run it again on its own before you believe it. Stop only what you started yourself, by its process id. Nothing is sent to any service outside this machine. Nothing is written outside the folders named here, above all not in /home/user.`
const COMMON = (k, port, n) => `You are one of three builders working on phase one of "Toadal Eclipse", a finished and much loved browser idle game about toads: plain scripts, global window.TE, canvas and DOM, no build step.

The owner's words: "right now we want to focus on phase one being fun off-rip to be playable and marketable", early lives are about "get more flies!", "the pacing right now feels pretty good", and about reaching the Moon after hours: "a concrete goal to work towards, that was difficult but visible [...] we absolutely must keep that".

Read ${S}/kit/BRIEF.md first (house rules, how the code is laid out, tools), then ${S}/kit/PHASE1.md from beginning to end. It lists seven decided changes, found by four fresh players and already tried out in the running page. You build ${n}. Two colleagues build the others at the same time in copies of their own; number 7 waits for the new drawings and is built by nobody now.

Where: your own copy is ${S}/wt-${k} (git worktree, its branch is checked out already). It holds the live version plus an event in which the frogs want a king (js/court.js). Commit there as you go; every commit message ends with these two lines:
${LINES}
Your tools and saves are in ${S}/work-${k}/ (put PORT=${port} in front of each; serve your copy with GAME=${S}/wt-${k} PORT=${port} nohup node serve.js > serve.log 2>&1 & and stop it at the end by its process id). Pictures go to ${S}/work-${k}/shots/ .

A colleague began this job and was interrupted after about a quarter of an hour. What they had read, measured and decided is in ${S}/work-${k}/HANDOVER.md : read it before anything else, it saves you most of the reading. Their work so far is committed on your branch (git log, git diff ${'24aa1e6'}..HEAD); it is unfinished and unchecked, so look at it critically, keep what is good and go on from there. Commit whenever a piece works, at least every twenty minutes, so that nothing is lost if you are interrupted too.

Rules for this job:
- The testers' trial patches named in PHASE1.md prove that an idea works. They are not code to copy: write it properly, in the voice and style of the code around it, with short comments that say why.
- No price, effect, distance or landmark changes, except where the list says so. The road to the Moon stays as long as it is.
- The owner opens the game every day with a pond that is many lives old. For such a pond nothing may get worse, and no scene, sentence, title or letter that belongs to the first minutes of a first life may ever turn up there. Try it with every file in ${S}/work-${k}/saves/ .
- The frogs, the pond and the Moon are being redrawn by others right now. Put every new drawing into one small function of its own, so that a painter can replace it. Do not redraw anything that exists.
- Keep edits to shared files few and small, because three people are editing them. Never reformat.
- "proof" in the list is what you have to measure yourself and report with numbers. "careful" lists traps: go through every one and say what you did about it.
- Add checks to tools/check.js for every rule that is new or changed. At the end node tools/check.js passes, monkey.js finds nothing, keys.js, bugs.js and order.js pass, and there is no page error in any film.
- Look at your work the way a stranger would: film it, put the frames on one sheet, look, mend, film again. 1280x800, 1366x650, 390x844, 360x640 and 820x1180; evening and night; Calm; reload in the middle of it.
- If the list turns out to be wrong about something once you really see it, do what is right for somebody playing, and say so.
${MACHINE}`
const REPORT = { type: 'object', required: ['built', 'measured', 'different', 'files', 'words', 'state', 'unsure', 'pictures'], properties: { built: { type: 'string' }, measured: { type: 'string', description: 'the proof lines of the list, with your numbers' }, different: { type: 'string', description: 'what you did differently from the list, or left out, and why' }, files: { type: 'string', description: 'every shared file you touched, and where in it' }, words: { type: 'array', items: { type: 'string' }, description: 'every new or changed sentence' }, state: { type: 'string', description: 'new saved state' }, unsure: { type: 'string' }, pictures: { type: 'array', items: { type: 'string' } } } }
const JOBS = [
  { k: 'f1', b: 'f-shop', port: 8181, n: 'numbers 1 and 6 (the shop)', more: `More about your part:
- Number 1 is the one the owner sees every day, also in his late ponds. He once wrote: "it's not clear where the auto buying is and how to turn it off [...] so I can stop buying when I need to save up for an important upgrade I want to buy". The auto-buy bar, "Save up" and what is bought by itself must be as easy to find and to use as they are now, in the slim lines as well as on the card. So must "All of them", the card on which a king is chosen, and the keys.
- A line that can be pressed is at least 36 px high with a mouse and 44 px on touch. What an improvement does is reachable by pointing, by keyboard focus and, on touch, by pressing.
- Compare the shop before and after, side by side, for: minute 1, 4 and 10 of a first life (${S}/work-p1-lead/phone.js opens such ponds), mid8b.save, late.save and later.save. Less text, nothing lost, calmer. If one of these pages is not better, it is not done.
- Number 6 comes second. main.js story() is also edited by the builder of number 4: touch only the lines about stage 2.` },
  { k: 'f2', b: 'f-catch', port: 8182, n: 'numbers 2 and 5 (the catch, yours and Gerald\'s)', more: `More about your part:
- Do the two one-line repairs of number 2 first and commit them on their own.
- Number 5 is the thing a player does ten thousand times. Film it at sixty frames a second, also in slow motion (SLOW), beside the version before, by tap, by hold and by sweep, on a small fly, a golden one and five at once, on an empty early pond and on a full late one.
- The star is one function with a radius and nothing else to know, called from every place that needs it.
- The Guide says in one short sentence that every catch of yours also brings a hundredth of what the pond makes in a second. "Eat with the family" goes on doubling it.
- After the change of the rule run node ${S}/kit/pace.js ${S}/wt-f2 (about two minutes, in the background, look once when it should be done). It has to say ok, and the first life must not get shorter by more than half a minute: measure eight first lives before and after.
- The number that adds up must never hide a golden fly's number, "five at once", or a lucky catch.` },
  { k: 'f3', b: 'f-moon', port: 8183, n: 'numbers 3 and 4 (first times, and the fly that gets away across the Moon)', more: `More about your part:
- Number 3(a), the order of the narrator's sentences, comes first, because number 4 needs it. It changes the order for everybody, also in late ponds: make sure that nothing said there gets lost or comes twice (order.js, and a longer run with late.save).
- Number 4 is the picture the game will be sold with. The still at full stretch, on a phone held upright and on a wide page, has to be readable at 200 px width: a toad, a pink diagonal, a Moon with a fly on it. The title is set in the game's own lettering, the one the Big Croak uses.
- The dotted line from the ladder to the Moon with its distance is there for as long as that Moon is what one is stretching for. The owner has eaten three moons and has none in the sky at the moment; later goals have other names and distances (X.MOONS, X.MARKS, js/finale.js). The line must be right for every one of these, or absent. Try it with saves and by moving the state on through the rules.
- js/ui.js voice() and js/main.js story() are also edited by others: touch only what you need.` },
]
phase('Build')
const built = await parallel(JOBS.map(j => () => agent(`${COMMON(j.k, j.port, j.n)}\n\n${j.more}\n\nHand in when it is committed, tested and looked at.`, { label: `build:${j.b}`, phase: 'Build', schema: REPORT }).then(r => (r ? { branch: j.b, ...r } : null))))
const ok = built.filter(Boolean)
log(`built: ${ok.map(r => r.branch).join(', ')}`)
if (ok.length < JOBS.length) return { stopped: 'not everybody could finish', built: ok }
phase('Join')
const JOIN = { type: 'object', required: ['joined', 'tests', 'pace', 'order', 'open', 'url'], properties: { joined: { type: 'string' }, tests: { type: 'string' }, pace: { type: 'string' }, order: { type: 'string', description: 'what happens when in the first three minutes, phone and desk, as you saw it' }, open: { type: 'string' }, url: { type: 'string', description: 'address of the frozen copy for the players' } } }
const joinText = `You join the work of three builders on "Toadal Eclipse", a browser idle game about toads. Read ${S}/kit/BRIEF.md and ${S}/kit/PHASE1.md. Your copy is ${S}/wt-first (branch first). Merge the branches f-shop, f-catch and f-moon into it, one after the other, and settle every conflict so that both sides keep working. What the builders say about their parts:
${JSON.stringify(ok, null, 1)}

Then make sure that the three parts are one game:
1. Play the first three minutes in real time on 390x844 and on 1280x800, several times, with quick, slow and careless hands (scripts are fine: ${S}/kit has many). Write down what happens when. The shop fetched by the tongue, Gerald's first catch, the fly across the Moon, the eyebrow, the title and the first postcard come one after another; none runs into another, none is skipped, none is said over the wrong picture, and a tap on a fly works all the time. If two of them meet, one waits.
2. node tools/check.js , then the page tests: serve your copy (GAME=${S}/wt-first PORT=8184 nohup node ${S}/kit/serve.js > ${S}/serve8184.log 2>&1 & and note the process id) and run bash ${S}/proto/suite.sh 8184 3 > ${S}/suite-first.log 2>&1 in the background, about five minutes; look at the log when it should be done. A test that fails only under load is run again alone with ${S}/proto/one.sh 8184 <name> <file>. Tests that check something that was changed on purpose are brought up to date in ${S}/proto and named in your report.
3. node ${S}/kit/pace.js ${S}/wt-first in the background, about two minutes. It must say ok.
4. Open every save in ${S}/kit/saves: nothing from the first minutes turns up there, nothing is lost.
5. Freeze it: git archive first into ${S}/snap/first1 (make the folder new), serve that on port 8166, leave that server running, write its process id to ${S}/serve8166.pid , and give the address in your report.
Commit in wt-first; every commit message ends with these two lines:
${LINES}
${MACHINE}`
const joined = await agent(joinText, { label: 'join', phase: 'Join', schema: JOIN })
if (!joined) return { stopped: 'nobody has joined it', built: ok }
const FOUND = { type: 'object', required: ['verdict', 'timeline', 'findings', 'best'], properties: { verdict: { type: 'string', enum: ['ready', 'ready after small fixes', 'not ready'] }, timeline: { type: 'string', description: 'what you saw, felt and did, minute by minute, and where you would have left' }, best: { type: 'array', items: { type: 'string' } }, findings: { type: 'array', maxItems: 8, items: { type: 'object', required: ['title', 'severity', 'steps', 'seen', 'fix'], properties: { title: { type: 'string' }, severity: { type: 'string', enum: ['must fix', 'should fix', 'small'] }, steps: { type: 'string' }, seen: { type: 'string' }, place: { type: 'string' }, fix: { type: 'string' }, picture: { type: 'string' } } } } } }
const PLAY = (url, dir, old) => `The game to try is a frozen copy: ${url || 'http://localhost:8166/'} , files in ${dir}. For comparison the version that is live today: files in ${old} (serve it yourself if you need it: GAME=<dir> PORT=<a free port above 8300> node ${S}/kit/serve.js). Playwright with Chromium is installed (require('playwright') works from any folder; install nothing); ${S}/kit holds scripts that show how to tap, hold, film and load a save (localStorage 'toadal-eclipse' before the page loads), copy what you need into your own folder. Look at pictures with the Read tool. Let at least two games run in real time without touching the clock. Each finding is tried twice and comes with exact steps, what you saw, the place in the code and the smallest fix. Not to be reported: how the frogs, the pond and the Moon are drawn (being redone), and the dry British tone. ${MACHINE}`
const players = [
  { key: 'phone', who: `You have never heard of this game. A friend sent you a link, you are on a bus with a phone (390x844, taps, thumbs; a second go on 360x640) and you have three minutes, which may become fifteen. Afterwards you are asked: what is this about, what do you want next, would you open it again tomorrow, would you send it on? Then look closely at what you saw: does every joke come with its picture, does your own tapping go on mattering, do you see your toads at work, can you read and reach what you can pay for, does anything jump, lag, cover something else or come twice?` },
  { key: 'desk', who: `You have never heard of this game. You have found it on a store page and play it at a laptop (1366x650 and 1280x800, mouse, now and then the keyboard) for a quarter of an hour. You have played Cookie Clicker, Universal Paperclips and Antimatter Dimensions. Is it fun from the first second, do you always know what you are saving for, does the shop help you or drown you, does the Moon stay in your head? Film the first ninety seconds and judge them as the trailer they are meant to be.` },
  { key: 'owner', who: `You are the owner. You know this game by heart, you have reached the Moon, and you open it every day. Use every save in ${S}/kit/saves on a phone and at a desk, in both versions, side by side: is everything you use there and better, above all the shop (auto-buy, saving up, all of them, ten at once, the king's card), are your catches, your numbers and your tongue as you like them or better, does anything from a first life turn up in your old pond? Then break the new things: reload in the middle of every new scene, tap wildly through them, use only the keyboard, switch Calm on, turn the phone, leave the page and come back, start a new life, play a first life with an odd fly, the great burp, a visitor or a postcard at the same moment. Read the whole diff: git -C ${S}/wt-first diff court first .` },
]
let last = null, rounds = []
for (let n = 1; n <= 2; n++) {
  phase('Play')
  const url = 'http://localhost:8166/', dir = `${S}/snap/first${n}`
  const seen = (await parallel((n === 1 ? players : players.slice(1)).map(p => () => agent(`${p.who}\n\n${PLAY(url, dir, `${S}/snap/court1`)}\nYour own folder: ${S}/work-play-${p.key}${n}/ (make it).${n > 1 ? `\nA round of repairs has just been made after these findings; look first whether they are really gone and whether the repairs broke anything:\n${JSON.stringify(rounds[rounds.length - 1], null, 1)}` : ''}`, { label: `play:${p.key} ${n}`, phase: 'Play', schema: FOUND }).then(r => (r ? { who: p.key, ...r } : null))))).filter(Boolean)
  if (!seen.length) return { stopped: 'nobody could play', built: ok, joined, rounds }
  last = seen
  const todo = seen.flatMap(r => r.findings.map(f => ({ who: r.who, ...f }))).filter(f => f.severity !== 'small' || n === 1)
  log(`round ${n}: ${seen.map(r => `${r.who}: ${r.verdict}`).join(', ')}; ${todo.length} things to mend`)
  rounds.push(todo)
  if (!todo.length) break
  phase('Mend')
  await agent(`You look after "Toadal Eclipse", a browser idle game about toads. Read ${S}/kit/BRIEF.md and ${S}/kit/PHASE1.md. Your copy is ${S}/wt-first (branch first). Fresh players have found the following. Try each one yourself first. Mend what is right, the smallest way that really solves it; if one is wrong or would make the game worse, leave it and say why:
${JSON.stringify(todo, null, 1)}
Then: node tools/check.js , the page tests that touch what you changed (${S}/proto/one.sh PORT name file, or the whole ${S}/proto/suite.sh PORT 3 in the background), node ${S}/kit/pace.js ${S}/wt-first in the background, and a film of the first ninety seconds at 390x844 and 1280x800. Commit; every commit message ends with these two lines:
${LINES}
At the end freeze it again: git archive first into a new folder ${S}/snap/first${n + 1} , stop the server whose process id is in ${S}/serve8166.pid , serve the new folder on port 8166 instead and write the new process id into that file.
${MACHINE}`, { label: `mend ${n}`, phase: 'Mend', schema: { type: 'object', required: ['mended', 'left', 'tests'], properties: { mended: { type: 'string' }, left: { type: 'string' }, tests: { type: 'string' } } } }).then(r => rounds.push(r))
}
return { built: ok, joined, last, rounds }