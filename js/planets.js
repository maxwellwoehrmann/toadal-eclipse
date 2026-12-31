/* Toadal Eclipse: whatever hangs in the sky where the Moon used to be (data.js, X.MEALS). The Moon herself is at home in paper-pond.js and backdrop.js and is only asked
   for here; everybody after her is laid together in this file. Out of paper each of them comes from a sheet of its own, planet-<id> (workshop/paper/things), and as long
   as there is none it is painted here.
     now()                          what there is to eat next: 'moon', 'venus' .. or '' if there is nothing yet
     up()                           what is in the sky just now. The Earth is not: you are sitting on it
     draw(c, id, x, y, r, o)        all of it, with its face. r: the Moon's radius there, so that they can be compared; each of them has a size of its own
                                    o: { dpr, look: [[across, down], [across, down]] from -1 to 1, one for each eye, lid: 'half', 'low' or 'shut', mouth: 0 or 1 (an oh),
                                         act: one of cloud, off, back, lamp, turn: in radians, bare: without a face, moons: with its small moons, t: at what time }
     hang(c, V, W, H, U)            it, over the pond: it looks about, blinks, and does what it does
     want(id)                       its sheet, if there is one. The one that is up is fetched by itself, and the next as soon as the sky is empty */
(function (root) {
  'use strict';
  const TE = root.TE,
    { oval, mix } = TE.draw,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    TAU = Math.PI * 2,
    DEG = Math.PI / 180,
    INK = '#3b2a1c',
    EYE = '#fbf3d6';
  /* size: how large, next to the Moon. col, sea: its paint and what is on it. light: what it lends to the light round it, and how much of that. halo: how large that light is.
     reach: how far from its middle there is anything of it at all. The rest is its face, in the numbers of workshop/paper/things/moon.js (FACES), for as long as it is painted
     here: eyes [across, down, half as wide as it is, turn], ball, low, hang, look, and here lid [paint, ink], brow, mouth. moons: r: how far out, flat: how flat the way
     round looks, tilt in degrees, secs: once round (less than nothing is the wrong way), at: where it starts, of once round. */
  const LOOK = {
    moon: { size: 1, col: '#f3e4b2', sea: '#e2cd95', halo: 1, reach: 1 },
    // she knows that you are looking
    venus: {
      ...{ size: 1, col: '#ecc98f', sea: '#dcae6c', light: ['#f0b878', 0.4], halo: 1, reach: 1.35 },
      ...{ eyes: { l: [-45, -10, 28, -6], r: [25, -17, 29, 9] }, ball: [0.05, 0.84], low: 0.4, hang: 0.12, look: { iris: ['#7a5a2a', 0.46], pupil: 0.26, by: [0.32, 0.48], out: 0.42 } },
      ...{ lid: ['#cf9450', '#5a3418'], lash: 1, mouth: [-28, 44, -12, 46.5, 6, 43] }
    },
    // it has a point to make
    mars: {
      ...{ size: 0.8, col: '#c9603a', sea: '#a84a2c', light: ['#c05a38', 0.5], halo: 0.88, reach: 1.7 },
      ...{ eyes: { l: [-36, -8, 20, 14], r: [20, -12, 21, -14] }, ball: [0.2, 0.86], low: 0.42, hang: 0.02, look: { iris: ['#6a2413', 0.4], pupil: 0.24, by: [0.4, 0.58], out: 0.42 } },
      ...{ lid: ['#b04e2d', '#4a1a0e'], brow: ['#6a2413', 0.62, 0.3], mouth: [-32, 38, -12, 34, 10, 37] },
      moons: [{ r: 118, flat: 0.24, tilt: -14, secs: 21, at: 0.1, size: 7 }, { r: 152, flat: 0.2, tilt: -14, secs: 47, at: 0.62, size: 5 }]
    },
    // it is late for something
    mercury: {
      ...{ size: 0.62, col: '#b3a797', sea: '#958a7c', light: ['#cfc4b0', 0.3], halo: 0.72, reach: 0.7 },
      ...{ eyes: { l: [-24, -10, 17, 2], r: [18, -14, 21, 6] }, ball: [0.2, 0.96], low: 0.5, hang: 0.03, look: { pupil: 0.3, by: [0.34, 0.62], out: 0.55 } },
      ...{ lid: ['#978b7c', '#3a332b'], mouth: [-14, 29, -4, 27, 9, 30] }
    },
    // it has asked whether you know who it is
    jupiter: {
      ...{ size: 1.3, col: '#dcb88e', sea: '#b98258', light: ['#e0a878', 0.4], halo: 1.45, reach: 2.35, behind: 1 }, // behind: its moons never go by in front of it
      ...{ eyes: { l: [-60, -22, 33, 0], r: [38, -30, 35, 4] }, ball: [0, 0.82], low: 0.32, hang: 0, look: { iris: ['#6b3f22', 0.36], pupil: 0.19, by: [0.24, 0.38], out: 0.5 } },
      ...{ lid: ['#c08a5e', '#4a2a16'], brow: ['#7a4a2a', 0.98, -0.12], mouth: [-46, 58, -16, 54, 16, 57] },
      moons: [
        { r: 158, flat: 0.16, tilt: 9, secs: 17, at: 0.05, size: 8 },
        { r: 178, flat: 0.16, tilt: 9, secs: 31, at: 0.4, size: 7 },
        { r: 200, flat: 0.16, tilt: 9, secs: 53, at: 0.72, size: 11 },
        { r: 222, flat: 0.16, tilt: 9, secs: 89, at: 0.22, size: 9 }
      ]
    },
    // it does not sit down on just anything
    saturn: {
      ...{ size: 0.95, col: '#e3cb92', sea: '#cdb074', light: ['#e8cc88', 0.4], halo: 1.12, reach: 2.2, ring: 200 },
      ...{ eyes: { l: [-38, -30, 24, 4], r: [22, -36, 24, 8] }, ball: [0.12, 0.84], low: 0.42, hang: 0.08, look: { iris: ['#6d6a44', 0.42], pupil: 0.23, by: [0.4, 0.56], out: 0.4 } },
      ...{ lid: ['#cbae72', '#4e3c1c'], brow: ['#f1ead2', 0.92, -0.1], mouth: [-20, 74, -6, 72, 10, 74] },
      moons: [{ r: 190, flat: 0.3, tilt: -15, secs: 61, at: 0.55, size: 9 }]
    },
    // it is having a lie-in
    uranus: {
      ...{ size: 0.95, col: '#a9d6d3', sea: '#8fc3c2', light: ['#a4dcd8', 0.4], halo: 1.05, reach: 1.75, ring: 170 },
      ...{ eyes: { l: [10, -42, 24, 88], r: [17, 24, 26, 94] }, ball: [0.2, 0.9], low: 0.5, hang: 0.08, look: { iris: ['#3d7f86', 0.46], pupil: 0.25, by: [0.44, 0.62], out: 0.4 } },
      ...{ lid: ['#86bab9', '#234a4e'], mouth: [-42, -32, -44, -12, -41, 8] }
    },
    // it did not expect anybody
    neptune: {
      ...{ size: 0.92, col: '#4a78b0', sea: '#3a6299', light: ['#4f86c8', 0.55], halo: 1, reach: 1.75, behind: 1 },
      ...{ eyes: { l: [-34, 0, 19, -14], r: [22, -5, 20, 16] }, ball: [0.3, 0.98], low: 0.55, hang: 0.08, look: { iris: ['#1d3a66', 0.56], pupil: 0.32, by: [0.44, 0.66], out: 0.36 } },
      ...{ lid: ['#3c669f', '#16294a'], mouth: [-14, 38, -5, 36, 5, 38] },
      moons: [{ r: 160, flat: 0.22, tilt: 22, secs: -37, at: 0.3, size: 8 }]
    },
    // it has been up since before there were mornings
    sun: {
      ...{ size: 1.4, col: '#f2b53a', sea: '#e59a24', light: ['#f2a93c', 0.8], halo: 1.75, reach: 1.95, ring: 172 },
      ...{ eyes: { l: [-52, -14, 33, 2], r: [32, -20, 34, 6] }, ball: [0.05, 0.86], low: 0.36, hang: 0.08, look: { iris: ['#8a4a12', 0.4], pupil: 0.22, by: [0.3, 0.46], out: 0.44 } },
      ...{ lid: ['#dc8f22', '#6a3a0c'], mouth: [-34, 52, -10, 50, 16, 53] }
    },
    earth: {
      ...{ size: 1.1, col: '#4f93a6', sea: '#6f9a55', halo: 1, reach: 1.2 },
      ...{ eyes: { l: [-46, -10, 26, 2], r: [26, -17, 27, 6] }, ball: [0.1, 0.9], low: 0.42, hang: 0.08, look: { iris: ['#2c5a3a', 0.44], pupil: 0.24, by: [0.36, 0.54], out: 0.42 } },
      ...{ lid: ['#41808f', '#16343c'], mouth: [-28, 46, -8, 44, 10, 46] }
    }
  };
  const S = () => TE.game && TE.game.state,
    sheets = () => TE.sheets.any;
  const now = () => {
      const q = TE.game && TE.game.meal && TE.game.meal();
      return q ? q.id : '';
    },
    up = () => {
      if (!TE.game || !TE.game.meal) return 'moon'; // nobody is playing yet, and before that there is only one
      const id = now();
      return id === 'earth' ? '' : id;
    },
    // what went down last, and is on top
    eaten = () => {
      const s = S();
      return (s && s.course > 0 && TE.data.MEALS[Math.min(s.course, 9) - 1].id) || 'moon';
    };
  const there = id => sheets() && ['', '.eye.l', '.eye.r'].every(q => TE.sheets.has('planet.' + id + q)),
    numbers = id => (there(id) && TE.sheetTable.data['planet-' + id]) || LOOK[id], // where its eyes are, and what is in them
    size = (id = up()) => (LOOK[id] ? numbers(id).size || LOOK[id].size : 1),
    reach = (id = up()) => Math.max(1.7, size(id) * 1.25, (LOOK[id] || LOOK.moon).reach, ...((LOOK[id] && numbers(id).moons) || []).map(q => q.r / 100 + 0.2));
  const want = (id, slot = 'planet') => {
    const n = 'planet-' + id;
    if (sheets() && TE.sheetTable.sheets[n]) TE.sheets.want(n, slot);
  };

  /* ---------- painted ---------- */
  // Flat pieces of one plain colour each. 100 is the Moon's radius.
  const disc = (c, x, y, a, b, col, turn = 0) => {
    oval(c, x, y, a, b, turn);
    c.fillStyle = col;
    c.fill();
  };
  // a band across it, bent a little: from y0 to y1 at its left end, and so much lower in the middle
  const band = (c, y0, y1, dip, col) => {
    c.beginPath();
    c.moveTo(-200, y0);
    c.quadraticCurveTo(0, y0 + dip * 2, 200, y0);
    c.lineTo(200, y1);
    c.quadraticCurveTo(0, y1 + dip * 2, -200, y1);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  const strand = (c, w, col, ...p) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    if (p.length > 4) c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    else c.lineTo(p[2], p[3]);
    c.lineWidth = w;
    c.lineCap = 'round';
    c.strokeStyle = col;
    c.stroke();
  };
  // a ball: its dark side is at the lower left, and on() is what is on it
  function ball(c, r, col, on) {
    c.save();
    oval(c, 0, 0, r, r);
    c.clip();
    c.fillStyle = col;
    c.fill();
    if (on) on();
    c.beginPath();
    c.rect(-r * 2, -r * 2, r * 4, r * 4);
    c.arc(r * 0.13, -r * 0.13, r * 1.02, 0, TAU, true);
    c.fillStyle = 'rgba(29,26,38,.16)';
    c.fill('evenodd');
    c.restore();
  }
  // half of a flat ring, from r0 to r1 wide
  function hoop(c, r0, r1, flat, turn, front, col) {
    c.beginPath();
    c.save();
    c.rotate(turn);
    c.scale(1, flat);
    const [a, b] = front ? [0, Math.PI] : [Math.PI, TAU];
    c.arc(0, 0, r1, a, b);
    c.arc(0, 0, r0, b, a, true);
    c.closePath();
    c.restore();
    c.fillStyle = col;
    c.fill();
  }
  const RINGS = [
      [112, 132, '#a98c56'],
      [135, 168, '#d9bf86'],
      [174, 200, '#bfa36a']
    ],
    LIES = -15 * DEG;
  const BODY = {
    venus: (c, q) =>
      ball(c, 100, q.col, () => {
        band(c, -70, -48, 14, '#f3dcb0');
        band(c, -22, -2, 20, q.sea);
        band(c, 28, 44, 16, '#f3dcb0');
        band(c, 62, 84, 12, q.sea);
        disc(c, 44, 30, 4, 4, '#7a4a26'); // a beauty spot
      }),
    mars: (c, q) =>
      ball(c, 80, q.col, () => {
        disc(c, -36, 34, 44, 20, q.sea, 0.3);
        disc(c, 46, 6, 22, 30, q.sea, 0.5);
        strand(c, 4, '#7d3019', -20, 58, 18, 48, 50, 56);
        disc(c, 10, -82, 40, 15, '#f2e6d4', 0.1);
      }),
    mercury: (c, q) =>
      ball(c, 62, q.col, () => {
        for (const [x, y, r] of [[-34, 26, 13], [30, 34, 10], [6, -46, 9], [44, -18, 7], [-52, -8, 6], [4, 44, 5]]) {
          disc(c, x, y, r, r * 0.9, q.sea);
          disc(c, x + r * 0.18, y + r * 0.2, r * 0.78, r * 0.7, mix(q.sea, INK, 0.2));
        }
      }),
    jupiter: (c, q) =>
      ball(c, 130, q.col, () => {
        band(c, -122, -96, 8, '#a87a56');
        band(c, -76, -56, 8, q.sea);
        band(c, -8, 18, 9, '#a5663f');
        band(c, 18, 32, 9, '#efd9b6');
        band(c, 74, 88, 7, q.sea);
        band(c, 104, 140, 6, '#a87a56');
        disc(c, 66, 46, 30, 19, '#efd9b6');
        disc(c, 66, 46, 24, 14, '#b9482c');
      }),
    saturn: (c, q) => {
      for (const [a, b, col] of RINGS) hoop(c, a, b, 0.3, LIES, false, mix(col, '#1d1a26', 0.12));
      ball(c, 95, q.col, () => {
        band(c, -84, -66, 9, q.sea);
        band(c, 2, 12, 9, '#f0dfb2');
        band(c, 78, 100, 8, q.sea);
      });
    },
    uranus: (c, q) => {
      hoop(c, 158, 165, 0.16, 82 * DEG, false, '#dcebe4');
      ball(c, 95, q.col, () => {
        disc(c, 84, -10, 34, 80, '#c6e6df', 0.1);
        disc(c, -76, 20, 24, 60, q.sea, 0.14);
      });
    },
    neptune: (c, q) =>
      ball(c, 92, q.col, () => {
        band(c, -70, -58, 10, '#5f8dc2');
        band(c, 52, 74, 12, q.sea);
        disc(c, 48, 32, 18, 9, '#2c4c7c', -0.1);
        strand(c, 5, '#dfeaf0', -58, -38, -40, -45, -18, -42);
        strand(c, 4, '#dfeaf0', 30, 18, 46, 14, 62, 19);
      }),
    sun: (c, q) => {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU + 0.1,
          l = [168, 154, 162][i % 3],
          b = a + (i % 2 ? 0.03 : -0.03);
        c.beginPath();
        c.moveTo(Math.cos(a - 0.13) * 120, Math.sin(a - 0.13) * 120);
        c.lineTo(Math.cos(b) * l, Math.sin(b) * l);
        c.lineTo(Math.cos(a + 0.13) * 120, Math.sin(a + 0.13) * 120);
        c.fillStyle = i % 2 ? '#e8952a' : '#f0a83a';
        c.fill();
      }
      ball(c, 126, q.col, () => {
        disc(c, -60, 74, 26, 12, q.sea, 0.4);
        disc(c, 76, 34, 14, 22, q.sea, 0.3);
        disc(c, 26, -96, 30, 10, q.sea, 0.1);
      });
    },
    earth: (c, q) =>
      ball(c, 110, q.col, () => {
        disc(c, -56, -56, 44, 26, q.sea, -0.4);
        disc(c, 58, 22, 30, 44, q.sea, 0.3);
        disc(c, -40, 60, 24, 32, q.sea, 0.4);
        strand(c, 9, '#eef3ea', -84, -16, -40, -28, 6, -20);
        strand(c, 8, '#eef3ea', 0, 78, 34, 70, 72, 76);
      })
  };
  // what is in front of its face
  const OVER = {
    saturn: c => RINGS.forEach(([a, b, col]) => hoop(c, a, b, 0.3, LIES, true, col)),
    uranus: c => hoop(c, 158, 165, 0.16, 82 * DEG, true, '#eef5ec')
  };
  // Each is painted once for every size, and kept. how: '' it, 'over', 'dark' switched off
  const kept = TE.lost.keep(new Map());
  function once(id, how, z) {
    const key = [id, how, z.toFixed(2)].join();
    let s = kept.get(key);
    if (s) return s;
    if (kept.size > 24) kept.clear();
    const R = Math.ceil(((LOOK[id].ring || LOOK[id].size * 100) + 3) * z),
      cv = Object.assign(document.createElement('canvas'), { width: R * 2, height: R * 2 }),
      c = cv.getContext('2d');
    c.translate(R, R);
    c.scale(z, z);
    (how === 'over' ? OVER : BODY)[id](c, LOOK[id]);
    s = { cv, x: -R, y: -R, key };
    if (how === 'dark') s = unlit(s);
    kept.set(key, s);
    return s;
  }
  // It has switched itself off.
  function unlit(q) {
    let s = kept.get(q.key + 'off');
    if (s) return s;
    const cv = Object.assign(document.createElement('canvas'), { width: q.cv.width, height: q.cv.height }),
      c = cv.getContext('2d');
    c.drawImage(q.cv, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(20,46,58,.86)';
    c.fillRect(0, 0, cv.width, cv.height);
    kept.set(q.key + 'off', (s = { cv, x: q.x, y: q.y }));
    return s;
  }
  // n: 0 shut, 1 nearly, 2 as far open as it ever is. dark: it has switched itself off, and its lids with it
  function eye(c, q, s, n, dark) {
    const [x, y, w, turn] = q.eyes[s],
      out = s === 'l' ? -1 : 1,
      line = n ? (n === 1 ? q.low * w : 0) + 1 : w * 0.46,
      hang = (n ? q.hang : 0.16) * w * 0.8 + 0.5,
      [col, ink] = dark ? ['#1b3a44', '#48656c'] : q.lid;
    c.save();
    c.translate(x, y);
    c.rotate(turn * DEG);
    if (n) disc(c, 0, q.ball[0] * w, w, q.ball[1] * w, dark ? '#efe9cf' : EYE);
    c.beginPath();
    c.moveTo(-w * 1.14, line);
    c.bezierCurveTo(-w * 1.1, -w * 1.02, w * 1.1, -w * 1.02, w * 1.14, line);
    c.quadraticCurveTo(0, line + hang * 2, -w * 1.14, line);
    c.fillStyle = col;
    c.fill();
    strand(c, w * 0.13, ink, -w * 1.14, line, 0, line + hang * 2, w * 1.14, line);
    if (q.lash && !dark) for (const [a, b, d] of [[0.72, 0.42, 0.3], [0.94, 0.5, 0.06], [1.1, 0.4, -0.22]]) strand(c, w * 0.12, ink, out * w * a, line + 1, out * w * (a + b), line + w * d);
    if (q.brow && !dark) strand(c, w * 0.26, q.brow[0], -w * 1.05, -w * (q.brow[1] - out * q.brow[2]), 0, -w * (q.brow[1] + 0.16), w * 1.05, -w * (q.brow[1] + out * q.brow[2]));
    c.restore();
  }

  /* ---------- all of it ---------- */
  const NTH = { shut: 0, low: 1, half: 2 };
  // Where one of its moons is just now: [across, down, is it in front], in hundredths of the Moon's radius.
  function round(q, t) {
    const a = ((q.at || 0) + t / (q.secs || 60)) * TAU,
      x = Math.cos(a) * q.r,
      y = Math.sin(a) * q.r * q.flat,
      k = (q.tilt || 0) * DEG;
    return [x * Math.cos(k) - y * Math.sin(k), x * Math.sin(k) + y * Math.cos(k), Math.sin(a) > 0];
  }
  // One of them, by itself.
  function small(c, id, i, x, y, r, dpr) {
    const name = 'planet.' + id + '.moon.',
      n = name + (i + (there(id) && TE.sheets.has(name + 0) ? 0 : 1)),
      q = there(id) && TE.sheets.has(n) && TE.sheets.cut(n, (r * dpr) / 100, 0, 1);
    if (q) return TE.paperPond.put(c, q, x, y, dpr);
    const z = (((LOOK[id].moons || [])[i] || {}).size || 7) * r * 0.01;
    disc(c, x, y, z, z, '#8d8272');
    disc(c, x + z * 0.16, y - z * 0.16, z * 0.82, z * 0.82, '#d9cdb2');
  }
  function draw(c, id, x, y, r, o = {}) {
    const q = LOOK[id],
      q0 = q;
    if (!q) return false;
    const m = c.getTransform(),
      dpr = o.dpr || Math.hypot(m.a, m.b) || 1;
    if (id === 'moon') return her(c, x, y, r, dpr, o);
    const cut = there(id),
      F = numbers(id),
      z = (r * dpr) / 100,
      act = o.act || '',
      turn = o.turn || 0,
      put = s => (s && TE.paperPond.put(c, s, 0, 0, dpr), true),
      lay = (name, n = 0, k = 1) => TE.sheets.has(name) && put(TE.sheets.cut(name, z * k, n, 1)),
      own = (name, n) => cut && lay('planet.' + id + name, n),
      moons = (o.moons && F.moons) || [],
      goes = front =>
        moons.forEach((q, i) => {
          const [a, b, near] = round(q, o.t || 0);
          if ((near && !q0.behind) === front) small(c, id, i, (a * r) / 100, (b * r) / 100, r, dpr);
        });
    c.save();
    c.translate(x, y);
    goes(false);
    if (turn) c.rotate(turn);
    const back = act === 'back';
    if (act === 'off') put(cut ? unlit(TE.sheets.cut('planet.' + id, z, 0, 1)) : once(id, 'dark', z));
    else if (!(back && own('.back')) && !own('')) put(once(id, '', z));
    if (!back && !o.bare) {
      ['l', 'r'].forEach((s, i) => {
        const lid = (typeof o.lid === 'string' && o.lid) || (o.lid && o.lid[s]) || 'half',
          n = NTH[lid],
          lies = F.eyes[s][3],
          k = turn + (Math.abs(lies) > 45 ? lies * DEG : 0), // whoever lies on his side still looks at what there is to be seen, and not beside it
          [a, b] = (o.look && o.look[i]) || [-0.6, 0.5];
        if (act === 'off' || !own('.eye.' + s, n)) {
          c.save();
          c.scale(r / 100, r / 100);
          eye(c, cut ? { ...F, lid: q.lid } : q, s, n, act === 'off');
          c.restore();
        }
        TE.paperPond.stare(c, 0, 0, r, F, s, lid, k ? [a * Math.cos(k) + b * Math.sin(k), b * Math.cos(k) - a * Math.sin(k)] : [a, b]);
      });
      if (act !== 'off' && !own('.mouth', o.mouth ? 1 : 0)) {
        c.save();
        c.scale(r / 100, r / 100);
        const [a, b, d, e, f, g] = q.mouth;
        if (o.mouth) disc(c, d, e, 8 * q.size, 10 * q.size, '#3a2a1c', 0.1);
        else strand(c, 4.4 * Math.sqrt(q.size), mix(q.lid[1], '#1c1410', 0.2), a, b, d, e, f, g);
        c.restore();
      }
    }
    if (act !== 'off' && !(o.bare && id === 'sun') && !own('.over') && OVER[id] && !cut) put(once(id, 'over', z)); // without a face there is nothing for the glasses to sit on
    if (turn) c.rotate(-turn);
    if (act === 'lamp' && id !== 'sun') lay('moon.lamp', 0, q.size) || shade(c, r * q.size);
    if (act === 'cloud') {
      c.translate(0, (o.down || 0) * r * q.size);
      lay('moon.cloud', 0, q.size) || cloud(c, r * q.size);
      c.translate(0, -(o.down || 0) * r * q.size);
    }
    goes(true);
    c.restore();
    return true;
  }
  // The Moon, for whoever wants all of them in a row.
  function her(c, x, y, r, dpr, o) {
    const lid = typeof o.lid === 'string' ? o.lid : 'half',
      [l, right] = o.look || [[-0.9, 0.8], [-0.9, 0.8]];
    if (TE.paperPond.whole(c, x, y, r, dpr, { l: lid, r: lid }, { l, r: right }, o.mouth || 0, o.bare)) return true;
    c.drawImage(TE.backdrop.moonSprite(), x - r * 1.064, y - r * 1.064, r * 2.128, r * 2.128);
    if (o.bare) return true;
    hers(c, x, y, r, lid, l, right);
    return true;
  }
  // The eyes she had before she was of paper.
  function hers(c, x, y, r, lid = 'half', l = [-0.9, 0.8], right = l) {
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    [[-27, l], [14, right]].forEach(([a, [u, v]]) => {
      if (lid === 'shut') return strand(c, 3.5, '#7d6d45', a - 10, -28, a, -22, a + 10, -28);
      disc(c, a, -28, 10, 10, '#fffef6');
      disc(c, a + u * 4, -28 + v * 4, 5, 5, '#3a3220');
    });
    c.restore();
  }
  function shade(c, r) {
    c.beginPath();
    c.moveTo(-r * 0.62, -r * 1.25);
    c.lineTo(r * 0.62, -r * 1.25);
    c.lineTo(r * 1.12, -r * 0.34);
    c.quadraticCurveTo(0, -r * 0.14, -r * 1.12, -r * 0.34);
    c.closePath();
    c.fillStyle = '#cf8140';
    c.fill();
    strand(c, r * 0.09, '#8f4f1e', -r * 1.1, -r * 0.36, 0, -r * 0.16, r * 1.1, -r * 0.36);
  }
  function cloud(c, r) {
    for (const [x, y, a, b, col] of [[-0.5, 0.3, 0.9, 0.34, '#a9bdb8'], [0.5, 0.2, 0.8, 0.36, '#c1d0c6'], [0, 0.55, 1.4, 0.32, '#d6dfcf']]) disc(c, x * r, y * r, a * r, b * r, col);
  }
  // For the water and the like: it, without a face and without anything that goes round it. Says no if it is the Moon, for whoever has always had her from backdrop.js.
  const plain = (c, x, y, r) => {
    const id = up();
    return id !== 'moon' && (!id || draw(c, id, x, y, r, { bare: 1 }));
  };
  // As a picture of its own with its eyes shut, for your stomach. half: how much of the picture is its radius
  let inside = null;
  TE.lost.on(() => (inside = null));
  function asleep(id) {
    const key = id + there(id);
    if (inside && inside.key === key) return inside;
    const cv = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    draw(cv.getContext('2d'), id, 128, 128, 110 / size(id), { dpr: 1, lid: 'shut' });
    return (inside = { key, cv, half: 110 / 256 });
  }

  /* ---------- over the pond ---------- */
  // How it comes. k: 0 to 1 over secs. Gives back how far it is from where it is going to be, [across, down] in widths of the pond, and how it looks there (draw).
  // q: x, y: where it is going to be, r: how large it is, high: how far down the sky goes, all in widths as well
  const out = t => 1 - Math.pow(1 - t, 3),
    part = (k, a, b) => clamp((k - a) / (b - a));
  const COMES = {
    // She does not hurry. She lets you look.
    venus: { secs: 4, at: (k, q) => [-(q.x + q.r * 1.3) * (1 - soft(out(k))), Math.sin(k * Math.PI) * -0.03, { turn: 0.1 * Math.sin(k * 5) * (1 - k), lid: k < 0.86 ? 'low' : 'half' }] },
    // It comes in like somebody who parks badly.
    mars: {
      secs: 2,
      at: (k, q) => {
        const a = part(k, 0, 0.24),
          b = part(k, 0.24, 1);
        return [(1 - q.x + q.r * 2) * (1 - a), 0, { turn: a < 1 ? -0.3 : -0.22 * Math.cos(b * 22) * Math.pow(1 - b, 3), lid: b > 0.3 && b < 0.42 ? 'low' : 'half' }];
      }
    },
    // It is past before it has seen where it was going.
    mercury: {
      secs: 2.6,
      at: (k, q) => {
        const a = part(k, 0, 0.3),
          b = part(k, 0.52, 0.86),
          far = Math.min(0.3, 1 - q.x + q.r * 0.2);
        return [a < 1 ? lerp(-(q.x + q.r * 2), far, a) : far * (1 - out(b)), 0.012 * Math.sin(b * Math.PI), { lid: k > 0.34 && k < 0.42 ? 'shut' : 'half', turn: a < 1 ? 0.16 : -0.1 * Math.sin(b * Math.PI) }];
      }
    },
    // Three shoves, because there is not enough room.
    jupiter: {
      secs: 4,
      at: (k, q) => {
        const go = 0.42 * out(part(k, 0, 0.27)) + 0.32 * out(part(k, 0.32, 0.6)) + 0.26 * out(part(k, 0.66, 1));
        return [(1 - q.x + q.r * 1.8) * (1 - go), 0, { turn: 0.05 * Math.sin(k * 30) * (1 - k), lid: k > 0.9 && k < 0.95 ? 'low' : 'half' }];
      }
    },
    // It is let down from above, like a chandelier.
    saturn: { secs: 3.8, at: (k, q) => [0, -(q.y + q.r * 2.4) * (1 - out(k)), { turn: 0.16 * Math.sin(k * 9) * Math.pow(1 - k, 1.4), lid: k < 0.8 ? 'low' : 'half' }] },
    // It has not got up for this.
    uranus: {
      secs: 3.8,
      at: (k, q) => {
        const far = (q.x + q.r * 2) * (1 - out(k));
        return [-far, 0, { turn: -far / q.r, lid: k < 0.9 ? 'low' : 'half' }];
      }
    },
    // Half of it, to see whether it is all right. Then a little less. Then all of it.
    neptune: {
      secs: 4,
      at: (k, q) => {
        const all = 1 - q.x + q.r * 1.8,
          see = all - q.r * 1.7,
          less = see + q.r * 0.7;
        return [k < 0.64 ? lerp(all, see, soft(part(k, 0, 0.26))) + (less - see) * soft(part(k, 0.44, 0.58)) : less * (1 - soft(part(k, 0.66, 1))), 0, { lid: (k > 0.3 && k < 0.36) || (k > 0.42 && k < 0.66) ? 'low' : 'half' }];
      }
    },
    // It rises. It has done that before.
    sun: { secs: 4, at: (k, q) => [0, (q.high - q.y + q.r * 1.3) * (1 - soft(k * 0.6 + out(k) * 0.4)), { lid: k < 0.7 ? 'shut' : k < 0.8 ? 'low' : 'half' }] }
  };
  // Somebody new. V.moon.up is there for as long as it is on its way, and its light only comes when it is nearly there (lit).
  function arrive(V, id) {
    V.moon.gone = false;
    if (!COMES[id] || V.calm) return;
    V.moon.up = { t: 0, id, secs: COMES[id].secs, far: true, lit: false };
    TE.audio.sfx('comes', { id });
  }
  let was; // what was in the sky the last time anybody looked
  function step(V, dt) {
    const s = S();
    if (!s || !TE.game.meal) return;
    const id = up(),
      next = TE.game.upNext(),
      busy = TE.finale && TE.finale.on;
    if (id && id !== 'moon') want(id);
    else if (!id && next && !busy && !TE.game.dark()) want(next.id); // the sky is empty, and the next one is on its way
    if (!id && s.course > 1) want(eaten(), 'belly');
    if (was === '' && id && id !== 'moon' && !busy && !s.flags.egg) arrive(V, id);
    if (!busy) was = id;
    const q = V.moon.up;
    if (!q) return;
    q.t += dt;
    q.lit = q.t > q.secs * 0.8;
    if (q.id === 'mars' && !q.hit && q.t > q.secs * 0.24) (q.hit = 1), (V.shake = 0.5);
    if (q.t >= q.secs || q.id !== id) V.moon.up = null;
  }
  // How far it is from its place: [across, down] in pixels, and how it looks on the way.
  function way(V, W, H, U) {
    const q = V.moon.up;
    if (!q || !COMES[q.id]) return [0, 0, {}];
    const [a, b, how] = COMES[q.id].at(clamp(q.t / q.secs), { x: V.moon.x, y: (V.moon.y * H) / W, r: (V.moon.r * U * size(q.id)) / W, high: (V.hz * H) / W });
    return [a * W, b * W, how];
  }
  // Says no if it is the Moon, who looks after herself.
  function hang(c, V, W, H, U) {
    const id = up();
    if (!id || id === 'moon') return id === '';
    const P = TE.paperPond,
      [dx, dy, how] = way(V, W, H, U),
      x = V.moon.x * W + dx,
      y = V.moon.y * H + dy,
      r = V.moon.r * U,
      act = V.moon.up ? '' : V.moon.act,
      at = P.follow(V, x, y, r, numbers(id).eyes),
      // behind the clouds: every now and then they are taken down a bit, to see whether you are still looking. While they move its eyes are shut
      peek = act === 'cloud' && !V.calm ? (V.t % 7.4) - 1 : -1,
      moves = (peek > -0.05 && peek < 0.3) || (peek > 1.85 && peek < 2.16);
    if (act === 'cloud' || act === 'lamp') TE.sheets.want('moon-acts'); // what the Moon hid behind
    if (act === 'lamp' && id === 'sun') shining(c, V, x, y, r);
    return draw(c, id, x, y, r, {
      look: [at.l, at.r],
      lid: moves ? 'shut' : P.blinks(V, act === 'off' ? 2.6 : id === 'mercury' ? 2.9 : 4.6) || how.lid || 'half',
      act,
      turn: how.turn,
      down: act === 'cloud' ? 0.1 + 0.55 * soft(clamp(peek / 0.3)) * (1 - soft(clamp((peek - 1.9) / 0.24))) : 0,
      moons: act !== 'off',
      t: V.calm ? 0 : V.t
    });
  }
  // The Sun has turned itself up: more of it comes out at the sides.
  function shining(c, V, x, y, r) {
    const t = V.calm ? 0 : V.t;
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + 0.2 + Math.sin(i * 7) * 0.05,
        l = r * (1.98 + 0.16 * Math.sin(i * 5.1) + 0.1 * Math.sin(t * 2.4 + i * 2));
      c.beginPath();
      c.moveTo(Math.cos(a - 0.07) * r, Math.sin(a - 0.07) * r);
      c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      c.lineTo(Math.cos(a + 0.07) * r, Math.sin(a + 0.07) * r);
      c.fillStyle = i % 2 ? '#f6cf6a' : '#f0b23c';
      c.fill();
    }
    c.restore();
  }
  TE.planets = {
    ...{ LOOK, now, up, eaten, draw, hers, small, round, plain, asleep, hang, way, step, want, size, reach, numbers, there },
    light: (id = up()) => (LOOK[id] || LOOK.moon).light || null,
    halo: (id = up()) => (LOOK[id] || LOOK.moon).halo,
    col: (id = up()) => (LOOK[id] || LOOK.moon).col
  };
  if (TE.sheets) for (const id in LOOK) TE.sheets.seldom('planet-' + id);
})(window);
