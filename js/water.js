/* Toadal Eclipse: the water.
   What the pond does when you put a finger in it. A tap throws up a crown of drops, a stroke leaves two lines behind it, the lily pads
   rock with whoever is on them, and tadpoles come to a finger that keeps still. The reeds can be run through, the cattails burst, and
   there are six strings on Susan's web. The frozen lake and the desert have answers of their own.
   Nothing is won by any of it, nothing says that it is there, and until somebody touches the pond it looks exactly as it did. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    { mix, alpha, TAU } = TE.draw,
    { at: whereOn } = TE.toads,
    { tone, hiss, hz, degree } = A.kit;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    hypot = Math.hypot;
  const G = () => TE.game,
    pond = () => G().state.pond,
    ending = () => !!(TE.finale && TE.finale.on);

  // What somebody says who has been splashed. They live in a pond.
  const WET = ['wet', 'yes, I live here', 'thank you', 'I had just got dry', 'that went in my ear', 'refreshing', 'one more'],
    COLD = ['cold', 'that is very cold', 'no', 'brr'],
    ROCKED = ['steady', 'careful', 'a bit pondsick'];

  /* ---------- where the finger is ---------- */
  const depth = y => clamp((y / V.H - V.hz) / (1 - V.hz), 0, 1), // 0 at the far bank, 1 at your feet
    size = y => 0.55 + 0.45 * depth(y); // and everything over there is smaller
  // What there is under it: water, ice or mud. Nothing, if it is above the bank.
  function ground(x, y) {
    const d = (y / V.H - V.hz) / (1 - V.hz);
    if (d <= 0) return '';
    if (TE.backdrop.wetAt(pond(), x / V.W, d) || holes.some(h => inHole(h, x, y))) return 'water';
    return pond() === 'frozen' ? 'ice' : 'mud';
  }
  // You and all the others. Asked for every drop that falls, so it is only written out again when somebody has come or gone.
  let crowd = [];
  function all() {
    const T = V.toads,
      you = V.noHero ? null : V.hero;
    if (crowd.of !== T || crowd.n !== T.length || crowd.you !== you) crowd = Object.assign(you ? [you, ...T] : [...T], { of: T, n: T.length, you });
    return crowd;
  }
  // The lily pad here, if there is one, the nearest to us first. It is there whether anybody is on it or not.
  function padAt(x, y) {
    let best = null;
    for (const q of all()) {
      if ((V.NO_PAD[q.id] && !q.hero) || (best && best.v > q.v)) continue;
      const p = V.leafOf(q),
        dx = (x - p.x) / p.rx,
        dy = (y - p.y) / (p.rx * 0.36);
      if (dx * dx + dy * dy < 1) best = q;
    }
    return best;
  }
  // What a pad is made of, in the ponds where not all of them are lilies. The sums are those of the ponds' own pad().
  const STONE = { desert: 1, tarn: 1, frozen: 1 };
  function madeOf(q) {
    const n = q.hero ? -0.5 : q.u * 9 + q.v * 5,
      p = pond();
    if (STONE[p]) return p === 'frozen' ? 'ice' : 'stone';
    if (p === 'drain') return q.hero ? 'box' : (Math.floor(Math.abs(n) * 7.3) % 5) % 2 ? 'lid' : 'stone';
    if (p === 'moat' && Math.abs(Math.round(n * 2.3)) % 5 === 3) return 'stone';
    return 'leaf';
  }
  const firm = q => /stone|ice/.test(madeOf(q)); // these do not rock
  // Water has the colours of the pond that it is in, at this hour.
  let lamp = null,
    C = {};
  function colours() {
    const L = V.bg.light();
    if (L === lamp) return C;
    lamp = L;
    const snow = mix(mix('#ffffff', '#fdeeee', L.dusk), '#b4d0e8', L.night);
    if (TE.paperPond.now) return (C = TE.paperPond.wet(L, mix, snow));
    return (C = {
      drop: mix('#bfe9dc', L.water[0], 0.12),
      shine: '#f6fffb',
      edge: alpha(mix(L.water[2], '#06181c', 0.3), 0.85),
      shade: alpha(L.water[2], 0.3),
      deep: mix(L.water[2], '#06181c', 0.25),
      pool: mix(L.water[1], L.water[2], 0.6),
      snow,
      chill: alpha(mix(L.water[2], '#1d4f80', 0.4), 0.5),
      dust: mix(mix(L.near, L.glow, 0.35), '#e8cfa8', 0.25),
      sand: mix(L.near, L.glow, 0.7),
      earth: mix(L.mid, L.frame, 0.5)
    });
  }
  const rgb = h => TE.draw.hexToRgb(h).join();
  // Whoever is upside down in the water shakes as well (mirror.js, if it is there).
  const shake = (k, y) => V.stir && V.stir(k, y);

  /* ---------- drops ---------- */
  const MOST = 64;
  let drops = [], // in the air: { x, y: the place on the water under it, z: how high, s: its size, of: water, ice or mud }
    dots = [], // the small rings they leave
    crowns = [];
  function drop(x, y, vx, vy, vz, s, o) {
    if (drops.length < MOST) drops.push(Object.assign({ x, y, vx, vy, z: 0, vz, s, of: 'water' }, o));
  }
  // Something goes into the water. k: how hard. r: how wide it is itself, if it is not a finger. rim: it has come down on a lily pad,
  // so the water jumps up all round the edge of that, and not in the middle.
  function crown(x, y, k, r = 0, of = 'water', rim = false) {
    const U = V.U,
      d = size(y),
      e = Math.sqrt(k) * d,
      busy = !r && jet && jet.h > U * 0.04, // the fountain is doing that already
      n = V.calm ? 2 : Math.round((V.slow || busy ? 4 : r ? 10 : 7) * clamp(k, 0.6, 1.5)),
      from = r || U * 0.011 * e,
      big = Math.min(1.15, Math.sqrt(k)) * d; // large ones look like beads
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd(0, 0.6),
        v = U * rnd(0.1, 0.19) * e;
      drop(
        x + Math.cos(a) * from,
        y + Math.sin(a) * from * 0.34,
        Math.cos(a) * v,
        Math.sin(a) * v * 0.32,
        U * rnd(0.34, 0.52) * e,
        U * rnd(0.0032, 0.0056) * big,
        { of }
      );
    }
    if (V.calm || of !== 'water' || rim) return;
    if (!busy) drop(x, y, 0, 0, U * 0.6 * e, U * 0.0066 * big); // and one taller one in the middle
    if (crowns.length < 8)
      crowns.push({ x, y, t: V.t, r: r || U * 0.017 * e, h: r ? r * 0.7 + U * 0.03 * e : U * 0.026 * e, a: rnd(0, 1), life: r ? 0.34 : 0.2 });
    // the hole that somebody leaves in the water closes, and throws up a little more
    if (r)
      V.after(0.24, () => {
        for (let i = 0; i < 4; i++) drop(x, y, rnd(-0.05, 0.05) * U, 0, U * rnd(0.4, 0.8) * e, U * rnd(0.005, 0.0075) * big);
      });
  }
  // Somebody goes on and on about it, and the water comes up to see: a small fountain, for as long as they go on.
  let jet = null; // { x, y, h: how high it is, v, n: how often it has been hit, t: when }
  function pump(x, y, n) {
    if (V.calm || n < 4) return;
    if (!jet) jet = { x, y, h: 0, v: 0, next: 0 };
    Object.assign(jet, { x, y, n, t: V.t });
    jet.v += V.U * 0.22;
  }
  function stepJet(dt) {
    if (!jet) return;
    const j = jet,
      U = V.U,
      want = V.t - j.t < 0.3 ? U * Math.min(0.17, 0.021 * (j.n - 2)) * size(j.y) : 0;
    j.v += ((want - j.h) * 150 - j.v * 13) * dt;
    j.h = Math.max(0, j.h + j.v * dt);
    if (j.h > U * 0.03 && (j.next -= dt) < 0) {
      // what goes up comes down again, on either side
      j.next = 0.035;
      const d = Math.random() < 0.5 ? -1 : 1,
        out = U * 0.014 + j.h * rnd(0.12, 0.26);
      drop(j.x + d * out, j.y + rnd(-0.01, 0.014) * U, d * U * rnd(0.04, 0.12), 0, -U * 0.05, U * rnd(0.003, 0.005) * size(j.y), {
        z: j.h * rnd(0.6, 0.85),
        wets: true
      });
    }
    if (!want && j.h < 2) jet = null;
  }
  function drawJet(c, U) {
    const j = jet;
    if (!j || j.h < U * 0.014) return;
    const k = colours(),
      w = U * 0.0115 * size(j.y) * (1 + 0.1 * Math.sin(V.t * 31)),
      top = j.y - j.h,
      x = j.x + Math.sin(V.t * 11) * w * 0.25,
      stem = () => {
        c.beginPath();
        c.moveTo(j.x, j.y - w);
        c.quadraticCurveTo(j.x - (x - j.x), j.y - j.h * 0.5, x, top);
      },
      falls = () => {
        c.beginPath();
        for (const d of [-1, -0.42, 0.46, 1]) {
          const out = d * (U * 0.012 + j.h * 0.24),
            down = j.h * (0.24 + 0.09 * Math.sin(V.t * 17 + d * 7)) * (1.3 - Math.abs(d) * 0.3);
          c.moveTo(x, top);
          c.quadraticCurveTo(x + out * 0.8, top - j.h * 0.12, x + out, top + down);
        }
      },
      ink = Math.max(1, U * 0.0016) * 2;
    c.lineCap = c.lineJoin = 'round';
    // the same way as a tongue is drawn: the outline, the thing itself, and a wet line down it
    for (const [col, a, b] of [
      [k.edge, w * 1.5 + ink, w * 0.62 + ink],
      [k.drop, w * 1.5, w * 0.62],
      [k.shine, w * 0.36, w * 0.2]
    ]) {
      c.strokeStyle = c.fillStyle = col;
      falls();
      c.lineWidth = b;
      c.stroke();
      stem();
      c.lineWidth = a;
      c.stroke();
      if (col === k.shine) continue;
      c.beginPath();
      c.ellipse(j.x, j.y - w * 0.3, w * 1.5 + ink / 2, w * 0.62 + ink / 2 - (col === k.drop ? ink / 2 : 0), 0, 0, TAU);
      c.fill();
    }
  }
  function stepDrops(dt) {
    const U = V.U;
    for (const d of drops) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vz -= U * 1.9 * dt;
      d.z += d.vz * dt;
      if (d.wets && d.vz < 0) {
        const q = under(d);
        if (q) {
          d.dead = true;
          sprinkle(q);
        }
      }
      if (d.z > 0) continue;
      d.dead = true;
      if (d.of === 'water' && dots.length < 60 && !padAt(d.x, d.y) && ground(d.x, d.y) === 'water')
        dots.push({ x: d.x, y: d.y, t: V.t, r: U * 0.012 * size(d.y) });
    }
    drops = drops.filter(d => !d.dead);
    dots = dots.filter(d => V.t - d.t < 0.5);
    crowns = crowns.filter(q => V.t - q.t < q.life);
  }
  // Whose head this drop is about to land on.
  const under = d =>
    all().find(q => {
      if (q.up || q.away || q.on || Math.abs(q.y - d.y) >= q.size * 0.3 || d.z >= q.size * 0.7) return false;
      return Math.abs(q.x - d.x) < whereOn(q, 'neck');
    });
  function drawDrops(c, W, H, U) {
    if (TE.paperFx.water(c, U, drops, crowns, jet)) return;
    const k = colours();
    for (const q of crowns) {
      // for a moment the water itself stands up in a ring
      const p = (V.t - q.t) / q.life,
        up = Math.sin(Math.pow(p, 0.7) * Math.PI) * q.h,
        r = q.r * (1 + p * 0.7),
        n = q.life > 0.3 ? 9 : 7;
      if (up < 1) continue;
      c.beginPath();
      c.ellipse(q.x, q.y, r, r * 0.34, 0, 0, Math.PI);
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + (i / n) * Math.PI,
          x = q.x + Math.cos(a) * r * 1.22,
          y = q.y - up * (0.72 + 0.28 * Math.sin(i * 2.4 + q.a * 6)) + Math.sin(a) * r * 0.2;
        c.lineTo(x, y);
        if (i < n) c.lineTo(q.x + Math.cos(a + Math.PI / n / 2) * r * 1.02, q.y - up * 0.42 + Math.sin(a) * r * 0.2);
      }
      c.closePath();
      c.globalAlpha = 0.92 * (1 - p * p * p);
      c.fillStyle = k.drop;
      c.fill();
      c.lineJoin = 'round';
      c.lineWidth = Math.max(1, U * 0.0018);
      c.strokeStyle = k.edge;
      c.stroke();
      c.globalAlpha = 1;
    }
    drawJet(c, U);
    if (!drops.length) return;
    // all the outlines together, then all the drops, and then the light on them
    const shape = (list, more) => {
      c.beginPath();
      for (const d of list) {
        const long = clamp(Math.abs(d.vz) / (U * 0.5), 0, 1) * 0.5,
          rx = d.s * (d.of === 'water' ? 1 - long * 0.35 : 1.25) + more,
          ry = d.s * (d.of === 'water' ? 1 + long : 0.8) + more,
          y = d.y - d.z;
        c.moveTo(d.x + rx, y);
        c.ellipse(d.x, y, rx, ry, 0, 0, TAU);
      }
      c.fill();
    };
    for (const of of ['water', 'ice', 'mud']) {
      const list = drops.filter(d => d.of === of);
      if (!list.length) continue;
      c.fillStyle = of === 'mud' ? k.earth : of === 'ice' ? k.chill : k.edge;
      shape(list, Math.max(0.8, U * 0.0013));
      c.fillStyle = of === 'mud' ? k.dust : of === 'ice' ? k.snow : k.drop;
      shape(list, 0);
      if (of !== 'water' || U < 480) continue; // on a phone they are too small to shine
      c.fillStyle = k.shine;
      c.beginPath();
      for (const d of list) {
        c.moveTo(d.x + d.s * 0.2, d.y - d.z - d.s * 0.35);
        c.ellipse(d.x - d.s * 0.2, d.y - d.z - d.s * 0.35, d.s * 0.4, d.s * 0.5, 0, 0, TAU);
      }
      c.fill();
    }
  }

  /* ---------- lily pads that rock ---------- */
  const LIMIT = 0.09;
  function rock(q) {
    if (!q.rock) q.rock = { a: 0, v: 0, y: 0, w: 0, tilt: 0, firm: firm(q) };
    return q.rock;
  }
  // A wave goes out from here, and everybody it gets to goes up and down, and looks to see who that was.
  function wave(x, y, k, dx = 0, far = 0.26) {
    for (const q of all()) {
      const d = hypot(q.x - x, (q.y - y) * 1.8),
        R = V.U * far + q.size * 0.5;
      if (d > R) continue;
      const f = (1 - d / R) * k,
        side = dx ? Math.sign(dx) : Math.sign(q.x - x) || 1;
      q.aimAt = { x, y, t: V.t + 0.5 };
      if (V.calm || pond() === 'frozen') continue;
      V.after(d / (V.U * 2.4), () => {
        const r = rock(q);
        r.v += (side * f * 1.5) / (q.hero ? 2 : 1);
        r.w -= f * V.U * 0.05;
      });
    }
  }
  // Something very loud has been said, by you. It goes out over the water, the pads ride it, and the reeds lean away.
  let croaked = -9,
    burped = null;
  function stepLoud() {
    const b = V.belch;
    if (V.big > 0.9 && V.t - croaked > 1.2) {
      croaked = V.t;
      loud(1.1);
    }
    if (b && b !== burped && b.len) {
      burped = b;
      if (b.k > 0.15) loud(b.k);
    }
  }
  function loud(k) {
    const h = V.hero,
      U = V.U;
    if (V.calm || !h || pond() === 'frozen') return;
    V.rings.push({ x: h.x, y: h.y, t: 0.1, r: U * 0.3 * k }, { x: h.x, y: h.y, t: -0.12, r: U * 0.24 * k });
    wave(h.x, h.y, 1.5 * k, 0, 0.9);
    shake(0.7 * k);
    for (const q of V.stems)
      V.after(Math.abs(q.x - h.x) / (U * 1.8), () => (q.v += Math.sign(q.x - h.x) * q.h * rnd(1, 1.6) * k * (q.is === 'wheel' ? 0 : 1)));
  }
  function stepRocks(dt) {
    const n = Math.ceil(dt / 0.02),
      h = dt / n;
    for (const q of all()) {
      const r = q.rock;
      if (r) {
        const most = q.hero ? LIMIT / 2 : LIMIT;
        for (let i = 0; i < n; i++) {
          r.v += (-95 * r.a - 4.6 * r.v) * h;
          r.a = clamp(r.a + r.v * h, -most, most);
          if (Math.abs(r.a) === most && V.t - (r.told || -9) > 1.5) {
            r.told = V.t;
            if (!q.hero && Math.random() < 0.2) mutter(q, pick(ROCKED));
          }
          r.w += (-190 * r.y - 11 * r.w) * h;
          r.y = clamp(r.y + r.w * h, -V.U * 0.02, V.U * 0.02);
        }
        r.tilt = r.firm ? 0 : r.a * 0.6;
        if (r.firm) r.y = 0;
        if (Math.abs(r.a) < 0.002 && Math.abs(r.v) < 0.02 && Math.abs(r.y) < 0.2 && Math.abs(r.w) < 2) q.rock = null;
      }
      if (q.splashed > 0) q.splashed = Math.max(0, q.splashed - dt * 1.6);
      if (q.shiver) stepShiver(q, dt);
    }
  }
  const frozenStiff = q => !q.hero && (q.id === 'wood' || G().derived.x('all.ice') > 1);
  V.join('pose', (q, pose) => {
    if ((!q.rock && !q.shiver) || frozenStiff(q)) return;
    if (q.rock) pose.lean = (pose.lean || 0) + q.rock.a * (q.rock.firm ? 0.5 : 0.4);
    // nobody shakes with their tongue out
    if (q.shiver && q.shiver.t > 0 && !V.calm && q.busy <= 0)
      pose.lean = (pose.lean || 0) + 0.12 * Math.sin(q.shiver.t * TAU * 14) * (1 - q.shiver.t / SHAKE);
  });

  /* ---------- toads who have been soaked ---------- */
  const SHAKE = 0.36;
  let spoke = -9;
  // One drop is weather. Three of them are somebody's fault.
  function sprinkle(q) {
    q.splashed = (q.splashed || 0) + 1;
    if (q.splashed > 2.4) soak(q);
  }
  // Eyes shut, a moment to think about it, and then a shake.
  function soak(q) {
    if (V.t - (q.soakAt || -9) < 1.5 || q.up || q.home || q.away || q.dropY || frozenStiff(q)) return;
    q.soakAt = V.t;
    q.splashed = 0;
    q.happy = 0.3 + SHAKE;
    q.sqv -= 3;
    q.shiver = { t: -0.3 };
    if (q.hero || Math.random() > 0.25) return;
    // the ones who sleep under the mud have been waiting for exactly this
    if (q.id === 'spadefoot') V.mudK = 0.6;
    mutter(q, q.id === 'spadefoot' ? 'is it raining' : pick(pond() === 'tarn' ? COLD : WET));
  }
  // Not all of them at once.
  function mutter(q, text) {
    if (V.t - spoke < 2.5 || frozenStiff(q)) return;
    spoke = V.t;
    V.say(q, text, q.name, 1.4);
  }
  function stepShiver(q, dt) {
    const s = q.shiver,
      was = s.t;
    s.t += dt;
    if (was < 0 && s.t >= 0) {
      noise('shiver', 0.09, { pan: q.u * 1.4 - 0.7 });
      for (let i = 0; i < (V.calm ? 2 : 6); i++) {
        const a = rnd(0, TAU),
          v = V.U * rnd(0.1, 0.2);
        drop(q.x + Math.cos(a) * q.size * 0.3, q.y, Math.cos(a) * v, Math.sin(a) * v * 0.3, V.U * rnd(0.08, 0.26), V.U * rnd(0.0028, 0.0042), {
          z: q.size * rnd(0.3, 0.8)
        });
      }
    }
    if (s.t > SHAKE) q.shiver = null;
  }

  /* ---------- a tap ---------- */
  // Eight notes, low at your feet and high at the far bank, and the pond sings in the same key.
  const note = y => Math.round((1 - depth(y)) * 7),
    pan = x => (x / V.W) * 1.4 - 0.7;
  const last = {};
  function noise(name, gap, o) {
    const now = performance.now() / 1000;
    if (now - (last[name] || 0) < gap) return;
    last[name] = now;
    A.sfx(name, o);
  }
  let taps = [];
  // How often somebody has just hit the same place.
  function hammer(x, y, secs) {
    taps = taps.filter(q => V.t - q.t < 2);
    taps.push({ x, y, t: V.t });
    return taps.filter(q => V.t - q.t < secs && hypot(q.x - x, (q.y - y) * 2) < V.U * 0.12).length;
  }
  const finger = () => (V.ptr.mouse ? 1 : 1.3); // a fingertip covers a good deal of what it does
  function drip(x, y) {
    const often = hammer(x, y, 1.2),
      k = Math.min(2.2, 1 + 0.2 * (often - 1)),
      n = drops.length;
    if ((often < 3 || V.t - ringed > 0.2) && !holes.some(h => inHole(h, x, y))) rings(x, y, k * finger());
    crown(x, y, Math.min(k, 1.5) * finger());
    pump(x, y, often);
    for (const d of drops.slice(n)) d.wets = true;
    noise('drip', 0.06, { n: note(y), k, pan: pan(x) });
    wave(x, y, 1.1 * k);
    disturb();
  }
  let ringed = -9;
  function rings(x, y, k) {
    const r = V.U * k * size(y);
    ringed = V.t;
    shake(0.3 * k, y);
    V.rings.push({ x, y, t: 0, r: r * 0.05 }, { x, y, t: -0.14, r: r * 0.036 });
  }
  // Whoever has come down to the water because nobody was moving goes, because somebody has.
  function disturb() {
    if (TE.guests && TE.guests.now) G().state.quiet = 0;
  }
  // A lily pad is not water. It gives a little on the side that is patted, and some comes over the edge.
  function pat(q, x, y) {
    const r = V.leafOf(q).rx,
      u = clamp((x - q.x) / r, -1, 1);
    // the bigger the pad, the lower the drum
    noise('padtap', 0.06, { n: clamp(Math.round(4 + 6 * Math.log2((V.U * 0.19) / r)), 3, 15), of: madeOf(q), pan: pan(x) });
    q.aimAt = { x, y, t: V.t + 0.5 };
    disturb();
    if (V.egg) V.egg.wob = Math.max(V.egg.wob, 0.5);
    if (firm(q)) return;
    if (!V.calm) {
      const k = rock(q);
      k.v += (u * 1.9) / (q.hero ? 1.8 : 1);
      k.w += V.U * 0.12;
    }
    V.rings.push({ x: q.x, y: q.y, t: 0.32, r: r * 0.95 });
    const a = Math.atan2((y - q.y) / 0.34, x - q.x),
      n = V.calm ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const b = a + rnd(-0.35, 0.35),
        v = V.U * rnd(0.05, 0.12);
      drop(
        q.x + Math.cos(b) * r,
        q.y + Math.sin(b) * r * 0.36,
        Math.cos(b) * v,
        Math.sin(b) * v * 0.3,
        V.U * rnd(0.16, 0.3) * size(y),
        V.U * rnd(0.0028, 0.0046) * size(y)
      );
    }
  }
  // The lotus does not care for it. It shuts, and thinks, and opens again.
  function shy(x, y) {
    const q = V.hero,
      [X, Y] = V.lotusAt();
    if (pond() !== 'garden' || V.egg || V.noHero || hypot(x - X, y - Y + q.size * 0.14) > q.size * 0.24) return false;
    lotus.shut = V.t;
    noise('padtap', 0.06, { n: 11, of: 'leaf', pan: pan(x) });
    if (!V.calm) rock(q).v += 0.25;
    return true;
  }
  const lotus = { shut: -9 };
  const opened = () => {
    const t = V.t - lotus.shut;
    return t > 3.4 ? 1 : t < 0.16 ? 1 - (t / 0.16) * 0.8 : t < 1.5 ? 0.2 : lerp(0.2, 1, Math.pow((t - 1.5) / 1.9, 0.6));
  };

  /* ---------- a stroke ---------- */
  const F = { on: false, mine: false, inn: false, x: 0, y: 0, t: 0, v: 0, vx: 0, vy: 0, mx: 0, my: 0, sx: 0, sy: 0, still: 0, path: [] };
  let wake = [], // { x, y, t, v: how wide it opens, cut: the first of a line }
    scars = []; // the same, for what stays longer: a skate on the ice, a line in the dust
  const OPEN = 0.9,
    HEAL = 4;
  function press(x, y) {
    Object.assign(F, {
      on: true,
      dt: 0.016,
      mine: !V.onSelf(x, y) && !V.toadAt(x, y),
      inn: y > V.hz * V.H,
      x,
      y,
      from: [x, y],
      t: performance.now(),
      v: 0,
      vx: 0,
      vy: 0,
      mx: x,
      my: y,
      sx: x,
      sy: y,
      still: 0,
      legs: false,
      gulped: false,
      cut: true,
      path: []
    });
    comb(x, y, x, y);
  }
  function drag(x, y) {
    if (!F.on) return press(x, y);
    // How fast, in ponds a second. Some mice report a thousand times a second, so it is not worked out over less than four thousandths.
    const now = performance.now(),
      dt = (now - F.t) / 1000;
    if (dt >= 0.004) {
      const k = dt > 0.15 ? 0 : 1; // it had stopped, so that is a new start
      F.vx = lerp(F.vx, (x - F.from[0]) / dt / V.U, 0.5) * k;
      F.vy = lerp(F.vy, (y - F.from[1]) / dt / V.U, 0.5) * k;
      F.v = hypot(F.vx, F.vy);
      Object.assign(F, { from: [x, y], t: now, dt });
    }
    comb(F.x, F.y, x, y);
    strum(F.x, F.y, x, y);
    if (F.mine && !V.carry) stir(x, y);
    F.x = x;
    F.y = y;
  }
  function release() {
    if (!F.on) return;
    F.on = false;
    for (const q of V.stems) q.held = 0;
    scatter();
  }
  function stir(x, y) {
    const line = V.hz * V.H,
      inn = y > line;
    if (inn !== F.inn) {
      // through the surface, one way or the other
      F.inn = inn;
      F.cut = true;
      F.mx = x;
      F.my = Math.max(y, line);
      if (ground(x, line + 4) === 'water' && V.t - (F.dipped || -9) > 0.25) {
        F.dipped = V.t;
        if (inn) {
          rings(x, line + 3, 0.8);
          crown(x, line + 3, clamp(F.v * 0.7, 0.4, 1.4));
          noise('drip', 0.06, { n: 7, k: 0.6, pan: pan(x) });
        } else
          for (let i = 0; i < 3; i++)
            drop(x + rnd(-4, 4), line + 3, 0, 0, 0, V.U * rnd(0.003, 0.0045), { z: Math.max(2, line - y) + i * V.U * 0.02 });
      }
    }
    if (!inn) return;
    const d = hypot(x - F.mx, y - F.my),
      step = Math.max(8, V.U * 0.024),
      n = Math.min(7, Math.floor(d / step));
    for (let i = 1; i <= n; i++) mark(lerp(F.mx, x, i / n), lerp(F.my, y, i / n));
    if (!n) return;
    F.mx = x;
    F.my = y;
    if (F.v > 0.7) disturb();
  }
  // One step of a stroke, whatever it is being made in.
  function mark(x, y) {
    const v = Math.min(1.6, F.v),
      g = ground(x, y),
      q = padAt(x, y);
    // somebody's feet were in the way
    if (v > 1.2 && g === 'water')
      for (const o of all()) if (Math.abs(o.x - x) < V.U * 0.05 + whereOn(o, 'bulk') * 0.4 && Math.abs(o.y - y) < V.U * 0.06) soak(o);
    if (q) {
      // a hand going over a pad takes the pad with it a little
      if (!V.calm && !firm(q)) rock(q).v += clamp(F.vx, -1.5, 1.5) * (q.hero ? 0.1 : 0.22);
      F.cut = true;
      return;
    }
    if (g === 'water') {
      wake.push({ x, y, t: V.t, v: clamp(0.45 + v * 0.7, 0.5, 1.3), cut: F.cut });
      if (wake.length > 34) wake.shift();
      if (v > 0.9 && !V.calm)
        for (let i = 0; i < (drops.length > 30 ? 1 : 2); i++)
          drop(
            x,
            y,
            F.vx * V.U * rnd(0.25, 0.5) + rnd(-0.05, 0.05) * V.U,
            F.vy * V.U * rnd(0.1, 0.2) + rnd(-0.02, 0.02) * V.U,
            V.U * rnd(0.2, 0.42) * Math.min(1.2, v) * size(y),
            V.U * rnd(0.003, 0.005) * size(y),
            { wets: true, z: 2 }
          );
      wave(x, y, 0.32 * v, F.vx || 0.01);
      shake(0.12 * v, y);
      noise('swash', 0.09, { v: v / 1.6, pan: pan(x) });
    } else {
      scars.push({ x, y, t: V.t, g, cut: F.cut });
      if (scars.length > 90) scars.shift();
      if (g === 'ice') {
        noise('skate', 0.09, { v: v / 1.6, pan: pan(x) });
        if (v > 0.8 && !V.calm && Math.random() < 0.5)
          drop(x, y, F.vx * V.U * 0.35, F.vy * V.U * 0.1 + rnd(-0.03, 0.03) * V.U, V.U * rnd(0.1, 0.2), V.U * rnd(0.002, 0.0032), { of: 'ice' });
      } else {
        noise('scrape', 0.09, { v: v / 1.6, pan: pan(x) });
        if (Math.random() < 0.3 + v * 0.3) dust(x, y, 1, 0.7);
      }
    }
    F.cut = false;
  }
  // Two smooth lines, a little way apart where the finger is, opening behind it and thinning out to nothing.
  function drawWake(c, W, H, U) {
    if (wake.length < 2) return;
    const w = clamp(U / 740, 0.62, 1.2),
      here = F.on && F.inn && F.mine && hypot(F.x - F.mx, F.y - F.my) > 2 && !F.cut,
      pts = here ? [...wake, { x: F.x, y: F.y, t: V.t, v: wake[wake.length - 1].v }] : wake;
    if (TE.paperFx.wake(c, pts, w, U, OPEN, size)) return;
    c.beginPath();
    for (let i = 0; i < pts.length;) {
      let n = i + 1;
      while (n < pts.length && !pts[n].cut) n++;
      if (n - i > 2) for (const d of [-1, 1]) ribbon(c, pts.slice(i, n), d, w, U);
      i = n;
    }
    c.fillStyle = 'rgba(236,255,240,.64)';
    c.fill();
  }
  function ribbon(c, pts, d, w, U) {
    const n = pts.length,
      there = [],
      back = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)],
        dx = b.x - a.x,
        dy = b.y - a.y,
        m = hypot(dx, dy) || 1, // as it is on the screen, for how thick the line is
        f = hypot(dx, dy * 2) || 1, // and as it lies on the water, for how far it has opened
        old = clamp((V.t - p.t) / OPEN, 0, 1),
        o = (3 * w + old * U * 0.062) * p.v * size(p.y) * d,
        x = p.x - ((dy * 2) / f) * o,
        y = p.y + (dx / f) * o * 0.5,
        half = 1.75 * w * Math.pow(1 - old, 0.8) * (i === n - 1 ? 0.5 : 1);
      there.push([x + (dy / m) * half, y - (dx / m) * half]);
      back.unshift([x - (dy / m) * half, y + (dx / m) * half]);
    });
    let first = true;
    for (const e of [there, back]) {
      c[first ? 'moveTo' : 'lineTo'](...e[0]);
      for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(e[i][0], e[i][1], (e[i][0] + e[i + 1][0]) / 2, (e[i][1] + e[i + 1][1]) / 2);
      c.lineTo(...e[n - 1]);
      first = false;
    }
    c.closePath();
  }
  function drawScars(c, W, H, U) {
    if (scars.length < 2) return;
    const k = colours(),
      ice = pond() === 'frozen',
      w = clamp(U / 740, 0.62, 1.2);
    c.lineCap = c.lineJoin = 'round';
    for (const [dy, col, wide] of ice
      ? [
          [0.0028, k.chill, 2.4],
          [0, k.snow, 1.9]
        ]
      : [
          [-0.0026, k.earth, 4],
          [0, k.sand, 3.6]
        ])
      for (let b = 2; b >= 0; b--) {
        let any = false;
        c.beginPath();
        for (let i = 1; i < scars.length; i++) {
          const p = scars[i - 1],
            q = scars[i];
          if (q.cut || Math.min(2, Math.floor(((V.t - q.t) / HEAL) * 3)) !== b) continue;
          if (!any || scars[i - 1].cut) c.moveTo(p.x, p.y + dy * U);
          c.lineTo(q.x, q.y + dy * U);
          any = true;
        }
        if (!any) continue;
        c.globalAlpha = [0.9, 0.6, 0.28][b];
        c.lineWidth = wide * w;
        c.strokeStyle = col;
        c.stroke();
      }
    c.globalAlpha = 1;
  }

  /* ---------- ice, and mud ---------- */
  let cracks = [],
    holes = []; // hit the same place often enough, and there is water under it
  const HOLE = 6,
    KNOCKS = 7;
  const inHole = (h, x, y) => {
    const dx = (x - h.x) / h.r,
      dy = (y - h.y) / (h.r * 0.42);
    return dx * dx + dy * dy < 1 && V.t - h.t < HOLE - 1.2;
  };
  function knock(x, y, g) {
    const n = hammer(x, y, 2),
      U = V.U,
      e = size(y);
    disturb();
    for (const q of all()) if (hypot(q.x - x, (q.y - y) * 1.8) < U * 0.3) q.aimAt = { x, y, t: V.t + 0.5 };
    if (n >= KNOCKS && !holes.some(h => hypot(h.x - x, h.y - y) < U * 0.1)) return dig(x, y, g);
    if (g === 'ice') {
      noise('tink', 0.05, { n: note(y), k: n, pan: pan(x) });
      // the next blow makes the last crack longer
      cracks = cracks.filter(q => hypot(q.x - x, q.y - y) > U * 0.03);
      if (cracks.length > 6) cracks.shift();
      const arms = [],
        m = Math.min(5, 2 + n);
      for (let i = 0; i < m; i++) {
        let a = (i / m) * TAU + rnd(-0.4, 0.4),
          X = 0,
          Y = 0;
        const arm = [[0, 0]],
          L = U * rnd(0.045, 0.07) * e * (0.8 + n * 0.2);
        for (let j = 0; j < 4; j++) {
          a += rnd(-0.6, 0.6);
          X += Math.cos(a) * L * rnd(0.18, 0.32);
          Y += Math.sin(a) * L * rnd(0.18, 0.32) * 0.45;
          arm.push([X, Y]);
        }
        arms.push(arm);
      }
      cracks.push({ x, y, t: V.t, arms, w: U * 0.0021 * e * (1 + n * 0.12) });
      crown(x, y, 0.5, 0, 'ice');
    } else {
      noise('tok', 0.05, { n: note(y), pan: pan(x) });
      dust(x, y, 4, 0.8 + n * 0.12);
      crown(x, y, 0.45 + n * 0.05, 0, 'mud');
    }
  }
  // It gives way. There is a pond down there, as there is everywhere.
  function dig(x, y, g) {
    const U = V.U,
      e = size(y);
    holes.push({ x, y, t: V.t, g, r: U * 0.06 * e, a: rnd(0, 9) });
    if (holes.length > 3) holes.shift();
    crown(x, y, 0.8, 0, g);
    V.after(0.06, () => crown(x, y, 1.5));
    A.sfx(g === 'ice' ? 'icecrack' : 'tok', { n: 0, pan: pan(x) });
    noise('drip', 0, { n: 0, k: 1.6, pan: pan(x) });
    if (g === 'ice') {
      if (TE.main.once('hole')) TE.main.voice('You have made a hole. There is a pond in it.', { p: 3 });
    } else if (TE.main.once('puddle')) TE.main.voice('You have dug a very small pond.', { p: 3 });
  }
  function dust(x, y, n, k) {
    const col = rgb(colours().dust);
    for (let i = 0; i < (V.calm ? 1 : n) && V.puffs.length < 40; i++)
      V.puffs.push({
        x: x + rnd(-0.012, 0.012) * V.U,
        y: y - 2,
        vx: rnd(-0.07, 0.07) * V.U * k,
        vy: -rnd(0.01, 0.06) * V.U * k,
        r: V.U * rnd(0.008, 0.014) * k * size(y),
        t: -i * 0.02,
        life: rnd(0.45, 0.8),
        col
      });
  }
  function drawHoles(c, W, H, U) {
    const k = colours();
    for (const q of cracks) {
      const t = V.t - q.t,
        m = t < 0.07 ? Math.ceil((t / 0.07) * 4) : t > 1.2 ? Math.ceil(clamp((2 - t) / 0.8, 0, 1) * 4) : 4;
      if (m < 1) continue;
      for (const [dy, col] of [
        [U * 0.0026, k.chill],
        [0, k.snow]
      ]) {
        c.beginPath();
        // wide where it was hit, and gone at the far end
        for (const arm of q.arms) {
          const at = (i, s) => {
            const [ax, ay] = arm[i],
              [bx, by] = arm[Math.min(4, i + 1)],
              [px, py] = arm[Math.max(0, i - 1)],
              l = hypot(bx - px, by - py) || 1,
              o = q.w * (1 - i / m) * s;
            return [q.x + ax - ((by - py) / l) * o, q.y + dy + ay + ((bx - px) / l) * o];
          };
          c.moveTo(...at(0, 1));
          for (let i = 1; i <= m; i++) c.lineTo(...at(i, 1));
          for (let i = m - 1; i >= 0; i--) c.lineTo(...at(i, -1));
        }
        c.fillStyle = col;
        c.fill();
      }
    }
    // the hole itself lies over them
    for (const h of holes) {
      const t = V.t - h.t,
        r = h.r * (t < 0.08 ? t / 0.08 : t > HOLE - 1.5 ? clamp((HOLE - t) / 1.5, 0, 1) : 1),
        ice = h.g === 'ice',
        edge = (more, dy) => {
          c.beginPath();
          for (let i = 0; i < 11; i++) {
            const a = (i / 11) * TAU,
              q = (r + more) * (0.86 + 0.16 * Math.sin(i * 2.6 + h.a));
            c.lineTo(h.x + Math.cos(a) * q, h.y + dy + Math.sin(a) * q * 0.42);
          }
          c.closePath();
          c.fill();
        };
      if (r < 1 || TE.paperFx.hole(c, h.x, h.y, h.r, ice, r / h.r, t > 1)) continue;
      c.lineJoin = 'round';
      c.fillStyle = ice ? k.snow : k.earth;
      edge(U * 0.006, 0);
      c.fillStyle = ice ? k.chill : k.earth;
      edge(0, 0);
      c.fillStyle = ice ? mix(k.deep, '#0d2c50', 0.5) : k.pool;
      edge(-U * 0.004, U * 0.004);
      c.beginPath();
      c.ellipse(h.x - r * 0.18, h.y - r * 0.06, r * 0.42, r * 0.035 + 0.6, 0, 0, TAU);
      c.fillStyle = 'rgba(240,252,250,.4)';
      c.fill();
    }
  }

  /* ---------- tadpoles ---------- */
  // They come to a finger that has nothing to do. Move it slowly and they follow it about. Move it fast and they were never there.
  let tads = [];
  const WAIT = 0.7,
    LEGS = 8;
  function stepTads(dt) {
    const P = V.ptr,
      U = V.U;
    F.sx += (P.x - F.sx) * Math.min(1, dt * 5);
    F.sy += (P.y - F.sy) * Math.min(1, dt * 5);
    const lag = hypot(P.x - F.sx, P.y - F.sy), // a fifth of its speed
      g = F.on && F.mine && !V.carry && !V.egg && ground(P.x, P.y),
      good = !!g && g !== 'mud' && !padAt(P.x, P.y) && lag < U * 0.055;
    if (!good) {
      F.still = 0;
      if (tads.length) scatter();
    } else if (lag < U * 0.02 || tads.length) F.still += dt;
    const here = tads.filter(q => !q.gone).length,
      most = V.calm ? 3 : 6;
    if (F.still > WAIT && here < Math.min(most, 2 + Math.floor((F.still - WAIT) * 2.2))) another();
    if (good) {
      const p = F.path[F.path.length - 1];
      if (!p || hypot(P.x - p[0], P.y - p[1]) > U * 0.008) F.path.push([P.x, P.y]);
      if (F.path.length > 60) F.path.shift();
      if (tads.length && V.t > (F.ringAt || 0)) {
        F.ringAt = V.t + 0.4;
        dots.push({ x: P.x + rnd(-1, 1) * U * 0.02, y: P.y + rnd(-1, 1) * U * 0.01, t: V.t, r: U * 0.01 });
        if (Math.random() < 0.3) noise('nib', 0.3, { pan: pan(P.x) });
      }
      // You watch them. You swallow, once. You do nothing about it.
      if (F.still > 4 && !F.gulped && V.hero.busy <= 0) {
        F.gulped = true;
        V.hero.gulp = 1;
        V.hero.side = 0;
        A.sfx('glp');
      }
      if (F.still > LEGS && !F.legs && here > 1) {
        F.legs = true;
        tads.reduce((a, b) => (b.k < a.k ? b : a)).legs = 0.01;
      }
    }
    const [rx, ry] = P.mouse ? [0.036, 0.018] : [0.078, 0.042],
      led = clamp((lag - U * 0.006) / (U * 0.012), 0, 1);
    tads.forEach((q, i) => {
      q.in = Math.min(1, q.in + dt * 3);
      if (q.gone) q.gone += dt;
      const a = (i / most) * TAU + V.t * 0.9,
        bob = 1 + Math.sin(V.t * 9 + i * 2) * 0.16,
        back = F.path[Math.max(0, F.path.length - 4 - i * 4)] || [P.x, P.y];
      let tx = lerp(P.x + Math.cos(a) * U * rx * bob, back[0], led),
        ty = lerp(P.y + Math.sin(a) * U * ry * bob, back[1] + Math.sin(V.t * 7 + i) * U * 0.004, led),
        pull = 9 + led * 12,
        drag = 3.4 + led * 2.4;
      if (q.gone) [tx, ty, pull, drag] = [q.x + Math.cos(q.way) * U * 0.2, q.y + Math.sin(q.way) * U * 0.09, 26, 5];
      if (q.legs) [tx, ty] = [q.x, q.y];
      const dx = tx - q.x,
        dy = ty - q.y;
      q.vx += (dx * pull - q.vx * drag) * dt;
      q.vy += (dy * pull - q.vy * drag) * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const fast = hypot(q.vx, q.vy) / U,
        to = q.gone || led > 0.5 || hypot(dx, dy) > U * 0.025 ? Math.atan2(q.vy / 0.62, q.vx) : Math.atan2((P.y - q.y) / 0.62, P.x - q.x);
      q.a += Math.atan2(Math.sin(to - q.a), Math.cos(to - q.a)) * Math.min(1, dt * 9);
      q.wag += dt * (17 + Math.min(34, fast * 160));
      if (q.legs && (q.legs += dt / 0.6) > 1.4 && !q.gone) leave(q);
    });
    tads = tads.filter(q => !(q.gone > 0.5) && !q.dead);
  }
  // It comes in from a little way off, if there is water there to come from.
  function another() {
    const P = V.ptr,
      U = V.U;
    for (let i = 0; i < 6; i++) {
      const a = rnd(0, TAU),
        x = P.x + Math.cos(a) * U * 0.22,
        y = P.y + Math.sin(a) * U * 0.1;
      if (x < 0 || x > V.W || y > V.H + U * 0.02 || !ground(x, y) || ground(x, y) === 'mud') continue;
      return tads.push({ x, y, vx: 0, vy: 0, a: a + Math.PI, wag: rnd(0, 9), k: rnd(0.8, 1.12), in: 0, gone: 0, legs: 0 });
    }
  }
  function scatter() {
    for (const q of tads)
      if (!q.gone) {
        q.gone = 0.001;
        q.way = Math.atan2((q.y - V.ptr.y) / 0.45, q.x - V.ptr.x) + rnd(-0.6, 0.6);
      }
  }
  // And one of them has somewhere to be.
  function leave(q) {
    q.dead = true;
    const h = V.hero;
    crown(q.x, q.y, 0.4);
    A.sfx('plop', { size: 0.3, pan: pan(q.x) });
    V.babies.push({ x: q.x, y: q.y, t: 0, dx: (h.x > q.x ? 1 : -1) * rnd(0.14, 0.22) * V.U, s: V.U * 0.035 });
    if (TE.main.once('legs')) TE.main.voice('One of them has legs now.', { p: 3 });
  }
  function drawTads(c, W, H, U) {
    if (!tads.length) return;
    const under = pond() === 'frozen' ? tads.filter(q => ground(q.x, q.y) === 'ice') : [], // you can see them, just
      left = tads[0].gone ? clamp(1 - tads[0].gone * 2, 0, 1) : 1;
    drawSome(c, U, under, 0.44 * left);
    drawSome(c, U, under.length ? tads.filter(q => !under.includes(q)) : tads, 0.88 * left);
  }
  function drawSome(c, U, list, see) {
    if (!list.length || TE.paperPond.tadpoles(c, list, see)) return;
    const z0 = U * 0.0088,
      flat = 0.62,
      at = (q, x, y) => {
        const s = Math.sin(q.a),
          k = Math.cos(q.a);
        return [q.x + x * k - y * s, q.y / flat + x * s + y * k];
      };
    c.save();
    c.scale(1, flat); // they are in the water, and not on it
    c.globalAlpha = see;
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = c.fillStyle = '#12302e';
    c.beginPath();
    for (const q of list) {
      const z = z0 * q.k * q.in,
        w = Math.sin(q.wag) * z * 0.9;
      c.moveTo(...at(q, -z * 0.6, 0));
      c.quadraticCurveTo(...at(q, -z * 2, w), ...at(q, -z * 3.5 * (1 - Math.min(1, q.legs) * 0.45), -w * 0.9));
      if (q.legs)
        for (const d of [-1, 1]) {
          const l = Math.min(1, q.legs) * z;
          c.moveTo(...at(q, -z * 0.7, d * z * 0.5));
          c.lineTo(...at(q, -z * 0.7 - l * 0.9, d * (z * 0.5 + l * 1.1)));
          c.lineTo(...at(q, -z * 0.7 - l * 1.9, d * (z * 0.5 + l * 0.7)));
        }
    }
    c.lineWidth = z0 * 0.62;
    c.stroke();
    c.beginPath();
    for (const q of list) {
      const z = z0 * q.k * q.in,
        [x, y] = at(q, 0, 0);
      c.moveTo(x, y);
      c.ellipse(x, y, z * 1.28, z * 0.95, q.a, 0, TAU);
    }
    c.fill();
    c.beginPath();
    for (const q of list) {
      const z = z0 * q.k * q.in;
      for (const d of [-1, 1]) {
        const [x, y] = at(q, z * 0.55, d * z * 0.42);
        c.moveTo(x, y);
        c.ellipse(x, y, z * 0.2, z * 0.2, 0, 0, TAU);
      }
    }
    c.fillStyle = '#e9f4dc';
    c.fill();
    c.restore();
  }

  /* ---------- reeds ---------- */
  // Every plant at the front has left word of where it stands (stem, in backdrop.js). A finger going through them takes each one
  // along until it slips past, and then it swings back in its own time: the long ones slowly.
  V.stems = [];
  let where = '';
  const GROW = 45;
  function local(q, x, y) {
    const s = Math.sin(q.turn),
      k = Math.cos(q.turn),
      dx = x - q.x,
      dy = y - q.y;
    return [(dx * s - dy * k) / q.h, dx * k + dy * s]; // how far up it, and how far to one side
  }
  const standing = (q, k) => 0.5 * q.tip * k * (1 + k); // where it is at that height, when nobody is touching it
  // How quickly it swings, and how soon it stops, next to a reed. Steel rings. Stones only just stay where they are.
  const SWING = { steel: [14, 0.2], rubber: [2.4, 0.3], stones: [3, 0.45] };
  function comb(x0, y0, x1, y1) {
    const r = V.U * (V.ptr.mouse ? 0.006 : 0.014),
      moved = hypot(x1 - x0, y1 - y0);
    for (const q of V.stems) {
      if (q.is === 'rose') continue;
      if (q.is === 'wheel') {
        spin(q, x0, y0, x1, y1);
        continue;
      }
      const [k0, a0] = local(q, x0, y0),
        [k, a] = local(q, x1, y1);
      if (k < 0.07 || k > 1.05) {
        q.held = 0;
        continue;
      }
      const at = standing(q, k) + q.push * k * k,
        g0 = a0 - standing(q, clamp(k0, 0, 1)) - q.push * k0 * k0,
        g = a - at,
        w = r + q.wide * Math.sin(Math.min(1, k) * 2.6),
        most = q.h * (q.is === 'steel' ? 0.08 : q.wide ? 0.22 : 0.36);
      if (!q.held && (Math.abs(g) < w || g * g0 < 0)) {
        rustle(q);
        if (!moved) {
          q.v += (g > 0 ? -1 : 1) * q.h * 0.9; // only a tap
          continue;
        }
        q.held = 1;
        q.grip = clamp(g0, -w, w);
      }
      if (!q.held) continue;
      q.want = (a - q.grip - standing(q, k)) / Math.max(0.3, k * k);
      if (Math.abs(q.want) > most) {
        q.held = 0;
        q.v += Math.sign(q.want) * q.h * clamp(F.v, 0.3, 2) * 1.6;
      }
    }
    // the rest of them feel it go by, and if it was quick, so does the other side
    if (F.v > 1.7 && V.t - (F.gust || -9) > 1.2 && V.stems.some(q => q.held)) {
      F.gust = V.t;
      const left = x1 < V.W / 2,
        d = Math.sign(x1 - x0);
      V.after(0.2, () => gust(q => (left ? q.x > V.W / 2 : q.x < V.W / 2) && d * 0.45));
    }
  }
  // k(q): which way, and how hard.
  function gust(k) {
    for (const q of V.stems) q.v += (k(q) || 0) * q.h * rnd(0.7, 1.2) * (q.turn > 3 ? -0.5 : 1);
  }
  // It is a bicycle, and it has been in there for years, and the wheel still goes round.
  function spin(q, x0, y0, x1, y1) {
    const dx = x1 - q.x,
      dy = y1 - q.y,
      m = (dx * dx + dy * dy) / (q.h * q.h);
    if (m > 1.3 || m < 0.02) return;
    const by = (dx * (y1 - y0) - dy * (x1 - x0)) / (m * q.h * q.h);
    q.spun = (q.spun || 0) + by;
    q.held = V.t;
    q.v = clamp(lerp(q.v, by / F.dt, 0.5), -16, 16);
  }
  function stepWheel(q, dt) {
    if (!q.v) return;
    const was = q.spun;
    if (V.t - q.held > 0.05) q.spun += q.v * dt;
    if (Math.floor(was * 2.86) !== Math.floor(q.spun * 2.86)) noise('ratchet', 0.04, { pan: pan(q.x) });
    q.v *= Math.exp(-dt * 0.6);
    if (Math.abs(q.v) < 0.12) q.v = 0;
  }
  function rustle(q) {
    if (q.is === 'steel') return noise('padtap', 0.12, { of: 'lid', n: 9, pan: pan(q.x) });
    if (q.is === 'rubber') return noise('padtap', 0.12, { n: 6, pan: pan(q.x) });
    if (q.is === 'stones') return noise('tok', 0.12, { n: 4, pan: pan(q.x) });
    const busy = V.whip ? 0.4 : 1; // somebody who is after flies has not come to play with the reeds
    noise('reeds', 0.045 / (busy * busy), { v: clamp(0.35 + F.v * 0.5, 0.35, 1) * busy, long: q.h / V.U, pan: pan(q.x) });
    // dry grass, and it has been ripe for some time
    if (pond() === 'desert' && F.v > 0.5 && !V.calm)
      drop(q.x + q.tip, q.y + 4, rnd(-0.03, 0.06) * V.U, 0, 0, V.U * 0.0026, { of: 'mud', z: q.h * rnd(0.7, 1) });
  }
  function stepReeds(dt) {
    const key = [pond(), V.W, V.H].join();
    if (key !== where) {
      where = key;
      V.stems.length = 0;
      return;
    }
    const n = Math.ceil(dt / 0.012),
      h = dt / n;
    for (const q of V.stems) {
      if (q.is === 'wheel') {
        stepWheel(q, dt);
        continue;
      }
      if (q.bare) q.bare = Math.max(0, q.bare - dt / GROW);
      if (q.held) {
        const was = q.push;
        q.push += (q.want === undefined ? 0 : q.want - q.push) * Math.min(1, dt * 34);
        q.v = (q.push - was) / Math.max(dt, 0.004);
        continue;
      }
      q.want = undefined;
      if (!q.push && !q.v) continue;
      const [quick, soon] = SWING[q.is] || [1, q.wide ? 0.45 : 0.31],
        w2 = 60 * quick * Math.pow((V.U * 0.4) / q.h, 0.8),
        c = Math.sqrt(w2) * 2 * (V.calm ? 1 : soon);
      for (let i = 0; i < n; i++) {
        q.v += (-w2 * q.push - c * q.v) * h;
        q.push = clamp(q.push + q.v * h, -q.h * 0.42, q.h * 0.42);
      }
      if (Math.abs(q.push) < 0.25 && Math.abs(q.v) < 3) q.push = q.v = 0;
    }
  }

  /* ---------- cattails ---------- */
  let seeds = [];
  // The brown head under the finger, and its two ends.
  function headAt(x, y) {
    for (const q of V.stems) {
      if (q.is === 'rose' && hypot(x - q.x, y - q.y) < Math.max(q.h * 0.95, 14)) return q;
      if (q.is !== 'cattail' || q.bare > 0.05) continue;
      const tx = q.x + q.tip + q.push,
        ty = q.y - q.h,
        bx = tx - (q.tip + q.push) * 0.24,
        by = ty + q.h * 0.17,
        t = clamp(((x - tx) * (bx - tx) + (y - ty) * (by - ty)) / ((bx - tx) * (bx - tx) + (by - ty) * (by - ty) || 1), 0, 1);
      if (hypot(x - lerp(tx, bx, t), y - lerp(ty, by, t)) < Math.max(q.h * 0.04, V.ptr.mouse ? 11 : 19)) return q;
    }
    return null;
  }
  function blow(q, x) {
    const U = V.U,
      rose = q.is === 'rose',
      X = rose ? q.x : q.x + q.tip + q.push,
      Y = rose ? q.y : q.y - q.h * 0.92,
      side = X < V.W / 2 ? 1 : -1,
      n = V.calm ? 5 : rose ? 7 : 14;
    for (let i = 0; i < n && seeds.length < 60; i++) {
      const a = rnd(0, TAU),
        v = U * rnd(0.1, 0.36);
      seeds.push({
        x: X + (rose ? Math.cos(a) * q.h * 0.8 : rnd(-1, 1) * U * 0.008),
        y: Y + (rose ? Math.sin(a) * q.h * 0.8 : rnd(-0.07, 0.07) * q.h),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - U * 0.05,
        wx: side * U * rnd(0.03, 0.1),
        wy: U * (rose ? rnd(0.05, 0.09) : -rnd(0.02, 0.07)),
        t: V.t,
        a: rnd(0, TAU),
        rose,
        life: rnd(3.2, 4.4)
      });
    }
    if (rose) return noise('reeds', 0.05, { v: 0.6, long: 0.2, pan: pan(X) });
    q.bare = 1;
    q.v += (x < X ? 1 : -1) * q.h * 0.8;
    for (let i = 0; i < (V.calm ? 1 : 4); i++)
      V.puffs.push({
        x: X,
        y: Y + rnd(-0.05, 0.05) * q.h,
        vx: rnd(-0.05, 0.05) * U,
        vy: -rnd(0.01, 0.06) * U,
        r: U * rnd(0.012, 0.02),
        t: -i * 0.02,
        life: rnd(0.5, 0.8),
        col: '244,234,206'
      });
    if (pond() === 'frozen')
      for (let i = 0; i < 5; i++) drop(X, q.y - q.h * 0.2, rnd(-0.08, 0.08) * U, 0, U * 0.05, U * rnd(0.004, 0.007), { of: 'ice', z: q.h * 0.8 });
    A.sfx('poof', { pan: pan(X) });
    // Somebody was asleep in there. It comes out a moment later, so it is yours if you are quick.
    if (Math.random() < 1 / 3 && G().state.life.caught > 14)
      V.after(0.14, () => {
        if (V.noFlies || V.only || V.egg) return;
        const f = V.newFly('fly', { x: X, y: Math.min(Y, V.hz * V.H - U * 0.02), grow: 0.3 });
        f.vx = side * U * 0.35;
        f.vy = -U * 0.35;
        V.flies.push(f);
        if (TE.main.once('cattail')) TE.main.voice('There was one in there.', { p: 3 });
      });
  }
  function stepSeeds(dt) {
    for (const s of seeds) {
      const t = V.t - s.t,
        k = Math.min(1, dt * 3);
      s.vx += (s.wx + Math.sin(t * 2.2 + s.a) * V.U * 0.035 - s.vx) * k;
      s.vy += (s.wy + Math.cos(t * 1.7 + s.a) * V.U * 0.012 - s.vy) * k;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    seeds = seeds.filter(s => V.t - s.t < s.life);
  }
  function drawSeeds(c, W, H, U) {
    if (!seeds.length || TE.paperFx.seeds(c, seeds, U)) return;
    c.lineCap = 'round';
    for (let b = 0; b < 3; b++) {
      const list = seeds.filter(s => Math.min(2, Math.floor(clamp((V.t - s.t) / s.life - 0.4, 0, 1) * 5)) === b);
      if (!list.length) continue;
      c.globalAlpha = [0.95, 0.6, 0.28][b];
      const fluff = list.filter(s => !s.rose),
        petals = list.filter(s => s.rose);
      if (fluff.length) {
        c.beginPath();
        for (const s of fluff) {
          const up = -Math.PI / 2 + Math.sin(V.t * 1.6 + s.a) * 0.5;
          for (const d of [-0.6, 0, 0.6]) {
            c.moveTo(s.x, s.y);
            c.lineTo(s.x + Math.cos(up + d) * U * 0.0125, s.y + Math.sin(up + d) * U * 0.0125);
          }
        }
        c.lineWidth = Math.max(0.8, U * 0.0016);
        c.strokeStyle = '#f8f0dc';
        c.stroke();
        c.beginPath();
        for (const s of fluff) {
          c.moveTo(s.x, s.y);
          c.arc(s.x, s.y, U * 0.0027, 0, TAU);
        }
        c.fillStyle = '#7a5a34';
        c.fill();
      }
      if (petals.length) {
        c.beginPath();
        for (const s of petals) {
          const a = s.a + V.t * 1.4;
          c.moveTo(s.x, s.y);
          c.ellipse(s.x, s.y, U * 0.0115, U * 0.0115 * (0.35 + 0.35 * Math.abs(Math.sin(a * 1.3))), a, 0, TAU);
        }
        c.fillStyle = '#f7cfa0';
        c.fill();
        c.lineWidth = Math.max(0.8, U * 0.0014);
        c.strokeStyle = '#a8656a';
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  /* ---------- six strings ---------- */
  // Susan's web. The threads are drawn in scene.js, which asks here how far each of them is being shaken.
  const plucked = [-9, -9, -9, -9, -9, -9],
    way = [1, 1, 1, 1, 1, 1];
  let tune = [],
    pleased = -9,
    looked = { t: -9, x: 0, y: 0 };
  function bow(i) {
    const t = V.t - plucked[i];
    return t > 0.75 || V.calm ? 0 : way[i] * V.U * 0.016 * Math.exp(-5 * t) * Math.cos(t * TAU * 9);
  }
  V.strings = {
    bow,
    nod: 0,
    look: [0, 0],
    // a proper strum, and she keeps time with four of her feet
    foot: (d, i) => {
      const t = V.t - pleased;
      if (t > 1.2 || (i !== 0 && i !== 3)) return 0;
      return Math.max(0, Math.sin(t * TAU * 3.33 + (d > 0) * Math.PI)) * 0.8;
    }
  };
  function pluck(i, side, x, y) {
    if (V.t - plucked[i] < 0.08) return;
    plucked[i] = V.t;
    way[i] = side || 1;
    looked = { t: V.t, x, y };
    A.sfx('pluck', { n: 5 - i, v: V.whip ? 0.4 : 1, pan: -0.55 });
    // Four or more of them one after the other, up or down. The outer two stand nearly upright, so nobody has to get all six.
    const p = tune[tune.length - 1],
      up = p ? Math.sign(i - p.i) : 0;
    if (!p || V.t - tune[0].t > 0.9 || Math.abs(i - p.i) !== 1 || (tune.length > 1 && up !== p.up)) tune = [];
    tune.push({ i, t: V.t, up });
    if (tune.length > 3) pleased = V.t;
  }
  function strum(x0, y0, x1, y1) {
    const w = V.web6;
    if (!w) return;
    const hit = [];
    for (let i = 0; i < 6; i++) {
      const s = Math.sin(w.ang(i)),
        k = Math.cos(w.ang(i)),
        a = (x0 - w.x) * s - (y0 - w.y) * k,
        b = (x1 - w.x) * s - (y1 - w.y) * k;
      if (a * b >= 0) continue;
      const t = a / (a - b),
        x = lerp(x0, x1, t),
        y = lerp(y0, y1, t),
        out = (x - w.x) * k + (y - w.y) * s;
      if (out > w.r * 0.14 && out < w.r * 1.04) hit.push({ i, t, x, y, side: a > 0 ? 1 : -1 });
    }
    // a quick hand still plays them one at a time
    hit.sort((a, b) => a.t - b.t).forEach((q, j) => (j ? V.after(j * 0.028, () => pluck(q.i, q.side, q.x, q.y)) : pluck(q.i, q.side, q.x, q.y)));
  }
  function threadAt(x, y) {
    const w = V.web6,
      s = V.susanAt;
    if (!w || (s && hypot(x - s[0], y - s[1]) < s[2])) return -1;
    let best = -1,
      bd = V.ptr.mouse ? 8 : 12;
    for (let i = 0; i < 6; i++) {
      const k = Math.cos(w.ang(i)),
        m = Math.sin(w.ang(i)),
        out = (x - w.x) * k + (y - w.y) * m,
        d = Math.abs((x - w.x) * m - (y - w.y) * k);
      if (out > w.r * 0.14 && out < w.r * 1.04 && d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  }
  function stepStrings() {
    const T = V.strings,
      t = V.t - looked.t,
      s = V.susanAt;
    T.nod = t < 0.5 && !V.calm ? -Math.sin((t / 0.5) * Math.PI) * V.U * 0.004 : 0;
    if (t > 0.9 || !s) T.look = [0, 0];
    else {
      const dx = looked.x - s[0],
        dy = looked.y - s[1],
        m = hypot(dx, dy) || 1;
      T.look = [dx / m, dy / m];
    }
  }

  /* ---------- the border ---------- */
  // Above the waterline a held finger is your tongue. Below it, it is a finger in the water, and the tongue stays in.
  // A fly in reach of it is still a fly, wherever it is sitting, and a tongue that is out for one does not dither.
  let flyAt = -9;
  function border() {
    const P = V.ptr;
    if (!P.down || V.egg || V.only || P.y <= V.hz * V.H) return (P.wet = false);
    if (V.near(P.x, P.y - (P.mouse ? 0 : V.U * 0.05), V.reach() * 0.7).length) flyAt = V.t;
    P.wet = V.t - flyAt > 0.3;
  }

  /* ---------- sounds ---------- */
  const night = () => A.state.night > 0.5,
    pitch = (d, up = 0) => hz(degree(d, night()) + up);
  // One round note: it slides from one pitch to another in `by` seconds, and is gone after `secs`.
  const blip = (d, t, type, from, to, by, loud, secs) =>
    tone(
      d,
      t,
      type,
      [
        [0, from],
        [by, to]
      ],
      [
        [Math.min(0.005, secs * 0.1), loud],
        [secs * 0.42, loud * 0.6],
        [secs, 0]
      ]
    );
  Object.assign(A.SFX, {
    // A drop: a small round note that starts under itself. n: how far out, 0 to 7. In a drain you hear it three times.
    drip(d, t, o) {
      const f = pitch(14 + (o.n || 0)) * (0.99 + Math.random() * 0.02), // no two drops are the same drop
        v = Math.min(1.25, 0.8 + (o.k || 1) * 0.2) * (0.88 + Math.random() * 0.2);
      for (let i = 0; i < (A.state.pond === 'drain' ? 3 : 1); i++)
        blip(d, t + i * 0.19, 'sine', f * 0.6, f, 0.022, 0.27 * v * Math.pow(0.36, i), 0.12);
      hiss(d, t, 0.06, 0.16 * v, 2600, 900, 0.8);
      if (o.k > 1.3) hiss(d, t, 0.16, 0.2 * o.k, 600, 1300, 0.6);
    },
    // A hand moving through it.
    swash(d, t, o) {
      const v = o.v || 0.5;
      hiss(d, t, 0.24, 0.12 + 0.5 * v, 400 + 260 * v, 800 + 800 * v, 0.6);
    },
    // A lily pad is a drum. A dustbin lid is a dustbin lid.
    padtap(d, t, o) {
      if (o.of === 'lid')
        for (const [m, l, s] of [
          [1, 0.1, 0.3],
          [2.32, 0.06, 0.2],
          [4.25, 0.03, 0.1]
        ])
          blip(d, t, 'sine', pitch(o.n || 5, 24) * m, pitch(o.n || 5, 24) * m, 0.01, l, s);
      else blip(d, t, o.of === 'stone' ? 'triangle' : 'sine', pitch(o.n || 5) * 1.7, pitch(o.n || 5), 0.018, 0.3, 0.13);
      hiss(d, t, 0.035, 0.12, o.of === 'stone' ? 2200 : 700, 400, 0.8);
    },
    tink(d, t, o) {
      const f = pitch(13 + (o.n || 0), 12);
      blip(d, t, 'sine', f, f, 0.01, 0.13, 0.24);
      blip(d, t, 'sine', f * 2.76, f * 2.76, 0.01, 0.05, 0.08);
      hiss(d, t, 0.03, 0.3 + 0.08 * Math.min(6, o.k || 1), 5200, 2400, 0.8);
    },
    icecrack(d, t) {
      hiss(d, t, 0.05, 1.1, 4200, 900, 0.6);
      hiss(d, t + 0.05, 0.18, 0.6, 1500, 400, 0.7);
      blip(d, t, 'triangle', 310, 96, 0.07, 0.3, 0.12);
    },
    skate(d, t, o) {
      hiss(d, t, 0.2, 0.1 + 0.3 * (o.v || 0.5), 3400, 5400, 1.2);
    },
    // Dried mud, and stones.
    tok(d, t, o) {
      const f = pitch(8 + (o.n || 0));
      blip(d, t, 'triangle', f * 1.6, f, 0.012, 0.34, 0.08);
      hiss(d, t, 0.05, 0.3, 1100, 350, 0.7);
    },
    scrape(d, t, o) {
      hiss(d, t, 0.2, 0.1 + 0.36 * (o.v || 0.5), 1300, 700, 0.6);
    },
    // A freewheel.
    ratchet(d, t) {
      blip(d, t, 'triangle', 2300, 1500, 0.012, 0.2, 0.02);
    },
    // Reeds are dry at the top. Each of them says it a little differently.
    reeds(d, t, o) {
      const f = (3100 + Math.random() * 2600) * (1.15 - Math.min(0.5, o.long || 0.3));
      hiss(d, t, 0.14, 0.1 + 0.34 * (o.v || 0.6), f, f * 0.55, 0.9);
    },
    poof(d, t) {
      hiss(d, t, 0.28, 0.7, 1500, 380, 0.5);
      blip(d, t, 'sine', 260, 120, 0.09, 0.16, 0.12);
    },
    shiver(d, t) {
      for (let i = 0; i < 5; i++) hiss(d, t + i * 0.055, 0.05, 0.62 * (1 - i * 0.14), 900 + i * 160, 2200, 0.8);
    },
    // Somebody very small, trying your finger.
    nib(d, t) {
      const f = pitch(19 + Math.floor(Math.random() * 5));
      blip(d, t, 'sine', f * 0.8, f, 0.03, 0.04, 0.05);
    },
    pluck(d, t, o) {
      const f = pitch(10 + (o.n || 0), 12),
        v = o.v || 1;
      blip(d, t, 'sine', f * 1.02, f, 0.03, 0.14 * v, 0.36);
      blip(d, t, 'triangle', f * 2, f * 2, 0.01, 0.03 * v, 0.12);
    }
  });

  /* ---------- hooks ---------- */
  const asleep = () => ending() || !V.bg;
  V.join('under', (c, q) => q.hero && TE.paperFx.rises(c, q));
  V.join('hand', (what, x, y) => {
    if (asleep()) return false;
    if (what === 'down') press(x, y);
    else if (what === 'up') release();
    else if (V.ptr.down) drag(x, y);
    return false; // it never keeps the finger to itself
  });
  // What stands in front of the pond, or hangs over it. The flies still come first: this happens as well, and not instead.
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap' || V.tapT !== V.t || asleep()) return false; // a hand that is only passing sets nothing off
    const q = headAt(x, y),
      i = q ? -1 : threadAt(x, y);
    if (q) blow(q, x);
    else if (i >= 0) pluck(i, 1, x, y);
    else return false;
    return !V.near(x, y, r).length && !(TE.nest && TE.nest.at(x, y)); // and so does an egg that is behind it
  });
  V.join('miss', (x, y) => {
    const g = ground(x, y),
      q = g && padAt(x, y);
    if (!g || asleep()) return false;
    if (shy(x, y)) return true;
    if (q) pat(q, x, y);
    else if (g === 'water') drip(x, y);
    else knock(x, y, g);
    return true;
  });
  // Whoever lands in it. Their own lily pad goes down and comes up again.
  V.join('land', (x, y, size) => {
    const g = ground(x, y) || 'water',
      k = clamp(size / (V.U * 0.15), 0.4, 2),
      q = padAt(x, y);
    if (g === 'ice' && !q && size > V.U * 0.09) return !dig(x, y, g); // the ice was not made for this
    crown(x, y, k, q ? whereOn(q, 'pad', { x, y, size }).rx - size * 0.02 : size * 0.3, g, !!q);
    if (g === 'mud') dust(x, y, 5, 1 + k * 0.4);
    if (g === 'water') wave(x, y, k * 0.8, 0, 0.2);
    if (q && !V.calm && !firm(q)) rock(q).w += V.U * 0.3;
    return true;
  });
  V.join('step', dt => {
    if (asleep()) return V.bg && stepDrops(dt); // what is in the air still comes down
    if (!V.ptr.down) release();
    border();
    stepDrops(dt);
    stepJet(dt);
    stepLoud();
    stepRocks(dt);
    stepTads(dt);
    stepReeds(dt);
    stepSeeds(dt);
    stepStrings();
    V.lotus = opened();
    wake = wake.filter(q => V.t - q.t < OPEN);
    scars = scars.filter(q => V.t - q.t < HEAL);
    cracks = cracks.filter(q => V.t - q.t < 2);
    holes = holes.filter(q => V.t - q.t < HOLE);
  });
  V.join('water', (c, W, H, U) => {
    drawScars(c, W, H, U);
    drawHoles(c, W, H, U);
    drawWake(c, W, H, U);
    if (TE.paperFx.dots(c, dots, drops)) return void drawTads(c, W, H, U);
    if (dots.length && !TE.paperPond.rings(c, dots, V.t)) {
      for (let b = 0; b < 3; b++) {
        c.beginPath();
        for (const d of dots) {
          const k = (V.t - d.t) / 0.5;
          if (Math.min(2, Math.floor(k * 3)) !== b) continue;
          c.moveTo(d.x + d.r * (0.5 + k * 1.5), d.y);
          c.ellipse(d.x, d.y, d.r * (0.5 + k * 1.5), d.r * (0.5 + k * 1.5) * 0.32, 0, 0, TAU);
        }
        c.lineWidth = Math.max(0.9, U * 0.0022);
        c.strokeStyle = `rgba(236,255,240,${[0.6, 0.38, 0.16][b]})`;
        c.stroke();
      }
    }
    drawTads(c, W, H, U);
    if (drops.length && drops.length < 26) {
      c.beginPath();
      for (const d of drops) {
        c.moveTo(d.x + d.s * 1.5, d.y);
        c.ellipse(d.x, d.y, d.s * 1.5, d.s * 0.5, 0, 0, TAU);
      }
      c.fillStyle = colours().shade;
      c.fill();
    }
  });
  V.join('middle', drawDrops);
  V.join('front', drawSeeds);

  // For everybody else who gets something wet.
  TE.water = { crown, drop, wave, soak, gust, ground, padAt, drip, pluck };
})(typeof window !== 'undefined' ? window : globalThis);
