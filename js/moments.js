/* Toadal Eclipse: the moments.
   What it looks like when your tongue gets longer, when it reaches something, when somebody new drops in, and when you become an egg.
   All of this is only for show. The rules have already happened by the time it starts, so any of it can be cut short. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    { oval, TAU } = TE.draw;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    eOut = t => 1 - Math.pow(1 - t, 3),
    eIn = t => t * t * t,
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
  const M = { now: null, next: [], flies: [], sums: [], drops: [], wipe: null };
  const quiet = () => V.only || V.egg || (TE.finale && TE.finale.on);

  /* ---------- a longer tongue ---------- */
  // The pink strip at the side of the pond is how far you reach. This is where its tip is, in the pond's own pixels.
  function tip() {
    const C = $('#climb'),
      strip = C && C.querySelector('.lickup');
    if (!strip || !C.clientHeight) return [V.W * 0.9, V.H * 0.3];
    const a = C.getBoundingClientRect(),
      b = V.cv.getBoundingClientRect(),
      h = parseFloat(strip.style.getPropertyValue('--h')) || 2;
    return [a.left - b.left + a.width / 2, a.top - b.top + a.height * (1 - h / 100)];
  }
  // You buy a longer tongue, so you use it: up to the end of the strip, and the strip follows.
  function stretch() {
    if (quiet() || M.reaching) return;
    TE.ui.climb();
    const [x, y] = tip();
    M.reaching = true;
    V.shoot(
      V.hero,
      { x, y, dead: true },
      {
        w: 1.9,
        hold: 0.1,
        onHit() {
          V.smack(x, y, V.U * 0.026);
          if (!M.now) V.pop(x - V.U * 0.1, y + V.U * 0.012, TE.dist(TE.game.derived.reach), { size: V.U * 0.04, life: 0.9 });
        }
      }
    );
    setTimeout(() => {
      M.reaching = false;
    }, 190);
  }

  /* ---------- something new to lick ---------- */
  // The thing arrives, large. You lick it, slowly, from the bottom to the top. It gets over it, and goes to live on the far bank.
  function reach(mark) {
    if (quiet() || !TE.props || !TE.props.MARKS[mark.id]) return;
    M.next.push(mark);
    if (M.next.length > 3) M.next.shift();
  }
  // Where it will stand afterwards. The far bank is drawn in scene.js and uses the same sum.
  function home(id) {
    const i = TE.data.MARKS.findIndex(m => m.id === id),
      z = V.U * 0.052;
    return [(0.035 + ((i * 7) % 18) * 0.0535) * V.W, V.hz * V.H + z * (0.1 + (i % 3) * 0.16), z];
  }
  const ENTER = 0.3,
    LICK = 0.5;
  function begin(mark) {
    if (mark.id === 'eyebrow') return ownFace();
    M.now = { mark, t: 0, hit: -1, off: -1, bend: 0, squash: 0 };
    lay(M.now);
    V.hideMark = mark.id;
    $('#pond').classList.add('reaching');
    TE.audio.sfx('arrive');
  }
  // Worked out afresh every frame, because the pond can change size at any moment.
  function lay(L) {
    L.z = Math.min(V.U * 0.34, V.H * 0.31);
    L.x = V.W * 0.5 + Math.min(V.W * 0.13, L.z * 0.62);
    L.y = Math.max(V.H * 0.31, 104 + L.z * 0.5);
    L.home = home(L.mark.id);
  }
  // The first thing you can reach is yourself.
  function ownFace() {
    const q = V.hero,
      L = TE.toads.LOOKS[q.id].eye || { x: 26, y: -84, r: 14 },
      k = q.size / 100;
    V.shoot(
      q,
      { x: q.x + L.x * k, y: q.y + (L.y - L.r * 1.05) * k, dead: true },
      {
        w: 1.7,
        hold: 0.7,
        onHit() {
          q.happy = 0.75;
          q.sqv = -5;
          TE.audio.sfx('slap');
          TE.audio.sfx('land');
        }
      }
    );
  }
  // Something that has just been hit: a wobble that dies away. An exact curve, so a slow frame cannot make it explode.
  const ring = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.cos(fast * t));
  function stepMark(dt) {
    const L = M.now;
    if (!L) {
      if (M.next.length && !quiet()) begin(M.next.shift());
      return;
    }
    if (quiet()) return end();
    const was = L.t;
    L.t += dt;
    lay(L);
    if (was < ENTER && L.t >= ENTER) {
      const low = L.y + L.z * 0.3;
      V.shoot(
        V.hero,
        { x: L.x - L.z * 0.16, y: low, dead: true },
        {
          w: 2.6,
          hold: LICK,
          onHit(g) {
            L.tongue = g;
            L.hit = L.t;
            V.stop = V.calm ? 0 : 0.07;
            V.smack(g.tx, g.ty, L.z * 0.16, true);
            TE.audio.sfx('slap');
            TE.audio.sfx('land');
          }
        }
      );
      if (!L.tongue) L.late = L.t + 0.5; // nothing can go wrong with a tongue, but if it does the scene still ends
    }
    if (L.hit >= 0 && L.off < 0) {
      const k = clamp((L.t - L.hit) / LICK, 0, 1),
        e = k * k * (3 - 2 * k);
      L.tongue.ty = L.y + L.z * (0.3 - 0.6 * e);
      L.tongue.tx = L.x + L.z * (-0.16 + 0.24 * e);
      if (k >= 1) {
        L.off = L.t;
        TE.audio.sfx('unstick');
        for (let i = 0; i < 7; i++)
          V.puffs.push({
            x: L.x + rnd(-0.3, 0.3) * L.z,
            y: L.y - L.z * 0.32,
            vx: rnd(-0.12, 0.12) * V.U,
            vy: -rnd(0.02, 0.1) * V.U,
            r: V.U * 0.008,
            t: -i * 0.02,
            life: 0.7,
            col: '255,250,226'
          });
      }
    }
    // pushed over a little by the tongue, and springing back when it lets go
    L.squash = L.hit < 0 ? 0 : ring(L.t - L.hit, 0.2, 24, 9) + (L.off < 0 ? 0 : ring(L.t - L.off, -0.17, 21, 6));
    L.bend = L.hit < 0 ? 0 : L.off < 0 ? -0.16 * Math.sin(clamp((L.t - L.hit) / LICK, 0, 1) * Math.PI * 0.62) : ring(L.t - L.off, -0.15, 17, 5);
    const wait = M.next.length ? 0.55 : 1.5;
    if (!L.go && ((L.off >= 0 && L.t > L.off + wait) || (L.late && L.hit < 0 && L.t > L.late))) L.go = L.t;
    if (L.go && L.t > L.go + 0.5) {
      const [x, y] = L.home;
      end();
      V.splash(x, y + V.U * 0.03, V.U * 0.05);
      TE.audio.sfx('plop', { size: 0.8, pan: (x / V.W) * 1.4 - 0.7 });
    }
  }
  function end() {
    M.now = null;
    V.hideMark = '';
    $('#pond').classList.remove('reaching');
  }
  function drawMark(c, W, H, U) {
    const L = M.now;
    if (!L) return;
    const inn = clamp(L.t / 0.24, 0, 1),
      out = L.go ? clamp((L.t - L.go) / 0.5, 0, 1) : 0,
      e = out * out * (3 - 2 * out),
      s = spring(inn) * lerp(1, L.home[2] / L.z, e),
      x = lerp(L.x, L.home[0], e),
      y = lerp(L.y, L.home[1], e) - Math.sin(out * Math.PI) * U * 0.09;
    // a little sun behind it
    const glow = Math.min(1, L.t * 5) * (1 - out);
    if (glow > 0) {
      c.save();
      c.translate(x, y);
      c.rotate(V.calm ? 0.2 : L.t * 0.35);
      c.beginPath();
      const n = 12,
        r = L.z * (0.9 + 0.2 * spring(inn));
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n;
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a + TAU / n / 2) * r, Math.sin(a + TAU / n / 2) * r);
      }
      c.fillStyle = `rgba(255,246,206,${0.2 * glow})`;
      c.fill();
      oval(c, 0, 0, L.z * 0.62, L.z * 0.62);
      c.fillStyle = `rgba(255,246,206,${0.3 * glow})`;
      c.fill();
      c.restore();
    }
    c.save();
    c.translate(x, y + L.z * 0.5 * s);
    c.transform(1, 0, L.bend, 1, 0, 0);
    c.scale(s * (1 + L.squash * 0.9), s * (1 - L.squash * 0.9));
    TE.props.drawMark(c, L.mark.id, 0, -L.z * 0.5, L.z * 0.92, 0.01 + L.t);
    c.restore();
    // what it is, and what it is good for
    const k = clamp((L.t - 0.12) / 0.2, 0, 1) * (1 - clamp(out * 3, 0, 1));
    if (k > 0) {
      const z = clamp(U * 0.062, 20, 44),
        ty = L.y - L.z * 0.5 - z * 0.92,
        room = W - 116, // the buttons and the climb are on the right
        fit = (text, size, weight) => {
          c.font = weight ? `${weight} ${size}px "Baloo 2",sans-serif` : `${size}px "Bagel Fat One","Baloo 2",sans-serif`;
          return size * Math.min(1, room / c.measureText(text).width);
        },
        small = fit(L.mark.does, Math.max(13, z * 0.42), 700);
      c.font = `700 ${small}px "Baloo 2",sans-serif`;
      const mid = Math.min(L.x, W - 58 - c.measureText(L.mark.does).width / 2);
      c.globalAlpha = k;
      V.text(c, mid, ty, L.mark.name, fit(L.mark.name, z, 0), '#fff6d6');
      if (L.hit >= 0) {
        const q = clamp((L.t - L.hit) / 0.18, 0, 1);
        c.globalAlpha = k * q;
        V.text(c, mid, ty + z * 0.68, L.mark.does, small * (0.8 + 0.2 * spring(q)), '#d6f7c0', 0.3, 700);
      }
      c.globalAlpha = 1;
    }
  }

  /* ---------- flies on their way to being counted ---------- */
  // Something rare turns out to have been a lot of small flies. They go and join the rest, and the number goes in front.
  // n: how many flies. o: what the number says (text, size, col, or bare for none), how long it hangs there first (wait), what it
  // is all worth (sum), who to tell as it lands (land), where that is if it is not the count (to), and plain if it is nothing rare.
  // To have something counted, use TE.ui.travel(), which calls this.
  function stream(x, y, n, o = {}) {
    if (quiet()) return false;
    const N = ($('#flies').offsetWidth ? $('#flies') : $('#count')).getBoundingClientRect(),
      b = V.cv.getBoundingClientRect(),
      to = o.to || [N.left - b.left, N.top - b.top + N.height * 0.5, Math.min(N.width * 0.5, V.U * 0.24)],
      land = o.land || (() => TE.ui.bump()),
      size = o.size || V.U * 0.074,
      half = o.text ? Math.min(V.W / 2 - 4, Math.max(26, String(o.text).length * size * 0.27 + 6)) : 0,
      wait = o.text && !o.bare ? o.wait || 0.42 : 0.12;
    x = clamp(x, half, V.W - half);
    y = Math.max(y, x - half < V.hudW ? V.hudH + size : size);
    if (V.calm) {
      if (wait > 0.2) V.pop(x, y, o.text, { size, col: o.col || '#ffe27a', life: 1.6 });
      return false;
    }
    const first = wait > 0.2 && M.sums.length < 6,
      one = ((o.sum || 0) * (first ? 0.6 : 1)) / n;
    if (first)
      M.sums.push({
        ...{ t: 0, x, y, to, wait, land, size, plain: o.plain },
        up: o.up === undefined ? 0.05 : o.up,
        text: o.text,
        col: o.col || '#ffe27a',
        sum: (o.sum || 0) * 0.4
      });
    for (let i = 0; i < n; i++) {
      if (M.flies.length >= 60) {
        land(one * (n - i)); // more than enough flies already: the rest are taken as read
        break;
      }
      const a = rnd(0, TAU),
        d = V.U * rnd(0.05, 0.13),
        go = wait * 0.55 + i * 0.012;
      M.flies.push({
        ...{ i, x, to, land, t: -go, sum: one },
        y: y - size * 0.3,
        mx: x + Math.cos(a) * d,
        my: y + Math.sin(a) * d,
        life: wait + HOP + 0.05 + i * 0.027 - go,
        z: V.U * rnd(0.022, 0.03),
        id: o.plain ? 'fly' : 'gold'
      });
    }
    return true;
  }
  const HOP = 0.27; // how long the number takes to get there
  function stepFlies(dt) {
    for (const s of M.sums)
      if ((s.t += dt) >= s.wait + HOP) {
        s.done = true;
        s.land(s.sum, true);
        if (!s.plain) TE.audio.sfx('sum');
      }
    M.sums = M.sums.filter(s => !s.done);
    let home = -1;
    for (const f of M.flies) {
      f.t += dt;
      if (f.t >= f.life) {
        f.done = true;
        home = f.i;
        f.land(f.sum);
      }
    }
    if (home < 0) return;
    M.flies = M.flies.filter(f => !f.done);
    TE.audio.sfx('count', { n: home });
  }
  const flyAt = f => {
    const p = f.t / f.life,
      a = eOut(Math.min(1, p / 0.45)),
      b = p < 0.3 ? 0 : Math.pow((p - 0.3) / 0.7, 2.2),
      x = lerp(f.x, f.mx, a),
      y = lerp(f.y, f.my, a);
    return [lerp(x, f.to[0] + Math.min(26, f.to[2]), b), lerp(y, f.to[1], b) - Math.sin(Math.min(1, b) * Math.PI) * V.U * 0.03];
  };
  // It hangs there for as long as it takes to read, leans back, and goes.
  function drawSum(c, U, s) {
    const x1 = s.to[0] + s.to[2],
      y1 = s.to[1] + s.size * 0.16,
      p = clamp((s.t - s.wait) / HOP, 0, 1),
      e = Math.pow(p, 2.1),
      up = U * s.up * eOut(Math.min(1, s.t / (s.wait + HOP))),
      back = Math.sin(clamp((s.t - s.wait + 0.1) / 0.16, 0, 1) * Math.PI) * U * 0.022,
      far = Math.hypot(x1 - s.x, y1 - s.y) || 1,
      x = lerp(s.x, x1, e) - ((x1 - s.x) / far) * back,
      y = lerp(s.y - up, y1, e) - ((y1 - s.y) / far) * back - Math.sin(p * Math.PI) * U * 0.035,
      z = s.t < 0.1 ? 0.6 + (s.t / 0.1) * 0.55 : s.t < 0.2 ? 1.15 - (s.t - 0.1) * 1.5 : 1;
    V.text(c, x, y, s.text, s.size * z * lerp(1, 0.42, e), s.col);
  }

  /* ---------- somebody new ---------- */
  // There is no more room on the pads, so they land on somebody, apologise, and get into the water.
  const STAY = { surinam: 1, spadefoot: 1, goliath: 1, axolotl: 1, purple: 1, clawed: 1, flying: 1 }; // these do not arrive from above
  function drop(id, n = 1) {
    if (quiet() || STAY[id]) return false;
    const on = V.toads.filter(q => q.id === id && !q.dropY && !q.up && !q.on && !q.home);
    if (!on.length) return false;
    const many = Math.min(n, V.calm ? 1 : 5);
    for (let i = 0; i < many && M.drops.length < 9; i++) {
      const q = on[Math.floor(Math.random() * on.length)];
      M.drops.push({ id, q, t: -i * 0.075, d: Math.random() < 0.5 ? -1 : 1, spin: rnd(-0.5, 0.5), size: q.size * 0.86, fresh: true });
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
    drawMark(c, W, H, U);
  }
  function front(c, W, H, U) {
    for (const f of M.flies)
      if (f.t > 0) {
        const [x, y] = flyAt(f);
        TE.flies.drawFly(c, f.id, x, y, f.z * 1.6, V.t + f.i, 0);
      }
    for (const q of M.sums) drawSum(c, U, q);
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
