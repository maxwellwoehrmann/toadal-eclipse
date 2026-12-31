# Notes of the playtesters, 30 December: what was found

Nothing of this is built. The owner goes through it first. The patches are trials against commit 6a28805, each made and measured by itself, never together.

## Faults
1. **iPad, pictures gone.** Safari paints in a process of its own. If that dies while the page lives on, every canvas and every unpacked sheet is empty at its old size, without an error or an event. `lose-every-picture.js` does that on purpose, and the result looks like the three photographs. About 95% sure of that; that memory was the reason, about 75%. In use on an iPad: 635 to 784 MB (canvases 199 to 294, sheets 436 to 503), sheets without a slot are never let go (js/sheets.js). Mend: look at one painted dot every second and on coming back, and if it is empty unpack the sheets again and let every cache forget (canvases are made in 108 places in 56 files, that is the work); and use less: let go of sheets that nobody has drawn from for 15 seconds, empty canvases that are thrown away, open the cards of the ponds one at a time.
2. **Phone, pond not kept.** In a frame of another site Safari keeps localStorage and IndexedDB only until it is closed (`what-safari-keeps.js`, seen twice). The Cache API outlives it there. The row in the database is no help: visitors of a public page cannot write. Mend: save into the Cache API as well, say in Settings what is true, try it on a real iPhone. For good: an address of its own.
3. "2,000 people climbed out of the Surinam toad": js/ui.js, sayAway. Toads.
4. **His own tongue is never seen.** All tongues share `lickBank` (js/scene.js), 8.5 a second. Seen of his own in 30 s: 8 of 9 with one toad, 7 of 9 with 12, 1 of 9 with 40, 0 of 22 in early6, early10 and mid8a, 4 of 61 in late.
5. The half Moon is right (last quarter on 30 December, lit on the right in the south), but it is taken for a fault.
6. The hundredth Surinam toad sets off a golden x2, and nothing doubles (js/core.js:431).
7. Numbers that are not true: clawed frogs "each one counts as one more", only bought ones do (core.js:251); "every catch also brings 6.5%", really 28% in late (ui.js:1559); night +35%, with the Red-Eye king +89% (ui.js:1733); the share of the giga frogs leaves out the thaw (ui.js:1728).
8. **tools/bot.js does not load text.js, so the bot has no warts.** With them: 2.4 to 3.3 h to the Moon, mean 2.9, instead of 2.8 to 4.0, mean 3.5. pace.js measures a slower game than the real one.

## Balance
- Common toads: at 1e12 to 1e14 a second 35 to 40% of the pond, nearly all of it Surinam young; after eight hours away 78 to 95%. Peepers and tree frogs are under 3% from 1e8 and 1e10 on. Each kind has six improvements; peepers get their last at 2e13 flies, tree frogs at 1.7e14, and the Moon takes 6e27.
- `toads-more-improvements.patch` (recommended): fourteen more, each "All your toads catch 10% more", lower rates for the late kinds. pace 3.39 h, moons 11.13 h.
- `toads-every-crowd-counts.patch`: every crowd from 100 on gives all flies +2%. pace 3.19 h, moons 11.11 h.
- `surinam-crowds.patch` (recommended): x1.5 young at 10, 25, 50, 100 .., her improvements cut. pace 3.60 h, moons 11.16 h. A true x2 brings the Moon in 1.9 h.
- Gifts: `pay = min(seconds(s) * L, max(20, 0.5 * S.run.made))`, L 1 up to life 6, 2 in life 16, 3 after the Moon. pace 3.65 h, moons 11.51 h. A large gift is worth 142% of the life so far in lives 2 to 5, 11% late. The quick stretch in lives 2 and 3 comes from the genes, not from the gifts.

## A page of its own
`who-catches-what.patch`: a page in the Guide, who catches how much, and why. Compared with the real sums about 80,000 times, never wrong.
