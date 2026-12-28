/* Toadal Eclipse: what was in it.
   Some things are worth more than a fly, and this is where they look it. A catch worth five bumps your heart on the way down.
   Susan's parcels are pulled out of the web and eaten. A house fly had somebody living in it. An effect goes from your mouth to
   its place under the counter. And the ice breaks when it thaws.
   The rules have all happened at the moment of contact (core.js). This is only the telling of it, so any of it can be late. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    { oval } = TE.draw,
    { tall, at: whereOn } = TE.toads;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    eOut = t => 1 - Math.pow(1 - t, 3),
    say = (n, o) => TE.audio.sfx(n, o);
  const quiet = () => V.only || V.egg || V.leaving || (TE.finale && TE.finale.on);

  /* ---------- once it has gone down ---------- */
  // A present comes out when the mouth has shut and the eyes have come up again, or after a second and a half at the latest.
  let due = [];
  const later = fn => due.push({ fn, t: 0, down: false });
  V.join('swallow', (load, lucky) => {
    for (const d of due) d.down = true;
    if (lucky) beat();
  });
  function stepDue(dt) {
    if (!due.length) return;
    const q = V.hero,
      busy = q.gulp > 0 || (q.gulps && q.gulps.length);
    const now = [];
    for (const d of due) {
      d.t += dt;
      if (quiet() || (d.down && !busy && (d.since = (d.since || 0) + dt) > 0.05) || d.t > 1.5) now.push(d);
    }
    if (!now.length) return;
    due = due.filter(d => !now.includes(d));
    for (const d of now) d.fn();
  }

  /* ---------- five times ---------- */
  // A toad's heart is just under its throat, and a large mouthful goes past it. That is true.
  const heart = { t: 9 };
  function beat() {
    if (heart.t < 1.2 || quiet()) return;
    heart.t = 0;
    const q = V.hero,
      thump = k => {
        q.sqv += (V.calm ? 5 : 12) * k;
        V.ripple(q.x, q.y + q.size * 0.06, q.size * 0.8);
        if (!V.calm) for (const o of V.toads) if (Math.hypot(o.x - q.x, o.y - q.y) < V.U * 0.5) o.sqv += 3 * k;
      };
    say('heartbeat');
    thump(1);
    if (!V.calm) V.after(0.17, () => thump(0.7));
  }
  function drawHeart(c, U) {
    if (heart.t > 0.52 || V.only) return;
    const q = V.hero,
      t = heart.t,
      up = u => (u < 0 || u > 0.17 ? 0 : Math.sin((u / 0.17) * Math.PI)),
      k = V.calm ? 0.4 : Math.max(up(t), up(t - 0.18) * 0.75),
      z = q.size * (0.12 + 0.075 * k),
      p = V.where(q),
      o = whereOn(q, 'heart', p);
    c.save();
    c.globalAlpha = clamp(t / 0.03, 0, 1) * clamp((0.52 - t) / 0.12, 0, 1);
    c.translate(o.x, p.y + (o.y - p.y) * (1 - 0.25 * q.sq));
    if (TE.paperIcons.heart(c, z)) return void c.restore();
    // seen through the skin
    oval(c, 0, 0, z * 1.75, z * 1.6);
    c.fillStyle = `rgba(255,214,150,${0.3 + 0.35 * k})`;
    c.fill();
    const shape = () => {
      c.beginPath();
      c.moveTo(0, z * 0.95);
      c.bezierCurveTo(-z * 1.5, -z * 0.05, -z * 0.95, -z * 1.12, 0, -z * 0.36);
      c.bezierCurveTo(z * 0.95, -z * 1.12, z * 1.5, -z * 0.05, 0, z * 0.95);
      c.closePath();
    };
    shape();
    c.lineJoin = 'round';
    c.lineWidth = z * 0.34;
    c.strokeStyle = '#33401a';
    c.stroke();
    c.fillStyle = '#d8403c';
    c.fill();
    oval(c, -z * 0.42, -z * 0.36, z * 0.2, z * 0.15, -0.6);
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fill();
    c.restore();
  }

  /* ---------- Susan's parcels ---------- */
  // Your tongue sticks to it and pulls. It comes, and then it stops coming, and then the threads go.
  let tug = null;
  const PULL = 0.16;
  function fetch(w) {
    const g = TE.game,
      it = g.state.web[w.i];
    if (!it || !g.canLick() || V.whip || quiet()) return false;
    V.shoot(
      V.hero,
      { x: w.x, y: w.y, dead: true },
      {
        w: 1.3,
        hold: PULL + 0.02,
        onHit(tongue) {
          const i = g.state.web.indexOf(it),
            r = i < 0 ? null : g.unwrap(i);
          if (!r) return; // somebody was quicker, and it was you
          if (TE.main.once('wrapping')) TE.main.voice(TE.text.SAY.silk, { p: 4, cue: 1 }); // and what was in it is told afterwards
          const f = { id: r.type, x: w.x, y: w.y, size: w.r * 1.9, rot: 0, t: 0, silk: true },
            d = Math.hypot(tongue.m.x - w.x, tongue.m.y - w.y) || 1;
          tongue.load.push(f);
          tongue.feast = true;
          tug = { g: tongue, f, x: w.x, y: w.y, r: w.r, dx: (tongue.m.x - w.x) / d, dy: (tongue.m.y - w.y) / d, t: 0, snap: -1 };
          V.hit(w.x, w.y, V.bang(f));
          V.tugged = V.t;
          say('silktug', { pan: -0.7 });
          const tell = TE.ui.owe(r.n);
          later(() => opened(r, tell));
        }
      }
    );
    return true;
  }
  // What it was. The same as if you had caught it yourself, only later, and with silk in your teeth.
  function opened(r, tell) {
    if (quiet()) return tell();
    const q = V.hero,
      m = V.mouthOf(q),
      y = Math.max(crown(q) - V.U * 0.02, V.hudH + V.U * 0.09);
    if (gives(r.type)) tell(); // that is seen to further down
    else if (r.n > 0) {
      const tag = V.tagOf(r.type, r.n);
      if (!tag) tell(q.x, y, { size: V.U * 0.066 });
      else {
        V.pop(q.x, y, tag, { size: V.U * 0.066, col: '#ffe27a', life: 1.6 });
        tell();
      }
      say('gold');
    } else V.pop(q.x, y, 'it did not', { size: V.U * 0.042, life: 1.4 });
  }
  // The top of whatever you are wearing.
  const crown = q => whereOn(q, 'top', q, 2 + tall(q.hats)).y;
  function stepTug(dt) {
    const L = tug;
    if (!L) return;
    L.t += dt;
    if (L.snap < 0) {
      const k = eOut(clamp(L.t / PULL, 0, 1)) * V.U * 0.075;
      L.f.x = L.g.tx = L.x + L.dx * k;
      L.f.y = L.g.ty = L.y + L.dy * k;
      L.g.target.x = L.g.tx;
      L.g.target.y = L.g.ty;
      if (L.t >= PULL || L.g.over) {
        L.snap = L.t;
        V.tugged = V.t;
        say('silksnap', { pan: -0.7 });
        V.burst(L.x, L.y, 7, ['#ffffff', '#e8fbf2'], 0.8, 0.8);
      }
    } else if (L.t > L.snap + 0.16) tug = null;
  }
  function drawTug(c, U) {
    const L = tug;
    if (!L) return;
    const k = L.snap < 0 ? 1 : 1 - clamp((L.t - L.snap) / 0.14, 0, 1);
    if (TE.paperSusan.tug(c, U, L, k)) return;
    c.lineCap = 'round';
    c.lineWidth = Math.max(1.2, U * 0.0032);
    c.strokeStyle = 'rgba(248,253,252,.95)';
    c.beginPath();
    for (const [a, far] of [
      [2.5, 2.6],
      [3.5, 2.3],
      [-1.7, 2.5]
    ]) {
      const x = L.x + Math.cos(a) * L.r * far,
        y = L.y + Math.sin(a) * L.r * far,
        ex = lerp(x, L.f.x, k),
        ey = lerp(y, L.f.y, k),
        curl = (1 - k) * L.r * 0.9;
      c.moveTo(x, y);
      c.quadraticCurveTo((x + ex) / 2 + curl, (y + ey) / 2 + curl, ex, ey);
    }
    c.stroke();
  }

  /* ---------- a fly that gives ---------- */
  // Some of them are not worth anything by themselves. What they are good for is said when it comes out, and not before.
  const gives = type => {
    const q = TE.data.SPECIAL[type];
    return !!q && !!(q.buff || q.does === 'toad' || q.does === 'lift');
  };
  const told = (type, y) =>
    V.pop(V.hero.x, Math.max(y, V.hudH + V.U * 0.09), TE.data.SPECIAL[type].tag, { size: V.U * 0.062, col: '#ffe27a', life: 1.5 });
  // Somebody was living in it. They have been swallowed along with the house, and would like to be put down on their own pad.
  let thrown = [];
  const THROW = 0.46;
  function gift({ id }) {
    if (!TE.game.canLick() || quiet() || !TE.toads.LOOKS[id]) return false;
    const had = new Set(V.toads);
    TE.game.recalc(); // it has only just moved in, and has not been counted yet
    V.syncToads();
    // a new seat, if there was one. Otherwise there is somebody in it already
    const q = V.toads.find(o => !had.has(o) && o.id === id),
      p = { id, q, fresh: !!q, t: -1 };
    if (q) {
      q.dropY = q.vy = 0;
      q.gone = true; // for the moment. Its pad is waiting
    } else {
      const on = V.toads.filter(o => o.id === id && !o.away && !o.up && !o.on && !o.home);
      p.q = on[Math.floor(Math.random() * on.length)];
    }
    thrown.push(p);
    later(() => {
      p.t = 0;
      V.hero.sqv = 15; // a deep breath
    });
    return true;
  }
  const HOLD = 0.16; // it is on its way up
  function stepThrown(dt) {
    if (!thrown.length) return;
    for (const p of thrown) {
      if (p.fresh) p.q.busy = 0.1; // nobody can ask it to catch anything just now
      if (p.t < 0) continue;
      const was = p.t;
      p.t += dt;
      const h = V.hero;
      if (was < HOLD && p.t >= HOLD) {
        const m = V.mouthOf(h),
          size = p.q ? p.q.size : V.U * 0.11;
        p.from = [m.x, m.y];
        p.size = size;
        h.busy = 0.24;
        h.sqv = -13;
        say('ptoo', { size: TE.toads.LOOKS[p.id].scale });
        told('house', crown(h) - V.U * 0.02);
        V.puffs.push({ x: m.x, y: m.y, vx: 0, vy: -V.U * 0.08, r: V.U * 0.016, t: 0, life: 0.4 });
      }
      if (p.t < HOLD) {
        h.busy = 0;
        continue;
      }
      const k = (p.t - HOLD) / (p.q ? THROW : 1.3),
        to = p.q || { x: V.W * 1.15, y: V.H * 0.2 }, // the ones that fly do not need putting down
        e = clamp(k, 0, 1),
        x = lerp(p.from[0], to.x, e),
        head = whereOn(p.q || p, 'head', { x: 0, y: to.y, size: p.size }, -4).y,
        y = lerp(p.from[1], p.fresh ? to.y : head, e * (0.4 + 0.6 * e)) - Math.sin(e * Math.PI) * V.U * 0.24,
        size = p.size * lerp(0.3, 1, Math.min(1, e * 3.2));
      p.at = { x, y, size };
      if (k >= 1 || quiet()) {
        p.done = true;
        if (p.fresh) p.q.gone = false;
        land(p);
      }
    }
    thrown = thrown.filter(p => !p.done);
  }
  function land(p) {
    const q = p.q;
    if (!q || quiet()) return;
    V.pop(q.x, whereOn(q, 'top', q, 10).y, '+1', { size: V.U * 0.05, col: '#d6f7c0', life: 1.2, need: false });
    if (!p.fresh) return TE.arrivals.drop(p.id, 1, q); // there is somebody sitting there
    q.sqv = 12;
    q.happy = 0.3;
    // one remark each time, until they have all been made
    const F = TE.game.state.flags,
      n = F.moved || 0,
      text = TE.text.MOVED[n];
    if (text) {
      F.moved = n + 1;
      V.after(0.45, () => V.toads.includes(q) && V.say(q, text, q.name, 2.6));
    }
    V.splash(q.x, q.y, q.size * 1.1);
    say('plop', { size: TE.toads.LOOKS[p.id].scale, pan: q.u * 1.4 - 0.7 });
    if (V.calm) return;
    if (TE.toads.LOOKS[p.id].scale > 1.5) V.shake = 0.5;
    for (const o of V.toads) if (o !== q && Math.hypot(o.x - q.x, o.y - q.y) < V.U * 0.2) V.hop(o, 0.3);
  }
  function drawThrown(c) {
    for (const p of thrown)
      if (p.at)
        TE.toads.drawToad(
          c,
          p.id,
          p.at.x,
          p.at.y,
          p.at.size,
          { squash: -0.45, dangle: 1, open: 0.55, look: { x: 0.4, y: 0.4 }, t: V.t },
          V.dpr,
          TE.light.zone({ v: 0.7 }),
          1
        );
  }

  // An effect: the picture of the fly goes from your mouth to its place under the counter, and from then on it is there.
  let sent = [];
  const waiting = {},
    pill = id => document.querySelector(`#buffs [data-b="${id}"]`),
    shown = (id, on) => {
      const n = pill(id),
        cv = n && n.querySelector('canvas');
      if (cv) cv.style.opacity = on ? '' : 0;
    };
  function send(id, fly) {
    const m = V.mouthOf(V.hero),
      n = pill(id),
      a = n && n.getBoundingClientRect(),
      b = V.cv.getBoundingClientRect();
    delete waiting[id];
    if (quiet()) return shown(id, true);
    told(fly, crown(V.hero) - V.U * 0.02);
    if (!a) return;
    V.hero.busy = 0.16;
    V.hero.sqv = -7;
    sent.push({ id, fly, t: 0, x: m.x, y: m.y, to: [a.left - b.left + 18, a.top - b.top + a.height / 2] });
    waiting[id] = 1;
    say('unstick');
  }
  function stepSent(dt) {
    for (const id in waiting) shown(id, false);
    if (!sent.length) return;
    for (const p of sent)
      if ((p.t += dt) >= 0.38) {
        p.done = true;
        delete waiting[p.id];
        shown(p.id, true);
        const n = pill(p.id);
        if (n && n.animate && !V.calm)
          n.animate([{ scale: 1 }, { scale: 1.28 }, { scale: 0.96 }, { scale: 1 }], { duration: 240, easing: 'ease-out' });
        say('note', { n: 7 });
      }
    sent = sent.filter(p => !p.done);
  }
  function drawSent(c, U) {
    for (const p of sent) {
      const k = clamp(p.t / 0.38, 0, 1),
        e = k * k * (3 - 2 * k),
        x = lerp(p.x, p.to[0], e),
        y = lerp(p.y, p.to[1], e) - Math.sin(k * Math.PI) * U * 0.12,
        z = lerp(U * 0.05, U * 0.12, Math.min(1, k * 4)) * (1 - k) + 27 * k;
      oval(c, x, y, z * 0.66, z * 0.66);
      c.fillStyle = 'rgba(255,240,170,.35)';
      c.fill();
      TE.flies.drawFly(c, p.fly, x, y, z, V.t, 0);
    }
  }

  /* ---------- the thaw ---------- */
  let shards = [];
  // The outline of the block, as scene.js draws it, in shares of the toad inside. It comes apart at these.
  const EDGE = [
      [-0.72, 0.05],
      [-0.78, -0.5],
      [-0.5, -1.02],
      [0.1, -1.1],
      [0.6, -0.96],
      [0.8, -0.44],
      [0.7, 0.05]
    ],
    MID = [-0.02, -0.42];
  function thaw(n) {
    if (quiet()) return;
    const tell = TE.ui.owe(n),
      all = TE.game.derived.x('all.ice') > 1,
      list = V.toads.filter(q => (q.id === 'wood' || all) && !q.away && !q.up).sort((a, b) => b.v - a.v),
      first = list.find(q => q.id === 'wood') || list[0] || V.hero;
    say('shards', { pan: (first.x / V.W) * 1.4 - 0.7 });
    list.forEach((q, i) => (q.cracked = V.t + Math.min(0.3, i * 0.035)));
    // then nothing, for a moment
    V.after(V.FROST.hold, () => {
      if (quiet()) return tell();
      list.slice(0, 9).forEach((q, i) => V.after(Math.min(0.3, i * 0.035), () => smash(q, i < 5)));
      tell(first.x, whereOn(first, 'top', first, 15).y, { size: V.U * 0.06, col: '#d8f4ff' }); // everything it had caught was in there with it
      say('thaw');
    });
  }
  function smash(q, near) {
    const s = whereOn(q, 'bulk'),
      m = [q.x + MID[0] * s, q.y + MID[1] * s];
    if (near && shards.length < 40 && !V.calm)
      EDGE.forEach((a, i) => {
        const b = EDGE[(i + 1) % EDGE.length],
          mx = (a[0] + b[0] + MID[0]) / 3,
          my = (a[1] + b[1] + MID[1]) / 3,
          at = Math.atan2(my - MID[1], mx - MID[0]),
          v = V.U * rnd(0.3, 0.52);
        shards.push({
          x: q.x + mx * s,
          y: q.y + my * s,
          p: [a, b, MID].map(p => [(p[0] - mx) * s, (p[1] - my) * s]),
          vx: Math.cos(at) * v,
          vy: Math.sin(at) * v - V.U * 0.28,
          rot: 0,
          spin: rnd(-7, 7),
          floor: q.y + s * rnd(0.05, 0.4),
          t: 0
        });
      });
    V.burst(m[0], m[1], 5, ['#eafaff', '#bfe6f2', '#ffffff'], 1, 1);
    q.blinkT = 0.16;
    q.nextBlink = 0.35;
    if (V.calm) return;
    V.hop(q, 0.8);
    q.sqv = -8;
  }
  function stepShards(dt) {
    if (!shards.length) return;
    for (const p of shards) {
      p.t += dt;
      p.vy += V.U * 1.7 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      if (p.y > p.floor && p.vy > 0) {
        p.done = true;
        V.ripple(p.x, p.floor, V.U * 0.03);
      }
    }
    shards = shards.filter(p => !p.done && p.t < 1);
  }
  function drawShards(c) {
    for (const p of shards) {
      const a = Math.cos(p.rot),
        b = Math.sin(p.rot);
      c.beginPath();
      p.p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](p.x + x * a - y * b, p.y + (x * b + y * a) * 0.9));
      c.closePath();
      if (TE.paperToads.flake(c, p)) continue;
      c.fillStyle = 'rgba(216,240,248,.86)';
      c.fill();
      c.lineJoin = 'round';
      c.lineWidth = V.U * 0.0028;
      c.strokeStyle = '#ffffff';
      c.stroke();
    }
  }

  /* ---------- sounds ---------- */
  const { tone, hiss } = TE.audio.kit;
  Object.assign(TE.audio.SFX, {
    // lub, dub
    heartbeat(d, t) {
      [
        [0, 1],
        [0.17, 0.7]
      ].forEach(([at, v]) => {
        tone(
          d,
          t + at,
          'sine',
          [
            [0, 78],
            [0.09, 44]
          ],
          [
            [0.008, 0.46 * v],
            [0.05, 0.3 * v],
            [0.13, 0]
          ]
        );
        hiss(d, t + at, 0.05, 0.1 * v, 220, 90, 1, 'lowpass');
      });
    },
    // Silk is stronger than it looks, and then it is not.
    silktug(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 260],
          [0.16, 720]
        ],
        [
          [0.01, 0.26],
          [0.13, 0.36],
          [0.17, 0]
        ],
        { type: 'bandpass', q: 3, f: 900 }
      );
    },
    silksnap(d, t) {
      [0, 0.022, 0.05].forEach((at, i) =>
        tone(
          d,
          t + at,
          'triangle',
          [
            [0, 1900 - i * 330],
            [0.05, 700 - i * 90]
          ],
          [
            [0.001, 0.16],
            [0.03, 0.05],
            [0.07, 0]
          ]
        )
      );
      hiss(d, t, 0.04, 0.14, 4200, 1600, 1.2);
    },
    // Out it comes.
    ptoo(d, t, o) {
      const k = Math.pow(o.size || 1, 0.5);
      hiss(d, t, 0.07, 0.4, 900 / k, 2600, 1);
      tone(
        d,
        t,
        'sine',
        [
          [0, 130 / k],
          [0.06, 560 / k],
          [0.3, 880 / k],
          [0.46, 420 / k]
        ],
        [
          [0.01, 0.3],
          [0.08, 0.12],
          [0.3, 0.07],
          [0.46, 0]
        ]
      );
    },
    shards(d, t) {
      [0, 0.018, 0.045].forEach(at => hiss(d, t + at, 0.03, 0.4, 5200, 1500, 0.8));
      tone(
        d,
        t,
        'triangle',
        [
          [0, 1400],
          [0.05, 300]
        ],
        [
          [0.001, 0.2],
          [0.06, 0]
        ]
      );
    }
  });

  /* ---------- hooks ---------- */
  let game = null;
  V.join('step', dt => {
    if (game !== TE.game) {
      game = TE.game;
      game.on('odd', r => {
        const b = r.byHand && game.canLick() && !quiet() && TE.data.SPECIAL[r.type];
        if (!b) return;
        if (b.buff) {
          waiting[b.buff] = 1;
          later(() => send(b.buff, r.type));
        }
        if (b.does === 'lift')
          later(() => {
            told(r.type, crown(V.hero) - V.U * 0.02);
            TE.moments.stretch();
          });
      });
    }
    heart.t += dt;
    stepDue(dt);
    stepTug(dt);
    stepThrown(dt);
    stepSent(dt);
    stepShards(dt);
  });
  V.join('middle', (c, W, H, U) => {
    drawHeart(c, U);
    drawShards(c);
  });
  V.join('flies', (c, W, H, U) => drawTug(c, U));
  V.join('front', c => drawThrown(c));
  V.join('top', (c, W, H, U) => drawSent(c, U));
  TE.prizes = { fetch, gift, gives, thaw, beat };
})(typeof window !== 'undefined' ? window : globalThis);
