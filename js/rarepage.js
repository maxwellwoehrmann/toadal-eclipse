/* Toadal Eclipse: the page for the rare ones. Who is in charge, which boxes are waiting, what is in the nest, whom you have, and what might
   come of which two.
     build() draw() turn() when()    for the shop (ui.js). news(): is there anything here you have not seen yet? For the dot on the tab
     card(u)                         everything about one of them, on a card of its own
     breed(ua, ub)                   trying two of them together, before anything is paid. Either of them can be left out
     place(slot)                     who is to have this place?
     picks(choice, changed)          for the page between two lives: your rares, as something to be. choice.me is the one, or 0 for none of them.
                                     being(r): what you get
     told(r), ink(box)               what one of them can do, line by line, as HTML; and the small pictures that go with it
     kind(r) short(r) looks(r)       'wood frog, half bullfrog', 'Rare wood frog, half bullfrog.', and what it is like to look at
     tile(r, o)                      one of them as something to press. fits(input): a name in it that is as large as there is room for
     portrait(c, name, x, y, w, h, pose)   one of them as large as fits into w by h, with its feet at (x, y)
     frame(name)                     how much room somebody takes up, in a toad's own units: { x: the middle of it, w, h, foot: how far it goes below 0 }
   Each part of the page has a line that says what is on it, and is only put together again when that line is a different one. Numbers are
   changed where they are. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    X = TE.data,
    V = TE.scene,
    A = TE.audio,
    U = TE.ui,
    { oval, mix, TAU } = TE.draw,
    { LOOKS, drawToad } = TE.toads,
    { fmt, span } = TE,
    { el, esc, set } = U;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    pick = a => a[Math.floor(Math.random() * a.length)],
    calm = () => V.calm || !document.body.animate,
    INK = '#10302b';
  const N = TE.paperRares; // whoever has been cut out of paper
  let g, S, D, R, P;

  /* ---------- words ---------- */
  const cap = t => (t ? t[0].toUpperCase() + t.slice(1) : ''),
    low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
    an = t => (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t,
    and = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(l.some(q => q.includes(',')) ? '; ' : ', ') + ' and ' + l[l.length - 1]),
    kind = r => low(X.TOAD[r.k].name) + (r.w ? ', half ' + low(X.TOAD[r.w].name) : ''),
    tier = r => X.TIERS[r.t],
    odds = p => (p < 0.001 ? 'under 0.1%' : +(p * 100).toFixed(1) + '%'), // the real ones, to one place
    more = (k, much = 'much') => (k < 3 ? Math.round((k - 1) * 100) + '% more' : `${+k.toFixed(1)}× as ${much}`),
    blend = (p, q) => ({ name: X.BLENDS[p][q], does: X.VERBS[p].does + ' ' + X.MODS[q].does });
  // 0.123 is '+12%'. Nothing worth mentioning is nothing.
  const pond = v =>
    Math.abs(v) < 0.001 ? '' : (v < 0 ? '−' : '+') + (Math.abs(v) < 0.1 ? +Math.abs(v * 100).toFixed(1) : Math.round(Math.abs(v * 100))) + '%';
  function looks(r) {
    const w = TE.rares.words(r.l);
    return w.length ? cap(and(w)) + '.' : 'To look at, it is like all the others.';
  }
  // How much better a kind is with this one in charge of it. The second kind is only half its own.
  const helps = r => {
    const m = R.leads(r) * D.x('lead.power');
    return [[r.k, m]].concat(r.w ? [[r.w, 1 + (m - 1) / 2]] : []);
  };
  const better = (id, m) => (id === 'surinam' ? `${more(m, 'many')} toads climb out of the Surinam toads` : `${X.TOAD[id].many} catch ${more(m)}`);
  // The same, and how its army is getting on: how many there are, how many it takes, and all of it in words.
  function army(id, m) {
    const n = R.mass(id),
      to = R.need(id),
      c = R.calls(id),
      so = `${fmt(n)} of ${fmt(to)}`;
    let say = better(id, m);
    if (!n && S.giga[id]) say += ', the giga frog as well. Buy one, and others will come.';
    else if (!n) say += ', once there are any.';
    else if (n >= to) say += `. There are ${fmt(n)}, enough for one giga frog.`;
    else if (c) say += `, and ${Math.max(1, Math.round(c))} recruits turn up a minute: ${so}`;
    else say += `. Only as many come as you buy. Buy ${fmt(R.wants(id))} more for a giga frog: ${so}`;
    return { n, to, say };
  }
  // What somebody is called for short. A Percy from Upstairs is Percy, but The Boss is The Boss.
  const nick = m =>
    /^(the|a|an|sir|lady|lord|dame|king|queen|prince|princess|mr|mrs|ms|miss|dr|old|little|big|saint|st)\.?$/i.test(m.split(' ')[0])
      ? m
      : m.split(' ')[0];

  /* ---------- pictures ---------- */
  // How much room each kind takes up, measured once: a flying frog is all hands, and a purple frog is all middle. In a toad's own units.
  const frames = {};
  function frame(name) {
    const cut = N.frame(name);
    if (cut) return cut;
    const id = LOOKS[name].base || name;
    if (frames[id]) return frames[id];
    const paper = TE.paperKin.box(id);
    if (paper) {
      const [l, t, r, b] = paper;
      return (frames[id] = { x: (l + r) / 2, w: r - l, h: b - t, foot: b });
    }
    if (N.on) return { x: 0, w: 120, h: 105, foot: 5 }; // nobody may look at a picture made of paper
    const k = 0.5,
      cv = document.createElement('canvas'),
      W = (cv.width = 130),
      H = (cv.height = 100),
      c = cv.getContext('2d', { willReadFrequently: true });
    drawToad(c, id, 65, 75, 100 * k);
    const d = c.getImageData(0, 0, W, H).data;
    let l = W,
      r = 0,
      t = H,
      b = 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (d[(y * W + x) * 4 + 3] > 70) {
          l = Math.min(l, x);
          r = Math.max(r, x + 1);
          t = Math.min(t, y);
          b = Math.max(b, y + 1);
        }
    if (r <= l) return { x: 0, w: 120, h: 105, foot: 5 };
    return (frames[id] = { x: ((l + r) / 2 - 65) / k, w: (r - l) / k, h: (b - t) / k, foot: (b - 75) / k });
  }
  function portrait(c, name, x, y, w, h, pose = {}) {
    const f = frame(name),
      z = Math.min(w / f.w, h / f.h);
    drawToad(c, name, x - f.x * z, y - f.foot * z, z * 100, { look: { x: 0.15, y: -0.2 }, ...pose }, 2);
  }
  const lily = (c, x, y, r) => TE.backdrop.pad(c, x, y, r, null, { notch: -0.5 });
  // Behind somebody nobody has ever heard of there is always a full Moon, or a dark one could not be seen in the dark.
  function moon(c, x, y, r) {
    if (N.moon(c, x, y, r)) return;
    oval(c, x, y, r, r);
    c.fillStyle = '#f7ecc4';
    c.fill();
    c.fillStyle = '#e9d9a4';
    for (const [dx, dy, k] of [[-0.52, -0.3, 0.17], [0.5, -0.46, 0.12], [0.66, 0.14, 0.15], [-0.7, 0.22, 0.1]]) {
      oval(c, x + dx * r, y + dy * r, k * r, k * r * 0.9);
      c.fill();
    }
  }
  // Only the shape of somebody, in a colour that can be seen on a light bank and on a dark one.
  const MIST = 'rgba(94,122,106,.5)';
  function shape(cv) {
    if (N.shape(cv)) return;
    const c = cv.getContext('2d');
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = MIST;
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
  }

  // What is in its blood is a drop with a sign on it. Each sign fits in a circle of radius 1.
  const SIGN = {
    storm(c) {
      c.moveTo(0.16, -0.86);
      for (const [x, y] of [[-0.5, 0.14], [-0.06, 0.14], [-0.18, 0.86], [0.52, -0.2], [0.06, -0.2]])
        c.lineTo(x, y);
      c.closePath();
    },
    frost(c) {
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + 0.52,
          p = (d, o = 0) => [Math.cos(a + o) * d, Math.sin(a + o) * d];
        c.moveTo(0, 0);
        c.lineTo(...p(0.84));
        c.moveTo(...p(0.8, 0.36));
        c.lineTo(...p(0.48));
        c.lineTo(...p(0.8, -0.36));
      }
    },
    ember(c) {
      c.moveTo(0.08, -0.92);
      c.bezierCurveTo(0.2, -0.42, 0.72, -0.2, 0.6, 0.36);
      c.bezierCurveTo(0.5, 0.92, -0.5, 0.92, -0.6, 0.36);
      c.bezierCurveTo(-0.68, 0, -0.42, -0.12, -0.36, -0.46);
      c.bezierCurveTo(-0.1, -0.3, 0.06, -0.52, 0.08, -0.92);
    },
    moon(c) {
      c.arc(-0.06, 0, 0.8, 0.9, TAU - 0.9);
      c.arc(0.32, 0, 0.64, TAU - 1.36, 1.36, true);
      c.closePath();
    },
    gold(c) {
      c.moveTo(0, -0.92);
      c.quadraticCurveTo(0.14, -0.14, 0.92, 0);
      c.quadraticCurveTo(0.14, 0.14, 0, 0.92);
      c.quadraticCurveTo(-0.14, 0.14, -0.92, 0);
      c.quadraticCurveTo(-0.14, -0.14, 0, -0.92);
    },
    moss(c) {
      c.moveTo(-0.02, 0.86);
      c.quadraticCurveTo(0.02, 0.3, -0.06, 0.1);
      c.bezierCurveTo(-0.5, 0.16, -0.86, -0.12, -0.88, -0.6);
      c.bezierCurveTo(-0.42, -0.66, -0.08, -0.42, -0.02, -0.06);
      c.bezierCurveTo(-0.02, -0.46, 0.3, -0.86, 0.84, -0.82);
      c.bezierCurveTo(0.9, -0.3, 0.56, 0.04, 0.1, 0.06);
      c.quadraticCurveTo(0.16, 0.4, 0.16, 0.86);
      c.closePath();
    }
  };
  function drop(c, id, x, y, r) {
    if (N.drop(c, id, x, y, r)) return;
    const col = X.ELEMENT[id].col;
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    const skin = () => {
      c.beginPath();
      c.moveTo(0, -1.5);
      c.bezierCurveTo(0.2, -1.12, 1, -0.68, 1, 0.06);
      c.arc(0, 0.06, 1, 0, Math.PI);
      c.bezierCurveTo(-1, -0.68, -0.2, -1.12, 0, -1.5);
      c.closePath();
    };
    skin();
    c.fillStyle = col;
    c.fill();
    c.save();
    c.clip();
    // the side away from the light, and a bit of shine
    c.beginPath();
    c.arc(-0.34, -0.3, 1.28, 0, TAU);
    c.rect(2, -2, -4, 4);
    c.fillStyle = mix(col, INK, 0.24);
    c.fill('evenodd');
    c.restore();
    skin();
    c.lineWidth = 0.2;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.stroke();
    c.translate(0, 0.06);
    c.scale(0.66, 0.66);
    c.beginPath();
    SIGN[id](c);
    c.lineCap = 'round';
    if (id === 'frost') {
      c.lineWidth = 0.2;
      c.stroke();
    } else {
      c.fillStyle = INK;
      c.fill();
    }
    c.restore();
  }
  // The small pictures in a piece of page. data-drop: 'storm'. data-act: 'storm+moon', the button that comes of the two of them. Other files use
  // this as well (nest.js), so a canvas may have both, and one of them may be empty.
  function ink(box) {
    for (const cv of box.querySelectorAll('canvas[data-drop], canvas[data-act]')) {
      const [p, q] = (cv.dataset.act || cv.dataset.drop || '').split('+'),
        z = +cv.dataset.z || (q ? 44 : 26);
      if (!X.ELEMENT[p] || (q && !X.ELEMENT[q])) continue;
      U.paint(cv, z, z, c => (q ? act(c, p, q, z / 2, z / 2, z / 2) : drop(c, p, z / 2, z * 0.6, z * 0.35)));
    }
  }
  // An ability: the same picture as on its button on the water (acts-d.js), and until there is one, the two drops that it is made of.
  function act(c, p, q, x, y, r) {
    if (N.act(c, p, q, x, y, r)) return;
    const o = TE.acts && TE.acts.list && TE.acts.list['verb.' + p];
    c.save();
    c.translate(x, y);
    if (o && o.icon) {
      c.save();
      try {
        o.icon(c, r);
      } catch (e) {}
      c.restore();
    } else {
      oval(c, 0, 0, r - 1, r - 1);
      c.fillStyle = mix(X.ELEMENT[p].col, '#fffdf0', 0.45);
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      drop(c, p, p === q ? 0 : -r * 0.1, r * 0.1, r * 0.5);
    }
    drop(c, q, r * 0.62, r * 0.6, r * 0.3);
    c.restore();
  }

  // Somewhere to stand if you are in charge: a stump, with rings to count.
  function stump(c, x, y, r, k = 1) {
    if (N.stump(c, x, y, r, k)) return;
    const h = r * 0.52,
      ry = r * 0.27,
      ink = '#3a2a1b';
    c.save();
    c.globalAlpha = k;
    c.lineJoin = 'round';
    oval(c, x, y + h + ry * 0.62, r * 1.34, ry * 0.86);
    c.fillStyle = 'rgba(16,48,43,.2)';
    c.fill();
    const bark = () => {
      c.beginPath();
      c.moveTo(x - r, y);
      c.bezierCurveTo(x - r * 0.98, y + h * 0.66, x - r * 1.02, y + h * 0.86, x - r * 1.26, y + h + ry * 0.42);
      c.quadraticCurveTo(x - r * 0.92, y + h + ry * 0.98, x - r * 0.52, y + h + ry * 0.72);
      c.quadraticCurveTo(x - r * 0.12, y + h + ry * 1.34, x + r * 0.3, y + h + ry * 0.84);
      c.quadraticCurveTo(x + r * 0.84, y + h + ry * 1.12, x + r * 1.24, y + h + ry * 0.36);
      c.bezierCurveTo(x + r * 1.02, y + h * 0.86, x + r * 0.98, y + h * 0.66, x + r, y);
      c.closePath();
    };
    bark();
    c.fillStyle = '#8f6c45';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#74553a';
    c.fillRect(x - r * 1.4, y, r * 0.72, h * 2.4);
    c.fillStyle = '#a9835a';
    c.fillRect(x + r * 0.42, y, r, h * 2.4);
    c.beginPath();
    for (const [a, b, d] of [[-0.62, 0.3, 0.8], [-0.24, 0.5, 1], [0.2, 0.4, 0.7], [0.62, 0.34, 1], [0.84, 0.5, 0.8]]) {
      c.moveTo(x + r * a, y + h * b + ry * 0.4);
      c.lineTo(x + r * a * 1.06, y + h * (b + d));
    }
    c.lineWidth = Math.max(1, r * 0.035);
    c.strokeStyle = 'rgba(58,42,27,.55)';
    c.stroke();
    c.restore();
    bark();
    c.lineWidth = Math.max(1.6, r * 0.055);
    c.strokeStyle = ink;
    c.stroke();
    oval(c, x, y, r, ry);
    c.fillStyle = '#ead4a4';
    c.fill();
    c.stroke();
    c.lineWidth = Math.max(0.8, r * 0.026);
    c.strokeStyle = '#c7a469';
    for (const [d, o] of [[0.8, 0], [0.58, 0.03], [0.36, 0.05], [0.14, 0.06]]) {
      oval(c, x - r * o, y - ry * o, r * d, ry * d);
      c.stroke();
    }
    // moss, on the side where it is damp
    for (const [a, d] of [[-0.98, 0.13], [-0.8, 0.17], [-0.6, 0.12]]) {
      const px = x + r * a,
        py = y + ry * Math.sqrt(1 - a * a) * 0.95;
      oval(c, px, py + r * 0.05, r * d, r * d * 0.8);
      c.fillStyle = '#86b052';
      c.fill();
      c.lineWidth = Math.max(1.2, r * 0.035);
      c.strokeStyle = '#2f4a25';
      c.stroke();
    }
    c.restore();
  }
  // The box is drawn where it floats (box.js). This is what one looks like if nobody there can be asked.
  function crate(c, x, y, z) {
    c.save();
    c.translate(x, y);
    if (TE.box && TE.box.crate) {
      // it is 100 wide, and a little more because we see a side of it, and (0, 0) is the middle of the ground under it
      c.scale(z / 124, z / 124);
      c.translate(0, -25);
      TE.box.crate(c);
      return c.restore();
    }
    c.lineJoin = 'round';
    c.lineWidth = z * 0.05;
    c.strokeStyle = '#3a2a1b';
    c.fillStyle = '#a67a49';
    c.beginPath();
    c.roundRect(-z * 0.42, -z * 0.6, z * 0.84, z * 0.6, z * 0.05);
    c.fill();
    c.fillStyle = '#8a6239';
    c.fillRect(-z * 0.42, -z * 0.2, z * 0.84, z * 0.2);
    c.stroke();
    c.fillStyle = '#c4965f';
    c.beginPath();
    c.roundRect(-z * 0.48, -z * 0.78, z * 0.96, z * 0.22, z * 0.05);
    c.fill();
    c.stroke();
    for (const d of [-1, 1]) {
      oval(c, d * z * 0.13, -z * 0.38, z * 0.05, z * 0.075);
      c.fillStyle = '#ffe27a';
      c.fill();
    }
    c.restore();
  }

  /* ---------- somebody in a picture ---------- */
  // It breathes, blinks, looks about, and gives when it is touched. In Calm it only blinks.
  function sitter(o = {}) {
    const q = {
      t: Math.random() * 9,
      sq: 0,
      v: 0,
      shut: 0,
      next: 0.6 + Math.random() * 3,
      look: { x: 0.15, y: -0.2 },
      to: { x: 0.15, y: -0.2 },
      puff: 0,
      asleep: false,
      idle: 0,
      ...o
    };
    q.step = dt => {
      q.t += dt;
      for (let i = 0, h = Math.min(dt, 0.06) / 3; i < 3; i++) {
        q.v -= (q.sq * 210 + q.v * 12) * h;
        q.sq += q.v * h;
      }
      if (calm()) q.sq = q.v = 0;
      if ((q.next -= dt) < 0) {
        q.shut = 0.15;
        q.next = Math.random() < 0.2 ? 0.3 : 1.8 + Math.random() * 4;
      }
      q.shut = Math.max(0, q.shut - dt);
      if (!q.watch && (q.idle -= dt) < 0) {
        q.idle = 1.5 + Math.random() * 3.5;
        q.to = { x: (Math.random() - 0.5) * 1.5, y: -0.4 + Math.random() * 0.6 };
      }
      const k = 1 - Math.exp(-dt * 11);
      q.look.x += (q.to.x - q.look.x) * k;
      q.look.y += (q.to.y - q.look.y) * k;
      q.puff = Math.max(0, q.puff - dt * 3.2);
    };
    q.pose = () => ({
      look: q.look,
      blink: q.asleep || q.shut ? 1 : 0,
      squash: clamp(q.sq + (calm() ? 0 : Math.sin(q.t * (q.asleep ? 1.1 : 2)) * 0.05), -1, 1),
      puff: Math.min(1, q.puff),
      t: q.t
    });
    q.touch = () => {
      if (!calm()) q.v = 7;
      q.puff = 1.2;
    };
    return q;
  }
  // Pictures that take a moment are painted a few in each frame, so that nobody has to wait for all forty of them.
  const todo = [];
  const later = fn => todo.push(fn);
  function work(ms) {
    const t = performance.now();
    while (todo.length && performance.now() - t < ms) todo.shift()();
  }

  /* ---------- one of them, as something to press ---------- */
  const TW = 84,
    TH = 66;
  const at = id => X.TOADS.findIndex(q => q.id === id);
  // The best first, then by kind, the grandest first, and the newest of those.
  const sorted = (l = S.rares) => [...l].sort((a, b) => b.t - a.t || at(b.k) - at(a.k) || b.u - a.u);
  function face(cv, r, shut) {
    if (!cv.isConnected && cv._was) return;
    cv._was = 1;
    U.paint(cv, TW, TH, c => {
      if (r.t === 5) moon(c, TW / 2, 29, 27);
      lily(c, TW / 2, 51, 37);
      portrait(c, TE.variants.look(r), TW / 2, 55, 74, 50, { blink: shut || r.z > 0 ? 1 : 0 });
      r.e.slice(0, 2).forEach((e, i, l) => drop(c, e, TW - 11 - (l.length - 1 - i) * 15, TH - 12, 7));
    });
  }
  // o.on: what it does. o.under: what is written under it instead of its name (HTML, ours). o.sub: and a line below that
  function tile(r, o) {
    const n = el('button', 'somebody t' + r.t, '<canvas></canvas><i class="pips"></i><i class="tag"></i><b></b><small></small>');
    n.dataset.u = r.u;
    n.dataset.k = 'who' + r.u;
    n.style.setProperty('--tier', tier(r).col);
    n.style.setProperty('--n', r.t + 1);
    n.onclick = () => o.on(r, n);
    n.onpointerdown = () => TE.paperToads.expect(TE.variants.look(r), 110 * Math.min(3, root.devicePixelRatio || 1)); // it is large on its card
    n._r = r;
    n._shut = r.z > 0;
    later(() => face(n.firstChild, r));
    label(n, o);
    return n;
  }
  function label(n, o = {}) {
    const r = n._r,
      tag =
        o.tag !== undefined ? o.tag : S.me === r.u ? 'you' : S.lead.includes(r.u) ? 'in charge' : r.z > 0 ? span(r.z) : seen.has(r.u) ? '' : 'new',
      name = n.querySelector('b'),
      sub = n.querySelector('small');
    set(n.querySelector('.tag'), tag);
    if (o.under) {
      if (name._h !== o.under) name.innerHTML = name._h = o.under;
      name._t = undefined;
    } else if (name._t !== r.m) {
      name._h = undefined;
      set(name, r.m);
    }
    set(sub, o.sub || '');
    sub.hidden = !o.sub;
    if (n._shut !== r.z > 0) {
      n._shut = r.z > 0;
      later(() => face(n.firstChild, r));
    }
    const say = `${r.m}. ${tier(r).name} ${kind(r)}. ${/^\d/.test(tag) ? `Lying down for ${tag}. ` : tag && cap(tag) + '. '}${name._h ? and([...name.children].map(q => q.textContent)) + '. ' : ''}${o.sub || ''}`;
    if (n._say !== say) n.setAttribute('aria-label', (n._say = say));
  }
  // The arrow keys go from one to the next, in any direction.
  function arrows(box) {
    box.addEventListener('keydown', e => {
      const l = [...box.querySelectorAll('.somebody')],
        i = l.indexOf(document.activeElement),
        d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[e.key];
      if (i < 0 || !d) return;
      e.preventDefault();
      let j = i + d;
      if (Math.abs(d) > 1) {
        const a = l[i].getBoundingClientRect(),
          way = Math.sign(d);
        for (j = i; (j += way) >= 0 && j < l.length;) {
          const b = l[j].getBoundingClientRect();
          if ((b.top - a.top) * way > 10 && Math.abs(b.left - a.left) < 10) break;
        }
      }
      if (l[j]) l[j].focus();
    });
  }
  // Whatever changes in it, somebody who is using the keyboard stays where they were.
  function hold(box, fn) {
    const a = document.activeElement,
      k = a && box.contains(a) && a.dataset.k;
    fn();
    if (!k || box.contains(document.activeElement)) return;
    const n = box.querySelector(`[data-k="${k}"]`) || box.querySelector('button');
    if (n) n.focus({ preventScroll: true });
  }

  /* ---------- what one of them can do ---------- */
  const dot = (e, z = 26) => `<canvas data-drop="${e}" data-z="${z}"></canvas>`;
  function told(r) {
    const row = (pic, name, does) => `<li>${pic}<span><b>${esc(name)}.</b> ${esc(does)}</span></li>`,
      out = [];
    if (r.e.length > 1) out.push(ability(r.e[0], r.e[1]));
    for (const e of new Set(r.e)) out.push(row(dot(e), X.ELEMENT[e].name, X.ELEMENT[e].does));
    for (const k in r.n) if (X.KNACK[k]) out.push(row(`<i>${r.n[k]}</i>`, X.KNACK[k].name, X.KNACK[k].does(r.n[k])));
    return `<ul class="talents">${out.join('')}</ul>`;
  }
  // What the two of them do together. odd: how likely that is, if it has not been born yet.
  function ability(p, q, odd = '') {
    const b = blend(p, q),
      of = X.ELEMENT[p].name,
      with_ = p === q ? `${of}, and more ${low(of)}.` : `${of}, with a bit of ${low(X.ELEMENT[q].name)}.`;
    return `<li class="act${p === q ? ' double' : ''}"><canvas data-act="${p}+${q}" data-z="48"></canvas><span><b>${esc(b.name)}</b> <small>${with_}</small> ${esc(b.does)}${p === q ? ' <em>Twice the same: 50% stronger.</em>' : ''}</span>${odd && `<strong>${odd}</strong>`}</li>`;
  }

  /* ---------- the page ---------- */
  const met = new Set(), // who has been on this page while you were looking at it
    seen = new Set(); // and who is not new here any more
  let looked = 0, // how many boxes were waiting when you were last here
    begun = false,
    up = 0, // who has just stepped up
    stage = [], // everybody on a stump just now, and how they are
    eggs = [];
  function build() {
    g = TE.game;
    S = g.state;
    D = g.derived;
    R = g.rares;
    for (const r of S.rares) met.add(r.u) && seen.add(r.u);
    P = el('div', 'panel');
    P.innerHTML =
      '<div id="rFirst"></div><div id="rLead"><h2>In charge</h2><div class="places"></div></div><div class="side"><div id="rBox"><h2>Boxes</h2><div class="waits"></div></div><div id="rNest"><h2>The nest</h2><div class="lie"></div></div></div><div id="rAll"><h2>Everybody <small></small></h2><div class="folk"></div></div>';
    arrows(P.querySelector('.folk'));
    return P;
  }
  const sigs = {};
  // One part of the page is only put together again when something in it is different.
  function part(id, key, fn) {
    key = JSON.stringify(key);
    if (sigs[id] === key) return;
    sigs[id] = key;
    hold(P.querySelector(id), fn);
  }
  // What there is on it that you do not know about yet: an egg that wants to come out, a box, or somebody.
  function news() {
    looked = Math.min(looked, S.box.have); // some of them have been opened since
    return S.eggs.some(e => !e.left) ? '#rNest' : S.box.have > looked ? '#rBox' : S.rares.some(r => !met.has(r.u)) ? '#rAll h2' : '';
  }
  // You have turned to this page. If there was a dot on the tab, it opens at what that was about.
  function turn() {
    const to = news();
    for (const u of met) seen.add(u);
    draw();
    if (!to) return;
    // It is enough if the beginning of it can be seen, so for a few lines more nothing moves.
    const a = P.querySelector(to).getBoundingClientRect(),
      b = P.getBoundingClientRect(),
      by = a.top + Math.min(a.height, 90) - b.bottom;
    if (by > 30) P.scrollTop += Math.min(by + 14, a.top - b.top - 8);
  }
  function draw() {
    const first = !S.rares.length && !S.life.boxes; // there is one thing to do, so there is one thing on the page
    for (const id of ['#rLead', '#rBox', '#rNest', '#rAll']) P.querySelector(id).hidden = first;
    P.querySelector('#rFirst').hidden = !first;
    looked = S.box.have;
    for (const r of S.rares) met.add(r.u);
    if (first) return drawFirst();
    drawLead();
    drawBoxes();
    drawNest();
    drawAll();
    if (!begun) work(12);
    begun = true;
  }

  function drawFirst() {
    part('#rFirst', [S.box.have, S.box.afloat > 0], () => {
      const n = P.querySelector('#rFirst');
      n.innerHTML = `<canvas></canvas><div><h2>Somebody has lost a box</h2><p>${S.box.have ? 'There is something alive in it. Pour in some flies, and it will come out.' : 'It is somewhere on the water. Tap it.'}</p></div>${S.box.have ? '<button class="leafy" data-k="open">Open it</button>' : ''}`;
      U.paint(n.firstChild, 96, 84, c => {
        lily(c, 48, 70, 42);
        crate(c, 48, 74, 60);
      });
      if (S.box.have) n.querySelector('.leafy').onclick = () => TE.box.open();
    });
  }

  /* the places */
  const PW = 132,
    PH = 76;
  function stand(n, r) {
    // the stump is one picture and whoever is on it another, so that they can hop
    U.paint(n.querySelector('.wood'), PW, 60, c => stump(c, PW / 2, 15, 47, r === undefined ? 0.42 : 1));
    const cv = n.querySelector('.on');
    U.paint(cv, PW, PH, c => {
      if (r) portrait(c, TE.variants.look(r), PW / 2, PH - 3, 108, PH - 6, { blink: r.z > 0 ? 1 : 0 });
      else if (r === null) portrait(c, 'common', PW / 2, PH - 3, 84, 56), N.shape(cv, '#7f9a8a');
    });
    if (r === null && !N.on) shape(cv);
  }
  // Whoever could be in charge of something as well: not you, and nobody whose kind has somebody in charge already.
  const able = () => {
    const taken = R.led().map(r => r.k);
    return S.rares.filter(r => !S.lead.includes(r.u) && S.me !== r.u && !taken.includes(r.k));
  };
  const WHERE = '<span class="pic"><canvas class="wood"></canvas><canvas class="on"></canvas>';
  // plate: what it says on the stump. inner: what is under it, on the button as well.
  function spot(i, cls, plate, inner, fn) {
    const q = el('div', 'place ' + cls),
      b = el('button', '', `${WHERE}<i class="plate">${plate}</i></span><b>${inner}</b>`);
    b.dataset.k = 'place' + i;
    b.onclick = fn;
    q.append(b);
    N.row(q, b);
    return q;
  }
  function taken(i, r) {
    const q = spot(i, `t${r.t}${up === r.u && !calm() ? ' up' : ''}`, esc(tier(r).name), esc(r.m), () => card(r.u));
    q.firstChild.setAttribute('aria-label', `${r.m}, ${low(tier(r).name)} ${kind(r)}, in charge`);
    q.style.setProperty('--tier', tier(r).col);
    for (const [id] of helps(r)) {
      const b = el('button', 'golden', 'Become one');
      b.dataset.k = 'one' + id;
      b.setAttribute('aria-label', `${X.TOAD[id].many}: become one giga frog`);
      b.onclick = () => R.merge(id) && U.refresh();
      q.append(el('span', 'does'), el('span', 'pips', '<i></i>'), b);
    }
    q._r = r;
    stand(q, r);
    stage.push({ r, cv: q.querySelector('.on'), q: sitter({ asleep: r.z > 0 }) });
    return q;
  }
  function vacant(i, free) {
    const q = spot(i, 'free', 'Vacant', free ? 'Choose somebody' : 'Nobody yet', () => place(i));
    q.firstChild.disabled = !free;
    q.append(
      el(
        'span',
        'does',
        free
          ? 'Its kind will catch more, and for each one you buy another will come by itself.'
          : S.rares.length
            ? 'It takes somebody of another kind.'
            : 'There is somebody in every box.'
      )
    );
    stand(q, null);
    return q;
  }
  function shut(why) {
    const q = el('div', 'place locked', `${WHERE}</span><span class="does">Opens with ${why}.</span>`);
    stand(q);
    return q;
  }
  function drawLead() {
    const locks = [!S.life.hatched && 'your first hatched egg', !S.life.gigas && 'your first giga frog'].filter(Boolean),
      led = S.lead.map(R.of),
      free = able().length > 0;
    part('#rLead', [led.map(r => r && [r.u, r.m, r.z > 0]), D.leadSlots, locks, free, S.rares.length > 0], () => {
      const list = [];
      stage = [];
      for (let i = 0; i < Math.max(D.leadSlots, led.length); i++) list.push(led[i] ? taken(i, led[i]) : vacant(i, free));
      P.querySelector('.places').replaceChildren(...list, ...locks.map(shut));
      up = 0;
    });
    for (const q of P.querySelectorAll('.places .place')) {
      if (!q._r) continue;
      const [words, bars, ones] = ['.does', '.pips', '.golden'].map(c => q.querySelectorAll(c));
      helps(q._r).forEach(([id, m], i) => {
        const a = army(id, m),
          full = a.n >= a.to;
        set(words[i], a.say);
        if (bars[i]._n === a.n + '/' + a.to) return;
        bars[i]._n = a.n + '/' + a.to;
        bars[i].classList.toggle('full', full);
        bars[i].hidden = !a.n;
        bars[i].firstChild.style.setProperty('--w', Math.min(100, (a.n / a.to) * 100).toFixed(1) + '%');
        ones[i].hidden = !full;
      });
    }
  }

  /* the boxes */
  function drawBoxes() {
    const n = S.box.have,
      room = Math.max(D.boxRoom, n),
      out = S.box.afloat > 0,
      full = R.full();
    part('#rBox', [n, room, out, full], () => {
      const box = P.querySelector('.waits'),
        words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][n] || n,
        say = full
          ? `There are ${R.room} of them here, and no room for anybody else. Let somebody go first.`
          : !n
            ? out
              ? 'There is one on the water. Tap it.'
              : 'None just now. Somebody loses one every few minutes.'
            : n >= room
              ? `${words} ${n > 1 ? 'are' : 'is'} waiting. There is no room for another.`
              : `${words} ${n > 1 ? 'are' : 'is'} waiting.${out ? ' There is another on the water.' : ''}`;
      box.innerHTML = `<canvas></canvas><p>${say}</p>${n && !full ? `<button class="leafy" data-k="open">${n > 1 ? 'Open one' : 'Open it'}</button>` : ''}`;
      const z = 44;
      U.paint(box.firstChild, 26 * (room - 1) + z, 42, c => {
        for (let i = room - 1; i >= 0; i--) {
          c.globalAlpha = i < n ? 1 : 0.2;
          crate(c, z / 2 + i * 26, 39, z * 0.8);
        }
        c.globalAlpha = 1;
      });
      if (n && !full) box.querySelector('.leafy').onclick = () => TE.box.open();
    });
  }

  /* the nest */
  const secs = e => e.left / D.x('egg.speed');
  // Why there cannot be another egg just now, or nothing.
  function whyNot() {
    const l = S.rares,
      tired = l.filter(r => r.z > 0);
    if (l.length < 2) return l.length ? 'It takes two, and you have one.' : 'It takes two.';
    if (l.length - tired.length < 2)
      return `They are lying down. You can try again in ${span(Math.max(1, tired.map(r => r.z).sort((a, b) => a - b)[Math.max(0, 1 - (l.length - tired.length))]))}.`;
    return '';
  }
  function drawNest() {
    const why = whyNot();
    part('#rNest', [S.eggs.map(e => [e.u, !e.left, e.c.p]), D.nests, S.rares.length > 1, R.full()], () => {
      const box = P.querySelector('.lie');
      box.innerHTML = '';
      eggs = S.eggs.map(e => {
        const ripe = !e.left,
          n = el(
            'div',
            'one',
            `<button class="warm" data-k="egg${e.u}"><canvas></canvas></button><div><b>${ripe ? 'It is moving' : esc(and((e.c.p || []).map(nick)) || 'An egg')}</b><p></p>${ripe ? '' : '<span class="pips"><i></i></span>'}</div>${ripe && !R.full() ? `<button class="leafy" data-k="hatch${e.u}">Hatch it</button>` : ''}`
          ),
          q = { e, n, cv: n.querySelector('canvas'), sq: 0, v: 0 },
          b = n.querySelector('.warm');
        b.setAttribute('aria-label', ripe ? 'The egg. It is moving' : 'The egg. Keep it warm');
        b.onclick = () => {
          if (!e.left) return hatch(e);
          q.v = calm() ? 0 : 9;
          const was = e.left;
          if (TE.nest && TE.nest.warm) TE.nest.warm(e);
          else A.sfx(R.warm(e.u) ? 'plop' : 'tick', { size: 0.6 });
          if (e.left < was && !calm()) warmer(b, was - e.left);
          drawNest();
        };
        if (ripe && !R.full()) n.querySelector('.leafy').onclick = () => hatch(e);
        box.append(n);
        return q;
      });
      if (!S.eggs.length || S.eggs.length < D.nests) {
        const n = el('div', 'one empty', `${S.eggs.length ? '' : '<canvas></canvas>'}<p></p>`);
        if (!S.eggs.length) U.paint(n.firstChild, 64, 56, c => lily(c, 32, 42, 29));
        box.append(n);
      }
      if (S.rares.length > 1) {
        const b = el('button', S.eggs.length >= D.nests ? 'quiet' : 'leafy', 'Breed two of them');
        b.dataset.k = 'breed';
        b.onclick = () => breed();
        box.append(b);
      }
    });
    for (const { e, n } of eggs) {
      const p = n.querySelector('p');
      if (!e.left) set(p, R.full() ? 'There is no room for anybody else. Let somebody go first.' : 'Somebody wants to come out.');
      else {
        set(p, `${span(Math.max(1, secs(e)))}${e.warm < e.secs / 3 ? ', and less if you keep it warm' : ', and as warm as it gets'}`);
        n.querySelector('.pips i').style.setProperty('--w', ((1 - e.left / e.secs) * 100).toFixed(1) + '%');
      }
    }
    const p = P.querySelector('.lie .empty p');
    if (p) set(p, why || (S.eggs.length ? 'There is room for another.' : 'It is empty.'));
  }
  // So many seconds less.
  function warmer(b, v) {
    const n = el('i', 'less', `−${+(v / D.x('egg.speed')).toFixed(1)} s`);
    b.append(n);
    n.animate(
      [
        { opacity: 0, transform: 'translate(-50%,4px)' },
        { opacity: 1, offset: 0.25 },
        { opacity: 0, transform: 'translate(-50%,-26px)' }
      ],
      { duration: 700, easing: 'ease-out' }
    ).onfinish = () => n.remove();
  }
  // nest.js knows how this is done properly, in the pond. Without it, whoever comes out is somebody you will want to have a look at.
  function hatch(e) {
    if (TE.nest && TE.nest.hatch) return TE.nest.hatch(e);
    const r = R.hatchEgg(e.u);
    if (r) card(r.u);
  }

  /* everybody */
  const tiles = new Map();
  // Whoever is left closes up instead of jumping, and somebody new comes out of nothing.
  function closeUp(change) {
    const was = new Map();
    if (begun && !calm() && P.offsetParent) for (const n of tiles.values()) if (n.offsetParent) was.set(n, n.getBoundingClientRect());
    change();
    if (!was.size) return;
    for (const n of tiles.values()) {
      const a = was.get(n),
        b = n.getBoundingClientRect(),
        x = a ? a.left - b.left : 0,
        y = a ? a.top - b.top : 0;
      if (!a)
        n.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.6 }, { transform: 'none' }], {
          duration: 320,
          easing: 'ease-out'
        });
      else if (Math.abs(x) + Math.abs(y) > 1)
        n.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 210, easing: 'cubic-bezier(.25,.9,.35,1)' });
    }
  }
  function drawAll() {
    const l = sorted(),
      box = P.querySelector('.folk');
    part('#rAll', [l.map(r => r.u), R.room], () => {
      set(P.querySelector('#rAll small'), l.length ? `${l.length} of ${R.room}` : '');
      for (const [u, n] of tiles)
        if (!R.of(u)) {
          tiles.delete(u);
          n.remove();
        }
      closeUp(() =>
        box.replaceChildren(
          ...l.map(r => {
            if (!tiles.has(r.u)) tiles.set(r.u, tile(r, { on: r => card(r.u) }));
            return tiles.get(r.u);
          })
        )
      );
      if (!l.length) box.append(el('p', 'soft', 'Nobody. They come in boxes, and later on out of eggs.'));
    });
    for (const n of tiles.values()) label(n);
  }

  /* ---------- what moves ---------- */
  const cards = new Map(); // what is open on top of the page, and what is going on in it
  let beat = 0,
    slowly = 0,
    wink = 1;
  V.join('step', dt => {
    work(4);
    if (stopped && buying()) stopped = false; // you have switched it on again yourself, in the shop
    for (const [d, q] of cards) d.isConnected ? q(dt) : cards.delete(d);
    if (!P || P.hidden || (beat += dt) < 0.066) return;
    const h = Math.min(0.2, beat);
    beat = 0;
    for (const o of stage) {
      if (!o.cv.isConnected) continue;
      o.q.asleep = o.r.z > 0;
      o.q.step(h);
      U.paint(o.cv, PW, PH, c => portrait(c, TE.variants.look(o.r), PW / 2, PH - 3, 108, PH - 6, o.q.pose()));
    }
    for (const q of eggs) if (q.cv.isConnected) drawEgg(q, h);
    // somewhere among the others, somebody blinks
    if ((wink -= h) < 0 && tiles.size && !todo.length) {
      wink = 0.5 + Math.random() * 1.5;
      const n = pick([...tiles.values()]);
      if (!n._shut) {
        face(n.firstChild, n._r, true);
        V.after(0.14, () => n.isConnected && face(n.firstChild, n._r));
      }
    }
  });
  function drawEgg(q, h) {
    q.v -= (q.sq * 190 + q.v * 9) * h;
    q.sq += q.v * h;
    const ripe = !q.e.left,
      t = (slowly += h);
    U.paint(q.cv, 64, 60, c => {
      lily(c, 32, 46, 29);
      TE.eggs.draw(c, q.e, 32, 49, 42, {
        t,
        ripe,
        squash: clamp(q.sq + (ripe && !calm() ? Math.sin(t * 13) * 0.22 * (Math.sin(t * 2.1) > 0 ? 1 : 0) : 0), -1, 1)
      });
    });
  }

  /* ---------- everything about one of them ---------- */
  function card(u) {
    const r = R.of(u);
    if (!r) return;
    seen.add(u);
    const d = U.dialog(
        `<button class="pic" aria-label="${esc(r.m)}"><canvas></canvas><i class="plate">${esc(tier(r).name)}</i></button><label class="called"><input maxlength="34" aria-label="Its name" autocomplete="off" spellcheck="false" enterkeyhint="done"></label><p class="sight"><b>${esc(cap(kind(r)))}.</b> ${esc(looks(r))}</p><p class="presently"></p>${told(r)}<p class="soft only"></p><p class="soft from">${from(r)}</p><div class="acts"></div>`,
        'onecard t' + r.t
      ),
      $ = q => d.querySelector(q),
      cv = $('.pic canvas'),
      q = sitter({ asleep: r.z > 0 }),
      name = $('.called input');
    d.style.setProperty('--tier', tier(r).col);
    d.setAttribute('aria-label', r.m);
    ink(d);
    name.value = r.m;
    fits(name);
    name.oninput = () => fits(name);
    name.onkeydown = e => e.key === 'Enter' && name.blur();
    name.onchange = () => {
      R.rename(u, name.value);
      name.value = r.m;
      fits(name);
      U.refresh();
    };
    // it watches your finger, and has something to say when it is touched
    d.addEventListener('pointermove', e => {
      const b = cv.getBoundingClientRect(),
        x = e.clientX - b.left - b.width / 2,
        y = e.clientY - b.top - b.height * 0.45,
        far = Math.hypot(x, y) || 1;
      q.watch = true;
      q.to = { x: (x / far) * Math.min(1, far / 60), y: (y / far) * Math.min(1, far / 60) };
    });
    $('.pic').onclick = () => {
      q.touch();
      A.sfx('ribbit', { id: r.k });
    };
    let W = 0,
      slow = 0;
    const H = matchMedia('(max-height: 430px) and (min-width: 600px)').matches ? innerHeight * 0.92 : innerHeight < 560 ? 130 : 168; // see rares.css
    cards.set(d, dt => {
      if ((slow -= dt) < 0) {
        slow = 0.12;
        W = $('.pic').clientWidth;
        q.asleep = r.z > 0;
        tell();
      }
      q.step(dt);
      if (W)
        U.paint(cv, W, H, c => scenery(c, W, H, r.t, q.t, () => portrait(c, TE.variants.look(r), W / 2, H * 0.86, W * 0.56, H * 0.74, q.pose())));
    });
    // what it is doing just now, and what you can do about it
    let mode = '',
      key = '';
    const foe = () => R.led().find(q => q.k === r.k && q !== r); // there is only ever one in charge of a kind
    function tell() {
      if (!R.of(u)) return d.close(); // it has left
      const on = S.lead.includes(u),
        me = S.me === u,
        does = and(helps(r).map(([id, m], i) => (i ? low : cap)(better(id, m)))),
        rival = foe(),
        // if there is no room, then as good as it can get, depending on who makes way
        v = !on && !rival && S.lead.length >= D.leadSlots ? Math.max(...S.lead.map((_, i) => R.would(u, i))) : R.would(u),
        much = pond(v).slice(1),
        than = `for the whole pond${rival && !on ? ' than with ' + rival.m : ''}`;
      set(
        $('.presently'),
        me
          ? 'This one is you. It is in charge of nobody.'
          : `${on ? 'It is in charge. ' + does : 'In charge: ' + low(does)}${!much || (v < 0 && !rival) ? '' : `, and that is ${much} ${v < 0 ? 'less' : 'more'} ${than}`}.`
      );
      set(
        $('.only'),
        r.z > 0
          ? `It is lying down for another ${span(Math.max(1, r.z))}. There has been an egg.`
          : me
            ? 'Everything above counts for as long as you are it.'
            : on
              ? ''
              : 'Everything above only counts while it is in charge, or while you are it.'
      );
      const k = [on, me, mode, S.lead, D.leadSlots, r.z > 0].join();
      if (k === key) return;
      key = k;
      hold($('.acts'), buttons);
    }
    function buttons() {
      const box = $('.acts'),
        on = S.lead.includes(u),
        me = S.me === u,
        rival = foe(),
        add = (cls, k, text, fn) => {
          const b = el('button', cls, text);
          b.dataset.k = k;
          b.onclick = fn;
          box.append(b);
          return b;
        },
        go = m => {
          mode = m;
          tell();
        };
      box.innerHTML = '';
      box.className = 'acts ' + mode;
      if (mode === 'swap') {
        // there is no room, so somebody has to make some
        box.append(el('p', '', '<b>Who makes way?</b>'));
        const l = el('div', 'folk');
        S.lead.forEach((w, i) => {
          const o = R.of(w),
            v = pond(R.would(u, i));
          if (o) l.append(tile(o, { on: () => take(i) }));
          if (o) label(l.lastChild, { tag: '', sub: v ? `pond ${v}` : '' });
        });
        arrows(l);
        box.append(l);
        add('quiet', 'no', 'Nobody', () => go(''));
      } else if (mode === 'free') {
        const k = Math.round((Math.pow(2, goodwill(r)) - 1) * 100);
        box.append(
          el(
            'p',
            '',
            `<b>Let ${esc(r.m)} go?</b> It will not be back. It puts in a word for you with whoever loses the boxes${k ? `, and the next one is as lucky as if you had poured in ${k}% more` : ', though they cannot like you any better than they do'}.`
          )
        );
        add('quiet', 'no', 'Keep it', () => go(''));
        add('leafy', 'yes', 'Let it go', () => {
          d.close();
          leave(r);
        });
      } else {
        if (!me && !on)
          add('leafy', 'lead', rival ? `Put in charge, instead of ${esc(nick(rival.m))}` : 'Put in charge', () => {
            if (rival || S.lead.length < D.leadSlots) take();
            else go('swap');
          });
        if (on)
          add('quiet', 'down', 'Stand down', () => {
            R.unlead(u);
            A.sfx('plop', { size: 0.5 });
            U.refresh();
            tell();
          });
        if (S.rares.length > 1)
          add('quiet', 'breed', 'Breed', () => {
            d.close();
            breed(u);
          });
        if (!me) add('quiet', 'free', 'Let go', () => go('free'));
      }
    }
    function take(slot) {
      if (!R.lead(u, slot)) return U.refuse($('.acts'));
      d.close();
      stepUp(u);
    }
    tell();
    return d;
  }
  // A long name has to breathe in, or the end of it cannot be read.
  let ruler = null;
  function fits(i) {
    const say = i.value || i.placeholder,
      key = i.clientWidth + say;
    if (i._fits === key) return;
    i._fits = key;
    const css = getComputedStyle(i),
      room = i.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    ruler = ruler || document.createElement('canvas').getContext('2d');
    ruler.font = '400 24px ' + css.fontFamily;
    i.style.fontSize = (room > 0 ? clamp((24 * room) / (ruler.measureText(say).width + 4), 12, 24) : 24).toFixed(1) + 'px';
  }
  // How much luckier the next box would be for letting it go (see release() in rares.js).
  function goodwill(r) {
    const B = S.box,
      had = B.kind || 0,
      was = R.patience();
    B.kind = had + 1 + r.t;
    const now = R.patience();
    B.kind = had;
    return now - was;
  }
  // Where it is from, and whom it has seen grow up.
  function from(r) {
    const p = (r.p || []).filter(Boolean).map(esc),
      v = r.v || 0;
    return `${p.length ? `Out of an egg. ${and(p)} ${p.length > 1 ? 'were its parents' : 'was its parent'}.` : 'Out of a box. Nobody knows who its parents were.'}${v ? ` It has seen ${v > 1 ? v + ' giga frogs' : 'a giga frog'} through, and is ${Math.round(X.VETERAN * Math.min(5, v) * 100)}% better at being in charge for it.` : ''}`;
  }
  // Up on the stump, where everybody can see it.
  function stepUp(u) {
    up = u;
    A.sfx('stepup');
    if (U.tab !== 'rares') return;
    draw();
    P.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  }
  function leave(r) {
    const n = tiles.get(r.u),
      gone = () => {
        R.release(r.u);
        A.sfx('letgo');
        U.refresh();
      };
    if (!n || !n.offsetParent || calm()) return gone();
    n.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translateY(-14px) scale(1.06,.94)', opacity: 1, offset: 0.4 },
        { transform: 'translateY(26px) scale(.6)', opacity: 0 }
      ],
      { duration: 320, easing: 'ease-in' }
    ).onfinish = gone;
  }

  // Water in the colour of its tier, some reeds, and somewhere to sit. For one of those nobody has ever heard of it is always night.
  const STARS = [
    [0.12, 0.3, 1.6],
    [0.2, 0.13, 1],
    [0.31, 0.36, 1.1],
    [0.39, 0.1, 1.5],
    [0.62, 0.09, 1.1],
    [0.7, 0.3, 1.6],
    [0.79, 0.14, 1.2],
    [0.9, 0.36, 1.1]
  ];
  function scenery(c, w, h, tr, t, who, o = tr === 5 ? { top: '#1c5a51', water: '#123f39', reed: '#0a2b27', stars: true } : {}) {
    if (N.scene(c, w, h, tr, t, who, o)) return;
    const col = o.water || X.TIERS[tr].col,
      top = o.top || mix(col, '#fffdf0', 0.42),
      reed = o.reed || mix(col, INK, 0.3);
    c.fillStyle = top;
    c.fillRect(0, 0, w, h);
    if (o.stars) {
      for (const [x, y, r] of STARS) {
        oval(c, w * x, h * y, r * 1.5, r * 1.5);
        c.fillStyle = `rgba(255,246,214,${calm() ? 0.8 : (0.6 + 0.35 * Math.sin(t * 1.7 + x * 40)).toFixed(2)})`;
        c.fill();
      }
      moon(c, w / 2, h * 0.46, h * 0.4);
    }
    oval(c, w / 2, h * 1.16, w * 0.86, h * 0.62);
    c.fillStyle = col;
    c.fill();
    const y = h * 0.84,
      r = Math.min(w * 0.3, h * 0.5);
    if (!o.bare)
      for (let i = 0; i < 3; i++) {
        const k = calm() ? (i + 1) / 3 : (t * 0.16 + i / 3) % 1;
        oval(c, w / 2, y, r * (1 + k * 0.9), r * (0.34 + k * 0.3));
        c.lineWidth = 2;
        c.strokeStyle = `rgba(255,255,255,${(0.5 * (1 - k)).toFixed(3)})`;
        c.stroke();
      }
    c.lineCap = 'round';
    c.strokeStyle = c.fillStyle = reed;
    for (const [x, tall, lean] of [[0.03, 0.62, 5], [0.075, 0.86, 9], [0.125, 0.5, 13], [0.88, 0.56, -12], [0.93, 0.8, -8], [0.975, 0.6, -4]]) {
      const sway = calm() ? 0 : Math.sin(t * 0.9 + x * 9) * 2,
        x0 = w * x,
        y1 = h * (1 - tall);
      c.beginPath();
      c.moveTo(x0 - 3.4, h + 2);
      c.quadraticCurveTo(x0 - 1, h * (1 - tall * 0.5), x0 + lean + sway, y1);
      c.quadraticCurveTo(x0 + 3, h * (1 - tall * 0.5), x0 + 3.4, h + 2);
      c.fill();
      if (tall > 0.75) {
        c.beginPath();
        c.lineWidth = 7;
        c.moveTo(x0 + lean * 0.62 + sway * 0.7, h * (1 - tall * 0.78));
        c.lineTo(x0 + lean * 0.86 + sway * 0.9, h * (1 - tall * 0.95));
        c.stroke();
      }
    }
    if (o.bare) return who && who();
    lily(c, w / 2, y, r);
    who();
  }

  /* ---------- who is to have this place? ---------- */
  function place(slot) {
    const l = sorted(able())
        .map(r => ({ r, v: R.would(r.u, slot) }))
        .sort((a, b) => b.v - a.v),
      d = U.dialog(
        '<h2>Who is in charge?</h2><p class="soft">Its whole kind catches more, wears its colours, and others come from far away to join.</p><div class="folk"></div>',
        'vacancy'
      );
    const box = d.querySelector('.folk');
    for (const { r, v } of l) {
      const n = tile(r, {
        on: () => {
          if (!R.lead(r.u, slot)) return U.refuse(n);
          d.close();
          stepUp(r.u);
        }
      });
      label(n, { sub: pond(v) && 'pond ' + pond(v) });
      box.append(n);
    }
    arrows(box);
    return d;
  }

  /* ---------- two of them ---------- */
  // What is bought by itself eats what you are saving up for. The switch for it is in the shop, and whoever is short of flies here finds it
  // here as well.
  const buyers = () => ['toads', 'stretch', 'up'].filter(k => D.add('auto.' + k) > 0),
    buying = () => (g.buying ? g.buying('') : buyers().some(k => S.auto[k] !== 0)),
    buy = on => {
      stopped = false;
      if (g.setBuying) g.setBuying('', on);
      else for (const k of buyers()) S.auto[k] = on ? 1 : 0;
    };
  let stopped = false; // by you, and here
  function breed(ua = 0, ub = 0) {
    if (!ua && !ub && S.rares.length === 2) [ua, ub] = sorted().map(r => r.u); // if there are only two, there is nothing to choose
    const two = [ua, ub],
      d = U.dialog(
        '<h2>Breed two of them</h2><div class="tub"><canvas></canvas><button data-i="0"></button><button data-i="1"></button></div><div class="both"><div></div><div></div><div></div></div><div class="folk abreast"></div><p class="aloud" aria-live="polite"></p><div class="out"></div><div class="till"><p class="thrift" hidden><span></span><button class="quiet" data-k="thrift"></button></p><button class="lay" data-k="lay"><span><b>Lay an egg</b><small class="when"></small></span><span class="pay"><span class="price"><i></i><b></b></span><small></small></span></button></div>',
        'couple'
      ),
      $ = q => d.querySelector(q),
      cv = $('.tub canvas'),
      line = $('.folk'),
      out = $('.out'),
      lay = $('.lay'),
      thrift = $('.thrift'),
      sit = [sitter({ watch: true, to: { x: 0.9, y: 0 } }), sitter({ watch: true, to: { x: -0.9, y: 0 } })];
    let W = 0,
      slow = 0,
      run = 9, // since these two met, in seconds
      m = null,
      tries = 0;
    const both = () => two.map(u => (u && R.of(u)) || null);
    d.setAttribute('aria-label', 'Breed two of them');
    // the ones who can come first, and after them whoever is lying down
    const list = sorted().sort((a, b) => (a.z > 0) - (b.z > 0));
    line.style.setProperty('--rows', list.length > 12 ? 2 : 1);
    for (const r of list) line.append(tile(r, { on: choose }));
    arrows(line);
    line.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || line.scrollWidth <= line.clientWidth) return;
      e.preventDefault();
      line.scrollLeft += e.deltaY;
    });
    d.querySelectorAll('.tub button').forEach(
      b =>
        (b.onclick = () => {
          const i = +b.dataset.i;
          if (!two[i]) return A.sfx('tick');
          two[i] = 0;
          A.sfx('plop', { size: 0.5 });
          show();
        })
    );
    function choose(r) {
      if (!R.of(r.u)) return now();
      const i = two.indexOf(r.u);
      if (i >= 0) two[i] = 0;
      else two[!two[0] ? 0 : 1] = r.u;
      show(i < 0);
    }
    // What somebody here would make with the one that has been chosen, written under them.
    function under(r) {
      const w = both().find(Boolean),
        q = w && w !== r && R.match(w, r);
      if (!q) return '';
      const [p, o] = q.blends,
        n = b => `<span class="${b.verb === b.mod ? 'alike' : ''}${b.name.length > 13 ? ' long' : ''}">${esc(b.name)}</span>`;
      return q.blends.length < 2 ? n(p) : q.blends.length < 3 ? n(p) + n(o) : `${n(p)}<span>${q.blends.length - 1} more</span>`;
    }
    function show(fresh) {
      const [p, q] = both();
      m = p && q ? R.match(p, q) : null;
      for (const n of line.children) {
        const on = two.includes(n._r.u);
        n.classList.toggle('on', on);
        n.setAttribute('aria-pressed', on);
        label(n, { under: under(n._r), tag: n._r.z > 0 ? span(n._r.z) : '' });
      }
      [p, q].forEach((r, i) => {
        const n = d.querySelectorAll('.both > div')[i * 2],
          b = d.querySelectorAll('.tub button')[i];
        n.innerHTML = r
          ? `<span class="in">${r.e.map(e => `<span>${dot(e, 24)}${X.ELEMENT[e].name}</span>`).join('')}</span><b>${esc(r.m)}</b>`
          : `<b class="soft">${two[1 - i] ? 'With whom?' : 'Who?'}</b>`;
        b.setAttribute('aria-label', r ? `Put ${r.m} back` : 'Nobody yet');
        b.disabled = !r;
        sit[i].asleep = !!r && r.z > 0;
      });
      out.innerHTML = m
        ? result(p, q)
        : `<p class="soft">${two[0] || two[1] ? 'Under each of them is what the two could do together.' : 'Two of them lay an egg. What comes out has a bit of both in its blood, and together that makes something neither of them can do.'}</p>`;
      ink(d);
      if (m) {
        const more = out.querySelector('.guess');
        more.onclick = () => guess(p, q);
        guess(p, q, true);
      }
      if (fresh) {
        const r = p && q ? null : p || q,
          first = r || p;
        sit.forEach(o => o.touch());
        A.sfx('blood', { a: first.e[0], b: m ? q.e[0] : '' });
        run = 0;
      }
      out.classList.toggle('fresh', !!fresh && !!m && !calm());
      // for whoever is listening and not looking
      if (m)
        set(
          $('.aloud'),
          `${nick(p.m)} and ${nick(q.m)}: ${and(m.blends.map(b => `${b.name}, ${odds(b.p)}`))}. ${m.tiers.map((v, t) => (v > 0.0005 ? `${X.TIERS[t].name}, ${odds(v)}.` : '')).join(' ')}`
        );
      now();
    }
    // Whose legs it will have.
    function legs(p, q) {
      const K = id => low(X.TOAD[id].name),
        half = [...new Set([p.w, q.w])].filter(k => k && k !== p.k);
      return p.k !== q.k
        ? `${cap(an(K(p.k)))} that is half ${K(q.k)}, or the other way round.`
        : `${cap(an(K(p.k)))}${half.length ? `, and half ${half.map(K).join(' or ')}` : ''}.`;
    }
    // How likely each tier is, the ordinary ones first. The numbers are the real ones, and a very narrow piece is still wide enough to be read.
    function chances() {
      const l = m.tiers.map((v, t) => ({ v, t, name: X.TIERS[t].name })).filter(o => o.v > 0.0005),
        piece = o =>
          `<span class="t${o.t}" style="--tier:${X.TIERS[o.t].col};flex-grow:${Math.max(0.08, o.v).toFixed(3)}"><b>${odds(o.v)}</b><small>${o.name}</small></span>`;
      return `<div class="odds" role="img" aria-label="${l.map(o => `${o.name}, ${odds(o.v)}`).join('. ')}">${l.map(piece).join('')}</div>`;
    }
    // What it may be good at, the certain ones first.
    function gifts() {
      const l = [...m.knacks].filter(k => X.KNACK[k.id]).sort((a, b) => b.p - a.p || b.lv - a.lv),
        room = Math.max(...m.tiers.map((v, t) => (v > 0.0005 ? X.TIERS[t].knacks : 0))) + 1,
        line = ({ id, lv, p }) => {
          const K = X.KNACK[id],
            sure = p >= 1;
          return `<li><i>${lv}</i><span><b>${esc(K.name)}.</b> ${esc(K.does(lv))}${sure ? ' <em>Both of them are, so it is one better.</em>' : ''}</span><strong>${sure ? 'certain' : odds(p)}</strong></li>`;
        };
      if (!l.length) return '';
      return `<h3>What it may be good at</h3><ul class="talents">${l.map(line).join('')}</ul>${l.length > room ? `<p class="soft">It has room for ${['none', 'one', 'two', 'three', 'four', 'five'][room]} of them.</p>` : ''}`;
    }
    // What might come of it.
    const result = (p, q) =>
      `${chances()}<ul class="talents">${m.blends.map(b => ability(b.verb, b.mod, odds(b.p))).join('')}</ul><p>${legs(p, q)}</p>` +
      `<button class="guess" data-k="guess" aria-label="It might look like this. Show me others"><span></span><small>Like this, perhaps. Or like this.</small></button>${gifts()}`;
    // Rolled with the same dice as the real one, so none of these is a promise.
    function guess(p, q, quietly) {
      const box = out.querySelector('.guess > span'),
        t = m.tiers.indexOf(Math.max(...m.tiers));
      forget();
      box.innerHTML = '';
      for (let i = 0; i < 4; i++) {
        const [a, b] = Math.random() < 0.5 ? [p, q] : [q, p],
          r = { u: 'try' + ++tried, k: a.k, l: TE.rares.mixLook(a.l, b.l, t) },
          cv = el('canvas');
        guesses.push(r.u);
        box.append(cv);
        U.paint(cv, 66, 56, c => {
          lily(c, 33, 45, 29);
          portrait(c, TE.variants.look(r), 33, 49, 58, 45);
        });
      }
      if (!quietly) {
        A.sfx('plop', { size: 0.4 + (tries++ % 4) * 0.2 });
        if (!calm())
          [...box.children].forEach((n, i) =>
            n.animate([{ transform: 'scale(.7,.5)' }, { transform: 'scale(1.06,1.1)' }, { transform: 'none' }], {
              duration: 240,
              delay: i * 45,
              fill: 'backwards',
              easing: 'ease-out'
            })
          );
      }
    }
    // The price goes by what the pond makes, so it is looked up all the time. And somebody may have got up.
    function now() {
      // whoever has left the pond in the meantime is not to be chosen any more
      const left = [...line.children].filter(n => !R.of(n._r.u));
      if (left.length) {
        left.forEach(n => n.remove());
        two.forEach((u, i) => (two[i] = R.of(u) ? u : 0));
        return show();
      }
      const [p, q] = both();
      if (p && q) m = R.match(p, q);
      const why = !m ? '' : m.why,
        nap = Math.max(p ? p.z || 0 : 0, q ? q.z || 0 : 0),
        next = S.eggs.length ? Math.min(...S.eggs.map(secs)) : 0;
      set(
        lay.querySelector('.when'),
        !m
          ? 'It takes two.'
          : why === 'nest'
            ? next
              ? `The nest is full for another ${span(Math.max(1, next))}.`
              : 'The nest is full. One in there wants to come out.'
            : why === 'rest'
              ? `${nick((p.z > q.z ? p : q).m)} is lying down for another ${span(Math.max(1, nap))}.`
              : why === 'room'
                ? 'There is no room for anybody else.'
                : `Hatches in ${span(m.secs)}. Both lie down for 4 min.`
      );
      lay.querySelector('.pay').hidden = !m;
      if (m) U.payment(lay, m.cost, !why && S.flies >= m.cost);
      if (m && why) set(lay.querySelector('.pay small'), '');
      // You may have set your heart on something else already, or somebody may be spending what you need for this.
      const goal = !!m && !why && !!S.save && !!U.goal,
        poor = !!m && !why && !goal && S.flies < m.cost && buyers().length > 0;
      if (thrift.hidden === (goal || poor)) thrift.hidden = !(goal || poor);
      thrift.lastChild.hidden = goal;
      if (goal) set(thrift.firstChild, `You are saving up for ${U.goal(S.save, 'a')}.`);
      if (poor) {
        set(
          thrift.firstChild,
          buying()
            ? 'Auto-buy is spending your flies.'
            : stopped
              ? 'Nothing is bought by itself until there is an egg.'
              : 'Nothing is bought by itself just now.'
        );
        set(thrift.lastChild, buying() ? 'Stop it' : 'Start it');
      }
      for (const n of line.children) {
        const z = n._r.z > 0;
        if (z || n._shut) label(n, { under: under(n._r), tag: z ? span(n._r.z) : '' });
      }
    }
    thrift.lastChild.onclick = () => {
      const on = buying();
      buy(!on);
      stopped = on; // and that is what it says: they go on again as soon as this has been paid for
      A.sfx('tick');
      now();
    };
    lay.onclick = () => {
      const [p, q] = both();
      if (!p || !q || !R.lay(p.u, q.u)) return U.refuse(lay);
      if (stopped && !buying()) buy(true);
      A.sfx('plop', { size: 1 });
      d.close();
      U.refresh();
    };
    d.addEventListener('close', forget);
    cards.set(d, dt => {
      if ((slow -= dt) < 0) {
        slow = 0.12;
        W = $('.tub').clientWidth;
        now();
      }
      run += dt;
      sit.forEach(o => o.step(dt));
      if (W) tub(cv, W, innerHeight < 431 ? 100 : innerHeight < 720 ? 118 : 150, both(), sit, run);
    });
    show(!!ua && !!ub);
    // start from the one you came with
    if (ua) {
      const n = line.querySelector(`[data-u="${ua}"]`);
      if (n) line.scrollLeft = n.offsetLeft - line.clientWidth / 2 + n.offsetWidth / 2;
    }
    return d;
  }
  let tried = 0;
  const guesses = [];
  // Nobody needs the ones that were only an idea.
  function forget() {
    const C = TE.toads.cache;
    for (const u of guesses.splice(0)) {
      const name = 'r.' + u + '.';
      for (const k of Object.keys(LOOKS)) if (k.startsWith(name)) delete LOOKS[k];
      if (C && C.keys) for (const k of [...C.keys()]) if (String(k).startsWith(name)) C.delete(k);
    }
  }
  // The two of them in the water, what is in their blood on its way to the middle, and an egg like the one it would be.
  const MEET = 0.42;
  function tub(cv, w, h, [p, q], sit, run) {
    U.paint(cv, w, h, c => {
      scenery(c, w, h, 0, sit[0].t, null, { top: '#8fcabb', water: '#3f9184', reed: '#1d5a52', bare: true });
      const y = h * 0.86,
        r = Math.min(w * 0.19, h * 0.4),
        xs = [w * 0.215, w * 0.785],
        e = h * 0.3,
        k = calm() ? 1 : clamp(run / MEET, 0, 1);
      [p, q].forEach((o, i) => {
        lily(c, xs[i], y, r);
        if (o) portrait(c, TE.variants.look(o), xs[i], y + r * 0.1, w * 0.36, h * 0.74, sit[i].pose());
        else if (!N.nobody(c, xs[i], y, r)) {
          // nobody yet
          c.save();
          c.setLineDash([6, 7]);
          c.lineWidth = 2.5;
          c.strokeStyle = 'rgba(255,246,214,.75)';
          c.lineCap = 'round';
          oval(c, xs[i], y - r * 0.62, r * 0.62, r * 0.58);
          c.stroke();
          c.restore();
        }
      });
      lily(c, w / 2, y + 2, r * 0.62);
      if (!p || !q) {
        if (N.empty(c, w / 2, y - e * 0.46, e * 0.36, e * 0.46)) return;
        c.save();
        c.setLineDash([5, 6]);
        c.lineWidth = 2;
        c.strokeStyle = 'rgba(255,246,214,.6)';
        oval(c, w / 2, y - e * 0.46, e * 0.4, e * 0.48);
        c.stroke();
        c.restore();
        return;
      }
      const since = run - MEET,
        both = p.e.filter(id => q.e.includes(id)), // the same thing from both sides, which is worth more
        egg = {
          u: 0,
          a: { k: p.k, l: p.l, e: p.e },
          b: { k: q.k, l: q.l, e: q.e },
          secs: 100,
          left: 60,
          warm: 0,
          s: (p.u * 7919 + q.u * 104729) % 99991,
          c: {}
        };
      if (k >= 1) {
        const jump = calm() ? 0 : Math.exp(-since * 8);
        if (!calm() && since < 0.7) meet(c, w / 2, y - e * 0.5, e, since / 0.7, p, q, both.length > 0);
        TE.eggs.draw(c, egg, w / 2, y + 2, e * 1.3 * (1 - jump * Math.cos(since * 21)), {
          t: sit[0].t,
          k: 0.4,
          squash: clamp(jump * Math.sin(since * 26), -1, 1)
        });
      } else
        [p, q].forEach((o, i) =>
          o.e.forEach((id, j) => {
            const s = clamp(k * 1.25 - j * 0.2, 0, 1),
              u = s * s * (3 - 2 * s),
              x0 = xs[i] + (i ? -1 : 1) * r * 0.3;
            drop(
              c,
              id,
              x0 + (w / 2 - x0) * u,
              y - r * 0.9 - Math.sin(u * Math.PI) * h * 0.3 + (r * 0.9 - e * 0.5) * u,
              8 + 4 * Math.sin(u * Math.PI)
            );
          })
        );
    });
  }

  // The moment they run together: a ring, and small drops of both. k: how much of it is over. gold: they were the same.
  function meet(c, x, y, z, k, p, q, gold) {
    if (N.meet(c, x, y, z, k, p.e.concat(q.e), gold)) return;
    const out = 1 - Math.pow(1 - k, 3);
    c.save();
    c.globalAlpha = 1 - k * k;
    for (const s of gold ? [1.5, 1.05] : [1.1]) {
      oval(c, x, y, z * (0.3 + s * out), z * (0.26 + s * 0.8 * out));
      c.lineWidth = z * 0.09 * (1 - k) + 1;
      c.strokeStyle = gold ? '#ffe27a' : '#fff6d6';
      c.stroke();
    }
    const n = gold ? 14 : 9,
      ids = p.e.concat(q.e);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.4,
        d = z * (0.3 + (gold ? 1.5 : 1.15) * out) * (0.8 + 0.25 * ((i * 7) % 3)),
        r = z * 0.07 * (1 - k * 0.7);
      oval(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85 + z * 0.5 * k * k, r + 1.2, r + 1.2);
      c.fillStyle = INK;
      c.fill();
      oval(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85 + z * 0.5 * k * k, r, r);
      c.fillStyle = gold && i % 2 ? '#ffe27a' : X.ELEMENT[ids[i % ids.length]].col;
      c.fill();
    }
    c.restore();
  }

  /* ---------- between two lives ---------- */
  // Your rares, as something to be. changed(): it is somebody else now.
  function picks(choice, changed) {
    const box = el('div', 'picks mine');
    for (const r of sorted()) {
      const n = tile(r, {
        on: () => {
          choice.me = r.u;
          choice.body = X.BODY[r.k] ? r.k : 'you';
          A.sfx('ribbit', { id: r.k });
          changed(r);
        }
      });
      n.setAttribute('aria-pressed', choice.me === r.u);
      n.dataset.b = 'me' + r.u;
      label(n, { tag: S.lead.includes(r.u) && choice.me !== r.u ? 'in charge' : '' });
      box.append(n);
    }
    arrows(box);
    return box;
  }
  const short = r => `${tier(r).name} ${kind(r)}.`;
  // What you get if you are this one.
  function being(r) {
    const B = X.BODY[r.k] || X.BODY.you;
    return `<p class="chosen"><b>${esc(r.m)}.</b> ${esc(short(r))} ${esc(B.rule)}</p>${told(r)}${S.lead.includes(r.u) ? '<p class="soft">It gives up its place in charge, because you are it.</p>' : ''}`;
  }

  /* ---------- for the shop ---------- */
  const when = () => S.rares.length > 0 || S.box.have > 0 || S.life.boxes > 0;

  /* ---------- sounds ---------- */
  // Each thing that can be in its blood is a note, and two of them are a chord. Two of the same are the same note, and an octave above it.
  const K = A && A.kit,
    NOTE = { storm: 0, moss: 1, ember: 2, moon: 3, frost: 4, gold: 5 };
  if (K)
    Object.assign(A.SFX, {
      blood(d, t, o) {
        const f = e => K.hz(K.degree(5 + NOTE[e]) + 12),
          play = (f, at, v) => {
            K.tone(d, at, 'triangle', [[0, f * 1.5], [0.025, f]], [[0.006, v], [0.12, v * 0.55], [0.6, 0]]);
            K.tone(d, at, 'sine', [[0, f * 2]], [[0.004, v * 0.5], [0.3, 0]]);
          };
        play(f(o.a), t, 0.12);
        if (!o.b) return;
        play(f(o.b) * (o.a === o.b ? 2 : 1), t + 0.09, 0.12);
        // and that is them running together
        K.tone(d, t + 0.34, 'sine', [[0, 180], [0.09, 420], [0.13, 460]], [[0.01, 0.16], [0.06, 0.1], [0.16, 0]]);
      },
      stepup(d, t) {
        [0, 2, 4].forEach((s, i) =>
          K.tone(d, t + i * 0.075, 'triangle', [[0, K.hz(K.degree(5 + s) + 12)]], [[0.006, 0.095], [0.09, 0.06], [0.42, 0]])
        );
        K.tone(d, t + 0.3, 'sine', [[0, 150], [0.06, 74]], [[0.003, 0.19], [0.12, 0]]);
      },
      letgo(d, t) {
        [4, 2, 1].forEach((s, i) =>
          K.tone(d, t + i * 0.11, 'sine', [[0, K.hz(K.degree(5 + s) + 12)]], [[0.01, 0.1], [0.1, 0.06], [0.5, 0]])
        );
        K.hiss(d, t + 0.3, 0.16, 0.14, 900, 300, 0.8);
      }
    });

  TE.rarepage = { build, draw, turn, when, news, card, breed, place, picks, being, short, told, ink, portrait, frame, tile, looks, kind, fits };
})(typeof window !== 'undefined' ? window : globalThis);
