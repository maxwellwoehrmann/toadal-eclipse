/* Toadal Eclipse: the moments.
   What it looks like when your tongue gets longer, when it reaches something, when somebody new drops in, and when you become an egg.
   All of this is only for show. The rules have already happened by the time it starts, so any of it can be cut short. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    { oval, line, TAU } = TE.draw;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    eOut = t => 1 - Math.pow(1 - t, 3),
    eIn = t => t * t * t,
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  const M = { now: null, next: [], flies: [], drops: [], wipe: null };
  const quiet = () => V.only || V.egg || (TE.finale && TE.finale.on);

  /* ---------- a longer tongue ---------- */
  // The pink strip at the side of the pond is how far you reach. You buy a longer tongue, so you use it: out to the end of
  // the strip, and then the two of them go up together. Hold the button down and it stays out, and climbs.
  const pinch = () => $('#climb .lickup');
  // Where the end of the strip is, in the pond's own pixels, when it is h per cent of the way up.
  function measure() {
    const C = $('#climb'),
      a = C.getBoundingClientRect(),
      b = V.cv.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top, tall: a.height, W: V.W, H: V.H };
  }
  const high = () => parseFloat(pinch().style.getPropertyValue('--h')) || 2;
  function tip() {
    if (!pinch() || !$('#climb').clientHeight) return [V.W * 0.9, V.H * 0.3];
    const m = measure();
    return [m.x, m.y + m.tall * (1 - high() / 100)];
  }
  const worth = () => TE.game.derived.stretchBonus * TE.game.derived.markBonus;
  function stretch(n = 1) {
    const g = TE.game,
      S = g.state,
      D = g.derived,
      next = g.ladder[S.run.marks],
      // something new is about to be reached, and that has a tongue of its own
      busy = M.now || M.face || M.next.length || (next && D.reach >= next.m && !S.marks[next.id]);
    if (quiet() || busy || !pinch() || !$('#climb').clientHeight) return TE.audio.sfx('stretch', { n: D.stretches });
    let L = M.up;
    if (!L) {
      const at = measure(),
        h = high();
      L = M.up = { at, h, v: 0, n: 0, t: 0, idle: 0, on: -1, from: worth() / (1 + TE.data.STRETCH.bonus + D.add('stretch.power')) ** n, kick: 9 };
      $('#climb').classList.add('led');
      L.g = V.shoot(
        V.hero,
        { x: at.x, y: at.y + at.tall * (1 - h / 100), dead: true },
        {
          w: 1.9,
          hold: 99,
          onHit() {
            if (L.on >= 0 || M.up !== L) return;
            L.on = L.t;
            V.smack(L.g.tx, L.g.ty, V.U * 0.022);
            TE.audio.sfx('onemore', { n: 0, pan: 0.6 });
          }
        }
      );
    } else if (L.on >= 0) TE.audio.sfx('onemore', { n: L.n, pan: 0.6 });
    L.n++;
    L.idle = 0;
    L.kick = 0;
    TE.ui.climb();
  }
  function letUp() {
    const L = M.up,
      C = $('#climb');
    M.up = null;
    if (!L.g.over) L.g.hold = Math.min(L.g.hold, Math.max(0, L.g.t - L.g.out));
    if (pinch()) {
      TE.ui.strip(C.tall);
      C.offsetWidth; // so that it does not go the last bit twice
    }
    C.classList.remove('led');
    M.label = { x: L.x, y: L.y, t: 0, far: L.far, more: L.more };
  }
  function stepUp(dt) {
    if (M.still > 0) M.still -= dt;
    if (M.label && (M.label.t += dt) > 0.5) M.label = null;
    const L = M.up;
    if (!L) return;
    L.t += dt;
    L.idle += dt;
    L.kick += dt;
    // a tap on a fly takes the tongue away from here, and so does anything larger
    if (quiet() || L.g.over || V.whip || !pinch()) return letUp();
    if (L.at.W !== V.W || L.at.H !== V.H) L.at = measure();
    const U = V.U;
    if (L.on >= 0) {
      // a little too far, and back
      const n = Math.ceil(dt / 0.008),
        h = dt / n,
        to = $('#climb').tall;
      for (let i = 0; i < n; i++) {
        L.v += ((to - L.h) * (V.calm ? 420 : 640) - L.v * (V.calm ? 41 : 27)) * h;
        L.h += L.v * h;
      }
      TE.ui.strip(L.h);
      if (L.idle > 0.19 && L.t - L.on > 0.27) return letUp();
    }
    const pull = Math.min(1, Math.abs(L.v) / 90),
      y = L.at.y + L.at.tall * (1 - L.h / 100);
    L.x = L.at.x;
    L.y = y;
    L.g.tx = L.g.target.x = L.x;
    L.g.ty = L.g.target.y = y + (V.calm ? 0 : Math.sin(L.t * 239) * U * 0.003 * pull);
    L.g.wide = L.g.wide || L.g.w;
    L.g.w = L.g.wide * (1 - 0.22 * pull);
    if (L.on >= 0 && !V.calm) V.hero.sq += (-0.3 * pull - V.hero.sq) * Math.min(1, dt * 14); // it takes all of you
    V.hero.aimAt = { x: L.x, y, t: V.t + 0.2 };
    L.far = TE.dist(TE.game.derived.reach);
    L.more = `+${TE.fmt(Math.max(1, Math.round((worth() / L.from - 1) * 100)))}%`;
  }
  function drawUp(c, W, H, U) {
    const L = M.up && M.up.on >= 0 ? M.up : M.label;
    if (!L || !L.far) return;
    const live = L === M.up,
      k = live ? clamp((L.t - L.on) / 0.08, 0, 1) : 1 - clamp((L.t - 0.22) / 0.28, 0, 1),
      punch = live && !V.calm ? 1 + 0.2 * Math.max(0, 1 - L.kick / 0.13) : 1,
      z = clamp(U * 0.043, 17, 30),
      y = Math.max(L.y - z * 0.5, V.hudH * (L.x < V.W - 130 ? 1 : 0) + 58) - (live ? 0 : L.t * U * 0.04);
    c.globalAlpha = k;
    V.text(c, 0, -999, L.far, z * punch, '#fff6d6'); // the letters have to be measured before they can be put on the right
    const x = L.x - 13 - c.measureText(L.far).width / 2;
    V.text(c, x, y, L.far, z * punch, '#fff6d6');
    V.text(c, x, y + z * 0.86, L.more, z * 0.72, '#d6f7c0');
    c.globalAlpha = 1;
  }
  // You have been past this one before. It gets a nudge for old times' sake.
  function pass(mark) {
    if (quiet() || M.now || M.next.length) return;
    const n = document.querySelector(`#climb .stop[data-id="${mark.id}"]`),
      late = V.t - (M.passed || -9) < 1.5;
    if (!n || (late && !M.up)) return;
    M.passed = V.t;
    const rock = () => {
      if (!V.calm && n.firstChild.animate)
        n.firstChild.animate(
          [
            { rotate: '0deg', scale: 1 },
            { rotate: '-26deg', scale: 1.3, offset: 0.2 },
            { rotate: '18deg', scale: 1.12, offset: 0.5 },
            { rotate: '-9deg', scale: 1, offset: 0.75 },
            { rotate: '0deg', scale: 1 }
          ],
          {
            duration: 340,
            easing: 'ease-out'
          }
        );
      TE.audio.sfx('note', { n: 4 });
    };
    if (M.up) {
      M.still = 0.17; // long enough to see it touch
      return V.after(M.up.on < 0 ? 0.13 : 0.06, rock);
    }
    const a = n.getBoundingClientRect(),
      b = V.cv.getBoundingClientRect();
    M.still = 0.17;
    V.shoot(V.hero, { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, dead: true }, { w: 1.4, onHit: rock });
  }

  /* ---------- something new to lick ---------- */
  // Your tongue gets there, and you see the end of it through a round glass, because it is a long way off by now. The fly was
  // sitting on the thing a moment ago. You lick the thing instead, slowly, from the bottom to the top. It gets over it, falls
  // out of the glass, and lives on the far bank from then on.
  // This never stops the pond. A tap on a fly takes the tongue away, and then the rest goes by quickly.
  const T = {
    tongue: 0.13, // up out of your mouth
    open: 0.26, // the glass, from there
    opened: 0.5,
    come: 0.7, // your tongue comes into the picture
    away: 0.8, // the fly has seen it
    hit: 0.92,
    top: 1.38, // slowly
    off: 1.47,
    back: 1.53, // home
    shut: 1.94,
    gone: 2.1,
    fall: 2.16, // after hanging there for as long as it takes to notice
    land: 2.5,
    end: 2.82
  };
  const STAR = [
    [0.46, 0.12],
    [0.62, 0.2],
    [0.3, 0.24],
    [0.55, 0.27],
    [0.12, 0.26],
    [0.39, 0.18],
    [0.67, 0.08]
  ]; // what is out past the Moon does not fall on to the bank. It goes back up
  const paper = (w, h = w) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  // say(cue): the narrator's line, for the moment of the lick. cue: now, and not when he has finished what he was saying.
  function reach(mark, say = () => {}) {
    if (quiet() || !TE.props || !(TE.views.V[mark.id] || mark.id === 'eyebrow')) return say(false);
    M.next.push({ mark, say });
    if (mark.id !== 'eyebrow') V.coming[mark.id] = 1;
    // After a night of stretching in your sleep there may be ten of them. The last few will do.
    while (M.next.length > 4) {
      const q = M.next.shift();
      delete V.coming[q.mark.id];
      q.say(false);
    }
  }
  // Where it will be from then on, and how large.
  function home(id) {
    const s = STAR[TE.data.BEYOND.findIndex(m => m.id === id)];
    return s ? [s[0] * V.W, s[1] * V.H, V.U * 0.026] : V.spot(TE.data.MARKS.findIndex(m => m.id === id));
  }
  function begin({ mark, say }) {
    if (mark.id === 'eyebrow') return ownFace(mark, say);
    M.now = { mark, say, view: TE.views.V[mark.id], t: 0, fast: 1, star: TE.data.BEYOND.includes(mark), art: paper(1), key: 0 };
    lay(M.now);
    $('#pond').classList.add('reaching');
    TE.audio.sfx('stretch', { n: TE.game.derived.stretches });
    V.hero.sqv = 13;
  }
  // Worked out afresh every frame, because the pond can change size at any moment.
  function lay(L) {
    const { U, W, H } = V,
      r = Math.min(U * 0.2, H * 0.22),
      room = r * 1.08 + 5, // for the rim as well
      dx = W * 0.5 - V.hudW;
    let y = Math.max(H * 0.3, room + 4);
    if (dx < room) y = Math.max(y, V.hudH + Math.sqrt(room * room - Math.max(0, dx) ** 2)); // the counter stays where it can be read
    L.x = W * 0.5;
    L.y = y;
    L.home = home(L.mark.id);
    const key = Math.round(r * V.dpr);
    if (key === L.key) return;
    L.key = key;
    L.r = r;
    // what is behind it, painted once
    L.back = paper(key * 2);
    let c = L.back.getContext('2d');
    c.translate(key, key);
    c.scale(key, key);
    c.beginPath();
    c.arc(0, 0, 1, 0, TAU);
    c.clip();
    L.view.back(c);
    // near the ground it has the light of the hour
    if (L.mark.m < 12000 && TE.light.night !== undefined) {
      c.globalCompositeOperation = 'multiply';
      c.globalAlpha = 0.8;
      c.fillStyle = TE.light.col('#ffffff', 'near');
      c.fillRect(-1, -1, 2, 2);
    }
    // the thing itself, on a sheet with some room around it
    L.size = L.view.at[2] * r;
    L.art = paper(L.size * V.dpr * 1.34);
    L.drawn = -1;
    // and the same thing at the size it will be from now on, in the colours of the far bank
    const z = L.home[2] * V.dpr;
    L.small = paper(z * 1.34);
    c = L.small.getContext('2d');
    c.translate(L.small.width / 2, L.small.width / 2);
    TE.props.drawMark(c, L.mark.id, 0, 0, z, 0.0001);
    const [tone, much] = TE.light.bank || ['#000000', 0];
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = TE.draw.alpha(tone, much);
    c.fillRect(-z, -z, z * 2, z * 2);
    route(L);
  }
  // A smooth line through some points, n steps from each one to the next.
  function through(K, n) {
    const out = [];
    for (let i = 0; i < K.length - 1; i++) {
      const a = K[Math.max(0, i - 1)],
        b = K[i],
        d = K[i + 1],
        e = K[Math.min(K.length - 1, i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n,
          at = k => 2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3;
        out.push([at(0) / 2, at(1) / 2]);
      }
    }
    out.push([...K[K.length - 1]]);
    return out;
  }
  // The way your tongue takes, in shares of the glass: from where it comes from to the thing, and then up the thing.
  function route(L) {
    const [ax, ay, az] = L.view.at,
      lick = L.view.lick.map(p => [ax + (p[0] / 40) * az, ay + (p[1] / 40) * az]),
      [fx, fy, fw] = L.view.from || TE.views.NEAR,
      p = lick[0],
      far = fw < 0.9,
      dx = p[0] - fx,
      dy = p[1] - fy,
      bend = far ? 0.16 : -0.34,
      via = L.view.via || [fx + dx * 0.5 - dy * bend, fy + dy * 0.5 + dx * bend],
      K = [[fx, fy], via, ...lick],
      pts = through(K, 7);
    let len = 0;
    pts.forEach((p, i) => {
      if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      p[2] = len;
    });
    L.touch = pts[14][2]; // where it meets the thing: two points on, seven steps each
    L.pts = pts;
    L.len = len;
    L.thin = fw;
  }
  // As much of the way as the tongue has gone.
  function part(L, to, from = 0) {
    const out = [];
    for (let i = 0; i < L.pts.length; i++) {
      const p = L.pts[i];
      if (p[2] >= to) {
        const o = L.pts[Math.max(0, i - 1)],
          k = p[2] > o[2] ? (to - o[2]) / (p[2] - o[2]) : 0;
        out.push([lerp(o[0], p[0], k), lerp(o[1], p[1], k), to]);
        break;
      }
      if (p[2] >= from) out.push(p);
    }
    return out;
  }
  // The first thing you can reach is yourself. No glass is needed.
  function ownFace(mark, say) {
    M.face = { t: 0, say, mark };
    TE.audio.sfx('stretch', { n: 1 });
  }
  function stepFace(dt) {
    const L = M.face;
    if (!L) return;
    const was = L.t,
      q = V.hero;
    if (V.whip || V.tongues.some(g => g.q === q && !g.over)) L.t = Math.max(L.t, 0.6); // there was a fly after all
    L.t += dt;
    if (L.t < 0.6) q.busy = 0.05;
    if (was < 0.2 && L.t >= 0.2) {
      q.happy = 0.42;
      q.sqv = -5;
      TE.audio.sfx('slap');
      TE.audio.sfx('land');
      L.say(true);
      L.said = true;
      const [x, y] = brow(1);
      V.pop(x, y - V.U * 0.05, bonus(), { size: V.U * 0.05, col: '#ffe27a', life: 1.7 });
    }
    if (was < 0.6 && L.t >= 0.6) {
      M.face = null;
      q.sqv += 5;
      if (!L.said) L.say(false);
    }
  }
  const bonus = () => `all flies +${Math.round((TE.data.MARK_BONUS - 1) * 100)}%`;
  // Out of the mouth, round the side of your face, and along the top of one eye.
  function brow(k) {
    const q = V.hero,
      L = TE.toads.LOOKS[q.id].eye || { x: 26, y: -84, r: 14 },
      s = q.size / 100,
      m = V.mouthOf(q),
      top = L.y - L.r - 1,
      K = [
        [0, (m.y - q.y) / s + 9],
        [27, (m.y - q.y) / s + 9],
        [L.x + L.r * 1.9, L.y + L.r * 0.9],
        [L.x + L.r * 1.55, top + L.r * 0.3],
        [L.x + L.r * 0.5, top - 2],
        [L.x - L.r * 0.9, top + 1]
      ];
    const at = through(K, 6);
    const list = at.slice(0, Math.max(2, Math.round(k * (at.length - 1)) + 1)).map(p => [q.x + p[0] * s, q.y - q.hop + p[1] * s, 1]);
    return k === 1 ? list[list.length - 1] : list;
  }
  function drawFace(c) {
    const L = M.face;
    if (!L || L.t >= 0.6) return;
    const k =
      L.t < 0.06
        ? 0
        : L.t < 0.2
          ? eOut((L.t - 0.06) / 0.14) * 0.76
          : L.t < 0.42
            ? 0.76 + 0.23 * ((L.t - 0.2) / 0.22)
            : 0.99 * (1 - eIn((L.t - 0.42) / 0.18));
    if (k > 0.02) ribbon(c, brow(k), V.U * 0.0135);
  }
  // Something that has just been hit: a wobble that dies away. An exact curve, so a slow frame cannot make it explode.
  const ring = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.sin(fast * t));
  const crossed = (L, was, at) => was < at && L.t >= at;
  function stepMark(dt) {
    stepUp(dt);
    stepFace(dt);
    stepGlass(dt);
    V.tied = !!(M.up || M.face || (M.now && M.now.g)); // so nobody else sends it after a fly meanwhile, except you
  }
  function stepGlass(dt) {
    const L = M.now;
    if (!L) {
      // a caller at the water, a burp or a letter goes first
      if (M.next.length && !quiet() && !M.face && !M.up && !V.belch && !(TE.guests && TE.guests.now) && !document.querySelector('dialog'))
        begin(M.next.shift());
      return;
    }
    if (quiet() || V.leaving) return end();
    const was = L.t,
      q = V.hero;
    L.t += dt * Math.max(L.fast, M.next.length ? 2 : 1);
    lay(L);
    if (crossed(L, was, T.tongue) && !V.whip) {
      L.g = V.shoot(q, { x: L.x, y: L.y + L.r, dead: true }, { w: 2.1, hold: 99 });
      L.g.out = 0.2;
      L.g.bend *= 0.35;
      TE.audio.sfx('arrive');
    }
    if (L.g) {
      L.g.target.x = L.g.tx = L.x;
      L.g.target.y = L.g.ty = L.y + L.r;
      if (L.g.over || V.whip) {
        // you had something better to do
        L.g = null;
        L.fast = 2.6;
      } else if (L.t >= T.back) {
        L.g.hold = Math.min(L.g.hold, L.g.t - L.g.out);
        L.g.back = 0.2;
        L.g = null;
        // so that is what that tastes like
        V.after(0.21, () => {
          if (!V.whip && M.now === L) Object.assign(q, { gulp: 1, side: -1, gulps: [1] });
        });
      }
    }
    if (crossed(L, was, T.hit)) {
      if (!V.calm) V.stop = 0.07;
      TE.audio.sfx('slap');
      TE.audio.sfx('land');
      TE.audio.sfx('longlap', { secs: (T.top - T.hit) / L.fast });
      if (L.mark.id === 'sun') TE.audio.sfx('hotlap');
      L.say(!M.next.length);
      L.said = true;
    }
    if (crossed(L, was, T.off)) TE.audio.sfx('unstick');
    if (crossed(L, was, T.shut)) TE.audio.sfx('tick');
    if (crossed(L, was, T.fall) && !L.star && !V.calm) TE.audio.sfx('tumble');
    V.lookAt = L.t < T.fall ? { x: L.x, y: L.y } : { x: L.home[0], y: L.home[1] };
    if (crossed(L, was, T.land)) {
      const [x, y, z] = L.home;
      delete V.coming[L.mark.id];
      V.pop(x, L.star ? y + z * 2 + V.U * 0.05 : y - z * 1.1 - V.U * 0.055, bonus(), { size: V.U * 0.052, col: '#ffe27a', life: 2.6, rise: 0.02 });
      if (L.mark.does) V.pop(x, y - z * 1.1, L.mark.does, { size: clamp(V.U * 0.031, 14, 21), col: '#d6f7c0', life: 2.8, rise: 0.02, weight: 700 });
      if (L.star) TE.audio.sfx('appear');
      else {
        TE.audio.sfx('plop', { size: 1.5, pan: (x / V.W) * 1.4 - 0.7 });
        V.burst(x, y + z * 0.4, 9, ['#e8fbf2', '#ffe27a', '#8fd0c0'], 0.7, 1.1);
        V.ripple(x, y + z * 0.5, z * 0.8);
        if (!V.calm) for (const o of V.toads) if (o.v < 0.12 && Math.abs(o.x - x) < V.U * 0.22) V.hop(o, 0.34);
      }
    }
    if (L.t >= T.end + (V.calm || V.slow ? 0.2 : 0)) end();
  }
  function end() {
    const L = M.now;
    if (L.g && !L.g.over) L.g.hold = 0;
    delete V.coming[L.mark.id];
    if (!L.said) L.say(false);
    M.now = null;
    V.lookAt = null;
    // where you are going next is not said on top of what you have just got
    const P = $('#pond').classList;
    P.remove('reaching');
    P.add('landed');
    V.after(2.4, () => M.now || P.remove('landed'));
  }

  // A tongue with a near end and a far end. P: [x, y, how wide it is there, 0 to 1], w: how wide that is.
  const PINK = { edge: '#a82a4c', mid: '#ff6d8a', core: 'rgba(255,214,222,.75)', wet: 'rgba(255,230,235,.9)', k: 1 };
  function ribbon(c, P, w) {
    if (P.length < 2) return;
    const n = P.length,
      ink = (V.ink && V.ink(V.hero)) || PINK; // it is not always pink (powers.js)
    w *= ink.k;
    for (const [k, col] of [
      [0.875, ink.edge],
      [0.56, ink.mid],
      [0.15, ink.core]
    ]) {
      c.fillStyle = col;
      if (P[0][2] > 0.5 && k > 0.2) {
        oval(c, P[0][0], P[0][1], w * k, w * k); // the root of it is round
        c.fill();
      }
      c.beginPath();
      for (const d of [1, -1])
        for (let j = 0; j < n; j++) {
          const i = d > 0 ? j : n - 1 - j,
            a = P[Math.max(0, i - 1)],
            b = P[Math.min(n - 1, i + 1)],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
            z = (w * k * P[i][2] * d) / l;
          c.lineTo(P[i][0] - (b[1] - a[1]) * z, P[i][1] + (b[0] - a[0]) * z);
        }
      c.closePath();
      c.fill();
    }
    const [x, y, s] = P[n - 1],
      r = w * s;
    for (const [dx, dy, rx, col] of [
      [0, 0, 1.35, ink.edge],
      [0, 0, 1.02, ink.mid],
      [0.3, -0.35, 0.32, ink.wet]
    ]) {
      oval(c, x + dx * r, y + dy * r, r * rx, r * rx);
      c.fillStyle = col;
      c.fill();
    }
  }
  // The thing, as it feels just now, with whatever your tongue has left on it.
  function paint(L) {
    const secs = L.t < T.hit ? 0 : Math.min(1.24, 0.001 + Math.floor((L.t - T.hit) * 25) / 25), // twenty-five times a second will do
      far = L.t < T.hit ? 0 : clamp((L.t - T.hit) / (T.top - T.hit), 0, 1);
    if (secs === L.drawn) return;
    L.drawn = secs;
    const cv = L.art,
      c = cv.getContext('2d'),
      z = L.size * V.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, cv.width, cv.height);
    c.translate(cv.width / 2, cv.height / 2);
    TE.props.drawMark(c, L.mark.id, 0, 0, z, 0, { much: secs ? 1 : 0, secs });
    if (L.view.dark) halo(L, c);
    if (!far) return;
    // from now on it is wet down one side
    const P = through(
        L.view.lick.map(p => [(p[0] / 40) * z, (p[1] / 40) * z]),
        8
      ),
      way = Array.from({ length: 9 }, (_, i) => {
        const at = i * 2 * soft(far),
          j = Math.min(15, Math.floor(at));
        return [lerp(P[j][0], P[j + 1][0], at - j), lerp(P[j][1], P[j + 1][1], at - j)];
      });
    c.globalCompositeOperation = 'source-atop';
    line(c, way, z * 0.16, 'rgba(24,104,134,.2)');
    const off = (d, i0, i1) => way.slice(i0, i1).map((p, i) => [p[0] + d * z + Math.sin((i + i0) * 1.7) * z * 0.005, p[1]]);
    line(c, off(0.034, 0, 9), z * 0.03, 'rgba(255,255,255,.95)');
    if (far > 0.4) line(c, off(-0.042, 1, 4), z * 0.017, 'rgba(255,255,255,.85)');
    if (far > 0.8) line(c, off(-0.04, 5, 7), z * 0.014, 'rgba(255,255,255,.75)');
    c.globalCompositeOperation = 'source-over';
  }
  const soft = k => k * k * (3 - 2 * k);
  // A dark outline cannot be seen against a black sky, so up there it has a thin pale one as well.
  function halo(L, c) {
    const cv = L.art,
      e = (L.edge = L.edge && L.edge.width === cv.width ? L.edge : paper(cv.width)),
      k = e.getContext('2d'),
      b = cv.width * 0.011;
    k.globalCompositeOperation = 'copy';
    k.drawImage(cv, 0, 0);
    k.globalCompositeOperation = 'source-in';
    k.fillStyle = '#8fb1dc';
    k.fillRect(0, 0, e.width, e.height);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-over';
    for (let i = 0; i < 10; i++) c.drawImage(e, Math.cos(i * 0.6283) * b, Math.sin(i * 0.6283) * b);
    c.restore();
  }
  function drawGlass(c, W, H, U) {
    drawUp(c, W, H, U);
    const L = M.now;
    if (!L || L.t < T.open) return;
    if (L.t >= T.fall) return drawFall(c, U, true);
    const t = L.t,
      r = L.r,
      jolt = V.calm || L.view.still ? 0 : ring(t - T.hit, r * 0.05, 34, 9), // it was a wet one
      x = L.x + jolt,
      [ax, ay] = L.view.at,
      grow = clamp((t - T.open) / (T.opened - T.open), 0, 1),
      shut = clamp((t - T.shut) / (T.gone - T.shut), 0, 1),
      k = V.calm ? 1 : Math.max(0, spring(grow)) * (1 - eIn(shut)),
      // it is blown up from the end of your tongue, like a bubble, and at the end it shuts round the thing
      y = V.calm || shut ? L.y + ay * r * shut * 0.8 : L.y + r - r * k;
    c.save();
    if (V.calm) c.globalAlpha = Math.min(1, grow * 1.3) * (1 - shut);
    if (k > 0.03) {
      c.beginPath();
      c.arc(x, y + r * 0.05, r * k * 1.075, 0, TAU);
      c.fillStyle = 'rgba(6,34,36,.32)';
      c.fill();
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.clip();
      c.drawImage(L.back, -r, -r, r * 2, r * 2);
      if (!shut) inside(c, L, t, r);
      c.restore();
      for (const [w, col] of [
        [r * 0.125, '#0d3a35'],
        [r * 0.066, '#fff6d6']
      ]) {
        c.beginPath();
        c.arc(x, y, r * k, 0, TAU);
        c.lineWidth = w * Math.min(1, k * 1.5);
        c.strokeStyle = col;
        c.stroke();
      }
      // a glint, because it is glass
      c.lineCap = 'round';
      for (const [a, b, w, o] of [
        [3.45, 4.2, 0.045, 0.62],
        [4.36, 4.46, 0.045, 0.62],
        [0.55, 1.05, 0.026, 0.3]
      ]) {
        c.beginPath();
        c.arc(x, y, r * k * 0.86, a, b);
        c.lineWidth = r * w * k;
        c.strokeStyle = `rgba(255,255,255,${o})`;
        c.stroke();
      }
    }
    if (shut) {
      const s = V.calm ? 1 : lerp(1, (L.home[2] * 3) / L.size, soft(shut));
      c.save();
      c.translate(x + ax * r, L.y + ay * r - Math.sin(clamp((t - T.gone) / (T.fall - T.gone), 0, 1) * Math.PI) * r * 0.06);
      c.scale(s, s);
      thing(c, L, 0, 0);
      c.restore();
    }
    // what it is, and how far away
    const told = clamp((t - T.hit) / 0.12, 0, 1) * (1 - clamp((t - T.gone + 0.04) / 0.1, 0, 1));
    if (told > 0) {
      const z = clamp(U * 0.056, 20, 46),
        ty = L.y + r * 1.08 + z * 0.7,
        room = W - (W > 640 ? 26 : ty + z * 1.4 > H - 100 ? 190 : 100), // on a phone there are buttons on both sides further down
        words = sentence(c, L.mark.name, z, room),
        s = (V.calm ? 1 : 0.7 + 0.3 * spring(told)) * Math.min(1, ...words.map(q => room / width(c, q, z)));
      c.globalAlpha = told;
      words.forEach((q, i) => V.text(c, L.x, ty + i * z * s, q, z * s, '#fff6d6'));
      V.text(c, L.x, ty + (words.length - 1) * z * s + z * 0.76, TE.dist(L.mark.m), z * 0.62, '#fff6d6');
    }
    c.restore();
  }
  function width(c, text, z) {
    c.font = `${z}px "Bagel Fat One","Baloo 2",sans-serif`;
    return c.measureText(text).width;
  }
  // On one line if there is room, and otherwise on two that are about as long as each other.
  function sentence(c, text, z, room) {
    if (width(c, text, z) <= room) return [text];
    const at = [...text.matchAll(/ /g)].map(m => m.index).sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0];
    return at ? [text.slice(0, at), text.slice(at + 1)] : [text];
  }
  // The thing at the moment, rocking on whatever it rocks on.
  function thing(c, L, x, y) {
    paint(L);
    const v = L.view,
      z = L.size,
      t = L.t - T.hit,
      off = L.t - T.off,
      on = v.on || [0, 19],
      free = V.calm || v.still || t < 0,
      push = free ? 0 : soft(clamp(t / (T.off - T.hit), 0, 1)) * (off < 0 ? 1 : 0),
      tilt = free ? 0 : ring(t, 0.13, 25, 6) + push * 0.09 + ring(off, -0.15, 24, 5.5) + (v.spin ? v.spin * Math.max(0, off) : 0),
      flat = free ? 0 : ring(t, 0.12, 25, 9) - push * 0.05 + ring(off, 0.1, 27, 7),
      shiver = free || off < 0.1 ? 0 : Math.sin(off * 95) * 0.012 * Math.exp(-(off - 0.1) * 9),
      w = L.art.width / V.dpr;
    c.save();
    c.translate(x + (on[0] / 40) * z + shiver * z, y + (on[1] / 40) * z);
    c.rotate(tilt);
    c.scale(1 + flat * 0.8, 1 - flat);
    c.translate((-on[0] / 40) * z, (-on[1] / 40) * z);
    c.drawImage(L.art, -w / 2, -w / 2, w, w);
    c.restore();
  }
  function inside(c, L, t, r) {
    const v = L.view,
      [ax, ay] = v.at,
      z = L.size;
    // not any more: it sees you coming, and leaves just before you get there
    if (v.fly && !TE.game.state.life.eclipses) {
      const fx = ax * r + (v.fly[0] / 40) * z,
        fy = ay * r + (v.fly[1] / 40) * z - r * 0.09,
        g = clamp((t - T.away) / 0.42, 0, 1);
      if (g < 1) {
        const seen = clamp((t - T.come - 0.02) / 0.06, 0, 1),
          a = eIn(g) * 0.6 + g * 0.4;
        V.drawBent(
          c,
          fx + a * r * 1.5 - Math.sin(g * 3.1) * r * 0.1,
          fy - Math.sin(Math.min(1, g * 1.25) * 2.2) * r * 0.42 - seen * (1 - g) * r * 0.05,
          r * 0.38,
          g > 0 ? t : 0.1,
          g > 0 ? 0.5 * g : seen ? -0.16 : Math.sin(t * 34) * 0.045,
          g === 0
        );
      }
    }
    thing(c, L, ax * r, ay * r);
    // your tongue, from a long way down
    const way =
      t < T.come
        ? 0
        : t < T.hit
          ? L.touch * Math.pow((t - T.come) / (T.hit - T.come), 1.5)
          : t < T.off
            ? L.touch + (L.len - L.touch) * soft(clamp((t - T.hit) / (T.top - T.hit), 0, 1))
            : L.len * (1 - eIn(clamp((t - T.off) / 0.2, 0, 1)));
    if (way > 0.02) {
      const P = part(L, way).map(p => [p[0] * r, p[1] * r, lerp(L.thin, 1, Math.pow(Math.min(1, p[2] / L.touch), 1.5))]),
        pat = t > T.top && t < T.off ? Math.sin(((t - T.top) / (T.off - T.top)) * Math.PI) * r * 0.05 : 0; // it was sitting just here
      P[P.length - 1][1] -= pat;
      ribbon(c, P, r * 0.15);
    }
    // the slap
    const p = (t - T.hit) / 0.17;
    if (p > 0 && p < 1) {
      const m = part(L, L.touch).pop();
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698 + 0.4,
          r0 = r * (0.24 + 0.2 * eOut(p)),
          r1 = r0 + r * 0.17 * (1 - p * 0.7);
        c.moveTo(m[0] * r + Math.cos(a) * r0, m[1] * r + Math.sin(a) * r0);
        c.lineTo(m[0] * r + Math.cos(a) * r1, m[1] * r + Math.sin(a) * r1);
      }
      c.lineCap = 'round';
      c.lineWidth = r * 0.075 * (1 - p) + 2;
      c.strokeStyle = '#0d3a35';
      c.stroke();
      c.lineWidth = r * 0.075 * (1 - p);
      c.strokeStyle = '#fffdf0';
      c.stroke();
    }
    // and some of it is still coming off
    const s = t - T.off;
    if (s > 0 && s < 0.7 && !v.still) {
      const m = L.pts[L.pts.length - 1],
        hot = L.mark.id === 'sun';
      for (let i = 0; i < 7; i++) {
        const a = -2.7 + i * 0.36,
          d = (0.34 + (i % 3) * 0.16) * s;
        oval(
          c,
          (m[0] + 0.04 + Math.cos(a) * d) * r,
          (m[1] + 0.1 + Math.sin(a) * d + (hot ? -0.5 : 1.5) * s * s) * r,
          r * (hot ? 0.05 + s * 0.12 : 0.024),
          r * (hot ? 0.05 + s * 0.1 : 0.03)
        );
        c.fillStyle = hot ? `rgba(255,250,236,${0.6 * (1 - s / 0.7)})` : i % 2 ? '#e8fbf2' : '#bfe9dc';
        c.fill();
      }
    }
  }
  // Out of the glass, over and over, on to the far bank. near: whether it is still in front of everybody, or behind them already.
  function drawFall(c, U, near) {
    const L = M.now;
    if (!L || L.t < T.fall) return;
    const [hx, hy, hz] = L.home,
      f = clamp((L.t - T.fall) / (T.land - T.fall), 0, 1),
      done = L.t - T.land,
      over = f < 0.62;
    if (near !== over) return;
    const [ax, ay] = L.view.at,
      x0 = L.x + ax * L.r,
      y0 = L.y + ay * L.r,
      big = (hz * 3) / L.size; // how large it was when the glass shut
    if (V.calm) {
      if (near) return;
      c.globalAlpha = clamp(f * 3 - 1.9, 0, 1);
    }
    const e = L.star ? eOut(f) : f * f,
      x = V.calm ? hx : lerp(x0, hx, L.star ? soft(f) : f),
      y = V.calm ? hy : lerp(y0, hy, e) - (L.star ? 0 : Math.sin(f * Math.PI) * U * 0.05),
      s = V.calm ? 1 : lerp(3, 1, f),
      flat = done > 0 && !V.calm ? ring(done, 0.42, 21, 9) : 0,
      w = L.small.width / V.dpr;
    if (L.star && f >= 1) return;
    c.save();
    c.translate(x, y + hz * 0.47);
    c.scale(s * (1 + flat * 0.8), s * (1 - flat));
    c.translate(0, -hz * 0.47);
    if (!V.calm) c.rotate(f * TAU * (hx < x0 ? -1 : 1));
    if (f < 0.4) {
      const z = (L.art.width / V.dpr) * (big / 3);
      c.drawImage(L.art, -z / 2, -z / 2, z, z);
    } else c.drawImage(L.small, -w / 2, -w / 2, w, w);
    c.restore();
    c.globalAlpha = 1;
  }
  // What is out past the Moon stays up there. You can point at it.
  function drawStars(c, W, H, U) {
    const S = TE.game.state;
    if (!S.life.eclipses || V.only) return;
    const n = TE.light.night || 0;
    TE.data.BEYOND.forEach((m, i) => {
      if (!S.marks[m.id] || V.coming[m.id]) return;
      c.globalAlpha = (0.35 + 0.6 * n) * (0.85 + 0.15 * Math.sin(V.t * 1.3 + i * 2));
      TE.views.glint(
        c,
        STAR[i][0] * W,
        STAR[i][1] * H,
        U * (i ? 0.014 : 0.02),
        ['#ffd34a', '#f0d2b0', '#fff0a0', '#ff9a7a', '#d3c8ff', '#b5dcff', '#ffffff'][i]
      );
    });
    c.globalAlpha = 1;
  }
  V.join('sky', drawStars);
  V.join('water', (c, W, H, U) => drawFall(c, U, false));
  V.join('middle', c => drawFace(c));
  V.join('top', drawGlass);
  M.pass = pass;
  const { tone, hiss, hz, degree } = TE.audio.kit;
  Object.assign(TE.audio.SFX, {
    // One more bit of tongue. Rubber, going up the scale for as long as you hold the button.
    onemore(d, t, o) {
      const f = hz(degree(1 + Math.min(16, o.n || 0), TE.audio.state.night > 0.5) + 12);
      tone(
        d,
        t,
        'sawtooth',
        [
          [0, f * 0.72],
          [0.07, f * 1.06],
          [0.11, f * 0.98],
          [0.15, f]
        ],
        [
          [0.012, 0.12],
          [0.09, 0.08],
          [0.19, 0]
        ],
        {
          type: 'lowpass',
          q: 6,
          path: [
            [0, 420],
            [0.08, 1700],
            [0.19, 700]
          ]
        }
      );
    },
    // The slow part.
    longlap(d, t, o) {
      const k = o.secs || 0.45;
      hiss(d, t, k * 1.15, 0.3, 360, 2700, 2.6);
      tone(
        d,
        t,
        'sine',
        [
          [0, 170],
          [k * 0.5, 300],
          [k, 640]
        ],
        [
          [0.05, 0.07],
          [k * 0.8, 0.13],
          [k, 0]
        ]
      );
    },
    // On its way down to the bank, over and over.
    tumble(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 1150],
          [0.12, 1000],
          [0.36, 430]
        ],
        [
          [0.03, 0.05],
          [0.25, 0.075],
          [0.37, 0]
        ]
      );
    },
    hotlap(d, t) {
      hiss(d, t, 0.9, 0.34, 6400, 3000, 0.6);
    }
  });

  /* ---------- flies on their way to being counted ---------- */
  // Something rare turns out to have been a lot of small flies. They go and join the rest.
  function stream(x, y, n) {
    if (quiet()) return;
    const N = $('#count').getBoundingClientRect(),
      b = V.cv.getBoundingClientRect(),
      to = [N.left - b.left + 26, N.top - b.top + N.height * 0.5];
    if (V.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && M.flies.length < 60; i++) {
      const a = rnd(0, TAU),
        d = V.U * rnd(0.05, 0.13);
      M.flies.push({ t: -i * 0.03, x, y, mx: x + Math.cos(a) * d, my: y + Math.sin(a) * d, to, life: rnd(0.6, 0.72), i, z: V.U * rnd(0.022, 0.03) });
    }
  }
  function stepFlies(dt) {
    let home = -1;
    for (const f of M.flies) {
      f.t += dt;
      if (f.t >= f.life) {
        f.done = true;
        home = f.i;
      }
    }
    if (home < 0) return;
    M.flies = M.flies.filter(f => !f.done);
    TE.ui.bump();
    TE.audio.sfx('count', { n: home });
  }
  const flyAt = f => {
    const p = f.t / f.life,
      a = eOut(Math.min(1, p / 0.45)),
      b = p < 0.3 ? 0 : Math.pow((p - 0.3) / 0.7, 2.2),
      x = lerp(f.x, f.mx, a),
      y = lerp(f.y, f.my, a);
    return [lerp(x, f.to[0], b), lerp(y, f.to[1], b) - Math.sin(Math.min(1, b) * Math.PI) * V.U * 0.03];
  };

  /* ---------- somebody new ---------- */
  // There is no more room on the pads, so they land on somebody, apologise, and get into the water.
  const STAY = { surinam: 1, spadefoot: 1, goliath: 1, axolotl: 1, purple: 1, clawed: 1, flying: 1 }; // these do not arrive from above
  // onto: it has been thrown there, and has come down already
  function drop(id, n = 1, onto) {
    if (quiet() || (STAY[id] && !onto)) return false;
    const on = onto ? [onto] : V.toads.filter(q => q.id === id && !q.dropY && !q.up && !q.on && !q.home && !q.away);
    if (!on.length) return false;
    const many = Math.min(n, V.calm ? 1 : 5);
    for (let i = 0; i < many && M.drops.length < 9; i++) {
      const q = on[Math.floor(Math.random() * on.length)];
      M.drops.push({ id, q, t: onto ? FALL - 0.001 : -i * 0.075, d: Math.random() < 0.5 ? -1 : 1, spin: rnd(-0.5, 0.5), size: q.size * 0.86, fresh: true });
    }
    return true;
  }
  const FALL = 0.26,
    SIT = 0.1,
    LEAP = 0.34;
  function stepDrops(dt) {
    for (const p of M.drops) {
      const was = p.t;
      p.t += dt;
      if (was < FALL && p.t >= FALL) {
        p.q.sqv += 13;
        TE.audio.sfx('plop', { size: TE.toads.LOOKS[p.id].scale * 0.8, pan: p.q.u * 1.4 - 0.7 });
        V.smack(p.q.x, p.q.y - p.q.size * 0.86, p.q.size * 0.2);
      }
      const end = FALL + SIT + LEAP;
      if (was < end && p.t >= end) {
        p.done = true;
        V.splash(p.q.x + p.d * p.q.size * 1.05, p.q.y + p.q.size * 0.1, p.q.size * 0.5);
      }
    }
    M.drops = M.drops.filter(p => !p.done);
  }
  function drawDrops(c) {
    for (const p of M.drops) {
      if (p.t < 0) continue;
      const q = p.q,
        top = q.y - q.size * (0.8 - Math.max(0, q.sq) * 0.16);
      let x = q.x,
        y = top,
        sq = 0,
        s = 1;
      if (p.t < FALL) {
        const k = p.t / FALL;
        y = lerp(-q.size * 0.4, top, k * k);
        sq = -0.5;
      } else if (p.t < FALL + SIT) sq = 0.9 * Math.sin(((p.t - FALL) / SIT) * Math.PI);
      else {
        const k = (p.t - FALL - SIT) / LEAP;
        x = q.x + p.d * q.size * 1.05 * k;
        y = lerp(top, q.y + q.size * 0.12, k * k) - Math.sin(k * Math.PI) * q.size * 0.45;
        s = 1 - 0.25 * k;
        sq = -0.3;
      }
      TE.toads.drawToad(c, p.id, x, y, p.size * s, { squash: sq, open: p.t < FALL ? 0.7 : 0, look: { x: p.d * 0.6, y: 0.3 }, dangle: p.t < FALL ? 1 : 0, t: V.t }, V.dpr, TE.light.zone(q), V.sideOf(q));
    }
  }

  /* ---------- goodbye ---------- */
  // Everybody leaves, the ones at the back first. Then you lay it: two long strings, the way toads do. Then the light goes.
  // Nobody has to sit through it: a tap hurries it along, and later lives are quicker.
  function farewell(n, dark, lives) {
    if (M.bye || M.wipe) return;
    const V0 = [...V.toads].sort((a, b) => a.v - b.v);
    M.bye = { t: 0, n, dark, fast: lives > 3 ? 1.8 : 1, list: V0, out: V0.length ? 1.1 : 0.1, lay: 0, said: 0, gone: 0 };
    V.leaving = V.noFlies = true;
    V.hero.aimAt = null;
    $('#game').classList.add('between');
    if (V.calm) M.bye.fast = 3;
    for (const f of V.flies) f.held = false;
  }
  function stepBye(dt) {
    const B = M.bye;
    if (!B) return;
    B.t += dt * B.fast;
    const gap = B.list.length > 1 ? B.out / B.list.length : 0;
    B.list.forEach((q, i) => {
      const t = B.t - 0.25 - i * gap;
      if (t < 0 || q.gone) return;
      if (!q.left) {
        q.left = true;
        q.on = null;
        q.hopv = V.U * 0.72;
        q.sqv = -5;
      }
      if (t > 0.3) {
        q.hop = 0;
        q.hopv = 0;
        q.dive = Math.min(1, (t - 0.3) / 0.16);
        if (q.dive >= 1) {
          q.gone = true;
          V.ripple(q.x, q.y, q.size * 0.5);
          if (i % 3 === 0) TE.audio.sfx('plop', { size: TE.toads.LOOKS[q.id].scale, pan: q.u * 1.4 - 0.7 });
        }
      }
    });
    const start = B.out + 0.75;
    if (B.t > start) {
      if (!B.laying) {
        B.laying = true;
        V.hero.sqv = 8;
        V.hero.happy = 2;
        TE.audio.sfx('meta');
      }
      B.lay = clamp((B.t - start) / 1.15, 0, 1);
      const k = Math.ceil(eOut(B.lay) * 12);
      if (k > B.said) {
        B.said = k;
        V.hero.sqv += 2.4;
      }
    }
    if (B.t > start + 0.95 && !M.wipe)
      iris(
        () => {
          const f = B.dark;
          V.leaving = V.noFlies = false;
          M.bye = null;
          V.hero.happy = 0;
          f();
        },
        { shut: 0.95, open: 0.6, wait: 0.2 }
      );
  }
  addEventListener(
    'pointerdown',
    () => {
      if (M.bye && M.bye.t > 0.5) M.bye.fast = 5;
      if (M.wipe) M.wipe.fast = 3;
    },
    true
  );
  function water(c, W, H, U) {
    const B = M.bye;
    if (!B || !B.lay) return;
    const q = V.hero,
      y0 = q.y + q.size * 0.1,
      at = (d, s) => {
        const x = s * U * 0.03;
        return [q.x + d * (q.size * 0.3 + x), y0 + Math.sin(x / (U * 0.075) + d + V.t * 1.4) * U * 0.02 * Math.min(1, s / 5) + Math.min(1, s / 12) * (d < 0 ? -0.05 : 0.04) * U];
      };
    for (const d of [-1, 1]) {
      const n = Math.ceil((((d < 0 ? q.x : W - q.x) / (U * 0.03)) + 2) * eOut(B.lay));
      if (n < 2) continue;
      c.beginPath();
      for (let i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](...at(d, i));
      c.lineCap = c.lineJoin = 'round';
      c.lineWidth = U * 0.036;
      c.strokeStyle = 'rgba(222,244,232,.5)';
      c.stroke();
      c.lineWidth = U * 0.024;
      c.strokeStyle = 'rgba(240,252,246,.35)';
      c.stroke();
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const [x, y] = at(d, i);
        c.moveTo(x + U * 0.0085, y);
        c.arc(x, y, U * 0.0085, 0, TAU);
      }
      c.fillStyle = '#1b2417';
      c.fill();
    }
  }
  function drawBye(c, W, H, U) {
    const B = M.bye;
    if (!B || !B.said) return;
    const q = V.hero;
    let tall = 0;
    for (const h of q.hats) tall += TE.toads.HAT_TALL[h] || 24;
    V.text(c, q.x, q.y - q.size * (1.12 + tall / 100), `${TE.fmt(Math.ceil((B.n * B.said) / 12))} spawn`, U * 0.066, '#fff6d6');
  }

  /* ---------- the lights go down on one life and up on the next ---------- */
  // A circle closes on you, whatever happens in the dark happens, and it opens again.
  function iris(dark, o = {}) {
    if (M.wipe) return;
    M.wipe = { t: 0, dark, shut: o.shut || 0.5, open: o.open || 0.55, wait: o.wait || 0.16, done: false };
    $('#game').classList.add('between', 'dark');
  }
  function stepWipe(dt) {
    const w = M.wipe;
    if (!w) return;
    w.t += dt * (w.fast || 1);
    if (!w.done && w.t >= w.shut) {
      w.done = true;
      w.t = w.shut;
      w.dark();
    }
    if (w.done && w.t >= w.shut + w.wait) $('#game').classList.remove('dark');
    if (w.t >= w.shut + w.wait + w.open) {
      M.wipe = null;
      $('#game').classList.remove('between', 'dark');
    }
  }
  function drawWipe(c, W, H, U) {
    const w = M.wipe;
    if (!w) return;
    const q = V.hero,
      x = q.x,
      y = q.y - q.size * 0.5,
      far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)),
      // it pauses for a moment around your face, because that is the polite thing to do
      face = q.size * 0.62,
      p = w.t / w.shut,
      r = !w.done
        ? p < 0.62
          ? lerp(far, face, eOut(p / 0.62))
          : p < 0.84
            ? face
            : lerp(face, 0, eIn((p - 0.84) / 0.16))
        : w.t < w.shut + w.wait
          ? 0
          : lerp(0, far, eIn(clamp((w.t - w.shut - w.wait) / w.open, 0, 1)));
    c.beginPath();
    c.rect(-20, -20, W + 40, H + 40);
    if (r > 0.5) c.arc(x, y, r, 0, TAU, true);
    c.fillStyle = '#0b2b29';
    c.fill();
  }

  /* ---------- hooks ---------- */
  function step(dt) {
    stepMark(dt);
    stepFlies(dt);
    stepDrops(dt);
    stepBye(dt);
    stepWipe(dt);
  }
  // In front of the toads, behind the flies and the tongues.
  function middle(c, W, H, U) {
    drawDrops(c);
  }
  function front(c, W, H, U) {
    for (const f of M.flies)
      if (f.t > 0) {
        const [x, y] = flyAt(f);
        TE.flies.drawFly(c, 'fly', x, y, f.z * 1.6, V.t + f.i, 0);
      }
    drawBye(c, W, H, U);
    drawWipe(c, W, H, U);
  }
  V.join('step', step);
  V.join('water', water);
  V.join('middle', middle);
  V.join('top', front);
  Object.assign(M, { stretch, reach, stream, drop, iris, farewell, tip });
  TE.moments = M;
})(typeof window !== 'undefined' ? window : globalThis);
