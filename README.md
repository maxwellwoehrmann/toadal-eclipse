# Toadal Eclipse

An idle game about toads and frogs. You are a toad. There is a fly.

Open `index.html` in a browser. There is nothing to install or build, and it works from a folder on your computer as
well as on the web. Your pond is saved in the browser, in two places, because Safari forgets one of them when it is closed (`js/larder.js`).

## What is where

The game itself:

| File | What is in it |
| --- | --- |
| `js/data.js` | Everything you can buy, catch, lick, wear or be, with its price and effect. Change the game here. |
| `js/text.js` | The narrator, the toads' names and small talk, the fly's letters, the warts (achievements). |
| `js/core.js` | The rules. No drawing, so it also runs without a screen. |
| `js/main.js` | The story, saving, settings, the clock. |
| `js/larder.js` | The second place the pond is kept in: the browser's Cache, because Safari forgets the first one. |
| `js/ui.js`, `page.js` | The shop, the count, the Gene Pool, hats, the field guide; and what crosses from the pond to the page: your tongue, which also fetches the shop the first time, and the evening. |
| `js/why.js` | Who catches what: a page of the Guide that takes every number apart. It works nothing out itself: `core.js` writes down each factor as it multiplies it in (`ledger`), and `tools/check.js` makes sure that nothing is left over. |
| `js/scene.js` | The pond: flies, tongues, the long lick, and what is drawn in which order. The top of the file says how to join in from another file. |
| `js/finale.js` | The ending. Do not read this one before you have seen it. |

Rares, boxes, eggs, armies and giga frogs, from the inside to the outside:

| File | What is in it |
| --- | --- |
| `js/rares.js` | All of it as tables: how rare, what is in the blood, knacks, genes, names, who has that gene in real life, abilities. Under the tables, the rules. No drawing, so it runs without a screen as well. |
| `js/variants.js` | What one of them looks like. Its genes become a look with a name of its own, and everything that can draw a toad can draw that. |
| `js/box.js` | The box: how it floats by, how flies are poured in, and who is in it. |
| `js/rarepage.js` | The Rares page: who is in charge, who might get on with whom, letting go, and being one of them yourself. |
| `js/eggs.js`, `nest.js` | The eggs, no two of them alike, and the nest: laying, keeping warm, hatching. |
| `js/gild.js` | The giga golden frog: where it sits, who sits round it, how a hundred golden toads become one, and what it does when it is touched. |
| `js/giants.js` | Recruits, armies on their hills, five hundred becoming one, and the giga frogs behind the far bank. |
| `js/strip.js`, `acts.js` | The row of abilities and its keys; and who shows an ability, one at a time. |
| `js/acts-a.js`, `-b`, `-c`, `-d` | What each of them does, and how you can play along: fourteen giga frogs, and the six times six that come out of eggs. |
| `js/tales.js` | What the narrator says about all this. Nearly every line once ever. |
| `js/album.js` | Two pages of the Guide: everything there has been so far, as a collection, and what the giga frogs and the eggs can do. |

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
node tools/check.js              # some sixty thousand checks: every promise is kept, no save is lost
node tools/bot.js active 1 7     # a bot plays for an hour and prints when each new thing happens
```

The bot styles are `active`, `mixed` and `idle`. They get what the game really gives such people, warts and gifts included. An attentive player is meant to need about four hours to
reach the Moon, and someone who mostly leaves it running needs a few days of looking in.

## Changing the rares

The tables at the top of `rares.js` say what each column is. Some things have more than one place, and `tools/check.js` says so if one of
them has been forgotten:

- **A gene** is a row in `X.GENOME`: a name, the tier from which it turns up, what it is called when it shows in full, and what when there is
  only a little of it. Then it needs a sentence in `X.FACTS` about a real frog that has it (look it up), a few second names in `X.CALLED`,
  and somebody to paint it, in `variants.js` and `toads.js`. The Guide finds it by itself.
- **A knack** is a row in `X.KNACKS`. Its words are made from the same number as its effect, so they cannot disagree. It needs second names too.
- **Something in the blood** comes in six kinds, and any two of them make an ability: `X.VERBS` for what happens, `X.MODS` for how, `X.BLENDS`
  for its name, `X.ASIDES` for what is said about it afterwards. A seventh would be thirteen more of each.
- **A giga frog** has a row in `X.ABILITIES`, a show in one of the `acts-*.js` files, a line in `HUNDRED` and one in `GIGA` in `tales.js`.
- **A name** is a first name that nobody in the pond has, and a second one after something about its owner. Both together fit in 34 letters.
- **What the narrator says** is at the top of `tales.js`. A sentence that is longer than about 75 letters does not fit on a phone.

What has been seen is kept by name (`life.seen` in the save), so rows can be moved about, but not renamed.

## Hands and keys

Tap a fly to lick it. Once you have learned to, hold instead, and your tongue stays out and goes wherever your finger does until it is
full. You can also take hold of your own tongue, or of somebody else, and most things in the pond have an opinion about being tapped.
A box can be tapped as well, and an egg, and a giga frog that has something to offer. B brings you a box, or opens it, E sits on an egg, or
lets somebody out of it, and 1 to 9 use the abilities, from left to right.

Later on there is an improvement, Space programme, and then the space bar does the same as a finger, for the nearest fly: tap it, or
hold it. Without a mouse, Enter catches one fly at a time until then. C croaks, S stretches, M licks the Moon, W opens what Susan
has wrapped, F asks her to fetch one, and A switches auto-buy on and off. All of it can be played without a mouse, and Calm in the
settings turns off the shaking, the falling and the flashing.
