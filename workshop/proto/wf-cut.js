export const meta = {
  name: 'toad-cut-paper-workshop',
  description: 'Many artists cut the drawings of the game out of paper, one parcel each; a strict eye looks at every parcel, and what does not hold up is cut again',
  phases: [
    { title: 'Cut', detail: 'one artist per parcel, as soon as what it needs is there' },
    { title: 'Look', detail: 'one strict eye per parcel, beside the approved picture' },
  ],
}
// args: { parcels: [{ key, title, needs: [] }], notes: { key: 'extra words for one parcel' } }
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const P = `${S}/paper`
const RULES = `Four cores are shared with others: one render at a time, a browser only if your parcel is about the page, no command over 60 seconds, no waiting in loops, stop only what you started yourself, by its process id. Nothing is sent to any service outside this machine. Install nothing. Save early and often: files that are there survive an interruption.`
const MADE = { type: 'object', required: ['key', 'finished_before', 'files', 'proof', 'kb', 'left_out', 'numbers', 'weak'], properties: { key: { type: 'string' }, finished_before: { type: 'boolean', description: 'true only if paper/done/<key>.json was there when you began' }, files: { type: 'array', items: { type: 'string' } }, proof: { type: 'array', items: { type: 'string' }, description: 'full paths of the pictures that show the work, the best first' }, kb: { type: 'string' }, left_out: { type: 'string', description: 'what of the parcel is missing and why' }, numbers: { type: 'string', description: 'what the engine has to know: names, anchors, sizes, how parts hang together, what differs from the plan' }, weak: { type: 'string', description: 'what you would do better with more time, honestly' } } }
const SEEN = { type: 'object', required: ['pass', 'same_hand', 'must', 'should', 'best'], properties: { pass: { type: 'boolean', description: 'true if all of it can go into the game beside the approved picture' }, same_hand: { type: 'string', description: 'does it look as if the hand that cut the approved picture had cut it' }, must: { type: 'array', items: { type: 'object', required: ['thing', 'what', 'fix'], properties: { thing: { type: 'string' }, what: { type: 'string' }, fix: { type: 'string' } } }, description: 'what the owner would write back about, or what a player would not recognise' }, should: { type: 'array', items: { type: 'string' } }, best: { type: 'string' } } }
const cut = (p, before) => `You cut paper. "Toadal Eclipse" is a browser idle game about a bored toad whose tongue grows until it reaches the Moon. Its owner has chosen a new look for the whole game, cut out of painted paper, after turning down many others as "blurry", "uncanny" and "vibecoded"; what they love is that it is crisp, comical and dry. About twenty artists cut the rest of the game now, and it has to look like ONE hand.

If ${P}/done/${p.key}.json exists, your parcel is finished: read it, hand in what it says with finished_before true, and do nothing else.

Your parcel: ${p.key}, "${p.title}".
1. Open the approved picture with the Read tool: ${S}/art/paper/screen.png , and cast.png in the same folder.
2. Read ${P}/PAPER.md (the rules of the look, the tools, the list of old mistakes), then sections 1 and 2 of ${P}/PLAN.md (what is settled, the contract for what you hand in), then your own parcel in section 3 (search for "${p.key}"). Nothing else of the plan.
3. node ${S}/plan-work/src/pshow.js ${p.key} 2000 shows everything known about each of your things: where the game paints it, when a player sees it, at which size, how it moves. The old drawings are in ${S}/wt-first/js (read only): take the idea and the joke from them, never the drawing.
4. Look whether somebody has begun before you (${P}/things/${p.key}*.js, ${P}/bake, ${P}/proof): go on from there.
${(args.notes || {})[p.key] ? `5. ${args.notes[p.key]}\n` : ''}
${before ? `\nA strict eye has just looked at this parcel. Deal with every point first, then look at the whole parcel again:\n${before}\n` : ''}
How to work: the thing the player sees first and largest comes first. After each thing look at it with the Read tool: at its real size on the phone, on the ground on which it will lie, beside something approved; then larger; then as a black shape. Real animals: photographs are in ${S}/refs/boards/ and notes in ${S}/artkit/animals/. A face is cut as often as it takes: mouths are what the owner complains about first. When everything is there, make the proof the parcel asks for, bake your sheets, and go through PAPER.md's list of old mistakes once more with your own pictures open.
Everything the parcel lists has to be there: count at the end (pshow shows the names).
${RULES}`
const look = (p, m) => `You are the strict eye of a workshop: an illustrator who works with paper and scissors, known for being right and not kind. The game "Toadal Eclipse" is being cut out of painted paper by about twenty people, and it has to look like one hand. The owner has turned down many drawings as "blurry", "uncanny", "vibecoded", and complained five times that something was off about the mouths.

Open with the Read tool, in this order: the approved picture ${S}/art/paper/screen.png , then the proof pictures of the parcel "${p.title}" (${p.key}): ${m.proof.join(' , ')} . Then make pictures of your own: cd ${P}/kit && node sheet.js <names> ${P}/look/${p.key}-<n>.png (names: node ${S}/plan-work/src/pshow.js ${p.key} 400 , or look into ${P}/things/${p.key}*.js), at the real sizes on a phone, on the ground they will lie on, beside approved things. The rules are in ${P}/PAPER.md , what was asked for is in ${P}/PLAN.md , section 3, "${p.key}".
What the artist says: left out: ${m.left_out} | weak: ${m.weak}
Questions: Is it the same hand (pieces, edges, planes, shadow, paints, few pieces, nothing mirrored)? Does one know at once what it is, at its real size? Does a face look right: mouth, lids, eyes? Is the joke still there, dry? Is anything rude, cute, glossy, blurred, or made by a program? Is everything there that the parcel lists? Do parts fit together where they meet, in every pose?
"must" is only what the owner would write back about, what a player would not recognise, or what is missing; say exactly how to mend it. Everything else is "should". If there is no "must", pass it and write ${P}/done/${p.key}.json : { "key", "files", "proof", "kb", "left_out", "numbers", "should" } , with the artist's own words for files (${JSON.stringify(m.files)}), kb (${JSON.stringify(m.kb)}) and numbers: ${JSON.stringify(m.numbers)} . Write nothing else outside ${P}/look/ .
${RULES}`
const all = args.parcels
const by = Object.fromEntries(all.map(p => [p.key, p]))
const going = {}
async function work(p) {
  let before = '', made = null, seen = null
  for (let n = 1; n <= 3; n++) {
    made = await agent(cut(p, before), { label: `cut:${p.key}${n > 1 ? ' ' + n : ''}`, phase: 'Cut', schema: MADE })
    if (!made) { log(`${p.key}: interrupted`); return { key: p.key, ok: false, why: 'interrupted' } }
    if (made.finished_before) return { key: p.key, ok: true, passed: true, made }
    seen = await agent(look(p, made), { label: `look:${p.key}${n > 1 ? ' ' + n : ''}`, phase: 'Look', schema: SEEN })
    if (!seen) return { key: p.key, ok: true, passed: false, made }
    log(`${p.key}, go ${n}: ${seen.pass ? 'passed' : seen.must.length + ' to cut again'}`)
    if (seen.pass || !seen.must.length) return { key: p.key, ok: true, passed: true, made, should: seen.should, best: seen.best }
    before = `Must:\n${seen.must.map((f, i) => `${i + 1}. ${f.thing}: ${f.what} | ${f.fix}`).join('\n')}\nShould:\n${seen.should.map(s => `- ${s}`).join('\n')}\nSame hand? ${seen.same_hand}`
  }
  return { key: p.key, ok: true, passed: false, made, open: seen.must }
}
const start = p => (going[p.key] ||= (async () => {
  const needs = await Promise.all(p.needs.filter(k => by[k]).map(k => start(by[k])))
  const missing = needs.filter(r => !r || !r.ok)
  if (missing.length) return { key: p.key, ok: false, why: `waits for ${missing.map(r => r && r.key).join(', ')}` }
  return work(p)
})().catch(e => ({ key: p.key, ok: false, why: String(e && e.message).slice(0, 200) })))
return await Promise.all(all.map(start))
