/* Toadal Eclipse: the answers.
   Whatever you tap, answers. One tap does two things: your tongue still has the fly, if there is one, and whatever is under your
   finger feels it as well. If a fly was had, it only moves, without words and at half the noise. Otherwise the tongue goes and
   touches it, and it answers when it is touched. Nothing here is worth anything, nothing waits in a queue, and all of it can be
   done again at once. And the toads have a note each, and remember what you play on them.
   Here are the rule, the sky, the house, the trees, Susan and the tune. The far bank and the other ponds are in answers-far.js, your
   own face is in answers-you.js, and your hats are in answers-hats.js. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    B = TE.backdrop,
    { oval, smooth, mix, alpha, seeded, TAU } = TE.draw,
    { tone, hiss, rattle, hz, degree, VOICES } = A.kit,
    { at: whereOn } = TE.toads;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    soft = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
    ramp = (t, a, b) => soft((t - a) / (b - a)),
    ringing = (t, fast, fade) => (t < 0 ? 0 : Math.exp(-fade * t) * Math.sin(fast * t)), // a knock, dying away
    INK = '#0d3a35';
  const G = () => TE.game,
    st = () => TE.game.state,
    pond = () => TE.game.state.pond,
    bank = () => V.hz * V.H, // where the water starts
    light = () => V.bg.light(),
    pan = x => clamp((x / V.W) * 1.4 - 0.7, -0.8, 0.8),
    once = (id, text) => TE.main.once(id) && TE.main.voice(text, { p: 3 });
  const night = () => A.state.night > 0.5;

  /* ---------- the rule ---------- */
  // Everything that can answer, nearest first. at(x, y): what is there, if anything. say(what, shy, x, y): it answers.
  const THINGS = [];
  const busy = () => V.only || V.leaving || V.noHero || (TE.finale && TE.finale.on);
  // Somebody catching flies in front of the cow means the flies. She moves every time, but she is not heard every time.
  const heardAt = {};
  let mute = false;
  const sfx = (name, o) => mute || A.sfx(name, o);
  function shyly(id, gap, fn) {
    mute = V.t - (heardAt[id] === undefined ? -9 : heardAt[id]) < gap;
    if (!mute) heardAt[id] = V.t;
    fn();
    mute = false;
  }
  function poke(x, y, caught) {
    if (busy()) return false;
    if (caught) {
      const q = V.toadAt(x, y);
      if (q) {
        V.after(0.06, () => shyly('toad', 0.3, () => feel(q, x, y)));
        return true;
      }
    }
    for (const thing of THINGS) {
      const what = thing.at(x, y);
      if (!what) continue;
      if (caught) V.after(0.06, () => shyly(thing.id, 1.4, () => thing.say(what, true, x, y)));
      else touch(x, y, () => thing.say(what, false, x, y));
      return true;
    }
    return false;
  }
  // The tongue goes there, and that is when it answers. If you have no tongue, you point.
  function touch(x, y, fn) {
    if (!G().canLick()) return V.after(0.06, fn);
    V.shoot(
      V.hero,
      { x, y, dead: true },
      {
        onHit() {
          V.smack(x, y, V.U * 0.013);
          fn();
        }
      }
    );
  }
  // Somebody who was behind a fly.
  function feel(q, x, y) {
    if (q.hero) return M.you && M.you(q, x, y, true);
    if (q.up || q.away || q.dropY) return;
    q.happy = Math.max(q.happy || 0, 0.26);
    q.sqv += 5;
    note(q, 'voice', true);
    sfx('sing', { id: q.id, deg: q.deg, level: 0.5, pan: q.u * 1.4 - 0.7 });
  }
  // How often the same thing has been poked in the last few seconds.
  const pokes = {};
  function times(id, secs) {
    const list = (pokes[id] = (pokes[id] || []).filter(t => V.t - t < secs && t <= V.t));
    list.push(V.t);
    return list.length;
  }

  /* ---------- small things that fall, float and fade ---------- */
  const drops = [], // water: { x, y, vx, vy, land, s }
    leaves = [],
    rings = [], // of smoke
    streaks = [], // stars on their way down
    sunk = [], // and where they went
    specks = []; // snow, spores, pebbles
  const drip = (x, y, land, o = {}) => drops.length < 70 && drops.push({ x, y, vx: 0, vy: 0, s: V.U * 0.0038, t: 0, land, ...o });
  // Everybody watches something for a moment. Whatever it is needs an x and a y.
  let seen = null;
  function watch(what, secs) {
    if (V.lookAt && V.lookAt !== seen) return; // somebody more important is about
    seen = V.lookAt = what;
    seen.till = V.t + secs;
  }
  function stepSmall(dt) {
    const U = V.U,
      keep = (list, fn) => {
        let n = 0;
        for (const q of list) if (((q.t += dt), q.t < 0 || fn(q))) list[n++] = q;
        list.length = n;
      };
    if (seen) {
      if (V.t > seen.till || V.lookAt !== seen) {
        if (V.lookAt === seen) V.lookAt = null;
        seen = null;
      } else for (const q of V.toads) q.thinkIn = Math.min(q.thinkIn || 0, 0.08);
    }
    keep(drops, d => {
      d.vy += U * 1.9 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.y < d.land) return true;
      if (!d.dry) V.ripple(d.x, d.land, d.s * 3.4);
      if (d.plink) A.sfx('plink', { pan: pan(d.x) });
      return false;
    });
    keep(leaves, f => {
      const k = f.t / 1.9;
      if (k < 1) {
        const w = k * 10 + f.seed;
        f.y = lerp(f.y0, f.land, k + 0.045 * Math.sin(k * 4 * Math.PI) * (1 - k));
        f.x = f.x0 + (Math.sin(w) - Math.sin(f.seed)) * U * 0.03 * (1 - k * k) + f.go * k;
        f.turn = Math.cos(w) * 0.9;
        f.show = Math.cos(k * 7 + f.seed);
      } else if (!f.down) {
        f.down = true;
        V.ripple(f.x, f.land, U * 0.03);
        A.sfx('plink', { pan: pan(f.x), low: true });
        if (f.said) once('leaf', 'A leaf has landed on the water. Everybody watched.');
      } else f.x += f.side * U * 0.006 * dt;
      return f.t < 6;
    });
    keep(rings, r => ((r.y -= U * (0.1 - 0.045 * r.t) * dt), (r.x += U * 0.014 * dt), r.t < 1.4));
    keep(streaks, s => s.t < 0.42);
    keep(sunk, s => {
      if (!s.wet) {
        s.wet = true;
        V.ripple(s.x, s.y, U * 0.03);
        A.sfx('plink', { pan: pan(s.x) });
      }
      return s.t < 10.8;
    });
    keep(specks, p => {
      if (p.g) p.vy += U * p.g * dt;
      p.x += (p.vx + (p.sway ? Math.sin(p.t * 3 + p.seed) * p.sway : 0)) * dt;
      p.y += p.vy * dt;
      if (p.land && p.y > p.land) {
        if (p.wet) V.ripple(p.x, p.land, U * 0.014);
        if (p.plink) A.sfx('plink', { pan: pan(p.x), low: true });
        return false;
      }
      return p.t < p.life;
    });
  }
  function drawDrop(c, d) {
    const st = clamp(Math.abs(d.vy) / (V.U * 0.5), 0, 1) * 0.6,
      s = d.s;
    if (TE.paperPond.drop(c, d.x, d.y, s, st, d.col)) return;
    oval(c, d.x, d.y, s * (1 - st * 0.35) + 0.9, s * (1 + st) + 0.9);
    c.fillStyle = 'rgba(18,74,78,.7)';
    c.fill();
    oval(c, d.x, d.y, s * (1 - st * 0.35), s * (1 + st));
    c.fillStyle = d.col || '#d9f5ea';
    c.fill();
  }
  function drawLeaf(c, f) {
    const z = V.U * 0.0165,
      k = f.down ? clamp((6 - f.t) / 1.2, 0, 1) : clamp(f.t * 9, 0.3, 1);
    c.save();
    c.globalAlpha = f.down ? k : 1;
    c.translate(f.x, f.down ? f.land + Math.sin(f.t * 1.7) * z * 0.08 : f.y);
    if (f.down) c.scale(k, 0.42 * k);
    c.rotate(f.down ? 0.4 * f.side : f.turn);
    if (!f.down) c.scale(k, k * (0.35 + 0.65 * Math.abs(f.show)));
    if (TE.paperPond.fallen(c, z, f)) return c.restore();
    c.beginPath();
    c.moveTo(-z * 1.25, 0);
    c.quadraticCurveTo(-z * 0.2, -z * 1.05, z * 1.15, 0);
    c.quadraticCurveTo(-z * 0.2, z * 1.05, -z * 1.25, 0);
    c.closePath();
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = Math.max(2, z * 0.34);
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = f.show < 0 && !f.down ? f.back : f.col;
    c.fill();
    c.beginPath();
    c.moveTo(-z * 1.7, 0);
    c.lineTo(z * 0.6, 0);
    c.lineWidth = Math.max(1, z * 0.14);
    c.stroke();
    c.restore();
  }
  function drawSmall(c, W, H, U) {
    for (const r of rings)
      if (r.t > 0) {
        const k = r.t / 1.4,
          R = U * lerp(0.009, 0.026, Math.sqrt(k));
        if (TE.paperPond.smoke(c, r.x, r.y, R, k)) continue;
        oval(c, r.x, r.y, R, R * 0.5);
        c.lineWidth = U * 0.0075 * (1 - k) + 0.8;
        c.strokeStyle = `rgba(236,244,236,${0.75 * (1 - k)})`;
        c.stroke();
      }
    for (const p of specks)
      if (p.t > 0) {
        c.globalAlpha = clamp((p.life - p.t) * 3, 0, 1);
        oval(c, p.x, p.y, p.r + (p.edge ? 1 : 0), p.r * (p.flat || 1) + (p.edge ? 1 : 0));
        c.fillStyle = p.edge || p.col;
        c.fill();
        if (p.edge) {
          oval(c, p.x, p.y, p.r, p.r * (p.flat || 1));
          c.fillStyle = p.col;
          c.fill();
        }
      }
    c.globalAlpha = 1;
    for (const f of leaves) if (!f.down) drawLeaf(c, f);
    for (const d of drops) if (d.t > 0) drawDrop(c, d);
    drawNotes(c, W, H, U);
  }

  /* ---------- the house at the bottom of the garden ---------- */
  // Each window is a switch. The chimney is a chimney.
  const T = B.touched,
    lampOn = i => (T.lamps[i] === undefined ? light().night > 0.3 || light().dusk > 0.4 : !!T.lamps[i]),
    house = () => TE.paperPond.house(V) || { x: V.W * 0.2, y: bank() - V.U * 0.02, s: V.U * 0.14 };
  let back = null, // somebody is on their way to put a light back on
    face = null, // and has a look out
    dark = null; // whether it was night the last time we looked
  function lamp(i, on) {
    T.lamps[i] = on ? 1 : 0;
    T.still++;
    sfx('switch', { on, pan: -0.4 });
  }
  THINGS.push({
    id: 'house',
    at(x, y) {
      if (pond() !== 'garden') return null;
      if (TE.paperPond.now) return TE.paperPond.window(x, y);
      const { x: X, y: Y, s } = house(),
        dx = (x - X) / s,
        dy = (y - Y) / s;
      if (dy > 0.04 || Math.abs(dx) > 0.72) return null;
      if (dx > 0.12 && dx < 0.5 && dy < -0.72 && dy > -1.5) return { smoke: true };
      return dy > -1.06 && Math.abs(dx) < 0.72 * (1.3 + dy) + 0.06 ? { win: dx < 0 ? 0 : 1 } : null;
    },
    say(w, shy) {
      const { x, y, s } = house();
      if (w.smoke || shy) {
        rings.length = Math.min(rings.length, 6);
        for (let i = 0; i < (shy ? 1 : 3); i++) rings.push({ x: x + s * 0.29, y: y - s * 1.1, t: -i * 0.3 });
        return sfx('puff', { n: shy ? 1 : 3, level: shy ? 0.5 : 1, pan: -0.4 });
      }
      lamp(w.win, !lampOn(w.win));
      face = null;
      back = !lampOn(0) && !lampOn(1) && light().night > 0.3 ? { t: 0, i: 1 - w.win } : null;
    }
  });
  function stepHouse(dt) {
    if (dark !== G().derived.night) {
      dark = G().derived.night;
      if (T.lamps.length) T.still++;
      T.lamps.length = 0; // another time of day, and they see to it themselves
    }
    if (back && (back.t += dt) > 3) {
      lamp(back.i, true);
      face = { i: back.i, t: 0 };
      back = null;
      once('lamp', 'Somebody has put it back on.');
    }
    if (face && (face.t += dt) > 2.4) face = null;
  }
  // They come to the window, look at the pond, and go.
  function drawFace(c) {
    if (!face || pond() !== 'garden') return;
    const { x, y, s } = house(),
      z = s * 0.2,
      X = x + s * (face.i ? 0.1 : -0.28),
      Y = y - s * 0.42,
      k = soft(clamp((face.t - 0.25) / 0.35, 0, 1)) * (1 - soft(clamp((face.t - 1.8) / 0.4, 0, 1)));
    if (TE.paperPond.look(c, face.i, k)) return;
    c.save();
    c.beginPath();
    c.rect(X, Y, z, z);
    c.clip();
    c.fillStyle = mix(light().near, '#0b1c22', 0.35);
    c.beginPath();
    c.ellipse(X + z * 0.5, Y + z * (1.75 - 0.6 * k), z * 0.4, z * 0.5, 0, 0, TAU);
    c.ellipse(X + z * 0.5, Y + z * (1.28 - 0.74 * k), z * 0.2, z * 0.25, 0, 0, TAU);
    c.fill();
    c.restore();
  }

  /* ---------- the sky ---------- */
  // In the storm drain there is only as much of it as the end of the tunnel lets in: mouth() in ponds-a.js.
  const skyAt = (x, y) => {
    if (y > bank()) return false;
    if (pond() !== 'drain') return true;
    const up = bank() - V.H * clamp(0.115 + (0.1 * V.U) / V.H, 0.17, 0.2);
    return Math.hypot(x - V.W * 0.54, y - bank()) < Math.hypot(V.W * 0.25, up) + V.U * 0.135;
  };
  const press = []; // the clouds that are being pressed, by number: { t, dry (until when), k (how much of it is left) }
  THINGS.push({
    id: 'cloud',
    at(x, y) {
      if (!skyAt(x, y)) return null;
      const N = V.bg.clouds.length;
      for (let i = N - 1; i >= 0; i--) {
        const [cx, cy, cw] = V.bg.cloudAt(i, V.W, V.H, V.env),
          k = T.clouds[i] ? T.clouds[i][0] : 1;
        if (Math.abs(x - cx) < cw * k + 6 && y > cy - cw * 0.36 * (1 - Math.pow((x - cx) / (cw * 1.1), 2)) - 10 && y < cy + 10) return { i };
      }
      return null;
    },
    say({ i }, shy) {
      const [cx, cy, cw] = V.bg.cloudAt(i, V.W, V.H, V.env),
        old = press[i],
        wrung = times('cloud' + i, 6) >= 4 || (old && old.dry > V.t),
        snow = pond() === 'frozen',
        n = shy ? 4 : pond() === 'desert' ? 1 : V.calm ? 5 : 9;
      press[i] = { t: 0, dry: wrung ? V.t + 25 : 0 };
      sfx('squash', { level: shy ? 0.5 : 1, pan: pan(cx) });
      for (let j = 0; j < n; j++) {
        const x = cx + rnd(-0.72, 0.72) * cw,
          land = V.waterY(rnd(-0.03, 0.17)),
          wait = -0.06 - (j / n) * 0.44;
        if (!skyAt(x, cy)) continue;
        if (snow)
          specks.length < 90 &&
            specks.push({
              x,
              y: cy,
              vx: 0,
              vy: V.U * rnd(0.13, 0.19),
              sway: V.U * 0.03,
              seed: j,
              t: wait,
              life: 4,
              land,
              r: V.U * rnd(0.0024, 0.004),
              col: '#ffffff'
            });
        else drip(x, cy + cw * 0.02, land, { t: wait, s: V.U * rnd(0.003, 0.0044), plink: j % 3 === 0 });
      }
    }
  });
  function stepClouds(dt) {
    press.forEach((p, i) => {
      if (!p) return;
      p.t += dt;
      // down and back, with a little too much on the way back; and smaller for a while once it has been wrung out
      const q = p.t < 0.32 ? Math.sin((p.t / 0.32) * Math.PI) : p.t < 0.6 ? -0.25 * Math.sin(((p.t - 0.32) / 0.28) * Math.PI) : 0,
        want = p.dry > V.t ? 0.7 : 1;
      p.k = lerp(p.k || 1, want, Math.min(1, dt * (want < 1 ? 9 : 0.7)));
      T.clouds[i] = [p.k * (1 + 0.11 * q), p.k * (1 - 0.38 * q)];
      if (p.t > 0.6 && !p.dry && p.k > 0.995) T.clouds[i] = press[i] = null;
      else if (p.dry && p.dry < V.t) p.dry = 0;
    });
  }
  // The nearest star falls. It is back in its place before long.
  // There are more of them when there is no Moon (backdrop.js).
  const starAt = (q, i = V.bg.stars.indexOf(q)) => [q[0] * V.W, q[1] * bank() * (i < 90 ? 0.8 : 0.6)];
  THINGS.push({
    id: 'star',
    at(x, y) {
      if (light().night < 0.5 || y > bank() * 0.76 || !skyAt(x, y)) return null;
      let best = null,
        bd = Math.max(40, V.U * 0.05);
      for (let i = 0; i < (V.moon.gone ? V.bg.stars.length : 90); i++) {
        const q = V.bg.stars[i];
        if (q[4] > V.t) continue;
        const [sx, sy] = starAt(q, i),
          d = Math.hypot(sx - x, sy - y);
        if (d < bd) {
          bd = d;
          best = q;
        }
      }
      return best;
    },
    say(q, shy) {
      const [x, y] = starAt(q),
        d = x > V.W * 0.5 ? -1 : 1;
      sfx('starfall', { deg: Math.round(9 - 5 * q[1]), level: shy ? 0.5 : 1, pan: pan(x) });
      streaks.push({ t: 0, x, y, d, calm: V.calm || shy });
      if (shy) return; // only a wink
      q[4] = V.t + 12;
      once('star', 'You have knocked one down. There are more.');
      if (V.calm) return;
      // it has to be somewhere
      const [X, Y] = open(x + d * V.U * 0.1, 0.1, 0.4);
      if (sunk.length > 2) sunk.shift();
      sunk.push({ x: X, y: Y, t: -0.95 });
    }
  });
  function drawStreaks(c, W, H, U) {
    for (const s of streaks) {
      const k = s.t / 0.42;
      if (TE.paperPond.falls(c, s, U, k)) continue;
      if (s.calm) {
        // no falling about: it only winks, and is gone
        c.beginPath();
        spark(c, s.x, s.y, U * 0.014 * (1 - k));
        c.fillStyle = `rgba(255,251,230,${1 - k})`;
        c.fill();
        continue;
      }
      const at = q => [s.x + s.d * U * 0.068 * q, s.y + U * 0.145 * q * (0.6 + 0.4 * q)],
        a = at(Math.max(0, k - 0.5)),
        b = at(k),
        g = c.createLinearGradient(...a, ...b);
      g.addColorStop(0, 'rgba(255,251,230,0)');
      g.addColorStop(1, `rgba(255,251,230,${1 - Math.pow(k, 4)})`);
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.lineCap = 'round';
      c.lineWidth = Math.max(1.8, U * 0.0054);
      c.strokeStyle = g;
      c.stroke();
      c.beginPath();
      spark(c, ...b, U * 0.016 * (1 - k * k));
      c.fillStyle = '#fffbe6';
      c.fill();
    }
  }
  // Until it is back it lies at the bottom, and goes on shining, a little.
  function drawSunk(c, U) {
    for (const s of sunk)
      if (s.t > 0) {
        const k = Math.min(1, s.t * 1.5, (10.8 - s.t) * 1.2) * (0.72 + 0.28 * Math.sin(s.t * 2.6)),
          r = U * 0.07,
          x = s.x + Math.sin(s.t * 1.9) * U * 0.0016,
          it = TE.paperPond.sunk(c, x, s.y, U, s.t),
          g = c.createRadialGradient(x, s.y, 0, x, s.y, r);
        if (it) continue;
        g.addColorStop(0, `rgba(255,250,214,${0.5 * k})`);
        g.addColorStop(1, 'rgba(255,250,214,0)');
        c.save();
        c.translate(0, s.y * 0.6);
        c.scale(1, 0.4);
        c.fillStyle = g;
        c.fillRect(x - r, s.y - r, r * 2, r * 2);
        c.beginPath();
        spark(c, x, s.y, U * 0.022 * (0.8 + 0.2 * k));
        c.fillStyle = `rgba(255,251,230,${0.85 * k})`;
        c.fill();
        c.restore();
      }
  }
  // Four points, for a star, a crown, or anything else that has caught the light.
  function spark(c, x, y, r) {
    c.moveTo(x, y - r);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4,
        b = a - TAU / 8;
      c.quadraticCurveTo(x + Math.cos(b) * r * 0.06, y + Math.sin(b) * r * 0.06, x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
  }

  /* ---------- trees ---------- */
  // Where they stand: the same sums as in backdrop.js trees().
  function wood(size, seed, n, tall) {
    const r = seeded(seed),
      set = [];
    for (let i = 0; i < n; i++) {
      const x = ((i + r() * 0.9) / n) * V.W * 1.1 - V.W * 0.05,
        s = size * (0.6 + r() * 0.75) * (tall ? tall(x) : 1);
      r();
      set.push([x, s]);
    }
    return set;
  }
  const under = (x, y, set, wide = 0.46) => set.some(([X, s]) => Math.abs(x - X) < s * wide && y > bank() - s * 1.02);
  THINGS.push({
    id: 'tree',
    at(x, y) {
      if (y > bank() + 2 || pond() !== 'garden') return null;
      if (TE.paperPond.now) return TE.paperPond.tree(x, y) ? {} : null;
      const u = V.U,
        X = V.W * 0.2;
      return under(
        x,
        y,
        wood(u * 0.13, 21, 15, q => (Math.abs(q - X) < u * 0.0868 ? 0.42 : 1))
      ) || under(x, y, wood(u * 0.17, 3, 13))
        ? {}
        : null;
    },
    say(_, shy, x, y) {
      leaf(x, y, !shy);
    }
  });
  // Somewhere near x there is water, and nobody. a and b: how far down the pond to begin looking.
  function open(x, a, b) {
    let X = x,
      Y = V.waterY(a);
    const taken = q =>
      Math.hypot((X - q.x) / (whereOn(q, 'pad').rx + q.size * 0.27), (Y - q.y) / (q.size * 0.5)) < 1 ||
      (Math.abs(X - q.x) < whereOn(q, 'half') + q.size * 0.13 && Y > whereOn(q, 'top', q, 5).y && Y < q.y); // pads and all
    for (let i = 0; i < 40; i++) {
      X = clamp(x + rnd(-0.03, 0.03) * V.U * (1 + i), V.W * 0.06, V.W * 0.94);
      Y = V.waterY(rnd(a, Math.min(0.96, b + i * 0.02)));
      if (![V.hero, ...V.toads].some(taken)) break;
    }
    return [X, Y];
  }
  // One leaf lets go, and there is nothing else to look at until it is down.
  function leaf(x, y, said) {
    const L = light(),
      warm = mix(mix(L.mid, L.glow, 0.3), '#f0a53c', 0.62 - 0.25 * L.night),
      air = leaves.filter(f => !f.down),
      [lx, land] = open(x, 0.03, 0.12),
      f = {
        t: 0,
        x0: x,
        y0: y,
        x,
        y,
        land,
        side: lx < x ? -1 : 1,
        go: lx - x,
        seed: rnd(0, 6),
        show: 1,
        turn: 0,
        col: warm,
        back: mix(warm, L.near, 0.35),
        said
      };
    if (air.length > 2) leaves.splice(leaves.indexOf(air[0]), 1);
    if (leaves.length > 7) leaves.shift();
    leaves.push(f);
    sfx('rustle', { level: said ? 1 : 0.5, pan: pan(x) });
    if (said) watch(f, 2.5);
  }

  /* ---------- Susan ---------- */
  // Licked in the face, she shuts her eyes and wipes it, twice. Then she lets herself down for a moment, to be alone.
  let sue = null;
  THINGS.push({
    id: 'susan',
    at(x, y) {
      const s = V.susanAt;
      return s && st().flags.susan && Math.hypot(x - s[0], y - s[1]) < Math.max(24, s[2] * 1.15) ? s : null;
    },
    say(_, shy) {
      if (sue && sue.down && sue.t > 0.72 && sue.t < 1.5 && !V.calm) {
        // she is hanging there, so she swings
        const d = V.ptr.x > V.susanAt[0] ? -1 : 1;
        sue.v += d * 5.2;
        sue.stay = V.t + 1.7;
        return A.sfx('thread', { pan: -0.7 });
      }
      sue = { t: 0, down: !shy, a: 0, v: 0, stay: 0 }; // a: how far she is swinging
      sfx('wipe', { level: shy ? 0.5 : 1, pan: -0.7 });
      if (!shy) once('susan', 'That was Susan. She has gone to wash.');
    }
  });
  function stepSusan(dt) {
    if (!sue) return;
    const s = sue,
      U = V.U,
      len = U * 0.13,
      was = s.t;
    if (!(s.t > 1.3 && s.stay > V.t)) s.t += dt;
    const t = s.t,
      P = (V.spider = { x: 0, y: 0 });
    if (t < 0.56) {
      P.wipe = soft(clamp(t / 0.07, 0, 1)) * (1 - soft(clamp((t - 0.48) / 0.08, 0, 1)));
      P.rub = 0.5 - 0.5 * Math.cos((t / 0.26) * TAU);
      P.shut = t > 0.02;
    }
    if (t > (s.down ? 2.1 : 0.56)) {
      sue = V.spider = null;
      return;
    }
    if (!s.down || t < 0.62) return;
    if (was < 0.62) A.sfx('thread', { pan: -0.7 });
    let L;
    if (t < 1.36) {
      const k = clamp((t - 0.62) / 0.26, 0, 1);
      L = len * (1 - Math.pow(1 - k, 3)) * (1 + 0.09 * Math.sin((t - 0.62) * 22) * Math.exp(-(t - 0.62) * 5));
      P.shut = t < 0.8 || (t > 1.08 && t < 1.18);
    } else {
      const k = ((t - 1.36) / 0.74) * 4,
        n = Math.floor(k);
      L = len * (1 - (n + soft(clamp((k - n) * 2, 0, 1))) / 4);
      if (Math.floor(((was - 1.36) / 0.74) * 4) !== n) A.sfx('thread', { up: n, level: 0.5, pan: -0.7 });
    }
    s.v += (-s.a * 58 - s.v * 1.9) * dt;
    s.a = clamp(s.a + s.v * dt, -0.95, 0.95);
    P.x = Math.sin(s.a) * L;
    P.y = Math.cos(s.a) * L;
  }

  /* ---------- everybody has a note ---------- */
  // Where somebody sits among their own kind, from left to right, is their note, and they keep it. So the back row is a xylophone.
  const rank = {};
  for (const id in V.SEATS) {
    rank[id] = [];
    V.SEATS[id]
      .map((p, i) => [p[0], i])
      .sort((a, b) => a[0] - b[0])
      .forEach((q, n) => (rank[id][q[1]] = n));
  }
  const noteOf = q => (q.hero ? (q.id === 'you' ? 0 : -5) : (rank[q.id] || [])[q.i] || 0), // you are below all of them
    nameOf = q => (q.hero ? 'you' : q.id + q.i),
    singer = who => (who === 'you' ? V.hero : V.toads.find(q => q.id + q.i === who));
  const HEAR = 900, // notes further apart than this, in thousandths of a second, are not one tune
    WAIT = 0.64; // and then it is their turn
  let song = [], // { who, how, deg, at, shy }
    heard = '', // the last one, to see whether it comes again
    choir = null, // what they are singing: { list, t, i, level, all }
    still = 0, // seconds since anybody touched anything
    humIn = rnd(70, 110);
  function note(q, how = 'voice', shy = false, deg) {
    q.deg = noteOf(q);
    const now = performance.now(),
      last = song[song.length - 1];
    if (last && now - last.at > HEAR) song = [];
    else if (last && last.who === nameOf(q) && now - last.at < 70) return;
    song.push({ who: nameOf(q), how, deg: deg === undefined ? q.deg : deg, at: now, shy });
    if (song.length > 8) song.shift();
  }
  // From the third one on it is music, if there is more than one of them in it, and nobody talks through music.
  const players = list => new Set(list.map(n => n.who)).size;
  function playing() {
    if (song.length < 3 || players(song) < 2) return false;
    for (const s of V.says) if (song.some(n => singer(n.who) === s.q)) s.dur = Math.min(s.dur, s.t + 0.2);
    return true;
  }
  const tune = list => list.map(n => n.who).join();
  const quietly = () => !busy() && !V.taken('song') && !V.ptr.down && !V.whip && !V.carry && !(V.flash > 0);
  V.stage.song = () => !!choir;
  // They sing it back: the same toads, the same notes, in your time.
  function answer() {
    const list = song,
      key = tune(list),
      others = list.filter(n => n.who !== 'you'),
      flags = st().flags;
    song = [];
    // you cannot answer yourself, three on the same head are not a tune, and neither is catching flies
    if (others.length < 2 || (players(list) < 2 && list.length < 4) || list.filter(n => n.shy).length > list.length / 2) return;
    let t = 0;
    const out = list.map((n, i) => ({ ...n, t: i ? (t += clamp((n.at - list[i - 1].at) / 1000, 0.11, 0.7)) : 0 })),
      long = list.length > 3,
      again = long && key === heard,
      known = long && (flags.tune || '').split('|')[0] === key;
    heard = key;
    if (again && !known) {
      // and all together, because they are pleased
      const all = out.filter((n, i) => n.who !== 'you' && out.findIndex(m => m.who === n.who) === i);
      if (all.length > 1) for (const n of all) out.push({ ...n, t: t + 0.46, last: true });
    }
    sing(out, 0.75, again || known);
    if (!again || known) return;
    const own = out.filter(n => !n.last);
    flags.tune = key + '|' + own.map((n, i) => (i ? Math.round((n.t - own[i - 1].t) * 1000) : 0)).join() + '|' + own.map(n => n.how[0]).join('');
    humIn = rnd(45, 80);
    V.after(t + 1.3, () => once('tune', 'They have learned that one.'));
  }
  function sing(list, level, all) {
    choir = { list, t: 0, i: 0, level, all };
  }
  // By themselves, when nobody has touched the pond for a while. It is still there next week.
  function hum() {
    const [who, gaps, how] = (st().flags.tune || '').split('|');
    if (!who || !gaps) return;
    let t = 0;
    const list = who.split(',').map((w, i) => {
      const q = singer(w);
      t += (+gaps.split(',')[i] || 0) / 1000;
      return { who: w, t, deg: q ? noteOf(q) : 0, how: { v: 'voice', b: 'belly', n: 'nose' }[(how || '')[i]] || 'voice', gone: !q };
    });
    if (list.filter(n => n.gone).length <= list.length / 3) sing(list, 0.4, false);
  }
  function stepTune(dt) {
    still += dt;
    V.solo = !!choir;
    if (choir) {
      const C = choir;
      C.t += dt;
      A.state.hush = Math.max(A.state.hush || 0, 0.5); // the others drop to half behind them. guests.js gives it back
      while (C.i < C.list.length && C.list[C.i].t <= C.t + 0.03) {
        const n = C.list[C.i++];
        oneNote(n, Math.max(0, n.t - C.t), C);
      }
      if (C.i >= C.list.length && C.t > C.list[C.list.length - 1].t + 0.6) choir = null;
      return;
    }
    const last = song[song.length - 1];
    if (last && performance.now() - last.at > WAIT * 1000 && !V.ptr.down) {
      if (song.length > 2 && quietly()) answer();
      else if (performance.now() - last.at > HEAR) song = [];
    }
    if (st().flags.tune && still > 20 && (humIn -= dt) < 0) {
      if (!quietly()) return void (humIn = 15);
      humIn = rnd(240, 420);
      hum();
    }
  }
  // One note from one of them, with a throat you can see it in.
  function oneNote(n, wait, C) {
    const q = singer(n.who);
    if (!q || q.up || q.dropY || q.away || q.gone) return;
    if (q.hero && n.how !== 'voice' && M.again) M.again(n, C.level);
    else A.sfx('sing', { id: q.id, deg: n.deg, wait, level: C.level, pan: q.u * 1.4 - 0.7 });
    q.puffTo = 1;
    q.puffT = 0.2;
    // it looks at you, and the others look at it
    const { x, y } = V.place(q),
      up = whereOn(q, 'top', { x, y });
    for (const o of V.toads) {
      o.aimAt = o === q ? { ...whereOn(V.hero, 'top'), t: V.t + 0.6 } : { ...up, t: V.t + 0.8 };
      o.thinkIn = Math.min(o.thinkIn || 0, 0.05);
    }
    if (!V.calm) {
      V.hop(q, 0.35);
      if (!q.hopv) q.sqv -= 5;
    }
    puffNote(q, n.deg, C.all);
    if (!C.all || q.hero) return;
    // everybody of that kind joins in
    A.sfx('sing', { id: q.id, deg: n.deg + 2, wait: wait + 0.02, level: C.level * 0.4, pan: 0.2 - q.u });
    for (const o of V.toads)
      if (o.id === q.id && o !== q && !o.up && !o.dropY) {
        o.puffTo = 0.8;
        o.puffT = 0.18;
        if (!V.calm) o.sqv -= 3.4;
      }
  }
  // A note goes up from whoever sang it. High ones are small. Gold, once they know it.
  const notes = [];
  function puffNote(q, deg, gold) {
    const { x, y } = V.place(q);
    if (notes.length > 20) notes.shift();
    notes.push({
      x: x + q.size * 0.34,
      y: whereOn(q, 'head', { x, y }, 8).y,
      t: 0,
      z: V.U * (0.021 - 0.0011 * clamp(deg, -4, 5)),
      d: Math.random() < 0.5 ? -1 : 1,
      gold
    });
  }
  function drawNotes(c, W, H, U) {
    for (const n of notes) {
      if (TE.paperFx.note(c, n, U)) continue;
      const k = n.t / 1.25,
        z = n.z * (k < 0.1 ? 0.5 + k * 6 : 1.1 - Math.min(0.1, (k - 0.1) * 0.6));
      c.save();
      c.globalAlpha = k > 0.65 ? (1 - k) / 0.35 : 1;
      c.translate(n.x + Math.sin(n.t * 5) * n.d * U * 0.006, n.y - U * 0.085 * (1 - Math.pow(1 - k, 2)));
      c.rotate(Math.sin(n.t * 5 + 1) * 0.12 * n.d);
      for (const e of [1, 0]) {
        c.beginPath();
        c.ellipse(0, 0, z * 0.56, z * 0.42, -0.35, 0, TAU);
        c.fillStyle = e ? INK : n.gold ? '#ffe27a' : '#fff6d6';
        if (e) {
          c.lineWidth = z * 0.44;
          c.lineJoin = 'round';
          c.strokeStyle = INK;
          c.stroke();
        }
        c.fill();
        c.beginPath();
        c.moveTo(z * 0.45, -z * 0.1);
        c.lineTo(z * 0.45, -z * 1.55);
        c.quadraticCurveTo(z * 0.62, -z * 1.05, z * 1.08, -z * 0.86);
        c.lineCap = c.lineJoin = 'round';
        c.lineWidth = z * (e ? 0.62 : 0.2);
        c.strokeStyle = e ? INK : c.fillStyle;
        c.stroke();
      }
      c.restore();
    }
  }

  /* ---------- sounds ---------- */
  // Quiet things, in the pond's own scale. level: half of it when a fly was had by the same tap.
  const lv = o => (o.level === undefined ? 1 : o.level),
    EVEN = { bullfrog: 0.5, goliath: 0.65 }; // two of them do not know their own strength
  Object.assign(A.SFX, {
    // One toad, one note, exactly that one, and exactly then.
    sing(d, t, o) {
      (VOICES[o.id] || VOICES.you)(d, t + (o.wait || 0), degree(o.deg || 0, night()), 1.1 * (EVEN[o.id] || 1) * lv(o));
    },
    switch(d, t, o) {
      const f = o.on ? 1900 : 1300;
      hiss(d, t, 0.014, 0.9, f * 1.7, f, 1.2);
      tone(d, t, 'triangle', [[0, f], [0.014, f * 0.55]], [[0.001, 0.34], [0.035, 0]]);
      tone(d, t + 0.035, 'triangle', [[0, f * 0.8], [0.01, f * 0.5]], [[0.001, 0.15], [0.025, 0]]);
    },
    puff(d, t, o) {
      for (let i = 0; i < (o.n || 3); i++) {
        hiss(d, t + i * 0.3, 0.15, 0.6 * lv(o), 480, 1100, 1.1);
        tone(d, t + i * 0.3, 'sine', [[0, 150 + i * 14], [0.09, 210 + i * 14]], [[0.02, 0.1 * lv(o)], [0.11, 0]]);
      }
    },
    squash(d, t, o) {
      hiss(d, t, 0.22, 0.62 * lv(o), 1100, 480, 0.9);
      tone(d, t, 'sine', [[0, 240], [0.13, 150], [0.26, 230]], [[0.03, 0.12 * lv(o)], [0.28, 0]]);
    },
    plink(d, t, o) {
      const f = hz(degree((o.low ? 5 : 9) + Math.floor(Math.random() * 5), night()) + 24);
      tone(d, t, 'sine', [[0, f * 0.75], [0.04, f * 1.5]], [[0.003, 0.11], [0.07, 0]]);
    },
    rustle(d, t, o) {
      for (let i = 0; i < 4; i++) hiss(d, t + i * 0.04 + Math.random() * 0.02, 0.07, 0.42 * lv(o), 3800 - i * 500, 2300, 1.4);
    },
    starfall(d, t, o) {
      const f = hz(degree(o.deg || 7, night()) + 36);
      tone(d, t, 'sine', [[0, f * 1.02], [0.4, f]], [[0.003, 0.13 * lv(o)], [0.9, 0]]);
      tone(d, t, 'sine', [[0, f * 2.76], [0.3, f * 2.7]], [[0.002, 0.05 * lv(o)], [0.3, 0]]);
      hiss(d, t, 0.36, 0.03 * lv(o), 6500, 2200, 2);
    },
    wipe(d, t, o) {
      for (let i = 0; i < 4; i++) hiss(d, t + i * 0.13, 0.11, 0.6 * lv(o), i % 2 ? 2600 : 1700, i % 2 ? 1800 : 2700, 2.2);
    },
    // Letting out a thread, or taking it up again, a bit at a time.
    thread(d, t, o) {
      const f = o.up === undefined ? 0 : hz(degree(7 + o.up, night()) + 24);
      if (f) tone(d, t, 'triangle', [[0, f], [0.03, f * 1.04]], [[0.002, 0.13 * lv(o)], [0.07, 0]]);
      else tone(d, t, 'sine', [[0, 1250], [0.24, 430]], [[0.01, 0.07], [0.22, 0.05], [0.28, 0]]);
    }
  });

  /* ---------- hooks ---------- */
  const ORDER = ['susan', 'glider', 'golden', 'gild', 'mark', 'king', 'cow', 'giant', 'house', 'place', 'tree', 'cloud', 'star']; // nearest first
  const inOrder = () => THINGS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  inOrder();
  // Nothing that was going on in one pond goes on in the next.
  let where = '';
  function elsewhere() {
    where = pond();
    for (const list of [drops, leaves, rings, streaks, sunk, specks, notes, press, T.clouds, T.lamps, song]) list.length = 0;
    T.still++;
    choir = back = face = null;
    for (const fn of M.clears) fn();
  }
  function step(dt) {
    if (where !== pond()) elsewhere();
    stepSmall(dt);
    stepHouse(dt);
    stepClouds(dt);
    stepSusan(dt);
    stepTune(dt);
    for (const n of notes) n.t += dt;
    while (notes.length && notes[0].t > 1.25) notes.shift();
    for (const fn of M.steps) fn(dt);
  }
  const M = (TE.answers = {
    THINGS,
    steps: [], // more to do every frame, with the time gone by
    skies: [], // more to paint in front of the scenery and behind the bank
    clears: [], // more to forget when you move to another pond
    sums: { clamp, lerp, rnd, pick, soft, ramp, ringing },
    INK,
    inOrder,
    busy,
    sfx,
    muted: () => mute,
    lv,
    pan,
    times,
    once,
    touch,
    watch,
    open,
    under,
    leaf,
    drip,
    specks,
    spark,
    note,
    noteOf,
    playing,
    puffNote,
    sing,
    hum
  });
  V.join('poke', poke);
  // Any touch at all, and they stop singing. It is only polite.
  V.join(
    'hand',
    what => {
      if (what === 'down') {
        choir = null;
        still = 0;
      }
      return false;
    },
    true
  );
  V.join('toad', (q, x, y) => {
    if (q.hero) return M.you ? M.you(q, x, y, false) : false;
    note(q);
    if (!playing() || !G().canLick()) return false;
    V.hop(q, 0.8);
    q.sqv = -5;
    q.happy = 0.5;
    q.puffTo = 1;
    q.puffT = 0.25;
    A.sfx('ribbit', { id: q.id, deg: q.deg, pan: q.u * 1.4 - 0.7 });
    puffNote(q, q.deg);
    G().emit('pet', q);
    return true;
  });
  V.join('step', step);
  V.join('sky', (c, W, H, U) => {
    drawFace(c);
    drawStreaks(c, W, H, U);
    for (const fn of M.skies) fn(c, W, H, U);
  });
  V.join('water', c => {
    drawSunk(c, V.U);
    for (const f of leaves) if (f.down) drawLeaf(c, f);
  });
  V.join('middle', drawSmall);
})(typeof window !== 'undefined' ? window : globalThis);
