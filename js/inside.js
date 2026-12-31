/* Toadal Eclipse: the pond in his stomach. It is the same pond and the same game, but one can see where one is: the sky ends in folds, far up and at the sides, there is
   a pale light behind them that is somebody's belly, and some of the stars are flies. Every few minutes something happens outside: a hiccup, a gulp, a heart, an eye.
   All of it only while S.galaxy is more than nothing. Whoever has gone further in has one more fold for each time, up to four.
     sky(c, W, H, U, env)    behind the Moon and in front of the sky (scene.js)
     egg(), land(), mum()    what is said on the first morning in here instead of what is always said (main.js). True if something was
     now(what)               'hic', 'gulp', 'heart' or 'eye', at once. For the tests */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    A = TE.audio,
    { mix, oval, seeded } = TE.draw,
    { tone, hit, grit } = A.kit,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    TAU = Math.PI * 2,
    S = () => TE.game.state,
    deep = () => (TE.game && S().galaxy) || 0,
    told = id => !S().told[id] && ((S().told[id] = 1), true),
    voice = (t, o) => TE.ui.voice(t, o);

  /* ---------- the folds ---------- */
  // From the furthest in to the nearest, one list for each hour: first the light behind them, then up to four of them. Green and plum by turns
  const PAINT = {
      noon: ['#f2ecc6', '#8aa577', '#845a68', '#567c62', '#5d3c4a'],
      dawn: ['#e8d3a8', '#7d8f68', '#84586a', '#4a6b58', '#4f3444'],
      dusk: ['#cf9f76', '#5d6d52', '#6a4256', '#375347', '#3f2839'],
      night: ['#46604f', '#24443a', '#3b2738', '#18352f', '#291a2a']
    },
    LIST = { shadow: ['#061218', 0.4], glow: '#f6e6b4' },
    pics = TE.lost.keep(new Map());
  const count = () => 2 + Math.min(4, deep()); // the light, and one fold more than the number of times
  // Its lower edge, from the left end of the sky up, across and down again: a vault, and it comes out in soft lobes, no two alike. i: which one, 0 is the light
  const edges = (box, i, n) => {
    const [x0, y0, w, h] = box,
      r = seeded(31 + i * 7),
      k = (n - 1 - i) / Math.max(1, n - 1), // 1: the furthest in. 0: the nearest
      top = h * lerp(0.05, i ? 0.17 : 0.2, k),
      side = Math.min(w * 0.1, h * 0.17) * lerp(0.2, 1, k),
      low = h * 1.12, // the sides of it go down behind the hills
      e = 2 / 2.7, // how square the vault is
      many = Math.round(clamp(w / h, 1.35, 2.4) * 5.5) + ((i * 2) % 3),
      step = 6,
      big = Array.from({ length: many + 1 }, () => 0.45 + 0.75 * r()),
      shift = (r() - 0.5) * 0.8,
      out = [];
    for (let j = 0; j <= many * step; j++) {
      const a = (j / (many * step)) * Math.PI,
        C = Math.cos(a),
        Z = Math.sin(a),
        x = x0 + w / 2 - Math.sign(C) * Math.pow(Math.abs(C), e) * (w / 2 - side),
        y = y0 + low - Math.pow(Z, e) * (low - top),
        q = j / step + shift,
        lobe = Math.pow(Math.abs(Math.sin(q * Math.PI)), 0.75),
        far = h * 0.07 * big[clamp(Math.floor(q), 0, many)] * lobe,
        cx = x0 + w / 2 - x,
        cy = y0 + h - y,
        d = Math.hypot(cx, cy) || 1;
      out.push([x + (cx / d) * far, y + (cy / d) * far, lobe < 0.25, -cx / d, -cy / d]);
    }
    return out;
  };
  function vault(p, box, i, n, dx, dy) {
    const [x0, y0, w, h] = box,
      E = edges(box, i, n);
    p.moveTo(x0 - 60 + dx, y0 + h * 1.2 + dy);
    p.lineTo(x0 - 60 + dx, y0 - 60 + dy);
    p.lineTo(x0 + w + 60 + dx, y0 - 60 + dy);
    p.lineTo(x0 + w + 60 + dx, y0 + h * 1.2 + dy);
    for (let j = E.length - 1; j > 0; j--) p.quadraticCurveTo(E[j][0] + dx, E[j][1] + dy, (E[j][0] + E[j - 1][0]) / 2 + dx, (E[j][1] + E[j - 1][1]) / 2 + dy);
    p.closePath();
  }
  // Where two lobes meet it is creased, and the crease goes some way into it.
  function creases(p, box, i, n) {
    const E = edges(box, i, n),
      h = box[3];
    for (let j = 1; j < E.length - 1; j++) {
      const [x, y, deep, ox, oy] = E[j];
      if (!deep || E[j - 1][2]) continue;
      const long = h * (0.07 + 0.05 * Math.abs(Math.sin(j * 7.7 + i))),
        wide = h * 0.009,
        bend = Math.sin(j * 3.1 + i) * long * 0.22,
        tip = [x + ox * long - oy * bend, y + oy * long + ox * bend],
        mid = [x + ox * long * 0.45 + oy * bend * 0.6, y + oy * long * 0.45 - ox * bend * 0.6];
      p.moveTo(x - oy * wide - ox * 2, y + ox * wide - oy * 2);
      p.quadraticCurveTo(mid[0] - oy * wide, mid[1] + ox * wide, tip[0], tip[1]);
      p.quadraticCurveTo(mid[0] + oy * wide * 0.3, mid[1] - ox * wide * 0.3, x + oy * wide - ox * 2, y - ox * wide - oy * 2);
      p.closePath();
    }
  }
  // The sky there is: all of it, or the end of a tunnel.
  function sky0(W, H) {
    const now = TE.paperEnd.on && TE.paperPond.now,
      m = now && now.mouth;
    return m ? [m[0] - m[2], m[1] - m[2], m[2] * 2, m[2] * 2] : [0, 0, W, V.hz * H];
  }
  // All of them at one hour, cut once. What stands on the far bank is cut out of it.
  function picture(hour, W, H, U, env) {
    const paper = TE.paperEnd.on && TE.paperPond.now,
      n = count(),
      key = [hour, W, H, V.dpr, S().pond, V.hz, n, paper ? paper.key : ''].join();
    let q = pics.get(hour);
    if (q && q.key === key) return q;
    const h = Math.ceil(V.hz * H + U * 0.02),
      cv = q ? q.cv : document.createElement('canvas'),
      box = sky0(W, H),
      mouth = paper && paper.mouth;
    cv.width = Math.ceil(W * V.dpr);
    cv.height = Math.ceil(h * V.dpr);
    const c = cv.getContext('2d');
    c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    if (mouth) {
      c.beginPath();
      c.arc(mouth[0], mouth[1], mouth[2] - 1, 0, TAU);
      c.clip();
    }
    for (let i = 0; i < n; i++) {
      const col = i ? PAINT[hour][5 - n + i] : mix(V.bg.light().sky[1], PAINT[hour][0], 0.45),
        path = (p, dx, dy) => vault(p, box, i, n, dx, dy);
      if (paper) TE.paperPond.kit.sheet(c, path, col, { u: U / 840, dpr: V.dpr, list: LIST, kind: i ? 'sponge' : 'roll', tk: 0.45, lift: i ? 7 : 2, edge: 1.1, shine: i ? 0.22 : 0.1 });
      else {
        const p = new Path2D(),
          under = new Path2D();
        path(under, -U * 0.005, U * 0.006);
        path(p, 0, 0);
        c.fillStyle = 'rgba(4,16,18,.3)';
        if (i) c.fill(under);
        c.fillStyle = col;
        c.fill(p);
      }
      if (!i) continue;
      const p = new Path2D();
      creases(p, box, i, n);
      c.fillStyle = mix(col, '#0a1614', 0.42);
      c.fill(p);
    }
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000';
    if (paper) {
      if (paper.lie) paper.lie(c);
      for (const p of paper.kind.far(paper.place, paper.g)) c.fill(p, 'evenodd');
    } else if (V.bg.shapes) c.drawImage(V.bg.shapes(W, H, env, V.dpr), 0, 0, W, V.hz * H);
    c.globalCompositeOperation = 'source-over';
    for (const id of pics.keys()) if (id !== hour && pics.size > 1) pics.delete(id); // two of them are enough
    pics.set(hour, (q = { key, cv, h }));
    return q;
  }
  // Which two hours it is between, and how far.
  function hours() {
    const L = V.bg.light(),
      list = ['noon', 'dusk', 'night', 'dawn'].map(id => [L[id] || 0, id]).sort((a, b) => b[0] - a[0]);
    return [list[0][1], list[1][1], list[1][0] / (list[0][0] + list[1][0] || 1), L.night + 0.6 * L.dusk + 0.3 * L.dawn];
  }

  // The number in the corner stands on the nearest fold, and that is dark at noon as well: whoever picks the paper for the letters is told (paper-page.js).
  const letters = TE.paperPage && TE.paperPage.ground;
  let lent = null;
  if (letters)
    TE.paperPage.ground = (light, v) => {
      // by day there are white clouds in front of it, so it gets slips of its own
      if (deep() && light && light.sky && light.night !== undefined) {
        const [hour] = hours();
        if (!lent || lent.of !== light || lent.hour !== hour) lent = { of: light, hour, light: { ...light, sky: [hour === 'night' ? PAINT.night[4] : '#456f76', ...light.sky.slice(1)] } };
        light = lent.light;
      }
      return letters(light, v);
    };

  /* ---------- the stars ---------- */
  const STARS = (r => Array.from({ length: 22 }, () => [0.06 + r() * 0.88, 0.1 + r() * 0.52, 0.7 + r() * 0.7, r() * TAU, r() * 9]))(seeded(404));
  let fly = null;
  TE.lost.on(() => (fly = null));
  function stars(c, W, H, U, dark) {
    if (dark < 0.25) return;
    const px = Math.ceil(Math.max(1.5, U * 0.0042) * V.dpr),
      [x0, y0, w, h] = sky0(W, H),
      now = TE.paperEnd.on && TE.paperPond.now;
    if (!fly || fly.px !== px) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = px * 4 + 4;
      const k = cv.getContext('2d');
      k.translate(px * 2 + 2, px * 2 + 2);
      TE.void.mote(k, 0, 0, px, 0);
      fly = { cv, px };
    }
    const n = Math.round(STARS.length * ramp(dark, 0.25, 0.9));
    for (let i = 0; i < n; i++) {
      const [a, b, k, turn, at] = STARS[i],
        // each of them has somewhere to be, but not today
        x = x0 + w * a + (V.calm ? 0 : Math.sin(V.t * 0.31 + at) * U * 0.006),
        y = y0 + h * b + (V.calm ? 0 : Math.sin(V.t * 0.43 + at * 2) * U * 0.004),
        r = fly.px * k * (1 + 0.14 * Math.sin(V.t * 1.7 + at * 3));
      if (now && now.roof && y > now.roof[clamp(Math.floor((x / W) * 200), 0, 199)] * now.hz - r) continue;
      if (Math.hypot(x - V.moon.x * W, y - V.moon.y * H) < V.moon.r * U * 1.5) continue;
      c.save();
      c.translate(x, y);
      c.rotate(turn * 0.12);
      const z = (r / fly.px) * (fly.px * 2 + 2) / V.dpr;
      c.drawImage(fly.cv, -z, -z, z * 2, z * 2);
      c.restore();
    }
  }

  /* ---------- outside ---------- */
  let on = null, // { is, t, secs, n }: what is happening
    due = 70,
    last = '';
  const SECS = { hic: 1.5, gulp: 5, heart: 7.4, eye: 8.5 },
    BEATS = [0, 0.32, 1.5, 1.82, 3, 3.32, 4.5, 4.82],
    FIRST = {
      hic: 'The sky had the hiccups. It has said sorry.',
      gulp: 'Something has been swallowed, up there. It came down behind the hill.',
      heart: 'That is a heart. It is very large and in no hurry.',
      eye: 'Somebody has looked in. It was you.'
    };
  Object.assign(A.SFX, {
    // From outside, through all that water: low, and with a little on top of it, for small speakers.
    'far.heart'(d, t) {
      for (const [at, f, l] of [[0, 58, 0.5], [0.32, 48, 0.36]]) {
        hit(d, t + at, { f: [[0, f * 1.5], [70, f]], a: 8, h: 40, d: 340, l });
        hit(d, t + at, { type: 'triangle', f: f * 2, a: 10, d: 160, l: l * 0.16 });
      }
    },
    'far.gulp'(d, t) {
      tone(d, t, 'sine', [[0, 150], [0.5, 74], [0.8, 62], [1.3, 104]], [[0.08, 0.4], [0.7, 0.34], [1.4, 0]]);
      grit(d, t + 0.1, { f: 260, f1: 120, q: 1.2, a: 300, d: 900, l: 0.3 });
    },
    'far.hic'(d, t) {
      tone(d, t, 'triangle', [[0, 82], [0.16, 190], [0.24, 176]], [[0.02, 0.42], [0.2, 0.32], [0.34, 0]]);
      hit(d, t + 0.2, { f: [[0, 70], [200, 40]], a: 6, d: 500, l: 0.4 });
    }
  });
  function now(what) {
    on = { is: what, t: 0, secs: SECS[what], n: 0 };
    last = what;
  }
  function rock(k) {
    V.stir(V.calm ? k * 0.4 : k);
    for (let i = 0; i < 4 * k; i++) V.ripple((0.1 + 0.8 * Math.random()) * V.W, V.waterY(0.15 + 0.8 * Math.random()), V.U * (0.04 + 0.05 * Math.random()));
  }
  function happens(dt) {
    const was = on.t,
      at = s => was < s && on.t >= s,
      t = (on.t += dt);
    if (on.is === 'hic' && at(0.1)) {
      A.sfx('far.hic');
      rock(0.9);
      if (!V.calm) for (const q of [V.hero, ...V.toads]) if (q === V.hero || Math.random() < 0.6) V.hop(q, 0.5);
    }
    if (on.is === 'gulp') {
      if (at(0.1)) A.sfx('far.gulp');
      if (at(4)) rock(0.4);
    }
    if (on.is === 'heart') BEATS.forEach((s, i) => at(s + 0.1) && (i % 2 || A.sfx('far.heart'), i % 2 || rock(0.22)));
    if (t < on.secs) return;
    if (told('in.' + on.is)) voice(FIRST[on.is], { p: 3, secs: 5 });
    on = null;
    due = 170 + 160 * Math.random();
  }
  // How far the folds are pulled in, just now, and how far down.
  function pull() {
    if (!on || V.calm) return [0, 0];
    const t = on.t;
    if (on.is === 'hic') return [0.02 * Math.exp(-Math.max(0, t - 0.1) * 5) * (t > 0.1 ? 1 : 0), 0.05 * Math.exp(-Math.max(0, t - 0.1) * 4) * Math.cos((t - 0.1) * 15) * (t > 0.1 ? 1 : 0)];
    if (on.is === 'heart') return [0.018 * BEATS.reduce((s, b, i) => s + (i % 2 ? 0.6 : 1) * (t > b + 0.1 ? Math.min(1, (t - b - 0.1) / 0.07) * Math.exp(-(t - b - 0.1) * 5.5) : 0), 0), 0];
    if (on.is === 'gulp') return [0.03 * Math.sin(Math.PI * soft(ramp(t, 0, 1.5))), 0];
    return [0, 0];
  }
  // Very large, very far away, and only as dark as something is that one sees through a stomach. It opens, looks to one side and to the other, and shuts.
  function eye(c, W, H, U, hour) {
    const t = on.t,
      k = soft(ramp(t, 0.6, 1.7)) * (1 - soft(ramp(t, 7, 7.8))),
      [x0, y0, w, h] = sky0(W, H),
      x = x0 + w * 0.38,
      y = y0 + h * 0.44,
      r = Math.min(w * 0.3, h * 0.62),
      base = PAINT[hour],
      col = mix(V.bg.light().sky[1], base[2], 0.42),
      up = r * 0.42 * k,
      lid = (p, d) => {
        p.moveTo(x - r, y + r * 0.06);
        p.quadraticCurveTo(x - r * 0.1, y - up * 2.1 - d, x + r, y - r * 0.05);
        p.quadraticCurveTo(x + r * 0.05, y + up * 1.7 + d, x - r, y + r * 0.06);
      },
      grow = soft(ramp(t, 0, 0.7)) * (1 - soft(ramp(t, 7.8, 8.5)));
    if (grow <= 0) return;
    const all = new Path2D(),
      gap = new Path2D(),
      look = Math.sin(ramp(t, 2.4, 3) * Math.PI * 0.5) - 2 * soft(ramp(t, 4.2, 4.9)) + soft(ramp(t, 6, 6.5));
    all.ellipse(x, y, r * 1.22 * grow, r * 0.78 * grow, -0.04, 0, TAU);
    c.fillStyle = col;
    c.fill(all);
    if (k <= 0.02) {
      c.lineWidth = r * 0.035;
      c.strokeStyle = mix(col, base[4], 0.5);
      c.beginPath();
      c.moveTo(x - r * grow, y + r * 0.06);
      c.quadraticCurveTo(x, y + r * 0.1, x + r * grow, y - r * 0.05);
      return c.stroke();
    }
    lid(gap, 0);
    c.save();
    c.clip(gap);
    c.fillStyle = mix(col, '#f6e6b4', 0.4);
    c.fillRect(x - r, y - r, r * 2, r * 2);
    oval(c, x + look * r * 0.24, y - r * 0.02, r * 0.4, r * 0.4);
    c.fillStyle = mix(col, '#c98f2a', 0.42);
    c.fill();
    oval(c, x + look * r * 0.27, y - r * 0.02, r * 0.25, r * 0.17);
    c.fillStyle = mix(col, '#14120e', 0.72);
    c.fill();
    c.restore();
  }
  // Whatever he has just eaten, on its way down. It takes its time.
  function falls(c, W, H, U) {
    const k = ramp(on.t, 1.2, 4);
    if (k <= 0 || k >= 1) return;
    const [x0, y0, w, h] = sky0(W, H),
      x = x0 + w * (0.3 + 0.05 * Math.sin(k * 5)),
      y = lerp(y0 - U * 0.1, y0 + h * 1.02, k * (0.7 + 0.3 * k));
    TE.void.mote(c, x, y, U * 0.034, Math.sin(k * 7) * 0.7);
  }

  function sky(c, W, H, U, env) {
    if (!deep() || (TE.finale.on && !TE.void.on && TE.finale.long)) return;
    const [a, b, k, dark] = hours();
    c.save();
    const [x0, y0, w, h] = sky0(W, H);
    c.beginPath();
    c.rect(-20, -20, W + 40, V.hz * H + 20);
    c.clip();
    if (on && on.is === 'eye') eye(c, W, H, U, a);
    stars(c, W, H, U, dark);
    if (on && on.is === 'gulp') falls(c, W, H, U);
    const [inn, down] = pull(),
      lay = (hour, alpha) => {
        const q = picture(hour, W, H, U, env);
        c.globalAlpha = alpha;
        if (inn || down) {
          // only sideways and down from above: where they go behind the hills they stay
          const s = 1 + inn,
            d = h * (Math.abs(down) + inn) * 1.2;
          c.drawImage(q.cv, 0, 0, q.cv.width, q.cv.height, x0 + w / 2 - (x0 + w / 2) * s, h * down * 0.5 - d * 0.2, W * s, q.h - h * down * 0.5 + d * 0.2);
        } else c.drawImage(q.cv, 0, 0, W, q.h);
      };
    lay(a, 1);
    if (k > 0.04) lay(b, Math.min(1, k * 2) * (k < 0.5 ? k * 2 : 1) * 0.999);
    c.restore();
  }

  /* ---------- what he says about it ---------- */
  let since = 0;
  const FIRSTS = [
      [26, 'in1', 'It is the same pond. The sky has folds in it now.'],
      [64, 'in2', 'Gerald is here as well. He says he shut the door.'],
      [128, 'in3', 'It is warm, and it smells faintly of Moon.'],
      [215, 'in4', 'You are in your own stomach. It is best not to think about it.'],
      [330, 'in5', 'Some of the stars are flies. They are too far up. For now.']
    ],
    AGAIN = [
      [26, 'in1', 'There is one more fold in the sky. You have been counting.'],
      [90, 'in2', 'This is the stomach of the toad in the stomach. It gets no smaller.']
    ];
  const me = () => TE.main.you();
  function egg() {
    if (!deep() || !told('in' + deep() + '.egg')) return false;
    return !!voice('You are an egg. It is warm in here.', { p: 5, secs: 7 }) || true;
  }
  // The first line of all, once more.
  function land() {
    if (!deep() || !told('in' + deep() + '.land')) return false;
    since = 0;
    voice(`You are ${me()}. There is a fly.`, { p: 5, secs: 5 });
    return true;
  }
  function mum() {
    if (!deep() || !told('in' + deep() + '.mum')) return false;
    voice(deep() > 1 ? 'There is an old toad on the bank. Your mother is outside again. She is all round you.' : 'There is an old toad on the bank. It is not your mother. She is outside now. She is all round you.', { p: 4, secs: 8 });
    return true;
  }

  V.join('step', dt => {
    if (!deep()) return;
    if (on) return happens(dt);
    if (V.taken() || S().flags.egg) return;
    since += dt;
    for (const [at, id, t] of deep() > 1 ? AGAIN : FIRSTS)
      if (since > at && since < at + 90 && told('in' + Math.min(2, deep()) + id)) return void voice(t, { p: 3, secs: 5.5 });
    if ((due -= dt) > 0 || document.hidden) return;
    const list = Object.keys(SECS).filter(id => id !== last);
    now(list.find(id => !S().told['in.' + id]) || list[Math.floor(Math.random() * list.length)]);
  });
  TE.inside = { sky, egg, land, mum, now, get on() { return on; } };
})(window);
