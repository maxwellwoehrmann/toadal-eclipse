export const meta = {
  name: 'toad-second-playtest-short',
  description: 'Five fresh testers play the merged game for twenty minutes: newcomer, middle game, eyes, hands, reader',
  phases: [{ title: 'Play', detail: 'newcomer, middle game, eyes, hands, reader, all at once' }],
}
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const FINDINGS = {
  type: 'object',
  required: ['findings', 'best', 'cut', 'verdict', 'not_tested'],
  properties: {
    findings: {
      type: 'array',
      description: 'What is wrong or could be clearly better, worst first. Checked twice.',
      items: {
        type: 'object',
        required: ['title', 'severity', 'what', 'evidence', 'fix'],
        properties: {
          title: { type: 'string' },
          severity: { type: 'string', enum: ['broken', 'bad', 'annoying', 'polish', 'idea'] },
          what: { type: 'string', description: 'What you did, what happened, what should have happened. Sizes, saves, how often.' },
          evidence: { type: 'string', description: 'Numbers, error text, or the full path of a picture you looked at' },
          where: { type: 'string', description: 'File and line in the frozen copy, if you can tell' },
          fix: { type: 'string', description: 'The smallest change that would put it right, as exactly as you can say it' },
        },
      },
    },
    best: { type: 'array', items: { type: 'string' }, description: 'What felt best and must not be broken' },
    cut: { type: 'array', items: { type: 'string' }, description: 'What is too much, and why: what you would take out, make rarer, or make quieter' },
    verdict: { type: 'string', description: 'A few honest sentences: is it more fun, more satisfying and better looking than the live game, and what is the one thing you would do next' },
    not_tested: { type: 'array', items: { type: 'string' }, description: 'What you did not get to, or could not judge' },
  },
}
const common = name => `Read ${S}/kit/REVIEW.md first, all of it: it says what this is, where it runs, the house rules, the tools and how to report. Your name is "${name}", so your folder is ${S}/work-review-${name}/ .
You have never seen this game before, and you owe nobody anything: if something is dull, ugly, confusing or too much, say so. Everything the game says or does that surprises you is worth a note, in either direction.
Look at what you make: put frames on one sheet, open the sheet with the Read tool, and describe what is really there and not what should be there.
THE OWNER WANTS THIS FINISHED SOON. You have twenty minutes: look at the clock now (date) and hand in when they are up, with what you have. Start with what a player would meet first and most often, and go for what is broken, bad or annoying. Leave out anything that is only a matter of polish unless it is a two-line fix. At most ten findings. If your part below is more than twenty minutes can hold, do the first half of it well and say in not_tested what is left.
Report through the structured output when you are done.`
const TESTERS = [
  {
    key: 'newcomer',
    phase: 'Play',
    prompt: `${common('newcomer')}

YOUR PART: the first twenty-five minutes, as somebody who has never played it.
Start with nothing saved. Play with real clicks and taps, at a human pace (two or three a second at the most, sometimes stopping to read), first on a phone (390x844, touch), then again on a desktop (1280x800, mouse). When the machine is too slow for real time, step the pond yourself at a steady 60 frames a second of game time, but keep the decisions human: look at the screen, decide, act. Take pictures as you go: at 10 s, 30 s, 1, 2, 3, 5, 8, 12, 18 and 25 minutes, and whenever something new happens.
Write down, minute by minute: what you were trying to do, what drew your eye, what you did not understand, when you were bored, when you laughed, and what the game said. Count how many things are said or shown to you in each minute: is it ever too much at once, does one thing talk over another, does anything cover the flies or the shop?
Then play the first ten minutes of the live game the same way, and say honestly which was better at which minute, and why.
Go through at least one change of life (metamorphosis): did you want to, did you understand it, how did it feel, and was the first minute of the new life good?
Find out whether you discover by yourself: holding the button, the Croak, pulling your tongue, picking up a toad, tapping Susan. What would have made you find it?`,
  },
  {
    key: 'middle',
    phase: 'Play',
    prompt: `${common('middle')}

YOUR PART: the middle of the game, where most of the hours are.
Play from the saves early10, mid8a and mid8b (put the text of the save into localStorage 'toadal-eclipse' before the page loads), on a desktop with a mouse and on a phone with touch. In each, about ten minutes of game time: catch, hold, croak, burp, buy one, ten and most, buy "All of them", stretch until you reach something new, catch every kind of odd fly (TE.game.spawnSpecial(id); the ids are in TE.game.data.SPECIALS), make pairs of them, let Susan take some, open what she has wrapped, thaw the ice, leave for an hour (set TE.game.state.last back) and come back.
Judge rhythm and weight: is each of these satisfying, is it over at the right moment, does it get in the way of the next catch? What happens when several of these come at the same time (a croak while a landmark is in the glass while a pair is acting while a fly-past goes over)? Provoke exactly that, several times, and film it. Which of them should wait for which?
Then ask the hardest question about an idle game: after ten minutes in the same pond, what is still fun, and what has started to grate? Listen to the narrator too: how often does it speak, does it repeat itself, does it say things that no longer fit?
Check that numbers tell the truth: the big count never runs backwards, what is said to be paid is paid, the price buttons agree with what you have.`,
  },
  {
    key: 'eyes',
    phase: 'Play',
    prompt: `${common('eyes')}

YOUR PART: how it looks. You are an art director with a good eye and little patience.
Make contact sheets: all eight ponds (garden drain golf forest desert moat frozen tarn) at noon, dusk, night and dawn; three stages of the game (m1, saves early10 and late); sizes 390x844, 844x390, 768x1024, 1280x800 and 1920x1080; Calm; the device in dark mode; rain, snow, after the rain; the shop at every hour, with every tab. Then film the moments: a catch, a long lick, a golden fly, a croak, a burp, a landmark in the glass, buying ten, a doubling, a pair, the midges, the fly-past, the farewell, the egg, the hatching.
Look for: anything hard to read (numbers over busy places, words over words, labels under buttons), things that overlap or are cut off, objects that seem to be in the wrong light or the wrong size next to their neighbours, crowding in the late pond, effects that are too large, too long or too many, colours that break the rules (pink is only for tongues and price buttons), jagged or blurred pictures, popping (something that appears or vanishes in one frame), and the moments of the live game that looked better before.
For each finding give the picture and say exactly where in it to look. Say what the five most beautiful things are as well.`,
  },
  {
    key: 'reader',
    phase: 'Play',
    prompt: `${common('reader')}

YOUR PART: you read. Both the words and the code. You need almost no browser.
THE CODE (${S}/snap/review/js, about forty-five files; the newest are arrivals, deliveries, crowd, answers*, hands, water, mirror, weather, light, lives, prizes, powers, pairs, swarms, moments, views, page, band, sounds, audio, bets, and the much changed scene.js, ui.js, main.js, core.js). Twelve people wrote these at the same time and I put them together, so look above all for what goes wrong BETWEEN files: two that both move, hide, colour, speak for or take over the same thing (V.lookAt, V.whip, V.tied, V.lent, q.away, q.up, q.on, q.show, q.hidden, q.mood, q.lean, q.rock, V.few, V.spawnIn, V.stop, V.due, A.state.hush); something that is set and never put back when it is cut short (a change of life, the ending, a resize, a hidden tab, time away, Calm being switched on); names, hooks and events used by one and no longer provided by another; lists that can grow for ever; work done every frame that need not be; saved state that is never read, or read before it exists in an old save; checks in tools/check.js that no longer check anything. Follow real paths through the code before you call something a bug, and give the exact chain of events that makes it happen. Use a small Node or Playwright script to prove the serious ones.
THE WORDS (js/text.js, js/data.js, and every string that any file shows or says). British spelling, no exclamation marks, no emoji, dry, warm, short, never explaining the joke. List: mistakes; jokes told twice in different places; lines that fall flat or explain themselves; lines that are cruel, or that could offend; descriptions of upgrades that do not say what they do or are no longer true (compare with the fx in data.js and the rules in core.js); facts that are presented as true and are not (say how you know).`,
  },
  {
    key: 'late',
    phase: 'Play',
    prompt: `${common('late')}

YOUR PART: the late game, the ending, and what comes after it.
Saves late and later, and beyond: buy genes, try every body and every pond (all eight), reach the Moon (S.run.stretch = 100 + S.life.eclipses * 4 and enough flies made, then tap it), and play the whole ending through once without skipping, on a phone and on a desktop. Film it, and judge it as a piece of theatre: the pace of every beat, whether the pictures, the words and the silences fit together now that light, water, sound and toads have all changed, and whether anything new (bets, moods, pairs, midges, answers, arrivals, weather, callers) barges in where it should not. Then the short ending the second time, skipping, reloading in the middle of it at five different moments, putting the Moon back, and life afterwards as the lamp.
The late pond is crowded: 46 toads, 44 flies, golden toads, cows, a stork, twenty souvenirs. Is it still readable, is it still fun to catch in, does your own toad still stand out? Which of the new things should be rarer there? How many canvas calls and milliseconds does a frame take compared with the live game (count2.js and perf.js in the kit; the same save in both)?
Does every pond give something of its own, and are any of them noticeably worse than the garden?`,
  },
  {
    key: 'hands',
    phase: 'Play',
    prompt: `${common('hands')}

YOUR PART: touching. You are five years old, and then you are a very precise engineer.
As a child: tap, stroke, drag, hold and throw everything, for a long time, with a mouse and with a finger (touch events, 390x844 and 844x390). Your own tongue, your face, your belly, your hats; every kind of toad: pick it up, throw it hard and softly, stack five, pull out the bottom one, drop it in the web, on the cow, on yourself, in the water, off the edge of the screen; cows, stork, souvenirs, houses, lamps, stars, clouds, trees, golden toads, reeds, cattails, the lotus, the lily pads, Susan and her strings; all of it again in the frozen lake, the desert and the storm drain. What feels wonderful, what feels dead, what does the wrong thing, what cannot be stopped once it has started, what stays stuck?
As the engineer: measure whether catching still comes first. In a middle and a late pond, put a real press exactly on two hundred flies (moving, sitting, on toads' heads, in front of Susan, the cow, the reeds, your own face, a toad's head, near the edges) with mouse and with touch, and count how many are caught by that press, and how long after it the tongue leaves. Do the same in the live game. Every press on a fly that does not catch it is a finding: say what took it. Then the same for a drag that starts on a fly, for two fingers at once, and for presses during a croak, a glass, a pair, a farewell.
Check that nothing of this is needed to play, and that a person who only uses the keyboard, or who has Calm switched on, has a good time too.`,
  },
  {
    key: 'breaker',
    phase: 'Play',
    prompt: `${common('breaker')}

YOUR PART: break it. Nobody's hours of play may be lost, and nothing may ever get stuck.
Old saves: take the seven in the kit, and also make ten from the live game (http://localhost:8123/) at different moments (as an egg, during the ending, with a full web, with every option set, after the ending, with a hat tower, with everything bought), load each in the new game, play on for a while, save, reload, compare the numbers. A save from the new game loaded in the live one must not lose anything important either.
Random hands: monkey.js for forty seconds with at least six different seeds (raise the timeouts in your copy if the machine is slow), and a better monkey of your own that knows the new things: pulling the tongue, throwing toads, tapping Susan, opening parcels, croaking, laying, hatching, resizing, hiding the tab, switching Calm, changing ponds and bodies, starting the ending, all at the worst possible moment. After each run check that everything comes to rest: no toad stuck in the air or missing, tongue home, Susan home, flies still coming, the shop usable, the count equal to the real number, no hush left on the sound, no error in the console.
Time: a tab hidden for an hour, a laptop asleep for a day, the clock put back, two tabs, storage full or blocked, reload at every stage of a change of life.
Weight: thirty minutes of game time stepped quickly in the late pond: does memory, the number of nodes, of audio nodes, of canvases or of any list keep growing? How long does a frame take on a phone (perf.js, count2.js, hot.js) at rest and in the worst moments, and what is the most expensive thing in it?
Keyboard and screen reader basics: every button reachable and named, focus never lost, dialogs closable with Escape.`,
  },
]
const WHO = ['newcomer', 'middle', 'eyes', 'hands', 'reader']
phase('Play')
const all = await parallel(TESTERS.filter(t => WHO.includes(t.key)).map(t => () => agent(t.prompt, { label: t.key, phase: 'Play', schema: FINDINGS }).then(r => (r ? { tester: t.key, ...r } : { tester: t.key, failed: true }))))
return all.filter(Boolean)
