export const meta = {
  name: 'toad-cut-paper-groundwork',
  description: 'Everything the game draws is listed, the cut-paper look becomes a toolbox with rules, all small pictures are converted on trial and judged, and the work is divided up',
  phases: [
    { title: 'List', detail: 'six readers go through every drawing in the game' },
    { title: 'Toolbox', detail: 'the approved look becomes a kit, a rule book and a converter' },
    { title: 'Judge', detail: 'which converted pictures hold up, which have to be cut by hand' },
    { title: 'Divide', detail: 'the whole job in parcels for many artists' },
  ],
}
const S = '/tmp/claude-0/s/994539699558/scratchpad'
const P = `${S}/paper`
const RULES = `Four cores are shared with others: one browser or one render at a time, no command over 60 seconds, no waiting in loops, stop only what you started yourself, by its process id. Nothing is sent to any service outside this machine. Install nothing.`
const ABOUT = `"Toadal Eclipse" is a finished browser idle game about a bored toad whose tongue grows until it reaches the Moon: plain script files, one global window.TE, a 2D canvas and a page around it, everything drawn by code. The owner has just chosen a new look for the whole game, "cut out of painted paper": ${S}/art/paper/screen.png (approved; open it with the Read tool). Everything the player ever sees has to get this look, in one hand, and nothing may become slower.`
const THINGS = { type: 'object', required: ['things', 'contracts', 'traps'], properties: {
  things: { type: 'array', items: { type: 'object', required: ['id', 'what', 'where', 'seen', 'size', 'moves', 'made', 'how'], properties: {
    id: { type: 'string', description: 'short and unique, for example hat.cone, fly.gold, pond.desert.back, icon.gene.fork' },
    what: { type: 'string', description: 'what it shows, in one sentence, with its joke if it has one' },
    where: { type: 'string', description: 'file and function, and who calls it' },
    seen: { type: 'string', enum: ['first minutes', 'first life', 'later lives', 'around the Moon', 'rare'] },
    size: { type: 'string', description: 'in css px, on a phone and on a wide page' },
    moves: { type: 'string', description: 'poses, animated parts, live parts, parameters it is called with' },
    made: { type: 'string', enum: ['pieces', 'free', 'gradients', 'text', 'css'], description: 'pieces: by a cut() helper out of flat shapes with a dark outline' },
    how: { type: 'string', enum: ['convert', 'by hand', 'css', 'goes away'], description: 'your guess: can a new cut() turn it into paper, or must it be drawn again' } } } },
  contracts: { type: 'array', items: { type: 'string' }, description: 'what the rest of the code relies on: anchors, sizes, hit areas, names, caches, order of painting, light' },
  traps: { type: 'array', items: { type: 'string' } } } }
const READERS = [
  ['animals', 'js/toads.js, js/hats.js, js/propeller.js, js/answers-you.js, js/answers-hats.js, js/court.js, js/crowd.js, js/mirror.js, js/light.js, js/art.js. Above all the contract of drawToad(c, id, x, y, size, pose, dpr, z, side): every caller in the whole game, every pose it is called with, LOOKS and who reads it, the caches, and what differs between the fourteen kinds, the golden one and the axolotl, as a small one in the pond, as the big one in front (js/data.js BODIES) and as a face in the shop.'],
  ['flies', 'js/flies.js, js/pairs.js, js/swarms.js, js/powers.js, js/prizes.js, js/gerald.js, js/chase.js. Every kind of fly, every odd fly and pair with what happens in it, the tongue in every state, stars, splashes, numbers.'],
  ['garden', 'js/backdrop.js, js/sky.js, js/weather.js, js/water.js, js/answers.js, js/answers-far.js, js/scene.js. The first pond with sky, Moon, bank, house, water, pads, reeds, by day, in the evening, at night, in rain and snow, and everything scene.js draws itself; how the layers and the light are cached and when they are painted again.'],
  ['ponds', 'js/ponds-a.js, js/ponds-b.js, js/views.js. The seven other ponds layer by layer, with everything that lives or moves in them, and the views through the glass.'],
  ['things', 'js/icons-ups.js, js/icons-genes.js, js/props.js, js/deliveries.js, js/arrivals.js, js/band.js, js/bets.js, js/guests.js, js/callers.js. Every icon, every landmark on the way to the Moon, everything delivered, everybody who arrives, visits or plays.'],
  ['page', 'index.html, css/style.css, js/ui.js, js/page.js, js/lives.js, js/finale.js, js/moments.js, js/letters.js, js/hands.js, js/main.js. The page around the pond (shop, rows, cards, tabs, buttons, dialogs, price tags, narrator, pills, bars, fonts and where they come from), and the big scenes: egg, hatch, farewell, landing on the Moon, glass, eyebrow, postcards, settings, share pictures.'],
]
const reader = ([key, files]) => `${ABOUT}
You make the list of what has to be redrawn. Read the code only (${S}/wt-first ; never write there, start no browser): ${files}
List every single drawing in these files as a thing of its own, one entry each, nothing summed up as "and others": somebody will plan the work of twenty artists by it, and what is missing here stays in the old look for ever. Look each one up in js/data.js and js/text.js if you need to know what it is and when a player first sees it. Then the contracts: what the rest of the code relies on. Then the traps.
Write the same list as ${P}/list-${key}.json as well (make the folder if it is missing).`
const KIT = { type: 'object', required: ['kit', 'rules', 'converter', 'sheets', 'speed', 'weak'], properties: { kit: { type: 'string', description: 'what is in the kit, file by file, and how somebody draws with it' }, rules: { type: 'string', description: 'the rules of the look in ten sentences' }, converter: { type: 'string', description: 'how it works, and what it cannot do' }, sheets: { type: 'array', items: { type: 'string' }, description: 'the contact sheets with full paths, and what is on them' }, speed: { type: 'string' }, weak: { type: 'string' } } }
const kit = `${ABOUT}
You are the master of the workshop. The artist who cut the approved pictures is gone; soon about twenty others will cut the rest of the game, and it has to look like one hand. You give them the scissors, the paper and the rules. Work in ${P}/ only.

Read: ${S}/art/paper/code/*.js (the artist's own code: paper.js is the cutter and the light, colours.js, kin.js and limbs.js what the animals share, you.js, fly.js, moon.js, trees.js, pond.js and the rest), ${S}/art/paper-last.md (their report), ${S}/art/paper-seen.md , ${S}/art/ROUND3-paper.md and ${S}/artkit/dir-paper.md (what was decided, and everything that judges and strangers criticised over four rounds), ${S}/artkit/ART.md (the owner's own words), ${S}/kit/BRIEF.md (house rules of the game). Look with the Read tool at ${S}/art/paper/screen.png, close.png, strike.png, cast.png. A colleague is turning the big toad, his tongue, the flies and the pond into something that moves, in ${S}/toy/paper/ (page/paper.js, page/sheets, paint/): read how they bake their sheets, and use the same way if it is good; never write there.

1. THE KIT, ${P}/kit/ : the approved code, copied and cleaned so that anybody can draw any thing with it: one function per thing, drawn around (0,0) in units of its own, at any size, in any light (day, evening, night, lamp), on a transparent ground. A bake tool: node ${P}/kit/bake.js <list> writes the things as WebP sheets with transparency in two densities with one JSON (frames, size, anchor points) and says how many KB. A look tool: node ${P}/kit/sheet.js <ids> out.png shows things at 34, 68 and 200 px side by side, on the pond by evening, in daylight, and on the paper of the shop. Both under 20 seconds for twenty things.
2. THE RULE BOOK, ${P}/PAPER.md , for somebody who has never seen this look and has no time: what makes it this look and no other, with crops of the approved picture in ${P}/ref/ ; pieces and not lines; where a knife slit is allowed; how a piece ends; planes and light (from the upper right, from the Moon) and the length of the shadow by height; how strong the grain is; the paints and what each is for (pink only for tongues and prices, gold only for rare, large and royal); how eyes, lids, mouths, hands and feet are cut for frogs, for flies, and for everybody else (a cow, a stork, a duck, a person's hand); how small a thing may be before it is simplified, with the rules for 34 px; how something is funny here: deadpan, never cute, never winking. Then the list of everything that was criticised in four rounds, so that nobody does it again. Then how to check a thing before handing it in. Short, concrete, with the calls.
3. THE CONVERTER, ${P}/kit/convert.js : the old drawings are built out of flat shapes with a dark outline by small helpers (cut, curve, poly, disc, box, line in ${S}/wt-first/js/icons-ups.js, icons-genes.js, props.js, hats.js, deliveries.js and others; see js/art.js). Write the same helpers anew so that the old functions, untouched, come out as painted paper: no outline, the cut edge that catches the light, one hard short shadow, the grain, the paints of this look instead of the old colours, lines as thin strips or as slits. Load the old files in a sandbox with these helpers in place. Then paint contact sheets, the old one and the new one side by side at 34, 68 and 200 px, with ids: all 115 improvements, all 36 genes, all 28 landmarks, all 18 hats, everything in deliveries.js, all odd flies. Put them into ${P}/trial/ . Tune the converter until as many as possible hold up beside the approved picture, but do not repair single drawings: what does not come out well is cut by hand later.
4. Say honestly what the converter cannot do, and how long one picture takes to paint in the browser and in the bake tool.
Save early and often. ${RULES}`
const VERDICT = { type: 'object', required: ['pass', 'by_hand', 'general', 'converter'], properties: { pass: { type: 'array', items: { type: 'string' }, description: 'ids that can go into the game as they are' }, by_hand: { type: 'array', items: { type: 'object', required: ['id', 'why'], properties: { id: { type: 'string' }, why: { type: 'string' } } } }, general: { type: 'string', description: 'do the converted ones look as if the same hand had cut them as the approved picture' }, converter: { type: 'array', items: { type: 'string' }, description: 'what one change to the converter would mend for many at once, the most useful first' } } }
const judge = (who, made) => `${ABOUT}
${who}
Read ${P}/PAPER.md (the rules of the look) and look at the approved pictures with the Read tool: ${S}/art/paper/screen.png , cast.png , close.png . All small pictures of the game have been turned into paper by a program, on trial. The sheets show the old one and the new one side by side, with their names: ${JSON.stringify(made.sheets)}
Go through EVERY picture on every sheet, at 34 px first, because that is how most of them are seen. Which ones can go into the game as they are, beside the approved picture, without anybody saying that they come from another game? Which have to be cut by hand, and why, in a few words? Be strict: the owner has turned down many drawings for looking "vibecoded". Every name has to turn up in one of your two lists.
Write nothing but notes into ${P}/judge/ . ${RULES}`
const PLAN = { type: 'object', required: ['parcels', 'order', 'engine', 'missing', 'numbers'], properties: {
  parcels: { type: 'array', items: { type: 'object', required: ['key', 'title', 'things', 'how', 'needs', 'proof'], properties: { key: { type: 'string' }, title: { type: 'string' }, things: { type: 'array', items: { type: 'string' }, description: 'ids from the lists' }, how: { type: 'string', description: 'what the artist has to know: poses, anchors, sizes, traps, jokes' }, needs: { type: 'array', items: { type: 'string' }, description: 'keys of parcels that have to be finished first' }, proof: { type: 'string', description: 'which picture or film shows that it is good' } } } },
  order: { type: 'array', items: { type: 'string' }, description: 'keys in the order in which the player meets them' },
  engine: { type: 'string', description: 'what changes in the code of the game, function by function: how sheets are loaded, how drawToad and the others use them, how light, reflections, hats and hit areas go on working, what is measured' },
  missing: { type: 'array', items: { type: 'string' }, description: 'what nobody has listed and still has the old look' },
  numbers: { type: 'string' } } }
phase('List')
const [lists, trial] = await Promise.all([
  parallel(READERS.map(r => () => agent(reader(r), { label: `list:${r[0]}`, phase: 'List', schema: THINGS }))),
  (async () => {
    const made = await agent(kit, { label: 'toolbox', phase: 'Toolbox', schema: KIT })
    if (!made) return null
    const judges = await parallel([
      () => agent(judge('You are an illustrator who works with paper and scissors yourself.', made), { label: 'judge:paper', phase: 'Judge', schema: VERDICT }),
      () => agent(judge('You draw the small pictures of well-known games, and you know what is left of a drawing at 34 pixels.', made), { label: 'judge:icons', phase: 'Judge', schema: VERDICT }),
    ])
    return { made, judges: judges.filter(Boolean) }
  })(),
])
const got = lists.filter(Boolean)
log(`${got.reduce((a, l) => a + l.things.length, 0)} things listed; ${trial ? `converted ones that hold up for both: ${trial.judges.length === 2 ? trial.judges[0].pass.filter(q => trial.judges[1].pass.includes(q)).length : '?'}` : 'no toolbox'}`)
if (!trial || got.length < READERS.length) return { stopped: 'not everybody could finish', lists: got.length, trial }
phase('Divide')
const plan = await agent(`${ABOUT}
You divide up the work. Read ${P}/list-animals.json, list-flies.json, list-garden.json, list-ponds.json, list-things.json, list-page.json (every drawing in the game, with contracts and traps), ${P}/PAPER.md, ${P}/kit/ and ${S}/kit/ARTPIPE.md (the plan so far for getting sheets into the game), and the state of the moving toad in ${S}/toy/paper/ . What the workshop master says: ${JSON.stringify(trial.made)}
What two judges say about the trial conversion: ${JSON.stringify(trial.judges)}
Make parcels for artists who work at the same time: each parcel is about an hour's work of one good artist, belongs together (one pond, one family of things, two or three animals with all their poses), and writes into files of its own, so that nobody gets in anybody's way. Every one of the listed things is in exactly one parcel. What both judges passed goes into one parcel "converted". The animals first and most carefully: every kind has to be able to sit as a small one in the pond, to be the big one in front with its mouth open and the tongue out, and to be a face in the shop. Say for each parcel what the artist must know about poses, anchors, sizes, traps and jokes, so that they need not read the whole game.
Then the engine: what changes in the code, function by function, so that the new sheets are used and nothing gets slower. The game must stay playable at every step.
Write it all down in ${P}/PLAN.md and ${P}/plan.json as well. Read only, otherwise; start no browser. ${RULES}`, { label: 'divide', phase: 'Divide', schema: PLAN })
return { made: trial.made, judges: trial.judges.map(j => ({ pass: j.pass.length, by_hand: j.by_hand.length, general: j.general, converter: j.converter })), plan }
