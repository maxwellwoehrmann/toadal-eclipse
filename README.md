# Toadal Eclipse

An idle game about toads and frogs. You are a toad. There is a fly.

Open `index.html` in a browser. There is nothing to install or build, and it works from a folder on your computer as
well as on the web. Your pond is saved in the browser. On claude.ai it is also saved to your account.

## What is where

The game itself:

| File | What is in it |
| --- | --- |
| `js/data.js` | Everything you can buy, catch, lick, wear or be, with its price and effect. Change the game here. |
| `js/text.js` | The narrator, the toads' names and small talk, the fly's letters, the warts (achievements). |
| `js/core.js` | The rules. No drawing, so it also runs without a screen. |
| `js/main.js` | The story, saving, settings, the clock. |
| `js/ui.js`, `page.js` | The shop, the count, the Gene Pool, hats, the field guide; and what crosses from the pond to the page: your tongue, which also fetches the shop the first time, and the evening. |
| `js/scene.js` | The pond: flies, tongues, the long lick, and what is drawn in which order. The top of the file says how to join in from another file. |
| `js/finale.js` | The ending. Do not read this one before you have seen it. |

What it feels like. None of these change a number, and each can be read by itself:

| File | What is in it |
| --- | --- |
| `js/hands.js` | What you can take hold of: your own tongue, and everybody else. Carrying, throwing, towers. |
| `js/powers.js` | The Big Croak, what an odd fly does to the pond once you have eaten it, and a full stomach. |
| `js/moments.js`, `views.js` | Your tongue getting longer, and what it is like when it reaches something for the first time. |
| `js/prizes.js` | What was in it: Susan's parcels, toads out of house flies, the heartbeat, the thaw. |
| `js/pairs.js` | Two odd flies that belong together, and what the two of them make. |
| `js/swarms.js` | What happens in the sky: the midges in the evening, and the fly-past. |
| `js/arrivals.js`, `deliveries.js`, `crowd.js` | Everybody who moves in, everything you have delivered, and what they all do when nothing is happening. |
| `js/gerald.js` | The first fly that somebody else catches. Once ever, and it takes about as long as a blink. |
| `js/answers.js`, `answers-far.js`, `answers-you.js`, `answers-hats.js` | What everything does when you tap it: the rule, the sky, the house and the tune; the far bank and the other ponds; your own face; your hats. |
| `js/water.js` | What the pond does under a finger: drops, wakes, lily pads that rock, tadpoles, reeds, the strings of the web. |
| `js/bets.js` | Somebody says that you cannot do something. |
| `js/chase.js` | The one that gets away: a fly in front of the Moon, once, at the twentieth catch. What comes of it: the title, and the line from the ladder to the Moon. |
| `js/court.js` | Late in every life the frogs want a king, and from the second life on, if there is time, a queen as well: the three who offer, the card on which you choose, and whoever sits beside you afterwards. What each of them brings is in `X.ROYALS` in `data.js`. |
| `js/lives.js` | Between two lives: the farewell, the egg and the hatch. |
| `js/guests.js`, `callers.js` | Who comes down to the water when you sit still: the rules and words, and the drawings. |
| `js/letters.js` | Writing back to the fly. |

What it looks and sounds like:

| File | What is in it |
| --- | --- |
| `js/light.js` | One light for the whole pond, so that everybody sits in the same evening. |
| `js/tongue.js` | The tongue, cut out of paper afresh in every frame. Only for toads who are out of paper themselves: the others have theirs from `scene.js`. |
| `js/mirror.js` | What the water shows: everybody, upside down, and the Moon in slices. |
| `js/weather.js` | Rain, lightning, snow, and what comes afterwards. |
| `js/sky.js` | Tonight's real Moon, its phases and eclipses. |
| `js/audio.js` | The instrument: the mixer, the clock, the voices, the chorus, and what each of the eight ponds sounds like. Nothing is recorded. |
| `js/sounds.js` | Every single sound, your own catch first among them. Files with noises of their own keep them at the bottom. |
| `js/band.js` | What the pond tells the sound, and what the toads do in time with it. |
| `js/propeller.js` | The propeller beanie, which spins faster the more flies you get. |
| `js/sheets.js`, `sheet-table.js` | Pictures that have been cut out of paper beforehand: how they are fetched and laid down, and where each of them lies on its sheet. The table is written by `tools/sheets.js`. |
| `js/toads.js`, `flies.js`, `hats.js`, `props.js`, `icons-*.js`, `ponds-*.js`, `backdrop.js`, `art.js` | The drawings. `toads.js` also says where everything is on a toad: `TE.toads.at(q, 'head')`. No other file has numbers for that. |

## Changing the numbers

Each row in `data.js` has a list of effects, `fx`. An effect is a name, `x` (multiply) or `p` (add), and a value:

```js
{ id: 'cone', name: 'Traffic cone', does: 'Toads cost a quarter as much.', fx: [x('cost.toad', .25)], ... }
```

After a change, run these two. They need Node, and nothing else.

```
node tools/check.js              # about sixteen thousand checks: every promise is kept, no save is lost
node tools/bot.js active 1 7     # a bot plays for an hour and prints when each new thing happens
```

The bot styles are `active`, `mixed` and `idle`. As it stands, an attentive player needs roughly three to five hours to
reach the Moon, and someone who mostly leaves it running needs a few days of looking in.

## Hands and keys

Tap a fly to lick it. Once you have learned to, hold instead, and your tongue stays out and goes wherever your finger does until it is
full. You can also take hold of your own tongue, or of somebody else, and most things in the pond have an opinion about being tapped.

Later on there is an improvement, Space programme, and then the space bar does the same as a finger, for the nearest fly: tap it, or
hold it. Without a mouse, Enter catches one fly at a time until then. C croaks, S stretches, M licks the Moon, W opens what Susan
has wrapped, F asks her to fetch one, and A switches auto-buy on and off. All of it can be played without a mouse, and Calm in the
settings turns off the shaking, the falling and the flashing.
