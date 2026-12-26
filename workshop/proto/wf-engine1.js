export const meta = {
  name: 'toad-cut-paper-engine-one',
  description: 'The game learns to use paper sheets: first everything invisible, proven dot for dot and measured, so that the new drawings can come in one after another',
  phases: [
    { title: 'Build', detail: 'steps 0, 1 and 2 of the engine plan' },
    { title: 'Check', detail: 'nothing visible has changed, nothing is slower' },
  ],
}
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const RULES = `Four cores are shared with others: one browser at a time, no command over 60 seconds in the foreground (longer ones in the background, with a look at the log later), no waiting in loops, stop only what you started yourself, by its process id. Nothing is sent to any service outside this machine. Install nothing.`
const LINES = `(your own attribution lines)`
const DONE = { type: 'object', required: ['done', 'proof', 'speed', 'open', 'how'], properties: { done: { type: 'string' }, proof: { type: 'string', description: 'what was compared dot for dot, with the result' }, speed: { type: 'string' }, open: { type: 'string', description: 'what is not done or uncertain' }, how: { type: 'string', description: 'for whoever brings in the first drawings: which call does what, with an example' } } }
const CHECK = { type: 'object', required: ['same', 'slower', 'faults'], properties: { same: { type: 'string' }, slower: { type: 'string' }, faults: { type: 'array', items: { type: 'object', required: ['what', 'where', 'fix'], properties: { what: { type: 'string' }, where: { type: 'string' }, fix: { type: 'string' } } } } } }
const build = before => `You are the engineer of "Toadal Eclipse", a finished browser idle game: plain script files, one global window.TE, a 2D canvas and a page around it, no build step; it must also work when index.html is opened from a folder. Everything in it is drawn by code while it runs. Now it gets a new look, cut out of paper, whose pictures are painted ahead and laid down with drawImage. Artists are cutting them at this moment; you make the game ready to take them in, one family after another, without a single slow frame and without anybody seeing a difference before the drawings come.

Read: ${S}/kit/BRIEF.md (house rules), ${S}/paper/PLAN.md sections 1, 2 and above all 4 (the engine, function by function; section 4.8 are the steps, 4.9 what is measured), and ${S}/toy/paper/page/paper.js (a colleague's page in which the big toad, his tongue and the flies already run on sheets; it is still being mended, read only).
Your copy: git -C ${S}/wt-first worktree add ${S}/wt-paper -b paper first (if ${S}/wt-paper is there already, go on in it). Branch first is still getting small repairs by somebody else: never write in wt-first, and merge first into paper at the end.
${before ? `\nSomebody has checked your work. Mend this first:\n${before}\n` : ''}
Do steps 0, 1 and 2 of section 4.8, in this order, each a commit of its own:
0. The baseline: measure the game as it is (4.9), write the numbers and the commands into ${S}/paper/engine/BASELINE.md . Then js/sheets.js and an empty js/sheet-table.js, with everything 4.1 asks of them (want, has, ready, on, draw, cut, puppet, shape, tint, off), and tools/sheets.js, which gathers ${S}/paper/out/*.json (some are there already or will come while you work; the contract is section 2 of the plan) into the table. Try it with two or three of the finished sheets on a page of your own, not in the game.
1. Every anchor through TE.toads.at() and one BOX, with the OLD numbers in the table. Search the whole of js/ for the constants that know the old proportions (the plan lists them, and may have missed some). Proof: at least twelve stills of the running game with a frozen clock and fixed chance (every pond, phone and wide page, evening and night, a late pond with everybody in it, hats, crowns, a carried toad, a swimming one, the egg page, the Guide) are the same dot for dot before and after. This is the dangerous step.
2. lit() with o.paper as described in 4.3, and js/tongue.js behind a switch. The old look stays exactly as it is.
House style: read the files around you first; comments say why, in plain dry British English; no dead code, no half-finished switches that a player could meet. After every step: node tools/check.js , the page tests that touch what you changed (${S}/proto/one.sh PORT name file; the whole suite with ${S}/proto/suite.sh PORT 3 in the background once at the end), the page opened from a folder.
Every commit message ends with these two lines:
${LINES}
${RULES}`
const check = r => `You check the work of an engineer on "Toadal Eclipse" (a browser game; ${S}/wt-paper , branch paper, compared with branch first in ${S}/wt-first ; read only, both). The game was made ready to take in new drawings later. Until then NOTHING may look or behave differently, and nothing may be slower.
What the engineer says: ${JSON.stringify(r)}
Do not trust it. Read the whole diff (git -C ${S}/wt-paper diff first...paper). Make stills of your own of both versions with a frozen clock and fixed chance, other moments and sizes than theirs, and compare them dot for dot; poke animals at their edges, stack them, put hats and crowns on them, let them swim, give the big one every body; open a late pond from ${S}/kit/saves. Measure frame times old and new in turn (${S}/paper/engine/BASELINE.md says how). Open the page from a folder (file://). Run node tools/check.js in the copy and ${S}/proto/suite.sh with a server of your own (GAME=${S}/wt-paper PORT=<free port above 8500> node ${S}/kit/serve.js). Look at js/sheets.js as somebody who has to use it on a bad telephone line: a sheet that never comes, comes late, comes twice, is broken.
Report only what is really wrong, with the place and the smallest repair. Write only into ${S}/paper/engine/check/ . ${RULES}`
let before = '', made = null, seen = null
for (let n = 1; n <= 3; n++) {
  phase('Build')
  made = await agent(build(before), { label: `engine ${n}`, phase: 'Build', schema: DONE })
  if (!made) return { stopped: 'interrupted' }
  phase('Check')
  seen = await agent(check(made), { label: `check ${n}`, phase: 'Check', schema: CHECK })
  if (!seen || !seen.faults.length) break
  log(`${seen.faults.length} faults found in go ${n}`)
  before = seen.faults.map((f, i) => `${i + 1}. ${f.what} | ${f.where} | ${f.fix}`).join('\n')
}
return { made, seen }
