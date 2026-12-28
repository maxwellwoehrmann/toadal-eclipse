/* Toadal Eclipse: what some names do.
   The box on the You page knows a few names that are not written down anywhere in the game. Five of them put something or somebody in your arm or next to
   you, for as long as you are called that, and one hangs something on your back. The others are wishes: they come true once, and then you are called what you were called before, so the same
   wish can be made again. Large and small letters are all the same to it. Nothing you have already is ever taken away by one. One is for the ears: as long
   as you are called that there is a drum machine under the song (saucy.js), and when you are called something else it is the old song again.
     holds(name)          what somebody of that name has in his arm: 'negroni', 'beer', 'capybara', 'fox', 'monstera' or ''
     caped(name)          whether somebody of that name wears a cape (cape.js)
     saucy(name)          whether that is the one with the drum machine
     tried(name)          somebody has typed this: { say, wish }, or nothing. wish: true, it was one, and the old name goes back into the box
     glass(c, what, id, x, y, size)   the glass, painted by hand, for whoever is not cut out of paper
     at(id, what)         where the glass stands: in the units of the toad, 100 to his size (js/toads.js)
     scale(what)          how large it is there: its own units in those
     reach(id, what)      how far out it comes to the side in those, if that is further than he does himself. Or 0 */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { TAU } = TE.draw;
  const key = t => (t || '').trim().toLowerCase();
  const HELD = {
    __proto__: null, // somebody could be called constructor
    seb: ['negroni', 'Equal parts. You have checked.'],
    maxwell: ['beer', 'You are mostly here for the foam.'],
    zo: ['capybara', 'The satsuma was its own idea.'],
    fox: ['fox', 'Good thing you were not going anywhere.'],
    matte: ['monstera', 'The holes are meant to be there.']
  };
  const CAPE = { __proto__: null, michael: 'The cape does nothing. It does it well.' };
  const SAUCE = { __proto__: null, makeitsaucy: 'Somebody has brought a drum machine.' };
  const WISHES = {
    __proto__: null,
    toadlikefly: [g => g.wish('flies'), 'There. Nobody has counted them.', 'You have that many already.'],
    toadstretchtongue: [g => g.wish('stretch'), 'Something has clicked. It is probably fine.', 'It does not go any further.'],
    toadgogiga: [g => g.wish('giga'), 'They have all brought friends.', 'They are all here already.']
  };
  let last = [null, ''];
  // It is asked in every frame.
  function holds(name) {
    if (name !== last[0]) last = [name, (HELD[key(name)] || [''])[0]];
    return last[1];
  }
  const saucy = name => !!SAUCE[key(name)],
    caped = name => !!CAPE[key(name)];
  function tried(name) {
    const k = key(name);
    if (HELD[k]) return { say: HELD[k][1] };
    if (SAUCE[k] || CAPE[k]) return { say: SAUCE[k] || CAPE[k] };
    const w = WISHES[k],
      done = w && w[0](TE.game);
    return w && done !== undefined ? { say: w[done ? 1 : 2], wish: true } : null; // undefined: there is no such thing in this pond, so it is a name like any other
  }

  // Between his belly and his arm, wherever that is on him.
  const AT = {
      you: [38, 4],
      peeper: [27, 7],
      redeye: [25, 3],
      bullfrog: [22, 9],
      dart: [28, 8],
      surinam: [58, 11],
      wood: [20, 7],
      cane: [29, 8],
      spadefoot: [28, 8],
      glass: [26, 6],
      flying: [19, 9],
      purple: [-46, 9],
      goliath: [35, 8],
      clawed: [40, -2]
    },
    // And whatever has a pot stands on the pad at your side, and only its leaves are in front of you.
    BY = {
      you: [104, 1],
      peeper: [98, 1],
      redeye: [90, -2],
      bullfrog: [108, 0],
      dart: [94, 0],
      surinam: [112, 2],
      wood: [82, 1],
      cane: [112, 1],
      spadefoot: [98, 0],
      glass: [92, 0],
      flying: [104, -3],
      purple: [122, 1],
      goliath: [118, 0],
      clawed: [118, -4],
      common: [104, 1],
      golden: [84, 1],
      axolotl: [98, 0]
    },
    // The fox is long, and her nose would be behind whatever has been left in front of you.
    at = (id, what) => {
      if (what === 'monstera') return BY[id] || BY.you;
      const [x, y] = AT[id] || AT.you;
      return what === 'fox' ? [x + 9, y + 1] : [x, y];
    },
    scale = what => (what === 'capybara' ? 0.4 : what === 'fox' ? 0.46 : what === 'monstera' ? 0.42 : 0.44), // or the leaf of the satsuma is under his chin
    reach = (id, what) => (what === 'monstera' ? at(id, what)[0] + 31 : 0);

  function glass(c, what, id, x, y, size) {
    const [ax, ay] = at(id, what),
      u = (size / 100) * scale(what),
      path = (pts, fill, line) => {
        c.beginPath();
        pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        if (line) c.stroke();
      },
      round = (a, b, rx, ry, fill, line = true) => {
        c.beginPath();
        c.ellipse(a, b, rx, ry, 0, 0, TAU);
        c.fillStyle = fill;
        c.fill();
        if (line) c.stroke();
      };
    c.save();
    c.translate(x + (ax * size) / 100, y + (ay * size) / 100);
    c.scale(u, u);
    c.lineWidth = 5;
    c.lineJoin = 'round';
    c.strokeStyle = '#1d3030';
    if (what === 'beer') {
      c.beginPath();
      c.ellipse(-34, -48, 17, 23, 0, 0, TAU);
      c.stroke();
      path([[-31, -86], [31, -86], [28, 0], [-28, 0]], '#d8ebe6', true);
      path([[-26, -84], [26, -84], [23, -9], [-23, -9]], '#e0962f');
      path([[-26, -84], [-10, -84], [-9, -9], [-23, -9]], '#f0b352');
      c.fillStyle = '#fff8e6';
      c.beginPath();
      for (const [a, b, r] of [[-24, -90, 13], [-6, -97, 15], [13, -95, 14], [27, -89, 11]]) {
        c.moveTo(a + r, b);
        c.arc(a, b, r, 0, TAU);
      }
      c.stroke();
      c.fill();
    } else if (what === 'fox') {
      round(8, -27, 52, 32, '#c8622f');
      round(30, -20, 21, 19, '#d6713a');
      path([[-30, -36], [-22, -62], [-6, -38]], '#c8622f', true);
      path([[-24, -53], [-22, -62], [-15, -52]], '#1d3030');
      c.beginPath();
      c.moveTo(-64, -12);
      c.quadraticCurveTo(-48, -22, -40, -32);
      c.quadraticCurveTo(-18, -46, -2, -28);
      c.quadraticCurveTo(4, -8, -16, 0);
      c.lineTo(-52, -3);
      c.quadraticCurveTo(-62, -6, -64, -12);
      c.fillStyle = '#d6713a';
      c.fill();
      c.stroke();
      round(-61, -12, 4.5, 4, '#1d3030', false);
      // her nose is under the end of her tail, and that is white
      c.beginPath();
      c.moveTo(60, -18);
      c.quadraticCurveTo(66, 6, 34, 7);
      c.quadraticCurveTo(-10, 9, -46, 2);
      c.quadraticCurveTo(-10, -14, 24, -10);
      c.quadraticCurveTo(44, -10, 60, -18);
      c.fillStyle = '#c8622f';
      c.fill();
      c.stroke();
      path([[-42, 1], [-14, -6], [-18, 0], [-10, 5]], '#f6e6c4');
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-40, -21);
      c.quadraticCurveTo(-32, -14, -23, -20);
      c.stroke();
    } else if (what === 'monstera') {
      // a leaf hangs from the end of its stalk, z long, and turn is where its tip points
      const leaf = (a, b, z, turn, fill) => {
        const edge = [[0.05, 0.12], [0.27, 0.25], [0.5, 0.06], [0.52, -0.05], [0.24, -0.08], [0.53, -0.16], [0.5, -0.28], [0.21, -0.27], [0.47, -0.39], [0.4, -0.5], [0.17, -0.46], [0.33, -0.6]];
        c.save();
        c.translate(a, b);
        c.rotate(turn);
        c.scale(z, z);
        c.lineWidth = 5 / z;
        path([...edge, [0, -0.96], ...edge.map(([p, q]) => [-p, q - 0.03]).reverse()], fill, true);
        c.beginPath();
        c.moveTo(0, 0.03);
        c.lineTo(0, -0.8);
        c.strokeStyle = '#a9d08a';
        c.lineWidth = 2.5 / z;
        c.stroke();
        c.restore();
      };
      c.beginPath();
      for (const [a, b] of [[-20, -78], [24, -72], [3, -78], [-21, -54], [21, -48]]) {
        c.moveTo(0, -30);
        c.quadraticCurveTo(a * 0.4, b, a, b);
      }
      c.stroke();
      leaf(-19, -80, 40, -0.66, '#2f7a48');
      leaf(24, -74, 40, 0.9, '#2f7a48');
      leaf(3, -80, 47, 0.1, '#4f9f55');
      leaf(-21, -54, 43, -1.8, '#4f9f55');
      leaf(21, -48, 43, 1.88, '#4f9f55');
      path([[-19, -28], [19, -28], [14, 2], [-14, 2]], '#c8703f', true);
      path([[-23, -37], [23, -37], [21, -25], [-21, -25]], '#d9834f', true);
    } else if (what === 'capybara') {
      round(8, -28, 38, 32, '#a86f40');
      round(20, -14, 18, 16, '#b87d4b');
      path([[-30, -34], [-14, -34], [-12, 1], [-32, 1]], '#b87d4b', true);
      round(16, -95, 9, 10, '#8a5733');
      // the head is a brick with the corners off
      c.beginPath();
      c.moveTo(-48, -84);
      c.quadraticCurveTo(-20, -99, 8, -97);
      c.quadraticCurveTo(28, -92, 27, -70);
      c.quadraticCurveTo(24, -46, -6, -43);
      c.lineTo(-42, -43);
      c.quadraticCurveTo(-57, -46, -56, -64);
      c.quadraticCurveTo(-56, -78, -48, -84);
      c.fillStyle = '#b87d4b';
      c.fill();
      c.stroke();
      round(-48, -76, 3.5, 4.5, '#1d3030', false);
      round(-8, -72, 5.5, 5.5, '#1d3030', false);
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-18, -78);
      c.lineTo(3, -77);
      c.moveTo(-54, -56);
      c.lineTo(-32, -56);
      c.stroke();
      c.lineWidth = 5;
      round(-13, -109, 17, 14, '#ef8a2c');
      path([[-12, -122], [0, -131], [12, -125], [0, -119]], '#5fa354', true);
    } else {
      path([[-34, -66], [34, -66], [28, 0], [-28, 0]], '#d8ebe6', true);
      path([[-28, -50], [28, -50], [24, -11], [-24, -11]], '#c9371f');
      path([[-28, -50], [-10, -50], [-10, -11], [-24, -11]], '#e2603a');
      path([[-16, -58], [8, -64], [15, -40], [-9, -33]], '#f6d9c6');
      c.beginPath();
      c.arc(19, -66, 12, 2.6, 6.6);
      c.strokeStyle = '#ef8a2c';
      c.lineWidth = 7;
      c.stroke();
    }
    c.restore();
  }

  const V = TE.scene;
  let P = null; // how you are drawn just now
  V.join('pose', (q, p) => {
    if (!q.hero) return;
    const what = holds(TE.game.state.name);
    p.holds = what === 'monstera' ? '' : what; // that one has its own place in the pond
    p.cape = caped(TE.game.state.name);
    P = p;
  });
  // In front of whoever sits next to you, or half of it is gone behind a bullfrog, and behind the nests. It has feet of its own, so to speak: it does not hop
  // when you do. When you are not at home, neither is your lily pad, and nor is this.
  const PLANT = [{ v: 0, draw: plant }],
    SHORT = 92, // on a telephone there is a button next to you
    NONE = [];
  V.join('among', () => {
    const h = V.hero;
    if (h.away || h.up || h.on || h.hidden || V.noHero || holds(TE.game.state.name) !== 'monstera') return NONE;
    PLANT[0].v = h.v + 0.09;
    return PLANT;
  });
  function plant(c) {
    const h = V.hero,
      [far, ay] = at(h.id, 'monstera'),
      ax = V.phone ? Math.min(far, SHORT) : far,
      x = h.x + (ax * h.size) / 100,
      y = h.y + (h.dip || 0) + (ay * h.size) / 100;
    c.save();
    c.globalAlpha *= V.seen;
    if (h.rock) {
      c.translate(h.x, h.y + h.rock.y);
      c.rotate(h.rock.tilt);
      c.translate(-h.x, -h.y);
    }
    if (!TE.sheets || !TE.sheets.any) glass(c, 'monstera', h.id, x - (far * h.size) / 100, h.y + (h.dip || 0), h.size);
    else TE.sheets.draw(c, 'drink.monstera', x, y, h.size * scale('monstera'), { units: 100, z: 'hero', u: x / V.W }) || TE.sheets.want('drinks');
    c.restore();
  }
  // For whoever is painted: it is behind him before he is there, and what holds it comes when he is.
  V.join('under', (c, q, at) => {
    if (q.hero && P && P.cape && !TE.toads.cutOut(q)) TE.cape.brush(c, 'back', q.id, at.x + q.dx + (P.x || 0), at.y + q.dip + q.dropY - q.hop + (P.y || 0), at.size || q.size);
  });
  V.join('worn', (c, q, pose, foot) => {
    if (q.hero && pose.cape && !TE.toads.cutOut(q)) TE.cape.brush(c, 'front', q.id, foot.x, foot.y, foot.size);
    if (q.hero && pose.holds && !pose.dangle && !TE.toads.cutOut(q)) glass(c, pose.holds, q.id, foot.x, foot.y, foot.size);
  });
  TE.names = { holds, tried, saucy, caped, glass, at, scale, reach };
})(typeof window !== 'undefined' ? window : globalThis);
