/* Toadal Eclipse: what some names do.
   The box on the You page knows a few names that are not written down anywhere in the game. Three of them put something in your arm, for as
   long as you are called that. The others are wishes: they come true once, and then you are called what you were called before, so the same
   wish can be made again. Large and small letters are all the same to it. Nothing you have already is ever taken away by one. One is for the ears: as long
   as you are called that there is a drum machine under the song (saucy.js), and when you are called something else it is the old song again.
     holds(name)          what somebody of that name has in his arm: 'negroni', 'beer', 'capybara' or ''
     saucy(name)          whether that is the one with the drum machine
     tried(name)          somebody has typed this: { say, wish }, or nothing. wish: true, it was one, and the old name goes back into the box
     glass(c, what, id, x, y, size)   the glass, painted by hand, for whoever is not cut out of paper
     at(id)               where the glass stands: in the units of the toad, 100 to his size (js/toads.js)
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
    zo: ['capybara', 'The satsuma was its own idea.']
  };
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
  const saucy = name => !!SAUCE[key(name)];
  function tried(name) {
    const k = key(name);
    if (HELD[k]) return { say: HELD[k][1] };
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
    at = id => AT[id] || AT.you,
    scale = what => (what === 'capybara' ? 0.4 : 0.44); // or the leaf of the satsuma is under his chin

  function glass(c, what, id, x, y, size) {
    const [ax, ay] = at(id),
      u = (size / 100) * scale(what),
      path = (pts, fill, line) => {
        c.beginPath();
        pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
        c.closePath();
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
    } else if (what === 'capybara') {
      const round = (a, b, rx, ry, fill, line = true, turn = 0) => {
        c.beginPath();
        c.ellipse(a, b, rx, ry, turn, 0, TAU);
        c.fillStyle = fill;
        c.fill();
        if (line) c.stroke();
      };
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
  V.join('pose', (q, p) => {
    if (q.hero) p.holds = holds(TE.game.state.name);
  });
  V.join('worn', (c, q, pose, foot) => {
    if (q.hero && pose.holds && !pose.dangle && !TE.toads.cutOut(q)) glass(c, pose.holds, q.id, foot.x, foot.y, foot.size);
  });
  TE.names = { holds, tried, saucy, glass, at, scale };
})(typeof window !== 'undefined' ? window : globalThis);
