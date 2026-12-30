/* Toadal Eclipse: what some names do.
   The box on the You page knows a few names that are not written down anywhere in the game. Ten of them put something or somebody in your arm, for as
   long as you are called that, and two hang something on your back. The others are wishes: they come true once, and then you are called what you were called before, so the same
   wish can be made again. Large and small letters are all the same to it. Nothing you have already is ever taken away by one. One is for the ears: as long
   as you are called that there is a drum machine under the song (saucy.js), and when you are called something else it is the old song again.
     holds(name)          what somebody of that name has in his arm: 'negroni', 'beer', 'latte', 'clay', 'bicycle', 'camera', 'gi', 'capybara', 'fox', 'monstera' or ''
     caped(name)          what cape somebody of that name wears: 'dark', 'wizard' or '' (cape.js)
     saucy(name)          whether that is the one with the drum machine
     tried(name)          somebody has typed this: { say, wish }, or nothing. wish: true, it was one, and the old name goes back into the box
     glass(c, what, id, x, y, size)   the glass, painted by hand, for whoever is not cut out of paper
     at(id, what)         where the glass stands: in the units of the toad, 100 to his size (js/toads.js)
     scale(what)          how large it is there: its own units in those */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { TAU } = TE.draw;
  const key = t => (t || '').trim().toLowerCase();
  const HELD = {
    __proto__: null, // somebody could be called constructor
    seb: ['negroni', 'Equal parts. You have checked.'],
    maxwell: ['beer', 'You are mostly here for the foam.'],
    marcos: ['latte', 'Iced. You are cold-blooded anyway.'],
    natasha: ['clay', 'It could be anything. So far it is a ball.'],
    sam: ['bicycle', 'You cannot reach the pedals. Nobody has asked.'],
    daniela: ['camera', 'Twenty-four pictures. You blinked in all of them.'],
    gustavo: ['gi', 'You have a black belt in sitting. It took years.'],
    zo: ['capybara', 'The satsuma was its own idea.'],
    fox: ['fox', 'Good thing you were not going anywhere.'],
    matte: ['monstera', 'The holes are meant to be there.']
  };
  const CAPE = {
    __proto__: null,
    michael: ['dark', 'The cape does nothing. It does it well.'],
    jill: ['wizard', 'You know one trick. It makes flies disappear.']
  };
  const SAUCE = { __proto__: null, makeitsaucy: 'Somebody has brought a drum machine.' };
  const WISHES = {
    __proto__: null,
    toadlikefly: [g => g.wish('flies'), 'There. Nobody has counted them.', 'You have that many already.'],
    toadstretchtongue: [g => g.wish('stretch'), 'Something has clicked. It is probably fine.', 'It does not go any further.'],
    toadgogiga: [g => g.wish('giga'), 'They have all brought friends.', 'They are all here already.'],
    toadispretty: [g => g.wish('warts'), 'All of them, at once. They suit you.', 'There is no room for any more.']
  };
  let last = [null, ''];
  // It is asked in every frame.
  function holds(name) {
    if (name !== last[0]) last = [name, (HELD[key(name)] || [''])[0]];
    return last[1];
  }
  const saucy = name => !!SAUCE[key(name)],
    caped = name => (CAPE[key(name)] || [''])[0];
  function tried(name) {
    const k = key(name);
    if (HELD[k]) return { say: HELD[k][1] };
    if (CAPE[k]) return { say: CAPE[k][1] };
    if (SAUCE[k]) return { say: SAUCE[k] };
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
    // For these two that is where a parcel lies, if there is one, and a pot behind a parcel is only leaves, and a camera nothing at all.
    BY = { surinam: [-56, 9], purple: [-52, 9] },
    // The fox is long, and so is a bicycle, and her nose would be behind whatever has been left in front of you. A plant is not, but it is as shy. The knot of a belt is in the middle, and so is a lens.
    at = (id, what) => {
      const [x, y] = AT[id] || AT.you;
      if (['monstera', 'clay', 'bicycle', 'camera', 'gi'].includes(what) && BY[id]) return BY[id];
      return ['fox', 'monstera', 'bicycle', 'camera', 'gi'].includes(what) ? [x + 9, y + 1] : [x, y];
    },
    scale = what => (what === 'capybara' ? 0.4 : what === 'fox' || what === 'bicycle' ? 0.46 : 0.44); // or the leaf of the satsuma is under his chin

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
    } else if (what === 'latte') {
      c.beginPath();
      c.moveTo(-10, -76);
      c.lineTo(-24, -118);
      c.lineWidth = 12;
      c.stroke();
      c.strokeStyle = '#3f9a92';
      c.lineWidth = 6;
      c.stroke();
      c.strokeStyle = '#1d3030';
      c.lineWidth = 5;
      path([[-32, -94], [32, -94], [25, 0], [-25, 0]], '#d8ebe6', true);
      path([[-26, -80], [26, -80], [20, -9], [-20, -9]], '#f3e7cd');
      path([[-26, -80], [26, -80], [22, -40], [12, -24], [3, -38], [-9, -30], [-23, -44]], '#cf9f69');
      path([[-26, -80], [26, -80], [24, -56], [11, -42], [3, -57], [-11, -50], [-25, -62]], '#6f4228');
      path([[-22, -84], [-4, -90], [2, -73], [-16, -66]], '#f3ead6');
      path([[6, -82], [21, -85], [23, -69], [9, -65]], '#e2d4b8');
    } else if (what === 'clay') {
      round(-41, -6, 9, 8, '#c67c4e');
      round(-55, -3, 5, 5, '#c67c4e');
      round(-1, -37, 39, 37, '#c67c4e');
      c.beginPath();
      c.moveTo(18, -68);
      c.quadraticCurveTo(24, -24, -20, -7);
      c.quadraticCurveTo(24, 10, 34, -28);
      c.quadraticCurveTo(36, -54, 18, -68);
      c.fillStyle = '#a9643b';
      c.fill();
      round(-19, -54, 10, 7, '#dfa274', false);
      round(7, -43, 10, 13, '#a9643b', false);
      c.lineWidth = 2.5;
      c.beginPath();
      for (const r of [7, 3.5]) {
        c.moveTo(7 - r, -38);
        c.quadraticCurveTo(7 - r, -43 - r * 1.3, 7, -43 - r * 1.3);
        c.quadraticCurveTo(7 + r, -43 - r * 1.3, 7 + r, -38);
      }
      c.stroke();
    } else if (what === 'bicycle') {
      const bar = (pts, w, col) => {
        for (const [e, s] of [[w + 5, '#1d3030'], [w, col]]) {
          c.beginPath();
          pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
          c.lineWidth = e;
          c.strokeStyle = s;
          c.stroke();
        }
      };
      c.lineCap = 'round';
      for (const a of [40, -40]) {
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          const u = Math.cos(0.35 + (i * Math.PI) / 4) * 24,
            v = Math.sin(0.35 + (i * Math.PI) / 4) * 24;
          c.moveTo(a - u, -27 - v);
          c.lineTo(a + u, -27 + v);
        }
        c.lineWidth = 1.6;
        c.strokeStyle = '#d8ebe6';
        c.stroke();
        c.beginPath();
        c.arc(a, -27, 25, 0, TAU);
        c.lineWidth = 6.5;
        c.strokeStyle = '#1d3030';
        c.stroke();
      }
      bar([[12, -26], [25, 2]], 2, '#d8ebe6');
      bar([[16, -62], [40, -27], [5, -25]], 3, '#2a6390');
      bar([[17, -70], [5, -25], [-27, -56]], 4, '#3a86bd');
      bar([[16, -62], [-23, -68]], 4, '#3a86bd');
      bar([[-21, -76], [-27, -56], [-40, -27]], 4, '#3a86bd');
      bar([[-21, -76], [-18, -85], [-5, -83]], 3, '#d8ebe6');
      bar([[9, -76], [28, -76]], 6, '#8a5733');
      c.lineCap = 'butt';
      c.lineWidth = 4;
      c.strokeStyle = '#1d3030';
      round(5, -25, 7, 7, '#1d3030', false);
      path([[-57, -82], [-25, -82], [-31, -59], [-51, -59]], '#c79a5c', true);
      c.beginPath();
      c.moveTo(-53, -71);
      c.lineTo(-29, -71);
      c.lineWidth = 2.5;
      c.stroke();
    } else if (what === 'camera') {
      path([[-63, -22], [-43, -22], [-43, 4], [-63, 4]], '#c4553a', true);
      path([[-65, -27], [-41, -27], [-41, -21], [-65, -21]], '#2b3338', true);
      c.fillStyle = '#efe4c4';
      c.fillRect(-61, -13, 16, 7);
      path([[-30, -65], [-17, -65], [-17, -56], [-30, -56]], '#98a8a3', true);
      path([[18, -64], [32, -64], [32, -56], [18, -56]], '#98a8a3', true);
      path([[-14, -56], [-8, -71], [10, -71], [16, -56]], '#cfd8d0', true);
      path([[-38, -58], [41, -58], [41, 3], [-38, 3]], '#2f393e', true);
      c.fillStyle = '#cfd8d0';
      c.fillRect(-36, -56, 75, 13);
      c.fillStyle = '#98a8a3';
      c.fillRect(-36, -4, 75, 5);
      c.fillStyle = '#3c6e74';
      c.fillRect(-32, -53, 11, 7);
      round(28, -50, 3, 3, '#c8452f', false);
      round(1, -25, 22, 22, '#98a8a3');
      round(1, -25, 15, 15, '#1b262d');
      round(3, -23, 8, 8, '#2b657c', false);
      round(-4, -31, 4, 3, '#dff0ec', false);
    } else if (what === 'gi') {
      path([[-45, -14], [45, -14], [44, 4], [-44, 4]], '#e4dcc8', true);
      path([[-46, -25], [46, -25], [45, -9], [-45, -9]], '#f1ebdc', true);
      path([[-45, -50], [-38, -58], [-12, -62], [0, -56], [12, -62], [38, -58], [45, -50], [44, -19], [-44, -19]], '#f7f2e4', true);
      path([[-12, -62], [12, -62], [2, -42]], '#a89f8a', true);
      path([[12, -62], [19, -60], [-2, -21], [-10, -21]], '#fffaf0', true);
      path([[-12, -62], [-19, -60], [3, -21], [12, -21]], '#fffaf0', true);
      path([[-47, -33], [47, -33], [47, -22], [-47, -22]], '#23282c', true);
      path([[-4, -28], [4, -24], [-15, 6], [-25, 2]], '#23282c', true);
      path([[-3, -24], [5, -28], [21, 4], [11, 7]], '#23282c', true);
      path([[-10, -34], [4, -36], [10, -23], [-5, -20]], '#3b444a', true);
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
    p.holds = holds(TE.game.state.name);
    p.cape = caped(TE.game.state.name);
    P = p;
  });
  // For whoever is painted: it is behind him before he is there, and what holds it comes when he is.
  V.join('under', (c, q, at) => {
    if (q.hero && P && P.cape && !TE.toads.cutOut(q)) TE.cape.brush(c, 'back', q.id, at.x + q.dx + (P.x || 0), at.y + q.dip + q.dropY - q.hop + (P.y || 0), at.size || q.size, P.cape);
  });
  V.join('worn', (c, q, pose, foot) => {
    if (q.hero && pose.cape && !TE.toads.cutOut(q)) TE.cape.brush(c, 'front', q.id, foot.x, foot.y, foot.size, pose.cape);
    if (q.hero && pose.holds && !pose.dangle && !TE.toads.cutOut(q)) glass(c, pose.holds, q.id, foot.x, foot.y, foot.size);
  });
  TE.names = { holds, tried, saucy, caped, glass, at, scale };
})(typeof window !== 'undefined' ? window : globalThis);
