/* Toadal Eclipse: the toads and frogs.
   Each species has a LOOK. paintBody() paints the still parts once; drawToad() puts the live parts on top. And at() knows where everything is
   on each of them, so that nobody else has to. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, mirrored, blob, oval, line, mix, alpha, seeded, TAU } = TE.draw;

  const TORSO = [
    [0, -70],
    [26, -68],
    [42, -50],
    [50, -27],
    [46, -8],
    [30, 0],
    [0, 1]
  ];
  const HEAD = [
    [0, -86],
    [22, -86],
    [42, -76],
    [52, -60],
    [47, -44],
    [27, -35],
    [0, -33]
  ];

  // scale: how big it sits in the pond. eye: x, y, r (radius), lid (0 wide awake .. 1 shut), pupil: h, v or round.
  // own: how much harder it is for the evening to change its colour (light.js).
  const LOOKS = {
    you: {
      scale: 1.25,
      skin: '#93a544',
      dark: '#66782b',
      light: '#c5d072',
      belly: '#f6ebbd',
      ink: '#33401a',
      eye: { x: 27, y: -85, r: 15.5, iris: '#f2b233', pupil: 'h', lid: 0.3 },
      mouth: { x: 39, y: -58, dip: 10, curl: 5 },
      warts: 3,
      wart: '#7b8c36',
      cheeks: '#e98f6f',
      throat: '#f3e3a6',
      sac: false
    },
    common: {
      scale: 1,
      skin: '#a57f4d',
      dark: '#74542f',
      light: '#d0ab77',
      belly: '#eedcb4',
      ink: '#3f2c17',
      eye: { x: 26, y: -83, r: 14, iris: '#e08a2e', pupil: 'h', lid: 0.38 },
      mouth: { x: 38, y: -56, dip: 7, curl: 1 },
      warts: 26,
      wart: '#7f5e36',
      glands: true,
      throat: '#ead6a8',
      sac: false
    },
    peeper: {
      scale: 0.62,
      skin: '#d3a06c',
      dark: '#a67648',
      light: '#efcb9f',
      belly: '#fbefd8',
      ink: '#5a3a1f',
      pads: 5.2,
      limb: 9,
      torso: [
        [0, -62],
        [20, -60],
        [33, -44],
        [40, -24],
        [37, -7],
        [24, 0],
        [0, 1]
      ],
      head: [
        [0, -88],
        [24, -89],
        [44, -79],
        [52, -63],
        [45, -47],
        [25, -38],
        [0, -36]
      ],
      eye: { x: 30, y: -87, r: 17, iris: '#edbb55', pupil: 'h', lid: 0.1 },
      mouth: { x: 34, y: -58, dip: 7, curl: 4 },
      throat: '#f9dcae',
      throatMax: 1.75,
      cross: '#9a6236'
    },
    redeye: {
      scale: 0.92,
      skin: '#4fbb47',
      dark: '#2f8f3c',
      light: '#a5e572',
      belly: '#fdfdf0',
      ink: '#17502a',
      pads: 6.4,
      limb: 8,
      hand: '#ff8d2e',
      torso: [
        [0, -66],
        [19, -64],
        [30, -46],
        [35, -25],
        [33, -8],
        [22, 0],
        [0, 1]
      ],
      flank: ['#2f74c8', '#f8e06a'],
      head: [
        [0, -90],
        [22, -91],
        [41, -81],
        [47, -65],
        [39, -49],
        [22, -39],
        [0, -36]
      ],
      eye: { x: 34, y: -86, r: 17, iris: '#e3262e', pupil: 'v', lid: 0 },
      mouth: { x: 32, y: -59, dip: 9, curl: 6 },
      throat: '#fff7dd'
    },
    bullfrog: {
      scale: 1.42,
      skin: '#6f9d3a',
      dark: '#486f25',
      light: '#aace60',
      belly: '#f4efc5',
      ink: '#253c14',
      limb: 16,
      torso: [
        [0, -66],
        [34, -64],
        [54, -47],
        [61, -26],
        [56, -7],
        [36, 0],
        [0, 1]
      ],
      head: [
        [0, -80],
        [24, -81],
        [50, -73],
        [66, -57],
        [61, -40],
        [35, -29],
        [0, -26]
      ],
      eye: { x: 30, y: -79, r: 13, iris: '#e7b93e', pupil: 'h', lid: 0.42 },
      mouth: { x: 57, y: -55, dip: 13, curl: 5 },
      ear: '#a58a3d',
      throat: '#f3dc55',
      throatMax: 1.25,
      blotch: '#557d2b'
    },
    dart: {
      scale: 0.7,
      own: 0.34,
      skin: '#2f86ea',
      dark: '#1b51b0',
      light: '#86c3ff',
      belly: '#2b6fd6',
      ink: '#0c1b40',
      pads: 4.4,
      limb: 8,
      hand: '#1d57bd',
      torso: [
        [0, -68],
        [20, -66],
        [32, -49],
        [37, -27],
        [34, -8],
        [22, 0],
        [0, 1]
      ],
      head: [
        [0, -92],
        [17, -92],
        [34, -84],
        [42, -68],
        [37, -51],
        [21, -41],
        [0, -38]
      ],
      eye: { x: 27, y: -80, r: 11.5, iris: '#141414', pupil: 'none', lid: 0.05 },
      mouth: { x: 27, y: -58, dip: 6, curl: 4 },
      spots: '#0d1a3c',
      throat: '#4b9bf2'
    },
    surinam: {
      scale: 1.12,
      skin: '#977a62',
      dark: '#67503f',
      light: '#bfa28a',
      belly: '#b39a84',
      ink: '#38291f',
      custom: 'surinam',
      hatY: -50,
      eye: { x: 9, y: -36, r: 3.6, iris: '#1c1512', pupil: 'none', lid: 0 },
      mouth: null
    },
    wood: {
      scale: 0.88,
      skin: '#c08d59',
      dark: '#90633a',
      light: '#e6bc8b',
      belly: '#fbf0d9',
      ink: '#40260f',
      limb: 10,
      torso: [
        [0, -66],
        [22, -64],
        [36, -47],
        [43, -26],
        [40, -8],
        [26, 0],
        [0, 1]
      ],
      head: [
        [0, -88],
        [18, -87],
        [37, -78],
        [48, -62],
        [41, -46],
        [22, -36],
        [0, -33]
      ],
      eye: { x: 27, y: -80, r: 13, iris: '#dba943', pupil: 'h', lid: 0.18 },
      mouth: { x: 35, y: -55, dip: 9, curl: 4 },
      mask: '#4b2a15',
      throat: '#f7e6c6'
    },
    spadefoot: {
      scale: 0.96,
      skin: '#b3ae4e',
      dark: '#7b7430',
      light: '#dcd884',
      belly: '#f5f1dc',
      ink: '#383412',
      torso: [
        [0, -64],
        [29, -63],
        [46, -47],
        [52, -25],
        [47, -7],
        [31, 0],
        [0, 1]
      ],
      head: [
        [0, -83],
        [25, -84],
        [46, -74],
        [54, -58],
        [47, -42],
        [27, -33],
        [0, -31]
      ],
      eye: { x: 27, y: -82, r: 17.5, iris: '#f0cf3e', pupil: 'v', lid: 0 },
      mouth: { x: 33, y: -52, dip: 5, curl: 2 },
      marble: '#5d5722',
      throat: '#f0edd4'
    },
    cane: {
      scale: 1.3,
      skin: '#a08a5b',
      dark: '#6d5a36',
      light: '#cbb684',
      belly: '#efe2bd',
      ink: '#38290f',
      limb: 15,
      sac: false,
      scowl: true,
      torso: [
        [0, -70],
        [32, -67],
        [50, -49],
        [57, -26],
        [52, -7],
        [34, 0],
        [0, 1]
      ],
      head: [
        [0, -84],
        [22, -86],
        [45, -77],
        [58, -60],
        [53, -43],
        [31, -33],
        [0, -31]
      ],
      eye: { x: 28, y: -82, r: 13, iris: '#d9a63f', pupil: 'h', lid: 0.34 },
      mouth: { x: 45, y: -55, dip: 4, curl: -4 },
      warts: 34,
      wart: '#7c6740',
      bigGlands: true,
      throat: '#e6d8ae'
    },
    golden: {
      scale: 0.82,
      own: 0.3,
      skin: '#ff9a1f',
      dark: '#d96f0c',
      light: '#ffc65e',
      belly: '#ffb64a',
      ink: '#7a3a05',
      limb: 10,
      sac: false,
      torso: [
        [0, -66],
        [23, -64],
        [37, -47],
        [43, -26],
        [40, -8],
        [26, 0],
        [0, 1]
      ],
      eye: { x: 25, y: -83, r: 12.5, iris: '#241509', pupil: 'none', lid: 0.12 },
      mouth: { x: 34, y: -56, dip: 7, curl: 4 },
      throat: '#ffad3a'
    },
    axolotl: {
      scale: 1.02,
      skin: '#f8c3cd',
      dark: '#e294a8',
      light: '#ffe4e8',
      belly: '#fff0f1',
      ink: '#7c3048',
      custom: 'axolotl',
      own: 0.3,
      sac: false,
      eye: { x: 29, y: -61, r: 5, iris: '#2a1420', pupil: 'none', lid: 0 },
      mouth: { x: 25, y: -50, dip: 10, curl: 7 }
    },
    purple: {
      scale: 1.15,
      skin: '#6d5a78',
      dark: '#463850',
      light: '#9a86a4',
      belly: '#8b7894',
      ink: '#241a2c',
      custom: 'purple',
      sac: false,
      eye: { x: 13, y: -70, r: 4.6, iris: '#1b1220', pupil: 'none', lid: 0 },
      mouth: { x: 12, y: -52, dip: 4, curl: 2 }
    },
    flying: {
      scale: 1.05,
      skin: '#3fb257',
      dark: '#267f3f',
      light: '#93e07a',
      belly: '#fff4c8',
      ink: '#0f4425',
      custom: 'flying',
      eye: { x: 25, y: -74, r: 14, iris: '#f5e27a', pupil: 'h', lid: 0 },
      mouth: { x: 30, y: -48, dip: 9, curl: 7 },
      throat: '#fff0b0'
    },
    glass: {
      scale: 0.72,
      skin: '#b4e069',
      dark: '#80b84a',
      light: '#e4fbab',
      belly: '#e9fbd8',
      ink: '#4a7a2c',
      pads: 5.4,
      limb: 8,
      hand: '#d9f28f',
      torso: [
        [0, -64],
        [21, -63],
        [35, -46],
        [41, -25],
        [38, -7],
        [25, 0],
        [0, 1]
      ],
      head: [
        [0, -90],
        [22, -90],
        [42, -80],
        [50, -64],
        [43, -48],
        [24, -38],
        [0, -35]
      ],
      eye: { x: 22, y: -83, r: 15.5, iris: '#f6d85b', pupil: 'h', lid: 0 },
      mouth: { x: 31, y: -56, dip: 7, curl: 5 },
      seeThrough: true,
      freckles: '#f8ffd0',
      throat: '#eefcd0'
    },
    goliath: {
      scale: 2.5,
      skin: '#73763f',
      dark: '#4a5029',
      light: '#a4a568',
      belly: '#d9c98c',
      ink: '#272c15',
      limb: 18,
      torso: [
        [0, -72],
        [38, -69],
        [60, -50],
        [69, -27],
        [63, -7],
        [40, 0],
        [0, 1]
      ],
      head: [
        [0, -88],
        [22, -88],
        [46, -79],
        [61, -61],
        [55, -43],
        [32, -31],
        [0, -28]
      ],
      eye: { x: 32, y: -82, r: 11.5, iris: '#d8a13a', pupil: 'h', lid: 0.5 },
      mouth: { x: 50, y: -57, dip: 7, curl: -2 },
      warts: 40,
      wart: '#5d6233',
      throat: '#c9bb80',
      sac: false
    },
    clawed: {
      scale: 0.95,
      skin: '#a3a992',
      dark: '#727a66',
      light: '#d3d8c2',
      belly: '#f3f1e2',
      ink: '#33392c',
      custom: 'clawed',
      eye: { x: 13, y: -73, r: 6.5, iris: '#e9c65b', pupil: 'round', lid: 0 },
      mouth: { x: 22, y: -52, dip: 8, curl: 5 }
    },
    moon: {
      scale: 1.3,
      skin: '#f3e9bf',
      dark: '#cbbd86',
      light: '#fffbe6',
      belly: '#fffdf0',
      ink: '#85784a',
      moon: true,
      eye: { x: 27, y: -85, r: 15, iris: '#ffffff', pupil: 'h', lid: 0.3 },
      mouth: { x: 40, y: -58, dip: 9, curl: 5 },
      warts: 18,
      wart: '#dccf9b',
      throat: '#fff8dc'
    }
  };

  /* ---------- where things are on a toad ---------- */
  // How a toad is built is nobody else's business. Whoever puts something on it, hangs something over it, pokes it or takes hold of it asks at().
  // All of it is in a toad's own units: (0, 0) is the ground under its belly, up is negative, and 100 of them are its size. A place is
  // [x, y], or [x, y, across, down] if it has a size of its own; a number is only how far something goes. What stands here is true of
  // everybody, OWN says who is built differently, and everything else follows from the looks above.
  const EVERYBODY = {
    fit: 1, // how large it looks for its size, if it sits in the pond. You are as large as you are
    // looking at it, from the top down
    name: [0, -113], // what it is called, written over its head
    top: [0, -100], // the highest there is of it, without the hats
    count: [0, -95], // how many more of its kind there are
    head: [0, -84], // the top of its head, between the eyes, where there is room for somebody else
    gaze: [0, -80], // where it looks from
    bridge: [2, -68], // of its nose, where a fly likes to sit
    nape: [0, -62], // where one takes hold of it
    face: [0, -60], // where to look, if one looks at it
    self: [0, -45, 62, 62], // the circle that counts as touching yourself
    mid: [0, -45], // what it turns over in the air
    heat: [0, -30, 62, 50], // what shines through its skin, if it has eaten something hot
    heart: [0, -27],
    meal: [2, -22], // and what can be seen in there, if it is made of glass
    toe: [52, -2], // the one it taps
    all: [0, -48, 74, 60], // everything, from the toes to the top
    // how large it is, from the middle outwards
    half: 55,
    neck: 42, // the part of it above that
    low: 10, // how far it reaches towards us, over the edge of the ground
    bed: 56, // how deep it lies when it is asleep in the mud
    bulk: 100, // and all in all, for whatever goes round it or under it: rings, ice, a heap of mud
    // its lily pad, which lies a little higher up than it does. Your own is larger
    pad: [0, -3, 98],
    leaf: [0, -3, 106]
  };
  const OWN = {
    // seen from above, so it is her back that one pokes. She lies flat, and further out than anybody
    surinam: { name: [0, -70], count: [0, -60], nose: [0, -50, 9, 9], belly: [0, 0, 38, 26], floor: 16, low: 28 },
    axolotl: { name: [0, -108] },
    goliath: { name: [0, -102] },
    spadefoot: { count: [0, -60] }, // there is seldom more of these two to be seen
    purple: { count: [0, -60], nose: [0, -60, 11, 11], belly: [0, -26, 46, 26] },
    clawed: { name: [0, -110], glass: [0, -60, 44, 40], belly: [0, -13, 30, 18] },
    flying: { mid: [0, -40] }
  };
  // Where the stomach is: how far up, and how large a Moon there is room for.
  const STOMACH = {
    you: [26, 23],
    peeper: [25, 20],
    redeye: [27, 18],
    bullfrog: [25, 25],
    dart: [26, 18],
    surinam: [10, 21],
    wood: [25, 21],
    spadefoot: [25, 22],
    glass: [25, 20],
    flying: [28, 18],
    purple: [27, 25],
    goliath: [27, 26],
    axolotl: [21, 16],
    clawed: [23, 18]
  };
  const rows = {};
  function row(id) {
    const L = LOOKS[id] || LOOKS.common, // a cow has a head as well
      e = L.eye,
      m = L.mouth,
      wide = Math.max(...(L.torso || TORSO).map(p => p[0])),
      crown = L.head ? L.head[0][1] : HEAD[0][1],
      [up, r] = STOMACH[id] || STOMACH.you;
    return (rows[id] = {
      ...EVERYBODY,
      eyes: [
        [-e.x, e.y, e.r, e.r],
        [e.x, e.y, e.r, e.r]
      ],
      mouth: [0, m ? m.y + m.dip * 0.7 : -40], // where things go in, and come out
      lips: m ? [0, m.y + m.dip / 2 + 2, m.x * 0.8, m.dip / 2 + 5] : [0, -999, 1, 1],
      nose: m ? [0, (e.y + m.y) / 2 - 1, 13, (m.y - e.y) / 2 + 1] : [0, -999, 1, 1],
      sneeze: [0, m ? m.y - 8 : -50],
      nostril: [12, (m ? m.y : -56) - 9],
      cheek: [Math.min(48, (L.head ? Math.max(...L.head.map(p => p[0])) : 50) * 0.92), (m ? m.y : -50) + 2], // where the elastic of a party hat ends
      hat: [0, L.hatY !== undefined ? L.hatY : Math.min(e.y - e.r + 3, crown)],
      belly: [0, -24, wide * 0.7, 23],
      stomach: [0, -up, r, r],
      feet: 33 + 0.82 * wide, // how far out they go
      toes: [wide * 0.92 + 24, 1, 24, 13],
      floor: -10, // below this it is a foot
      sunk: Math.min(65, Math.max(42, -e.y - e.r - 4)), // how deep it lies in the water, so that there is only a forehead and two eyes
      ...OWN[id]
    });
  }
  // The artists who cut a kind out of paper say where things are on it as well (the casts in sheet-table.js), in fewer words than there are
  // questions. Its half is from the middle to the end of its toes, which is more of a toad than there used to be.
  // LAY: by how much further down on her leaf somebody lies who has arms that hold her up, but would rather not. The leaf comes up to her.
  const LAY = { clawed: 14 };
  function paper(q, id) {
    const [head, top] = q.top,
      [l, r] = q.mouth.corners,
      [bx, by, rx, ry] = q.belly,
      lips = (l[1] + r[1]) / 2,
      hand = q.half * 0.58; // in front, and turned inwards
    return {
      ...EVERYBODY,
      fit: q.fit,
      name: [0, top - 13],
      top: [0, top],
      count: [0, top + 5],
      head: [q.hat[0], head],
      gaze: [0, (q.eyes[0][1] + q.eyes[1][1]) / 2],
      bridge: q.nose.slice(0, 2),
      nape: [0, head * 0.74],
      face: [0, lips],
      self: [0, head * 0.54, q.half * 0.84, q.half * 0.84],
      mid: [0, head * 0.54],
      heat: [bx, by, rx * 1.25, ry * 1.6],
      heart: [bx, by],
      meal: [bx, by],
      toe: [hand, q.low - 4],
      all: [0, (top + q.low) / 2 - 4, q.half, (q.low - top) / 2 + 4],
      half: q.half * 0.8,
      neck: r[0] * 1.15,
      low: q.low,
      bed: -head - 28, // so that there is as much of it to be seen as there used to be
      bulk: (q.half * 100) / 74,
      pad: [0, -3, q.pad],
      leaf: [0, -3 - (q.lay === undefined ? LAY[id] || 0 : q.lay), q.pad],
      eyes: q.eyes,
      mouth: [(l[0] + r[0]) / 2, lips + 8],
      lips: [(l[0] + r[0]) / 2, lips + 5, r[0] * 0.8, 9],
      nose: [q.nose[0], q.nose[1], q.nose[2], q.nose[2]],
      nostril: [q.nose[0] + 7, q.nose[1]],
      sneeze: [q.nose[0], q.nose[1] + 5],
      cheek: [r[0] * 0.92, lips + 2],
      hat: q.hat.slice(0, 2),
      belly: q.belly,
      stomach: [bx, by, Math.min(26, Math.max(16, Math.min(rx * 0.72, ry * 0.8)))],
      feet: q.half,
      toes: [hand, q.low * 0.45, 28, q.low * 0.55],
      floor: -10,
      sunk: -q.water
    };
  }
  // Those whose sheet has come: large ones, whom you can be, and the ones who sit in the pond.
  const large = {},
    small = {};
  function arrived() {
    const { casts } = TE.sheetTable;
    for (const id in casts) {
      large[id] = TE.sheets.has(id + '.L.body') || TE.sheets.has(id + '.L.rest') ? paper(casts[id], id) : null;
      small[id] = TE.sheets.has(id + '.P.rest') ? paper(casts[id], id) : null;
    }
  }
  if (TE.sheets) TE.sheets.on(arrived); // whoever only wants the drawings gets by without them
  // Has this one been cut out of paper? who: a toad of the pond, or only a kind, and then the large one of it.
  const kindOf = id => (LOOKS[id] && LOOKS[id].base) || id, // a rare is drawn under a name of its own (variants.js), and is cut like the others of its kind
    paperRow = who => (typeof who === 'string' || who.hero ? large : small)[kindOf(who.id || who)],
    cutOut = who => !!paperRow(who);
  // Where something is on somebody. who: a toad of the pond, or only a kind, and that is always the large one of it, whom you can be: whoever
  // means one that sits there says so ({ id } will do). p: where the ground under it is, and how large it is there ({ x, y, size }), if that is
  // not where it sits; in UNITS, or for a kind without a place, the answer is in units. up: so many units higher. lean: how far
  // it leans just now. A place comes back as { x, y, rx, ry }, both eyes as two of those, and a number as a number. Nothing, if it has not got
  // one: only the clawed frog wears glass.
  const UNITS = { x: 0, y: 0 },
    ONE = { x: 0, y: 0, size: 1 }; // or in shares of its size, for whoever has to remember it while that changes
  function at(who, what, p = typeof who === 'string' ? UNITS : who, up = 0, lean = 0) {
    const id = typeof who === 'string' ? who : who.id,
      R = paperRow(who) || rows[id] || row(id),
      v = R[what],
      z = p === UNITS ? 1 : (p.size || who.size) * (id === who || who.hero ? 1 : R.fit),
      u = p === UNITS ? 1 : 100;
    if (typeof v === 'number') return z * (v / u);
    return v && (typeof v[0] === 'number' ? spot(v, p, z, u, up, lean) : v.map(q => spot(q, p, z, u, up, lean)));
  }
  // This is asked a few hundred times in every frame.
  function spot(v, p, z, u, up, lean) {
    const y = v[1] - up,
      rx = v[2] || 0,
      ry = v[3] === undefined ? rx : v[3];
    return { x: p.x + z * ((v[0] - lean * y) / u), y: p.y + z * (y / u), rx: z * (rx / u), ry: z * (ry / u) };
  }
  // How high a pile of hats is, in the same units.
  const tall = hats => (hats || []).reduce((n, h) => n + (HAT_TALL[h] || 24), 0);

  function clipTo(c, path, fn) {
    c.save();
    c.beginPath();
    path();
    c.clip();
    fn();
    c.restore();
  }

  // A foot: toes fanned out from the ankle.
  function foot(c, x, y, dir, len, n, w, col, ink, pad, web) {
    const toes = [];
    for (let i = 0; i < n; i++) {
      const a = (-0.24 + (i * 0.56) / (n - 1)) * 1.0;
      toes.push([x + dir * Math.cos(a) * len * (1 - Math.abs(i - (n - 1) / 2) * 0.06), y + Math.sin(a) * len * 0.62 - 1]);
    }
    if (web) {
      c.beginPath();
      c.moveTo(x, y);
      toes.forEach(t => c.lineTo(t[0], t[1]));
      c.closePath();
      c.fillStyle = web;
      c.fill();
    }
    for (const pass of [0, 1]) {
      for (const t of toes) {
        line(c, [[x, y], t], pass ? w : w + 3.6, pass ? col : ink);
        if (pad) {
          oval(c, t[0], t[1], pad + (pass ? 0 : 1.8), pad * 0.8 + (pass ? 0 : 1.8));
          c.fillStyle = pass ? col : ink;
          c.fill();
        }
      }
    }
  }

  function limb(c, pts, w, L) {
    line(c, pts, w + 4, L.ink);
    line(c, pts, w, L.skin);
    line(
      c,
      pts.map(p => [p[0] + (p[0] > 0 ? w * 0.18 : w * 0.2), p[1] - w * 0.12]),
      w * 0.34,
      alpha(L.light, 0.75)
    );
  }

  function shade(c, path, L, box) {
    clipTo(c, path, () => {
      const g = c.createRadialGradient(box.x + box.r * 0.35, box.y - box.r * 0.5, box.r * 0.1, box.x, box.y, box.r * 1.35);
      g.addColorStop(0, L.light);
      g.addColorStop(0.42, L.skin);
      g.addColorStop(1, L.dark);
      c.fillStyle = g;
      c.fillRect(-200, -220, 400, 260);
    });
  }

  function wartsOn(c, path, L, seed, n, box) {
    const r = seeded(seed);
    clipTo(c, path, () => {
      for (let i = 0; i < n; i++) {
        const x = box.x + (r() * 2 - 1) * box.w,
          y = box.y + (r() * 2 - 1) * box.h,
          s = 1.6 + r() * 3;
        oval(c, x, y, s, s * 0.86);
        c.fillStyle = L.wart;
        c.fill();
        oval(c, x + s * 0.28, y - s * 0.32, s * 0.42, s * 0.34);
        c.fillStyle = alpha(L.light, 0.8);
        c.fill();
      }
    });
  }

  const PAINT = {
    // The ordinary sitting frog, seen from the front. Almost everyone is a variation of this.
    front(c, L) {
      const torso = mirrored(L.torso || TORSO),
        head = mirrored(L.head || HEAD);
      const T = () => smooth(c, torso),
        H = () => smooth(c, head);
      const tw = Math.max(...torso.map(p => p[0])),
        hw = Math.max(...head.map(p => p[0]));
      const lw = L.limb || 13,
        hand = L.hand || L.skin;

      for (const d of L.moon ? [1] : [-1, 1]) {
        // back legs
        foot(c, d * (tw * 0.82), -3, d, 31, 4, L.pads ? 4.4 : 6, L.hand || L.dark, L.ink, L.pads);
        c.beginPath();
        c.ellipse(d * tw * 0.86, -19, tw * 0.42, 21, d * 0.5, 0, TAU);
        c.fillStyle = L.ink;
        c.fill();
        c.beginPath();
        c.ellipse(d * tw * 0.86, -19.4, tw * 0.42 - 2.4, 18.6, d * 0.5, 0, TAU);
        c.fillStyle = L.dark;
        c.fill();
        c.beginPath();
        c.ellipse(d * tw * 0.9 + 2, -23, tw * 0.27, 11, d * 0.5, 0, TAU);
        c.fillStyle = L.skin;
        c.fill();
      }
      if (L.moon) {
        // the third leg, folded away behind
        c.beginPath();
        c.ellipse(-tw * 0.8, -14, tw * 0.3, 14, -0.5, 0, TAU);
        c.fillStyle = L.ink;
        c.fill();
        c.beginPath();
        c.ellipse(-tw * 0.8, -14.4, tw * 0.3 - 2.2, 12, -0.5, 0, TAU);
        c.fillStyle = L.dark;
        c.fill();
      }

      c.beginPath();
      T();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.lineJoin = 'round';
      c.stroke();
      shade(c, T, L, { x: 0, y: -34, r: tw * 1.1 });
      if (L.flank)
        clipTo(c, T, () => {
          for (const d of [-1, 1]) {
            c.beginPath();
            c.ellipse(d * tw * 0.92, -28, tw * 0.42, 34, d * 0.16, 0, TAU);
            c.fillStyle = L.flank[0];
            c.fill();
            for (let i = 0; i < 4; i++)
              line(
                c,
                [
                  [d * tw * 0.58, -52 + i * 12],
                  [d * tw * 1.1, -46 + i * 12]
                ],
                3.2,
                L.flank[1]
              );
          }
        });
      if (L.blotch)
        clipTo(c, T, () => {
          for (const p of [
            [-38, -40, 8],
            [40, -34, 9],
            [-48, -22, 6],
            [50, -18, 6],
            [33, -54, 6]
          ]) {
            oval(c, p[0], p[1], p[2], p[2] * 0.7, 0.3);
            c.fillStyle = alpha(L.blotch, 0.8);
            c.fill();
          }
        });
      if (L.spots)
        clipTo(c, T, () => {
          for (const p of [
            [-27, -44, 5],
            [28, -40, 6],
            [-31, -22, 5.5],
            [32, -19, 4.6],
            [-17, -10, 4],
            [15, -13, 4.5],
            [-10, -30, 5],
            [9, -34, 4.4]
          ]) {
            oval(c, p[0], p[1], p[2], p[2] * 0.86, 0.4);
            c.fillStyle = L.spots;
            c.fill();
          }
        });
      if (L.warts) wartsOn(c, T, L, 7, L.warts, { x: 0, y: -34, w: tw, h: 34 });

      if (!L.spots)
        clipTo(c, T, () => {
          // belly
          c.beginPath();
          c.ellipse(0, -20, tw * 0.62, 31, 0, 0, TAU);
          c.fillStyle = L.seeThrough ? alpha(L.belly, 0.55) : L.belly;
          c.fill();
          c.beginPath();
          c.ellipse(-tw * 0.3, -8, tw * 0.62, 22, 0, 0, TAU);
          c.fillStyle = alpha(L.dark, 0.16);
          c.fill();
          if (L.seeThrough) {
            // glass frog: insides on show
            line(
              c,
              [
                [-11, -30],
                [-15, -20],
                [-6, -12],
                [7, -13],
                [12, -6],
                [2, -2]
              ],
              4,
              '#eab0a8'
            );
            oval(c, 7, -25, 6, 5, 0.5);
            c.fillStyle = '#e0455b';
            c.fill();
            oval(c, 9, -27, 2, 1.4, 0.5);
            c.fillStyle = '#ffc2c8';
            c.fill();
            for (const p of [
              [-10, -8],
              [11, -11],
              [-6, -21]
            ]) {
              oval(c, p[0], p[1], 3.4, 2.4, 0.4);
              c.fillStyle = '#39343d';
              c.fill();
              oval(c, p[0] + 2, p[1] - 3, 3.2, 1.6, -0.6);
              c.fillStyle = 'rgba(255,255,255,.8)';
              c.fill();
            }
          }
        });

      for (const d of [-1, 1]) {
        // arms and hands
        const sx = d * tw * 0.73,
          hx = d * tw * 0.54;
        foot(c, hx + d * 1, -3, d, 15, 4, L.pads ? 3.8 : 5, hand, L.ink, L.pads ? L.pads * 0.8 : 0);
        limb(
          c,
          [
            [sx, -43],
            [d * tw * 0.92, -24],
            [hx, -4]
          ],
          lw,
          L
        );
        foot(c, hx - d * 1, -2.5, -d * 0.55, 13, 3, L.pads ? 3.8 : 5, hand, L.ink, L.pads ? L.pads * 0.8 : 0);
      }

      for (const d of [-1, 1]) {
        // eye sockets sit behind the head
        oval(c, d * L.eye.x, L.eye.y + 1, L.eye.r + 5.4, L.eye.r + 4.6);
        c.fillStyle = L.ink;
        c.fill();
        oval(c, d * L.eye.x, L.eye.y + 1, L.eye.r + 2.8, L.eye.r + 2);
        c.fillStyle = L.skin;
        c.fill();
      }
      c.beginPath();
      H();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, H, L, { x: 0, y: -62, r: hw });
      for (const d of [-1, 1]) {
        oval(c, d * L.eye.x, L.eye.y + 2, L.eye.r + 2.6, L.eye.r + 1.6);
        c.fillStyle = d > 0 ? mix(L.skin, L.light, 0.45) : L.skin;
        c.fill();
      }

      clipTo(c, H, () => {
        // paler chin
        const m = L.mouth;
        c.beginPath();
        c.moveTo(-m.x - 6, m.y - 1);
        c.quadraticCurveTo(0, m.y + m.dip * 2 + 1, m.x + 6, m.y - 1);
        c.lineTo(m.x + 20, -10);
        c.lineTo(-m.x - 20, -10);
        c.closePath();
        c.fillStyle = L.spots ? alpha(L.belly, 0.9) : L.throat || L.belly;
        c.fill();
        c.beginPath();
        c.ellipse(-hw * 0.5, -32, hw * 0.9, 14, 0, 0, TAU);
        c.fillStyle = alpha(L.dark, 0.2);
        c.fill();
      });
      if (L.mask)
        clipTo(c, H, () => {
          for (const d of [-1, 1]) {
            c.beginPath();
            smooth(c, [
              [d * 7, -72],
              [d * 24, -82],
              [d * 44, -76],
              [d * 56, -58],
              [d * 44, -57],
              [d * 26, -64]
            ]);
            c.fillStyle = L.mask;
            c.fill();
          }
        });
      if (L.stripes)
        clipTo(c, H, () => {
          for (const d of [-1, 1])
            line(
              c,
              [
                [d * 9, -90],
                [d * 7, -76],
                [d * 10, -62]
              ],
              4.4,
              alpha(L.stripes, 0.9)
            );
        });
      if (L.cross)
        clipTo(c, H, () => {
          line(
            c,
            [
              [-15, -86],
              [0, -74],
              [15, -64]
            ],
            3.6,
            alpha(L.cross, 0.8)
          );
          line(
            c,
            [
              [15, -86],
              [0, -74],
              [-15, -64]
            ],
            3.6,
            alpha(L.cross, 0.8)
          );
        });
      if (L.spots)
        clipTo(c, H, () => {
          for (const p of [
            [-9, -84, 4.6],
            [10, -78, 5.2],
            [-2, -69, 3.8],
            [31, -66, 4],
            [-32, -64, 4.4]
          ]) {
            oval(c, p[0], p[1], p[2], p[2] * 0.8);
            c.fillStyle = L.spots;
            c.fill();
          }
        });
      if (L.freckles)
        clipTo(c, H, () => {
          const r = seeded(5);
          for (let i = 0; i < 16; i++) {
            oval(c, (r() * 2 - 1) * 40, -64 - r() * 24, 1.7, 1.5);
            c.fillStyle = L.freckles;
            c.fill();
          }
        });
      if (L.warts)
        wartsOn(
          c,
          () => {
            c.rect(-70, -92, 140, 31);
          },
          L,
          23,
          Math.round(L.warts * 0.45),
          { x: 0, y: -74, w: hw * 0.8, h: 9 }
        );
      if (L.marble)
        for (const P of [T, H])
          clipTo(c, P, () => {
            const r = seeded(P === T ? 9 : 15);
            for (let i = 0; i < 13; i++) {
              const px = (r() * 2 - 1) * 52,
                py = P === T ? -8 - r() * 50 : -66 - r() * 18;
              if (P === T && Math.abs(px) < 27) continue;
              c.beginPath();
              smooth(c, [
                [px - 6, py],
                [px - 2, py - 4],
                [px + 6, py - 2],
                [px + 4, py + 4],
                [px - 3, py + 3]
              ]);
              c.fillStyle = alpha(L.marble, 0.62);
              c.fill();
            }
          });
      if (L.bigGlands)
        for (const d of [-1, 1]) {
          c.beginPath();
          smooth(c, [
            [d * 40, -76],
            [d * 58, -66],
            [d * 60, -48],
            [d * 48, -54]
          ]);
          c.fillStyle = L.wart;
          c.fill();
          c.lineWidth = 2;
          c.strokeStyle = L.ink;
          c.stroke();
          for (const q of [
            [50, -66],
            [54, -58],
            [49, -60]
          ]) {
            oval(c, d * q[0], q[1], 1.5, 1.2);
            c.fillStyle = alpha(L.light, 0.8);
            c.fill();
          }
        }
      if (L.scowl)
        for (const d of [-1, 1])
          line(
            c,
            [
              [d * 15, -74],
              [d * 24, -98],
              [d * 41, -93]
            ],
            4.6,
            L.wart
          );
      if (L.glands)
        for (const d of [-1, 1]) {
          oval(c, d * 46, -69, 8, 5, d * 0.9);
          c.fillStyle = L.wart;
          c.fill();
          oval(c, d * 46.8, -70.6, 5, 2.4, d * 0.9);
          c.fillStyle = alpha(L.light, 0.7);
          c.fill();
        }
      if (L.ear)
        for (const d of [-1, 1]) {
          oval(c, d * 52, -66, 9.4, 13.4, d * 0.34);
          c.fillStyle = L.ink;
          c.fill();
          oval(c, d * 52, -66, 7.4, 11.4, d * 0.34);
          c.fillStyle = L.ear;
          c.fill();
          oval(c, d * 52.6, -66.6, 3, 4.6, d * 0.34);
          c.fillStyle = alpha(L.light, 0.75);
          c.fill();
        }
      if (L.cheeks)
        for (const d of [-1, 1]) {
          oval(c, d * 36, -61, 6.4, 3.8, d * -0.2);
          c.fillStyle = alpha(L.cheeks, 0.5);
          c.fill();
        }
      for (const d of [-1, 1]) {
        oval(c, d * 5.4, L.mouth.y - 11, 1.7, 1.3, d * 0.5);
        c.fillStyle = L.ink;
        c.fill();
      } // nostrils

      clipTo(c, H, () => {
        // light catching the brow
        c.beginPath();
        c.ellipse(hw * 0.42, -79, hw * 0.3, 4.2, 0.42, 0, TAU);
        c.fillStyle = alpha('#ffffff', L.moon ? 0.6 : 0.2);
        c.fill();
      });
    },

    // Surinam toad: a squashed leaf with a triangle for a head. Seen from above, floating. Her young leave through her back.
    surinam(c, L) {
      for (const d of [-1, 1]) {
        line(
          c,
          [
            [d * 28, 2],
            [d * 58, 8],
            [d * 50, 22]
          ],
          14,
          L.ink
        );
        line(
          c,
          [
            [d * 28, 2],
            [d * 58, 8],
            [d * 50, 22]
          ],
          10,
          L.dark
        );
        foot(c, d * 50, 20, d, 24, 4, 5, L.dark, L.ink, 0, alpha(L.light, 0.8));
        line(
          c,
          [
            [d * 24, -22],
            [d * 46, -34],
            [d * 40, -50]
          ],
          9,
          L.ink
        );
        line(
          c,
          [
            [d * 24, -22],
            [d * 46, -34],
            [d * 40, -50]
          ],
          5.6,
          L.skin
        );
        for (const a of [-2.3, -1.8, -1.3, -0.8]) {
          const x = d * 40 + Math.cos(a) * 13 * d * -1 * -1,
            y = -50 + Math.sin(a) * 12;
          line(
            c,
            [
              [d * 40, -50],
              [x, y]
            ],
            3,
            L.ink
          );
          for (const s of [-0.5, 0, 0.5])
            line(
              c,
              [
                [x, y],
                [x + Math.cos(a + s) * 4, y + Math.sin(a + s) * 4]
              ],
              1.8,
              L.ink
            );
        }
      }
      const body = mirrored([
        [0, -30],
        [20, -31],
        [36, -16],
        [41, 4],
        [34, 20],
        [16, 27],
        [0, 28]
      ]);
      const B = () => smooth(c, body);
      c.beginPath();
      B();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, B, L, { x: 0, y: 0, r: 44 });
      const head = mirrored([
        [0, -56],
        [5, -54],
        [15, -42],
        [24, -31],
        [14, -24],
        [0, -23]
      ]);
      c.beginPath();
      smooth(c, head);
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, () => smooth(c, head), L, { x: 0, y: -38, r: 24 });
      const r = seeded(11);
      clipTo(c, B, () => {
        for (let i = 0; i < 26; i++) {
          const a = r() * TAU,
            k = Math.sqrt(r()) * 0.92,
            x = Math.cos(a) * 34 * k,
            y = Math.sin(a) * 24 * k;
          oval(c, x, y, 3.6, 3.1);
          c.fillStyle = alpha(L.dark, 0.85);
          c.fill();
          oval(c, x + 0.8, y + 0.8, 2.2, 1.8);
          c.fillStyle = alpha(L.light, 0.5);
          c.fill();
        }
      });
      for (const p of [
        [-14, -6],
        [11, -12],
        [4, 9],
        [-20, 10],
        [21, 5]
      ]) {
        // little faces looking out
        oval(c, p[0], p[1], 5.8, 5.2);
        c.fillStyle = L.ink;
        c.fill();
        oval(c, p[0], p[1] + 0.3, 4.5, 3.9);
        c.fillStyle = '#c79a6c';
        c.fill();
        for (const d of [-1, 1]) {
          oval(c, p[0] + d * 2.1, p[1] - 1.6, 1.25, 1.25);
          c.fillStyle = '#1b1210';
          c.fill();
        }
      }
    },

    // Wallace's flying frog, mid-glide, every toe spread.
    flying(c, L) {
      const web = (x, y, a, s) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(s, s);
        const tips = [-1.0, -0.52, 0, 0.52, 1.0].map(k => [Math.sin(k) * 34, -Math.cos(k) * 34]);
        c.beginPath();
        c.moveTo(0, 4);
        tips.forEach((t, i) => {
          if (i) {
            const p = tips[i - 1];
            c.quadraticCurveTo((p[0] + t[0]) * 0.42, (p[1] + t[1]) * 0.42, t[0], t[1]);
          } else c.lineTo(t[0], t[1]);
        });
        c.closePath();
        c.fillStyle = '#1d2a1c';
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = L.ink;
        c.lineJoin = 'round';
        c.stroke();
        c.save();
        c.clip();
        for (const k of [-0.76, -0.26, 0.26, 0.76]) {
          oval(c, Math.sin(k) * 27, -Math.cos(k) * 27, 3, 9, k);
          c.fillStyle = '#f9c92f';
          c.fill();
        }
        c.restore();
        for (const t of tips) {
          line(c, [[0, 2], t], 5.6, L.ink);
          line(c, [[0, 2], t], 2.8, L.light);
          oval(c, t[0], t[1], 5, 5);
          c.fillStyle = L.ink;
          c.fill();
          oval(c, t[0], t[1], 3.4, 3.4);
          c.fillStyle = L.light;
          c.fill();
        }
        c.restore();
      };
      for (const d of [-1, 1]) {
        limb(
          c,
          [
            [d * 18, -14],
            [d * 44, -8],
            [d * 60, 8]
          ],
          10,
          L
        );
        web(d * 62, 10, d * 2.1, 0.92);
        limb(
          c,
          [
            [d * 20, -46],
            [d * 44, -60],
            [d * 64, -72]
          ],
          9,
          L
        );
        web(d * 65, -73, d * 0.95, 0.84);
      }
      const torso = mirrored([
        [0, -58],
        [22, -56],
        [32, -36],
        [28, -10],
        [15, 4],
        [0, 7]
      ]);
      const T = () => smooth(c, torso);
      c.beginPath();
      T();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, T, L, { x: 0, y: -28, r: 38 });
      clipTo(c, T, () => {
        oval(c, 0, -20, 19, 30);
        c.fillStyle = L.belly;
        c.fill();
      });
      const head = mirrored([
        [0, -80],
        [20, -80],
        [37, -70],
        [44, -56],
        [36, -41],
        [19, -32],
        [0, -30]
      ]);
      for (const d of [-1, 1]) {
        oval(c, d * L.eye.x, L.eye.y + 1, L.eye.r + 5, L.eye.r + 4.4);
        c.fillStyle = L.ink;
        c.fill();
      }
      c.beginPath();
      smooth(c, head);
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, () => smooth(c, head), L, { x: 0, y: -56, r: 44 });
      for (const d of [-1, 1]) {
        oval(c, d * L.eye.x, L.eye.y + 2, L.eye.r + 2.6, L.eye.r + 1.8);
        c.fillStyle = L.skin;
        c.fill();
      }
      clipTo(
        c,
        () => smooth(c, head),
        () => {
          c.beginPath();
          c.moveTo(-36, -49);
          c.quadraticCurveTo(0, -28, 36, -49);
          c.lineTo(40, -20);
          c.lineTo(-40, -20);
          c.closePath();
          c.fillStyle = L.throat;
          c.fill();
        }
      );
      for (const d of [-1, 1]) {
        oval(c, d * 5, -59, 1.6, 1.2);
        c.fillStyle = L.ink;
        c.fill();
      }
    },

    // African clawed frog. No tongue, no eyelids, stitched-looking sides, and a helmet: her kind has been to space.
    clawed(c, L) {
      for (const d of [-1, 1]) {
        foot(c, d * 44, -4, d, 32, 5, 4, L.dark, L.ink, 0, alpha(L.light, 0.85));
        c.beginPath();
        c.ellipse(d * 43, -18, 23, 18, d * 0.4, 0, TAU);
        c.fillStyle = L.ink;
        c.fill();
        c.beginPath();
        c.ellipse(d * 43, -18.4, 20.6, 15.6, d * 0.4, 0, TAU);
        c.fillStyle = L.skin;
        c.fill();
        for (const k of [0, 1, 2])
          line(
            c,
            [
              [d * (60 + k * 6), -6 + k * 4],
              [d * (67 + k * 6), -5 + k * 5]
            ],
            3,
            '#15160f'
          );
      }
      const torso = mirrored([
          [0, -66],
          [22, -62],
          [38, -42],
          [44, -21],
          [38, -5],
          [22, 1],
          [0, 2]
        ]),
        T = () => smooth(c, torso);
      c.beginPath();
      T();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, T, L, { x: 0, y: -30, r: 48 });
      clipTo(c, T, () => {
        oval(c, 0, -15, 27, 30);
        c.fillStyle = L.belly;
        c.fill();
      });
      for (const d of [-1, 1])
        for (let i = 0; i < 7; i++)
          line(
            c,
            [
              [d * (30 + Math.sin(i * 0.5) * 5), -50 + i * 7],
              [d * (35 + Math.sin(i * 0.5) * 5), -52 + i * 7]
            ],
            2,
            alpha('#ffffff', 0.85)
          );
      const head = mirrored([
        [0, -80],
        [15, -79],
        [27, -68],
        [32, -54],
        [24, -42],
        [0, -38]
      ]);
      c.beginPath();
      smooth(c, head);
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, () => smooth(c, head), L, { x: 0, y: -58, r: 34 });
      for (const d of [-1, 1]) {
        limb(
          c,
          [
            [d * 27, -36],
            [d * 40, -30],
            [d * 30, -17]
          ],
          7,
          L
        );
        for (const k of [-0.7, -0.1, 0.5])
          line(
            c,
            [
              [d * 30, -17],
              [d * (30 - 10 * Math.cos(k)), -17 + 10 * Math.sin(k) + 2]
            ],
            2.6,
            L.ink
          );
      }
      for (const d of [-1, 1]) {
        oval(c, d * 3.6, -68, 1.3, 1.1);
        c.fillStyle = L.ink;
        c.fill();
      }
    }
  };

  Object.assign(PAINT, {
    // Not a frog. A salamander who turned up by mistake and has not been told.
    axolotl(c, L) {
      c.beginPath();
      smooth(c, [
        [20, -14],
        [46, -8],
        [74, -20],
        [86, -44],
        [80, -58],
        [68, -40],
        [52, -26],
        [26, -30]
      ]);
      c.fillStyle = L.dark;
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = L.ink;
      c.stroke();
      line(
        c,
        [
          [40, -16],
          [66, -22],
          [80, -48]
        ],
        3,
        alpha(L.light, 0.7)
      );
      const gill = '#e0567a';
      for (const d of [-1, 1])
        for (const [a, l] of [
          [-1.02, 40],
          [-0.5, 44],
          [0.02, 38]
        ]) {
          const bx = d * 36,
            by = -60 + a * 6,
            ex = bx + d * Math.cos(a) * l,
            ey = by + Math.sin(a) * l,
            mx = (bx + ex) / 2,
            my = (by + ey) / 2 - 6;
          line(
            c,
            [
              [bx, by],
              [mx, my],
              [ex, ey]
            ],
            9,
            L.ink
          );
          line(
            c,
            [
              [bx, by],
              [mx, my],
              [ex, ey]
            ],
            5.4,
            L.skin
          );
          for (let i = 1; i < 7; i++) {
            const k = i / 6.4,
              x = bx + (ex - bx) * k,
              y = by + (ey - by) * k - Math.sin(k * 3.1) * 5;
            for (const s of [-1, 1])
              line(
                c,
                [
                  [x, y],
                  [x + d * 3 + s * Math.sin(a) * 7, y + s * Math.cos(a) * 9]
                ],
                3,
                gill
              );
          }
        }
      for (const d of [-1, 1]) {
        limb(
          c,
          [
            [d * 22, -12],
            [d * 38, -8],
            [d * 40, -1]
          ],
          9,
          L
        );
        for (const k of [-6, 0, 6])
          line(
            c,
            [
              [d * 40, -3],
              [d * 40 + k, 3]
            ],
            4.4,
            L.ink
          );
        for (const k of [-6, 0, 6])
          line(
            c,
            [
              [d * 40, -3],
              [d * 40 + k, 2.4]
            ],
            2.2,
            L.skin
          );
      }
      const torso = mirrored([
          [0, -44],
          [20, -42],
          [29, -26],
          [29, -10],
          [19, 0],
          [0, 2]
        ]),
        T = () => smooth(c, torso);
      c.beginPath();
      T();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, T, L, { x: 0, y: -22, r: 36 });
      clipTo(c, T, () => {
        oval(c, 0, -10, 17, 22);
        c.fillStyle = L.belly;
        c.fill();
      });
      for (const d of [-1, 1]) {
        limb(
          c,
          [
            [d * 20, -30],
            [d * 31, -20],
            [d * 21, -11]
          ],
          8,
          L
        );
        for (const k of [-0.9, -0.3, 0.3])
          line(
            c,
            [
              [d * 21, -11],
              [d * 21 - d * Math.cos(k) * 7, -11 + Math.sin(k) * 7 + 3]
            ],
            2.8,
            L.ink
          );
      }
      const head = mirrored([
          [0, -84],
          [24, -82],
          [42, -71],
          [46, -56],
          [35, -42],
          [18, -36],
          [0, -35]
        ]),
        H = () => smooth(c, head);
      c.beginPath();
      H();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, H, L, { x: 0, y: -60, r: 46 });
      for (const d of [-1, 1]) {
        oval(c, d * 33, -51, 6, 3.6);
        c.fillStyle = alpha('#ee7f98', 0.5);
        c.fill();
        oval(c, d * 4, -58, 1.3, 1);
        c.fillStyle = L.ink;
        c.fill();
      }
      c.beginPath();
      c.ellipse(18, -76, 13, 3.6, 0.3, 0, TAU);
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.fill();
    },
    // The purple frog: a bag of dusk with a tiny pointed face. Lives underground and is embarrassed to be seen.
    purple(c, L) {
      for (const d of [-1, 1]) {
        limb(
          c,
          [
            [d * 44, -16],
            [d * 60, -10],
            [d * 58, 0]
          ],
          12,
          L
        );
        for (const k of [-6, 0, 6])
          line(
            c,
            [
              [d * 58, -2],
              [d * 58 + k, 4]
            ],
            4,
            L.ink
          );
        oval(c, d * 66, -3, 4.6, 3, d * 0.5);
        c.fillStyle = '#efe9ef';
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = L.ink;
        c.stroke();
      }
      const torso = mirrored([
          [0, -78],
          [24, -74],
          [48, -58],
          [58, -32],
          [50, -8],
          [30, 1],
          [0, 3]
        ]),
        T = () => smooth(c, torso);
      c.beginPath();
      T();
      c.lineWidth = 5;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, T, L, { x: 0, y: -36, r: 60 });
      clipTo(c, T, () => {
        oval(c, 0, -14, 36, 26);
        c.fillStyle = alpha(L.belly, 0.8);
        c.fill();
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.ellipse(0, -30 + i * 9, 34 - i * 3, 7, 0, 0.3, Math.PI - 0.3);
          c.lineWidth = 1.6;
          c.strokeStyle = alpha(L.dark, 0.55);
          c.stroke();
        }
      });
      const head = mirrored([
          [0, -90],
          [9, -88],
          [19, -76],
          [22, -60],
          [15, -48],
          [0, -45]
        ]),
        H = () => smooth(c, head);
      c.beginPath();
      H();
      c.lineWidth = 4;
      c.strokeStyle = L.ink;
      c.stroke();
      shade(c, H, L, { x: 0, y: -66, r: 26 });
      for (const d of [-1, 1]) {
        oval(c, d * 13, -70, 6.6, 6.6);
        c.fillStyle = '#a9c4dc';
        c.fill();
      }
      c.beginPath();
      smooth(
        c,
        mirrored([
          [0, -66],
          [6, -63],
          [7, -58],
          [4, -54],
          [0, -53]
        ])
      );
      c.fillStyle = '#f0e8ee';
      c.fill();
      c.lineWidth = 1.8;
      c.strokeStyle = L.ink;
      c.stroke();
    }
  });

  /* ---------- hats: drawn with (0,0) at the middle of the crown, for a head about 60 wide ---------- */
  const HATS = {
    leaf(c) {
      c.beginPath();
      smooth(c, [
        [-34, 0],
        [-22, -13],
        [2, -18],
        [26, -11],
        [40, 3],
        [20, 5],
        [-6, 7]
      ]);
      c.fillStyle = '#4f9a3c';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#1f4a1d';
      c.stroke();
      line(
        c,
        [
          [-30, 0],
          [0, -6],
          [36, 2]
        ],
        2,
        '#a8d977'
      );
      line(
        c,
        [
          [-34, 0],
          [-42, -8]
        ],
        3.4,
        '#1f4a1d'
      );
    },
    top(c) {
      c.fillStyle = '#23202b';
      c.beginPath();
      c.moveTo(-20, -2);
      c.lineTo(-23, -40);
      c.quadraticCurveTo(0, -47, 23, -40);
      c.lineTo(20, -2);
      c.closePath();
      c.fill();
      oval(c, 0, -41, 23, 5);
      c.fillStyle = '#3a3546';
      c.fill();
      c.fillStyle = '#c5324f';
      c.beginPath();
      c.moveTo(-20.6, -9);
      c.quadraticCurveTo(0, -3, 20.6, -9);
      c.lineTo(21.4, -18);
      c.quadraticCurveTo(0, -12, -21.4, -18);
      c.closePath();
      c.fill();
      oval(c, 0, 0, 36, 7);
      c.fillStyle = '#23202b';
      c.fill();
      oval(c, 3, -2, 28, 3.4);
      c.fillStyle = '#3a3546';
      c.fill();
      line(
        c,
        [
          [15, -35],
          [17, -21]
        ],
        3,
        'rgba(255,255,255,.35)'
      );
    },
    crown(c) {
      c.beginPath();
      c.moveTo(-25, 1);
      c.lineTo(-30, -24);
      c.lineTo(-15, -12);
      c.lineTo(0, -31);
      c.lineTo(15, -12);
      c.lineTo(30, -24);
      c.lineTo(25, 1);
      c.quadraticCurveTo(0, 8, -25, 1);
      c.closePath();
      const g = c.createLinearGradient(-28, 0, 28, 0);
      g.addColorStop(0, '#d8941d');
      g.addColorStop(0.6, '#ffd84a');
      g.addColorStop(1, '#f3b32d');
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.strokeStyle = '#70430a';
      c.stroke();
      for (const p of [
        [-30, -25, '#e3395a'],
        [0, -32, '#3fb6d8'],
        [30, -25, '#e3395a']
      ]) {
        oval(c, p[0], p[1], 4.4, 4.4);
        c.fillStyle = p[2];
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#70430a';
        c.stroke();
      }
      line(
        c,
        [
          [-20, -4],
          [0, 0],
          [20, -4]
        ],
        2.4,
        '#b8751a'
      );
    }
  };

  // How far up the next hat goes when hats are stacked.
  const HAT_TALL = { leaf: 13, top: 40, crown: 20 };
  // From the head upwards: a goldfish bowl always goes on first, and a propeller always on top, or it could not turn.
  const stackOf = hats => {
    const mid = hats.filter(h => h !== 'bowl' && h !== 'propeller');
    return [...(hats.includes('bowl') ? ['bowl'] : []), ...mid, ...(hats.includes('propeller') ? ['propeller'] : [])];
  };

  /* ---------- live parts ---------- */

  // An eye is twenty strokes of the pen, and there can be a hundred of them on the screen. So its parts are painted once each, the ball, the pupil and
  // the lid, and stamped on top of one another after that. (All of it as one picture for every way it can look is thousands of pictures.)
  // px is how many real pixels there are in one drawing unit; big eyes are painted live.
  const eyes = TE.lost.keep(new Map());
  function eyePart(key, half, k, paint) {
    let s = eyes.get(key);
    if (!s) {
      if (eyes.size > 2500) eyes.clear();
      s = document.createElement('canvas');
      s.width = s.height = Math.ceil(half * 2 * k);
      const c = s.getContext('2d');
      c.scale(k, k);
      c.translate(half, half);
      paint(c);
      eyes.set(key, s);
    }
    return s;
  }
  // look.each: [left, right], for an eye with ideas of its own: { x, y, lid, wide (lid up), sink (into the head, as toads can) }
  function eye(c, L, d, look, lid, px) {
    const own = look.each && look.each[d > 0 ? 1 : 0],
      sink = (own && own.sink) || 0;
    if (own) {
      if (own.x !== undefined) look = own;
      lid = Math.max(lid * (1 - (own.wide || 0)), own.lid || 0);
    }
    if (!px || px > 2.6 || sink) return paintEye(c, L, d, look, lid, sink);
    const e = L.eye,
      r = e.r,
      q = Math.max(3, Math.ceil(r * px)),
      k = q / r, // pixels in a drawing unit
      n = Math.round(Math.min(1, lid) * 12),
      x = d * e.x,
      R = r + 3,
      put = (s, x, y, half) => c.drawImage(s, x - half, y - half, s.width / k, s.height / k);
    if (!L.eyeKey) {
      L.eyeKey = [r, L.skin, L.light, L.ink].join();
      L.ballKey = ['ball', e.iris, e.pupil === 'none', r, L.ink].join();
    }
    if (n < 12) {
      put(eyePart(L.ballKey + q, R, k, c => ball(c, L, 0, 0)), x, e.y, R);
      const P = r * 0.7;
      put(eyePart('pupil' + [e.pupil, !!L.moon, r, q].join(), P, k, c => pupil(c, L, 0, 0)), x + look.x * r * 0.34, e.y + look.y * r * 0.3, P);
      if (n) put(eyePart(L.eyeKey + d + '|' + q + '|' + n, R, k, c => eyelid(c, L, d, 0, 0, n / 12)), x, e.y, R);
    } else put(eyePart(L.eyeKey + d + '|' + q + '|shut', R, k, c => (ball(c, L, 0, 0), eyelid(c, L, d, 0, 0, 1))), x, e.y, R);
  }
  function paintEye(c, L, d, look, lid, sink = 0) {
    const e = L.eye,
      x = d * e.x,
      y = e.y + sink;
    ball(c, L, x, y);
    pupil(c, L, x + look.x * e.r * 0.34, y + look.y * e.r * 0.3);
    if (lid > 0.01) eyelid(c, L, d, x, y, lid);
  }
  function ball(c, L, x, y) {
    const e = L.eye,
      r = e.r,
      R = r - 1.7;
    oval(c, x, y, r, r);
    c.fillStyle = L.ink;
    c.fill();
    oval(c, x, y, R, R);
    c.fillStyle = e.iris;
    c.fill();
    if (e.pupil === 'none') return;
    const t = Math.asin(Math.min(1, (0.19 * r) / R));
    c.beginPath();
    c.arc(x, y, R, t * 0.2, Math.PI - t * 0.2);
    c.quadraticCurveTo(x, y - r * 0.5, x + R * Math.cos(t * 0.2), y + R * Math.sin(t * 0.2));
    c.fillStyle = 'rgba(255,255,255,.25)';
    c.fill();
  }
  // And the light in it.
  function pupil(c, L, x, y) {
    const e = L.eye,
      r = e.r;
    if (e.pupil === 'h') oval(c, x, y, r * 0.56, r * 0.36);
    else if (e.pupil === 'v') oval(c, x, y, r * 0.22, r * 0.62);
    else if (e.pupil === 'round') oval(c, x, y, r * 0.42, r * 0.46);
    if (e.pupil !== 'none') {
      c.fillStyle = L.moon ? '#5b5130' : '#17120e';
      c.fill();
    }
    oval(c, x + r * 0.26, y - r * 0.3, r * 0.2, r * 0.18);
    c.fillStyle = '#fff';
    c.fill();
  }
  // No clipping here: the lid is cut along the eye's own circle.
  function eyelid(c, L, d, x, y, lid) {
    const r = L.eye.r,
      R = r - 1.7,
      h = (r * 2 + 1) * Math.min(1, lid),
      yl = Math.max(-R, Math.min(R, h - r - 1)),
      a = Math.asin(yl / R),
      w = Math.cos(a) * R,
      dip = 3.4 * (1 - lid) * Math.min(1, w / r);
    c.beginPath();
    c.arc(x, y, R, Math.PI - a, Math.PI * 2 + a);
    c.quadraticCurveTo(x, y + yl + dip, x - w, y + yl);
    c.closePath();
    c.fillStyle = d > 0 ? mix(L.skin, L.light, 0.32) : L.skin;
    c.fill();
    c.beginPath();
    c.moveTo(x - w, y + yl);
    c.quadraticCurveTo(x, y + yl + dip, x + w, y + yl);
    c.lineWidth = 2;
    c.strokeStyle = L.ink;
    c.stroke();
  }
  function mouth(c, L, open, tongue = '#ff6d8a') {
    const m = L.mouth;
    if (!m) return;
    if (open > 0.05) {
      const w = m.x * (0.62 + 0.1 * open),
        h = 5 + open * 19,
        cy = m.y + m.dip * 0.4;
      c.beginPath();
      c.ellipse(0, cy + h * 0.24, w, h, 0, 0, TAU);
      c.fillStyle = L.ink;
      c.fill();
      c.beginPath();
      c.ellipse(0, cy + h * 0.26, w - 3, Math.max(1, h - 3), 0, 0, TAU);
      c.fillStyle = '#7d1f35';
      c.fill();
      c.save();
      c.clip();
      oval(c, 0, cy + h * 0.95, w * 0.72, h * 0.7);
      c.fillStyle = tongue;
      c.fill();
      c.restore();
      return;
    }
    c.beginPath();
    c.moveTo(-m.x, m.y - m.curl);
    c.quadraticCurveTo(-m.x * 0.86, m.y + 1, -m.x * 0.7, m.y + m.dip * 0.34);
    c.quadraticCurveTo(0, m.y + m.dip * 1.32, m.x * 0.7, m.y + m.dip * 0.34);
    c.quadraticCurveTo(m.x * 0.86, m.y + 1, m.x, m.y - m.curl);
    c.lineWidth = 3.4;
    c.strokeStyle = L.ink;
    c.lineCap = 'round';
    c.stroke();
  }

  // Holding something in. k: how much of it there is.
  function cheeks(c, L, k, open, t) {
    const m = L.mouth,
      r = 4 + 14 * k,
      y = m.y + 3 + r * 0.12,
      w = 9 + 3 * k;
    for (const d of [-1, 1]) {
      const x = d * (m.x * 0.8 + r * 0.42);
      oval(c, x, y, r + 1.6, r * 0.94 + 1.6);
      c.fillStyle = L.ink;
      c.fill();
      oval(c, x - d * 2.2, y - 0.8, r + 0.4, r * 0.94);
      c.fillStyle = mix(L.skin, L.light, 0.16);
      c.fill();
      oval(c, x - d * 1.4 + 2, y - r * 0.42, r * 0.42, r * 0.26, -0.3);
      c.fillStyle = alpha(L.light, 0.75);
      c.fill();
    }
    if (open) return;
    c.beginPath();
    c.moveTo(-w, m.y + 5);
    c.quadraticCurveTo(-w * 0.5, m.y + 5 + Math.sin(t * 31) * 3.4, 0, m.y + 5);
    c.quadraticCurveTo(w * 0.5, m.y + 5 - Math.sin(t * 31) * 3.4, w, m.y + 5);
    c.lineWidth = 3.4;
    c.strokeStyle = L.ink;
    c.lineCap = 'round';
    c.stroke();
  }

  function throat(c, L, puff) {
    if (puff < 0.03 || !L.mouth || L.sac === false) return;
    const k = puff * (L.throatMax || 1),
      rx = 17 + 17 * k,
      ry = 9 + 18 * k,
      y = L.mouth.y + L.mouth.dip + 6 + 8 * k;
    oval(c, 0, y, rx, ry);
    c.fillStyle = L.ink;
    c.fill();
    oval(c, 0, y, rx - 2.4, ry - 2.4);
    c.fillStyle = L.throat || L.belly;
    c.fill();
    oval(c, rx * 0.3, y - ry * 0.3, rx * 0.34, ry * 0.3, -0.4);
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.fill();
    c.beginPath();
    c.ellipse(0, y, rx - 5, ry - 5, 0, Math.PI * 0.6, Math.PI * 0.95);
    c.lineWidth = 3;
    c.strokeStyle = alpha(L.dark, 0.3);
    c.stroke();
  }

  /* ---------- painting once, stamping often ---------- */
  // A toad that has had a lot of flies in a row is wider in the middle. Five sizes, from peckish to regrettable.
  const FULL = 5,
    fat = (L, n) =>
      n ? { ...L, torso: (L.torso || TORSO).map(([x, y]) => [x * (1 + (n / FULL) * 0.34 * Math.max(0, 1 - Math.abs(y + 22) / 56)), y]) } : L;
  const cache = TE.lost.keep(new Map()),
    towers = TE.lost.keep(new Map()),
    MOVES = new Set(['raincloud', 'toucan', 'toad', 'snail', 'bowl']);
  const BOX = { x: -110, y: -125, w: 220, h: 170 };
  // shut: with its mouth closed, which is how most of them are most of the time.
  function bodySprite(id, px, full = 0, shut = false) {
    const step = Math.max(24, Math.ceil(px / 24) * 24),
      key = id + (full ? 'f' + full : '') + (shut ? 'm' : '') + '@' + step;
    let s = cache.get(key);
    if (!s) {
      const k = step / 100,
        cv = root.document ? document.createElement('canvas') : new OffscreenCanvas(1, 1);
      cv.width = Math.ceil(BOX.w * k);
      cv.height = Math.ceil(BOX.h * k);
      const c = cv.getContext('2d');
      c.scale(k, k);
      c.translate(-BOX.x, -BOX.y);
      const L = LOOKS[id];
      PAINT[L.custom || 'front'](c, L.custom ? L : fat(L, full));
      if (shut) mouth(c, L, 0);
      s = cv;
      cache.set(key, s);
    }
    return s;
  }

  // How much of its picture somebody takes up, as shares of it: [left, top, right, bottom]. The rest is empty, and there is a lot of it.
  // At night there is some light round the eyes as well (light.js).
  // SPREAD: how far each kind goes from the middle to either side, and where the top of its head is, measured with a full stomach and with an empty
  // one. Whoever is not in it, or wears something else, is given more room than anybody needs.
  const SPREAD = {
      ...{ you: [0.375, 0.105], common: [0.375, 0.125], peeper: [0.345, 0.085], redeye: [0.33, 0.09], bullfrog: [0.42, 0.155], dart: [0.33, 0.16] },
      ...{ wood: [0.345, 0.15], spadefoot: [0.385, 0.11], cane: [0.405, 0.12], golden: [0.345, 0.135], glass: [0.35, 0.115], goliath: [0.45, 0.145] }
    },
    boxes = new Map();
  for (const id in SPREAD) if (LOOKS[id]) LOOKS[id].spread = SPREAD[id];
  function boxOf(id) {
    let q = boxes.get(id);
    if (q) return q;
    const L = LOOKS[id];
    if (L.custom || !L.eye) q = [0, 0, 1, 1];
    else {
      const [w, top] = L.spread || [0.45, 0.085],
        r = L.eye.r * 2.1,
        side = Math.max(w, (Math.abs(L.eye.x) + r) / BOX.w);
      q = [0.5 - side, Math.max(0, Math.min(top, (L.eye.y - r - BOX.y) / BOX.h)), 0.5 + side, 0.8];
    }
    boxes.set(id, q);
    return q;
  }

  // One wart for every achievement, always in the same places, so your toad ends up looking like nobody else's.
  function wartSprite(id, n, px) {
    const L = LOOKS[id];
    if (L.custom || n < 1) return null;
    const step = Math.max(24, Math.ceil(px / 24) * 24),
      key = id + 'w' + n + '@' + step;
    let s = cache.get(key);
    if (s) return s;
    const k = step / 100,
      cv = document.createElement('canvas');
    cv.width = Math.ceil(BOX.w * k);
    cv.height = Math.ceil(BOX.h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    c.translate(-BOX.x, -BOX.y);
    const r = seeded(77),
      tw = Math.max(...(L.torso || TORSO).map(p => p[0])),
      hw = Math.max(...(L.head || HEAD).map(p => p[0])),
      col = mix(L.skin, L.dark, 0.62),
      spots = [];
    for (let guard = 0; spots.length < n && guard < 4000; guard++) {
      const head = r() < 0.42,
        x = (r() * 2 - 1) * (head ? hw * 0.8 : tw * 0.93),
        y = head ? -88 + r() * 24 : -56 + r() * 46,
        z = 1.9 + r() * 2.3;
      if (
        (head &&
          (Math.hypot(Math.abs(x) - L.eye.x, y - L.eye.y) < L.eye.r + 5 ||
            (L.mouth && Math.abs(x) < 9 && y > L.mouth.y - 14) ||
            (Math.abs(x) > hw * 0.62 && y < -78))) ||
        (!head && Math.abs(x) < tw * 0.6) ||
        spots.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + z + 0.6)
      ) {
        if (guard < 3000) continue;
      }
      spots.push([x, y, z]);
    }
    for (const [x, y, z] of spots) {
      oval(c, x, y + z * 0.16, z * 1.12, z);
      c.fillStyle = alpha(L.ink, 0.4);
      c.fill();
      oval(c, x, y, z, z * 0.9);
      c.fillStyle = col;
      c.fill();
      oval(c, x + z * 0.3, y - z * 0.34, z * 0.4, z * 0.3);
      c.fillStyle = alpha(L.light, 0.9);
      c.fill();
    }
    if (cache.size > 160) cache.clear();
    cache.set(key, cv);
    return cv;
  }

  // pose: { look:{x,y}, blink:0..1, wide:0..1 (lids up), open:0..1, puff:0..1, squash:-1..1, flip, hats:[ids], still,
  //         glow:0..1 (a light going over it), cheeks:0..1 (holding something in), tongue: its colour }
  // wink: [left, right], when the two eyes do not agree. helm: how far a clawed frog has lifted her helmet off, in her own units.
  // z and side: how far away it sits and which side the Moon is on (light.js). Leave them out for a picture in plain colours.
  function drawToad(c, id, x, y, size, pose = {}, dpr = 1, z = '', side = 1) {
    if (!(size > 0)) return;
    if (TE.paperToads && TE.paperToads.draw(c, id, x, y, size, pose, dpr, z)) return; // out of paper (paper-toads.js)
    const L = z ? TE.light.look(id, z) : LOOKS[id],
      k = size / 100,
      q = pose.squash || 0,
      lamp = pose.flip ? -side : side;
    c.save();
    c.translate(x, y);
    if (pose.lean) c.transform(1, 0, -pose.lean, 1, 0, 0); // it leans from the feet
    c.scale(k * (1 + q * 0.16) * (pose.flip ? -1 : 1), k * (1 - q * 0.2));
    if (pose.dangle && !L.custom)
      for (const d of [-1, 1]) {
        const sw = Math.sin((pose.t || 0) * 7 + d) * 5;
        limb(
          c,
          [
            [d * 26, -8],
            [d * 34 + sw, 14],
            [d * 28 + sw * 1.6, 34]
          ],
          (L.limb || 13) * 0.9,
          L
        );
        foot(c, d * 28 + sw * 1.6, 34, d, 13, 3, L.pads ? 3.6 : 4.6, L.hand || L.dark, L.ink, L.pads ? L.pads * 0.8 : 0);
      }
    const gulp = pose.gulp || 0,
      open = Math.max(pose.open || 0, L.sac === false && !gulp ? (pose.puff || 0) * 0.55 : 0),
      puff = Math.max(pose.puff || 0, gulp * 0.3),
      hold = L.mouth && !L.custom ? pose.cheeks || 0 : 0,
      shut = open <= 0.05 && puff < 0.03 && !hold && !!L.mouth,
      full = L.custom ? 0 : pose.full || 0,
      body = bodySprite(id, size * dpr, full, shut),
      box = boxOf(id);
    const skin = z ? TE.light.lit(id + full + (shut ? 'm' : ''), body, z, lamp, body.width / BOX.w, { eye: LOOKS[id].custom ? null : LOOKS[id].eye, own: L.own, box }) : body;
    TE.draw.part(c, skin, box, BOX.x, BOX.y, BOX.w, BOX.h);
    if (pose.glow > 0.02) {
      const a = c.globalAlpha;
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = a * pose.glow;
      TE.draw.part(c, skin, box, BOX.x, BOX.y, BOX.w, BOX.h);
      c.globalAlpha = a;
      c.globalCompositeOperation = 'source-over';
    }
    if (pose.warts) {
      const w = wartSprite(id, pose.warts, size * dpr);
      if (w) TE.draw.part(c, z ? TE.light.lit(id + 'w' + pose.warts, w, z, lamp, 0, { box }) : w, box, BOX.x, BOX.y, BOX.w, BOX.h);
    }
    if (!shut) throat(c, L, puff);
    // Toads swallow with their eyes: they sink into the head and push. side: one of them (-1, 1) or both (0).
    const look = pose.look || { x: 0, y: 0 },
      sink = Math.min(12, L.eye.r * 0.85);
    for (const d of [-1, 1]) {
      if (pose.wink) pose.blink = pose.wink[d < 0 ? 0 : 1];
      const g = !gulp || (pose.side && pose.side !== d) ? 0 : gulp;
      if (g) c.translate(0, g * sink);
      // looks: each eye minds its own business. wide: the lids are up, and at 1 they are gone.
      const lift = Math.max(pose.awake ? 0.75 : 0, +pose.wide || 0);
      eye(c, L, d, (pose.looks && pose.looks[d > 0 ? 1 : 0]) || look, Math.max(L.eye.lid * (1 - lift), pose.blink || 0, g * 0.95), k * dpr);
      if (g) c.translate(0, -g * sink);
    }
    if (hold) cheeks(c, L, hold, open > 0.05, pose.t || 0);
    if (!shut && !(hold && open <= 0.05)) mouth(c, L, open, pose.tongue);
    // the last of it, on its way in
    if (pose.wings > 0 && L.mouth && open < 0.3) {
      const w = pose.wings,
        m = L.mouth;
      for (const d of [0, 1]) {
        c.beginPath();
        c.ellipse(m.x * 0.5 + d * 7 + w * 5, m.y + m.dip * 0.75 + 5 + d * 2 - (1 - w) * 5, 4 + 9 * w, 3 + 2.6 * w, 0.85 - d * 0.5, 0, TAU);
        c.fillStyle = '#e4f0f6';
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#1d2630';
        c.stroke();
      }
    }
    if (pose.hats && pose.hats.length) {
      const hy = (rows[id] || row(id)).hat[1]; // where it is on this drawing, whether there is a large one out of paper or not
      const stack = stackOf(pose.hats),
        turning = stack[stack.length - 1] === 'propeller' && TE.propeller; // its blades never stop, so they are not part of the picture
      // A tower of hats is a lot of paths, so it is painted ten times a second at most and stamped in between.
      let tall = 60;
      for (const h of stack) tall += HAT_TALL[h] || 24;
      const step = Math.max(24, Math.ceil((size * dpr) / 24) * 24),
        key = stack.join() + '@' + step,
        now = stack.some(h => MOVES.has(h)) ? Math.floor((pose.t || 0) * 10) : 0;
      let s = towers.get(key);
      if (!s || s.now !== now) {
        const k = step / 100,
          cv = s ? s.cv : document.createElement('canvas');
        if (!s) {
          if (towers.size > 120) towers.clear();
          cv.width = Math.ceil(170 * k);
          cv.height = Math.ceil((tall + 80) * k);
          towers.set(key, (s = { cv }));
        }
        s.now = now;
        const q = cv.getContext('2d');
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.clearRect(0, 0, cv.width, cv.height);
        q.scale(k, k);
        q.translate(85, tall);
        let y = 0;
        for (const h of stack)
          if (HATS[h]) {
            q.save();
            q.translate(0, y);
            HATS[h](q, pose.t || 0, turning && h === 'propeller' ? turning.CAP : undefined);
            q.restore();
            y -= HAT_TALL[h] || 24;
          }
      }
      // there is a lot of room round it, for the ones that need it. The others take up this much of the picture
      const room = stack.some(h => MOVES.has(h)) ? [0, 0, 1, 1] : [27 / 170, 20 / (tall + 80), 143 / 170, (tall + 20) / (tall + 80)];
      TE.draw.part(c, z ? TE.light.lit('hat' + key, s.cv, z, lamp, step / 100, { fresh: now, tall: true, box: room }) : s.cv, room, -85, hy - tall - (pose.lift || 0), 170, tall + 80); // lift: how far they are off the head
      if (turning) {
        c.save();
        c.translate(0, stack.slice(0, -1).reduce((y, h) => y - (HAT_TALL[h] || 24), hy) - (pose.lift || 0));
        HATS.propeller(c, pose.t || 0, turning.P, z ? h => TE.light.col(h, z) : undefined);
        c.restore();
      }
    }
    if (L.custom === 'clawed') {
      if (pose.helm) c.translate(0, -pose.helm);
      const col = z ? h => TE.light.col(h, z) : h => h;
      oval(c, 0, -60, 42, 38);
      c.fillStyle = 'rgba(200,235,245,.2)';
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = alpha(col('#f0faff'), 0.85);
      c.stroke();
      c.beginPath();
      c.ellipse(0, -60, 33, 29, 0, -1.25, -0.45);
      c.lineWidth = 5;
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.stroke();
      c.beginPath();
      c.ellipse(0, -26, 31, 6, 0, 0, TAU);
      c.fillStyle = col('#d9dee0');
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#4b5358';
      c.stroke();
    }
    c.restore();
  }
  // Where the tongue comes from, in the toad's own units.
  const mouthPoint = id => at(id, 'mouth') || { x: 0, y: -40 };

  TE.toads = { LOOKS, HATS, HAT_TALL, BOX, UNITS, ONE, at, tall, cutOut, stackOf, boxOf, mouthPoint, drawToad, eye, bodySprite: (...a) => (TE.paperToads && TE.paperToads.sprite(...a)) || bodySprite(...a), cache };
})(typeof window !== 'undefined' ? window : globalThis);
