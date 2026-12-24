# Toadal Eclipse

An idle game about toads and frogs. You are a toad. There is a fly.

Open `index.html` in a browser. There is nothing to install or build, and it works from a folder on your computer as
well as on the web. Your pond is saved in the browser. On claude.ai it is also saved to your account.

## What is where

| File | What is in it |
| --- | --- |
| `js/data.js` | Everything you can buy, catch, lick, wear or be, with its price and effect. Change the game here. |
| `js/text.js` | The narrator, the toads' names and small talk, the fly's letters, the warts (achievements). |
| `js/core.js` | The rules. No drawing, so it also runs without a screen. |
| `js/scene.js` | The pond: flies, tongues, the long lick, and what is drawn in which order. The top of the file says how to join in from another file. |
| `js/light.js` | One light for the whole pond, so that everybody sits in the same evening. |
| `js/moments.js` | What it looks like when your tongue gets longer, when it reaches something, and when somebody new drops in. |
| `js/pairs.js` | Two odd flies that belong together: Susan's silk, and what the two of them make. |
| `js/ui.js` | The shop, the Gene Pool, hats, the field guide. |
| `js/lives.js` | Between two lives: the farewell, the egg and the hatch. |
| `js/finale.js` | The ending. Do not read this one before you have seen it. |
| `js/main.js` | The story, saving, settings, the clock. |
| `js/guests.js`, `callers.js` | Who comes down to the water when you sit still: the rules and words, and the drawings. |
| `js/powers.js` | The Big Croak, what an odd fly does to the pond once you have eaten it, and a full stomach with what comes of it. |
| `js/letters.js` | Writing back to the fly. |
| `js/sky.js` | Tonight's real Moon, its phases and eclipses. |
| `js/views.js` | What is behind each landmark when your tongue first gets there and you see it through the glass. |
| `js/prizes.js` | What was in it: Susan's parcels, toads out of house flies, the heartbeat, the thaw. |
| `js/audio.js` | The instrument: the mixer, the clock, the voices, the chorus, and what each of the eight ponds sounds like. Nothing is recorded. |
| `js/sounds.js` | Every single sound, your own catch first among them. |
| `js/band.js` | What the pond tells the sound, and what the toads do in time with it. |
| `js/toads.js`, `flies.js`, `hats.js`, `props.js`, `icons-*.js`, `ponds-*.js`, `backdrop.js`, `art.js` | The drawings. |

## Changing the numbers

Each row in `data.js` has a list of effects, `fx`. An effect is a name, `x` (multiply) or `p` (add), and a value:

```js
{ id: 'cone', name: 'Traffic cone', does: 'Toads cost a quarter as much.', fx: [x('cost.toad', .25)], ... }
```

After a change, run these two. They need Node, and nothing else.

```
node tools/check.js              # about three thousand checks: every promise is kept, no save is lost
node tools/bot.js active 1 7     # a bot plays for an hour and prints when each new thing happens
```

The bot styles are `active`, `mixed` and `idle`. As it stands, an attentive player needs roughly three to five hours to
reach the Moon, and someone who mostly leaves it running needs a few days of looking in.

## Keys

Space catches the nearest fly, and goes on catching while you hold it. C croaks, S stretches, M licks the Moon,
W opens what Susan has wrapped.
