export const meta = {
  name: 'toad-two-looks-surgery',
  description: 'A closed list of small operations on the two looks (ink, cut paper), then one stranger and one surgeon look at each, before the owner sees them',
  phases: [
    { title: 'Operate', detail: 'one artist per look, a closed list and nothing else' },
    { title: 'Check', detail: 'one stranger who knows nothing, one illustrator who keeps frogs' },
  ],
}
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const K = `${S}/artkit`
const RULES = `Four cores are shared with others: one browser or one render at a time, no command over 60 seconds, no waiting in loops, stop only what you started yourself, by its process id. Nothing is sent to any service outside this machine.`
const LISTS = {
  ink: `YOU, the big toad
1. HIS MOUTH, SHUT (strike.png 1, 5 and 6, and the middle of cast.png). Everybody sees bread: a cream strip, a shadow line under it, a flat tan slab with a straight bottom, boxed in by two black brackets. Take out the strip, the line under it and both brackets. Draw one pale shape in the colour of his lip that begins at the mouth line and runs on behind the forearms without a gap, and never a box with corners of its own. Shade only its underside and the side away from the Moon, with two soft folds. Cover the eyes: what is left must look like the throat of a toad, not like a loaf and not like a second mouth.
2. HIS THROAT KEEPS ITS COLOUR. Today it is tan when shut and black when open, so it blinks at every catch, and under the open jaw two black cushions stick out (screen.png 642-740 and 940-1056, y 1230-1335). His own dark olive skin instead, and ink only as the line under the jaw. A rough test that works: ${S}/_judge_store/test_pair.png
3. HIS BACK (425-660, 1030-1425) is a black shell, a beetle's wing case, an armchair: there is no green in it, and the green stops dead at his arm. Paint it in the dark olive of his left cheek (108,125,51) from head to haunch, with one blotch and a few warts that run across from the lit side, and black only in the outer third. The violet edge ends blunt instead of in two sabre points (499,1315) and (435,1376). The two black knobs outside it go (598,1068) and (523,1157).
4. THE BARE TONGUE (strike.png 2, and wherever it is seen without a fly) is a pink shaft with a round knob, a shine and a slit. It is rude, and somebody will post it. A broad flat paddle that widens slowly, bent forwards in its flight, its end nearly straight with one shallow dent in the middle as a real toad's has. No knob, no slit, no shine.
5. THE CAUGHT FLY has a lime stripe that begins at the corner of its mouth (1055-1070, 488-541) and looks like dribble. Put the sheen low on its flank. Nothing hangs from the mouth.
THE PICTURE
6. LOWER LEFT CORNER: two brown lumps at phone size. The swimming peeper leaves this picture, and the Surinam toad lies alone in open water, without the six thorns on her flank (194-245, 1407-1457). A rough test that works: ${S}/_judge_store/test_corner.png
7. LEAVES: every notch ends in stacked spikes, because the outline has been pasted again a little lower. One clean point each, yours first (980-1010, 1560-1600), and its veins run to the notch (a loose one like a chicken's foot at 690-776, 1493-1565). The tree frog's leaf is sawn off square at its right end (1586, 1130-1175).
8. The black ovals under the dart frogs, the red-eyed frog and the calling peeper look like holes over which they hover. A shadow touches whoever throws it, and is a darker green of the leaf.
SMALL SLIPS, a stroke or two each
9. Right peeper: an arm for the loose hand (350,1226), or no hand. Left peeper: a filled pale wedge instead of the letter V, no bars under the corners of his mouth, two bumps for the eyes. On both of them and on the tree frog the lid is a curved fold of skin no longer than the eye: the lid laid like a ruler belongs to you and the bullfrog alone.
10. Slate toad: a shoulder for the far arm (1060,825), and his mouth line ends inside the snout (1040,782). Left dart frog: a shoulder for the near arm (119,980), no pale chip under it (102,995). Brick toad: the eye white stays inside the lid (674,789), and his mouth line runs to the snout (640-705, 800-815). Tree frog: the black ring of the eye keeps off the mouth line (1485,1012), and there is one line for the mouth, no light stripe and no second black line under it. The cow has two eyes.
WHAT IS NOT TOUCHED: his open face, his folded hands, his lids, the Moon with the toad in it, the sky, the flies, the lettering, the colours, everything not named above. Both judges say that the brush has gone quiet and that any more polishing turns this into stock vector art. So wherever you do redraw something, let the brush be seen: a wet edge, two to four dry hairs at the end of a stroke, a line that swells. Round nothing off.`,
  paper: `YOU, the big toad, and the catch
1. THE END OF THE TONGUE (screen.png, close.png, strike.png 2, 3 and 4). Everybody who has seen it says bandage, toilet roll, scroll, rolled towel: "why is the fly holding a rolled up towel". The pale band across the fly goes, and so do the stripes ruled along it, the straight cut on its right and the spiral. The strip itself, in its own hot pink, swells into a fat round lobe about 210 px wide and 135 high. The fly is stuck on the front of it with its belly whole, and its lower hands are pressed into the pink: he is held, he holds nothing. The paler back of the tongue shows only as a crescent of about 25 px where the right-hand rim curls towards us, never along the bottom, where it turns into a smile. Two rough tests by two judges, now and proposed side by side: ${S}/art/judges/r3/pa/pa_mock2_phone.png (the lobe) and ${S}/judge_front_fresh_1714/mock_phone.png (only the colour). Take what is best. In strike.png 2 the bare end is the same flat lobe with one shallow dent, no toilet roll on a stick, and no round knob on a shaft either: it must not look rude.
2. THE CAUGHT FLY is the same fly that was flying a moment ago (compare strike.png 2 and 3): the same body, the same red eyes. Two dark straps on a blue chest and goggles make dungarees and a very well known yellow film character: break the straps up into the short marks the other flies have. Eyes: solid red domes like all the others, a cream disc about half as wide as the eye with a small pupil in it, the dark caps thrown up like brows. He is as horrified as he is now. That face is what makes everybody smile, so lay the old one and the new one side by side at 390 px, and if the new one is less funny, keep the old eyes.
3. HIS RIGHT EYE NEEDS AIR. The tongue leaves 80 px of green to one eye and 9 to 12 px to the other, so on a phone that eye looks clipped. Take 16 to 18 px off the right side of the tongue between y 950 and 1110. Do not push the whole tongue to the left. In the shut face (cast.png, strike.png 1, 5 and 6) both nostrils sit some 60 px left of the middle of the mouth: move them to the middle, and to the same place in the open face, where the tongue may hide one of them.
4. strike.png 4: the fly lies on top of his upper lip and his nose and gives him joke-shop spectacles and a white moustache. It goes INTO the mouth: the upper lip lies over the fly, and the fly is a third smaller and lower.
5. His patches: a big one above a small one in the same places on both arms and both thighs, so they are pairs at phone size. Take one away on one side and move another.
THE PICTURE
6. The waving dart frog has a black wedge from the near eye to the snout that looks like a second, wide open mouth (392-432, 966-986). Fill it with the blue of his face. Tested: mock3_both.png in ${S}/judge_front_fresh_1714/
7. The tree frog on the reed: the reed runs through his second eye (1605,805), so turn his head until it misses both. The blue arm starts at his shoulder and not on his chin (1540,870). The panels between his pale flank bars have the colour of the pond and look like holes: paint them in the blue of his legs. The same for the red-eyed frog who sits.
8. Below the caught fly, where everybody looks, stands a dark box with a turquoise lid on the far shore (932-1075, 760-805) that nobody can name. It goes. So do the two blue rhombs in the big tree (1415,651) and (1526,664), and the cloud-shaped patches on the right-hand trees. Move the Moon's ring a little, so that its dark edge does not run on behind the fly's lower right leg (1060-1110, 650-695) like one leg too many.
9. Hands: the brown toad and the bullfrog have the same left paw, with three fingers. Four fingers in front, and two different hands.
10. Flies: the nine small ones are two drawings. Draw two more, and turn one of the green pair (998,130) and (938,160) into another.
11. The young one on the Surinam toad's back (234,1382) is a smiley with four teeth: its fingers hang under its smile. Give it a pose of its own, without a smile.
WHAT IS NOT TOUCHED: his open mouth and its lip, his face, the Moon with her bored look, the water, the trees that are not named, the lettering, the colours, everything not named above. No new texture, nothing smoother, nothing rounder: every edge is still cut with scissors.`,
}
const LOOKS = [{ key: 'ink', name: 'ink that means it' }, { key: 'paper', name: 'cut out of painted paper' }]
const DONE = { type: 'object', required: ['key', 'done', 'different', 'weak', 'how'], properties: { key: { type: 'string' }, done: { type: 'string', description: 'which operations are done, one line each' }, different: { type: 'string', description: 'what you solved differently, and why' }, weak: { type: 'string', description: 'what is still not good, honestly' }, how: { type: 'string', description: 'which file paints what, and the commands' } } }
const operate = (l, n, before) => `You are an illustrator whose games have been published, and you draw with code. A picture for a game about toads is one small operation away from being shown to its owner. You are the surgeon: a steady hand, a closed list, and nothing else.

Read ${K}/ART.md (the brief and the owner's own words) and the top of ${S}/art/ROUND3-${l.key}.md (what has been decided about this look: ${l.name}). Then look with the Read tool at screen.png, close.png, strike.png and cast.png in ${S}/art/${l.key}/ , and at the photographs of real toads and frogs in ${S}/refs/boards/ . How the code is laid out and the commands are in the report of the last artist: ${S}/art/${l.key}-last.md

Your folder is ${S}/art/${l.key}/ . Before you begin copy screen.png, close.png, phone.png, strike.png and cast.png to screen-3.png, close-3.png, phone-3.png, strike-3.png and cast-3.png and the code into a folder v3/ (if these exist already, leave them: they are the state before the operation). Write nowhere else.
${before ? `\nTwo fresh pairs of eyes have just looked at your colleague's version of these operations. Deal with this first:\n${before}\n` : ''}
THE CLOSED LIST (places are pixels in screen.png unless another picture is named)
${LISTS[l.key]}

How to work: one number after the other. After each one render, crop the place at double size and look at it, and then look at the whole at full size and at 390 px. If an operation makes the picture worse, undo it and say so. When all is done compare the new pictures with the -3 ones side by side: nothing may have changed that is not on the list. The owner has complained about mouths five times, so look at every mouth in the picture once more at the end, shut and open, at 1600, 400 and 90 px, and turn the picture upside down once.

Deliver in your folder, in the same sizes as before: screen.png (1680x1600), close.png (1600x1600), phone.png (390 px wide), strike.png (2400x900, the same six steps), cast.png (2400x1600). Crisp, no blur, no glow, no noise over everything. Every animal stays its own drawing with its own function on a transparent ground, because this becomes the art of the game.
${RULES}`
const COLD = { type: 'object', required: ['saw', 'tongue_end', 'shut_mouth', 'not_understood', 'funny', 'stop_or_scroll'], properties: {
  saw: { type: 'string', description: 'what you saw on the phone picture, in the order in which you saw it' },
  tongue_end: { type: 'string', description: 'what is at the end of the pink thing, and what is going on there' },
  shut_mouth: { type: 'string', description: 'what you see in the lower half of the face when the mouth is shut (strip of six pictures: the first, fifth and sixth)' },
  not_understood: { type: 'array', items: { type: 'string' }, description: 'everything you had to look at twice, could not name, or that looks odd, wrong, rude or unpleasant, with its place' },
  funny: { type: 'string', description: 'where you smiled, if you did' },
  stop_or_scroll: { type: 'string', description: 'would you have stopped scrolling, and does it look like a game somebody sells' } } }
const cold = l => `You are scrolling through your phone in the evening. You like games, you know nothing about this one, and nobody has told you anything. Open this picture with the Read tool and answer from the first two seconds: ${S}/art/${l.key}/phone.png . Then the same picture large: ${S}/art/${l.key}/screen.png . Then six moments from it, left to right: ${S}/art/${l.key}/strike.png . Say honestly what you see, not what you think it is meant to be. If something reminds you of something else (food, furniture, a household article, a body part, a film character), say so. Read no other file: you are a stranger, and that is what you are here for. Write nothing to disk.`
const CHECK = { type: 'object', required: ['operations', 'mouths', 'collateral', 'show', 'score', 'must_change'], properties: {
  operations: { type: 'array', items: { type: 'object', required: ['number', 'state', 'where'], properties: { number: { type: 'string' }, state: { type: 'string', enum: ['good', 'better, not good', 'not done', 'worse'] }, where: { type: 'string' } } } },
  mouths: { type: 'string', description: 'every mouth in the picture, open and shut: is anything about any of them odd' },
  collateral: { type: 'array', items: { type: 'string' }, description: 'what was changed or broken that was not on the list' },
  show: { type: 'boolean', description: 'true if you would now put it in front of the owner' },
  score: { type: 'number', description: '0 to 10, where 7 is a picture you would find on the front page of a store' },
  must_change: { type: 'array', maxItems: 3, items: { type: 'string' }, description: 'only what would really spoil it for him, concrete, with the place. Empty if there is nothing' } } }
const check = l => `You are an illustrator of picture books who also keeps frogs, and you are known for being right and not kind. A picture for a game about toads has just had a small operation. The owner has turned down every drawing so far; his words were blurry, uncanny, vibecoded, and "something is a little bit off about the mouths". He looks at it on a laptop or a phone for a few seconds, and then zooms in on the face.
Open with the Read tool, new and old: ${S}/art/${l.key}/ screen.png and screen-3.png, close.png and close-3.png, strike.png and strike-3.png, cast.png and cast-3.png. Crop and zoom as you like (write crops only to ${S}/art/judges/r4-${l.key}/). The photographs of the real animals are in ${S}/refs/boards/ .
This was the closed list:
${LISTS[l.key]}
Go through it number by number. Then look at every single mouth. Then look for what was changed or broken that is not on the list. At the end decide: does he see it now, yes or no? You are the last one before him. Small things he will never notice are not a reason for no; anything he would write back about is.
${RULES}`
const out = await parallel(LOOKS.map(l => async () => {
  let before = '', last = null, seen = null
  for (let n = 1; n <= 3; n++) {
    const made = await agent(operate(l, n, before), { label: `operate:${l.key} ${n}`, phase: 'Operate', schema: DONE })
    if (!made) { log(`${l.key}: interrupted`); break }
    last = made
    const [stranger, surgeon] = await parallel([
      () => agent(cold(l), { label: `stranger:${l.key} ${n}`, phase: 'Check', schema: COLD }),
      () => agent(check(l), { label: `check:${l.key} ${n}`, phase: 'Check', schema: CHECK }),
    ])
    seen = { stranger, surgeon }
    if (!surgeon) { log(`${l.key}: nobody could check`); break }
    log(`${l.key}, go ${n}: ${surgeon.score} (${surgeon.show ? 'he can see it' : 'not yet'}); the stranger did not understand ${stranger ? stranger.not_understood.length : '?'} things`)
    if (surgeon.show && !surgeon.must_change.length && n >= 1) {
      // the stranger's word counts as well: the end of the tongue and the shut mouth are what it is about
      const odd = stranger ? await agent(`Somebody who knows nothing has described a picture for a game about toads. The end of the tongue: "${stranger.tongue_end}". The shut mouth: "${stranger.shut_mouth}". Not understood or odd: ${JSON.stringify(stranger.not_understood)}. Meant is: a bored toad has caught a horrified fly, which is stuck to the end of his tongue; when shut, his mouth is one plain wide line over the throat of a toad. Did the stranger take the end of the tongue or the shut mouth for something else (a bandage, a towel, bread, teeth, something rude, a second mouth), or did they find a mouth odd? Judge only from these words. Use no tools.`, { label: `weigh:${l.key} ${n}`, phase: 'Check', effort: 'low', schema: { type: 'object', required: ['misread', 'what'], properties: { misread: { type: 'boolean' }, what: { type: 'string' } } } }) : null
      if (!odd || !odd.misread) break
      before = `A stranger who knew nothing misread the picture: ${odd.what}\nIn their own words: end of the tongue: ${stranger.tongue_end} | shut mouth: ${stranger.shut_mouth} | odd: ${stranger.not_understood.join(' | ')}\nMend only what was misread there.`
      continue
    }
    before = `The illustrator (${surgeon.score} of 10): must change: ${surgeon.must_change.map((f, k) => `${k + 1}. ${f}`).join(' ')}\nNot good yet: ${surgeon.operations.filter(p => p.state !== 'good').map(p => `${p.number}: ${p.state}, ${p.where}`).join(' | ')}\nMouths: ${surgeon.mouths}\nBroken on the way: ${surgeon.collateral.join(' | ') || 'nothing'}${stranger ? `\nA stranger who knew nothing: end of the tongue: ${stranger.tongue_end} | shut mouth: ${stranger.shut_mouth} | odd or not understood: ${stranger.not_understood.join(' | ')}` : ''}`
  }
  return { key: l.key, made: last, seen }
}))
return out.filter(Boolean)
