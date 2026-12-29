/* Toadal Eclipse: the answers from further away.
   What stands on the far bank, what goes over, and one or two things in each of the other ponds. The rule is in answers.js: a tap
   that has caught a fly only makes them move, and any other tap gets the whole answer. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    M = TE.answers,
    T = TE.backdrop.touched,
    { oval, smooth, line, mix, TAU } = TE.draw,
    { at: whereOn } = TE.toads,
    { tone, hiss, rattle, hz, degree, VOICES } = A.kit,
    { THINGS, lv, sfx } = M,
    { clamp, lerp, rnd, pick, soft, ramp, ringing } = M.sums;
  const st = () => TE.game.state,
    bank = () => V.hz * V.H, // where the water starts
    light = () => V.bg.light(),
    night = () => A.state.night > 0.5;
  // Things that take a little time. { t, step(k, t), end } by name, so the same one starts again from the top and never twice.
  const going = new Map();
  function go(id, secs, step, end) {
    going.set(id, { t: 0, secs, step, end });
    step(0, 0);
  }
  const lively = () => {
    V.lively = V.t + 0.1;
  };

  /* ---------- the cows ---------- */
  const moos = []; // { i, t, shy, small }
  let roundAt = -9,
    lickAt = -99,
    lick = null;
  const cowMouth = i => {
    const [x, y, z] = V.cowAt[i],
      d = i % 2 ? -1 : 1;
    return [x + d * z * 0.54, y - z * 0.46, z, d];
  };
  THINGS.push({
    id: 'cow',
    at(x, y) {
      let best = null,
        bd = 1e9;
      (V.cowAt || []).forEach(([X, Y, z], i) => {
        const dx = ((x - X) / z) * (i % 2 ? -1 : 1);
        if (dx < -0.66 || dx > 0.8 || y < Y - z * 1.04 || y > Y + 5) return;
        const d = Math.abs(dx - 0.1);
        if (d < bd) {
          bd = d;
          best = { i };
        }
      });
      return best;
    },
    say({ i }, shy) {
      if (!shy) {
        st().flags.moo = 1;
        TE.game.emit('cowTap', i);
      }
      if (!shy && M.times('cow' + i, 6) >= 5 && V.t - lickAt > 20 && !lick) return lickBack(i);
      moo(i, shy);
      if (shy || V.t - roundAt < 4) return;
      roundAt = V.t;
      const x = V.cowAt[i][0];
      V.cowAt
        .map((k, j) => [Math.abs(k[0] - x), j])
        .filter(q => q[1] !== i)
        .sort((a, b) => a[0] - b[0])
        .forEach(([, j], n) => moo(j, false, -0.42 * (n + 1)));
    }
  });
  function moo(i, shy, t = 0) {
    const old = moos.findIndex(m => m.i === i);
    if (old >= 0) moos.splice(old, 1);
    moos.push({ i, t, shy, second: t < 0, mute: M.muted() });
  }
  const MOO = 0.9;
  function stepCows(dt) {
    for (let k = moos.length - 1; k >= 0; k--) {
      const m = moos[k],
        fresh = !m.said,
        id = 'cow' + m.i;
      m.t += dt;
      if (m.t < 0) continue;
      if (!V.cowAt[m.i] || m.t > MOO + 0.25) {
        delete V.play[id];
        moos.splice(k, 1);
        continue;
      }
      if (fresh) {
        m.said = true;
        const [x, y, z] = cowMouth(m.i);
        if (!m.mute) A.sfx('cow', { f: (98 * 0.15 * V.U) / z, level: m.shy ? 0.4 : m.second ? 0.6 : 1, short: m.shy, pan: M.pan(x) });
        if (!m.shy)
          V.say(
            { x, y: y + z * 0.46, size: z, dropY: 0, hop: 0, cow: m.i },
            m.second || Math.random() < 0.8 ? 'moo' : 'yes, dear',
            m.second ? '' : m.i ? (V.cowAt.length > 2 ? 'A cow' : 'The other cow') : 'The cow',
            1.3
          );
      }
      const up = soft(clamp(m.t / 0.16, 0, 1)) * (1 - soft(clamp((m.t - MOO) / 0.25, 0, 1)));
      V.play[id] = { head: 0.22 * up * (m.shy ? 0.6 : 1), moo: up * (0.75 + 0.25 * Math.sin(m.t * 19)) };
      V.lively = V.t + 0.1;
    }
  }
  // Five times, and she has had enough. She has one as well, and it is a good deal broader than yours.
  function lickBack(i) {
    lickAt = V.t;
    lick = { i, t: 0, wet: 0 };
    A.sfx('cow', { f: 90, level: 0.5, short: true, pan: M.pan(V.cowAt[i][0]) });
  }
  const LICK = [0.2, 0.36, 0.66, 0.88]; // she makes up her mind, it lands, it has gone all the way down, it is home
  function stepLick(dt) {
    if (!lick) return;
    const q = V.hero,
      L = lick,
      was = L.t,
      id = 'cow' + L.i,
      hit = t => was < t && L.t >= t;
    L.t += dt;
    if (!V.cowAt[L.i] || M.busy()) {
      delete V.play[id];
      lick = null;
      return;
    }
    const [mx] = cowMouth(L.i),
      d = mx < q.x ? 1 : -1; // which way it pushes you
    V.play[id] = {
      head: -0.16 * soft(clamp(L.t / 0.2, 0, 1)) * (1 - soft(clamp((L.t - LICK[3]) / 0.3, 0, 1))),
      moo: L.t > 0.1 && L.t < LICK[3] ? 0.8 : 0,
      shut: L.t > LICK[0] && L.t < LICK[2] ? 1 : 0
    };
    V.lively = V.t + 0.1;
    if (hit(LICK[0])) A.sfx('unstick', { pan: M.pan(mx) });
    if (hit(LICK[1])) {
      A.sfx('slap', { pan: 0 });
      q.sqv = 10;
      if (!V.calm) V.stop = 0.05;
      V.smack(q.x - d * q.size * 0.1, whereOn(q, 'head', q, 6).y, q.size * 0.13, true);
      if (M.hats) M.hats.hop(0.7);
      for (const o of V.toads) o.aimAt = { ...whereOn(q, 'face'), t: V.t + 1.4 };
    }
    if (hit(LICK[1] + 0.04)) A.sfx('lap', { pan: 0 });
    if (hit(LICK[2])) {
      A.sfx('unstick', { pan: 0 });
      for (let k = 0; k < 6; k++)
        M.drip(q.x + rnd(-0.35, 0.35) * q.size, q.y - q.size * rnd(0.35, 0.8), q.y + q.size * 0.05, {
          vx: rnd(-0.06, 0.06) * V.U,
          vy: -rnd(0, 0.2) * V.U,
          s: V.U * rnd(0.003, 0.005)
        });
      M.once('lickback', 'She has one as well.');
    }
    if (L.t > LICK[3] + 0.3) {
      delete V.play[id];
      lick = null;
    }
  }
  // How it is for you, while it lasts. answers-you.js asks.
  function licked() {
    if (!lick || lick.t < LICK[1] - 0.05) return null;
    const [mx] = cowMouth(lick.i),
      d = mx < V.hero.x ? 1 : -1,
      k = clamp((lick.t - LICK[1]) / (LICK[2] - LICK[1]), 0, 1),
      off = clamp((lick.t - LICK[2]) / 0.25, 0, 1);
    return { d, k, push: (lick.t < LICK[1] ? 0.4 : 1) * (1 - off), t: lick.t - LICK[2] };
  }
  function drawLick(c, W, H, U) {
    if (!lick || lick.t < LICK[0] || lick.t > LICK[3]) return;
    const q = V.hero,
      t = lick.t,
      [mx, my, , side] = cowMouth(lick.i),
      d = mx < q.x ? 1 : -1,
      head = [q.x - d * q.size * 0.16, whereOn(q, 'head', q, 12).y],
      chin = [q.x + d * q.size * 0.06, whereOn(q, 'face', q, -30).y],
      m = [mx + side * U * 0.004, my + U * 0.012];
    let tip, k;
    if (t < LICK[1]) {
      k = (t - LICK[0]) / (LICK[1] - LICK[0]);
      k = 1 - Math.pow(1 - k, 2.4);
      tip = [lerp(m[0], head[0], k), lerp(m[1], head[1], k) - Math.sin(k * Math.PI) * U * 0.05];
    } else if (t < LICK[2]) {
      k = soft((t - LICK[1]) / (LICK[2] - LICK[1]));
      tip = [lerp(head[0], chin[0], k), lerp(head[1], chin[1], k)];
    } else {
      k = Math.pow((t - LICK[2]) / (LICK[3] - LICK[2]), 1.7);
      tip = [lerp(chin[0], m[0], k), lerp(chin[1], m[1], k) - Math.sin(k * Math.PI) * U * 0.03];
    }
    const L = Math.hypot(tip[0] - m[0], tip[1] - m[1]),
      on = t >= LICK[1] && t < LICK[2],
      w = U * 0.021 * (1.25 - 0.35 * clamp(L / (U * 0.5), 0, 1)),
      cx = lerp(m[0], tip[0], 0.45) + d * U * 0.02,
      cy = lerp(m[1], tip[1], 0.45) - L * 0.2,
      path = () => {
        c.beginPath();
        c.moveTo(...m);
        c.quadraticCurveTo(cx, cy, ...tip);
      };
    if (TE.paperToads.cow(c, m, [cx, cy], tip, w, on)) return;
    // broad all the way along, and broader where it is flat against you
    c.lineCap = c.lineJoin = 'round';
    const pad = (g, col) => {
      c.save();
      c.translate(...tip);
      c.rotate(Math.atan2(tip[1] - cy, tip[0] - cx));
      oval(c, -w * 0.2, 0, w * (on ? 0.95 : 1.15) + g, w * (on ? 1.5 : 1.05) + g);
      c.fillStyle = col;
      c.fill();
      c.restore();
    };
    path();
    c.lineWidth = w * 1.62 + U * 0.009;
    c.strokeStyle = '#a82a4c';
    c.stroke();
    pad(U * 0.0045, '#a82a4c');
    path();
    c.lineWidth = w * 1.62;
    c.strokeStyle = '#ff8aa0';
    c.stroke();
    pad(0, '#ff8aa0');
    path();
    c.lineWidth = w * 0.22;
    c.strokeStyle = 'rgba(190,60,96,.55)';
    c.stroke();
    c.save();
    c.translate(...tip);
    oval(c, w * 0.35, -w * 0.5, w * 0.3, w * 0.2, 0.6);
    c.fillStyle = 'rgba(255,235,240,.85)';
    c.fill();
    c.restore();
  }

  /* ---------- souvenirs ---------- */
  // Everything you have licked is standing on the bank. It hops, and says how high it is. The gnome says nothing.
  // So does what you have licked on the way from planet to planet, which hangs in the sky (moments.js): those are numbers 100 and up.
  const souvenirs = () =>
    TE.data.MARKS.map((m, i) => ({ m, i }))
      .concat(st().life.eclipses ? TE.data.FAR.map((m, i) => ({ m, i: 100 + i })) : [])
      .filter(q => st().marks[q.m.id] && q.m.id !== 'moon' && !V.coming[q.m.id]);
  const standing = i => (i < 100 ? V.spot(i) : TE.moments.home(TE.data.FAR[i - 100].id));
  THINGS.push({
    id: 'mark',
    at(x, y) {
      let best = null,
        bd = Math.max(18, V.U * 0.029);
      for (const q of souvenirs()) {
        const [mx, my, z] = standing(q.i),
          d = Math.hypot(x - mx, (y - my) * (z > V.U * 0.1 ? 0.4 : 0.9)); // the giraffe out of paper is taller than it is wide
        if (d < bd) {
          bd = d;
          best = q;
        }
      }
      return best;
    },
    say({ m, i }, shy) {
      const [x, y, z] = standing(i),
        id = m.id,
        d = i % 2 ? 1 : -1;
      if (id === 'gnome' && !shy) return away();
      sfx('knock2', { deg: i % 5, level: shy ? 0.5 : 1, pan: M.pan(x) });
      go(
        'mark' + id,
        0.62,
        (k, t) => {
          const up = t < 0.3 ? 4 * (t / 0.3) * (1 - t / 0.3) : t < 0.44 ? ((t - 0.3) / 0.14) * (1 - (t - 0.3) / 0.14) : 0;
          V.play[id] = V.calm
            ? { turn: d * 0.1 * ringing(t, 15, 6) }
            : { hop: 0.34 * up, turn: d * 0.25 * Math.sin(clamp(t / 0.4, 0, 1) * TAU) * (1 - k), sq: -0.16 * ringing(t - 0.3, 24, 9) };
          lively();
        },
        () => {
          delete V.play[id];
        }
      );
      if (!shy) V.pop(x, y - z * 0.75, TE.dist(m.m), { size: V.U * 0.032, life: 1.1 });
    }
  });
  // He turns his back. It does not make any difference to him, and he would like you to know that.
  function away() {
    const back = going.get('gnome'),
      from = back ? clamp(back.t, 0, 0.28) : 0; // still turned round from the last time
    sfx('harrumph', { pan: M.pan(standing(2)[0]) });
    go(
      'gnome',
      10.6,
      (k, t) => {
        t += from;
        const turned = t < 0.28 ? soft(t / 0.28) : t > 10.2 ? 1 - soft((t - 10.2) / 0.3) : 1,
          a = Math.cos(turned * Math.PI);
        V.play.gnome = {
          hop: 0.1 * Math.sin(turned * Math.PI),
          draw(c, x, y, z) {
            c.translate(x, y);
            c.scale(Math.max(0.08, Math.abs(a)), 1);
            c.translate(0, -z * 0.47);
            if (a >= 0) return TE.props.drawMark(c, 'gnome', 0, 0, z, 0.01);
            c.scale(z / 40, z / 40);
            gnomeBack(c);
          }
        };
        if (t < 0.4 || t > 10) lively();
      },
      () => {
        delete V.play.gnome;
      }
    );
  }
  // From behind: boots, coat, a lot of white hair and a hat. Each is an outline, its colour, and the darker colour of its shady side.
  const GNOME = [
    [[[1, 16], [5, 13.4], [10, 16], [5, 18.6]], '#8a5430', '#5f3920'],
    [[[-1, 16], [-5, 13.4], [-10, 16], [-5, 18.6]], '#8a5430', '#5f3920'],
    [[[0, 1], [8.6, 2.4], [12, 8], [11.4, 13], [7, 15.4], [0, 15.8], [-7, 15.4], [-11.4, 13], [-12, 8], [-8.6, 2.4]], '#4f86c6', '#31598f'],
    [[[0, -6.6], [7.6, -5.4], [9.6, -1], [7.4, 4.4], [2.6, 5.6], [0, 7.6], [-2.6, 5.6], [-7.4, 4.4], [-9.6, -1], [-7.6, -5.4]], '#fffdf4', '#c9d6dc'],
    [[[-10.6, -4.4], [-5.4, -8.4], [-3.4, -17], [-0.6, -19.6], [1.8, -17], [5.4, -8.4], [10.6, -4.4], [0, -3]], '#d8403c', '#9f2b31']
  ];
  function gnomeBack(c) {
    if (TE.paperIcons.gnome(c)) return;
    for (const [pts, col, dark] of GNOME) {
      const path = () => {
        c.beginPath();
        smooth(c, pts);
      };
      path();
      c.fillStyle = dark;
      c.fill();
      c.save();
      c.clip();
      c.translate(2.2, -2);
      path();
      c.fillStyle = col;
      c.fill();
      c.restore();
      path();
      c.lineWidth = 2;
      c.strokeStyle = '#1d2630';
      c.stroke();
    }
  }

  /* ---------- kings ---------- */
  THINGS.push({
    id: 'king',
    at(x, y) {
      const u = V.U,
        dx = (x - V.W * 0.47) / u;
      if (st().up.stork) {
        const K = V.kingAt(),
          s = K.z / 0.3, // these were measured on one who was a little larger
          dx = (x - K.x) / s,
          dy = (y - K.y) / s;
        if (
          (Math.abs(dx + 0.03) < 0.1 && dy > -0.2 && dy < -0.1) ||
          (dx > -0.01 && dx < 0.1 && dy > -0.3 && dy <= -0.15) ||
          (dx >= 0.09 && dx < 0.2 && dy > -0.27 && dy < -0.17)
        )
          return { stork: true };
      }
      if (st().up.log) {
        const dy = (y - V.waterY(0)) / u;
        if (Math.abs(dx) < 0.17 && dy > -0.15 && dy < 0.02) return { log: true };
      }
      return null;
    },
    say(q, shy) {
      if (q.log) {
        // He does nothing. He does it in the water, so it shows.
        const x = V.W * 0.47;
        sfx('log', { level: shy ? 0.5 : 1 });
        if (!shy) TE.court.tell('log');
        V.ripple(x - V.U * 0.05, V.waterY(0) + 2, V.U * 0.1);
        if (!shy) V.after(0.16, () => V.ripple(x + V.U * 0.04, V.waterY(0) + 3, V.U * 0.13));
        return go(
          'log',
          1.5,
          (k, t) => {
            V.play.log = { hop: -0.13 * ringing(t, 9, 2.6), turn: V.calm ? 0 : 0.05 * ringing(t, 6.4, 1.8) };
            lively();
          },
          () => {
            delete V.play.log;
          }
        );
      }
      // He throws his head back and rattles his beak, and everybody is a rock.
      sfx('clatter', { level: shy ? 0.5 : 1 });
      go(
        'stork',
        1.1,
        (k, t) => {
          const up = soft(t / 0.14) * (1 - soft((t - 0.8) / 0.25));
          V.play.stork = { up: 0.95 * up, beak: up * (0.5 + 0.5 * Math.sin(t * 74)) };
          lively();
        },
        () => {
          delete V.play.stork;
        }
      );
      if (shy) return;
      TE.court.tell('stork');
      for (const o of V.toads)
        if (!o.up && !o.on) {
          o.happy = Math.max(o.happy || 0, 0.9 + Math.random() * 0.3);
          o.sqv += 6;
        }
    }
  });

  /* ---------- golden toads ---------- */
  // Its light comes up, and goes down again. That is all, and nobody says anything.
  const goldenAt = V.goldAt;
  THINGS.push({
    id: 'golden',
    at(x, y) {
      for (let i = 0; i < Math.min(st().golden, 34); i++) {
        const [gx, gy, z] = goldenAt(i);
        if (Math.abs(x - gx) < Math.max(z * 0.5, 13) && y > gy - z && y < gy + 5) return { i };
      }
      return null;
    },
    say({ i }, shy) {
      const id = 'golden' + i;
      sfx('gilt', { deg: i % 5, level: shy ? 0.5 : 1, pan: M.pan(goldenAt(i)[0]) });
      go(
        id,
        1.2,
        (k, t) => {
          V.play[id] = { glow: 0.75 * (t < 0.3 ? soft(t / 0.3) : 1 - soft((t - 0.3) / 0.9)) };
          lively();
        },
        () => {
          delete V.play[id];
        }
      );
    }
  });

  // The one that a hundred of them have become. It looks at you, hops once, and says its four taps.
  THINGS.push({
    id: 'gild',
    at: (x, y) => (TE.gild && TE.gild.hit(x, y) ? { x, y } : null),
    say: (q, shy) => TE.gild.touch(q.x, q.y, shy)
  });

  /* ---------- somebody going over ---------- */
  THINGS.push({
    id: 'glider',
    at: (x, y) => V.gliders.find(q => Math.hypot(x - q.x, y - whereOn(q, 'mid').y) < Math.max(q.size * 0.62, 24)),
    say(q, shy) {
      sfx('whee', { level: shy ? 0.5 : 1, pan: M.pan(q.x) });
      if (!shy) V.after(0.58, () => V.gliders.includes(q) && V.say(q, pick(TE.text.PETS.flying), '', 1.4)); // once it is the right way up
      const R = V.U * 0.055;
      go(
        q,
        0.62,
        (k, t) => {
          const a = k * TAU;
          q.loop = V.calm ? { x: 0, y: 0, turn: 0.22 * Math.sin(a) } : { x: R * Math.sin(a) * q.d, y: -R * (1 - Math.cos(a)), turn: -a * q.d };
        },
        () => {
          q.loop = null;
        }
      );
    }
  });

  /* ---------- the other ponds ---------- */
  // One or two things in each: whether it is there, at(x, y), and what it says. The places are the ones in ponds-a.js and ponds-b.js.
  // Within a box, from its foot, in pond units: left, right, top, bottom.
  const within = (x, y, X, Y, a, b, c, d) => {
    const u = V.U;
    return x > X + a * u && x < X + b * u && y > Y + c * u && y < Y + d * u;
  };
  const PLACES = {
    drain: [
      // Rubber, and it says so.
      {
        at(x, y) {
          const p = V.t * 0.021 + 0.75;
          return within(x, y, V.W * (0.5 + Math.sin(p) * 0.36), bank() + V.U * 0.036, -0.045, 0.045, -0.045, 0.028);
        },
        say(x, y, shy) {
          sfx('squeak', { level: shy ? 0.5 : 1, pan: M.pan(x) });
          V.ripple(x, bank() + V.U * 0.05, V.U * 0.04);
          go(
            'duck',
            0.7,
            (k, t) => (T.duck = t < 0.1 ? 0.42 * soft(t / 0.1) : 0.42 * Math.exp(-(t - 0.1) * 8) * Math.cos((t - 0.1) * 24)),
            () => (T.duck = 0)
          );
        }
      },
      // Somebody's bicycle. It still goes, if you do not mind where.
      {
        at: (x, y) => Math.hypot(x - V.U * 0.085, y - (V.H - V.U * 0.1)) < V.U * 0.185,
        say(x, y, shy) {
          spin = Math.min(24, spin + (shy ? 7 : 15));
          sfx('freewheel', { v: spin, level: shy ? 0.5 : 1 });
        }
      }
    ],
    golf: [
      {
        at: (x, y) => within(x, y, V.W * 0.56, bank() - V.U * 0.055, -0.02, 0.105, -0.215, 0.012),
        say(x, y, shy) {
          sfx('flagged', { level: shy ? 0.5 : 1 });
          go(
            'flag',
            1,
            (k, t) => (T.flag = [Math.cos(TAU * soft(t / 0.5)), 1 + 3.2 * (1 - k)]),
            () => (T.flag = null)
          );
          if (!shy && !putts.length) putts.push({ t: 0 });
        }
      }
    ],
    // She waves. If you go on, she throws something.
    moat: [
      {
        at: (x, y) => within(x, y, V.W * 0.345 - V.U * 0.047, bank() - V.U * 0.249, -0.045, 0.045, -0.15, 0.03),
        say(x, y, shy) {
          if (!shy && M.times('tower', 7) >= 3 && !prince) {
            const [x1, y1] = M.open(V.W * 0.345 - V.U * 0.03, 0.12, 0.24);
            prince = { t: 0, x1, y1 };
            return sfx('whee', { level: 0.8 });
          }
          sfx('hanky', { level: shy ? 0.5 : 1 });
          go(
            'wave',
            1.5,
            (k, t) => (waving = { t, k: soft(t / 0.12) * (1 - soft((t - 1.3) / 0.2)) }),
            () => (waving = null)
          );
        }
      }
    ],
    // The light goes out. He puts it on again.
    frozen: [
      {
        at: (x, y) => within(x, y, V.W * 0.69, bank(), -0.075, 0.075, -0.13, 0.004),
        say(x, y, shy) {
          if (shy) return snowfall(x, bank() - V.U * 0.1, 5);
          const on = T.hut !== 0;
          T.hut = on ? 0 : undefined;
          T.still++;
          A.sfx('switch', { on: !on, pan: 0.3 });
          going.delete('hut');
          if (on)
            go(
              'hut',
              1.8,
              () => {},
              () => {
                T.hut = undefined;
                T.still++;
                if (st().pond === 'frozen') A.sfx('switch', { on: true, level: 0.6, pan: 0.3 });
              }
            );
        }
      },
      // Snow, off a tree.
      {
        at: (x, y) => y < bank() && M.under(x, y, pines(), 0.34),
        say(x, y, shy) {
          sfx('fump', { level: shy ? 0.5 : 1, pan: M.pan(x) });
          snowfall(x, y, shy ? 6 : 13);
        }
      }
    ],
    // Nobody knows how it got up there. Nobody is going to get it down.
    tarn: [
      {
        at: (x, y) => within(x, y, V.W * 0.625, bank() - V.U * 0.247, -0.045, 0.06, -0.1, 0.05),
        say(x, y, shy) {
          const X = V.W * 0.625,
            Y = bank() - V.U * 0.247;
          if (!shy) V.say({ x: X + V.U * 0.03, y: Y, size: V.U * 0.075, dropY: 0, hop: 0, goat: 1 }, 'no', 'The goat', 1.4);
          sfx('goat', { level: shy ? 0.4 : 1, pan: 0.3 });
          for (let i = 0; i < 3; i++)
            M.specks.push({
              x: X + rnd(-0.01, 0.012) * V.U,
              y: Y + V.U * 0.006,
              vx: rnd(-0.05, 0.07) * V.U,
              vy: -V.U * 0.03,
              g: 1.5,
              t: -0.12 - i * 0.11,
              life: 3,
              land: bank() + V.U * rnd(0.008, 0.03),
              wet: true,
              plink: true,
              r: V.U * rnd(0.0028, 0.0046),
              col: '#8d9ab0',
              edge: 'rgba(20,30,50,.8)'
            });
        }
      }
    ],
    // You lick it. You will not do that again. You do that again.
    desert: [
      {
        at: (x, y) =>
          within(x, y, V.W * 0.3, bank(), -0.055, 0.055, -0.2, 0) ||
          within(x, y, V.W * 0.635, bank(), -0.03, 0.03, -0.1, -0.01) ||
          within(x, y, V.W - V.U * 0.045, V.H, -0.12, 0.06, -0.28, 0.02),
        say(x, y, shy) {
          sfx('ouch', { id: V.hero.id, level: shy ? 0.5 : 1 });
          if (!shy && TE.game.canLick() && !V.calm) V.stop = 0.06;
          if (M.face) M.face.do('ow');
          V.hero.sqv -= 6;
        }
      },
      // It was a cow.
      {
        at: (x, y) => within(x, y, V.W * 0.8, bank() - V.U * 0.022, -0.06, 0.06, -0.09, 0.045),
        say(x, y, shy) {
          A.sfx('cow', { f: 72, level: shy ? 0.25 : 0.42, short: true, pan: 0.4 });
          if (!shy) V.say({ x: V.W * 0.8, y: bank() - V.U * 0.02, size: V.U * 0.075, dropY: 0, hop: 0, skull: 1 }, 'moo', '', 1.3);
        }
      }
    ],
    forest: [
      // It has something in its throat.
      {
        at: (x, y) => within(x, y, V.W * 0.43, bank(), -0.05, 0.05, -0.39, 0),
        say(x, y, shy) {
          sfx('cough', { level: shy ? 0.5 : 1 });
          for (const a of shy ? [0] : [0, 0.26])
            V.after(a, () => {
              cough = { t: 0 };
              for (let i = 0; i < 9 && V.puffs.length < 90; i++)
                V.puffs.push({
                  x: V.W * 0.43 + rnd(-0.03, 0.03) * V.U,
                  y: bank() - V.U * 0.02,
                  vx: rnd(-0.22, 0.22) * V.U,
                  vy: -rnd(0.04, 0.2) * V.U,
                  r: V.U * rnd(0.009, 0.018),
                  t: -0.2 - i * 0.008,
                  life: rnd(0.6, 1),
                  col: '244,252,240'
                });
            });
        }
      },
      // Somebody in the leaves, who would rather not be.
      {
        at: (x, y) => within(x, y, V.U * 0.032, V.H - V.U * 0.34, -0.05, 0.05, -0.05, 0.05),
        say(x, y, shy) {
          T.shy = V.t + (shy ? 1.5 : 7);
          sfx('hush', { level: shy ? 0.5 : 1 });
        }
      },
      // Everything here is somebody.
      {
        at: (x, y) => y < bank() - V.U * 0.02 && y > bank() - V.U * 0.33,
        say(x, y, shy) {
          if (eyes.length > 5) eyes.shift();
          eyes.push({
            x,
            y,
            t: 0,
            r: V.U * rnd(0.0075, 0.0115),
            gap: rnd(1.25, 1.6),
            life: shy ? 0.9 : rnd(1.7, 2.3),
            col: pick(['#f6e27a', '#f2a85a', '#d8f08a'])
          });
          sfx('hoot', { deg: Math.floor(rnd(5, 10)), level: shy ? 0.5 : 1, pan: M.pan(x) });
        }
      }
    ]
  };
  function snowfall(x, y, n) {
    const U = V.U;
    for (let i = 0; i < n && M.specks.length < 90; i++)
      M.specks.push({
        x: x + rnd(-0.03, 0.03) * U,
        y: y + rnd(-0.015, 0.01) * U,
        vx: rnd(-0.03, 0.03) * U,
        vy: 0,
        g: 0.62,
        t: -i * 0.022,
        life: 3,
        land: bank() + rnd(0, 0.02) * U,
        r: U * rnd(0.003, 0.0085),
        col: '#ffffff',
        edge: 'rgba(70,110,150,.45)',
        flat: 0.8
      });
  }
  // The other trees let go of a leaf as well.
  const lollipops = (x, y) => {
    const u = V.U;
    for (let X = V.W * 0.38 + u * 0.05; X < V.W + u * 0.1; X += u * 0.1)
      if (Math.abs(x - X) < u * 0.038 && y > bank() - u * 0.165 && y < bank() - u * 0.07) return true;
    return false;
  };
  const POPLARS = [[0.1, 0.13], [0.17, 0.1], [0.3, 0.15], [0.37, 0.12], [0.55, 0.14], [0.72, 0.11], [0.8, 0.15], [0.95, 0.12]];
  const poplars = (x, y) => {
    const u = V.U,
      far = V.W * 0.345 + u * 0.452;
    return POPLARS.some(([a, s]) => Math.abs(x - far - a * u) < s * u * 0.2 && y > bank() - (s + 0.016) * u && y < bank() - u * 0.02);
  };
  PLACES.golf.push({ at: lollipops, say: (x, y, shy) => M.leaf(x, y, !shy) });
  PLACES.moat.push({ at: poplars, say: (x, y, shy) => M.leaf(x, y, !shy) });
  // The five big ones in front, as in ponds-b.js, and then the row behind them, near enough.
  const PINES = [[0.02, 0.27], [0.215, 0.19], [0.115, 0.245], [0.94, 0.2], [0.995, 0.25]];
  for (let a = 0.05; a < 1; a += 0.08) if (Math.abs(a - 0.69) > 0.06) PINES.push([a, 0.12]);
  const pines = () => PINES.map(([a, s]) => [a * V.W, s * V.U]);
  THINGS.push({
    id: 'place',
    at(x, y) {
      const P = (PLACES[st().pond] || []).find(p => p.at(x, y));
      return P || null;
    },
    say: (P, shy, x, y) => P.say(x, y, shy)
  });
  let spin = 0, // of a wheel
    waving = null,
    prince = null,
    cough = null;
  const putts = [], // balls on their way out of the seventh hole
    eyes = [];
  // The green, as in ponds-a.js: from the hole down to the water.
  const GREEN = [[0.4, 0.008], [0.48, 0.04], [0.58, 0.07]];
  const slope = p => {
    const i = p < GREEN[1][0] ? 0 : 1,
      [a, b] = [GREEN[i], GREEN[i + 1]];
    return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0]);
  };
  function stepPlaces(dt) {
    if (spin > 0.05) {
      T.wheel = (T.wheel || 0) + spin * dt;
      spin *= Math.exp(-dt * 0.95);
    }
    for (const b of putts) {
      b.t += dt;
      const t = b.t,
        u = V.U;
      if (t < 0.42) {
        b.p = 0.56 - 0.012 * (t / 0.42);
        b.y = bank() - slope(b.p) * u + u * 0.004 - 4 * u * 0.055 * (t / 0.42) * (1 - t / 0.42);
      } else {
        const r = t - 0.42;
        b.p = 0.548 - 0.02 * r - 0.07 * r * r;
        b.y = bank() - slope(Math.max(0.4, b.p)) * u - u * 0.003;
        if (b.p < 0.43) {
          b.done = true;
          V.splash(b.p * V.W, bank() + u * 0.012, u * 0.045);
          A.sfx('plop', { size: 0.35, pan: -0.1 });
        }
      }
      b.x = b.p * V.W;
    }
    while (putts.length && putts[0].done) putts.shift();
    for (const e of eyes) e.t += dt;
    while (eyes.length && eyes[0].t > eyes[0].life + 0.2) eyes.shift();
    if (cough && (cough.t += dt) > 0.6) cough = null;
    if (prince) stepPrince(dt);
  }
  // In the old version of the story she throws him at the wall. She has worked on her aim.
  function stepPrince(dt) {
    const p = prince,
      u = V.U,
      x0 = V.W * 0.345 - u * 0.03,
      y0 = bank() - u * 0.28,
      was = p.t;
    p.t += dt;
    const k = Math.min(1, p.t / 0.95),
      y1 = p.y1;
    p.x = lerp(x0, p.x1, k) + u * 0.06 * Math.sin(k * Math.PI);
    p.y = lerp(y0, y1, k) - 4 * u * 0.09 * k * (1 - k);
    p.turn = k * 9;
    if (was < 0.95 && p.t >= 0.95) {
      V.splash(p.x, y1, u * 0.07);
      A.sfx('plop', { size: 0.6, pan: -0.1 });
    }
    if (was < 1.9 && p.t >= 1.9) V.say({ x: p.x, y: y1, size: u * 0.05, dropY: 0, hop: 0, prince: 1 }, 'charming', 'A prince', 1.7);
    if (p.t > 4.6) prince = null;
  }

  /* ---------- drawing ---------- */
  // In front of the scenery, and behind the bank with the cows.
  function far(c, W, H, U) {
    const pond = st().pond,
      L = light();
    if (pond === 'moat' && waving) {
      const x = W * 0.345 - U * 0.034,
        y = bank() - U * 0.272,
        a = -0.75 + 0.5 * Math.sin(waving.t * 13),
        k = waving.k,
        ex = x + Math.cos(a) * U * 0.034 * k,
        ey = y + Math.sin(a) * U * 0.034 * k,
        dark = mix(mix('#4a3a6e', '#3a2356', L.dusk), '#1c1440', L.night);
      line(
        c,
        [
          [x, y],
          [(x + ex) / 2, (y + ey) / 2 + U * 0.003],
          [ex, ey]
        ],
        U * 0.0062,
        dark
      );
      c.beginPath();
      const f = i => Math.sin(waving.t * 13 - i) * U * 0.004;
      c.moveTo(ex, ey);
      c.quadraticCurveTo(ex + U * 0.008, ey - U * 0.012 + f(0), ex + U * 0.022 * k, ey - U * 0.009 + f(1));
      c.lineTo(ex + U * 0.024 * k, ey + U * 0.008 + f(1.6));
      c.quadraticCurveTo(ex + U * 0.01, ey + U * 0.004 + f(0.6), ex, ey);
      c.fillStyle = '#fff6ea';
      c.fill();
    }
    if (pond === 'forest') {
      if (cough) {
        // a lump going down it
        const k = clamp(cough.t / 0.24, 0, 1);
        if (k < 1) {
          const y = lerp(bank() - U * 0.35, bank() - U * 0.03, k * k);
          for (const z of [1, 0.7]) {
            oval(c, W * 0.43 + U * 0.001, y, U * (0.024 + 0.012 * k) * z, U * 0.045 * z);
            c.fillStyle = 'rgba(240,250,238,.3)';
            c.fill();
          }
        }
      }
      for (const e of eyes) {
        const open = clamp(e.t / 0.09, 0, 1) * (1 - clamp((e.t - e.life) / 0.1, 0, 1)) * (e.t > 0.8 && e.t < 0.92 ? 0.1 : 1),
          h = V.hero,
          a = Math.atan2(whereOn(h, 'face', h, 10).y - e.y, h.x - e.x);
        if (open <= 0.01) continue;
        for (const d of [-1, 1]) {
          oval(c, e.x + d * e.r * e.gap, e.y, e.r * 1.22, e.r * 1.22 * open);
          c.fillStyle = 'rgba(4,26,20,.8)';
          c.fill();
          oval(c, e.x + d * e.r * e.gap, e.y, e.r, e.r * open);
          c.fillStyle = e.col;
          c.fill();
          oval(c, e.x + d * e.r * e.gap + Math.cos(a) * e.r * 0.35, e.y + Math.sin(a) * e.r * 0.35 * open, e.r * 0.42, e.r * 0.6 * open);
          c.fillStyle = '#12201a';
          c.fill();
        }
      }
    }
    for (const b of putts) {
      const r = U * 0.0068;
      oval(c, b.x, b.y - r, r + 1, r + 1);
      c.fillStyle = 'rgba(20,50,60,.55)';
      c.fill();
      oval(c, b.x, b.y - r, r, r);
      c.fillStyle = '#ffffff';
      c.fill();
    }
  }
  function water(c, W, H, U) {
    for (const id in V.play)
      if (V.play[id].glow > 0.01) {
        const [x, y, z] = goldenAt(+id.slice(6)),
          r = z * 1.9,
          k = V.play[id].glow / 0.75,
          g = c.createRadialGradient(x, y - z * 0.42, z * 0.1, x, y - z * 0.42, r);
        if (TE.paperPond.gleam(c, x, y - z * 0.42, r * 0.8, 0.8 * k, '#ffd482', 1)) continue;
        g.addColorStop(0, `rgba(255,222,140,${0.62 * k})`);
        g.addColorStop(0.4, `rgba(255,196,96,${0.3 * k})`);
        g.addColorStop(1, 'rgba(255,190,90,0)');
        c.fillStyle = g;
        c.fillRect(x - r, y - z * 0.42 - r, r * 2, r * 2);
      }
    if (!prince) return;
    const p = prince,
      z = U * 0.05;
    if (p.t < 0.95) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.turn);
      TE.toads.drawToad(c, 'common', 0, z * 0.45, z, { open: 0.8, dangle: 1, t: V.t, hats: ['crown'], part: ['prince', Math.sin(V.t * 7) < 0 ? 0 : 1, 45] }, V.dpr);
      c.restore();
    } else if (p.t > 1.5) {
      // two eyes, a crown, and an expression
      const up = soft((p.t - 1.5) / 0.25) * (1 - soft((p.t - 4.3) / 0.25)),
        y = p.y1;
      c.save();
      c.beginPath();
      c.rect(p.x - z, y - z * 2, z * 2, z * 2);
      c.clip();
      TE.toads.drawToad(
        c,
        'common',
        p.x,
        y + z * (1.4 - 0.86 * up),
        z,
        { look: { x: -0.6, y: -0.7 }, hats: ['crown'], blink: p.t > 2.6 && p.t < 2.75 ? 1 : 0, part: ['prince.wet', p.t > 2.6 && p.t < 2.75 ? 1 : 0, 54] },
        V.dpr
      );
      c.restore();
      c.beginPath();
      c.ellipse(p.x, y, z * 0.56 * up, z * 0.1 * up, 0, 0, TAU);
      c.lineWidth = Math.max(1.2, U * 0.002);
      c.strokeStyle = 'rgba(236,255,240,.65)';
      c.stroke();
    }
  }

  /* ---------- sounds ---------- */
  Object.assign(A.SFX, {
    cow(d, t, o) {
      const r = Math.sqrt(o.f / 98),
        dur = o.short ? 0.42 : 1.05;
      rattle(d, t, o.f, { dur, rate: 120, from: 0.82, to: 0.78, level: 0.9 * lv(o), floor: 0.8, mouth: [[260 * r, 2, 1], [620 * r, 4, 0.5], [1400 * r, 6, 0.12]] });
    },
    knock2(d, t, o) {
      const f = hz(degree(5 + (o.deg || 0), night()) + 12),
        v = lv(o);
      tone(d, t, 'triangle', [[0, f * 1.4], [0.02, f]], [[0.002, 0.2 * v], [0.1, 0]]);
      tone(d, t + 0.3, 'triangle', [[0, f * 1.1], [0.02, f * 0.8]], [[0.002, 0.13 * v], [0.08, 0]]);
      hiss(d, t, 0.02, 0.12 * v, 1800, 800, 1);
    },
    harrumph(d, t) {
      rattle(d, t, 118, { dur: 0.2, rate: 44, from: 1.15, to: 0.8, level: 0.5, floor: 0.35, mouth: [[380, 2.6, 1], [900, 4, 0.35]] });
    },
    log(d, t, o) {
      const v = lv(o);
      tone(d, t, 'sine', [[0, 215], [0.05, 158]], [[0.002, 0.4 * v], [0.06, 0.2 * v], [0.2, 0]]);
      tone(d, t, 'triangle', [[0, 640], [0.02, 520]], [[0.001, 0.08 * v], [0.05, 0]]);
      hiss(d, t + 0.05, 0.22, 0.06 * v, 700, 350, 0.8);
    },
    // Storks have no voice. They do this instead.
    clatter(d, t, o) {
      for (let i = 0; i < 15; i++) {
        const a = t + 0.1 + i * (0.062 - i * 0.0011),
          v = lv(o) * (0.5 + 0.5 * Math.sin(((i + 1) / 16) * Math.PI));
        tone(d, a, 'triangle', [[0, 1180], [0.008, 820]], [[0.001, 0.17 * v], [0.022, 0]]);
        hiss(d, a, 0.012, 0.16 * v, 2600, 1500, 2);
      }
    },
    gilt(d, t, o) {
      const f = hz(degree(o.deg || 0, night()) + 12),
        v = lv(o);
      tone(d, t, 'sine', [[0, f]], [[0.22, 0.15 * v], [0.5, 0.1 * v], [1.3, 0]]);
      tone(d, t, 'sine', [[0, f * 2.003]], [[0.28, 0.07 * v], [0.6, 0.04 * v], [1.1, 0]]);
      tone(d, t, 'sine', [[0, f * 3.01]], [[0.3, 0.02 * v], [0.8, 0]]);
    },
    whee(d, t, o) {
      const v = lv(o);
      tone(d, t, 'sine', [[0, 520], [0.26, 1180], [0.6, 610]], [[0.03, 0.1 * v], [0.45, 0.08 * v], [0.62, 0]]);
      VOICES.flying(d, t + 0.02, degree(7, night()), 0.5 * v);
    },
    squeak(d, t, o) {
      const v = lv(o);
      tone(d, t, 'triangle', [[0, 1100], [0.05, 1750], [0.1, 1500]], [[0.004, 0.17 * v], [0.09, 0.12 * v], [0.12, 0]]);
      tone(d, t + 0.17, 'triangle', [[0, 1300], [0.1, 760]], [[0.01, 0.07 * v], [0.12, 0]]);
      hiss(d, t, 0.1, 0.05 * v, 3200, 4600, 3);
    },
    // A tick for every spoke, further and further apart.
    freewheel(d, t, o) {
      const k = 0.95,
        v = o.v || 15;
      for (let i = 1; i < 44; i++) {
        const left = 1 - (i * 0.42 * k) / v;
        if (left < 0.02) break;
        const a = t - Math.log(left) / k;
        tone(d, a, 'triangle', [[0, 2300], [0.006, 1500]], [[0.001, 0.17 * lv(o)], [0.016, 0]]);
      }
    },
    flagged(d, t, o) {
      for (let i = 0; i < 5; i++) hiss(d, t + i * 0.075, 0.08, 0.85 * lv(o) * (1 - i * 0.16), 1100 + i * 60, 480, 0.9);
    },
    hanky(d, t, o) {
      for (let i = 0; i < 3; i++) hiss(d, t + i * 0.24, 0.14, 0.42 * lv(o), 2400, 3600, 1.3);
    },
    fump(d, t, o) {
      hiss(d, t, 0.24, 0.9 * lv(o), 1100, 320, 0.7);
      tone(d, t + 0.02, 'sine', [[0, 130], [0.1, 62]], [[0.006, 0.26 * lv(o)], [0.16, 0]]);
    },
    goat(d, t, o) {
      rattle(d, t, 392, { dur: 0.42, rate: 19, from: 1.06, to: 0.9, level: 0.5 * lv(o), floor: 0.35, pulse: 0.03, mouth: [[820, 3, 1], [1900, 5, 0.4]] });
    },
    ouch(d, t, o) {
      hiss(d, t, 0.02, 0.25 * lv(o), 5200, 3000, 1.4);
      (VOICES[o.id] || VOICES.you)(d, t + 0.05, degree(8, night()), 0.7 * lv(o));
    },
    cough(d, t, o) {
      for (const a of [0, 0.26]) {
        hiss(d, t + a + 0.14, 0.13, 0.34 * lv(o), 900, 420, 0.8);
        rattle(d, t + a + 0.14, 96, { dur: 0.1, rate: 60, from: 1.3, to: 0.7, level: 0.5 * lv(o), floor: 0.3, mouth: [[420, 2, 1], [1100, 3, 0.4]] });
      }
    },
    hush(d, t, o) {
      hiss(d, t, 0.16, 0.6 * lv(o), 3000, 1500, 1.1);
    },
    hoot(d, t, o) {
      const f = hz(degree(o.deg || 5, night()) + 12);
      tone(d, t, 'sine', [[0, f * 0.92], [0.06, f], [0.2, f * 0.97]], [[0.03, 0.13 * lv(o)], [0.14, 0.1 * lv(o)], [0.22, 0]]);
    }
  });

  /* ---------- hooks ---------- */
  M.steps.push(dt => {
    for (const [id, q] of going) {
      q.t += dt;
      if (q.t < q.secs) q.step(q.t / q.secs, q.t);
      else {
        going.delete(id);
        if (q.end) q.end();
      }
    }
    stepCows(dt);
    stepLick(dt);
    stepPlaces(dt);
  });
  M.skies.push(far);
  M.clears.push(() => {
    for (const [id, q] of going) {
      going.delete(id);
      if (q.end) q.end();
    }
    putts.length = eyes.length = moos.length = 0;
    prince = cough = null;
  });
  V.join('water', water);
  V.join('front', drawLick);
  M.inOrder();
  Object.assign(M, { licked, PLACES });
})(typeof window !== 'undefined' ? window : globalThis);
