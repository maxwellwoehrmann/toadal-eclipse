/* Toadal Eclipse: the words.
   The voice is dry, warm and short. It never explains the joke and never raises its voice.
   Beats are said once each, when their moment comes. Warts are the achievements; each one shows on your toad. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    X = TE.data;

  const BEATS = [
    { id: 'more', when: S => S.life.caught >= 2, until: S => S.life.caught > 14, say: 'There are more flies.' },
    {
      id: 'twitch',
      tag: 'neck', // SAY.reflex has the same one, so if this is still waiting to be said by then, it is not said
      when: S => S.life.caught >= 6,
      until: S => S.up.reflex1 || S.life.caught > 40,
      say: 'Something in your neck has started to twitch.'
    },
    {
      id: 'still',
      when: S => S.flags.bent && S.life.settled >= 1 && S.run.secs > 70, // there is enough to look at before that
      say: 'It was sitting still. Your other toads cannot see a fly unless it moves. You can.'
    },
    {
      id: 'eleven',
      when: S => S.run.stretch >= 2, // the first one licks your eyebrow, and that is quite enough for one stretch
      until: S => S.run.stretch > 5,
      say: 'Your tongue is longer than it was. This is not how tongues work.'
    },
    { id: 'ten', when: (S, D) => D.total >= 10, until: (S, D) => D.total > 30, say: 'There are ten of you now. Somebody has suggested a rota.' },
    { id: 'croak', need: 1, when: S => S.up.croak1, until: S => S.life.croaks > 0, say: 'There is a button on the water. You feel you should press it.' },
    {
      id: 'night',
      when: S => S.life.nights === 1 && S.time > 0.64, // it begins at 0.56 by the clock, but it takes its time to get dark
      until: S => S.time > 0.92,
      p: 3,
      say: 'It has been evening this whole time. Now it is night.'
    },
    {
      id: 'tadpole',
      when: S => S.life.made >= 1e5,
      until: S => S.life.made >= 1e6,
      p: 3,
      say: 'A hundred thousand flies. In ancient Egypt they wrote that number as one tadpole.',
      art: 'tadpole'
    },
    { id: 'cow', when: S => S.up.cow, say: 'A cow has arrived on the far bank. She does not say who sent her.' },
    { id: 'million', when: S => S.life.made >= 1e6, p: 3, say: 'A million flies. You remember the first one. It was a good one.' },
    {
      id: 'strange1',
      when: S => S.life.metas === 0 && S.run.made >= X.eggsAt(S) * 0.04,
      say: 'You have been feeling strange. You keep remembering having a tail.'
    },
    {
      id: 'strange2',
      when: S => S.life.metas === 0 && S.run.made >= X.eggsAt(S) * 0.35,
      say: 'Something is about to happen to you. It has happened before.'
    },
    { id: 'meta', need: 1, when: (S, D) => S.life.metas === 0 && D.canMeta, say: 'You could go on. You could also be an egg.' },
    { id: 'thousand', when: (S, D) => D.flyTier >= 1, say: 'That one counted as a thousand flies. It was a very good fly.' },
    { id: 'log', when: S => S.up.log, say: 'A log floats into the middle of the pond. It is a very calm coronation.' },
    { id: 'stork', when: S => S.up.stork, say: 'He is tall, and very well dressed. Everyone is thrilled.' },
    { id: 'second', when: S => S.life.metas >= 1 && S.run.secs > 22, say: 'The fly has noticed. It has gone back to the daisy, to be fair to you.' },
    {
      id: 'axo',
      when: (S, D, g) => S.life.metas >= 1 && g.toadShown('axolotl') && S.run.secs > 25,
      say: 'Somebody has turned up who is not a frog. Everybody is being very polite.'
    },
    { id: 'third', when: S => S.life.metas >= 2 && S.run.secs > 5, say: 'You are getting quite good at hatching.' },
    {
      id: 'shopping',
      need: 1, // where the switch is
      when: (S, D, g) => g.instincts().length > 0 && S.run.secs > 15,
      say: 'They do some of the shopping without you. The switch for that is at the top of the shop.'
    },
    { id: 'hats', when: S => S.worn.length >= 3, say: 'Three hats. A heron saw you, and left.' },
    {
      id: 'halfway',
      when: (S, D) => D.reach > 3.4e8 && !S.life.eclipses,
      say: 'The Moon is pulling harder than the Earth now. Your tongue is falling upwards.'
    }
  ];

  const SAY = {
    start: 'You are a toad. There is a fly.',
    first: 'You are a toad. There was a fly.',
    reflex: 'You did not do that. Your tongue did that.',
    bent: 'This one has a bent wing.',
    missed: 'It got away.',
    goal: 'You have never wanted anything before. Now you want the Moon.',
    daisy: 'The fly is on a daisy, 30 cm away. You could start there.',
    night: 'It gets dark. The flies do not mind. Neither do the tree frogs.',
    rain: 'Rain. Everybody looks up.',
    wall: 'There is a fly on the wall. Not in the pond. On the wall.',
    wallGot: 'You did not know you could do that either.',
    silk: 'You have eaten the wrapping as well.',
    shop: 'That was not a fly. It has prices on it.',
    moon: [
      'That is the Moon. It is 384,400 kilometres away. You have {reach}.',
      'Still the Moon.',
      'It does look like a fly, from here.',
      'It has not moved. That is probably why you keep forgetting it is there.',
      'No.',
      'There is a face in it. The old stories say it is a toad.',
      'You would need a much longer tongue.',
      'One day.'
    ],
    moonShort: 'The Moon. 384,400 km away. You have {reach}.', // the first of those, for a phone, where it has to be said in one breath
    noTongue: 'You have no tongue. You wave at it.',
    ready: 'You can reach it.',
    // and afterwards, for whoever comes next
    readyNext: '{name} has let go. You can eat it now. Tap it.',
    readyEarth: 'You can eat the Earth now. The button for that is in the shop, under your tongue.',
    nobody: 'There is nobody up there at the moment.',
    // what is said when you press on your stomach: from so many large things in there on, and each of them once
    within: [
      [1, 'It is in there. It has not said anything.'],
      [1, 'You have pulled the tide in. It has gone out again.'],
      [2, 'They have started going round each other in there.'],
      [4, 'You can feel them going round. Somebody always comes past at about teatime.'],
      [6, 'It is getting to be a whole system in there. It keeps better time than the clock in the kitchen.'],
      [9, 'It is very bright in there. Something has started to grow.']
    ],
    // the first press of the space bar, before it does anything: there is none to be had yet, or there is
    bar: 'Nothing happens. The space bar needs a space programme, and you do not have one yet.',
    barNow: 'Nothing happens. The space bar needs a space programme. They have one in the shop.',
    barEnter: 'Until then, Enter will do.' // for whoever has touched nothing but the keyboard
  };

  // What toads say when you touch them. Mostly they do not want to talk about it.
  const PET = [
    'what',
    'ribbit',
    'no',
    'hm',
    'flies?',
    'again',
    'ok',
    'damp',
    'who',
    'yes',
    'that is my head',
    'I was asleep',
    'busy',
    'nice',
    'is it Tuesday',
    'you again',
    'careful',
    'mm',
    'I am a rock',
    'warm hands',
    'one more',
    'I know what I did',
    'say nothing',
    'lunch',
    'hello',
    'not in front of the others'
  ];
  const PETS = {
    peeper: ['PEEP', 'PEEP', 'PEEP PEEP', 'peep (quietly)', 'WHAT', 'PEEP. SORRY. PEEP'],
    redeye: ['oh', 'boo', 'I am a leaf', 'I was a leaf'],
    bullfrog: ['jug-o-rum', 'are you food', 'hm. no', 'I could, though'],
    dart: ['do not', 'wash your hands', 'tap tap tap'],
    surinam: ['mind the children', 'click', 'please, not the back'],
    wood: ['...', 'brrr', 'quack', 'is it spring', 'one moment, my heart'],
    cane: ['more of us are coming', 'got any dog food', 'look at my toe'],
    spadefoot: ['is it raining', 'five more months', 'zzz'],
    glass: ['you can see that?', 'I have nothing to hide', 'stop looking at my lunch'],
    flying: ['wheee', 'I meant to do that', 'which way is up'],
    purple: ['cluck', 'do not look', 'this is private'],
    goliath: ['eeeeeeeee', 'have you seen a bigger rock', 'mind the pond'],
    clawed: ['the other me said you would come', 'I have been to space', 'no tongue. still fine'],
    axolotl: ['I am a frog', 'definitely a frog', 'glub', 'nobody knows', 'ribbit?'],
    golden: ['']
  };
  // Whoever was living in the house fly, on being put down somewhere else. Each of these is said once.
  const MOVED = [
    'that was my house',
    'I had just done the kitchen',
    'it was a listed building',
    'nobody mentioned a viewing',
    'I will need a forwarding address',
    'it looked bigger in the picture'
  ];
  // Some days are not like the others. Said once, on the day.
  const DAYS = {
    '01-01': 'It is a new year. It is the same pond.',
    '02-02': 'Somewhere they are asking a groundhog about the weather. You are sitting in it.',
    '02-14': 'Everybody is being sent cards today. Yours would say ribbit.',
    '02-29': 'It is the extra day. They call it a leap year. You feel seen.',
    '03-20': 'It is World Frog Day. That is a real day. Toads may come.',
    '04-01': 'A butterfly has told you it is a fly. It says that every year.',
    '06-21': 'It is the longest day, or the shortest. It depends which way up you are.',
    '07-20': 'On this day in 1969 two people stood on the Moon. Neither of them licked it.',
    '10-31': 'Children are going round dressed as frogs. None of them has eaten a fly.',
    '11-05': 'There are fireworks somewhere tonight. Nobody asked the pond.',
    '12-21': 'In some places you would be under a log by now. You have too much on.',
    '12-24': 'Gerald has wrapped something. It is the shape of a fly.',
    '12-25': 'It is the day for opening things.',
    '12-31': 'Everybody is counting backwards tonight. You are still counting flies.'
  };
  // How long you have had the pond, in days. It is not a birthday. Nobody has made a cake.
  const AGES = {
    7: 'You have had this pond for a week. You have hardly moved.',
    30: 'You have had this pond for a month. The reeds have started leaning towards you.',
    100: 'You have had this pond for a hundred days. Gerald counted. He got ninety-six.',
    365: 'You have had this pond for a year. Somebody ought to say something.'
  };
  // Everybody has their own name, and the first toad you ever buy is Gerald.
  const NAMES = {
    common: ['Gerald', 'Brenda', 'Keith', 'Janet', 'Big Dave'],
    peeper: ['Little Dave', 'Maureen', 'Colin', 'Pauline', 'Trevor'],
    redeye: ['Linda', 'Nigel', 'Doreen', 'Barry'],
    bullfrog: ['Roger', 'Moira', 'Clive'],
    dart: ['Malcolm', 'Beryl', 'Yvonne', 'Derek'],
    surinam: ['Glenda', 'Hilary', 'Mavis'],
    wood: ['Norman', 'Terence', 'Kevin'],
    cane: ['Lorraine', 'Desmond', 'Gail', 'Howard', 'Wendy'],
    spadefoot: ['Stuart', 'Noreen', 'Graham'],
    glass: ['Alan', 'Marjorie', 'Sandra'],
    goliath: ['Bernard', 'Cheryl'],
    clawed: ['Eileen', 'Agnes'],
    axolotl: ['Ray', 'Tina', 'Ian'],
    purple: ['Leonard']
  };

  // From the fly. at: which landmark it was sitting on when it wrote.
  // What a crowd of the same toad says for itself. Always that they catch twice as much, and then why.
  const PRIDE = [
    'They all catch twice as much, out of pride.',
    'Twice as much each. They have a handshake.',
    'Twice as much each. There is a newsletter.',
    'They all catch twice as much, and hum.',
    "Twice as much each. They have started finishing each other's flies.",
    'They all catch twice as much. Nobody wants to be the one who does not.',
    'Twice as much each. They have voted, and it was close.',
    'Twice as much each. They now refer to themselves as we.',
    'They all catch twice as much. There is a chart.',
    'Twice as much each. They have agreed on a song.'
  ];
  const MUM = [
    ['sit up straight'],
    ['have you eaten'],
    ['it was windy'],
    ['nice hat', S => S.worn.length],
    ['I had that hat', S => S.worn.length],
    ['you were an egg this morning'],
    ['not so high'],
    ['mind the giraffe', S => S.marks.giraffe],
    ['your tongue, honestly'],
    ['I got further than that', (S, D) => D.reach < S.mum.best],
    ['go on, then'],
    ['say hello to the cow', S => S.up.cow],
    ['I am not cold'],
    ['you have my warts', (S, D) => D.warts]
  ];
  // When there is a good deal of spawn in you. Once in each life, after the first.
  const BROODY = [
    'You keep thinking about being an egg. You remember it as roomy.',
    'You have started sitting in a round way.',
    'Your mother has asked whether you are eating for a few thousand.',
    'You feel like an egg. Not eating one.',
    'Somebody has said you are glowing. It was a firefly.',
    'It is about time to be small again.'
  ];
  const BANK = [
    'She is on the bank, in case you need anything.',
    'She has brought a chair.',
    'She says there is no hurry. She has said it twice.',
    'She has not mentioned it. She has just mentioned it.',
    'She thinks you look thin.',
    'She has kept your egg.'
  ];
  // For when nothing in particular is happening.
  const QUIET = [
    ['Local fly missing. Other flies not looking.'],
    ['Somebody has moved over. Somebody else has moved over.'],
    ['The cow is thinking about grass. She is standing on some.', S => S.up.cow],
    ['You can breathe through your skin. You forget, and then you remember.'],
    ['It is good weather for sitting.'],
    ['Gerald has been looking at the same reed for an hour. He says it is a good one.', S => S.toads.common],
    ['A peeper has asked for quiet. It was very loud.', S => S.toads.peeper],
    ['The house has turned a light off. The flies have taken it personally.', (S, D) => S.pond === 'garden' && D.night],
    ['There is a ring on the water. It was not you.'],
    ['You think about lunch. You are having lunch.'],
    ['Somewhere a frog has jumped in. You heard the sound of water.'],
    ['Nobody has said anything for a while. It is going well.'],
    ['Susan has redone the top left corner. You say it looks nice.', S => S.flags.susan],
    ['One of the lily pads is a bit nicer than the others. You are on it.'],
    ['The Moon has moved slightly. You have not mentioned it.', S => !S.course],
    ['You blink. You were not going to, but you do.'],
    ['Two of the toads are not speaking. They were not speaking before, either.', (S, D) => D.total >= 2],
    ['The gnome is still there.', S => S.marks.gnome],
    ['Your tongue is folded up in your mouth. You try not to think about how.'],
    ['It smells of rain, or cow.'],
    ['The reeds are doing the thing where they all lean.'],
    ['A duck went over. You both pretended not to see.'],
    ['You have been sitting here for some time now. You think you have the hang of it.'],
    ['The water is exactly as wet as it was yesterday.'],
    ['Somebody hummed. It may have been a fly. It was a fly.'],
    ['There is a box in the reeds. Something in it has sneezed.', S => S.box.reeds > 0],
    ['The egg has turned over. It is trying to get comfortable.', S => S.eggs.some(e => e.left > 0)],
    ['Two of the rares are sitting very close together. They both say that it means nothing.', S => S.rares.length >= 2],
    ['One of the hills has blinked. You have decided not to look again.', S => own(S.giga)],
    ['The giga frog has moved over a little. The water is still coming back.', S => own(S.giga)],
    ['Somebody came down to the water. They saw you moving about, and thought better of it.', S => S.life.metas && !Object.keys(S.guests).length]
  ];
  // The frogs want a king, and later on a queen. All of it has to do for either of them.
  const COURT = {
    TITLE: { king: 'The frogs want a king', queen: 'The frogs want a queen' },
    LASTS: 'For the rest of this life.',
    // said once ever
    WANTED: { king: 'The frogs want a king. Three of them are willing.', queen: 'Now the frogs want a queen. Nobody has asked the king.' },
    COUPLE: 'They make a lovely couple. You are in the middle of it.',
    // the first time that somebody of this kind is crowned. The log and the stork have theirs among the beats
    CROWNED: {
      common: 'Without the crown nobody could tell you which one it is.',
      peeper: 'The speech was one word. They heard it in the next village.',
      redeye: 'The evening has been asked to stay.',
      bullfrog: 'The crown has been eaten once already. It came back.',
      dart: 'Everybody has bowed, from a distance.',
      surinam: 'There are sixty heirs already. They are in the back.',
      wood: 'The crown is frozen on. It saves time in the morning.',
      cane: 'There was only one when the ceremony began.',
      spadefoot: 'It is raining on the coronation. It is meant to.',
      glass: 'It is going to be a very transparent government.',
      flying: 'The throne was missed twice. It has been moved.',
      purple: 'It was a private ceremony. You were told about it.',
      goliath: 'The lily pad has been told that it is an honour.',
      clawed: 'There is also a spare.'
    },
    // what they say while they wait, and one of the other two afterwards
    ASKED: {
      all: ['I brought my own crown', 'no hurry', 'I can wait', 'it is only for the one life', 'I would be no trouble', 'take your time', 'who, me'],
      log: ['...'],
      stork: ['I love frogs', 'you look well', 'I get on with everybody']
    },
    LOST: ['I was only asking', 'good choice', 'another time, then', 'it was a bit tight anyway', 'I would have said the same'],
    // and what they say when they reign
    REIGN: {
      all: ['we are damp', 'that is our head', 'we were asleep', 'we are a rock', 'we are busy', 'we have had lunch', 'mind the crown', 'you may go on', 'we did not see that', 'carry on'],
      redeye: ['leave the light off'],
      bullfrog: ['are you a gift', 'we are peckish'],
      dart: ['do not kiss the hand'],
      surinam: ['mind the heirs'],
      wood: ['one moment, our heart'],
      cane: ['there are more of us'],
      spadefoot: ['is it still raining'],
      glass: ['we have nothing to hide'],
      flying: ['we meant to do that'],
      purple: ['we are not at home'],
      goliath: ['we have moved the rock'],
      clawed: ['the other one of us said you would come'],
      log: ['...'],
      stork: ['you look well', 'do stand closer', 'who is next']
    }
  };
  const CARDS = [
    { at: 'daisy', text: 'I am writing this on a daisy. It is thirty centimetres from your face. You look well. You look hungry, actually.' },
    { at: 'gnome', text: 'Nice try. The gnome says hello. He has not said it out loud, but you can tell.' },
    { at: 'cattail', text: 'You can see the whole pond from up here. You are smaller than you think.' },
    { at: 'giraffe', text: 'Have met a giraffe. Its tongue is half a metre long. It did not catch me either.' },
    { at: 'oak', text: 'There is a squirrel. We have nothing in common. Weather fine.' },
    { at: 'redwood', text: 'This is the tallest tree in the world and where it stands is a secret. I am not telling you either.' },
    { at: 'eiffel', text: 'Paris. Everybody here is in twos. I have been in a great deal of soup.' },
    { at: 'cloud', text: 'I am sitting on a cloud. People have the wrong idea about clouds. It is like sitting on a cold bath.' },
    { at: 'andes', text: 'Met one of yours. She lives next to a glacier. I told her about you. I think she laughed.' },
    { at: 'plane', text: 'I am on an aeroplane. Yes, I could have flown. Nobody ever brings me a small meal when I fly.' },
    {
      at: 'jump',
      text: 'It is black at the top here and blue at the bottom. My wing aches in the cold. That was you, by the way, a long time ago. I am not cross.'
    },
    { at: 'space', text: 'It is so quiet. I had not realised that I was the one making the noise.' },
    { at: 'station', text: 'There are people up here, floating about. They are all very clever, and not one of them can land on anything.' },
    { at: 'moonwide', text: 'There is nothing here to sit on. I have been thinking. Nobody else ever came after me. Not this far.' },
    { at: 'earth', text: 'I found a ball made of mirrors. For a moment I thought there were others.' },
    { at: 'geo', text: 'I was on the television in four countries. You will have missed it. You do not have a television.' },
    { at: 'half', text: 'Halfway. I can see your tongue from here. It is a good tongue. I should have said so before.' },
    {
      at: 'moon',
      text: 'There is nowhere to go after this. You can see everybody from here, very small, moving about. I have worked something out about you. You only see things that move. So I am going to sit very still.'
    }
  ];

  const has = (S, id, n) => (S.toads[id] || 0) >= n,
    stars = S => {
      let n = 0;
      for (const k in S.stars) n += S.stars[k];
      return n;
    },
    ups = S => {
      let n = 0;
      for (const k in S.up) if (!X.UP[k] || !X.UP[k].royal) n++;
      return n;
    },
    own = o => {
      let n = 0;
      for (const k in o) n++;
      return n;
    };
  X.ACH = [
    ['c1', 'Peckish', 'Catch 100 flies yourself', S => S.life.caught >= 100, 'The first hundred are the hardest. That is not true. They were easy.'],
    ['c2', 'Second helpings', 'Catch 1,000 flies yourself', S => S.life.caught >= 1e3, 'Your tongue has its own opinions now.'],
    [
      'c3',
      'A proper appetite',
      'Catch 10,000 flies yourself',
      S => S.life.caught >= 1e4,
      'Somebody, somewhere, is wondering where all the flies went.'
    ],
    ['c4', 'This is who you are now', 'Catch 50,000 flies yourself', S => S.life.caught >= 5e4, 'It always was.'],
    ['s1', 'In the zone', 'Build a streak of 50', S => S.life.bestStreak >= 50, 'You were somewhere else. It was peaceful. There were flies.'],
    ['s2', 'Do not blink', 'Build a streak of 250', S => S.life.bestStreak >= 250, 'You blinked. Flies cannot blink, so they all saw.'],
    ['s3', 'Untouchable', 'Build a streak of 1,000', S => S.life.bestStreak >= 1000, 'They have started telling their children about you.'],
    [
      'k1',
      'Seven at one blow',
      'Bring home 7 flies on one lick',
      S => (S.life.bestLick || 0) >= 7,
      'A tailor did it once, with some jam, and got half a kingdom for it. You got seven flies.'
    ],
    ['k2', 'Standing room only', 'Bring home 15 flies on one lick', S => (S.life.bestLick || 0) >= 15, 'The ones at the back had to hold on.'],
    ['k3', 'Manners', 'Burp 25 times', S => (S.life.burps || 0) + (S.life.small || 0) >= 25, 'In some places it is a compliment to the cook. You are the cook.'],
    ['k4', 'A betting toad', 'Win 10 bets', S => (S.life.bets || 0) >= 10, 'They have stopped betting. They still say it.'],
    ['q1', 'It thought it was safe', 'Catch 10 flies that were sitting still', S => S.life.settled >= 10, 'It had read about toads.'],
    ['q2', 'Nowhere to sit', 'Catch 200 flies that were sitting still', S => S.life.settled >= 200, 'Word has got round. They are standing.'],
    ['w1', 'Fly on the wall', 'Catch a fly that is not in the pond', S => S.life.wall >= 1, 'It heard everything.'],
    ['n1', 'One tadpole', 'Eat 100,000 flies', S => S.life.made >= 1e5, 'It does not look like much, written down.'],
    [
      'n2',
      'Your share',
      'Eat 17 million flies',
      S => S.life.made >= 1.7e7,
      'A museum curator once guessed that there are 17 million flies for every person on Earth. Those were yours.'
    ],
    ['n3', 'A billion', 'Eat a billion flies', S => S.life.made >= 1e9, 'You still remember the first one.'],
    ['n4', 'Somebody will notice', 'Eat a trillion flies', S => S.life.made >= 1e12, 'The spiders have sent a letter.'],
    [
      'n5',
      'Every fly on Earth',
      'Eat 140 quadrillion flies',
      S => S.life.made >= 1.4e17,
      'As far as anyone can tell, that is all of them. More keep coming.'
    ],
    ['n6', 'Every insect alive', 'Eat 10 quintillion flies', S => S.life.made >= 1e19, 'It would be rude to stop now.'],
    [
      'n7',
      'What two flies could do in a summer',
      'Eat 191 quintillion flies',
      S => S.life.made >= 1.9101e20,
      'That is how many there would be by August, from one pair, if nobody ate any. You are welcome.'
    ],
    ['n8', 'More flies than stars', 'Eat a septillion flies', S => S.life.made >= 1e24, 'You looked up, to check.'],
    ['t1', 'Double figures', 'Have 10 toads', (S, D) => D.total >= 10, 'You cannot remember all the names. You have been saying Gerald, to be safe.'],
    ['t2', 'An army', 'Have 100 toads', (S, D) => D.total >= 100, 'The real word for a group of frogs. No demands so far.'],
    [
      't3',
      'A plague',
      'Have 500 toads',
      (S, D) => D.total >= 500,
      'In the Bible the frogs are the second plague and the flies are the fourth. Two plagues too early to be any use.'
    ],
    ['t4', 'It has got out of hand', 'Have 2,000 toads', (S, D) => D.total >= 2000, 'Nobody can remember it being in hand.'],
    ['t5', 'Everybody', 'Meet every kind of toad and frog', S => X.TOADS.every(q => S.met[q.id]), 'You have shaken a great many feet.'],
    ['t6', 'A hundred and two', 'Have 102 cane toads', (S, D) => D.toad.cane && D.toad.cane.n >= 102, 'That was how many it took, last time.'],
    ['t7', 'A large family', 'Watch 1,000 toads climb out of a Surinam toad', S => S.life.births >= 1e3, 'Christmas has become complicated.'],
    ['t8', 'Warm-hearted', 'Thaw the ice 25 times', S => S.life.thaws >= 25, 'The heart always goes first. You find that encouraging.'],
    ['t9', 'Nobody has said anything', 'Have an axolotl', S => S.axo >= 1, 'It is going to come up eventually.'],
    ['t10', 'Still not frogs', 'Have 10 axolotls', S => S.axo >= 10, 'There are ten of them now. They have started a club. It is for frogs.'],
    ['t11', 'Long live the king', 'Crown the stork, and lose 3 toads to him', S => S.life.eaten >= 3, 'He has your interests at heart. And in his neck.'],
    ['m1', 'Above the reeds', 'Lick the tallest bulrush', S => S.marks.cattail, 'Dragonflies are pretending not to be impressed.'],
    ['m2', 'Weather', 'Lick a cloud', S => S.marks.cloud, 'Somebody in the village has cancelled a picnic because of you.'],
    ['m3', 'The condition of the frog is uncertain', 'Get to space, according to NASA', S => S.marks.space80, 'It usually is.'],
    ['m4', 'Low Earth toad', 'Lick the space station', S => S.marks.station, 'They have moved the space station slightly.'],
    [
      'm5',
      'Mind where you yawn',
      'Grow a tongue as long as the Earth is wide',
      S => S.marks.earth,
      'You could lick the far side of the world. You would not have to go round.'
    ],
    [
      'm6',
      'Point of no return',
      'Get halfway to the Moon',
      S => S.marks.half,
      'You could turn back. You have thought about it. That was it, just then.'
    ],
    ['l1', 'Again', 'Metamorphose', S => S.life.metas >= 1, 'You knew what the tail was for this time.'],
    ['l2', 'Five lives', 'Metamorphose 5 times', S => S.life.metas >= 5, 'Cats get nine and never do anything with them.'],
    ['l3', 'Old soul', 'Metamorphose 15 times', S => S.life.metas >= 15, 'You have been here before. You have been here before.'],
    ['l4', 'In a hurry', 'Finish a life in under 10 minutes', S => S.life.metas && S.life.fastest <= 600, 'You did not stop to smell anything.'],
    ['l5', 'Somebody else', 'Live as 5 different animals', S => own(S.bodies) >= 5, 'It turns out they are all just hungry.'],
    ['h1', 'Something on your head', 'Wear a hat', S => S.worn.some(h => h !== 'propeller'), 'Taller, mainly.'],
    ['h2', 'Too much', 'Wear three hats', S => S.worn.length >= 3, 'The top one has its own weather.'],
    ['h3', 'Hat stand', 'Own 10 hats', S => own(S.hats) >= 10, 'You only have the one head. For now.'],
    ['p1', 'Well travelled', 'Earn a star in 4 ponds', S => own(S.stars) >= 4, 'They were all slightly wrong. You miss them all.'],
    ['p2', 'Pond life', 'Earn a star in every pond', S => own(S.stars) >= X.PONDS.length, 'You have opinions about water now.'],
    ['p3', 'Star of the show', 'Earn 16 pond stars', S => stars(S) >= 16, 'You keep them in a jar.'],
    ['f1', 'Odd', 'Fill in 5 pages about odd flies', (S, D, g) => g.kinds() >= 5, 'The field guide is getting heavy.'],
    ['f2', 'Very odd', 'Fill in 10 pages about odd flies', (S, D, g) => g.kinds() >= 10, 'You have started correcting other people.'],
    [
      'f3',
      'Entomologist',
      'Catch one of every odd fly',
      (S, D, g) => g.kinds() >= X.SPECIALS.length,
      'Two words, a true fly. One word, an impostor. You could teach this.'
    ],
    ['f4', 'Regicide', 'Catch the Lord of the flies', S => S.book.lord, 'There is a vacancy.'],
    [
      'f5',
      'Matchmaker',
      'Introduce odd flies to each other in 8 different ways',
      S => own(S.pairs) >= 8,
      'They all say that they would have got there by themselves.'
    ],
    ['e1', 'Singing in the rain', 'See it rain 10 times', S => S.life.rains >= 10, 'You were not singing. You were shouting one word.'],
    [
      'e2',
      'Brekekekex koax koax',
      'Do the Big Croak 50 times',
      S => S.life.croaks >= 50,
      'They liked it so much in Athens that they put the play on twice.'
    ],
    ['e3', 'An old pond', 'Leave the pond alone for three minutes', S => S.quiet >= 180, 'A frog jumps in. The sound of water.'],
    ['e4', 'Kaeru', 'Come back after 8 hours away', S => S.life.longest >= 28800, 'Gerald says he was not worried. Nobody had asked.'],
    ['e5', 'It is all right to touch the toads', 'Pet 20 toads', S => S.life.pets >= 20, 'They will not give you warts. These are not that kind.'],
    ['e8', 'Because you can', 'Put a toad on top of another toad', S => S.flags.stack, 'They let you.'],
    ['e6', 'Not yet', 'Try to lick what hangs over the pond 8 times', S => S.life.moonTaps >= 8, 'You will know when.'],
    ['e9', 'Light sleeper', 'Catch the fly on your nose before it gets away', S => S.flags.nap, 'It was there all night. It knows what you say in your sleep.'],
    ['e7', 'Moo', 'Touch the cow', S => S.flags.moo, 'She said it first.'],
    ['u1', 'Self-improvement', 'Own 40 improvements in one life', S => ups(S) >= 40, 'You sit in a pond, in forty different ways.'],
    [
      'v1',
      'Nobody move',
      'Sit still until somebody has come and gone',
      S => own(S.guests) >= 1,
      'They thought that you were a rock. It is the nicest thing anybody has ever thought about you.'
    ],
    ['v2', 'A good place to sit', 'Be called on by 8 different people, in more than one pond', S => own(S.guests) >= 8, 'It has got round that nothing happens here.'],
    ['r1', 'Finders keepers', 'Open a box', S => S.life.boxes >= 1, 'They have not been back for it.'],
    ['r2', 'A standing order', 'Open 10 boxes', S => S.life.boxes >= 10, 'You have started to recognise the handwriting.'],
    ['r3', 'Living legend', 'Have somebody legendary', S => S.life.tier >= 3, 'It leaves its towel on the lily pad like everybody else.'],
    ['r4', 'Which came first', 'Hatch the egg of two rares', S => S.life.hatched >= 1, 'The egg. You were there.'],
    ['r5', 'Never heard of it', 'Hatch somebody nobody has ever heard of', S => S.life.tier >= 5, 'You have now. Nobody believes you.'],
    [
      'r6',
      'It runs in the family',
      'Hatch somebody with the same thing in its blood twice',
      S => S.rares.some(r => r.e.length > 1 && r.e[0] === r.e[1]),
      'On both sides. It is best not to bring it up.'
    ],
    ['r7', 'There was a vote', 'Have a kind become one giga frog', S => S.life.gigas >= 1, 'It was unanimous, afterwards.'],
    ['r8', 'A mountain range', 'Have 5 different giga frogs in one life', S => own(S.giga) >= 5, 'They have started to appear on maps.'],
    ['r9', 'They managed without you', 'Come back to a kind that is ready to become one', S => S.life.asleep >= 1, 'Nobody had told them that you were out.'],
    ['r10', 'Showing off', 'Use 100 abilities', S => S.life.casts >= 100, 'Nobody has asked to see it again.'],
    [
      'z1',
      'Eaten by the toad',
      'Lick the Moon',
      S => S.life.eclipses >= 1,
      'The Moon lights the whole world, and is eaten by the toad. Somebody wrote that down two thousand years ago.'
    ],
    ['z2', 'It is allowed', 'Lick the Moon, then do nothing', S => S.hats.fly, 'It is still there.'],
    // the last one: which wart you have to have before it says what this one is for
    ['z3', 'Full attendance', 'Have a hundred golden toads become one', S => S.gild.lv >= 1, 'Nobody has seen that many in one place since 1987.', 'z1']
  ].map(([id, name, how, when, joke, after]) => ({ id, name, how, when, joke, after }));

// What the others say when you have had enough.
  const BURPED = ['pardon', 'charming', 'better?', 'I felt that', 'seven out of ten', 'not at the table', 'was that the drains', 'bless you', 'my hat has moved', 'eight. a strong eight'];
    TE.text = {
    BURPED, MOVED, BROODY, BANK, BEATS, SAY, PET, PETS, NAMES, CARDS, COURT, MUM, QUIET, PRIDE, DAYS, AGES };
})(typeof window !== 'undefined' ? window : globalThis);
