/* Toadal Eclipse: what two odd flies make together, out of paper. pairs.js asks here first.
   Sixteen little plays on a sheet of evening paper, with everything where pairs.js has it and at the same moment. Only what stands there is a picture now, and
   who is somewhere in profile shows his profile. Everything is measured in flies, and (0, 0) is where the two of them meet; the props have 100 units for a fly.
   Nothing in here does anything unless there is a table of sheets. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    Q = (TE.paperPairs = {}),
    P = TE.paperFlies,
    { coat, thing, whole, lay, beat, tiny, shade, want } = P.kit,
    T = () => TE.sheetTable,
    TAU = Math.PI * 2,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, k) => a + (b - a) * k,
    wig = (t, f, k) => Math.sin(t * f) * k,
    ring = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.cos(fast * t)),
    ease = (t, a, d) => {
      const k = clamp((t - a) / d, 0, 1);
      return k * k * (3 - 2 * k);
    },
    arc = (k, h) => -Math.sin(clamp(k, 0, 1) * Math.PI) * h,
    PROPS = 'pairs',
    STAGE = 'pairs-sheet';

  /* ---------- the finer sheet ---------- */
  // A fly is larger here than anywhere else, larger than the sheet has been made for that this screen gets. For a second it is allowed to have the finer
  // one: the same table, entered once more under a name with a star, and only the last of its densities.
  function fine(name) {
    const S = T().sheets,
      own = name + '*';
    if (!S[name] || S[name].length < 2) return name;
    if (!S[own]) {
      S[own] = [S[name][S[name].length - 1]];
      const list = T().things;
      for (const id of Object.keys(list)) if (list[id].in === name) list[id + '*'] = { ...list[id], in: own, at: [list[id].at[list[id].at.length - 1]] };
    }
    return own;
  }
  // The name of a thing in whichever of the two has dots enough, if that one is here.
  const sharp = (id, px) => (px > 105 * P.kit.grain(id) && TE.sheets.has(id + '*') ? id + '*' : id);

  /* ---------- the stage ---------- */
  let N = null; // the play that is on: { c, z: how large a fly is, dot, pond, T }
  const deep = () => (N.pond ? 0.42 : 0.3);
  // Somebody. pose, and o: { s, sx, sy, r: his size, squashed, turned, flap: his wings stay like that, seed }
  function fly(id, pose, x, y, o = {}) {
    const { c, z, dot } = N,
      q = coat(id),
      size = z * (o.s || 1),
      small = tiny(q, size, dot, N.pond),
      s = q && thing(q, small, pose);
    if (!s) return '';
    const at = [sharp(s[0], size * dot), s[1]],
      f = pose === 'caught' ? 0 : o.flap === undefined ? beat(q, s[1], N.T, o.seed || 0) : beat(q, s[1], 0, 0) - (beat(q, s[1], 0, 0) % 3) + (o.flap > 0.75 ? 2 : o.flap < 0.25 ? 1 : 0);
    squash(x, y, o, () => whole(c, q, at, f, x * z, y * z, size, o.r || 0, N.T, dot, { full: size * (o.full || 1), deep: o.flat ? 0 : deep() }, null));
    return s[0].includes('.far.') ? '.far' : '';
  }
  // Something. full: how large it is going to be, if it is still growing
  function prop(id, frame, x, y, o = {}) {
    const { c, z, dot } = N,
      size = z * (o.s === undefined ? 1 : o.s),
      full = z * (o.full || o.s || 1);
    if (size < z * 0.03) return;
    squash(x, y, o, () => lay(c, sharp('pair.' + id, full * dot), frame, x * z, y * z, size, o.r || 0, dot, { full, deep: o.flat ? 0 : deep() * (o.high || 0.8) }));
  }
  function squash(x, y, o, paint) {
    const { c, z } = N;
    if ((o.sx || 1) === 1 && (o.sy || 1) === 1) return paint();
    c.save();
    c.translate(x * z, y * z);
    c.scale(o.sx || 1, o.sy || 1);
    c.translate(-x * z, -y * z);
    paint();
    c.restore();
  }
  // Where a point of somebody is: x and y in hundredths of a fly, on somebody of that size who is turned by r.
  const on = (x, y, s, r, px, py) => {
    const cos = Math.cos(r) * s * 0.01,
      sin = Math.sin(r) * s * 0.01;
    return [x + px * cos - py * sin, y + px * sin + py * cos];
  };
  // A thread, and what it throws.
  function thread(x0, y0, x1, y1) {
    const { c, z } = N,
      w = Math.max(1, z * 0.013),
      a = c.globalAlpha,
      go = (d, col) => {
        c.beginPath();
        c.moveTo(x0 * z - d, y0 * z + d);
        c.lineTo(x1 * z - d, y1 * z + d);
        c.strokeStyle = col;
        c.stroke();
      };
    c.lineCap = 'butt';
    c.lineWidth = w;
    c.globalAlpha = a * 0.36;
    go(w * 1.4, shade());
    c.globalAlpha = a;
    go(0, '#d9d4bd');
  }
  // Nine snips of light from the ball, going round the room.
  function specks(t, k) {
    for (let i = 0; i < 9; i++) {
      const a = t * 1.5 + i * 2.4,
        r = 0.72 + (i % 3) * 0.3;
      prop('speck', i % 4, Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.62 + 0.05, { s: k * (1 + (i % 3) * 0.16), full: 1 + (i % 3) * 0.16, r: Math.round(a * 4) / 4, flat: true });
    }
  }
  const dust = (i, x, y, p, s) => p > 0 && p < 1 && prop('dust', i & 1, x, y, { s: s * Math.sin(Math.min(1, p * 1.3 + 0.2) * Math.PI), full: s });

  /* ---------- the plays ---------- */
  // A and B are the two of them, as in pairs.js. Each says which picture of himself it is to be.
  const PLAYS = {
    onfire(t, A, B) {
      const k = ease(t, 0.02, 0.26),
        y = 0.24;
      A('arms', lerp(-0.34, 0, k), lerp(0, y, k), { r: wig(t, 9, 0.05 * k), s: 1.1 });
      for (const i of [-2, 2, -1, 1]) {
        const e = Math.abs(i);
        prop('flame', Math.floor(t * 11 + i * 1.7 + 9) % 3, i * 0.155 - 0.01, y - 0.44 + e * 0.19, { s: (1.02 - e * 0.16) * ease(t, 0.2 + e * 0.06, 0.16), full: 1.02 - e * 0.16, r: i * 0.09 });
      }
      B('arms', lerp(0.34, 0, k), lerp(0, y - 0.74, k) + arc(k, 0.3), { s: 0.84, r: wig(t, 9, 0.12) });
    },
    toast(t, A, B) {
      const up = clamp(t / 0.52, 0, 1),
        flat = Math.abs(ring(t - 0.52, 0.34, 26, 8)),
        k = ease(t, 0.5, 0.2),
        x = lerp(-0.34, -0.2, up),
        y = lerp(0, 0.14, up) + arc(up, 0.95),
        r = up * Math.PI * 3,
        o = { r, sx: 1 + flat, sy: 1 - flat };
      if (k) prop('puddle', 0, -0.2, 0.5, { s: k, full: 1 });
      B('left', lerp(0.34, 0.72, ease(t, 0, 0.25)), -0.04 + wig(t, 5, 0.03), { s: 0.86 });
      // butter side down
      N.c.save();
      N.c.translate(0, 0.45 * flat * N.z);
      A('arms', x, y, { ...o, flap: up < 1 ? undefined : 0.9 });
      prop('slice', 0, x, y, { ...o });
      N.c.restore();
    },
    dragon(t, A, B) {
      const k = ease(t, 0, 0.2),
        blow = ease(t, 0.22, 0.1),
        x = lerp(-0.34, -0.62, k),
        r = -0.1 * k + wig(t, 40, 0.02 * blow),
        s = 1.22,
        [mx, my] = on(x, -0.04, s, r, 51, 7);
      A('right', x, -0.04, { r, s });
      if (blow)
        for (let i = 6; i >= 0; i--) {
          const p = ((t * 1.7) % (1 / 7)) + i / 7,
            f = Math.min(4, Math.floor(p * 5)),
            q = blow * Math.min(1, (1 - p) * 6, 0.4 + p * 9);
          prop('breath', f, mx + 0.06 + p * 1.3 * blow, my + Math.sin(Math.floor(t * 1.7 * 7 - i) * 2.4) * 0.14 * p - p * 0.1, { s: q * (0.94 + 0.2 * (p * 5 - f)), full: 1.14, r: -0.1 + Math.sin(i * 1.9) * 0.16 });
        }
      B('right', lerp(0.34, mx + 0.44, k), my - 0.03 + wig(t, 13, 0.05), { s: 0.66, r: wig(t, 17, 0.2) });
    },
    heist(t, A, B) {
      const n = Math.min(7, Math.floor(t * 5)),
        f = clamp(t * 5 - n, 0, 1),
        x = -0.5 + 0.16 * (n + ease(f, 0.05, 0.45)),
        y = arc((f - 0.05) / 0.45, 0.09);
      B('caught', x - 0.3, y - 0.36, { s: 0.84, r: -0.7 });
      A('right', x, y + 0.06, { s: 1.06, r: n % 2 ? 0.09 : -0.09, flap: 0.95 });
    },
    fingers(t, A, B) {
      const k = ease(t, 0, 0.16),
        slip = ease(t, 0.24, 0.12);
      B(slip > 0.5 ? 'caught' : 'left', lerp(0.34, 0.3, k), -0.12, { r: 0.12 * slip + wig(t, 30, 0.04 * slip), s: 1.1 });
      A('right', lerp(-0.34, -0.44, k), lerp(0, 0.06, slip), { s: 0.86, r: 0.1 * k - 0.3 * slip });
      for (let i = 0; i < 11; i++) {
        const q = t - 0.27 - i * 0.026;
        if (q < 0) continue;
        const x = 0.36 + (((i * 0.618) % 1) - 0.44) * 2.6 * Math.min(q, 0.55),
          floor = 0.56 + (i % 3) * 0.05,
          up = 0.6 + (i % 4) * 0.35;
        let y = 0.14 - up * q + 3.6 * q * q;
        if (y > floor) y = floor - Math.abs(Math.sin((q - 0.4) * 13)) * 0.12 * Math.exp(-(q - 0.4) * 5);
        fly('gold', i % 3 ? 'caught' : 'arms', x, y, { s: 0.33, r: Math.round(wig(t, 9 + i, 0.4) * 10) / 10, flap: 0.5 });
      }
    },
    dressage(t, A, B) {
      const k = ease(t, 0, 0.2),
        bx = lerp(0.34, 0.8, k),
        by = lerp(0, -0.44, k),
        x = lerp(-0.34, wig(t, 5.2, 0.26) - 0.14, k),
        y = 0.24 - Math.abs(wig(t, 10.4, 0.16)),
        r = wig(t, 5.2, 0.2) * k;
      specks(t, k);
      thread(bx, -1.06, bx, by - 0.42);
      B('arms', bx, by, { s: 0.74 });
      A('arms', x, y, { r, s: 1.14 });
      if (k > 0.6) prop('hat', 0, ...on(x, y, 1.14, r, 1, -40), { r: r - 0.1, s: 1.1 });
    },
    robot(t, A, B) {
      const n = Math.floor(t * 6.5),
        r = [0, 0.42, 0, -0.42],
        y = [0, -0.12, 0, -0.12],
        k = ease(t, 0, 0.14);
      specks(n * 0.24, k);
      B('arms', lerp(0.34, 0.48, k), y[(n + 1) % 4] * k, { r: r[(n + 2) % 4] * k, s: 0.98, flap: n % 2 ? 0.2 : 0.8 });
      A('arms', lerp(-0.34, -0.48, k), y[n % 4] * k, { r: r[n % 4] * k, s: 1.12, flap: n % 2 ? 0.8 : 0.2 });
    },
    cavalry(t, A, B) {
      const k = ease(t, 0, 0.2),
        x = lerp(0, wig(t, 2.4, 0.16), k),
        y = 0.26 - Math.abs(wig(t, 11, 0.18)) * k,
        r = wig(t, 11, 0.13) * k,
        ax = lerp(-0.34, x, k),
        ay = y * k;
      for (let i = 0; i < 4; i++) {
        const p = (t * 2.6 + i / 4) % 1;
        if (k > 0.9) dust(i, x - 0.5 - p * 0.75, 0.6 - p * 0.16, p, 1.1);
      }
      // he sits behind its ears, and that is where he has always sat
      B('right', lerp(0.34, x - 0.16, k), lerp(0, y - 0.62, k) + arc(k, 0.26), { r: r * 0.6, s: 0.84 });
      A('right', ax, ay, { r, s: 1.2 });
    },
    george(t, A, B) {
      const k = ease(t, 0, 0.2),
        jab = Math.max(0, Math.sin(t * 7.5)) * 0.16 * k,
        x = lerp(-0.34, -0.86, k) + jab,
        [hx, hy] = on(x, 0, 1.06, 0.08 * k, 23, 24),
        r = -0.25;
      B('left', lerp(0.34, 0.8, k) + jab * 0.8 + wig(t, 44, 0.012 * k), 0.02 * k, { r: 0.3 * k, s: 0.98 });
      if (k >= 0.3) {
        // a red cross on white, so that there is no mistaking him
        prop('flag', Math.floor(t * 9) % 4, ...on(hx, hy, 1, r, 72, -2), { r, s: 1.12 });
        prop('lance', 0, hx, hy, { r });
      }
      A('right', x, 0, { s: 1.06, r: 0.08 * k, flap: 0.1 });
    },
    contains(t, A, B) {
      const k = ease(t, 0, 0.18),
        out = ease(t, 0.26, 0.12) - ease(t, 0.5, 0.1) + ease(t, 0.74, 0.14);
      B('arms', lerp(0.34, t < 0.62 ? -0.16 : 0.18, k), 0.02 - 0.5 * out, { r: (t < 0.62 ? -0.2 : 0.16) * out, s: 0.96, flap: 0.05 });
      A('arms', lerp(-0.34, 0, k), 0.12 * k, { s: 1.24, r: wig(t, 26, 0.04) * (1 - ease(t, 0.74, 0.3)) });
    },
    arrow(t, A, B) {
      const { c, z } = N,
        k = ease(t, 0, 0.14),
        u = clamp((t - 0.12) / 0.62, 0, 1),
        x = lerp(-0.34, 0.3, Math.pow(u, 1.5)),
        y = lerp(0, -0.42, k),
        th = lerp(0.1, Math.PI * 0.88, ease(u, 0, 1)),
        at = a => [0.02 + Math.cos(a) * 0.72, -0.06 + Math.sin(a) * 0.66];
      if (u > 0) {
        c.save();
        c.beginPath();
        c.rect(-1.06 * z, (y - 0.2) * z, (x + 0.62 + 1.06) * z, 0.4 * z);
        c.clip();
        prop('arrow.shaft', 0, -0.06, y);
        c.restore();
        prop('arrow.head', 0, x + 0.66, y);
        prop('arrow.feathers', 0, -1.1, y);
        // it is there as far as he has come
        c.save();
        c.beginPath();
        c.moveTo(0.02 * z, -0.12 * z);
        c.arc(0.02 * z, -0.12 * z, 1.3 * z, -0.25, th + 0.02);
        c.closePath();
        c.clip();
        prop('banana', 0, 0.02, -0.06);
        c.restore();
      }
      const [bx, by] = at(th);
      B('left', lerp(0.34, bx, k), lerp(0, by, k), { s: 0.84, r: (th - 0.1) * 0.2 });
      A('right', x, y, { s: 0.9, r: 0.1 * k });
    },
    extension(t, A, B) {
      const k = ease(t, 0, 0.2),
        d = Math.pow(clamp((t - 0.14) / 0.34, 0, 1), 2),
        hit = ring(t - 0.48, 0.16, 26, 8),
        y = lerp(-0.86, -0.34, d),
        X = -0.26;
      A('arms', lerp(-0.34, X, k), lerp(0, 0.34, k), { sy: 1 - hit, sx: 1 + hit * 0.6, s: 1.04 });
      const cx = X + 0.57,
        cy = lerp(0, y - 0.05, k) - 0.1 * ease(t, 0.5, 0.3) + (d < 1 ? 0 : wig(t, 5, 0.02));
      if (t > 0.1) {
        // it has brought it with it. When it is down it lets go
        if (d < 1) thread(cx - 0.57, cy - 0.44, X, y - 0.36);
        fly(N.a, 'arms', X, y - hit * 0.3, { s: 0.9, r: d < 1 ? wig(t, 14, 0.12) : 0, seed: 2 });
        for (const i of [-1, 1]) dust(i + 1, X + i * (0.34 + (t - 0.48) * 0.8), 0, (t - 0.48) / 0.4, 0.8);
      }
      B('left', lerp(0.34, cx, k), cy, { s: 1.14 });
    },
    henge(t, A, B) {
      const k = ease(t, 0, 0.2),
        d = Math.pow(clamp((t - 0.16) / 0.36, 0, 1), 2),
        hit = ring(t - 0.52, 0.1, 30, 9),
        y = lerp(-0.76, -0.24, d),
        up = ease(t, 0.04, 0.24),
        X = -0.22,
        s = 1.3,
        cx = X + 0.8,
        cy = lerp(0, y, k) - 0.12 * ease(t, 0.54, 0.3) + (d < 1 ? 0 : wig(t, 5, 0.02));
      prop('grass', 0, X + 0.04, 0.64, { sx: Math.max(0.05, up) });
      if (up > 0.1) {
        const { c, z } = N;
        c.save();
        c.beginPath();
        c.rect(-1.5 * z, -z, 3 * z, 1.64 * z);
        c.clip();
        for (const i of [0, 1]) prop('stones', i, X + (i ? 0.4 : -0.41), 0.65 + 0.58 * (1 - up), { s: 1.16 });
        c.restore();
      }
      if (d < 1 && k === 1) thread(cx - 0.57, cy - 0.44, X + 0.2, y - 0.3);
      A('arms', lerp(-0.34, X, k), k < 1 ? lerp(0, y, k) : y - hit, { s: lerp(1, s, k), full: s / lerp(1, s, k), sx: 1 + 0.16 * k, sy: 1 - 0.14 * k - hit * 0.8 });
      for (const i of [-1, 1]) dust(i + 1, X + i * (0.62 + (t - 0.52) * 0.8), 0.1, (t - 0.52) / 0.4, 0.95);
      B('left', lerp(0.34, cx, k), cy, { s: 1.14 });
    },
    philosopher(t, A, B) {
      const { c, z } = N,
        k = ease(t, 0, 0.2),
        au = ease(t, 0.24, 0.4),
        tap = arc((t - 0.12) / 0.2, 0.12),
        x = lerp(0.34, 0.24, k),
        y = 0.14 * k,
        s = 1.3;
      B('arms', x, y, { s, flap: au > 0 ? 0.5 : undefined });
      if (au > 0) {
        // it goes over it from the left, along the edge of a sheet that somebody has torn off
        c.save();
        c.beginPath();
        c.moveTo((x - 1) * z, (y - 1) * z);
        const e = x - 0.75 + 1.5 * au;
        for (let i = 0; i <= 12; i++) c.lineTo((e + 0.09 - i * 0.015 + (i % 2) * 0.022) * z, (y - 1 + i / 6) * z);
        c.lineTo((x - 1) * z, (y + 1) * z);
        c.closePath();
        c.clip();
        prop('gilt', 0, x, y, { s, flat: true });
        c.restore();
      }
      A('right', lerp(-0.34, -0.52, k) - tap, lerp(0, -0.2, k), { s: 0.94, r: 0.28 * k });
      for (let i = 0; i < 6; i++) {
        const p = clamp((t - 0.36 - i * 0.09) / 0.42, 0, 1);
        prop('glint', i % 3, x + Math.cos(i * 2.4) * 0.6, y - 0.04 + Math.sin(i * 2.4) * 0.52, { s: Math.sin(p * Math.PI), full: 1, high: 0.4 });
      }
    },
    lords(t, A, B) {
      const k = ease(t, 0, 0.24),
        nod = ease(t, 0.3, 0.25),
        b = wig(t, 2.6, 0.02) * nod,
        y = lerp(0, -0.42, k) + 0.05 * nod,
        shut = nod < 0.4 ? -1 : nod < 0.8 ? 0 : 1,
        bx = lerp(0.34, 0, k),
        ax = lerp(-0.34, 0, k),
        ay = lerp(0, 0.32, k),
        lord = B('arms', bx, y, { s: 1.12, sy: 1 + b });
      if (shut >= 0) prop('lids.lord' + lord, shut, bx, y, { s: 1.12, sy: 1 + b, flat: true });
      const house = A('arms', ax, ay, { s: 1.16, sy: 1 - b, flap: 0.95 });
      if (shut < 0) return;
      prop('lids.house' + house, shut, ax, ay, { s: 1.16, sy: 1 - b, flat: true });
      // there is always one that has only just begun, and one that is nearly up at the top
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.55 + i / 3) % 1;
        prop('zed', 0, 0.46 + p * 0.62 + wig(p, 9, 0.03), -0.34 - p * 0.72, { s: (0.5 + p * 0.6) * Math.min(1, p * 6, (1 - p) * 8), full: 1.1, r: 0.1 - p * 0.3 });
      }
    },
    lordofdance(t, A, B) {
      const k = ease(t, 0, 0.2),
        n = Math.floor(t * 12),
        bx = lerp(0.34, 0.86, k),
        by = lerp(0, -0.5, k),
        x = lerp(-0.34, wig(t, 3.4, 0.3) - 0.16, k),
        y = 0.06 * k - Math.abs(wig(t, 19, 0.1)) * k,
        s = 1.18;
      specks(t * 1.6, k);
      thread(bx, -1.06, bx, by - 0.36);
      B('arms', bx, by, { s: 0.66 });
      // from under the cloak. The rest of him has not been told
      if (k === 1) for (const d of [0, 1]) prop('leg', d * 2 + ((n + d) % 2), x + (d ? 0.13 : -0.12), y + 0.4, { s });
      A('arms', x, y, { s, flap: 0.95 });
    }
  };
  // In the pond the name of it lies on the lower end of the sheet. Whoever stands in its way stands a little higher, or is a little smaller: [size, right, down]
  const POND = { henge: [0.94, 0, -0.07], lords: [0.88, 0, -0.06], extension: [0.94, 0, 0], philosopher: [0.94, 0, -0.06], onfire: [0.94, 0, 0], toast: [1, 0, -0.04], fingers: [0.96, 0, -0.08], lordofdance: [0.94, 0, -0.05] },
    // and on a page, in the Guide, there is no name in the way, but not much room either
    LEAF = {
      onfire: [0.88, 0, -0.14],
      toast: [0.94, -0.04, 0],
      dragon: [0.9, 0.05, 0.06],
      heist: [0.94, 0, -0.06],
      dressage: [0.95, 0, -0.24],
      cavalry: [0.9, 0.03, -0.15],
      george: [0.88, 0.03, 0],
      contains: [0.88, 0, -0.17],
      arrow: [0.94, 0.02, 0.06],
      extension: [0.88, 0.05, -0.16],
      henge: [0.94, 0, 0],
      philosopher: [0.86, -0.02, 0],
      lords: [0.84, 0, -0.08],
      lordofdance: [0.86, 0, -0.2]
    };

  /* ---------- what pairs.js asks for ---------- */
  const set = (c, z, time, dpr) => {
      const pond = c === TE.scene.c,
        m = c.getTransform();
      N = { c, z, pond, T: time, dot: pond ? TE.scene.dpr : Math.hypot(m.a, m.b) || dpr || 1 };
      return N;
    },
    ready = () => TE.sheets.any && !!T().sheets[PROPS] && TE.sheets.ready(PROPS);
  // One of the two before there is a stage: they come at each other from both sides.
  Q.actor = function (c, id, time, px, x, y, o) {
    if (!TE.sheets.any || !coat(id)) return false;
    // pairs.js has made a fly one large already
    const w = c === TE.scene.c ? px : 100;
    c.save();
    c.scale(1 / w, 1 / w);
    set(c, w, time);
    const done = !!thing(coat(id), tiny(coat(id), w * (o.s || 1), N.dot, N.pond), 'arms');
    if (done) fly(id, x < -0.4 ? 'right' : x > 0.4 ? 'left' : 'arms', x, y, { s: o.s, r: o.r, sy: o.sy, sx: Math.abs(o.sx || 1), flap: o.flap });
    c.restore();
    return done;
  };
  let k = 1; // how much of it is still up
  Q.play = function (c, p, t, z, time, dpr) {
    if (!TE.sheets.any || !T().sheets[PROPS]) return false;
    want(PROPS);
    if (!ready() || !PLAYS[p.id]) return false;
    set(c, z, time, dpr);
    const { a, b } = p;
    if (!N.pond) for (const id of [a, b]) for (const n of [coat(id).far, coat(id).near]) want(n);
    if (![a, b].every(id => thing(coat(id), false, 'arms'))) return false;
    N.a = a;
    c.save();
    if (N.pond) {
      // nothing fades: it is folded up and gone
      c.globalAlpha = 1;
      const s = k / (1 - 0.55 * (1 - k));
      c.scale(s, s);
    }
    const at = (N.pond ? POND : LEAF)[p.id];
    if (at) {
      c.translate(at[1] * z, at[2] * z);
      c.scale(at[0], at[0]);
    }
    PLAYS[p.id](
      t,
      (pose, x, y, o) => fly(a, pose, x, y, o),
      (pose, x, y, o) => fly(b, pose, x, y, { seed: 3.3, ...o })
    );
    c.restore();
    return true;
  };
  // The sheet it all stands on. It has been folded twice, so it opens twice: first to the right, and then downwards.
  Q.stage = function (c, x, y, z, t, hush) {
    k = hush;
    if (!TE.sheets.any || !TE.sheets.has('pair.sheet')) return false;
    set(c, z * Math.max(0.02, hush), 0);
    const full = z * TE.scene.dpr,
      calm = TE.scene.calm,
      s = TE.sheets.cut(sharp('pair.sheet', full), full, 0, 100),
      w = s.cv.width,
      h = s.cv.height,
      d = N.z / full,
      // the folds, in dots from the corner of the picture
      fx = Math.round(-s.x + (1.5 * full) / 100),
      fy = Math.round(-s.y + (14 * full) / 100),
      open = calm ? 1 : clamp(t / 0.15, 0, 1),
      down = calm ? 1 : clamp((t - 0.11) / 0.17, 0, 1),
      over = v => 1 - Math.pow(1 - v, 2) * (1 - 1.6 * v), // it is stiff, and goes a little too far
      X = over(open),
      Y = over(down);
    c.save();
    c.translate(x, y);
    c.scale(d, d);
    const part = (sx, sy, sw, sh, kx, ky) => {
        if (kx < 0.02 || ky < 0.02) return;
        c.save();
        c.scale(kx, ky);
        c.drawImage(s.cv, sx, sy, sw, sh, s.x + sx - (fx + s.x), s.y + sy - (fy + s.y), sw, sh);
        c.restore();
      },
      all = () => {
        if (X === 1 && Y === 1) return c.drawImage(s.cv, s.x, s.y);
        c.translate(fx + s.x, fy + s.y);
        part(0, 0, fx, fy, 1, 1);
        part(fx, 0, w - fx, fy, X, 1);
        part(0, fy, fx, h - fy, 1, Y);
        part(fx, fy, w - fx, h - fy, X, Y);
      };
    all();
    c.restore();
    return true;
  };

  // Its name, and what it was good for. They lie on the sheet, so they are of light paper at any hour, and go when it goes.
  Q.title = function (c, L, hush, y, name, size, tag, small, k2, line) {
    if (!TE.sheets.any || !TE.sheets.has('pair.sheet')) return false;
    const text = (s, x, y, z, col) => z > 1 && (TE.cut ? TE.cut.text(c, x, y, s, z, col, { pale: 0 }) : TE.scene.text(c, x, y, s, z, col));
    if (hush < 0.03) return true;
    c.save();
    c.translate(L.x, L.y);
    c.scale(hush, hush);
    text(name, 0, y - L.y, size, '#ffe27a');
    text(tag, 0, y - L.y + line * 1.25, small * k2, L.r.n ? '#fff6d6' : '#d6f7c0');
    c.restore();
    return true;
  };

  /* ---------- fetching it in time ---------- */
  // Two that belong together are about, or one is and the other has only just gone down.
  Q.ahead = function () {
    const V = TE.scene,
      g = TE.game;
    if (!T().sheets[PROPS]) return;
    const here = new Set([...V.flies.filter(f => f.uid).map(f => f.type), ...g.state.web.map(w => w.type), ...g.lately().map(e => e.type)]);
    if (here.size < 2) return;
    const p = TE.data.PAIRS.find(p => here.has(p.a) && here.has(p.b));
    if (!p) return;
    want(PROPS);
    want(STAGE);
    const px = Math.min(V.U * 0.17, V.H * 0.2) * V.dpr;
    [p.a, p.b].forEach((id, i) => {
      const q = coat(id);
      if (!q) return;
      want(q.far);
      want(q.near);
      if (px > 105 * P.kit.grain(`fly.${q.name}.arms`)) want(fine(q.near), 'pair ' + i);
    });
    if (px > 105 * P.kit.grain('pair.sheet')) want(fine(PROPS)), want(fine(STAGE));
  };
})(typeof window !== 'undefined' ? window : globalThis);
