/* Toadal Eclipse: the weather.
   When it rains the light goes first, then there is rain behind everybody and rain in front of them, and it lands on things: the water,
   the lily pads, people's hats. Everybody looks up. When it stops, the light comes back in underneath the cloud, and is very pleased with
   itself for about twelve seconds. Nothing here is worth anything. The rules of rain are in core.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    { mix, alpha, seeded, TAU } = TE.draw;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    soft = t => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t));
  const make = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  const SLANT = Math.tan((9 * Math.PI) / 180),
    LOOK = 0.9, // how long everybody looks up for
    AFTER = 12,
    MOST = 24; // drops landing at any one time
  const S = {
    r: 0, // how hard it is raining, 0 to 1
    hard: 0.5, // half as hard where it never stops
    mild: false,
    age: 99, // how long for
    after: 0, // how much is left of the light that comes afterwards
    wet: false,
    drops: [],
    bolt: null,
    was: 0
  };

  /* ---------- what is going on up there ---------- */
  function step(dt) {
    const g = TE.game;
    if (!g) return;
    const D = g.derived,
      always = D.x('always.rain') > 1 && !(g.state.rain.left > 0), // in the rainforest nobody looks up. A real storm is something else, also there
      on = D.raining && !V.only;
    S.snow = g.state.pond === 'frozen';
    S.pipe = g.state.pond === 'drain';
    S.hard += ((always ? 0.5 : 1) - S.hard) * Math.min(1, dt * 1.6);
    S.r = V.only ? 0 : V.rainK * S.hard;
    if (on && (!S.wet || (S.mild && !always))) S.age = always ? 99 : 0;
    S.mild = always;
    if (!on && S.wet && S.age > 5 && S.age < 98 && !V.only) S.after = AFTER;
    S.wet = on;
    if (on && !always) S.after = 0;
    S.age += dt;
    S.after = Math.max(0, S.after - dt);
    S.glow = soft((AFTER - S.after) / 1.5) * soft(S.after / 4);
    V.air.rain = S.r;
    V.air.after = S.after > 0 ? S.glow : 0;
    if (S.after > 0 && AFTER - S.after > 1.6 && !S.snow && TE.main.once('rainbow'))
      TE.main.voice('A rainbow. Everybody has decided that it is not food.', { p: 3 });
    // lightning: V.flash is how bright, and whoever wants some sets it
    if (V.flash > S.was && V.flash > 0.3 && !V.calm) strike(V.flash);
    S.was = Math.max(0, V.flash);
    if (S.bolt && (S.bolt.t += dt) > 0.4) S.bolt = null;
    for (const d of S.drops) d.t += dt;
    S.drops = S.drops.filter(d => d.t < d.life);
    if (S.r > 0.12 && !S.snow) {
      let n = 80 * S.r * dt * (V.calm ? 0.4 : S.pipe ? 0.3 : 1);
      while (Math.random() < n-- && S.drops.length < MOST) land();
    } else if (S.after > AFTER - 6 && !S.snow && Math.random() < dt * 8) land(); // the trees have not finished
  }
  // Seven in ten land on the water. The others land on somebody.
  function land() {
    const list = V.toads.filter(q => !q.dropY && !q.gone && q.id !== 'spadefoot'),
      me = V.noHero ? null : V.hero,
      q = Math.random() < 0.3 ? (Math.random() < 0.2 || !list.length ? me : list[Math.floor(Math.random() * list.length)]) : null;
    if (!q) {
      const v = Math.random();
      return S.drops.push({ x: rnd(0, V.W), y: V.waterY(v), t: 0, life: 0.27, s: 0.5 + 0.7 * v });
    }
    const { at, tall } = TE.toads,
      p = V.where(q),
      hats = tall(q.hats),
      d = rnd(-1, 1),
      pad = Math.random() < 0.35 && !V.NO_PAD[q.id],
      wide = pad ? at(q, 'pad').rx - q.size * 0.12 : hats ? q.size * 0.16 : at(q, 'neck') - q.size * 0.08;
    S.drops.push({
      x: p.x + d * wide,
      y: pad ? q.y + rnd(-0.1, 0.12) * q.size : at(q, 'head', p, hats ? 2 + hats : 2 - Math.abs(d) * 8).y,
      t: 0,
      life: 0.12,
      s: 0.7 + 0.5 * q.v,
      on: true
    });
  }

  /* ---------- putting the Moon back ---------- */
  // It comes out the way it went in, and goes up by itself. V.moon.up is there for as long as it is on its way.
  const RISE = 1.3;
  V.giveBack = () => {
    const q = V.hero,
      m = V.mouthOf(q);
    V.moon.gone = false;
    if (V.calm) return;
    V.moon.up = { t: 0, x: m.x, y: m.y };
    q.busy = 0.45;
    q.sqv = 9;
    rising = V.lookAt = {
      get x() {
        return moonAt()[0];
      },
      get y() {
        return moonAt()[1];
      }
    };
    V.stir(0.8);
  };
  let rising = null;
  function moonAt() {
    const M = V.moon,
      x = M.x * V.W,
      y = M.y * V.H,
      up = M.up;
    if (!up) return [x, y, 1];
    const k = clamp(up.t / RISE, 0, 1),
      e = 1 - Math.pow(1 - k, 3),
      wobble = 1 + 0.06 * Math.sin(k * Math.PI * 3) * (1 - k);
    return [lerp(up.x, x, e), lerp(up.y, y, e) - Math.sin(k * Math.PI) * V.H * 0.05, lerp(0.3, 1, Math.min(1, e * 1.1)) * wobble];
  }
  V.join('step', dt => {
    const up = V.moon.up;
    if (up) up.far = up.t > RISE * 0.55; // by then it is as far away as the Moon, and goes up behind the trees
    if (!up || (up.t += dt) < RISE) return;
    V.moon.up = null;
    if (V.lookAt === rising) V.lookAt = null;
    for (const q of V.toads) if (Math.random() < 0.4) V.hop(q, 0.4);
  });
  V.join('front', (c, W, H) => V.moon.up && !V.moon.up.far && goingUp(c, W, H));
  V.join('moon', (c, W, H) => V.moon.up && V.moon.up.far && goingUp(c, W, H));
  function goingUp(c, W, H) {
    const [x, y, s] = moonAt(),
      r = V.moon.r * Math.min(W, H * 1.15) * s,
      glow = 1 - clamp(V.moon.up.t / RISE, 0, 1);
    if (TE.paperPond.rising(c, x, y, r, glow, V)) return;
    c.globalAlpha = glow;
    c.drawImage(TE.light.glow(), x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
    c.globalAlpha = 1;
    c.drawImage(V.moon.art && !(V.moon.full > 0.5) ? V.moon.art : TE.backdrop.moonSprite(), x - r * 1.064, y - r * 1.064, r * 2.128, r * 2.128);
    V.herEyes(c, TE.game.state.moonType, x, y, r);
  }

  /* ---------- everybody looks up ---------- */
  V.join('pose', (q, pose) => {
    if (!(S.r > 0.02) || S.age > 98) return;
    const up = soft(S.age / 0.14) * (1 - soft((S.age - LOOK) / 0.35)),
      calm = soft((S.age - LOOK - 0.3) / 1.4) * S.r;
    if (up > 0) {
      pose.look = { x: lerp(pose.look.x, 0.12, up), y: lerp(pose.look.y, -1, up) };
      pose.wide = up;
      pose.blink = pose.blink * (1 - up);
      if (!(pose.open > 0.25)) pose.open = Math.max(pose.open, 0.25 * up);
    }
    // and then they shut their eyes a little, because it is nice. The spadefoots have waited all year and are not going to miss any
    if (calm > 0 && q.id !== 'spadefoot' && !(q.busy > 0) && !pose.gulp) pose.blink = Math.max(pose.blink, (0.5 + 0.1 * Math.sin(q.seed * 5)) * calm);
  });

  /* ---------- things that are painted once ---------- */
  const kept = {};
  const keep = (id, key, fn) => (kept[id] && kept[id].key === key ? kept[id].cv : (kept[id] = { key, cv: fn() }).cv);
  // One sheet of rain is one long path, a square of it repeated until it is larger than the pond, so it only has to be moved.
  function sheet(id, n, len, wide, col) {
    const k = clamp(V.U / 520, 0.8, 1.5),
      T = 256 * k;
    return keep(id, [V.W, V.H, len].join(), () => {
      const path = new Path2D(),
        r = seeded(n * 7 + 3);
      for (let i = 0; i < n; i++) {
        // spread out, and not only at random, so that there are no gaps
        const x = ((i + r() * 0.8) / n) * T,
          y = ((i * 0.618 + r() * 0.12) % 1) * T,
          l = len * (0.7 + r() * 0.6) * k,
          z = wide * (0.7 + r() * 0.7) * k * 0.9;
        for (let a = x; a < V.W + T * 1.2; a += T)
          for (let b = y; b < V.H + T; b += T) {
            path.moveTo(a + (len ? 0 : z), b);
            if (len) path.lineTo(a - l * SLANT, b + l);
            else path.arc(a, b, z, 0, TAU);
          }
      }
      return { path, T, col, w: wide * k, flakes: !len };
    });
  }
  // speed: screens a second. low: where it stops, if that is not the bottom.
  function fall(c, W, H, Q, speed, a, low) {
    const d = V.t * speed * H,
      x = Q.flakes ? Math.sin(V.t * 0.7) * 14 - V.t * 9 : -d * SLANT;
    c.save();
    if (low) {
      c.beginPath();
      c.rect(0, 0, W, low);
      c.clip();
    }
    c.translate((((x % Q.T) + Q.T) % Q.T) - Q.T, (d % Q.T) - Q.T);
    c.globalAlpha = a;
    if (Q.flakes) {
      c.fillStyle = Q.col;
      c.fill(Q.path);
    } else {
      c.lineCap = 'round';
      c.lineWidth = Q.w;
      c.strokeStyle = Q.col;
      c.stroke(Q.path);
    }
    c.restore();
  }
  // Landing: a ring on the water in three goes, or on something solid five drops in two.
  function stamps() {
    const z = V.U * 0.035 * V.dpr;
    return keep('land', z, () => {
      const cv = make(z * 6, z * 2.4),
        c = cv.getContext('2d');
      c.lineWidth = Math.max(1.2, z * 0.045);
      if (TE.paperPond.splash(c, z)) return cv;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(z * (0.6 + i * 1.2), z * 0.5, z * [0.2, 0.38, 0.52][i], z * [0.07, 0.13, 0.18][i], 0, 0, TAU);
        c.strokeStyle = `rgba(236,252,250,${[0.95, 0.7, 0.4][i]})`;
        c.stroke();
      }
      c.fillStyle = '#e8fbf2';
      for (let i = 0; i < 2; i++)
        for (let j = -2; j <= 2; j++) {
          const a = j * 0.52,
            d = z * (i ? 0.42 : 0.24),
            s = z * (i ? 0.045 : 0.06);
          c.beginPath();
          c.ellipse(z * (0.6 + i * 1.2) + Math.sin(a) * d * 1.15, z * 1.75 - Math.cos(a) * d, s, s * 1.7, a, 0, TAU);
          c.fill();
        }
      return cv;
    });
  }
  function landed(c, on) {
    const cv = stamps(),
      z = V.U * 0.035,
      q = z * V.dpr;
    for (const d of S.drops) {
      if (!!d.on !== on) continue;
      const i = Math.min(on ? 1 : 2, Math.floor(d.t / (on ? 0.06 : 0.09)));
      c.drawImage(cv, i * q * 1.2, on ? q : 0, q * 1.2, q, d.x - z * 0.6 * d.s, d.y - z * (on ? 0.75 : 0.5) * d.s, z * 1.2 * d.s, z * d.s);
    }
  }

  /* ---------- behind everything ---------- */
  function strike(k) {
    const x = rnd(0.2, 0.62) * V.W,
      hz = V.hz * V.H,
      pts = [],
      twig = [];
    let a = x + rnd(-0.1, 0.1) * V.U;
    for (let i = 0; i <= 8; i++) {
      pts.push([a, hz * (0.08 + (i / 8) * 0.88)]);
      a += rnd(-0.055, 0.055) * V.U + (x - a) * 0.3;
      if (i === 3) {
        let b = a;
        for (let j = 0; j < 4; j++) {
          twig.push([b, hz * (0.41 + j * 0.09)]);
          b += rnd(0.02, 0.07) * V.U;
        }
      }
    }
    S.bolt = { t: 0, k: Math.min(1, k), pts, twig, art: null };
  }
  const zig = (c, pts, w, col) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.lineWidth = w;
    c.lineJoin = 'miter';
    c.lineCap = 'round';
    c.strokeStyle = col;
    c.stroke();
  };
  function behind(c, W, H, U) {
    const hz = V.hz * H,
      B = S.bolt;
    if (S.after > 0) {
      // the Sun, or whatever there is of it, coming in underneath
      const L = V.bg.light(),
        g = c.createLinearGradient(0, hz - U * 0.42, 0, hz);
      g.addColorStop(0, 'rgba(255,226,158,0)');
      g.addColorStop(1, `rgba(255,226,158,${0.34 * S.glow * (1 - 0.65 * L.night)})`);
      c.fillStyle = g;
      c.fillRect(0, hz - U * 0.42, W, U * 0.42 + 3);
    }
    const k = B ? flare(B) : 0;
    if (k <= 0) return;
    c.fillStyle = `rgba(233,246,248,${0.8 * k})`;
    c.fillRect(0, 0, W, hz + 3);
    c.fillStyle = `rgba(233,246,248,${0.4 * k})`;
    c.fillRect(0, hz + 3, W, H - hz);
  }
  // Two frames up and a fifth of a second down, and only behind things, so for a moment the trees are cut out of paper.
  const flare = B => (B.t < 0.033 ? 0.6 + (B.t / 0.033) * 0.4 : B.t < 0.22 ? 1 - (B.t - 0.033) / 0.187 : 0) * B.k;
  // The Moon is further away than any weather: this comes after her. The far bank stays in front of it.
  function before(c, W, H, U) {
    const hz = V.hz * H,
      B = S.bolt;
    if (S.after > 0 && !S.snow) bow(c, W, H, U, hz);
    const k = B ? flare(B) : 0;
    if (k <= 0) return;
    if (!B.art) {
      B.art = V.bg.shapes(W, H, V.env);
      const s = B.art.getContext('2d');
      s.setTransform(1, 0, 0, 1, 0, 0);
      s.globalCompositeOperation = 'source-atop';
      s.fillStyle = alpha(mix(V.bg.light().near, '#0d2a33', 0.7), 0.8);
      s.fillRect(0, 0, B.art.width, B.art.height);
    }
    if (B.k > 0.8) {
      c.globalAlpha = Math.min(1, k * 1.6);
      zig(c, B.pts, U * 0.016, 'rgba(176,226,240,.7)');
      zig(c, B.twig, U * 0.009, 'rgba(176,226,240,.7)');
      zig(c, B.pts, U * 0.006, '#ffffff');
      zig(c, B.twig, U * 0.0032, '#ffffff');
    }
    c.globalAlpha = Math.min(1, k * 1.4);
    c.drawImage(B.art, 0, 0, W, hz + 3);
    c.globalAlpha = 1;
  }
  // Five flat bands, and no feet. They stop before they get to the trees.
  function bow(c, W, H, U, hz) {
    const k = soft((AFTER - S.after) / 1.5) * soft(S.after / 2),
      R = Math.min(U * 0.62, hz * 0.94 + U * 0.1),
      w = U * 0.016,
      cv = keep('bow', [U, R].join(), () => {
        const s = Math.min(1.5, V.dpr),
          cv = make(R * 2 * s, R * s),
          q = cv.getContext('2d');
        q.scale(s, s);
        ['#e98a6a', '#f2c46a', '#a9cf7a', '#6fb7b0', '#7f8fc4'].forEach((col, i) => {
          q.beginPath();
          q.arc(R, R, R - w * (i + 0.5), Math.PI, TAU);
          q.lineWidth = w + 0.6;
          q.strokeStyle = col;
          q.stroke();
        });
        const g = q.createLinearGradient(0, R - U * 0.42, 0, R - U * 0.2);
        g.addColorStop(0, '#000');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        q.globalCompositeOperation = 'destination-in';
        q.fillStyle = g;
        q.fillRect(0, 0, R * 2, R);
        return cv;
      }),
      x = W * 0.3 - R,
      y = hz + U * 0.1 - R;
    if (k <= 0) return;
    c.globalAlpha = 0.42 * k * (1 - 0.55 * V.bg.light().night);
    c.drawImage(cv, x, y, R * 2, R);
    c.globalAlpha = 1;
  }

  /* ---------- the cloud ---------- */
  // It comes down from the top of the picture, in two layers, and goes back up when it has finished.
  function over(c, W, H, U) {
    if (S.r < 0.02 || S.age > 98) return;
    const L = V.bg.light(),
      whole = v => Math.round(v * V.dpr) / V.dpr, // exact pixels cost a tenth as much, and it is a cloud
      P = whole(W * 1.3),
      h = whole(Math.min(H * 0.2, U * 0.24)),
      cv = keep('roof', [W, H, V.dpr, L.sky[0]].join(), () => {
        const cv = make(P * V.dpr, h * V.dpr * 2),
          q = cv.getContext('2d'),
          r = seeded(23),
          tone = mix(mix(L.sky[0], '#5c737c', 0.72), '#0d2430', 0.5 * L.night);
        q.scale(V.dpr, V.dpr);
        for (const [y, n, z, col] of [
          [0, 9, 0.4, mix(tone, L.sky[1], 0.3)],
          [h, 8, 0.44, mix(tone, '#14303a', 0.22)]
        ]) {
          q.save();
          q.beginPath();
          q.rect(0, y, P, h);
          q.clip();
          q.beginPath();
          q.rect(0, y - 9, P, 9 + h * 0.34);
          for (let i = 0; i < n * 2; i++) {
            const x = ((i + r() * 0.7) / (n * 2)) * P,
              a = h * z * (0.6 + r() * 0.75),
              b = y + h * (0.24 + r() * 0.12);
            for (const d of [-P, 0, P]) {
              q.moveTo(x + d + a * 1.35, b);
              q.ellipse(x + d, b, a * 1.35, a, 0, 0, TAU);
            }
          }
          q.fillStyle = col;
          q.fill();
          q.restore();
        }
        return cv;
      });
    for (const i of [0, 1]) {
      const x = whole(((V.t * (i ? 9 : 5)) % P) - P),
        y = whole(-h * (1 - soft(S.r)) * (1.05 + i * 0.4) - (i ? h * 0.16 : 0));
      // two pixels short, or the bottom of one cloud has the top of the other in it
      for (const d of [0, P])
        if (x + d < W && x + d + P > 0) c.drawImage(cv, 0, (i * cv.height) / 2, cv.width, cv.height / 2 - 2, x + d, y, P, h - 2 / V.dpr);
    }
    if (S.pipe) fall(c, W, H, sheet('far', 26, 14, 1.1, 'rgba(222,244,248,.4)'), V.calm ? 0.7 : 1, S.r, V.hz * H);
  }
  // Less light, and a different colour of it on the water. Two plain sheets, because it covers everything.
  function veil(c, W, H) {
    if (S.r < 0.02) return;
    const a = S.r * (1 - 0.55 * V.bg.light().night),
      hz = V.hz * H + 3;
    c.fillStyle = S.snow ? `rgba(214,230,240,${0.2 * a})` : `rgba(62,92,100,${0.42 * a})`;
    c.fillRect(0, 0, W, hz);
    if (!S.snow) c.fillStyle = `rgba(28,66,74,${0.32 * a})`;
    c.fillRect(0, hz, W, H - hz);
  }
  // In the storm drain you can see it raining, and it is not raining on you. It drips.
  function far(c, W, H) {
    if (S.r < 0.02 || S.pipe) return;
    if (S.snow) fall(c, W, H, sheet('snow', 34, 0, 1.5, 'rgba(244,250,255,.75)'), 0.12, S.r);
    else fall(c, W, H, sheet('far', 26, 14, 1.1, 'rgba(222,244,248,.4)'), V.calm ? 0.7 : 1, S.r);
  }
  function near(c, W, H) {
    if (S.r < 0.02 || V.calm || V.slow || S.pipe) return;
    if (S.snow) fall(c, W, H, sheet('flakes', 9, 0, 3.2, 'rgba(250,253,255,.85)'), 0.2, S.r);
    else fall(c, W, H, sheet('near', 12, 52, 2.2, 'rgba(232,250,252,.42)'), 1.9, S.r);
  }

  V.join('step', step);
  V.join('water', c => landed(c, false));
  V.join('middle', c => landed(c, true));
  TE.weather = Object.assign(S, TE.paperPond.weather(S, V, { behind, before, over, veil, far, near }));
})(typeof window !== 'undefined' ? window : globalThis);
