# The court: what two checkers found, and what is decided

The event itself held: no page error, no lost save, no broken number in 5,376 combinations of pond, body and king. What is left is balance, timing and a few places on the page.

## Decided (by the lead; the owner wants it simple and the pacing as it is)
Yardstick: a player at the pond, the flies made in the 3 and the 10 minutes after the coronation compared with crowning nobody, at real moments of real lives (the checker's scripts are in ../work-ct-breaker, copy what you need). King Toad is the measure. Nobody may be worth more than about
twice what he is, nobody less than half, except those whose worth lies elsewhere and whose sentence says so (Wood, Log: while you are away; Purple: when you leave things alone; Clawed: spawn).
1. Toad: +50%. Bullfrog: twice instead of three times. Stork: all flies +75%, and his first meal comes 25 seconds after the coronation, then as now.
2. Spadefoot: really only +50% for all toads. Endless rain does not wake the mud; a real storm still does, and real rain still comes under him. In ponds where it always rains nothing changes for spadefoots.
3. Cane: "Twenty-five more of every kind you have, at once." (tune between 20 and 30.)
4. Surinam: a hundredth of the toads you have bought joins every second. "Somebody new joins you all the time, until there are twice as many of you."
5. Glass: "What odd flies do lasts three times as long." or something as short that reaches the yardstick; he brings an odd fly within a few seconds of the coronation, and so does the Dart Frog.
6. Peeper: the Croak is ready the moment he is crowned.
7. When they come: the king at a tenth of the spawn in the first life as now, a little earlier from the second life on (about 0.07), the queen at 0.15 and at least 75 seconds after the coronation. She may miss a very short life. Everything still near the end of a life.
8. Under the heading of the card, small: "For the rest of this life."
9. If the card is out of sight on the open Pond page, the tab has its dot too, and a tap on the open tab goes to the top.
10. On a small pond whoever is waiting stays silent while the narrator speaks; the row on the card lights up all the same.
11. Whoever does not choose is not punished: about a minute after they came, or once something further down has been bought, the card folds to its heading. A tap on it, or on one of the three, opens it. They go on waiting.
12. The wart: lose 3 toads to the stork. A second king who came in through another device leaves (the fix in the list below). The pill for rain does not count down while it never stops raining.
13. tools/bot.js: GUESS as measured, so that "best" really takes the best. Then node ../kit/pace.js . must say ok, and over at least twelve seeds: whoever takes the best needs at least 3.2 hours to the Moon, whoever takes any at most 4.3 (the live version: about 3.6 to 3.75).

## Everything they wrote

### verdict: ready after small fixes
- **[should fix] The Surinam Toad promises twice as many toads and delivers 2 to 11 percent of them before the life ends**
  - steps: In Node, with the rules only: take the pond at the moment the three come (bot.js, active, seed 1, lives 1, 2, 3, 5, 7 and 8). Crown the Surinam Toad and let the bot play on until it lays its spawn, three games each. Then time the rest of that life with her, with King Toad and with nobody. I timed it twice, with different seeds.
  - seen: Joined by the end: 38-40 of 362-392 promised (life 1), 14-17 of about 480 (life 2), 12 of about 555 (life 3), 19-21 of about 730 (life 5), 25-28 of about 895 (life 7), 34 of about 990 (life 8). At one every five seconds, 'twice as many' takes 21 minutes in life 1 and 75 minutes in life 8, but the reign lasts one to three minutes. The second life ends after 77 s with her, 76 s with nobody and 47 s with King Toad. The third ends after 103, 97 and 62 s. It is the biggest promise on the card, and early on it gives nothing.
  - place: js/data.js 2084-2088 (p('nursery', 0.2)) and the nursery block in js/core.js from line 1022
  - fix: Let a hundredth of the toads you have bought join every second, instead of one every five seconds. Say 'Somebody new joins you all the time, until there are twice as many of you.' I tried the number in memory only. It puts her about level with King Toad: 113 s against 114 (life 1), 54 against 47 (life 2), 106 against 109 (life 5), 193 against 222 (life 7).
  - picture: 
- **[should fix] King Peeper: the Croak button fills up, jumps back to empty, and is ready no sooner**
  - steps: Use a pond that has the Croak, with the three waiting. Press Croak, then choose King Peeper straight away and watch the ring round the Croak button. I did this in real time at 1280x800, and again at 390x844 and 1280x800 with the croak timer moved on by hand.
  - seen: A croak now takes 37.5 s, but the 74 s still left on the old one stayed 74 s. After 60 s there were still 14 s to go, and I stopped watching there. The ring goes all the way round in the first 37 s, drops to empty and starts again. This happens whenever more than 37 s are left, which is about half the time for somebody who croaks as soon as it is ready. A king reigns about 52 s in lives 2 to 6, so his gift can look broken for the whole reign. King Dart Frog has a milder form of it: the next odd fly is not brought forward. In an 80 s reign you get 1.3 odd flies instead of 0.9, and one such king in five never sees any.
  - place: js/core.js 849 (crown) and js/ui.js 1564 (1 - S.croak / D.croakCool goes below zero)
  - fix: In crown(), after recalc(): make the croak ready at once for the Peeper, or at least S.croak = Math.min(S.croak, D.croakCool). For the Dart Frog, S.nextSpecial = Math.min(S.nextSpecial, 4). Both gifts would then show within seconds. I have not tried this.
  - picture: /tmp/claude-0/s/994539699558/scratchpad/work-ct-owner/shots/s12.png (real time, every 6 s); /tmp/claude-0/s/994539699558/scratchpad/work-ct-owner/shots/s6.png (phone)
- **[should fix] On a phone, a would-be king's words are printed across the announcement**
  - steps: 390x844, the first king ever. The three sit down 2.9 s after they come. Tap one of them while 'The frogs want a king. Three of them are willing.' is still showing. I tried it twice, with King Toad and with King Bullfrog.
  - seen: The speech bubble and the narrator land on the same spot and neither can be read. The second time the hidden words were 'it is only for the one life', which is the only place in the event that says how long a king reigns. That bubble also ran behind the Croak button. The same thing happened in the second life, with the burp line over 'I brought my own crown'.
  - place: js/court.js 424 (V.say without looking). Line 296 already makes this check for the ones who leave. The narrator's place is in css/style.css 1545.
  - fix: Use the check from line 296 here too: on a small pond, whoever is touched stays silent while the narrator is speaking. The row on the card lights up anyway, so the tap is still answered.
  - picture: /tmp/claude-0/s/994539699558/scratchpad/work-ct-owner/shots/s8.png
- **[should fix] The queen calls about twenty seconds after the king has sat down**
  - steps: In Node: the active bot, seeds 1, 2 and 3, lives 2 to 6 (12 lives). Then the looser 'mixed' player, seed 5. I measured from the king's coronation to the queen's event, and from there to the end of the life.
  - seen: The gaps were 20, 21, 21, 21, 21, 21, 21, 23, 25, 28, 33 and 59 s. In most lives she comes the moment the 20 s pause allows it. In the middle case he reigns 52 s and she reigns 31 s, so a couple's +50% also lasts about half a minute. With the looser player the gap is 20 to 82 s, and she reigns 6 to 54 s. The owner asked for another event 'at some point'. This plays like one event in two halves. Real people may stay longer in a life than the bot does.
  - place: js/data.js 2062: X.RIPE = { king: 0.1, queen: 0.15, after: 20 }
  - fix: From the second life on, let the king come at 0.05 instead of 0.1, and leave the queen and the first life alone. In memory, with 0.05 in every life, the middle gap was 40 s instead of 21, he reigned 73 s, and a life still lasted about 303 s instead of 307. Run kit/pace.js before keeping it.
  - picture: 
- **[should fix] King Stork's price is never paid, so he is simply one of the best**
  - steps: Crown the stork at the moment the three come in lives 1, 2, 3, 5, 7 and 8, and let the bot play on until it lays, three games each. Then compare the time to the end of the life with every other king.
  - seen: No toad was eaten in any of 18 reigns, which lasted 26 to 128 s. His first meal comes 150 s after the coronation, so 'Every three minutes or so he eats one of your toads' is not seen, and 'He is very decisive' is not heard. What is left is all flies x2, beside +40% from King Toad and King Log. The second life ends after 31 s with him and 47 to 48 s with them. He was among the best three in all six ponds I measured. He stands in about three of every eight first-life drafts, and in those there is little to think about.
  - place: js/core.js 849 (crown) and 1037 (S.stork starts at 150); js/data.js 569
  - fix: Set S.stork to about 20 when he is crowned, so the first meal happens while you are watching. Put him back to x1.75, as he was when he was for sale. In memory, x1.75 brings him nearer to King Toad: 100 s against 114 (life 1), 35 against 47 (life 2), 201 against 222 (life 7).
  - picture: 
- **[should fix] Once both have been announced, nothing in the shop says there is a choice if it is scrolled down**
  - steps: A later life, with both announcements already made once (flags b_court_king and b_court_queen set). Scroll the shop down to the toads, where one buys, and wait for the queen. I tried it at 390x844 and at 1280x800.
  - seen: Five seconds after they came, the card ended 420 px above the visible page. The narrator was silent and no pill showed. There was no dot on the Pond tab, because that only lights when another page is open. Tapping the open Pond tab does not scroll up either. The only signs are a plop and three crowned frogs at the bottom edge of the pond, 31 to 40 px wide on the phone. With reigns this short, missing them for half a minute loses most of the gift.
  - place: js/court.js 513 (said once ever); js/ui.js 1657 (the dot) and 2251-2263 (the pills)
  - fix: Show the dot on the Pond tab also when that page is open but the card is out of sight, and let a tap on the open tab go to the top. That needs no new words.
  - picture: /tmp/claude-0/s/994539699558/scratchpad/work-ct-owner/shots/j3.png (phone); /tmp/claude-0/s/994539699558/scratchpad/work-ct-owner/shots/j4.png (desktop)
- **[should fix] King Cane Toad and King Toad are usually the weaker choice beside the others**
  - steps: In Node: the income at the moment of the event in seven ponds (lives 1, 2, 3, 5, 8, 18 and 20), with each king tried on. Then the time to the end of the life, measured twice, and 20,000 drafts in a first life.
  - seen: 'Five more of every kind you have, at once' is worth +7% to +15%, once, beside a lasting +40% from the plain Toad. Life 5 ends after 130 s with the Cane Toad, 109 s with King Toad and 152 s with nobody. Life 7 ends after 280, 222 and 303 s. King Toad has his own trouble in the first life. In 71% of the drafts he is in, the Log, the Stork or the Red-Eye is there too, and each gives the same 40% or more. The Log, for one, gives 40% on all flies and doubles what is caught while you are away. No queen comes in that life, so there is no couple to hope for.
  - place: js/data.js 2065 (common) and 2097 (cane)
  - fix: Change two numbers. Cane Toad: now: 20, 'Twenty more of every kind you have, at once.' King Toad: x('pond', 1.6), +60%. In memory, twenty puts the Cane Toad level with today's King Toad (111 s in life 5, 231 s in life 7). +60% puts King Toad slightly ahead of the Log in the first life (107 s against 114).
  - picture: 
- **[small] Nothing on the card says how long a king reigns**
  - steps: The first king ever, at any size. Read the card, the announcement, the line that stays afterwards, and the Guide's page about toads.
  - seen: None of them says that it is only for the rest of this life, which is usually a minute or two. Without that a stranger cannot weigh 'while you are away', 'every three minutes or so' or 'until there are twice as many of you'. It is said only in one of seven things they may say when touched, and on the sheet for starting again, when it is over. Nor is it said that a log or a stork can never have a queen of their own kind. The queen's row itself is clear before choosing: 'The king's own kind: all flies +50% as well.'
  - place: js/text.js 271 (TITLE) and js/court.js 604 (card)
  - fix: One short line under the heading: 'For the rest of this life.'
  - picture: 
Tried: How I played: I did not play the first ten minutes by hand. The bot took ponds to a few seconds before the event through the rules, and I gave them the narrator's memory from the supplied saves. From there it ran in real time. I watched the first king arrive and be chosen at 1280x800 with a mouse and at 390x844 with taps, catching flies on the phone meanwhile. I watched a queen of the king's own kind arrive and be chosen on a phone in a second life. I also watched the stork's coronation and a Surinam couple on the desktop.

What held up:
- With the shop at the top one notices the event at once, nothing stops the game, and three short sentences can be compared in a few seconds.
- The couple's bonus is clear before choosing the queen, and the coronation and the couple's song are a pleasure.
- The buttons are 78 to 86 by 44 px. After choosing, the card stays for a moment, so a second tap buys nothing by accident.
- I checked eight hours away on both sizes and all eight ponds on a phone, some by night. I also checked another page being open (dot on the Pond tab, and touching a frog opens the right page and lights her row), and the auto-buy bar and 'Saving up'. The three were never covered by the buttons.
- There were no page errors in any run.

Too small for the list:
- With King or Queen Spadefoot crowned during rain, the pill at the top still counts down ('16 s') beside 'it never stops raining'. With the gene Heaven's uncle it says +63% where the card says 50%.
- At 390x664 (my guess at a phone with its browser bars showing) the third candidate is partly below the edge. With the auto-buy bar only a crown shows.

Limits:
- All times to the end of a life come from the bot, three or four games each, so differences under about 15 s mean little.
- The Flying, Goliath and Purple gifts were timed in one late pond with one game each, and none looked useless. In that one game the Glass Frog helped, but in life 8 it made no difference. I did not measure what the Clawed Frog's extra spawn is worth.
- The machine was busy, but none of these findings depends on that.

One command that would have deleted old pictures of my own (shots/b-*, none existed) was refused by the safety check. I did without it, and nothing was deleted. My scripts and pictures are in /tmp/claude-0/s/994539699558/scratchpad/work-ct-owner/.
### verdict: ready after small fixes
- **[should fix] Whoever knows the strong kings reaches the Moon a fifth sooner than in the live version**
  - steps: Played whole games with the project's own bot until the Moon is ready, seeds 1 to 24, active style, in both versions. The 'strongest' player picks by what I measured each king to be worth and prefers a couple. Two sets of twelve seeds each gave the same answer. Scripts: game2.js and spread.js in work-ct-breaker.
  - seen: Median hours to the Moon: live 3.75. New, takes any: 4.07 (+8%). New, takes whatever sounds biggest on the card: 3.38 (-10%). New, takes the strongest: 2.99 (-20%, quickest 2.36). The project's own limit is a sixth. Somebody at the pond a third of the time: live 5.17, strongest 4.31 (-17%). The unlucky one who always takes the weakest needs 5.05. pace.js does not notice, because the 'best' player in tools/bot.js guesses that Cane is worth 1.6 (I measured 1.1) and takes him 60% of the time. These are bot games, not people.
  - place: js/data.js:2081 (Bullfrog x3), js/data.js:569 (Stork x2), js/data.js:2103 (Spadefoot); tools/bot.js:199 (GUESS)
  - fix: Bullfrog x2 instead of x3, Stork x1.75 as he was in the live version, and Spadefoot really only +50% (next finding). Measured with those three: strongest 3.43 h, card reader 3.58 h, takes any 3.88 h, all within a tenth of live. No single one of the three is enough (3.1 to 3.2 h). Set GUESS.cane to 1.1 so that pace.js tests a player who really takes the best.
  - picture: 
- **[should fix] King Spadefoot says 'toads +50%' and multiplies the pond by up to eight**
  - steps: Any real pond from about life 6 on, in dry weather, with some spadefoots. Let the three come with Spadefoot among them, read flies a second, press Choose, read it again. Done on the page with three ponds, and by the rules with 72 real ponds of lives 5 to 16.
  - seen: On the page: 228bn to 1.84T a second (x8.1, 50 spadefoots), 501bn to 3.03T (x6.1), 101bn to 368bn (x3.6). King Toad in the same ponds gives x1.4. Over the 72 ponds the median is x2.5, from x1.5 to x8.1. In lives 5 to 9 he is the strongest of all sixteen: 3.9 times the flies after three minutes, where 'all flies doubled' gives 2.7. The reason: rain counts as thunder, so every spadefoot goes from 0.15 to 14 and never sleeps again. The card does not say so.
  - place: js/core.js:176 (D.thunder = D.raining ...), js/core.js:218, js/data.js:2099-2105
  - fix: Let only a real storm, or a pond where it always rains, wake the mud: D.thunder = (D.raining && (S.rain.left > 0 || the pond itself has always.rain)) || S.buffs.awake > 0, and let real rain go on coming under him (the always.rain test in line 954). Tried on a private copy: he gives x1.5 at the median and all 15,973 checks pass. If you like him strong, change the sentence instead: 'It never stops raining: all your toads catch 50% more, and the spadefoots never go back to sleep.'
  - picture: /tmp/claude-0/s/994539699558/scratchpad/work-ct-breaker/shots/spadefoot-8x.png
- **[should fix] Cane, Surinam and Glass are worth next to nothing when they come**
  - steps: Froze 23 real games at the moment the king is asked for, and 23 at the queen. Crowned each candidate in turn from the identical state, ten repeats each, and compared the flies made with crowning nobody. Cane was also checked on the page in three ponds.
  - seen: Extra flies after 3 and 10 minutes, as king: Cane +9% and +13%, Surinam +6% and +23%, Glass +13% and +32%. King Toad, the plainest card, gives +53% and +99%, Stork 2.7 and 4.4 times as many. The queens look the same. On the page 'Five more of every kind you have, at once' turned 539bn a second into 590bn. All of this is for an active player.
  - place: js/data.js:2097 (now: 5), js/data.js:2087 (nursery 0.2), js/data.js:2108 (Glass)
  - fix: Cane: thirty more of everybody. That gives the pond x1.45 at the median (x1.13 to x2.11 over 72 ponds), about the same as King Toad. Surinam needs a faster rate and Glass a second look. I have not measured the road to the Moon with any of these.
  - picture: 
- **[should fix] In early lives the queen comes on the king's heels, and in long lives the king comes half way**
  - steps: 48 bot games in the new version (takes the best, and takes any): when each event came, and how long each reigned. Also on the page: load late.save without a king, choose one, wait 20 seconds.
  - seen: Lives 2 to 5: the queen is asked for 21 seconds after the king has sat down (median), within 30 seconds in 80% of lives. She then reigns 25 seconds before the bot starts again, and in 14 of 192 lives she never comes. The very first queen, in life 2, reigns 38 seconds. So it feels like the same card twice, and her gift has no time to work. From life 13 on it is the other way round: the king comes at 45 to 49% of the life and reigns 9 to 13 minutes, which is not 'near the end'. Lives 1 to 12 are fine: he comes at roughly 75 to 85%.
  - place: js/core.js:823-824 (wanted), js/data.js:2062 (X.RIPE), and the sentence in js/ui.js:1150
  - fix: Smallest: the first queen in the sixth life, S.life.metas > 4 instead of > 0, and change 'from the second life on' in the Guide and README. With the gentler numbers from the first finding: strongest 3.48 h, takes any 4.30 h, so both are inside a sixth, the second only just. I would leave the long lives alone. A threshold that grows with the spawn moved the king from 50% to 67% of the life, but made the road 24% longer for whoever takes any.
  - picture: 
- **[small] On a phone, whoever does not choose has the card in front of the whole shop until the life is over**
  - steps: 390x844, late.save without a king, auto-buy off. Let the three come and do not choose. Look at the shop, then again after ten minutes of play. The same save in the live version.
  - seen: The card takes 339 of the panel's 414 pixels. The first improvement is 453 pixels down (102 in the live version) and the first toad 624 (309 before), so neither is in sight, and nothing has changed after ten minutes. At 1280x800 there is one improvement in sight instead of three, and no toad. In fairness, in the live version two unbought kings also stood at the front of the improvements.
  - place: js/court.js:604 (card) and 653 (page), js/ui.js:564 (two cards fewer while they wait)
  - fix: Once somebody has bought something underneath it, or after a minute, fold the card to its heading ('The frogs want a king'). A tap on it, or on one of the three, opens it again.
  - picture: /tmp/claude-0/s/994539699558/scratchpad/work-ct-breaker/shots/sheet-shop.png
- **[small] A second device with the old version can give you two kings, and the page names only one**
  - steps: Crown King Toad in the new version. Open that save in the live version, for example on another device that has not reloaded, and buy King Stork there. Open it in the new version again. Done twice with real buttons.
  - seen: King Toad sits on his lily pad and the stork stands on the bank with a crown. Both gifts count and the stork eats toads, but the shop says only 'King Toad: all your toads catch 40% more.' It lasts until the life ends.
  - place: js/core.js:1287-1289
  - fix: After those lines: for (const q of X.ROYALS) if (q.up && q.id !== S.run.king) delete S.up[q.up]; Tried on a private copy: the stork is gone and all checks pass.
  - picture: /tmp/claude-0/s/994539699558/scratchpad/work-ct-breaker/shots/twokings-1.png
- **[small] The wart 'Long live the king' is almost out of reach for an active player**
  - steps: Counted toads eaten by the stork when the Moon is ready: 24 live games, and 48 new ones (24 takes the best, 24 takes any).
  - seen: Live: all 24 games had lost ten toads by then (median 62). New: 3 of 48. When the stork is chosen at all he reigns for 86 seconds at the median, and he eats about one toad every 160 seconds. Whoever leaves him alone for a night gets it at once.
  - place: js/text.js:429 (S.life.eaten >= 10)
  - fix: Ask for 3 toads instead of 10. By the Moon, 13 of the 48 games had that many.
  - picture: 
Tried: I could not break the event itself: no page error, no lost save, and no number that is not a number.

SAVES
- All seven old saves load, with the log or the stork kept as king. Four went live, new, live, new without damage.
- Reloading while they wait, and 0, 60, 300, 700, 1300 and 2500 ms after the click: always the right king.
- Fifteen kinds of rubbish in the new fields. Only a hand-written number in place of the 'joined' list throws.

CHOOSING
- Three clicks at once, Enter twice plus Tab, Enter and Space, and two tabs: always one king, and the tab in use wins.
- The queen comes by herself 20 seconds later. A couple is exactly +50%, also after a reload.

AT AWKWARD MOMENTS
- A goodbye with three waiting, with king and queen, and in the second after a crowning; the egg and the hatch; the start of the ending; a duck, a present and the Big Croak together; turning the phone while he swims.
- Being away 1, 8 and 90 hours before the event, 8 and 90 hours while they wait or reign, and 8 hours in the middle of a crowning. The card about the night names the right visitors.

RULES
- Every pond with every body, with no toads, one of each and 600 of each, and every king as a couple: 5,376 ponds, none bad.
- Saving up while King Goliath or King Flying changes the price: bought once, at the new price.
- A monkey on four sizes, 1,425 acts with constant crownings, poking and lifting of kings: no problems.

SOMEBODY WHO IGNORES IT
- The Moon takes 5.70 h. That is no worse than ignoring the kings in the live version (5.86 h), but much longer than buying one there (3.75 h).
- Somebody who hardly looks in and takes any: 7.71 h against 7.96 h live (only 4 games each).

SPEED
- Late pond on a phone size: 16.2 ms a frame live, 17.1 with three waiting, 17.7 with a king and three waiting. King Spadefoot's endless rain costs what rain costs in the live version (18.4 against 18.3). Not slower in any way you would notice.

LIMITS
- All pacing figures come from the bot, not from people.
- I measured the gentler Spadefoot on the road as a plain +50%, not with the exact line I suggest.
- I did not test the cloud save itself.