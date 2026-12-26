export const meta = {
  name: 'toad-two-looks-round-three',
  description: 'The two best looks (ink, cut paper) get their big mistakes repaired, and fresh eyes check them again, until they can be shown to the owner',
  phases: [
    { title: 'Repair', detail: 'one artist per look, with the decided changes' },
    { title: 'Check', detail: 'two fresh pairs of eyes per look' },
  ],
}
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const K = `${S}/artkit`
const RULES = `Four cores are shared with others: one browser or one render at a time, no command over 60 seconds, no waiting in loops, stop only what you started yourself, by its process id. Nothing is sent to any service outside this machine. The pictures in refs/ belong to other people: learn from them, trace nothing, copy no character.`
const LOOKS = [{ key: 'ink', name: 'ink that means it' }, { key: 'paper', name: 'cut out of painted paper' }]
const DONE = { type: 'object', required: ['key', 'done', 'different', 'weak', 'how'], properties: { key: { type: 'string' }, done: { type: 'string', description: 'which of the decided changes are done, one line each' }, different: { type: 'string', description: 'what you solved differently, and why' }, weak: { type: 'string', description: 'what is still not good, honestly' }, how: { type: 'string', description: 'which file paints what, and the commands' } } }
const CHECK = { type: 'object', required: ['first_glance', 'points', 'new_faults', 'owner_would_say', 'show', 'score', 'fix'], properties: {
  first_glance: { type: 'string', description: 'what you saw and felt in the first two seconds' },
  points: { type: 'array', items: { type: 'object', required: ['point', 'state', 'where'], properties: { point: { type: 'string' }, state: { type: 'string', enum: ['good', 'better, not good', 'not done', 'worse'] }, where: { type: 'string' } } } },
  new_faults: { type: 'array', items: { type: 'string' } },
  owner_would_say: { type: 'string', description: 'the sentence the owner would write when he opens this picture on his phone' },
  show: { type: 'boolean', description: 'true only if you would bet that he does not write uncanny, vibecoded, blurry, or that something is off about the mouth' },
  score: { type: 'number', description: '0 to 10, where 7 is a picture you would find on the front page of a store' },
  fix: { type: 'array', maxItems: 5, items: { type: 'string' }, description: 'what must still be changed before he sees it, concrete, the most important first' } } }
const paint = (l, n, before) => `You are an illustrator and art director whose games have been published, and you draw with code. You take over a picture that has been through two rounds and is close to being good.

Read, in this order: ${K}/ART.md (the brief and the owner's own words), ${K}/dir-${l.key}.md (the look: ${l.name}), then ${S}/art/ROUND3-${l.key}.md (what has been decided for this round, and everything the judges wrote). Then look with the Read tool at ${S}/art/${l.key}/${n === 1 ? 'screen-2.png, close-2.png' : `screen.png, close.png, strike.png, cast.png`} and at the references it is measured against: ${S}/refs/art/pub/*library_hero.jpg, ${S}/refs/boards/*.png (photographs of every animal in the picture), and the notes in ${K}/animals/.

Your folder is ${S}/art/${l.key}/ . The code is there and works; version 2 of it is kept in v2/, do not touch that. Write nowhere else.
${before ? `\nTwo fresh pairs of eyes have just looked at the last version of this round. What they found has to be dealt with now, before anything else:\n${before}\n` : ''}
${n === 1 && !before ? `A colleague began this round and was interrupted after twenty minutes. What they did and in which order is in ${S}/art/${l.key}/HANDOVER.md . Their files are in place and unfinished: everything changed after 10:13 is theirs (ls -la --time-style=+%H:%M), the complete version 2 is in v2/. By their own account ${l.key === 'ink' ? 'the sky, the Moon, the trees, the hero and the six steps of the catch hold, and they were redrawing the crowd, beginning with the bullfrogs' : 'the hero, the flies, the tongue with the rolled end, the Moon and the new scene hold, and they were cutting new trees'}. Render what is there, look at it critically, keep what is good and go on. Save a finished-looking screen.png, close.png and phone.png early and again after every good step, so that nothing is lost if you are interrupted too.
` : ''}
How to work:
1. Do the decided changes in the order of their numbers. The first three decide whether the owner ever sees this look. If a change means drawing an animal, a tree or a face again from nothing, do that; do not patch.
2. Keep what the list says stays. It is why this look is still here.
3. The face of "you" with his mouth open and the tongue out is the logo of the game, and the owner has complained about mouths five times. Draw it as often as it takes. Look at it at 1600 px, at 400 px and at 90 px.
4. After every step look at the picture at full size, at 1x and at phone size, beside a published game. Turn it upside down, mirror it and look at it in grey: that is how accidental faces, crooked shapes and loud corners are found. The last artist did not see a human head in a tree.
5. Everything is crisp. No blur, no soft glow over a drawing, no noise laid over everything.
6. Every animal stays its own drawing on a transparent ground with its own function, because this will become the game's art: about twenty-seven of them in one pond, by day, in the evening and at night, all of them moving.

Deliver, all in your folder:
- screen.png, 1680x1600: the whole picture as ART.md describes it, evening.
- close.png, 1600x1600: you, close, the tongue out, a fly just caught.
- phone.png: the screen scaled to 390 px width.
- strike.png, 2400x900: one catch in six steps side by side, you from the chest up, the same size in all six: he has seen it; the mouth is open and the tongue half way; the fly is stuck to the tip; it is on its way home; the mouth is shut, a wing still looks out and the eyes have sunk in to push it down; nothing has happened. No lettering.
- cast.png, 2400x1600: the seven kinds of the first life, large, once or twice each, on the plain colour of the pond, true enough that somebody who keeps frogs names every one of them. No lettering.
${RULES}
Plan for ten to fifteen rounds of looking and changing. Hand in when you would put your own name on it.`
const EYES = [
  `You are an illustrator of picture books who also keeps frogs, and you are known for being right and not kind. Look at the drawing: mouths, tongues, eyes, hands, accidental faces or shapes, anything that looks made by a program, anything a frog does not have. Crop and zoom (write crops only to ${S}/art/judges/r3/). Turn the picture upside down, mirror it, look at it in grey and as black shapes.`,
  `You choose games for the front page of a store, see two hundred screenshots a day, and have to decide in two seconds. Look first at the phone size only, then at the whole picture beside published games (${S}/refs/art/pub/*library_hero.jpg, ${S}/refs/art/steam/*.jpg), then at the close-up. Is it one picture with a look of its own? Do you smile? Do you want to catch the flies? Do you find the Moon? Would you know this game again tomorrow?`,
]
const check = (l, who) => `${who} You have not seen how this was made. Read the sections "The owner, in order" and "What that adds up to" in ${K}/ART.md, then only the decided list at the top of ${S}/art/ROUND3-${l.key}.md (not the judges below it, so that you see with your own eyes). The pictures, open them with the Read tool: ${S}/art/${l.key}/phone.png , ${S}/art/${l.key}/screen.png , ${S}/art/${l.key}/close.png , ${S}/art/${l.key}/strike.png , ${S}/art/${l.key}/cast.png . The version before is screen-2.png and close-2.png in the same folder; look at it last.
Go through the decided points one by one and say for each whether it is really good now, with the place in the picture. Then what is new and wrong. Then put yourself in the owner's place: he has turned down every drawing so far, he is tired of being shown things that are nearly good, and he looks at it on a phone or a laptop for five seconds. ${RULES}`
const out = await parallel(LOOKS.map(l => async () => {
  let before = '', last = null, seen = []
  for (let n = 1; n <= 3; n++) {
    const made = await agent(paint(l, n, before), { label: `repair:${l.key} ${n}`, phase: 'Repair', schema: DONE })
    if (!made) { log(`${l.key}: interrupted`); break }
    last = made
    seen = (await parallel(EYES.map((w, i) => () => agent(check(l, w), { label: `check:${l.key} ${n} ${i ? 'store' : 'illustrator'}`, phase: 'Check', schema: CHECK })))).filter(Boolean)
    log(`${l.key}, go ${n}: ${seen.map(q => `${q.score} (${q.show ? 'can be shown' : 'not yet'})`).join(', ')}`)
    if (!seen.length || seen.every(q => q.show)) break
    before = seen.map((q, i) => `Eyes ${i + 1} (${q.score} of 10). First glance: ${q.first_glance}\nNot good yet: ${q.points.filter(p => p.state !== 'good').map(p => `${p.point}: ${p.state}, ${p.where}`).join(' | ')}\nNew and wrong: ${q.new_faults.join(' | ')}\nMust change: ${q.fix.map((f, k) => `${k + 1}. ${f}`).join(' ')}`).join('\n\n')
  }
  return { key: l.key, made: last, seen }
}))
return out.filter(Boolean)