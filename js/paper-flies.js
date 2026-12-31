/* Toadal Eclipse: the flies, out of paper. flies.js asks here first.
   Nothing in here does anything unless there is a table of sheets (sheets.js, TE.sheets.any).

   A fly is one picture and its shadow. Which picture: its coat, the way it goes, and where its wings are just now. There are two cuts of each,
   a large one and a small one that has been drawn for fifty pixels and less. Which of the two is settled once, when somebody is made, and stays
   with it until it has been swallowed, or it would change its head in mid-air.
   In everything here 100 is the size that drawFly is asked for: from wing tip to wing tip. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    P = (TE.paperFlies = {}),
    T = () => TE.sheetTable,
    data = name => (T().data && T().data[name]) || {},
    TAU = Math.PI * 2,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, k) => a + (b - a) * k,
    scene = () => TE.scene,
    dots = () => Math.min(root.devicePixelRatio || 1, 3);

  /* ---------- who there is ---------- */
  // Whatever a drawing has not got is shown by the next best one.
  const NEXT = { dive: 'arms', turn: 'arms', loop: 'arms', hover: 'arms', up: 'arms', back: 'arms', arms: 'right', rub: 'sitl', sitl: 'sit', sit: 'arms', dazedr: 'dazed', dazed: 'caught', caught: 'arms' },
    ODD = ['odd-a', 'odd-b', 'swarms'],
    BEAT = [0, 1, 0, 2]; // level, up, level, down
  const who = {};
  // By the name the game has for it: { name: 'grey', near, far: the sheets, steps: of whom each picture is there three times, tail, hook }
  function coat(id) {
    let q = who[id];
    if (q !== undefined) return q;
    const name = (data('flies').coats || {})[id] || (data('swarms').also || {})[id] || id,
      at = far => (T().things[`fly.${name}${far}.arms`] || T().things[`fly.${name}${far}.right`] || {}).in;
    q = at('') || at('.far') ? { name, near: at('') || at('.far'), far: at('.far') || at(''), poses: {} } : null;
    if (q)
      for (const d of ODD.map(data)) {
        if (!d.who || !d.who.includes(name)) continue;
        q.odd = d;
        q.steps = d.steps && d.steps[name];
        q.play = d.play && d.play[name];
        q.points = (d.points && d.points[name]) || {};
      }
    return (who[id] = q);
  }
  // The small cut, or the large one? In the pond that goes by how large somebody is, and on a page by how many dots the small one has got.
  const grain = id => {
      const w = Math.min(root.screen.width, root.screen.height * 1.15) * Math.min(root.devicePixelRatio || 1, 2),
        list = T().sheets[T().things[id].in];
      return T().things[id].unit * list[Math.min(list.length - 1, w > 1900 ? 2 : w > 1400 ? 1 : 0)][1];
    },
    tiny = (q, size, dot, pond) => {
      const far = [`fly.${q.name}.far.arms`, `fly.${q.name}.far.right`].find(id => T().things[id]);
      return pond ? (size * dot) / scene().dpr < 50 : !far || size * dot < 115 * grain(far);
    };
  // The thing to be laid down, or null while its sheet is not there. The other cut will do meanwhile, and so will another pose.
  function thing(q, small, pose) {
    const key = pose + (small ? 's' : 'n');
    let list = q.poses[key];
    if (!list) {
      list = q.poses[key] = [];
      for (const far of small ? ['.far', ''] : ['', '.far'])
        for (let p = pose; p; p = NEXT[p]) {
          const id = `fly.${q.name}${far}.${p}`;
          if (T().things[id]) {
            list.push([id, p]);
            break;
          }
        }
    }
    for (const s of list) if (TE.sheets.has(s[0])) return s;
    return null;
  }

  /* ---------- laying one down ---------- */
  // No two of them are of one size, but nobody can tell a tenth: so they share their pictures, always one that has a few dots more than it needs.
  const STEP = Math.log(1.12),
    snap = px => Math.exp(Math.ceil(Math.log(px) / STEP - 1e-6) * STEP);
  // What there is on the screen for the hour it is.
  const hour = { at: -1 };
  function now() {
    const V = scene();
    if (hour.at === V.t) return hour;
    hour.at = V.t;
    const L = V.bg.light() || {},
      S = data('flies').shade,
      name = (L.night || 0) > 0.5 || V.moon.gone ? 'night' : (L.noon || 0) > 0.5 ? 'day' : 'evening';
    hour.shade = `rgb(${S ? S.colour[name] : [6, 18, 24]})`;
    return hour;
  }
  // One picture, turned, cut to its size once. dot: how many dots a pixel has here. o: { full: how large it is when it is grown, zone, deep: how
  // much shadow, alpha, page: it is not in the pond, and will not be asked for again }
  const did = {}, // which of its pictures a fly was last, by its name
    POSE = /\.(arms|up|left|right|caught)\*?$/;
  function lay(c, id, frame, x, y, size, turn, dot, o) {
    if (o.page) {
      // made much smaller in one go, a fly is a few crumbs of black and white: then it is cut to its size once, and copied
      const m = c.getTransform();
      return TE.sheets.draw(c, id, x, y, size, { units: 100, frame, turn, keep: size * Math.hypot(m.a, m.b) < 60 * grain(id) ? 1 : 0 });
    }
    let full = o.full || size;
    while (size < full * 0.5 && full > 8) full /= 2; // somebody who is only just coming: half as large, then a quarter
    const loose = turn || id.includes('.caught'), // on its way home it is another size in every frame
      px = loose ? snap(full * dot) : Math.max(4, Math.round(full * dot)), // whoever keeps upright lies dot on dot, and is as large as so many whole dots
      // a picture that is turned is a little softer than one that is not, and on a plain screen one can see that: so it has more dots than it needs, if there are any
      more = loose && dot < 1.6 ? clamp((100 * grain(id)) / px, 1, 1.3) : 1,
      t = T().things[id],
      a = c.globalAlpha;
    let s = null,
      z = loose ? size / (px * more) : size / full / dot;
    if (!TE.sheets.handy(id, px * more, frame, 100)) {
      // its sheet is asleep (sheets.js). For three frames it does what it did last time, or whatever it did before that, or if it is only just coming, it comes
      // three frames later
      const last = [t, POSE.test(id) && did[id.split('.')[1]]].find(q => q && q.last && TE.sheets.pile.get(q.last));
      if (last) (s = TE.sheets.pile.get(last.last)), (z = size / last.near);
      else if (o.only ? !TE.sheets.wake(t.in) : TE.sheets.later(t.in, c)) return true;
    }
    if (!s) {
      s = TE.sheets.cut(id, px * more, frame, 100);
      t.last = s.key;
      t.near = px * more;
      if (POSE.test(id)) did[id.split('.')[1]] = t;
    }
    if (!loose) (x = Math.round(x * dot) / dot), (y = Math.round(y * dot) / dot);
    if (o.only) return set(c, flat(s), s, x, y, turn, z);
    if (o.alpha !== undefined) c.globalAlpha = a * o.alpha;
    if (o.deep) {
      const d = (3.4 + size * 0.07) * Math.pow(size / 100, size < 100 ? 0.3 : 0.52) * o.deep,
        b = c.globalAlpha;
      c.globalAlpha = b * 0.36;
      set(c, flat(s), s, x - 0.68 * d, y + 0.73 * d, turn, z);
      c.globalAlpha = b;
    }
    set(c, o.zone ? TE.light.lit(s.key, s.cv, o.zone, 1, 1, { paper: o.zone === 'far' ? 0 : 1 }) : s.cv, s, x, y, turn, z);
    c.globalAlpha = a;
    return true;
  }
  // What its shadow is made of.
  function flat(s) {
    const col = now().shade,
      key = s.key + '|' + col;
    return (TE.sheets.pile.get(key) || TE.sheets.pile.put(key, { cv: TE.sheets.shape(s.cv, col), base: s.cv })).cv;
  }
  function set(c, cv, s, x, y, turn, z) {
    c.save();
    c.translate(x, y);
    if (turn) c.rotate(turn);
    c.scale(z, z);
    c.drawImage(cv, s.x, s.y);
    c.restore();
  }

  /* ---------- which picture ---------- */
  const seen = new WeakMap(); // what is remembered of each: { full, small, pose, since, turn, at, x, y }
  const HOLD = 0.25;
  // Where somebody is going: by what it wants, or, if somebody else is moving it, by where it has got to.
  function going(o, m, x, y, dt) {
    if (!o.held && (o.vx || o.vy)) return [o.vx, o.vy];
    if (dt > 0 && m.x !== undefined) {
      const k = Math.min(1, dt * 9);
      m.vx = lerp(m.vx || 0, (x - m.x) / dt, k);
      m.vy = lerp(m.vy || 0, (y - m.y) / dt, k);
    }
    return [m.vx || 0, m.vy || 0];
  }
  function pose(q, o, m, vx, vy) {
    const V = scene(),
      slow = Math.hypot(vx, vy) < V.U * 0.03;
    if (o.leaving && !q.odd) return 'back';
    if (slow) return m.small ? 'hover' : 'arms';
    if (vx > 1.1 * Math.abs(vy)) return 'right';
    if (vx < -1.1 * Math.abs(vy)) return 'left';
    return vy < 0 ? 'up' : 'arms';
  }
  function tilt(p, vx, vy) {
    if (p === 'right' || p === 'left') return clamp(Math.atan2(vy, Math.abs(vx)) * (p === 'right' ? 1 : -1), -0.5, 0.5);
    if (p === 'up') return clamp(Math.atan2(vx, -vy), -0.5, 0.5);
    return clamp(vx / (scene().U * 0.2), -1, 1) * 0.25;
  }
  // Three pictures of its wings; whoever gallops or burns has three of that as well, and each with all three.
  const step = (q, t, seed) => q.steps.play[Math.floor((t + 9 + (seed || 0)) * q.steps.perSecond) % q.steps.play.length];
  function beat(q, p, t, seed) {
    const w = BEAT[Math.floor((t + 9) * 30) & 3];
    return q.steps && q.steps.of.includes(p) ? step(q, t, seed) * 3 + w : w;
  }
  const held = flap => (flap === undefined ? -1 : flap < 0.25 ? 1 : flap > 0.75 ? 2 : 0);

  /* ---------- the one place where it all comes in ---------- */
  // What drawFly is asked for, and o: whose picture it is, if it is anybody's ({ vx, .. } somebody in the air, anything else is on a tongue), or
  // the name of a pose. Says whether there was anything to lay down.
  P.part = null; // a canvas that somebody is putting a piece of the pond together on (paper-toads.js)
  P.draw = function (c, id, x, y, size, t, rot, flap, mist, o) {
    if (!TE.sheets.any) return false;
    const q = coat(id);
    if (!q) return false;
    const V = scene(),
      mt = c.getTransform(),
      dot = Math.hypot(mt.a, mt.b) || 1,
      pond = c === V.c || c === P.part;
    let p = 'arms',
      turn = rot || 0,
      f = held(flap),
      deep = pond ? 1 : 0,
      full = size,
      m = null;
    if (o && typeof o === 'object') {
      m = seen.get(o);
      if (!m) seen.set(o, (m = { since: -9, at: V.t, seed: o.seed === undefined ? Math.random() * 99 : o.seed }));
      const grown = o.vx !== undefined ? size / Math.max(0.02, o.grow === undefined ? 1 : o.grow) : Math.max(size, o.size || 0);
      if (!m.full || Math.abs(m.full / grown - 1) > 0.02) m.full = grown;
      if (m.small === undefined || o.past) m.small = tiny(q, m.full, dot, pond);
      full = m.full;
    }
    if (size < 1) return !!thing(q, false, 'arms');
    if (typeof o === 'string') {
      p = o;
      deep = 0;
      f = q.steps && q.steps.of.includes(p) ? step(q, t, 0) * 3 + Math.max(0, f) : Math.max(0, f);
    } else if (o && o.vx === undefined) {
      p = 'caught';
      deep = 0;
    } else if (o) {
      const dt = clamp(V.t - m.at, 0, 0.1);
      m.at = V.t;
      if (o.past && q.name === 'ace') return ace(c, q, id, o, m, x, y, size, t, turn, dot);
      if (o.daze > 0) return dazed(c, q, o, m, x, y, size, t, rot, dot);
      if (o.still && o.perch) return sits(c, q, o, m, x, y, size, t, dot, mist);
      const [vx, vy] = going(o, m, x, y, dt);
      m.x = x;
      m.y = y;
      p = pose(q, o, m, vx, vy);
      if (p !== m.pose && V.t - m.since < HOLD) p = m.pose;
      if (p !== m.pose) {
        m.pose = p;
        m.since = V.t;
      }
      const to = tilt(p, vx, vy);
      m.turn = m.turn === undefined ? to : lerp(m.turn, to, Math.min(1, dt * 9));
      turn = m.turn;
    }
    const small = m ? m.small : tiny(q, size, dot, pond),
      s = thing(q, small, p);
    // On a page it is painted once, and then again as soon as the sheet has come that it was painted without (sheets.js counts them, ui.js paints).
    if (!pond && (!s || s[0].includes('.far.') !== small) && q.near) want(small ? q.far : q.near);
    if (!s) return TE.sheets.coming(q.far) || TE.sheets.coming(q.near);
    if (f < 0) f = beat(q, s[1], t, m ? m.seed : 0);
    // on a page there is just room for the others, but not for its tail
    if (!pond && q.name === 'dragon') (y -= size * 0.13), (size *= 0.86);
    return whole(c, q, s, f, x, y, size, turn, t, dot, { full, deep, zone: pond ? (mist ? 'far' : 'hero') : '', page: !pond }, m);
  };
  // Most of them are one picture. The dragon has a tail, and the crane a hook, and those move by themselves: then it is several, and their shadow
  // is put together first, or it would be twice as dark at every joint.
  function whole(c, q, s, f, x, y, size, turn, t, dot, o, m) {
    const tail = q.name === 'dragon' && q.odd.tail,
      star = s[0].endsWith('*') ? '*' : '', // it is from the finer sheet (paper-pairs.js), and so are its parts
      { hook, hub } = (q.points && q.points[s[1]]) || {};
    if (hub && lay(c, s[0], f, x, y, size, turn, dot, o)) return hands(c, q, s, hub, x, y, size, turn, t, dot, o);
    if (!tail && !hook) return lay(c, s[0], f, x, y, size, turn, dot, o);
    const far = s[0].includes('.far.') ? '.far' : '',
      own = `fly.${q.name}${far}.`,
      parts = [[s[0], f, 0, 0, 0]];
    if (tail) hang(parts, tail, own, s[1], t, m ? m.seed : 0, star);
    else parts.push([own + 'hook' + star, 0, ...hook, plumb(m, turn, t) - turn]);
    if (!parts.every(p => TE.sheets.has(p[0]))) return lay(c, s[0], f, x, y, size, turn, dot, o);
    const k = size / 100,
      cos = Math.cos(turn) * k,
      sin = Math.sin(turn) * k,
      at = (p, X, Y) => [X + p[2] * cos - p[3] * sin, Y + p[2] * sin + p[3] * cos];
    if (o.deep) {
      const r = size * 1.7,
        n = Math.ceil(2 * r * dot),
        g = (pen = pen || document.createElement('canvas').getContext('2d')),
        d = (3.4 + size * 0.07) * Math.pow(size / 100, size < 100 ? 0.3 : 0.52) * o.deep,
        a = c.globalAlpha;
      if (g.canvas.width < n) g.canvas.width = g.canvas.height = n;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, n, n);
      g.scale(dot, dot);
      for (const p of parts) lay(g, p[0], p[1], ...at(p, r, r), size, turn + p[4], dot, { full: o.full, only: true });
      c.globalAlpha = a * 0.36;
      c.drawImage(g.canvas, 0, 0, n, n, x - r - 0.68 * d, y - r + 0.73 * d, 2 * r, 2 * r);
      c.globalAlpha = a;
    }
    for (const p of parts) lay(c, p[0], p[1], ...at(p, x, y), size, turn + p[4], dot, { ...o, deep: 0 });
    return true;
  }
  let pen = null;
  // The time goes much too fast. On a tongue it stands still.
  function hands(c, q, s, [hx, hy], x, y, size, turn, t, dot, o) {
    const id = `fly.${q.name}${s[0].includes('.far.') ? '.far' : ''}.hand${s[0].endsWith('*') ? '*' : ''}`,
      k = size / 100,
      cos = Math.cos(turn) * k,
      sin = Math.sin(turn) * k,
      a = s[1] === 'caught' ? [2, 3.7] : [(t * 7) / 9, t * 7];
    if (TE.sheets.has(id)) for (let i = 0; i < 2; i++) lay(c, id, i, x + hx * cos - hy * sin, y + hx * sin + hy * cos, size, turn + a[i], dot, { ...o, deep: 0 });
    return true;
  }
  const RAD = Math.PI / 180;
  // The joints of the tail, the tip first, in front of the body in the list because they are behind it.
  function hang(parts, tail, own, pose, t, seed, star) {
    const way = tail.way[pose] || 'down',
      from = tail[way],
      limp = pose === 'caught',
      a = i => ((limp ? 0 : from.rest[i]) + 13 * Math.sin(2.6 * t + seed - 0.62 * i) * (0.35 + 0.13 * i) * (limp ? 0.5 : 1)) * RAD;
    let [u, v] = from.pin;
    for (let i = 0; i <= tail.count; i++) {
      const b = a(i);
      parts.unshift([own + 'tail.' + way + star, i, u, v, b - tail.turn[way] * RAD]);
      u -= Math.sin(b) * (tail.length[i] || 0);
      v += Math.cos(b) * (tail.length[i] || 0);
    }
  }
  // The hook hangs straight down whatever the crane does, only a little later: a spring, 1.1 seconds from one side to the other and back.
  function plumb(m, turn, t) {
    if (!m) return 0.06 * Math.sin(t * 2);
    const V = scene(),
      dt = clamp(V.t - (m.hung === undefined ? V.t : m.hung), 0, 0.05),
      w = TAU / 1.1;
    m.hung = V.t;
    m.swing = m.swing === undefined ? 0 : m.swing;
    m.fast = (m.fast || 0) + (-w * w * m.swing - 2.2 * (m.fast || 0)) * dt + (turn - (m.last === undefined ? turn : m.last)) * 3;
    m.last = turn;
    m.swing = clamp(m.swing + m.fast * dt, -1, 1);
    return m.swing;
  }

  /* ---------- in the pond ---------- */
  // Somebody ordinary, and whoever is not like the others paints itself (chase.js, bets.js).
  P.air = (c, f, mist) => TE.sheets.any && !f.paint && P.draw(c, f.hat ? HAT : f.look || f.type, f.x, f.y, f.size * f.grow, f.t, f.rot, f.still ? 0.06 : undefined, f.deep < 0 ? mist : '', f);
  // Somebody odd. Behind it there is a ring of straw, and that is as much of it as there is time left. Snips of slate: how often you still have to.
  // Somebody has bet you that you cannot catch the one with the hat (bets.js). The richest of them wear one anyway.
  const HAT = 'fly8';
  P.hatted = () => TE.sheets.any && !!coat(HAT) && (bring(HAT), !!thing(coat(HAT), true, 'arms'));
  // Stuck. r: how large the parcel is going to be.
  P.web = (c, id, x, y, r, turn) => {
    if (!TE.sheets.any || !coat(id)) return false;
    return P.draw(c, id, x, y, r * 1.9, 0, turn, 0, '', id === 'gold' ? 'up' : 'caught');
  };
  // Are there paper flies at all, for whoever paints something round them.
  Object.defineProperty(P, 'on', { get: () => TE.sheets.any && !!coat('fly') });
  P.odd = (c, f, U) => {
    if (!TE.sheets.any || !coat(f.type)) return false;
    const V = scene();
    bring(f.type);
    const k = f.type === 'dragon' ? 1 + Math.min(0.5, (1 - (f.left || 1)) * 0.6) : 1,
      size = f.size * 1.12 * k,
      x = f.x + (f.hurt ? (Math.random() - 0.5) * 6 : 0),
      r = f.size * (f.type === 'dragon' ? 1.08 : 0.95) * k;
    // it has only just come in from the side, and its picture is on the way: better nobody for a moment than somebody else
    if (!thing(coat(f.type), size < 50, 'arms')) return V.t - (first.get(f) || (first.set(f, V.t), V.t)) < 1.2;
    if (!f.leaving) ring(c, f.x, f.y, r * f.grow, clamp(f.left === undefined ? 1 : f.left, 0, 1), f.seed, U);
    P.draw(c, f.type, x, f.y, size * f.grow, f.t, f.rot * 0.5, undefined, '', f);
    if (f.hp > 1) snips(c, f.x, f.y + r + U * 0.016, Math.min(f.hp, 10), U);
    if (f.ate >= 1) V.text(c, f.x, f.y + r + U * 0.036, TE.fmt(f.ate * 3), U * 0.03, '#ffe27a');
    return true;
  };
  const first = new WeakMap();
  // Cut out with scissors, so it is nowhere quite round.
  function ring(c, x, y, r, left, seed, U) {
    if (r < 2) return;
    const n = Math.max(1, Math.round(left * 40)),
      w = Math.max(1.8, U * 0.0062),
      path = (dx, dy) => {
        c.beginPath();
        for (let i = 0; i <= n; i++) {
          const a = -Math.PI / 2 + (TAU * left * i) / n,
            q = r * (1 + 0.012 * Math.sin(a * 5 + seed) + 0.008 * Math.sin(a * 11 + seed * 3));
          c[i ? 'lineTo' : 'moveTo'](x + dx + Math.cos(a) * q, y + dy + Math.sin(a) * q);
        }
      },
      a = c.globalAlpha;
    c.lineCap = 'butt';
    c.lineJoin = 'miter';
    c.lineWidth = w;
    c.globalAlpha = a * 0.36;
    path(-w * 0.6, w * 0.65);
    c.strokeStyle = now().shade;
    c.stroke();
    c.globalAlpha = a;
    path(0, 0);
    c.strokeStyle = TE.light.veiled('#e3cf95', 'hero', 1);
    c.stroke();
  }
  function snips(c, x, y, n, U) {
    const z = U * 0.0062;
    for (const [dx, dy, col] of [
      [-z * 0.35, z * 0.4, now().shade],
      [0, 0, '#93a9b4']
    ]) {
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const X = x + dx + (i - (n - 1) / 2) * z * 2.5,
          Y = y + dy + (i % 2) * z * 0.25;
        c.moveTo(X - z, Y - z * 0.5);
        c.lineTo(X + z * 0.75, Y - z * 0.8);
        c.lineTo(X + z, Y + z * 0.55);
        c.lineTo(X - z * 0.7, Y + z * 0.8);
        c.closePath();
      }
      c.fillStyle = col;
      c.fill();
    }
  }

  /* ---------- sitting on somebody ---------- */
  // Small things that lie on the sheet of the story as well as on the one for the rest: that one is always here.
  const little = id => [id + '@flies-small', id].find(TE.sheets.has);
  // Its feet are where it sits. Now and then a flick of the wings, and in between it rubs its hands.
  function sits(c, q, o, m, x, y, size, t, dot, mist) {
    const edge = o.perch.dy > -0.5,
      p = (edge ? o.perch.dx > 0 : m.seed % 2 < 1) ? 'sitl' : 'sit',
      s = thing(q, m.small, p);
    if (!s) return false;
    const V = scene(),
      u = (V.t + m.seed) % (2 + (m.seed % 2)),
      f = u < 0.12 ? 1 : Math.floor(V.t * 5 + m.seed) % 2 && u > 0.8 ? 2 : 0,
      ring = little('fly.sitting.ring');
    m.pose = p;
    if (ring) {
      // it stands behind whoever carries the fly, so only what is above its feet is seen
      const k = Math.floor((V.t + m.seed) / 0.25);
      c.save();
      c.beginPath();
      c.rect(x - size, y - size * 2, size * 2, size * 2.06);
      c.clip();
      lay(c, ring, k & 1 ? 0 : 1, x, y - size * 0.24, size, ((k >> 1) * 5 * Math.PI) / 180, dot, { full: m.full });
      c.restore();
    }
    return lay(c, s[0], f, x, y, size, 0, dot, { full: m.full, zone: mist ? 'far' : 'hero' });
  }

  /* ---------- the one with the bent wing ---------- */
  // Somewhere on its own: on the ladder, on a card, on your head. still: it sits, and x, y is the middle of it, as it always was.
  P.bent = function (c, x, y, size, t, rot, still) {
    if (!TE.sheets.any) return false;
    const m = c.getTransform(),
      dot = Math.hypot(m.a, m.b) || 1,
      pond = c === scene().c,
      small = (size * dot) / (pond ? scene().dpr : dots()) < 50,
      s = thing(coat('bent'), small, still ? 'sitl' : 'arms');
    if (!s) return bring('bent'), false;
    const low = still ? size * 0.2 : 0;
    return lay(c, s[0], still ? 0 : beat({}, 'arms', t), x - Math.sin(rot || 0) * low, y + Math.cos(rot || 0) * low, size, rot || 0, dot, { page: !pond, zone: pond ? 'hero' : '', deep: pond && !still ? 1 : 0 });
  };
  // On her forehead, or it would cover her eyes. k: how far it has come.
  P.hang = (f, k, r) => {
    const at = TE.sheets.any && coat('bent') && data('flies').sheets.bentHang;
    if (!at) return;
    f.x += at[0] * r * k;
    f.y += at[1] * r * k;
  };
  // Outside the Moon it has its colours, and inside there is only the shape of it: the same picture in the same place, cut off at her rim.
  P.crossing = function (c, f, [mx, my, r]) {
    const V = scene();
    if (!TE.sheets.any) return false;
    if (!TE.sheets.has('fly.bent.right')) return TE.sheets.coming('fly.bent.right');
    let m = seen.get(f);
    if (!m) seen.set(f, (m = { at: V.t, x: f.x, y: f.y, seed: f.seed, pose: 'right', since: V.t }));
    const [vx, vy] = going(f, m, f.x, f.y, clamp(V.t - m.at, 0, 0.1)),
      fast = Math.hypot(vx, vy) > V.U * 0.12;
    m.at = V.t;
    m.x = f.x;
    m.y = f.y;
    const p = fast ? (vx < 0 ? 'left' : 'right') : 'left';
    if (p !== m.pose && V.t - m.since > HOLD) {
      m.pose = p;
      m.since = V.t;
    }
    const w = beat({}, m.pose, f.t),
      d = Math.hypot(f.x - mx, f.y - my),
      half = f.size * 0.75,
      in_ = d < r + half && !V.moon.gone,
      o = { full: f.size, zone: 'hero', deep: 1 };
    c.save();
    c.beginPath();
    if (in_) {
      c.rect(-99, -99, V.W + 198, V.H + 198);
      c.arc(mx, my, r, 0, TAU);
      c.clip('evenodd');
    }
    lay(c, 'fly.bent.' + m.pose, w, f.x, f.y, f.size, f.rot, V.dpr, o);
    c.restore();
    if (!in_) return true;
    c.save();
    c.beginPath();
    c.arc(mx, my, r, 0, TAU);
    c.clip();
    lay(c, 'fly.bent.shadow.' + m.pose, w, f.x, f.y, f.size, f.rot, V.dpr, { full: f.size });
    c.restore();
    return true;
  };

  /* ---------- the bot that has come to help ---------- */
  // It has its own sheet: with toads one picks up the eyelids. dark: there is not much left in it, or nothing.
  const BOT = 'odd-b-helper';
  P.helper = function (c, x, y, size, turn, dark) {
    if (!TE.sheets.any || !coat('bot')) return false;
    want(BOT);
    const q = coat('bot'),
      V = scene(),
      id = 'fly.bot.' + (dark ? 'off' : 'help');
    if (!TE.sheets.has(id)) return P.draw(c, 'bot', x, y, size, V.t, turn);
    return lay(c, id, dark ? 0 : beat(q, 'help', V.t), x, y, size, turn, V.dpr, { zone: 'hero', deep: 1 });
  };
  // Three lengths of tube, one inside the other, and a hand. w: how thick
  P.reach = function (c, x0, y0, x, y, w) {
    if (!TE.sheets.any || !TE.sheets.has('fly.bot.tube')) return false;
    const V = scene(),
      a = Math.atan2(y - y0, x - x0),
      l = Math.hypot(x - x0, y - y0) / 3,
      size = w * 13;
    for (let i = 2; i >= 0; i--) {
      const s = TE.sheets.cut('fly.bot.tube', snap(size * V.dpr), i, 100),
        n = s.cv.width,
        h = s.cv.height;
      c.save();
      c.translate(lerp(x0, x, i / 3), lerp(y0, y, i / 3));
      c.rotate(a);
      c.drawImage(TE.light.lit(s.key, s.cv, 'hero', 1, 1, { paper: 1 }), 0, 0, n, h, 0, -h / 2 / V.dpr, l + 1, h / V.dpr);
      c.restore();
    }
    return true;
  };
  P.hand = (c, x0, y0, x, y, w) => TE.sheets.any && TE.sheets.has('fly.bot.hand') && lay(c, 'fly.bot.hand', 0, x, y, w * 11, Math.atan2(y - y0, x - x0), scene().dpr, { zone: 'hero' });

  /* ---------- for whoever calls one by its name ---------- */
  // FLIES[id](c, f, t) in flies.js paints somebody 40 units large, where the canvas happens to be: on a ladder, in a book, on a stick. Now that is a picture as well.
  P.dress = function (list) {
    for (const id in list) {
      const old = list[id];
      if (!old.paper) (list[id] = (c, f, t) => P.draw(c, id, 0, 0, 40, t || 0, 0, f, '', 'arms') || old(c, f, t)).paper = true;
    }
  };

  /* ---------- in the evening ---------- */
  // The midges come out of the water, and so does what they are in front of: three torn sheets of thin paper that are pushed up through a slit, and slide past each other.
  // When there are fewer of them the sheets go down again, and when they have gone, so have the sheets. Nothing in here fades.
  P.dusty = () => TE.sheets.any && TE.sheets.has('midge.one') && !!column();
  const column = () => {
    const V = scene(),
      name = V.H * 0.55 > V.U * 0.76 ? 'tall' : 'wide';
    return ['midges.' + name, name === 'tall' ? 'midges.wide' : 'midges.tall'].find(TE.sheets.has);
  };
  P.smoke = function (c, M, out, { middle, spire }) {
    if (!P.dusty()) return false;
    const V = scene(),
      t = Math.max(0, M.t),
      id = column(),
      high = data('swarms').heights[id.slice(7)],
      wide = V.U * 0.2, // of 100 units
      k = clamp(t / 3.1, 0, 1),
      come = k * k * (3 - 2 * k) * out;
    c.save();
    c.beginPath();
    c.rect(0, 0, V.W, M.base);
    c.clip();
    for (const q of M.cols) {
      const some = q.thick.reduce((a, b) => a + b, 0) / q.thick.length,
        full = (M.base - M.top) * q.roof,
        foot = middle(q, 0, t),
        point = spire(q),
        up = come * lerp(0.12, 1, some);
      for (let i = 0; i < 4; i++) {
        const last = i === 3,
          name = last ? id.replace('midges.', 'midges.steeple.') : id,
          h = up * (last ? point : 1 - point);
        if (h < 0.02 || !TE.sheets.has(name)) continue;
        const s = TE.sheets.cut(name, snap(wide * V.dpr), last ? 0 : i, 100),
          z = wide / snap(wide * V.dpr),
          tall = full * (last ? 1 : 1 + 0.03 * Math.sin(t * 0.7 + i * 2.1 + q.s)),
          slide = last || V.calm ? 0 : V.U * 0.011 * Math.sin(t * (0.5 + 0.17 * i) + i * 2.4 + q.s),
          lean = last ? 0 : (middle(q, 0.8, t - i * 0.4) - foot) / (0.8 * full);
        c.save();
        c.translate(foot + slide, M.base + (1 - h) * tall);
        c.transform(1, 0, -lean, 1, 0, 0);
        c.scale(z, tall / ((high * wide) / 100) * z);
        c.drawImage(s.cv, s.x, s.y);
        c.restore();
      }
    }
    c.restore();
    for (const q of M.cols) if (come > 0.05) lay(c, 'midges.mirror', 0, middle(q, 0, t) + Math.sin(t * 1.3 + q.s) * V.U * 0.006, M.base + V.U * 0.004, V.U * 0.15 * come, 0, V.dpr, { full: V.U * 0.15 });
    return true;
  };
  // There are up to a hundred and fifty of them, so each is cut once in each size and only copied after that. Nobody asks twice where they are.
  const midges = { size: TE.lost.keep(new Map()), of: '' };
  P.midge = function (c, face, beat, lit, x, y, z) {
    if (!P.dusty()) return false;
    const V = scene(),
      of = V.U + '|' + V.dpr;
    if (midges.of !== of) (midges.of = of), midges.size.clear();
    const px = Math.round((z / 1.5) * V.dpr),
      n = Math.min(2, lit) * 10 + (face % 5) * 2 + (beat & 1);
    let list = midges.size.get(px);
    if (!list) midges.size.set(px, (list = []));
    const s = list[n] || (list[n] = TE.sheets.cut('midge.one', px, n, 20)),
      d = 1 / V.dpr;
    c.drawImage(s.cv, x + s.x * d, y + s.y * d, s.cv.width * d, s.cv.height * d);
    return true;
  };
  // The display team. They are all in step, and now and then one looks across to see whether the others are.
  function ace(c, q, id, o, m, x, y, size, t, turn, dot) {
    const V = scene(),
      s = thing(q, m.small, id === 'ace2' ? 'left' : 'right'),
      look = o.past > 1 && Math.sin(Math.floor(V.t * 1.4 + o.past * 0.61) * 91.7 + o.past * 13) > 0.7;
    return !!s && lay(c, s[0], BEAT[Math.floor((t + 9) * 30) & 3] + (look ? 3 : 0), x, y, size, turn, dot, { full: m.full, zone: 'hero', deep: 1 });
  }
  // What they leave behind them is paper as well: a ribbon that gets wider, turns over and over, and comes to a point. It is as long as it is old.
  P.ribbons = function (c, past, U) {
    if (!TE.sheets.any || !TE.sheets.has('fly.ace.right') && !TE.sheets.has('fly.ace.far.right')) return false;
    for (const s of past.smoke) {
      const n = s.at.length,
        step = Math.max(1, Math.floor(n / 26)),
        list = s.at.filter((_, i) => i % step === 0 || i === n - 1),
        far = list.length - 1;
      if (far < 4) continue;
      const col = '#' + s.col.split(',').map(v => (+v).toString(16).padStart(2, '0')).join(''),
        tone = [TE.light.veiled(col, 'hero', 1), TE.light.veiled(TE.draw.mix(col, '#3d4a55', 0.42), 'hero', 1)],
        over = p => Math.cos(Math.max(0, p.t - 0.22) * 6.2),
        at = list.map((p, i) => {
          const a = list[Math.max(0, i - 1)],
            b = list[Math.min(far, i + 1)],
            l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
            w = U * (0.0045 + 0.0125 * p.t) * p.k * Math.min(1, ((far - i) / far) * 2.6) * over(p),
            sway = Math.sin(p.t * 7 + p.x * 0.01) * U * 0.006 * p.t * p.k;
          return { x: p.x - ((b.y - a.y) / l) * sway, y: p.y + ((b.x - a.x) / l) * sway, dx: (-(b.y - a.y) / l) * w, dy: ((b.x - a.x) / l) * w, front: over(p) >= 0 };
        }),
        strip = (i, j) => {
          c.beginPath();
          for (let k = i; k <= j; k++) c.lineTo(at[k].x + at[k].dx, at[k].y + at[k].dy);
          for (let k = j; k >= i; k--) c.lineTo(at[k].x - at[k].dx, at[k].y - at[k].dy);
          c.closePath();
          c.fill();
        },
        d = U * 0.008;
      c.save();
      c.translate(-0.68 * d, 0.73 * d);
      c.globalAlpha *= 0.3;
      c.fillStyle = now().shade;
      strip(0, far);
      c.restore();
      // from where it is turned edge on to where it is edge on again it is the one side of it that one sees, and then the other
      for (let i = 0, j; i < far; i = j) {
        for (j = i + 1; j < far && at[j].front === at[i].front; j++);
        c.fillStyle = tone[at[i].front ? 0 : 1];
        strip(i, j);
      }
    }
    return true;
  };

  // For the plays of two of them (paper-pairs.js).
  P.kit = { coat, thing, whole, lay, beat, tiny, grain, shade: () => now().shade, want: (n, slot) => want(n, slot) };

  /* ---------- upside down ---------- */
  function dazed(c, q, o, m, x, y, size, t, rot, dot) {
    const V = scene(),
      sway = Math.sin(o.t * 2.2 + o.seed) * 0.16,
      over = o.daze > 0.2 && o.stay > 0.16, // it has rolled over, and has not begun to roll back
      right = m.seed % 2 < 1,
      p = over ? (right ? 'dazedr' : 'dazed') : 'arms',
      s = thing(q, m.small, p);
    if (!s) return false;
    const opt = { full: m.full, zone: 'hero' },
      far = s[0].includes('.far.'),
      d = data('flies').places,
      at = over && d && ((d[far ? 'small' : 'near'][p] || {}).stars || [0, -27, 27, 8]),
      star = little('fly.dazed.star'),
      ring = back => {
        if (!at || !star) return;
        for (let i = 0; i < 3; i++) {
          const a = (V.t / 1.4 + i / 3) * TAU + m.seed;
          if (Math.sin(a) < 0 === back) lay(c, star, 0, x + ((at[0] + Math.cos(a) * at[2]) * size) / 100, y + ((at[1] + Math.sin(a) * at[3]) * size) / 100, size * (back ? 0.8 : 1), 0, dot, { full: m.full });
        }
      };
    if (over) {
      const twin = [`fly.${p}.double${far ? '.far' : ''}`, `fly.${p}.double.far`].find(TE.sheets.has),
        w = V.t * 3 + m.seed;
      if (twin) lay(c, twin, 0, x + Math.cos(w) * size * 0.42, y + Math.sin(w * 0.8) * size * 0.17, size, sway, dot, { ...opt, alpha: 0.72 });
    }
    ring(true);
    lay(c, s[0], over ? 0 : beat(q, s[1], t, 0), x, y, size, over ? sway : rot, dot, opt);
    ring(false);
    return true;
  }

  /* ---------- fetching them in time ---------- */
  // The ordinary ones first, before anybody sees the pond: those that fly about now, in the cut or the cuts that this pond is wide enough for.
  // The next coat is fetched when it cannot be long, in turn for the one before the last, so there are never more than three.
  // Nobody needs the odd ones before the first of them has come by. After that the small cuts are all there, because the web, the pages and the
  // list of what is going on want them at any moment, and of the large ones the last six that have been seen.
  const want = (name, slot) => name && T().sheets[name] && TE.sheets.want(name, slot),
    wide = () => {
      const V = scene();
      return Math.min(root.innerWidth, root.innerHeight * 1.15) * 0.075 * ((V && V.bigFlies) || 1) >= 50;
    },
    TIER = ['fly', 'fly1', 'fly2', 'fly3', 'fly4', 'fly5', 'fly6', 'fly7', 'fly8'];
  function dress(tier) {
    const q = coat(TIER[tier]);
    if (!q) return [];
    return wide() ? [q.far, q.near] : [q.far];
  }
  TE.sheets.first(save => {
    let tier = 0;
    try {
      if (save) tier = TE.createGame(JSON.parse(JSON.stringify(save))).derived.flyTier;
    } catch (e) {}
    return [...new Set([...dress(tier), ...dress(Math.max(0, tier - 1))])];
  });
  const large = []; // the odd ones whose large cut is here, the last one that was wanted at the end
  function bring(id) {
    const q = coat(id);
    if (!q) return;
    want(q.far);
    if (!q.odd || !wide()) return want(wide() || id === 'bent' ? q.near : '');
    const i = large.findIndex(s => s && s.name === q.near);
    if (i >= 0) return void (large[i].t = scene().t);
    let k = large.length < 6 ? large.length : 0;
    if (large.length > 5) for (let j = 1; j < 6; j++) if (large[j].t < large[k].t) k = j;
    large[k] = { name: q.near, t: scene().t };
    want(q.near, 'odd fly ' + k);
  }
  let next = 0;
  // Now and then: what is going to be wanted next.
  function ahead() {
    const V = scene(),
      g = TE.game;
    if (!TE.sheets.any || !g || (V.t < next && V.t > next - 9)) return;
    next = V.t + 1.5;
    const S = g.state,
      D = g.derived,
      tier = D.flyTier,
      soon = Math.log10(Math.max(1, D.click)) / 3 - tier > 0.8 ? 1 : 0;
    for (let i = Math.max(0, tier - 1); i <= Math.min(8, tier + soon); i++) for (const n of dress(i)) want(n, (n.endsWith('-small') ? 'coat s' : 'coat ') + (i % 3));
    want('flies-small');
    if (!S.flags.bent && !S.life.metas && S.life.caught > 8) want('flies');
    // whoever is about at the moment is not going to wait
    for (const n of [...dress(tier), ...S.specials.flatMap(s => [(coat(s.type) || {}).near, (coat(s.type) || {}).far])]) if (n && TE.sheets.ready(n)) TE.sheets.wake(n);
    if (D.reach > 3e4) bring('space');
    if (V.moon.gone) bring('star');
    // in the evening the midges come up, and the ones in pullovers whenever they like
    if (S.time > 0.38 && S.time < 0.55) want('swarms'), want('swarms-' + (V.H * 0.55 > V.U * 0.76 ? 'tall' : 'wide'), 'sky');
    if (D.sweep && S.life.caught > 100) for (const n of [wide() ? 'swarms-ace' : '', 'swarms-ace-small']) want(n);
    if (!S.life.specials && !S.specials.length && S.life.caught < 25) return;
    bring('gold');
    for (const s of S.specials) bring(s.type), s.type === 'bot' && want(BOT);
    if (!S.life.specials) return;
    TE.paperPairs.ahead();
    // one after the other, so that nothing stands still because of it
    for (const q of TE.data.SPECIALS) {
      const k = coat(q.id);
      if (k && k.far && !TE.sheets.ready(k.far)) return want(k.far);
    }
  }
  P.ahead = ahead;
})(typeof window !== 'undefined' ? window : globalThis);
