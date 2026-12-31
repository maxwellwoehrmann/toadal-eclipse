/* Toadal Eclipse: the hats, being touched.
   There are eighteen of them, each one worked for, and all but one have something to say about it, in their own way and mostly
   without words. They are drawn by hats.js. While nobody is playing with them they are one picture, painted once (drawToad); while
   somebody is, they come apart, and are thrown about by whichever is underneath. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    M = TE.answers,
    { HATS, HAT_TALL, at: whereOn } = TE.toads,
    { oval, TAU } = TE.draw,
    { tone, hiss, hz, degree } = A.kit,
    { INK, lv, unit } = M,
    { clamp, rnd, soft, ramp, ringing } = M.sums,
    F = M.face;
  const night = () => A.state.night > 0.5;

  /* ---------- where they sit ---------- */
  // As in drawToad: from the top of the head upwards, and a goldfish bowl goes on first.
  const crownOf = id => whereOn(id, 'hat').y,
    stackOf = q => TE.toads.stackOf(q.hats),
    tall = h => HAT_TALL[h] || 24;
  function hatAt(q, dx, dy) {
    const list = stackOf(q),
      crown = whereOn(q.id, 'hat');
    if (!list.length || Math.abs(dx - crown.x) > 44) return -1;
    let y = crown.y + 5;
    if (dy > y) return -1;
    for (let i = 0; i < list.length; i++) {
      y -= tall(list[i]);
      if (dy > y || i === list.length - 1) return dy > y - 18 ? i : -1;
    }
    return -1;
  }
  let worn = '', // what the rest of this is about
    hats = []; // one for each: { id, t (since it was tapped, or -1), d, y, v, ... }
  function sync(q) {
    const list = stackOf(q),
      key = list.join() + q.id;
    if (key === worn) return;
    worn = key;
    hats = list.map(id => ({ id, t: -1, d: 1, y: 0, v: 0, x: 0, turn: 0, flat: 0, m: {} }));
  }
  const moving = () =>
    hats.some(h => h.t >= 0 || h.pull || h.back || Math.abs(h.y) > 0.2 || Math.abs(h.x) > 0.3 || Math.abs(h.v) > 1 || h.flat > 0.01);

  /* ---------- what each of them does ---------- */
  // time: how long it takes. at(t, h): where it is by then, in the toad's own units; y goes up when it is negative. cue: things
  // that happen on the way. let: where it goes on from when somebody has pulled it and let go, which is mostly the landing.
  // calm: how it goes when nothing is to jump about; without it, they keep whatever they do that is not jumping.
  const jump = (t, T, high) => (t < 0 || t > T ? 0 : -4 * high * (t / T) * (1 - t / T));
  const HAT = {
    // As a leaf would.
    leaf: {
      time: 1,
      let: 0.95,
      at: (t, h) => {
        const over = Math.cos(soft(t) * TAU);
        return {
          y: -30 * Math.sin(t * Math.PI),
          x: h.d * 13 * Math.sin(t * TAU),
          turn: h.d * 0.4 * Math.sin(t * TAU),
          sy: over < 0 ? Math.min(over, -0.14) : Math.max(over, 0.14),
          mid: -6
        };
      },
      calm: (t, h) => ({ turn: h.d * 0.24 * Math.sin(t * Math.PI), mid: -6 }),
      cue: [[0, () => A.sfx('rustle', {})]]
    },
    // Up on its elastic, and back.
    party: {
      time: 0.75,
      let: 0.38,
      at: t => {
        const k = t < 0.24 ? 1 - Math.pow(1 - t / 0.24, 3) : t < 0.32 ? 1 : 1 - Math.pow((t - 0.32) / 0.06, 2),
          y = t < 0.38 ? -52 * k : 0;
        return {
          y,
          elastic: y < -2,
          sy: 1 + (t < 0.32 ? 0.14 * k : -0.4 * ringing(t - 0.38, 24, 9)),
          sx: 1 - (t < 0.32 ? 0.1 * k : -0.3 * ringing(t - 0.38, 24, 9))
        };
      },
      calm: t => ({ y: -15 * Math.pow(Math.sin((t / 0.75) * Math.PI), 2), elastic: true }),
      cue: [
        [0, () => A.sfx('elastic', {})],
        [0.38, h => (land(h, 1), A.sfx('toot', {}))]
      ]
    },
    // It is heavier than it looks.
    cone: {
      time: 1,
      at: (t, h) => {
        const a = h.d * 0.5 * ringing(t, 13, 2.8);
        return { turn: a, foot: a > 0 ? 28 : -28 };
      },
      cue: [
        [0, () => A.sfx('bonk', {})],
        [0.24, () => A.sfx('bonk', { level: 0.45 })],
        [0.48, () => A.sfx('bonk', { level: 0.2 })]
      ]
    },
    golf: {
      time: 0.86,
      let: 0.4,
      at: (t, h) => ({
        y: t < 0.4 ? jump(t, 0.4, 62) : t < 0.66 ? jump(t - 0.4, 0.26, 26) : jump(t - 0.66, 0.14, 8),
        turn: h.d * soft(t / 0.7) * TAU,
        mid: -13
      }),
      calm: (t, h) => ({
        x: h.d * 7 * Math.pow(Math.sin((t / 0.86) * Math.PI), 2),
        turn: h.d * 0.55 * Math.pow(Math.sin((t / 0.86) * Math.PI), 2),
        mid: -13
      }),
      cue: [
        [0, () => A.sfx('tock', { level: 0.6 })],
        [0.4, h => V.calm || (land(h, 0.8), A.sfx('tock', {}))],
        [0.66, h => V.calm || (land(h, 0.4), A.sfx('tock', { level: 0.6 }))],
        [0.8, () => V.calm || A.sfx('tock', { level: 0.35 })]
      ]
    },
    // Once round your head, and sits down again, as if nothing had happened.
    toucan: {
      time: 1.35,
      gone: true,
      at: (t, h) => {
        const k = soft(t / 1.35),
          a = k * TAU,
          lift = Math.sin(k * Math.PI);
        return {
          x: h.d * 88 * Math.sin(a),
          y: 27 * (1 - Math.cos(a)) - 26 * Math.sin(clamp(k * 3, 0, 1) * Math.PI * 0.5) * (1 - ramp(k, 0.8, 1)),
          sx: (h.d * Math.cos(a) >= 0 ? 1 : -1) * (1 + 0.14 * lift),
          sy: 1 + 0.14 * lift,
          turn: -0.12 * h.d * Math.sin(a * 2),
          fly: lift > 0.04 ? t : 0
        };
      },
      cue: [
        [0, () => A.sfx('flap', {})],
        [1.33, h => land(h, 0.5)]
      ]
    },
    // Over your eyes. You wait.
    cowboy: {
      time: 1.25,
      let: 1.2,
      at: (t, h) => {
        const k = t < 0.94 ? ramp(t, 0, 0.13) : 1 - ramp(t, 0.94, 1.08);
        return {
          y: 27 * k - 9 * Math.sin(clamp((t - 0.94) / 0.28, 0, 1) * Math.PI),
          turn: h.d * -0.1 * k,
          sx: 1 + 0.16 * k,
          sy: 1 - 0.06 * k,
          dark: k > 0.5
        };
      },
      calm(t, h) {
        const k = ramp(t, 0, 0.45) * (1 - ramp(t, 0.85, 1.25));
        return { y: 27 * k, turn: h.d * -0.1 * k, sx: 1 + 0.16 * k, dark: k > 0.6 };
      },
      cue: [
        [0.08, () => A.sfx('flump', {})],
        [0.92, () => A.sfx('phew', {})],
        [1.22, h => land(h, 0.5)]
      ]
    },
    crown: {
      time: 1.1,
      let: 0.44,
      at: (t, h) => ({ y: jump(t, 0.44, 62), turn: t < 0.44 ? h.d * (t / 0.44) * TAU : 0, mid: -14, glint: t > 0.44 ? (t - 0.44) / 0.6 : 0 }),
      cue: [
        [0, () => A.sfx('whip', {})],
        [0.44, h => (land(h, 1), A.sfx('ting', {}))]
      ]
    },
    // Only the bobble.
    bobble: {
      time: 1.4,
      at: (t, h) => ({ o: { x: h.d * 27 * ringing(t, 15, 2.5), y: 11 * Math.abs(ringing(t, 15, 2.5)) } }),
      cue: [[0, () => A.sfx('boing', {})]]
    },
    // Properly, for once.
    raincloud: {
      time: 1.5,
      at: t => ({
        y: -7 * soft(t / 0.15) * (1 - ramp(t, 1.2, 1.5)),
        sy: 1 - 0.2 * ringing(t, 16, 5),
        sx: 1 + 0.12 * ringing(t, 16, 5),
        rain: t > 0.12 && t < 1.15
      }),
      cue: [[0.1, () => A.sfx('shower', {})]]
    },
    // A flick of the finger, and it takes off by itself, has a look round, and comes down again. You did not see that.
    propeller: {
      time: 1.7,
      at: t => ({ y: -34 * soft(t / 0.35) * (1 - ramp(t, 1.15, 1.5)) - 3 * Math.sin(t * 13) * ramp(t, 0.3, 0.5) * (1 - ramp(t, 1.1, 1.3)), turn: 0.09 * Math.sin(t * 8) * (1 - ramp(t, 1.2, 1.5)), o: TE.propeller.ALL }),
      calm: () => ({ o: TE.propeller.ALL }),
      cue: [
        [0, () => (TE.propeller.kick(6), A.sfx('whirr', {}))],
        [1.5, h => V.calm || (land(h, 0.6), A.sfx('tock', { level: 0.5 }))]
      ]
    },
    mushroom: {
      time: 0.5,
      at: t => ({ y: jump(t, 0.26, 20), sy: 1 - 0.25 * ringing(t, 22, 8), sx: 1 + 0.18 * ringing(t, 22, 8) }),
      cue: [
        [0, h => (spores(h), A.sfx('puff', { level: 0.6 }))],
        [0.26, h => land(h, 0.5)],
        [0.42, () => F.act !== 'licked' && (F.do('sneeze'), A.sfx('sniff', {}))]
      ]
    },
    // In. And after a while, one eye. And after another while, the other.
    snail: {
      time: 3.9,
      at: t => ({
        o: {
          hide: soft(t / 0.14) * (1 - ramp(t, 2.5, 3.1)),
          eyes: [ramp(t, 3.35, 3.6), ramp(t, 2.95, 3.2)].map(k => Math.max(k, 1 - soft(t / 0.1)))
        },
        sq: 0.1 * ringing(t, 20, 6)
      }),
      cue: [
        [0, () => A.sfx('hide', {})],
        [2.95, () => A.sfx('pop', { n: 0, level: 0.6 })],
        [3.35, () => A.sfx('pop', { n: 1, level: 0.6 })]
      ]
    },
    // There was still some in it.
    boot: {
      time: 0.95,
      at: (t, h) => ({
        y: -20 * soft(t / 0.14) * (1 - ramp(t, 0.62, 0.76)),
        turn: h.d * 0.24 * soft(t / 0.16) * (1 - ramp(t, 0.58, 0.76)),
        pour: t > 0.12 && t < 0.56
      }),
      cue: [
        [0.08, () => A.sfx('glug', {})],
        [0.76, h => land(h, 0.8)]
      ]
    },
    toad: {
      time: 0.75,
      let: 0.36,
      at: t => ({ y: jump(t, 0.36, 40) + jump(t - 0.36, 0.2, 11), sy: 1 - 0.2 * ringing(t - 0.36, 22, 8), sx: 1 + 0.14 * ringing(t - 0.36, 22, 8) }),
      cue: [
        [0, () => A.sfx('sing', { id: 'common', deg: 7, level: 0.6 })],
        [0.36, h => land(h, 0.4)],
        [0.4, h => higher(h)]
      ]
    },
    pot: {
      time: 1.5,
      let: 0.34,
      at: t => ({ y: jump(t, 0.34, 34), o: { nod: 0.75 * ringing(t - 0.3, 12, 2.8) } }),
      cue: [
        [0, () => A.sfx('whip', { level: 0.6 })],
        [0.34, h => (land(h, 1), A.sfx('clonk', {}))]
      ]
    },
    // It comes up by itself, and there is something under it.
    top: {
      time: 1.35,
      let: 1.12,
      at: t => ({
        y: -46 * soft(t / 0.26) * (1 - ramp(t, 1, 1.12)),
        turn: 0.06 * Math.sin(t * 9) * soft(t / 0.2) * (1 - ramp(t, 0.8, 1)),
        under: t > 0.1 && t < 1.05
      }),
      calm: t => ({ y: -40 * ramp(t, 0, 0.5) * (1 - ramp(t, 0.8, 1.3)), under: t > 0.1 && t < 1.2 }),
      cue: [
        [0, () => A.sfx('voila', {})],
        [0.3, h => trick(h)],
        [1.12, h => (land(h, 0.8), A.sfx('tock', { level: 0.5 }))]
      ]
    },
    bowl: { time: 0.9, at: (t, h) => ({ turn: h.d * 0.07 * ringing(t, 12, 3.4), foot: 0 }), cue: [[0, () => A.sfx('glass', { deg: 8 })]] },
    fly: null // It is allowed.
  };
  // Something comes down on your head.
  function land(h, k) {
    if (V.calm) return;
    h.flat = 0.22 * k;
    V.hero.sqv += 5 * k;
  }
  function tapHat(i, d, shy) {
    const q = V.hero;
    sync(q);
    const h = hats[i];
    if (!h || !HAT[h.id]) return; // the fly
    if ((h.t >= 0 && h.t < Math.min(0.42, HAT[h.id].time)) || h.pull) return; // it is in the air
    if (!shy) TE.game.emit('pet', q, 'hat');
    if (h.id === 'snail' && h.t >= 0)
      h.t = Math.min(h.t, 0.14); // he stays in for a bit longer
    else h.t = 0;
    h.d = d;
    h.done = 0;
    const rider = V.toads.find(o => o.on === q);
    if (rider && !V.calm) V.after(0.05, () => V.hop(rider, 0.55)); // whoever is sitting on all this goes up as well
    if (h.id === 'bowl') fish();
    else if (F.act !== 'licked') F.do('watch');
  }
  // They all jump when you do.
  function hop(k) {
    const q = V.hero;
    if (!q || !q.hats.length || V.calm) return;
    sync(q);
    hats.forEach((h, i) => {
      if (h.id !== 'fly' && h.id !== 'bowl') h.v = -(330 + 90 * i) * k;
    });
  }
  // Holding on to one. It comes a little way, and then it is out of your hand. ax, ay: how far, in your own units.
  function pull(i, ax, ay) {
    const h = hats[i],
      d = Math.hypot(ax, ay),
      most = (V.U * 0.12) / unit(V.hero);
    if (!h || !HAT[h.id]) return d < 40; // that one stays where it is
    if (!h.pull && d < 9) return true;
    if (d > most * 1.7) {
      letGo(i);
      return false;
    }
    if (!h.pull) {
      A.sfx('elastic', { level: 0.6 });
      h.t = -1;
      F.do('watch');
    }
    const L = most * (1 - Math.exp(-d / most));
    h.pull = { x: (ax / d) * L, y: Math.min(h.id === 'bowl' ? 0 : 14, (ay / d) * L) };
    return true;
  }
  function letGo(i) {
    const h = hats[i];
    if (!h || !h.pull) return;
    h.back = { ...h.pull, t: 0 };
    h.pull = null;
  }
  const GRAVITY = 2500;
  function stepHats(dt) {
    const q = V.hero;
    sync(q);
    if (!hats.length) return;
    let floor = 0, // how far the one below has gone
      aside = 0,
      fast = 0,
      still = true,
      eye = null;
    hats.forEach((h, i) => {
      const P = HAT[h.id];
      h.flat += (0 - h.flat) * Math.min(1, dt * 14);
      if (!P) return; // whatever goes on underneath
      if (h.back && (h.back.t += dt) > 0.11) {
        h.back = null;
        land(h, 1);
        const from = P.let || 0;
        h.done = P.cue.filter(q => q[0] < from).length;
        h.t = V.calm && from ? P.time : from; // in Calm it has landed, and that is that
      }
      let y = 0,
        m = {};
      if (h.pull || h.back) {
        const k = h.back ? 1 - Math.pow(h.back.t / 0.11, 2) : 1,
          p = h.pull || h.back;
        m = { x: p.x * k, y: p.y * k, turn: p.x * k * 0.006, elastic: h.id === 'party' };
        y = m.y;
      } else if (h.t >= 0) {
        const was = h.t;
        h.t += dt;
        for (; h.done < P.cue.length && P.cue[h.done][0] <= h.t; h.done++) P.cue[h.done][1](h);
        if (h.t >= P.time) h.t = -1;
        else {
          m = V.calm && P.calm ? P.calm(h.t, h) : P.at(h.t, h);
          if (V.calm && !P.calm)
            m = {
              o: m.o,
              rain: m.rain,
              pour: m.pour,
              glint: m.glint,
              fly: h.t < 0.5 ? m.fly : 0,
              turn: h.id === 'cone' ? m.turn * 0.4 : 0,
              foot: m.foot
            };
          y = m.y || 0;
          effects(q, h, m, was);
        }
      }
      // thrown up by whatever is below, and down again in its own time
      h.v += GRAVITY * dt;
      h.y += h.v * dt;
      const apart = floor - h.y > 2.5;
      if (h.y > floor) {
        if (h.apart && !h.pull && h.t < 0) {
          h.flat = 0.16;
          q.sqv += 1.5;
          A.sfx('tock', { level: 0.3, n: i });
        }
        h.y = floor;
        h.v = Math.min(fast, 0);
      }
      h.apart = apart;
      h.x += (aside - h.x) * Math.min(1, dt * 16);
      m.y = (m.y || 0) + h.y;
      h.m = m;
      // where the next one can sit: on top of this one, or lower, if this one has gone for a turn
      const gone = P.gone && !V.calm && h.t > 0.1,
        top = gone ? Math.min(floor + tall(h.id) * ramp(h.t, 0.1, 0.3) * (1 - ramp(h.t, 1.1, 1.3)), tall(h.id)) : h.y + y,
        speed = (top - (h.top || 0)) / Math.max(dt, 0.001);
      h.top = floor = top;
      if (!gone) aside = h.x + (m.x || 0);
      fast = clamp(speed, -900, 900);
      if (h.t >= 0 || h.pull) {
        still = false;
        eye = eye || { x: m.x || 0, y: crownOf(q.id) - 40 + m.y, h };
      }
    });
    // you watch, and it is hard to see what is on your own head
    if (F.act === 'watch') {
      if (still) F.act = '';
      else if (eye)
        F.at = eye.h.id === 'toucan' || eye.h.id === 'crown' || eye.h.pull ? { x: eye.x, y: eye.y } : { x: eye.x * 0.5, y: crownOf(q.id) - 60 };
    }
  }
  // Where something at height y above the ground in your own units is on the screen.
  const onScreen = (q, x, y) => {
    const p = V.place(q),
      k = unit(q);
    return [p.x + x * k, p.y + q.dropY - q.hop + y * k];
  };
  const seat = h => {
    let y = crownOf(V.hero.id);
    for (const o of hats) {
      if (o === h) break;
      y -= tall(o.id);
    }
    return y;
  };
  const bear = act => (F.act === act ? (F.t = 0) : F.act !== 'licked' && F.do(act)); // for as long as it goes on
  function effects(q, h, m, was) {
    const U = V.U,
      base = seat(h) + (m.y || 0);
    if (m.rain || m.pour) {
      const each = m.pour ? 34 : 46,
        n = Math.floor(h.t * each) - Math.floor(was * each);
      for (let i = 0; i < n; i++) {
        const [x, y] = onScreen(q, m.pour ? -h.d * rnd(6, 26) : rnd(-26, 26), base - (m.pour ? 0 : 18)),
          land = onScreen(q, 0, 0)[1] + U * rnd(-0.03, 0.03);
        M.drip(x, y, land, { vx: m.pour ? -h.d * U * rnd(0.01, 0.12) : 0, vy: U * 0.05, s: U * rnd(0.003, m.pour ? 0.006 : 0.0048) });
      }
      bear('soaked');
    }
    if (m.dark) bear('dark');
  }
  function spores(h) {
    const [x, y] = onScreen(V.hero, 0, seat(h) - 20),
      U = V.U;
    for (let i = 0; i < 10; i++)
      M.specks.push({
        x: x + (i - 4.5) * 0.008 * U,
        y,
        vx: (i - 4.5) * 0.05 * U,
        vy: -rnd(0.09, 0.2) * U,
        g: 0.13,
        sway: U * 0.04,
        seed: i,
        t: -i * 0.008,
        life: rnd(1.2, 1.9),
        r: U * rnd(0.003, 0.0052),
        col: '#fff3cf',
        edge: 'rgba(86,18,23,.7)'
      });
  }
  function higher(h) {
    const at = {
      id: 'common',
      get x() {
        return V.hero.x;
      },
      get y() {
        return onScreen(V.hero, 0, seat(h))[1];
      },
      size: unit(V.hero) * 62,
      dropY: 0,
      hop: 0
    };
    V.says = V.says.filter(s => !s.small);
    V.say(at, 'higher', '', 1.1);
    V.says[V.says.length - 1].small = true;
  }
  let trickAt = -99;
  function trick(h) {
    if (V.t - trickAt < 20 || V.noFlies || !TE.game.canLick()) return;
    trickAt = V.t;
    const [x, y] = onScreen(V.hero, 0, seat(h) - 8),
      f = V.newFly('fly', { x, y, grow: 0.2 });
    f.vy = -V.U * 0.5;
    f.vx = V.U * rnd(-0.3, 0.3);
    f.wait = 0.25;
    V.flies.push(f);
  }
  // He was very understanding, and he is still in there.
  let swim = null;
  function fish() {
    swim = { t: 0, d: F.at.x > 0 ? -1 : 1 };
    F.do('watch');
  }

  /* ---------- drawing ---------- */
  // Each hat by itself while they are apart, in the same light as the tower they came out of.
  const stamps = TE.lost.keep(new Map());
  let frame = 0;
  function stamp(h, q, size, z, side) {
    const step = Math.max(24, Math.ceil((size * V.dpr) / 24) * 24),
      k = step / 100,
      key = h.id + '@' + step,
      live = !!h.m.o || h.id === 'propeller' || h.id === 'raincloud' || h.id === 'toucan' || h.id === 'toad' || h.id === 'bowl',
      high = h.id === 'bowl' ? 90 : h.id === 'toad' ? 110 : 84;
    let s = stamps.get(key);
    if (!s) {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(190 * k);
      cv.height = Math.ceil((high + (h.id === 'bowl' ? 90 : 20)) * k);
      if (stamps.size > 24) stamps.clear();
      stamps.set(key, (s = { cv, now: null, n: 0 }));
    }
    const now = live ? frame : TE.light.stamp() || 0;
    if (s.now !== now || s.live !== live) {
      s.now = now;
      s.live = live;
      s.n++;
      const c = s.cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, s.cv.width, s.cv.height);
      c.scale(k, k);
      c.translate(95, high);
      HATS[h.id](c, V.t, h.m.o);
    }
    const pic = TE.light.lit('play' + key, s.cv, z, side, k, { fresh: s.n, tall: true, paper: TE.sheets.any ? 1 : undefined });
    return [pic, high, s.cv.width / k, s.cv.height / k];
  }
  function drawHats(c, q, pose, at, z) {
    frame++;
    const id = q.id,
      k = at.size / 100,
      sq = pose.squash || 0,
      side = V.sideOf(q);
    c.save();
    c.translate(at.x, at.y);
    if (pose.lean) c.transform(1, 0, -pose.lean, 1, 0, 0);
    c.scale(k * (1 + sq * 0.16), k * (1 - sq * 0.2));
    let { x: off, y } = whereOn(id, 'hat'),
      lean = 0; // what the ones below are doing to the ones above
    for (const h of hats) {
      const m = h.m,
        t = tall(h.id),
        mid = m.mid || 0,
        X = (m.x || 0) + h.x + off,
        Y = y + (m.y === undefined ? h.y : m.y);
      c.save();
      c.translate(X, Y);
      if (m.elastic) elastic(c, id, X, Y);
      if (lean) c.rotate(lean);
      if (m.turn) {
        c.translate(m.foot || 0, mid);
        c.rotate(m.turn);
        c.translate(-(m.foot || 0), -mid);
      }
      if (m.under) inside(c);
      const sx = (m.sx === undefined ? 1 : m.sx) * (1 + h.flat * 0.7),
        sy = (m.sy === undefined ? 1 : m.sy) * (1 - h.flat);
      if (sx !== 1 || sy !== 1) {
        c.translate(0, mid);
        c.scale(sx, sy);
        c.translate(0, -mid);
      }
      if (m.fly) wing(c, m.fly, -1);
      const [pic, high, w, hh] = stamp(h, q, at.size, z, side);
      c.drawImage(pic, -95, -high, w, hh);
      if (m.fly) wing(c, m.fly, 1);
      if (m.glint > 0 && !TE.sheets.any) {
        const g = m.glint;
        c.beginPath();
        c.save();
        c.translate(30, -25);
        c.rotate(-0.3 + g * 0.8);
        M.spark(c, 0, 0, 27 * Math.sin(clamp(g, 0, 1) * Math.PI));
        c.restore();
        c.fillStyle = '#fffdf0';
        c.fill();
      }
      c.restore();
      if (m.foot !== undefined && m.turn) {
        // a tower that has been knocked goes with whatever is under it
        off += Math.sin(m.turn) * t;
        lean += m.turn * 0.8;
      }
      y -= t;
    }
    c.restore();
  }
  // From the hat, which is at X, Y, to where your cheeks are.
  function elastic(c, id, X, Y) {
    const { x, y } = whereOn(id, 'cheek');
    for (const [w, col] of [
      [3.4, INK],
      [1.5, '#fff6d6']
    ]) {
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(d * 21, -2);
        c.lineTo(d * x - X, y - Y);
      }
      c.lineWidth = w;
      c.lineCap = 'round';
      c.strokeStyle = col;
      c.stroke();
    }
  }
  // The dark inside of a hat, seen from below.
  function inside(c) {
    if (TE.paperIcons.inside(c)) return;
    oval(c, 0, 3, 24, 5);
    c.fillStyle = '#0d1a1c';
    c.fill();
  }
  function wing(c, t, front) {
    if (TE.paperIcons.wing(c, t, front)) return;
    const a = Math.sin(t * 34) * 0.85;
    c.save();
    c.translate(-14, -26);
    c.rotate(front > 0 ? a - 0.2 : a * 0.8 - 0.75);
    c.beginPath();
    c.moveTo(4, -5);
    c.bezierCurveTo(-10, -16, -32, -14, -42, -2);
    c.bezierCurveTo(-32, 4, -10, 8, 5, 6);
    c.closePath();
    c.fillStyle = front > 0 ? '#3a3546' : '#23202b';
    c.fill();
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = '#16141c';
    c.stroke();
    c.restore();
  }
  // From behind the weed, across your face, and back round the other side.
  function drawFish(c, q, pose, at) {
    if (!swim) return;
    const k = swim.t / 1.7,
      a = k * TAU,
      x = -Math.cos(a) * 34 * swim.d,
      dx = Math.sin(a) * swim.d,
      y = whereOn(q.id, 'face').y - 2 + Math.sin(a * 2) * 6,
      front = k < 0.5,
      s = at.size / 100,
      z = front ? 1 : 0.8;
    c.save();
    c.translate(at.x, at.y);
    c.scale(s, s);
    c.globalAlpha = front ? 1 : clamp(1 - (k - 0.5) * 6, 0, 1);
    c.translate(x, y);
    c.scale((dx >= 0 ? 1 : -1) * z, z);
    const wag = Math.sin(swim.t * 22) * 0.35;
    if (TE.paperIcons.fish(c, wag)) return void c.restore();
    c.lineWidth = 2.6;
    c.lineJoin = 'round';
    c.strokeStyle = '#7a3a05';
    c.fillStyle = '#ff9a2e';
    c.save();
    c.translate(-9, 0);
    c.rotate(wag);
    c.beginPath();
    c.moveTo(2, 0);
    c.quadraticCurveTo(-8, -10, -15, -9);
    c.quadraticCurveTo(-11, 0, -15, 9);
    c.quadraticCurveTo(-8, 10, 2, 0);
    c.closePath();
    c.stroke();
    c.fill();
    c.restore();
    oval(c, 0, 0, 12.5, 8.2);
    c.stroke();
    c.fill();
    oval(c, 2, 3.4, 8, 3.4);
    c.fillStyle = '#ffd59a';
    c.fill();
    oval(c, 6.6, -2, 3, 3);
    c.fillStyle = '#fffdf0';
    c.fill();
    oval(c, 7.4, -2, 1.5, 1.7);
    c.fillStyle = '#17120e';
    c.fill();
    c.restore();
  }

  /* ---------- sounds ---------- */
  Object.assign(A.SFX, {
    bonk(d, t, o) {
      const v = lv(o);
      tone(d, t, 'triangle', [[0, 232], [0.09, 158]], [[0.002, 0.34 * v], [0.05, 0.16 * v], [0.13, 0]]);
      tone(d, t, 'sine', [[0, 520], [0.03, 400]], [[0.001, 0.1 * v], [0.05, 0]]);
      hiss(d, t, 0.02, 0.14 * v, 1500, 800, 1);
    },
    tock(d, t, o) {
      const f = hz(degree(7 + (o.n || 0), night()) + 24),
        v = lv(o);
      tone(d, t, 'triangle', [[0, f * 1.3], [0.015, f]], [[0.001, 0.34 * v], [0.06, 0]]);
      hiss(d, t, 0.012, 0.5 * v, 3000, 1500, 1.4);
    },
    ting(d, t) {
      [1, 2.01, 3.02, 5.3].forEach((k, i) => tone(d, t, 'sine', [[0, hz(degree(7, night()) + 36) * k]], [[0.001, 0.13 / (i + 1)], [1.1 / (i * 0.8 + 1), 0]]));
    },
    clonk(d, t) {
      tone(d, t, 'triangle', [[0, 690], [0.02, 540]], [[0.001, 0.24], [0.16, 0]]);
      tone(d, t, 'sine', [[0, 1370], [0.02, 1290]], [[0.001, 0.1], [0.09, 0]]);
      hiss(d, t, 0.02, 0.15, 2400, 1200, 1);
    },
    whirr(d, t) {
      for (let i = 0, a = 0; i < 26; i++) {
        hiss(d, t + a, 0.03, 0.34 * Math.sin((Math.PI * (i + 2)) / 29), 900 + 34 * i, 500, 1.2); // one for every time a blade comes round
        a += 0.085 - 0.05 * Math.sin((Math.PI * i) / 26);
      }
      tone(d, t, 'triangle', [[0, 150], [0.45, 330], [1.1, 300], [1.5, 170]], [[0.1, 0.05], [0.5, 0.09], [1.1, 0.07], [1.55, 0]]);
    },
    elastic(d, t, o) {
      tone(d, t, 'triangle', [[0, 170], [0.22, 460]], [[0.02, 0.12 * lv(o)], [0.2, 0.09 * lv(o)], [0.26, 0]]);
    },
    toot(d, t) {
      hiss(d, t, 0.02, 0.24, 2600, 900, 0.9);
      tone(d, t + 0.05, 'sawtooth', [[0, 392], [0.05, 470], [0.2, 440]], [[0.015, 0.3], [0.15, 0.27], [0.22, 0]], { type: 'bandpass', q: 1.6, f: 1100 });
    },
    flap(d, t) {
      for (let i = 0; i < 9; i++) hiss(d, t + 0.05 + i * 0.13, 0.09, 0.85 * (1 - i * 0.05), 620, 300, 0.9);
    },
    flump(d, t) {
      hiss(d, t, 0.1, 0.8, 900, 320, 0.8);
      tone(d, t, 'sine', [[0, 170], [0.08, 80]], [[0.004, 0.24], [0.11, 0]]);
    },
    phew(d, t) {
      hiss(d, t, 0.24, 0.85, 700, 2100, 1.4);
    },
    whip(d, t, o) {
      hiss(d, t, 0.2, 0.9 * lv(o), 500, 2600, 1.6);
      tone(d, t, 'sine', [[0, 260], [0.16, 900]], [[0.02, 0.05 * lv(o)], [0.17, 0]]);
    },
    boing(d, t) {
      tone(d, t, 'triangle', [[0, 180], [0.05, 330], [0.12, 215], [0.2, 300], [0.29, 225], [0.4, 262]], [[0.006, 0.2], [0.2, 0.1], [0.46, 0]]);
    },
    shower(d, t) {
      hiss(d, t, 1.15, 0.15, 3400, 2300, 0.5);
      for (let i = 0; i < 12; i++) {
        const f = rnd(1200, 2600);
        tone(d, t + 0.05 + i * 0.085 + rnd(0, 0.03), 'sine', [[0, f], [0.03, f * 1.6]], [[0.002, 0.05], [0.045, 0]]);
      }
    },
    glug(d, t) {
      [0, 0.12, 0.23, 0.33, 0.42].forEach((a, i) => tone(d, t + a, 'sine', [[0, 190 + i * 24], [0.07, 420 + i * 40]], [[0.008, 0.2], [0.09, 0]]));
      hiss(d, t, 0.5, 0.07, 1200, 700, 0.8);
    },
    hide(d, t) {
      hiss(d, t, 0.08, 0.1, 1600, 500, 1.8);
      tone(d, t, 'sine', [[0, 620], [0.09, 190]], [[0.004, 0.13], [0.11, 0]]);
    },
    // Something is about to come out of a hat.
    voila(d, t) {
      [0, 2, 4, 5].forEach((n, i) => tone(d, t + i * 0.055, 'triangle', [[0, hz(degree(5 + n, night()) + 24)]], [[0.004, 0.1], [i > 2 ? 0.34 : 0.1, 0]]));
    }
  });

  /* ---------- hooks ---------- */
  M.steps.push(dt => {
    if (!V.hero) return;
    stepHats(dt);
    if (!swim) return;
    if ((swim.t += dt) > 1.7) {
      swim = null;
      if (F.act === 'watch') F.act = '';
      return;
    }
    // you watch it go by
    F.at = { x: -Math.cos((swim.t / 1.7) * TAU) * 34 * swim.d, y: -62 };
    if (F.act !== 'watch' && F.act !== 'glass') F.do('watch');
  });
  V.join('pose', (q, p) => {
    if (q.hero && moving()) p.hats = []; // they are drawn below
  });
  V.join('worn', (c, q, pose, at, z) => {
    if (!q.hero) return;
    drawFish(c, q, pose, at);
    if (moving()) drawHats(c, q, pose, at, z);
  });
  M.hats = { at: hatAt, tap: tapHat, pull, let: letGo, hop, fish };
})(typeof window !== 'undefined' ? window : globalThis);
