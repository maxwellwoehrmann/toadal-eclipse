/* Toadal Eclipse: the places.
   A pond is painted in layers: sky, far shapes, near shapes, water, and a dark frame of plants at the front.
   The still layers are painted to an off-screen canvas about once a second as the light changes; only the moon,
   stars, clouds, glints and swaying plants are drawn every frame. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, oval, line, mix, alpha, seeded, TAU } = TE.draw;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- light through the day: 0 dawn, .25 noon, .5 dusk, .75 midnight ---------- */
  // ART[pond] = { light: four moods, far(c,w,hz,u,L): everything beyond the water, and optionally
  //   water(c,w,h,hz,u,L): what is below the horizon, front(c,w,h,u,L,t): the dark frame nearest us,
  //   pad(c,x,y,r,o): what a toad sits on, extra(c,w,h,hz,u,L,t): something small that moves, behind the toads,
  //   swim(c,w,h,hz,u,L,t): somebody who swims about in front of the far row of toads and behind the rest,
  //   pool(c,w,h,hz,u): the outline of the water, where it does not go all the way to the edges,
  //   stands(c,w,h,hz,u,L): what sticks out of the water, which keeps still when the water does not }
  const ART = {
    garden: {
      light: {
        dawn: {
          sky: ['#6fb3b8', '#c9dcb8', '#ffe2b0'],
          far: '#a9c0a4',
          mid: '#6d9c86',
          near: '#2f6a5c',
          water: ['#e9d3a4', '#5fa596', '#174f50'],
          frame: '#12403a',
          glow: '#fff0c4',
          shade: 0
        },
        noon: {
          sky: ['#4fa9cf', '#a6dbdc', '#fff0bf'],
          far: '#a9d09a',
          mid: '#6fae63',
          near: '#2f7546',
          water: ['#d3ebc0', '#3f9f9c', '#125565'],
          frame: '#0e4538',
          glow: '#fff3bd',
          shade: 0
        },
        dusk: {
          sky: ['#2b7a86', '#f0a583', '#ffd79a'],
          far: '#c98f7c',
          mid: '#7a7468',
          near: '#2a5450',
          water: ['#ffc592', '#5a8a80', '#10434a'],
          frame: '#0b3033',
          glow: '#ffe6b0',
          shade: 0.06
        },
        night: {
          sky: ['#0a2c3d', '#17525c', '#4b9384'],
          far: '#337370',
          mid: '#1f5656',
          near: '#113c3e',
          water: ['#6bb09c', '#1b5558', '#072a30'],
          frame: '#042025',
          glow: '#f3f7d8',
          shade: 0.3
        }
      }
    }
  };
  // What somebody has been playing with (answers.js). The painters ask here: which lights are on (1), off (0), or as the hour has
  // it (undefined); how flat a cloud is, [across, up]; and anything else a pond has that moves when it is touched.
  // still: change it, and the still picture is painted again.
  const touched = { still: 0, lamps: [], clouds: [] };
  const ORDER = ['dawn', 'noon', 'dusk', 'night'];
  function lightAt(pond, time) {
    const set = TE.paperPond.paints(pond) || (ART[pond] || ART.garden).light,
      p = (((time % 1) + 1) % 1) * 4,
      i = Math.floor(p) % 4;
    let k = p - Math.floor(p);
    k = clamp((k - 0.28) / 0.44, 0, 1);
    k = k * k * (3 - 2 * k); // hold each mood, then cross over
    return {
      ...between(set[ORDER[i]], set[ORDER[(i + 1) % 4]], k),
      pond,
      dawn: i === 0 ? 1 - k : i === 3 ? k : 0,
      noon: i === 1 ? 1 - k : i === 0 ? k : 0,
      night: i === 3 ? 1 - k : i === 2 ? k : 0,
      dusk: i === 2 ? 1 - k : i === 1 ? k : 0
    };
  }
  // One light on its way to being another.
  function between(A, B, k) {
    const m = (a, b) => mix(a, b, k),
      n = q => lerp(A[q] || 0, B[q] || 0, k);
    return {
      pond: B.pond, // which one it is the light of
      sky: A.sky.map((v, j) => m(v, B.sky[j])),
      far: m(A.far, B.far),
      mid: m(A.mid, B.mid),
      near: m(A.near, B.near),
      water: A.water.map((v, j) => m(v, B.water[j])),
      frame: m(A.frame, B.frame),
      glow: m(A.glow, B.glow),
      shade: n('shade'),
      dawn: n('dawn'),
      noon: n('noon'),
      night: n('night'),
      dusk: n('dusk')
    };
  }

  /* ---------- shapes ---------- */
  function ridge(c, w, base, amp, seed, col, bumps, toY) {
    const r = seeded(seed),
      pts = [];
    for (let i = -1; i <= bumps + 1; i++) pts.push([(i / bumps) * w, base - amp * (0.25 + r() * 0.75)]);
    c.beginPath();
    smooth(c, pts, false);
    c.lineTo(w * 1.2, toY);
    c.lineTo(-w * 0.2, toY);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  // A line of round-topped trees. Lit from the upper right: each crown is a clump of rounds with a lighter shoulder.
  // tall(x): how high they may grow there, if somebody would like to see out.
  function trees(c, w, base, size, seed, col, light, n, tall) {
    const r = seeded(seed),
      set = [];
    for (let i = 0; i < n; i++) set.push([((i + r() * 0.9) / n) * w * 1.1 - w * 0.05, size * (0.6 + r() * 0.75), r()]);
    if (tall) for (const q of set) q[1] *= tall(q[0]);
    for (const [x, s, k] of set) {
      const lumps = [
        [-0.32, -0.46, 0.24],
        [0.3, -0.46, 0.25],
        [-0.16, -0.72, 0.27],
        [0.17, -0.74, 0.25],
        [0, -0.5, 0.34]
      ];
      c.fillStyle = col;
      c.fillRect(x - s * 0.05, base - s * 0.4, s * 0.1, s * 0.42);
      c.beginPath();
      for (const q of lumps) {
        const X = x + q[0] * s * (k > 0.5 ? 1 : -1),
          Y = base + q[1] * s;
        c.moveTo(X + q[2] * s, Y);
        c.arc(X, Y, q[2] * s, 0, TAU);
      }
      c.fill();
      c.save();
      c.clip();
      c.beginPath();
      for (const q of lumps) {
        const X = x + q[0] * s * (k > 0.5 ? 1 : -1) + s * 0.1,
          Y = base + q[1] * s - s * 0.1;
        c.moveTo(X + q[2] * s * 0.74, Y);
        c.arc(X, Y, q[2] * s * 0.74, 0, TAU);
      }
      c.fillStyle = alpha(light, 0.5);
      c.fill();
      c.restore();
    }
  }
  // The plants at the front can be moved by a finger (water.js). As each of them is painted it finds its own place in this list, leaves
  // word there of where it stands, and hears how far its tip has been pushed. Anywhere else nobody is listening, and nothing moves.
  let stems = null,
    nth = 0;
  const ALONE = { push: 0, bare: 0 };
  // x, y: its foot. h: how long. tip: how far to one side it ends. turn: 0 if it stands, PI if it hangs. wide: half its width.
  // is: what it is, if it is not a leaf (cattail, rose, wheel, steel, rubber, stones).
  function stem(x, y, h, tip, turn = 0, wide = 0, is = '') {
    if (!stems) return (stem.last = ALONE);
    const q = (stem.last = stems[nth] || (stems[nth] = { push: 0, v: 0, bare: 0 }));
    nth++;
    return Object.assign(q, { x, y, h, tip, turn, wide, is });
  }
  // What is bent over is not as tall.
  const stoop = (push, h) => (push * push * 0.45) / h;
  function cattail(c, x, y, h, lean, sway, col, head) {
    if (!h) return 0;
    const q = stem(x, y, h, lean + sway, 0, 0, head ? 'cattail' : ''),
      tip = lean + sway + q.push,
      tx = x + tip,
      ty = y - h + stoop(q.push, h);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * 0.2, y - h * 0.6, tx, ty);
    c.lineWidth = Math.max(1.6, h * 0.012);
    c.strokeStyle = col;
    c.lineCap = 'round';
    c.stroke();
    if (!head || q.bare > 0.98) return tip;
    const a = Math.atan2(h * 0.4, tx - (x + lean * 0.2 + (tx - x) * 0.3));
    c.save();
    c.translate(tx, ty);
    c.rotate(Math.PI / 2 - a);
    if (q.bare) c.scale(1 - q.bare, 1 - q.bare); // it burst, and this is the next one
    c.beginPath();
    c.roundRect(-h * 0.023, -h * 0.01, h * 0.046, h * 0.17, h * 0.023);
    c.fillStyle = head;
    c.fill();
    c.beginPath();
    c.roundRect(h * 0.004, h * 0.01, h * 0.01, h * 0.12, h * 0.005);
    c.fillStyle = 'rgba(255,225,180,.28)';
    c.fill();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -h * 0.05);
    c.lineWidth = Math.max(1, h * 0.008);
    c.strokeStyle = col;
    c.stroke();
    c.restore();
    return tip;
  }
  // Both of these say how far to one side of its foot the tip has ended up, for whoever wants to hang something on it.
  function blade(c, x, y, h, lean, sway, wd, col) {
    if (!h) return 0; // out of paper it may be that there is none (paper-pond.js)
    const { push } = stem(x, y, h, lean + sway),
      tip = lean + sway + push;
    c.beginPath();
    c.moveTo(x - wd / 2, y);
    c.quadraticCurveTo(x - wd * 0.3 + lean * 0.25, y - h * 0.55, x + tip, y - h + stoop(push, h));
    c.quadraticCurveTo(x + wd * 0.7 + lean * 0.25, y - h * 0.5, x + wd / 2, y);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    return tip;
  }
  function pad(c, x, y, r, L, o = {}) {
    if (TE.paperPond.pad(c, x, y, r, o)) return;
    const ry = r * 0.34,
      notch = o.notch === undefined ? -0.5 : o.notch;
    c.beginPath();
    c.ellipse(x, y + r * 0.07, r * 1.04, ry * 1.06, 0, 0, TAU);
    c.fillStyle = 'rgba(3,30,32,.32)';
    c.fill();
    const shape = (k, dy) => {
      c.beginPath();
      c.moveTo(x + Math.cos(notch) * r * 0.12, y + dy + Math.sin(notch) * ry * 0.12);
      c.ellipse(x, y + dy, r * k, ry * k, 0, notch + 0.17, notch - 0.17 + TAU);
      c.closePath();
    };
    shape(1, r * 0.035);
    c.fillStyle = o.rim || '#2c6b3a';
    c.fill();
    shape(1, 0);
    const g = c.createLinearGradient(x - r, y, x + r, y - ry);
    g.addColorStop(0, o.dark || '#3f8d45');
    g.addColorStop(1, o.light || '#93c95a');
    c.fillStyle = g;
    c.fill();
    c.save();
    shape(0.97, 0);
    c.clip();
    c.lineWidth = Math.max(0.8, r * 0.014);
    c.strokeStyle = 'rgba(235,255,190,.34)';
    for (let i = 0; i < 9; i++) {
      const a = notch + 0.4 + (i * (TAU - 0.8)) / 8;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * ry);
      c.stroke();
    }
    c.restore();
  }
  function lotus(c, x, y, s, open = 1) {
    for (const [n, k, col] of [
      [7, 1, '#e98aa6'],
      [5, 0.78, '#f7b3c4'],
      [3, 0.5, '#ffe0e6']
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - 0.5) * 2.5 * open;
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(-s * 0.26 * k, -s * 0.3 * k, -s * 0.16 * k, -s * 0.8 * k, 0, -s * k);
        c.bezierCurveTo(s * 0.16 * k, -s * 0.8 * k, s * 0.26 * k, -s * 0.3 * k, 0, 0);
        c.fillStyle = col;
        c.fill();
        c.restore();
      }
    oval(c, x, y - s * 0.14, s * 0.13, s * 0.09);
    c.fillStyle = '#ffd45e';
    c.fill();
  }

  // The Moon. The old story sees a toad in its grey seas, so there is one, if you look.
  let moonArt = null;
  TE.lost.on(() => (moonArt = null));
  function moonSprite() {
    if (TE.paperPond.moonSprite()) return TE.paperPond.moonSprite();
    if (moonArt) return moonArt;
    const S = 512,
      cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const c = cv.getContext('2d');
    c.translate(S / 2, S / 2);
    const R = S * 0.47;
    oval(c, 0, 0, R, R);
    const g = c.createRadialGradient(R * 0.3, -R * 0.35, R * 0.1, 0, 0, R * 1.05);
    g.addColorStop(0, '#fffdee');
    g.addColorStop(0.6, '#f7efcf');
    g.addColorStop(1, '#dccfa4');
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(176,160,120,.42)';
    const s = R / 100;
    c.beginPath();
    smooth(
      c,
      [
        [-52, 22],
        [-56, -4],
        [-40, -24],
        [-30, -40],
        [-16, -34],
        [2, -36],
        [14, -46],
        [26, -36],
        [36, -18],
        [52, 0],
        [50, 26],
        [30, 42],
        [0, 46],
        [-32, 40]
      ].map(p => [p[0] * s, p[1] * s])
    );
    c.fill();
    for (const p of [
      [-58, 40, 17, 9, 0.5],
      [58, 38, 16, 9, -0.5],
      [-30, 58, 12, 7, 0],
      [26, 60, 13, 7, 0.1]
    ]) {
      oval(c, p[0] * s, p[1] * s, p[2] * s, p[3] * s, p[4]);
      c.fill();
    }
    c.fillStyle = 'rgba(255,250,225,.75)';
    oval(c, -27 * s, -26 * s, 7 * s, 7 * s);
    c.fill();
    oval(c, 14 * s, -30 * s, 7 * s, 7 * s);
    c.fill();
    const r = seeded(42);
    for (let i = 0; i < 20; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 90 * s,
        k = (2 + r() * 6) * s,
        x = Math.cos(a) * d,
        y = Math.sin(a) * d;
      oval(c, x, y, k, k * 0.92);
      c.fillStyle = 'rgba(160,145,108,.22)';
      c.fill();
      c.beginPath();
      c.arc(x, y, k, 0.4, 2.6);
      c.lineWidth = 1.4 * s;
      c.strokeStyle = 'rgba(255,252,235,.6)';
      c.stroke();
    }
    c.restore();
    return (moonArt = cv);
  }

  ART.garden.far = function (c, w, hz, u, L) {
    ridge(c, w, hz, u * 0.2, 5, mix(L.far, L.sky[2], 0.35), 5, hz + 4);
    ridge(c, w, hz, u * 0.13, 9, L.far, 7, hz + 4);
    trees(c, w, hz + 1, u * 0.17, 3, mix(L.mid, L.far, 0.45), mix(L.far, L.glow, 0.25), 13);
    // a house at the bottom of the garden, with one lit window
    const x = w * 0.2,
      y = hz - u * 0.02,
      s = u * 0.14;
    c.fillStyle = mix(L.mid, L.near, 0.4);
    c.fillRect(x - s * 0.5, y - s * 0.6, s, s * 0.62);
    c.beginPath();
    c.moveTo(x - s * 0.64, y - s * 0.56);
    c.lineTo(x, y - s * 1.05);
    c.lineTo(x + s * 0.64, y - s * 0.56);
    c.closePath();
    c.fillStyle = L.near;
    c.fill();
    c.fillRect(x + s * 0.22, y - s * 1.06, s * 0.14, s * 0.3);
    for (const i of [0, 1]) {
      const lamp = touched.lamps[i],
        on = lamp === undefined ? L.night > 0.3 || L.dusk > 0.4 : lamp;
      c.fillStyle = on ? '#ffd779' : lamp === 0 ? mix(L.near, L.mid, 0.12) : mix(L.far, L.glow, 0.5);
      c.fillRect(x + s * (i ? 0.1 : -0.28), y - s * 0.42, s * 0.2, s * 0.2);
    }
    trees(c, w, hz + 2, u * 0.13, 21, L.mid, mix(L.mid, L.glow, 0.28), 15, q => (Math.abs(q - x) < s * 0.62 ? 0.42 : 1));
  };

  /* ---------- the painter ---------- */
  function create() {
    const still = document.createElement('canvas');
    let key = '',
      stamp = -9,
      lit = '';
    const clouds = [
      [0.12, 0.2, 0.2, 5],
      [0.52, 0.12, 0.15, 9],
      [0.8, 0.34, 0.17, 14],
      [0.33, 0.4, 0.12, 19]
    ];
    const stars = (() => {
      const r = seeded(77),
        a = [];
      for (let i = 0; i < 230; i++) a.push([r(), r() * 0.92, 0.5 + r() * 1.2, r() * TAU]);
      return a;
    })();
    // stars are round, and there may be a good many, so they are all the same small picture
    const round = document.createElement('canvas');
    round.width = round.height = 12;
    const dot = round.getContext('2d');
    dot.arc(6, 6, 5.5, 0, TAU);
    dot.fillStyle = '#fffbe6';
    dot.fill();
    let lost = TE.lost.n; // how often all pictures have gone (lost.js)
    function afresh() {
      lost = TE.lost.n;
      dot.fill();
      key = seenAt = where = '';
      trip = null;
    }
    let L = lightAt('garden', 0.45),
      goal = L, // what the still picture is painted in, which on a journey is where it is going
      hour = null,
      trip = null,
      last = null,
      size = '',
      slid = -9; // when it last changed size
    const melt = document.createElement('canvas');
    // The picture can keep other hours than the rules do: between two lives it is night, whatever the clock says.
    // travel(time, ms) goes there, by fading one still picture into the next. travel(null, ms) goes back to the real time.
    function travel(time, ms = 0) {
      hour = time;
      trip = { secs: ms / 1000, now: null, t: 0, k: 0, step: 0, half: !!(trip && trip.now) }; // half: it was still on its way somewhere else
    }
    // The picture to stamp in this frame. On a journey that is the one that was, with the one to come laid over it a little more
    // strongly each time. The light everybody else stands in gets there in twelve steps, as each step means painting them again.
    function under(s) {
      if (!trip) return still;
      const p = trip.secs > 0 ? clamp((s.t - trip.t) / trip.secs, 0, 1) : 1,
        k = p * p * (3 - 2 * p),
        step = Math.round(k * 12);
      if (p >= 1) {
        L = goal;
        trip = null;
        return still;
      }
      if (k - trip.k > 0.02) {
        const q = melt.getContext('2d');
        q.globalAlpha = (k - trip.k) / (1 - trip.k);
        q.drawImage(still, 0, 0, melt.width, melt.height);
        trip.k = k;
      }
      if (step !== trip.step) {
        trip.step = step;
        trip.now = between(trip.from, goal, step / 12);
      }
      L = trip.now;
      return melt;
    }

    function paintStill(w, h, dpr, s) {
      still.width = Math.ceil(w * dpr);
      still.height = Math.ceil(h * dpr);
      still.horizon = s.horizon;
      const c = still.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const hz = s.horizon * h,
        u = Math.min(w, h * 1.15);
      let g = c.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, L.sky[0]);
      g.addColorStop(0.62, L.sky[1]);
      g.addColorStop(1, L.sky[2]);
      c.fillStyle = g;
      c.fillRect(0, 0, w, hz + 2);
      const mx = s.moon.x * w,
        my = s.moon.y * h;
      if (!away(s)) {
        const glow = lentTo(L.glow);
        g = c.createRadialGradient(mx, my, 0, mx, my, u * 0.62);
        g.addColorStop(0, alpha(glow, 0.55));
        g.addColorStop(0.3, alpha(glow, 0.2));
        g.addColorStop(1, alpha(glow, 0));
        c.fillStyle = g;
        c.fillRect(0, 0, w, hz + 2);
      }
      const A = ART[s.pond] || ART.garden,
        far = A.far || ART.garden.far;
      far(c, w, hz, u, L);
      if (A.water) A.water(c, w, h, hz, u, L);
      else lake(c, w, h, hz, u, far);
      if (s.water) shade(c, w, h, s); // in the pond it is part of the picture, and only the water gets it
    }
    // It is not there, or still on its way. And whoever is there now lends the light a little of his own colour (planets.js).
    const away = s => !!s.moon.gone || (!!s.moon.up && !s.moon.up.lit),
      lentTo = col => {
        const light = TE.planets.light();
        return light ? mix(col, light[0], light[1]) : col;
      };
    function lake(c, w, h, hz, u, far) {
      let g;
      // water, with the far bank lying in it upside down
      g = c.createLinearGradient(0, hz, 0, h);
      g.addColorStop(0, L.water[0]);
      g.addColorStop(0.16, mix(L.water[0], L.water[1], 0.55));
      g.addColorStop(0.46, L.water[1]);
      g.addColorStop(1, L.water[2]);
      c.fillStyle = g;
      c.fillRect(0, hz, w, h - hz);
      c.save();
      c.beginPath();
      c.rect(0, hz, w, h - hz);
      c.clip();
      c.translate(0, hz * 2);
      c.scale(1, -1);
      c.globalAlpha = 0.34;
      far(c, w, hz, u, L);
      c.restore();
      g = c.createLinearGradient(0, hz, 0, hz + (h - hz) * 0.5);
      g.addColorStop(0, alpha(L.water[0], 0.1));
      g.addColorStop(1, alpha(L.water[1], 0.9));
      c.fillStyle = g;
      c.fillRect(0, hz, w, h - hz);
      c.fillStyle = alpha(L.glow, 0.5);
      c.fillRect(0, hz - 0.6, w, 1.6);
      const r = seeded(13);
      for (let i = 0; i < 44; i++) {
        const k = Math.pow(r(), 1.5),
          y = hz + 3 + k * (h - hz),
          x = r() * w,
          len = u * (0.03 + k * 0.2) * (0.4 + r());
        c.beginPath();
        c.ellipse(x, y, len, 0.5 + k * 1.8, 0, 0, TAU);
        c.fillStyle = i % 3 ? alpha(L.water[0], 0.16) : alpha(L.water[2], 0.18);
        c.fill();
      }
      // grass where the water meets the bank
      for (let i = 0; i < w / 3.4; i++) {
        const x = i * 3.4 + r() * 3,
          hh = u * (0.012 + r() * 0.032) * (1.3 - Math.sin((x / w) * Math.PI) * 0.6);
        blade(c, x, hz + 2, hh, (r() - 0.5) * hh, 0, 2.6, r() > 0.5 ? L.near : mix(L.near, L.mid, 0.5));
      }
    }

    // s: { pond, time, horizon, moon:{x,y,r,gone,pull}, rain, t, dpr, stir, water, loose }
    // water: somebody else paints everything below the horizon (mirror.js), because it moves. It is given this picture to do it with.
    let made = 0;
    const name = (w, h, s) => [w, h, s.dpr, s.pond, s.horizon, s.moon.x, s.moon.y, away(s) || TE.planets.up(), !!s.water, touched.still].join();
    // loose: its size is changing all the time just now, and painting it anew takes longer than a frame. So there is a picture of how it was
    // and one of how it is going to be, loose.to, which is painted before anything moves. Both are stretched, and half-way there, loose.k, one
    // turns into the other.
    function stretched(c, w, h, s) {
      const to = { ...s, ...s.loose.to },
        k = name(to.width, to.height, to);
      if (k !== key) {
        melt.width = still.width;
        melt.height = still.height;
        melt.horizon = still.horizon;
        melt.getContext('2d').drawImage(still, 0, 0);
        paintStill(to.width, to.height, s.dpr, to);
        made++;
        key = k;
        size = k.split(',', 3).join();
      }
      const hz = s.horizon * h,
        up = clamp((s.loose.k - 0.5) / 0.35, 0, 1);
      for (const [pic, a] of [
        [melt, up < 1 ? 1 : 0],
        [still, up]
      ]) {
        if (!a) continue;
        const cut = pic.height * pic.horizon;
        c.globalAlpha = a;
        c.drawImage(pic, 0, 0, pic.width, cut, 0, 0, w, hz);
        c.drawImage(pic, 0, cut, pic.width, pic.height - cut, 0, hz, w, h - hz);
      }
      c.globalAlpha = 1;
    }
    function back(c, w, h, s) {
      if (lost !== TE.lost.n) afresh();
      if (s.loose && key && !trip) return stretched(c, w, h, s);
      const k = name(w, h, s);
      // a fly can move the clock on by a few hours, and somebody choosing a pond can go to the other side of the world
      const jump = last ? Math.abs(s.time - last.time) : 0;
      if (last && !trip && (last.pond !== s.pond || (hour === null && jump > 0.03 && jump < 0.97))) travel(hour, last.pond !== s.pond ? 450 : 900);
      last = { time: s.time, pond: s.pond };
      if (trip && !trip.now) {
        trip.from = trip.now = L;
        trip.t = s.t;
        stamp = -9;
        if (!trip.half) {
          melt.width = still.width;
          melt.height = still.height;
          melt.getContext('2d').drawImage(still, 0, 0);
        }
      }
      // If the pond changes size on the way (a panel sliding open), the picture there is gets stretched until it has come to rest,
      // and then what there was is painted again, because a stretched picture is no use to anybody for long.
      if (size !== k.split(',', 3).join()) {
        size = k.split(',', 3).join();
        slid = s.t;
      }
      const sliding = !!key && trip && s.t - slid < 0.06;
      if (trip && !sliding && (melt.width !== Math.ceil(w * s.dpr) || melt.height !== Math.ceil(h * s.dpr))) {
        L = trip.now = between(trip.from, goal, trip.k);
        paintStill(w, h, s.dpr, s);
        melt.width = still.width;
        melt.height = still.height;
        melt.getContext('2d').drawImage(still, 0, 0);
        key = '';
      }
      if (!sliding && (k !== key || Math.abs(s.t - stamp) > 1)) {
        const n = lightAt(s.pond, hour === null ? s.time : hour),
          sig = JSON.stringify(n);
        stamp = s.t;
        if (k !== key || sig !== lit) {
          L = goal = n;
          lit = sig;
          made++;
          paintStill(w, h, s.dpr, s);
          key = k;
        }
      } // only when the light has really changed
      const hz = s.horizon * h,
        pic = sliding ? melt : under(s);
      if (sliding) c.drawImage(pic, 0, 0, w, h); // stretched, water and all
      else if (s.water) {
        const cut = Math.min(pic.height - 4, Math.round((hz + 3) * s.dpr));
        c.drawImage(pic, 0, 0, pic.width, cut, 0, 0, pic.width / s.dpr, cut / s.dpr);
        s.water(c, w, h, pic, cut, L, trip ? made + Math.round(trip.k * 50) / 100 : made); // on a journey the water changes a little all the time
      } else c.drawImage(pic, 0, 0, w, h);
      // when there is no Moon there are a great many of them
      const bare = s.moon.gone ? 1 : s.moon.up ? 1 - s.moon.up.t / s.moon.up.secs : 0,
        dark = Math.min(1, (L.night + bare * L.dusk * 0.4) * (1 + 0.5 * bare)),
        many = lerp(90, stars.length, bare);
      if (dark > 0.02) {
        const roof = skyline(w, h, s);
        for (let i = 0; i < many; i++) {
          const q = stars[i];
          if (q[4] > s.t) continue; // that one has been knocked down
          const y = q[1] * hz * (i < 90 ? 0.8 : 0.6);
          if (y > roof[Math.min(199, Math.floor(q[0] * 200))] * hz) continue; // it is behind a tree
          const
            z = q[2] * (1 + bare * (i % 23 ? 0.3 : 1));
          c.globalAlpha = dark * (0.55 + 0.45 * Math.sin(s.t * 1.7 + q[3])) * (1 - q[1] * 0.7);
          c.drawImage(round, q[0] * w, y, z * 1.2, z * 1.2);
        }
        c.globalAlpha = 1;
      }
    }
    // Only what stands on the far side, with nothing behind it, for when there is lightning.
    function shapes(w, h, s, k = 0.5) {
      const cv = document.createElement('canvas'),
        hz = s.horizon * h,
        far = (ART[s.pond] || ART.garden).far || ART.garden.far;
      cv.width = Math.ceil(w * k);
      cv.height = Math.ceil((hz + 3) * k);
      const c = cv.getContext('2d');
      c.scale(k, k);
      far(c, w, hz, Math.min(w, h * 1.15), L);
      return cv;
    }
    function moon(c, w, h, s) {
      if (s.moon.gone || s.moon.up) return;
      const u = Math.min(w, h * 1.15),
        x = s.moon.x * w,
        y = s.moon.y * h,
        r = s.moon.r * u;
      if (TE.planets.up() !== 'moon') return void (s.moon === (TE.scene && TE.scene.moon) || TE.planets.draw(c, TE.planets.up(), x, y, r)); // over the pond scene.js lays it
      const a = lerp(0.82, 1, Math.max(L.night, L.dusk)),
        f = s.moon.art ? s.moon.full || 0 : 1;
      for (const [q, k] of [
        [s.moon.art, f < 1 ? 1 : 0],
        [moonSprite(), f]
      ])
        if (q && k > 0) {
          c.globalAlpha = a * k;
          c.drawImage(q, x - r * 1.064, y - r * 1.064, r * 2.128, r * 2.128);
        }
      c.globalAlpha = 1; // art: how it looks tonight, full: how far it has filled up
    }
    // The Moon is further away than the trees. So it is painted on a piece of paper of its own, with everything that is on it, then
    // whatever stands in front of it is cut out, and then it is hung up. What stands there does not move, so it is only looked at once.
    let paper = null,
      cutout = null,
      before = null, // the same for the pond that is just fading away
      both = null,
      seenAt = '',
      where = '';
    function hang(c, w, h, s, fn) {
      if (s.loose || s.moon.gone || s.moon.up) return fn(c); // there is nothing there, or it is on its way, and may be anywhere
      const u = Math.min(w, h * 1.15),
        d = s.dpr,
        r = s.moon.r * u * TE.planets.reach(), // there is room for a lampshade
        x = Math.floor((s.moon.x * w - r) * d),
        y = Math.floor((s.moon.y * h - r) * d),
        z = Math.ceil(r * 2 * d),
        size = [w, h, d, s.horizon, x, y, z].join(),
        k = size + s.pond;
      if (!paper) [paper, cutout, before, both] = [0, 0, 0, 0].map(() => document.createElement('canvas'));
      if (k !== seenAt) {
        const fading = size === where && trip;
        seenAt = k;
        where = size;
        [cutout, before] = [before, cutout];
        if (!fading) before.width = 0;
        for (const cv of [paper, cutout, both]) cv.width = cv.height = z;
        const f = cutout.getContext('2d');
        f.setTransform(d, 0, 0, d, -x, -y);
        ((ART[s.pond] || ART.garden).far || ART.garden.far)(f, w, s.horizon * h, u, L);
        try {
          if (blind()) throw 0;
          // a tree hides the Moon, and a sunbeam or a bit of mist does not
          const all = f.getImageData(0, 0, z, z),
            a = all.data;
          for (let i = 3; i < a.length; i += 4) a[i] = a[i] < 100 ? 0 : Math.min(255, (a[i] - 100) * 1.7);
          f.putImageData(all, 0, 0);
        } catch (_) {
          // then the mist does, a little
        }
      }
      let front = cutout;
      if (before.width === z && trip && trip.k < 1) {
        // one pond is turning into another: so much of the old trees, and so much of the new
        const m = both.getContext('2d');
        m.globalCompositeOperation = 'source-over';
        m.clearRect(0, 0, z, z);
        m.globalAlpha = 1 - trip.k;
        m.drawImage(before, 0, 0);
        m.globalCompositeOperation = 'lighter';
        m.globalAlpha = trip.k;
        m.drawImage(cutout, 0, 0);
        front = both;
      } else if (before.width) before.width = 0;
      const p = paper.getContext('2d');
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.clearRect(0, 0, z, z);
      p.setTransform(d, 0, 0, d, -x, -y);
      fn(p);
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.globalAlpha = 1;
      p.globalCompositeOperation = 'destination-out';
      p.drawImage(front, 0, 0);
      p.globalCompositeOperation = 'source-over';
      c.drawImage(paper, x / d, y / d, z / d, z / d);
    }
    // So are the stars. How far down the sky goes, across the pond: 200 places, each a share of the way to the horizon.
    let roofs = null,
      roofKey = '';
    // Some browsers that keep secrets do not say no when we look at our own picture: they show white paper instead. An empty one that is not empty tells
    function blind() {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      return c.getContext('2d').getImageData(0, 0, 1, 1).data[3] > 0;
    }
    function skyline(w, h, s) {
      const k = [w, h, s.pond, s.horizon].join();
      if (k === roofKey) return roofs;
      roofKey = k;
      roofs = new Float32Array(200).fill(1);
      try {
        if (blind()) throw 0;
        const cv = shapes(w, h, s, 200 / w),
          H = cv.height,
          a = cv.getContext('2d').getImageData(0, 0, 200, H).data;
        for (let x = 0; x < 200; x++)
          for (let y = 0; y < H; y++)
            if (a[(y * 200 + x) * 4 + 3] > 110) {
              roofs[x] = y / H;
              break;
            }
      } catch (_) {
        // somebody does not let us look at our own picture. Then a star may be in front of a tree
      }
      return roofs;
    }
    // Where a cloud is just now, and half its width.
    function cloudAt(i, w, h, s) {
      const q = clouds[i],
        cw = q[2] * Math.min(w, h * 1.15);
      return [((q[0] * w + s.t * (1.6 + i * 0.7)) % (w + cw * 3)) - cw * 1.5, q[1] * s.horizon * h, cw];
    }
    function sky(c, w, h, s) {
      const hz = s.horizon * h,
        u = Math.min(w, h * 1.15),
        col = mix(mix(L.sky[1], L.glow, 0.62), mix(L.sky[0], '#6d858c', 0.7), 0.8 * (s.rain || 0));
      clouds.forEach((q, i) => {
        const [x, y, cw] = cloudAt(i, w, h, s),
          flat = touched.clouds[i];
        // one of them has a shadow, at noon, and it crosses the water when the cloud does
        if (i === 1 && L.noon > 0.05) {
          c.beginPath();
          c.ellipse(x, hz + (h - hz) * 0.3, u * 0.18, u * 0.0225, 0, 0, TAU);
          c.fillStyle = `rgba(9,58,70,${0.12 * L.noon})`;
          c.fill();
        }
        if (flat) {
          c.save();
          c.translate(x, y);
          c.scale(...flat);
          c.translate(-x, -y);
        }
        c.beginPath();
        smooth(c, [
          [x - cw, y],
          [x - cw * 0.7, y - cw * 0.16],
          [x - cw * 0.3, y - cw * 0.2],
          [x, y - cw * 0.36],
          [x + cw * 0.36, y - cw * 0.24],
          [x + cw * 0.7, y - cw * 0.2],
          [x + cw, y],
          [x, y + cw * 0.03]
        ]);
        c.fillStyle = alpha(col, 0.5 - L.night * 0.22);
        c.fill();
        if (flat) c.restore();
      });
    }
    // The Moon's road: it starts under the Moon and comes all the way to you. When the Moon is inside you it starts at your pad.
    function glints(c, w, h, s) {
      const hz = s.horizon * h,
        u = Math.min(w, h * 1.15),
        own = s.lamp, // { x, y, k }: you, if it is you
        n = own ? 15 : 34,
        x0 = own ? own.x : s.moon.x * w,
        y0 = own ? own.y : hz + 4,
        D = (h - y0) * (own ? 1 : 0.96),
        r = s.moon.r * u * (own ? 1.25 : TE.planets.size() || 1),
        jig = (1 + 3 * (s.stir || 0)) * (s.calm ? 0.4 : 1),
        A = ART[s.pond];
      if ((away(s) && !own) || D < 4) return;
      c.save();
      if (A && A.pool) {
        // only where there is water
        c.beginPath();
        A.pool(c, w, h, hz, u);
        c.clip();
      }
      const a = own ? 0.62 * own.k : (0.2 + 0.35 * L.night) * (s.moon.lit || 1) * (1 - 0.7 * (s.rain || 0));
      for (const odd of [0, 1]) {
        c.beginPath();
        for (let i = odd; i < n; i += 2) {
          const k = i / n,
            y = y0 + D * Math.pow(k, 1.7),
            wd = Math.max(1, r * (0.35 + 1.1 * k) * (0.35 + 0.65 * Math.abs(Math.sin(s.t * 1.9 * (s.calm ? 0.4 : 1) + i * 2.4)))),
            x = x0 + Math.sin(s.t * 0.9 + i * 2.2) * (1.5 + k * 7) * jig;
          c.moveTo(x + wd, y);
          c.ellipse(x, y, wd, 0.4 + k * 1.3, 0, 0, TAU);
        }
        c.fillStyle = alpha(own ? '#ffe7a6' : lentTo(L.glow), odd ? a * 0.5 : a);
        c.fill();
      }
      c.restore();
    }
    // Plants at the very front, cropped by the edges, dark so the pond glows behind them.
    function front(c, w, h, s) {
      stems = s.stems || null;
      nth = 0;
      plants(c, w, h, s);
      stems = null;
    }
    function plants(c, w, h, s) {
      if (TE.paperPond.front(c, w, h, s)) return;
      const A = ART[s.pond];
      if (A && A.front) return A.front(c, w, h, Math.min(w, h * 1.15), L, s.t);
      const u = Math.min(w, h * 1.15),
        f = L.frame,
        f2 = mix(L.frame, L.near, 0.5),
        sw = i => Math.sin(s.t * 0.8 + i) * u * 0.006;
      const R = seeded(31);
      for (const side of [0, 1]) {
        const X = side ? w : 0,
          d = side ? -1 : 1;
        for (let i = 0; i < 9; i++) {
          const x = X + d * (R() * u * 0.17 - u * 0.02),
            hh = u * (0.2 + R() * 0.34) * (1 - i * 0.03);
          blade(c, x, h + 6, hh, d * u * (0.02 + R() * 0.1), sw(i + side * 4), u * 0.022, i % 3 ? f : f2);
        }
        cattail(c, X + d * u * 0.05, h + 4, u * (side ? 0.62 : 0.5), d * u * 0.03, sw(side * 3), f, mix('#6b4224', f, 0.35));
        cattail(c, X + d * u * 0.115, h + 4, u * (side ? 0.43 : 0.36), d * u * 0.05, sw(side + 5), f, mix('#6b4224', f, 0.35));
      }
    }
    // Night falls on the water and everyone sitting in it, but not on the Moon or the flies.
    function shade(c, w, h, s) {
      if (L.shade < 0.01) return;
      const hz = s.horizon * h,
        g = c.createLinearGradient(0, hz - h * 0.2, 0, hz + h * 0.06);
      g.addColorStop(0, alpha('#04222f', 0));
      g.addColorStop(1, alpha('#04222f', L.shade));
      c.fillStyle = g;
      c.fillRect(0, hz - h * 0.2, w, h);
    }
    function extra(c, w, h, s) {
      const A = ART[s.pond];
      if (A && A.extra) A.extra(c, w, h, s.horizon * h, Math.min(w, h * 1.15), L, s.t);
    }
    // Somebody who lives in this pond and swims about in it, just in front of the far row of toads and behind everybody else.
    const swims = s => !!(ART[s.pond] || {}).swim;
    function swim(c, w, h, s) {
      ART[s.pond].swim(c, w, h, s.horizon * h, Math.min(w, h * 1.15), L, s.t);
    }
    return TE.paperPond.over({ back, moon, hang, sky, glints, front, shade, extra, swims, swim, shapes, travel, light: () => L, stars, clouds, cloudAt });
  }

  // Is there water at this place, across the pond and down it (0 to 1)? Most ponds are nothing else. The ones where the water does not
  // move say where it is open: ART[pond].open is the edge of it.
  function wetAt(pond, x, y) {
    const edge = ART[pond] && ART[pond].open;
    let wet = y > 0;
    if (!edge || !wet) return wet;
    wet = false;
    edge.forEach(([ax, ay], i) => {
      const [bx, by] = edge[i ? i - 1 : edge.length - 1];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) wet = !wet;
    });
    return wet;
  }

  TE.backdrop = {
    create,
    ART,
    touched,
    wetAt,
    stem,
    // Painted without anybody listening.
    deaf(fn) {
      const was = stems;
      stems = null;
      fn();
      stems = was;
    },
    pad,
    padFor: id => (ART[id] && ART[id].pad) || ((c, x, y, r, o) => pad(c, x, y, r, null, o)),
    lotus,
    cattail,
    blade,
    trees,
    ridge,
    moonSprite,
    lightAt
  };
})(typeof window !== 'undefined' ? window : globalThis);
