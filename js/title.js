/* Toadal Eclipse: before you are awake.
   Every time the pond is opened you are asleep in it, on your lily pad, and there is a fly on your nose. Whoever goes on wakes you. The fly notices as well,
   and leaves; and whoever is quick has it before it is gone, and a wart for it. Nothing goes on in the pond meanwhile: the clock is not running, and
   what they caught while you were away is counted up when you are awake (main.js, frame and back).
     open(o)       o: { fresh: there is nothing yet, begin(caught): on with the game, settings(), guide() }
     on            it is still the title. stage: 'asleep', 'waking', or '' when it is over
     step(dt)      main.js asks for this instead of everything else
     looks         how the menu looks: { name: { dress(box, o), hero, under, over, step, leave } }, one file each (js/title-*.js):
                     dress(box, o)          put the buttons into box, which lies over the whole pond. o: { fresh, items: [{ id, text }], pick(id) }
                     hero(W, H, U)          where he lies while he is asleep, if not where he always sits: { x, y, size }, size as a share of what it is
                     under(c, W, H, U, k)   painted on the water, before he is.   over(c, W, H, U, k): in front of him. k: 1, and down to 0 while the menu goes
                     step(dt, k)            whatever moves
                     leave()                somebody has chosen: the buttons are no longer there to be pressed, and there is GO seconds to be gone in */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    A = TE.audio,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => clamp((t - a) / (b - a));
  const GO = 0.55, // so long the menu takes to leave
    UP = 0.42, // the fly has noticed
    OUT = 2.9; // and so long it is on its way out
  const T = (TE.title = { on: false, stage: '', looks: {}, look: '', open, step, GO });
  let o = null, // what open() was told
    L = null, // the look
    box = null,
    t = 0,
    fly = null,
    had = null;

  function open(opts) {
    o = opts;
    T.on = true;
    T.stage = 'asleep';
    t = 0;
    L = T.looks[T.look] || Object.values(T.looks)[0] || {};
    had = { only: V.only, noFlies: V.noFlies, onTap: V.onTap };
    V.only = V.noFlies = true; // nobody else is there yet
    V.flies = [];
    V.onTap = tapped;
    document.documentElement.classList.add('titled');
    box = document.createElement('div');
    box.id = 'title';
    V.cv.parentNode.append(box);
    if (L.dress) L.dress(box, { fresh: o.fresh, items: [{ id: 'play', text: o.fresh ? 'New game' : 'Continue' }, { id: 'settings', text: 'Settings' }, { id: 'guide', text: 'Guide' }], pick });
    fly = { x: 0, y: 0, t: 0, rot: 0, gone: 0, by: null };
  }
  function pick(id) {
    if (T.stage !== 'asleep') return;
    A.start();
    if (id === 'settings') return o.settings();
    if (id === 'guide') return o.guide();
    A.sfx('tick');
    T.stage = 'waking';
    t = 0;
    box.inert = true;
    box.classList.add('gone');
    if (L.leave) L.leave();
  }
  function close(caught) {
    T.on = false;
    T.stage = '';
    V.only = had.only;
    V.noFlies = had.noFlies;
    V.onTap = had.onTap;
    box.remove();
    document.documentElement.classList.remove('titled');
    seat(1);
    o.begin(caught);
  }

  /* ---------- where he lies ---------- */
  // V.resize puts him where he always sits, and a look may want him somewhere else until he is awake.
  function seat(awake) {
    const h = V.hero;
    if (h.home0 && h.home0.W === V.W && h.home0.H === V.H) Object.assign(h, { x: h.home0.x, y: h.home0.y, size: h.home0.size });
    if (awake) return void delete h.home0;
    h.home0 = { x: h.x, y: h.y, size: h.size, W: V.W, H: V.H };
    const to = L.hero && L.hero(V.W, V.H, V.U),
      k = 1 - soft(T.stage === 'waking' ? ramp(t, GO * 0.5, GO + 0.7) : 0);
    if (!to) return;
    h.x = lerp(h.x, to.x === undefined ? h.x : to.x, k);
    h.y = lerp(h.y, to.y === undefined ? h.y : to.y, k);
    h.size *= lerp(1, to.size || 1, k);
  }
  // Fast asleep, and then one eye before the other.
  const eyes = () => (T.stage === 'asleep' ? [1, 1] : [1 - ramp(t, 0.3, 0.42), 1 - ramp(t, 0.62, 0.72)]);
  const breath = () => (V.calm ? 0 : Math.sin(V.t * 1.15));
  V.join('pose', (q, p) => {
    if (!T.on || !q.hero) return;
    const [a, b] = eyes(),
      down = T.stage === 'asleep' ? 1 : 1 - soft(ramp(t, 0.25, 0.7));
    p.wink = [a, b];
    p.blink = Math.min(a, b);
    p.squash = clamp((p.squash || 0) + down * (0.12 + 0.1 * breath()), -1, 1);
    p.nod = (p.nod || 0) + down * (3 + 1.6 * breath());
    if (T.stage === 'waking' && !fly.by) p.look = { x: clamp((fly.x - q.x) / (V.U * 0.4), -1, 1), y: clamp((fly.y - q.y) / (V.U * 0.5), -1, 1) };
  });

  /* ---------- the fly ---------- */
  // On his nose, wherever that is on him. The painted ones have theirs in the middle.
  function nose() {
    const h = V.hero,
      cast = TE.toads.cutOut(h) && TE.sheetTable.casts[h.id],
      [nx, ny] = cast ? cast.nose : [0, -58],
      z = h.size / 100;
    return [h.x + nx * z, h.y + (ny - 7 + (T.stage === 'asleep' ? 3 + 1.6 * breath() : 0)) * z];
  }
  function stepFly(dt) {
    const size = V.U * 0.062;
    fly.t += dt;
    fly.size = size;
    const up = T.stage === 'waking' ? t - UP : 0;
    if (fly.by) return; // your tongue has it
    if (up <= 0) {
      [fly.x, fly.y] = nose();
      fly.y -= size * 0.2;
      fly.from = [fly.x, fly.y];
      fly.still = true;
      return;
    }
    if (fly.still) {
      fly.still = false;
      A.sfx('flick');
    }
    // It goes up in front of his face, is not sure for a moment, and is off to the right.
    const k = up / OUT,
      [x, y] = fly.from,
      far = V.W * 1.1 - x,
      px = x + far * Math.pow(k, 2.2) - Math.sin(k * 9) * V.U * 0.13 * (1 - k),
      py = y - V.U * 0.42 * soft(ramp(k, 0, 0.6)) - Math.sin(k * 17) * V.U * 0.05 + V.U * 0.1 * ramp(k, 0.5, 1);
    fly.rot = clamp((px - fly.x) * 0.02, -0.5, 0.5);
    fly.x = px;
    fly.y = Math.max(size, py);
  }
  V.join('flies', c => {
    if (!T.on || !fly || fly.ate) return;
    TE.flies.drawFly(c, 'fly', fly.x, fly.y, fly.size, fly.t, fly.rot, fly.still ? 0.06 : undefined, '', fly.still ? { still: true, perch: { dx: 0.2, dy: -1 }, seed: 2 } : undefined);
  });
  // Every tap comes here as long as it is the title. Before he is awake he only sleeps a little louder.
  function tapped(x, y) {
    const h = V.hero;
    if (T.stage === 'asleep') {
      if (Math.hypot(x - h.x, (y - h.y + h.size * 0.45) * 1.2) < h.size * 1.1) h.sqv = 3;
      return true;
    }
    if (t < 0.3 || fly.by || V.tongues.some(g => g.q === h && !g.over)) return true;
    const near = Math.hypot(x - fly.x, y - fly.y) < V.reach() * 1.15;
    if (!near) {
      V.shoot(h, { x, y, dead: true });
      A.sfx('miss');
      return true;
    }
    fly.by = V.shoot(h, { x: fly.x, y: fly.y, dead: true }, {
      onHit: () => {
        fly.hit = true;
        A.sfx('lick');
      },
      onHome: () => {
        fly.ate = true;
        A.sfx('glp');
        h.gulp = 1;
      }
    });
    return true;
  }

  /* ---------- the clock ---------- */
  V.join('water', (c, W, H, U) => T.on && L.under && L.under(c, W, H, U, left()));
  V.join('front', (c, W, H, U) => T.on && L.over && L.over(c, W, H, U, left()));
  const left = () => (T.stage === 'waking' ? 1 - soft(ramp(t, 0, GO)) : 1);
  function step(dt) {
    t += dt;
    seat();
    V.step(dt);
    seat();
    stepFly(dt);
    if (fly.hit && fly.by && !fly.ate) [fly.x, fly.y] = [fly.by.x, fly.by.y];
    if (L.step) L.step(dt, left());
    if (T.stage !== 'waking') return;
    if (fly.ate) {
      fly.done = (fly.done || 0) + dt;
      if (fly.done > 0.45) close(true);
    } else if (!fly.by && t > UP + OUT) close(false);
    else if (t > UP + OUT + 3) close(false);
  }
})(typeof window !== 'undefined' ? window : globalThis);
