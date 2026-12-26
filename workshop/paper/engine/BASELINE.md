# The game as it is, before any paper: what was measured, and how

25 December 2026, commit 57ed0a5 of branch `first`, a copy of it in `paper/engine/old`. Headless Chromium without a graphics card, four cores that are shared with others: the numbers go up and down by a third from one quarter of an hour to the next. **So they are only worth something in pairs: old and new in turn, on the same machine, in the same run** (`rounds=2` or more). What is written here is one side of that, and says of what order things are.

All tools are in `/tmp/claude-0/s/994539699558/scratchpad/paper/engine/tools`. None of them is part of the game.

```
node serve.js 8571 /tmp/claude-0/s/994539699558/scratchpad/paper/engine/old &      the old game
node serve.js 8572 /tmp/claude-0/s/994539699558/scratchpad/wt-paper &              the new one

node frames.js out.json old=http://localhost:8571/ new=http://localhost:8572/ secs=60 rounds=2      time for a frame (sizes=390x844@2,1280x800@1  ponds=late,new)
node probe.js out.json old=http://localhost:8571/ new=http://localhost:8572/ what=first,toad,memory,change,touch      everything else
node stills.js http://localhost:8572/ outdir [acts]      the stills, and a record of every stroke of the pen on the way there
python3 same.py before after [difference.png]            are they the same, dot for dot, stroke for stroke, and does a finger find the same things
```

`baseline.sh` ran the first two for this file (`baseline-frames.json`, `baseline-probe.json`).

## Time for a frame

Everything a frame does, with the painting (one dot of the pond is read at the end of it, so nothing is put off), for 60 seconds with a tap every two thirds of a second. In milliseconds.

| pond | window | middle / 95th / 99th of 100 | longest | over 50 ms | script only, middle / 95th | from frame to frame | frames | load |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full late pond, 46 animals | 390 x 844 at 2 | 21.3 / 41.5 / 58.2 | 192.2 | 47 | 5.8 / 20.2 | 25 / 49.1 | 2135 | 3.8 |
| new game | 390 x 844 at 2 | 7.7 / 13.3 / 17.8 | 63.4 | 1 | 1.1 / 5.8 | 16.7 / 18.4 | 3616 | 3.2 |
| full late pond, 46 animals | 1280 x 800 at 1 | 25.5 / 47.4 / 73.6 | 301.7 | 68 | 7.6 / 23.9 | 29.6 / 53.7 | 1812 | 4.8 |
| new game | 1280 x 800 at 1 | 8.1 / 12.5 / 15.3 | 34.1 | 0 | 1.2 / 5.8 | 16.7 / 18.8 | 3636 | 3.8 |
| full late pond, 46 animals | 1280 x 800 at 2 * | 80.5 / 131.3 / 289.9 | 511 | 644 | 55.5 / 105.8 | 86.2 / 142.4 | 652 | 4.4 |
| new game | 1280 x 800 at 2 | 22.3 / 42.2 / 77.3 | 232.1 | 66 | 2.3 / 29.2 | 24.7 / 46.2 | 2170 | 3.6 |
| full late pond, 46 animals | 1920 x 1080 at 1 * | 45 / 75.3 / 127.2 | 514.2 | 397 | 11.5 / 39.7 | 49.3 / 82.4 | 1111 | 3.4 |
| new game | 1920 x 1080 at 1 | 14 / 25.6 / 35.8 | 76.8 | 9 | 1.6 / 10.6 | 16.8 / 27.6 | 3288 | 4.8 |
| full late pond, 46 animals | 1920 x 1080 at 2 * | 178.9 / 426 / 939.2 | 1267.6 | 258 | 158.7 / 366.9 | 188 / 477.8 | 260 | 8.4 |
| new game | 1920 x 1080 at 2 * | 33.4 / 73.1 / 117.6 | 383 | 276 | 20.9 / 59.2 | 37.6 / 79.5 | 1316 | 4.9 |

\* The game found this too slow by itself, and went on at 0.8 of the dots (`V.slow`).

## One animal

Laid down 200 times, the middle of five goes, in milliseconds. With a hat that moves the whole pile is painted again ten times a second.

| window | size of you | you | mouth open | 20 warts and two hats | a hat that moves | size of a common toad | common toad | mouth open | puffed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 390 x 844 at 2 | 84 | 0.394 | 0.461 | 1.134 | 1.474 | 25 | 0.046 | 0.069 | 0.063 |
| 1280 x 800 at 1 | 181 | 0.596 | 0.812 | 1.598 | 1.05 | 53 | 0.074 | 0.075 | 0.077 |
| 1920 x 1080 at 2 | 267 | 3.983 | 4.384 | 11.609 | 7.779 | 78 | 0.352 | 0.403 | 0.403 |

## The first picture

From the click to the first painted frame, the middle one of seven, new game: 478 ms on a phone (298 to 542), 335 ms at 1280 x 800 (318 to 479). 1925 KB are loaded until then, and that is all of the game: scripts and styles, unpacked, and no picture.

## The longest frame when something changes

In the full late pond, painting included.

| window | what | longest | 95th | middle | over 50 ms |
| --- | --- | --- | --- | --- | --- |
| 390 x 844 at 2 | nothing | 176.2 | 57.3 | 28.3 | 14 of 167 |
| 390 x 844 at 2 | the hour changes | 170 | 41.2 | 20.4 | 15 of 901 |
| 390 x 844 at 2 | a kind arrives | 196 | 131.5 | 28.7 | 8 of 59 |
| 390 x 844 at 2 | another body | 114.1 | 88.2 | 47.3 | 17 of 46 |
| 390 x 844 at 2 | and back | 83.2 | 70.6 | 36.1 | 10 of 58 |
| 1280 x 800 at 1 | nothing | 186.3 | 75.2 | 39 | 31 of 121 |
| 1280 x 800 at 1 | the hour changes | 480.8 | 99.1 | 44.5 | 148 of 413 |
| 1280 x 800 at 1 | a kind arrives | 312.2 | 149.4 | 55.4 | 20 of 34 |
| 1280 x 800 at 1 | another body | 139.8 | 78.7 | 48.1 | 18 of 45 |
| 1280 x 800 at 1 | and back | 60.5 | 55.4 | 44.5 | 12 of 53 |

## Memory

All canvases that are still in use after twelve seconds of the late pond, without the pond itself (phone 780 x 1013 dots: 3 MB; 1920 x 1080 at 2: 25 MB), in MB. There are no pictures.

| window | canvases | late pond | after every page has been open |
| --- | --- | --- | --- |
| 390 x 844 at 2 | 1185 | 47.5 | 52.8 |
| 1280 x 800 at 1 | 1244 | 65.2 | 69.4 |
| 1920 x 1080 at 2 | 1345 | 464.6 | 467.5 |

## Fingers

The full late pond, every second dot. Of the dots where an animal is the one who is seen, so many answer for it; and of the dots where there is only water, so many answer for somebody. In the new look neither may be worse.

| window | animals | the one who is seen answers | water that answers |
| --- | --- | --- | --- |
| 390 x 844 at 2 | 50 | 80.3 % | 6.1 % |
| 1280 x 800 at 1 | 47 | 77.9 % | 8.9 % |

By kinds, in per cent:

| kind | 390 x 844 at 2 | 1280 x 800 at 1 |
| --- | --- | --- |
| common | 59.1 | 62 |
| wood | 93.3 | 74.6 |
| goliath | 74.6 | 77.5 |
| dart | 87.1 | 71.9 |
| redeye | 74.7 | 65.6 |
| peeper | 77.7 | 47 |
| clawed | 89.9 | 85.9 |
| glass | 72.6 | 52.8 |
| surinam | 81.9 | 79.9 |
| cane | 78.4 | 73.7 |
| bullfrog | 69.4 | 68.6 |
| you | 96.5 | 97.5 |
| purple | 100 | 100 |
| axolotl | 69.7 | 72.3 |
| spadefoot | 90.3 | 92.1 |
