/* Toadal Eclipse: the living pond.
   This file only shows things and passes on taps. It asks the game what exists (TE.game) and tells it what was caught.
   Coordinates are CSS pixels. U is the "pond unit": every size on screen is a share of it, so phones and desktops match. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { oval, line, mix, alpha, TAU, smooth } = TE.draw;
  const { LOOKS, ONE, drawToad, tall, at: whereOn } = TE.toads; // whereOn(q, 'head'): where that is on this one, see toads.js
  const { drawFly } = TE.flies;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)];

  // Where everybody sits: [across 0..1, down the water 0..1], the best seats first. The hero is at .5, .7. Small ones crowd together.
  const SEATS = {
    common: [[0.392, -0.02], [0.616, -0.02], [0.84, -0.02], [0.728, -0.02], [0.504, -0.02]],
    peeper: [[0.185, 0.291], [0.23, 0.345], [0.14, 0.345], [0.208, 0.427], [0.253, 0.263]],
    redeye: [[0.774, 0.272], [0.846, 0.306], [0.912, 0.272], [0.828, 0.226]],
    bullfrog: [[0.881, 0.604], [0.958, 0.696], [0.895, 0.795]],
    dart: [[0.122, 0.153], [0.176, 0.19], [0.068, 0.19], [0.221, 0.135]],
    surinam: [[0.752, 0.706], [0.31, 0.5], [0.807, 0.601]],
    wood: [[0.807, 0.071], [0.876, 0.121], [0.754, 0.081]],
    cane: [[0.174, 0.504], [0.07, 0.512], [0.139, 0.584], [0.035, 0.641], [0.095, 0.721]],
    spadefoot: [[0.225, 1.03], [0.115, 1.014], [0.03, 1.03]],
    glass: [[0.778, 0.375], [0.842, 0.432], [0.722, 0.43]],
    goliath: [[0.1, 0.15], [0.94, 0.12]],
    clawed: [[0.965, 0.36], [0.03, 0.3]],
    axolotl: [[0.777, 0.991], [0.878, 1.03], [0.711, 1.03]],
    purple: [[0.242, 0.761]]
  };
  TE.paperToads.sit(SEATS);
  // Where the things you have licked are kept, in the order of data.js: [across, row]. The toads on the log sit in front of them, so
  // the ones on the far bank are arranged like people in a photograph: in the gaps, and behind, a little higher up. Whatever flies
  // hangs in the air over the cows, [across, 2, how high], and moves about a little. The giraffe and the Eiffel Tower have the right-hand end,
  // where no cow ever stands: nobody wants to see a giraffe that is smaller than the cow behind it. Out of paper it has legs and a tree (paper-bank.js).
  const SPOTS = [
    [0.03, 0], [0.322, 0], [0.672, 1], [0.222, 0], [0.902, 0], [0.272, 0], [0.784, 1], [0.955, 0], [0.165, 2, 0.17], [0.448, 1],
    [0.612, 2, 0.19], [0.232, 2, 0.145], [0.688, 2, 0.15], [0.078, 0], [0.765, 2, 0.195], [0.56, 1], [0.84, 2, 0.15], [0.35, 2, 0.155], [0.126, 1], [0.296, 2, 0.195]
  ];
  // The middle of one of them, and its size.
  const spot = i => {
    const [x, row, up = 0] = SPOTS[i],
      own = TE.paperBank && TE.paperBank.stand(i, row), // [how high its foot is, how large it is, and how far across]
      z = S.U * (own ? own[1] : [0.052, 0.05, 0.044][row]),
      drift = up && !S.calm ? Math.sin(S.t * 0.7 + i * 2.1) * S.U * 0.0035 : 0;
    return [((own && own[2]) || x) * (S.W - (S.lane ? 40 : 0)), S.hz * S.H - S.U * (up || (own ? own[0] : [-0.006, 0.024][row])) - z * 0.475 + drift, z];
  };
  const aloft = i => !!SPOTS[i] && SPOTS[i][1] === 2;
  // The cows: [across, how large, how far down the bank]. Out of paper there is a full row of toads in front of it, so there they stand further up,
  // in the gaps, and the small ones furthest. By the castle there is a wall behind them, and nowhere further to go.
  const HERD = [[0.245, 0.15, 0.012], [0.7, 0.13, 0.012], [0.36, 0.11, 0.012], [0.56, 0.1, 0.012], [0.05, 0.11, 0.012]],
    HILL = [[0.36, 0.102, -0.012], [0.7, 0.088, -0.014], [0.286, 0.074, -0.027], [0.595, 0.068, -0.026], [0.05, 0.074, -0.027]],
    WALL = HILL.map(([x, z, y], i) => (i < 2 ? [x, z, y] : [x, z * 1.12, -0.014])),
    herd = i => (!TE.paperPond.now ? HERD : G().state.pond === 'moat' ? WALL : HILL)[i];
  const PLUMP = { goliath: 0.6, bullfrog: 0.72, cane: 0.74, axolotl: 0.86, surinam: 0.86, spadefoot: 0.86 };
  const NO_PAD = { surinam: 1, spadefoot: 1, goliath: 1, axolotl: 1, purple: 1 },
    NO_TONGUE = { surinam: 1, clawed: 1, axolotl: 1, purple: 1 },
    padless = q => !!NO_PAD[q.id] && !q.hero && !q.at; // in the water, or in the mud, and with nothing under it

  const S = {
    cv: null,
    c: null,
    W: 0,
    H: 0,
    U: 0,
    phone: false, // on a phone, whichever way it is held, once there is a shop: next to no room under your feet, and the narrator needs that
    dpr: 1,
    t: 0,
    hz: 0.55,
    bg: null,
    welcome: () => false, // see ui.js
    flies: [],
    toads: [],
    tongues: [],
    bits: [],
    pops: [],
    rings: [],
    says: [],
    smacks: [],
    puffs: [],
    later: [],
    gliders: [],
    babies: [],
    ptr: { x: 0, y: 0, in: false, down: false, mouse: false, wet: false },
    hudW: 0,
    hudH: 0,
    slips: null, // { w, h }: how far the slips with the weather go, below the count. Only if they are paper (ui.js)
    tag: null, // [left, top, right, bottom]: how far you have got, beside the ruler. That one as well
    get clear() {
      return S.slips ? Math.max(S.hudH, S.slips.h) : S.hudH; // below this nobody is in the way
    },
    hero: null,
    shake: 0,
    calm: false,
    moon: { x: 0.79, y: 0.2, r: 0.1, gone: false },
    big: 0,
    owed: {},
    only: false,
    rainK: 0,
    air: { rain: 0, after: 0 }, // the weather, as the light sees it (weather.js)
    crowd: 1,
    lampK: 0,
    flash: 0,
    purpleUp: 0,
    strained: false, // your tongue is as far out as it goes, and there is nothing else it could do (chase.js)
    wrapping: new Set(), // parcels that belong to Susan already and are not in the web yet
    flower: [1.04, 0.02], // where the lotus is on your lily pad, in your own size: to the right, and down (nest.js moves it, if there is a nest there)
    jig: { x: 0, y: 0, lx: 0, ly: 0 }, // Susan, when something is pulling at her, and where she is looking
    hover: false,
    bigFlies: 1,
    words: 0, // how much is written on the pond (main.js, comfort)
    busyUI: false,
    seen: 1, // how much there is to see of what stays from life to life: the far bank, Susan, the flower. It comes back a little after you do.
    tied: false,
    coming: {}, // landmarks that have been licked, but have not got here yet
    others: [], // toads who are here and are nobody's yet: painted, stepped and touched like everybody else (court.js)
    play: {}, // what is being played with on the far bank, by name: { hop, turn, sq, draw, ... } (answers.js)
    lively: 0, // until when the far bank is painted more often than it need be
    spider: null // what Susan is doing, if she is doing something: { x, y, wipe, rub, shut }
  };
  // Other files join in here. Each layer is a list of functions (c, W, H, U), painted in this order:
  //   moon: on the Moon, and like the Moon behind the trees. sky: behind the far bank. water: on the water, under the lily pads. middle: over the toads, under the flies and tongues.
  //   flies: with the flies. front: over the pond, under the numbers. top: over everything.
  //   bank: with the cows. Only refreshed nine times a second, but it gets the air of the far bank, and lies in the water.
  //   mirror: what stands behind the far bank, once more, for the water to show upside down (mirror.js). The same places as always.
  // join('step', dt => ...)              every frame, with the time gone by
  // join('touch', (x, y, r, how) => ...) sees every tap ('tap') and every place the long tongue goes ('hold') before the flies do;
  //                                      say true if it was yours, and nobody else gets it
  // join('hand', (what, x, y, e) => ...) sees the pointer itself: 'down', 'move' (pressed or not: S.ptr.down) and 'up'; say true to keep it
  // join('pose', (q, pose) => ...)       may change how a toad is drawn this frame (see drawToad); pose.x, pose.y move it a little
  // join('worn', (c, q, pose, at, z) => ...)  paints on a toad the moment it has been drawn (a hat that is in the air)
  // join('toad', (q, x, y) => ...)       a toad has been touched, just there. Say true if you have seen to it
  // join('poke', (x, y, caught) => ...)  a real tap, once the flies, the Moon and the toads have had their chance. caught: a fly was had
  //                                      by the same tap, so keep it short. Say true if there was something there and it has answered
  // join('miss', (x, y) => ...)          a tap that none of those wanted; say true if it was yours
  // join('land', (x, y, size) => ...)    something has come down in the water; say true if you have shown the drops
  // join('drop', (q, x, y, on) => ...)   a toad has been let go of here, over somebody's head or not; say true if you have seen to it
  // join('swallow', (load, lucky) => ...) your own mouth has just shut on all of this; lucky: one of them went down with a bump
  // join('under', (c, q, at) => ...)     between a toad and whatever it is sitting on
  // join('number', o => ...)             may change the number over your own catch: o is what pop() gets, and o.lick what it was for
  // join('worth', (r, w) => ...)         a lick of yours is about to be told: r = { n, count, words?, gold? }. Add to it what else was on the tongue.
  //                                      w is the long tongue, if it was that one, and w.on is what was stuck to it
  // join('lure', (x, y, far) => ...)     something nearer than far that is not a fly but wants licking: { x, y }, for whoever is not pointing
  // A third argument of true puts you first in the line.
  // join('among', () => [{ v, draw(c, W, H, U) }, ...])  something that is in among the toads (a present, a swimmer): painted in its turn, by v
  // stir(k, y): the water shakes (mirror.js), from 0 to 1, near y or everywhere.
  // Smaller things: q.dx is how far a toad has slid on its pad, q.dip how far it has sunk with it. S.stare: until when everybody looks at you.
  // S.hushed: until when every fly hangs where it is. S.ink(q): what its tongue is made of today.
  // hit(x, y, r, gold): your own tongue has landed on something, with a star that is r large. bang(f) says how large that is for this fly.
  // addUp(x, y, n, o): so many flies are yours, and it is one number for as long as you are in a hurry. o is what pop() gets.
  // S.few: how much of the usual crowd of flies is about, if something else has the sky for a while.
  // join('seat', q => ...)               somebody new has taken a seat (not while loading, and not after time away)
  // join('way', (what, i) => ...)        a cow, a log or a king that is not in its place yet: { x, y } is how far from it, { gone } not here at all
  // join('size', q => ...)               how much larger or smaller than usual somebody is: 1.1. Afterwards V.seat(q) measures it again
  // join('many', (id, n) => ...)         how many of a kind sit in the pond, if it is not n just now
  // A toad that is somewhere else for a while has q.away = { x, y, size?, v? }: that is where it is drawn, touched and sorted.
  // q.paint = (c, draw) => ...           turns, stretches or cuts off a toad, and calls draw()
  // S.whip.by = (whip, dt) => ...        somebody else has hold of the long tongue, and says where it goes until they reel() it in
  // q.at = q => ... says where somebody sits who has a place of their own, and not one of the SEATS (court.js). They always have a lily pad.
  // q.pad = { a, k } is how its lily pad is lying just now: tilted by a, and k times its size. q.hidden: nobody is there yet.
  // S.room = { width, height, hz, k, to }: the pond has only so much of its canvas, because something is on its way in over the edge (page.js).
  // After every change resize(). k: how far it has come, to: what there will be in the end. The picture behind everybody is stretched meanwhile.
  // q.rare: it is one of the rare ones, and looks like it.
  const layers = { moon: [], sky: [], bank: [], water: [], middle: [], flies: [], front: [], top: [] },
    hooks = { step: [], touch: [], hand: [], pose: [], worn: [], toad: [], poke: [], miss: [], land: [], drop: [], swallow: [], under: [], number: [], worth: [], lure: [], seat: [], way: [], among: [] };
  const join = (where, fn, first) => (hooks[where] || layers[where])[first ? 'unshift' : 'push'](fn);
  // What is on. Every file that sometimes has something large going on says so in here, under a name of its own, and whoever was only
  // thinking of starting something by themselves asks first. V.taken('bets'): is there anything on that is not a bet?
  const stage = {
    pond: () => S.only || S.egg || S.leaving || S.noHero || S.big > 0 || !!S.belch || !!(TE.finale && TE.finale.on) || S.welcome() || !!document.querySelector('dialog') // welcome: there is a card up that says how long you were gone
  };
  const taken = but => Object.keys(stage).some(k => k !== but && stage[k]());
  Object.assign(hooks, { size: [], many: [] });
  layers.mirror = [];
  const heard = (what, x, y, e) => hooks.hand.some(fn => fn(what, x, y, e));
  const lured = (x, y, far) => hooks.lure.map(fn => fn(x, y, far)).find(Boolean);
  // A mistake in one of these files is said out loud (three times, and then no more), and the rest of the pond carries on without it.
  const told = {};
  function oops(e) {
    const k = String(e && e.message);
    if ((told[k] = (told[k] || 0) + 1) > 3) return;
    setTimeout(() => {
      throw e;
    });
  }
  // The brush goes back into the jar the way it was found.
  function mend(c) {
    for (let i = 0; i < 40; i++) c.restore();
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  const paint = (where, c) => {
    for (const fn of layers[where])
      try {
        fn(c, S.W, S.H, S.U);
      } catch (e) {
        mend(c);
        oops(e);
      }
  };
  const G = () => TE.game,
    count = id => {
      const d = G().derived.toad[id];
      return id === 'axolotl' ? G().state.axo : d ? d.n : 0;
    };

  /* ---------- size ---------- */
  function resize() {
    const r = S.room || S.cv.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    S.W = r.width;
    S.H = r.height;
    const was = S.U;
    S.U = Math.min(S.W, S.H * 1.15);
    // whoever is in the air already grows with the window, or the first fly of a window that opened small stays small for good
    if (was)
      for (const f of S.flies) {
        f.size *= S.U / was;
        if (f.grip) f.grip *= S.U / was;
      }
    S.phone = S.H < 460 || (S.W < 640 && S.H < S.W * 1.5);
    if (!S.room) {
      S.dpr = Math.min(root.devicePixelRatio || 1, 2) * (S.slow ? 0.8 : 1);
      S.cv.width = Math.round(S.W * S.dpr);
      S.cv.height = Math.round(S.H * S.dpr);
      TE.flies.dpr = S.dpr;
    }
    S.hz = r.hz || (S.H / S.W > 1.25 ? 0.6 : 0.55);
    S.moon.y = clamp(0.115 + (0.1 * S.U) / S.H, 0.17, 0.25);
    S.moon.x = lerp(0.64, 0.79, clamp((S.W - 430) / 140, 0, 1)); // on a phone it would hang behind the ladder and the button for the sound
    if (S.hero) {
      seat(S.hero);
      S.cv.parentNode.style.setProperty('--head', Math.round(S.H - whereOn(S.hero, 'top', S.hero, 6).y) + 'px');
    }
    for (const q of [...S.toads, ...S.others]) seat(q);
    if (S.alive && !S.room) draw(); // changing a canvas's size wipes it, so paint again before anybody sees
  }
  const waterY = v => S.H * (S.hz + (1 - S.hz) * (0.05 + 0.9 * v)),
    depthOf = y => ((y / S.H - S.hz) / (1 - S.hz) - 0.05) / 0.9; // and back: how near something is that touches the water at y
  // If the stork is king he stands on the far bank, where the cows are, with his feet in the grass. Whoever needs him asks here.
  const kingAt = () => ({ x: S.W * 0.47, y: S.hz * S.H - S.U * 0.008, z: S.U * 0.27 });
  function seat(q) {
    if (q.at) return q.at(q);
    const L = LOOKS[q.id],
      room = S.lane ? 40 : 0;
    q.x = q.hero ? q.u * S.W : q.u * (S.W - room);
    q.y = waterY(q.v);
    q.size = q.hero ? S.U * 0.172 * L.scale * heroScale(q.id) : S.U * 0.2 * (0.4 + 0.5 * q.v) * S.crowd * L.scale * (PLUMP[q.id] || 0.92);
    for (const fn of hooks.size) q.size *= fn(q) || 1;
  }
  // The more of them there are the smaller they sit, so there is always some water. You stay as you are.
  const crowded = () => 1 - 0.12 * clamp((S.toads.length - 24) / 12, 0, 1);
  function shuffleUp(dt) {
    const to = crowded();
    if (S.crowd === to) return;
    const was = S.crowd;
    S.crowd = to < was ? Math.max(to, was - dt * 0.2) : Math.min(to, was + dt * 0.2);
    for (const q of S.toads) q.size *= S.crowd / was;
  }
  const heroScale = id => (id === 'you' ? 1 : (1.25 / LOOKS[id].scale) * clamp(0.75 + LOOKS[id].scale * 0.25, 0.85, 1.12)); // whatever you are, you are the main character

  /* ---------- toads ---------- */
  const blank = () => ({
    blink: 0,
    nextBlink: rnd(0.5, 5),
    look: { x: 0, y: -0.4 },
    aim: { x: 0, y: -0.4 },
    open: 0,
    puff: 0,
    puffTo: 0,
    sq: 0,
    sqv: 0,
    hop: 0,
    hopv: 0,
    busy: 0,
    seed: Math.random() * 9,
    vy: 0,
    dropY: 0,
    dx: 0,
    dip: 0,
    full: 0,
    lean: 0,
    leanTo: 0,
    wings: 0,
    side: 0
  });
  // Everybody keeps their name from life to life, because it is always them who come back. The first is always Gerald.
  function newToad(id, i, drop) {
    const p = SEATS[id][i],
      q = Object.assign(blank(), { id, i, u: p[0], v: p[1], name: (TE.text.NAMES[id] || [])[i] || 'Gerald' });
    seat(q);
    if (drop) q.dropY = -S.H * 0.35 - q.y * 0.4;
    return q;
  }
  function makeHero(id) {
    const old = S.hero;
    S.hero = Object.assign(blank(), { id: id || 'you', hero: true, u: 0.5, v: 0.7, seed: 1, hats: old ? old.hats : [], warts: old ? old.warts : 0 });
    seat(S.hero);
  }
  const showCount = n => clamp(n, 0, 5); // the first five of every kind are there one for one: whoever you have paid for is sitting there
  // Match the toads on screen to the toads owned.
  function syncToads(quiet) {
    if (S.leaving) return;
    for (const id in SEATS) {
      const want = hooks.many.reduce((n, fn) => fn(id, n), Math.min(SEATS[id].length, showCount(count(id)))),
        have = S.toads.filter(q => q.id === id && !q.at).length;
      for (let i = have; i < want; i++) {
        const q = newToad(id, i, !quiet && !NO_PAD[id]);
        S.toads.push(q);
        if (!quiet) for (const fn of hooks.seat) fn(q);
      }
      if (have > want) S.toads = S.toads.filter(q => q.id !== id || q.at || q.i < want);
    }
    S.toads.sort((a, b) => a.v - b.v);
    if (quiet) shuffleUp(9);
  }
  const plop = q => {
    q.sqv = 9;
    splash(q.x, q.y, q.size);
    TE.audio.sfx('plop', { size: LOOKS[q.id].scale, pan: q.u * 1.4 - 0.7 });
  };
  // Two of them live in the mud. How far out they are, 0 to 1; q.rise says so if one of them has plans of its own.
  const risen = q =>
      q.rise !== undefined ? q.rise : q.id === 'spadefoot' ? S.mudK || 0 : clamp(S.purpleUp, 0, 1) || (G().derived.toad.purple.total > 0 ? 1 : 0),
    muddy = q => !q.hero && !q.at && (q.id === 'spadefoot' || q.id === 'purple'),
    sunk = q => (muddy(q) ? (1 - risen(q)) * whereOn(q, 'bed') : 0);
  const where = q => {
    const p = place(q);
    return { x: p.x + (q.dx || 0), y: p.y + q.dropY - q.hop + sunk(q) };
  }; // its feet, as they are drawn
  // The same for any other part of it, with the way it has slid on its pad, and how far it leans.
  const partOf = (q, what) => {
    const p = place(q);
    return whereOn(q, what, { x: p.x + (q.dx || 0), y: p.y + (q.dip || 0) + q.dropY - q.hop + sunk(q), size: p.size }, 0, q.lean || 0);
  };
  function stepToad(q, dt) {
    if (q.home && (q.home.t += dt) >= q.home.d) {
      q.home = null;
      plop(q);
    }
    if (q.dropY) {
      q.vy += S.H * 5 * dt;
      q.dropY += q.vy * dt;
      if (q.dropY >= 0) {
        q.dropY = 0;
        q.sqv = 9;
        splash(q.x, q.y, q.size);
        TE.audio.sfx('plop', { size: LOOKS[q.id].scale, pan: q.u * 1.4 - 0.7 });
      }
    }
    // a spring, in small steps: in large ones, on a slow machine, it never settles down
    for (let n = Math.ceil(dt / 0.02), i = 0; i < n; i++) {
      q.sqv += ((-q.sq * 260 - q.sqv * 15) * dt) / n;
      q.sq = clamp(q.sq + (q.sqv * dt) / n, -1.2, 1.2);
    }
    if (q.hop || q.hopv) {
      q.hopv -= S.U * 3.4 * dt;
      q.hop += q.hopv * dt;
      if (q.hop <= 0) {
        q.hop = 0;
        q.hopv = 0;
        q.sqv = 6;
      }
    }
    q.nextBlink -= dt;
    if (q.nextBlink < 0) {
      q.blinkT = 0.16;
      q.nextBlink = Math.random() < 0.2 ? 0.25 : rnd(1.6, 6);
    }
    if (q.blinkT > 0) {
      q.blinkT -= dt;
      q.blink = Math.sin(clamp(q.blinkT / 0.16, 0, 1) * Math.PI);
    } else q.blink = 0;
    if (q.happy > 0) {
      q.happy -= dt;
      q.blink = 1;
    }
    q.thinkIn = (q.thinkIn || 0) - dt;
    if (q.thinkIn < 0) {
      q.thinkIn = rnd(0.2, 0.7);
      aimEyes(q);
    }
    const k = 1 - Math.pow(0.0009, dt);
    q.look.x += (q.aim.x - q.look.x) * k;
    q.look.y += (q.aim.y - q.look.y) * k;
    q.open += ((q.busy > 0 ? 1 : 0) - q.open) * Math.min(1, dt * (q.busy > 0 ? 26 : 60)); // it shuts a good deal faster than it opens
    if (q.busy > 0) q.busy -= dt;
    q.puff += (q.puffTo - q.puff) * Math.min(1, dt * (q.puffTo > q.puff ? 20 : 9));
    if (q.puffTo > 0 && (q.puffT -= dt) <= 0) q.puffTo = 0;
    if (q.gulp > 0 && (q.gulp = Math.max(0, q.gulp - dt * 4.2)) === 0 && q.gulps && q.gulps.length) {
      q.side = q.gulps.shift();
      q.gulp = 1;
      q.sqv += 4;
      TE.audio.sfx('glp', { big: true });
    }
    if (q.wings > 0) q.wings = q.busy > 0 ? 0 : Math.max(0, q.wings - dt * 6.5);
    if (q.hero) q.lean += (q.leanTo - q.lean) * Math.min(1, dt * 26);
    if (!q.hero && q.busy <= 0 && !S.calm && Math.random() < dt * (G().state.buffs.dance ? 1.6 : 0.012)) hop(q, 0.5);
    q.breath = Math.sin(S.t * 1.9 + q.seed * 3) * 0.055;
  }
  function aimEyes(q) {
    const { x: hx, y: hy } = whereOn(q, 'gaze');
    let best = null,
      bd = 1e9;
    if (S.lookAt) best = S.lookAt;
    else if (S.stare > S.t && !q.hero) best = whereOn(S.hero, 'face');
    else if (q.aimAt && q.aimAt.t > S.t) best = q.aimAt;
    else {
      for (const f of S.flies) {
        if (f.dead || (f.still && !q.hero)) continue;
        const d = Math.hypot(f.x - hx, f.y - hy) * (f.special ? 0.25 : 1);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      if (S.ptr.in && (q.hero || Math.random() < 0.3)) best = S.ptr;
    }
    if (!best) {
      q.aim.x = Math.sin(S.t + q.seed) * 0.5;
      q.aim.y = -0.3;
      return;
    }
    const dx = best.x - hx,
      dy = best.y - hy,
      m = Math.hypot(dx, dy) || 1,
      k = Math.min(1, m / (S.U * 0.12));
    q.aim.x = (dx / m) * k;
    q.aim.y = (dy / m) * k;
  }
  function hop(q, p = 1) {
    if (q.hop || q.dropY || q.up || q.home || q.away || padless(q) || (q.id === 'goliath' && p < 1)) return;
    q.hopv = S.U * 0.62 * p;
    q.sqv = -4;
  }
  function puffUp(id, dur = 0.26, power = 0.9) {
    if (S.solo) return; // somebody is singing, and it is not the chorus (answers.js)
    for (const q of S.toads)
      if (q.id === id && Math.random() < 0.75) {
        q.puffTo = power;
        q.puffT = dur;
      }
  }
  // Where a tongue starts. If the rest of it is round somebody's own face just now, that is the far end of it (q.curl, moments.js).
  const mouthOf = q => q.curl || partOf(q, 'mouth');

  /* ---------- flies ---------- */
  const flyTop = () => S.H * 0.08,
    flyBottom = () => S.H * (S.hz - 0.02);
  function newFly(type = 'fly', o = {}) {
    const side = Math.random() < 0.5,
      odd = type !== 'fly' && type !== 'space' && type !== 'star',
      f = {
        type,
        x: side ? S.W + 20 : -20,
        y: rnd(flyTop() + S.H * 0.06, flyBottom()),
        vx: 0,
        vy: 0,
        wait: 0,
        t: Math.random() * 50,
        seed: Math.random() * 99,
        size: S.U * (odd ? 0.088 : rnd(0.052, 0.064)) * S.bigFlies,
        rot: 0,
        special: odd,
        grow: 0,
        ...o
      };
    // Some are further away and some are nearer, but they are all as easy to catch as each other: grip is the size your tongue thinks they are.
    if (!odd && !o.size) {
      const k = Math.random();
      f.deep = k < 0.35 ? -1 : k < 0.8 ? 0 : 1;
      if (f.deep) f.size = S.U * (f.deep < 0 ? rnd(0.044, 0.05) : rnd(0.066, 0.074)) * S.bigFlies;
      f.grip = S.U * 0.058 * S.bigFlies;
    }
    if (o.x === undefined && Math.random() < 0.5) {
      f.x = rnd(0.1, 0.9) * S.W;
      f.y = -16;
    }
    wander(f, true);
    return f;
  }
  // The counter and the buttons are in front of the sky, and a fly behind them cannot be seen or tapped.
  const behind = (x, y, room = 0) => (x > S.W - 130 && y < 84 + room) || (x < S.hudW + 14 && y < S.hudH + 22 + room);
  function wander(f, inward) {
    for (let i = 0; i < 6; i++) {
      f.wx = rnd(inward ? 0.16 : 0.06, inward ? 0.84 : 0.92) * S.W;
      f.wy = rnd(flyTop(), flyBottom());
      if (!behind(f.wx, f.wy, S.U * 0.03)) break;
    }
    f.wait = Math.random() < 0.3 ? rnd(0.2, 0.9) : 0;
    f.perch = null;
  }
  // Now and then an ordinary fly sits down. Toads cannot see it then. You can.
  function perch(f) {
    const spots = [...S.toads.filter(q => !NO_PAD[q.id] && !q.dropY && q.id !== 'clawed'), S.hero].filter(Boolean),
      q = pick(spots),
      edge = Math.random() < 0.6,
      d = Math.random() < 0.5 ? -1 : 1;
    if (!q || S.flies.some(o => o.perch && o.perch.q === q)) return;
    f.perch = edge ? { q, dx: d * (whereOn(q, 'pad', ONE).rx - 0.2), dy: 0.04 } : { q, dx: d * 0.2, dy: whereOn(q, 'top', ONE, 2).y };
    f.wait = 0;
  }
  const STYLE = {
    horse: 1.5,
    dragon: 2.3,
    may: 1.25,
    robber: 1.2,
    stone: 0.45,
    crane: 0.55,
    butter: 0.8,
    house: 0.5,
    time: 0.9,
    gold: 1.15,
    dance: 0.9,
    lord: 0.5
  };
  const roost = p => (p.dy < -0.5 ? place(p.q) : p.q); // on its head, wherever that is, or on its pad, which has not moved
  function stepFly(f, dt) {
    if (S.hushed > S.t) return;
    f.t += dt;
    f.grow = Math.min(1, f.grow + dt * 3.2);
    if (f.hurt) f.hurt = Math.max(0, f.hurt - dt);
    if (f.held) return;
    if (f.still) {
      f.stay -= dt;
      if (f.daze) {
        // upside down, and thinking about it
        f.daze += dt;
        const k = clamp(f.daze / 0.2, 0, 1),
          b = f.stay < 0.16 ? clamp(f.stay / 0.16, 0, 1) : 1;
        f.rot = Math.PI * (1 + 0.35 * Math.sin(k * Math.PI)) * k * b + Math.sin(f.t * 2.2 + f.seed) * 0.16;
        f.y = Math.min(f.y + S.U * 0.02 * dt, flyBottom() + S.H * 0.03);
        f.x += Math.sin(f.t * 1.7 + f.seed) * S.U * 0.02 * dt;
        if (f.stay < 0) f.daze = 0;
      }
      const p = f.perch;
      if (p) {
        const s = roost(p),
          z = s.size || p.q.size;
        f.x = s.x + p.dx * z;
        f.y = s.y + p.dy * z - p.q.hop;
      }
      if (f.stay < 0) {
        f.still = false;
        wander(f);
        f.vy = -S.U * 0.2;
      }
      return;
    }
    if (f.perch) {
      const s = roost(f.perch),
        z = s.size || f.perch.q.size;
      f.wx = s.x + f.perch.dx * z;
      f.wy = s.y + f.perch.dy * z;
    }
    const sp = S.U * 0.2 * (STYLE[f.type] || 1) * (f.flee || 1) * (f.deep < 0 ? 0.8 : f.deep > 0 ? 1.12 : 1),
      dx = f.wx - f.x,
      dy = f.wy - f.y,
      d = Math.hypot(dx, dy) || 1;
    if (f.perch && d < S.U * 0.016) {
      f.still = true;
      f.stay = rnd(6, 12);
      f.vx = f.vy = 0;
      f.rot = f.perch.dx * 0.2;
      return;
    }
    if (f.wait > 0) {
      f.wait -= dt;
      f.vx *= 0.92;
      f.vy *= 0.92;
    } else {
      const k = Math.min(1, dt * (f.perch ? 8 : 3.4));
      f.vx += ((dx / d) * sp - f.vx) * k;
      f.vy += ((dy / d) * sp - f.vy) * k;
      if (d < S.U * 0.05 && !f.perch && !f.leaving) {
        if (!f.special && Math.random() < 0.16) {
          perch(f);
          if (!f.perch) wander(f);
        } else wander(f);
      }
    }
    const j = S.U * (f.perch ? 0.015 : 0.055),
      n = f.t * 5 + f.seed;
    let ox = Math.sin(n * 1.7) * j,
      oy = Math.cos(n * 1.3) * j;
    if (f.type === 'horse') oy = -Math.abs(Math.sin(f.t * 9)) * S.U * 0.3;
    if (f.type === 'dance') {
      ox = Math.sin(f.t * 6) * S.U * 0.16;
      oy = Math.cos(f.t * 12) * S.U * 0.05;
    }
    if (f.type === 'stone') {
      ox = 0;
      oy = Math.sin(f.t * 3) * S.U * 0.02;
    }
    if (f.type === 'butter') oy = Math.sin(f.t * 5) * S.U * 0.14;
    const y0 = f.y,
      low = flyBottom() + S.H * 0.03;
    f.x += (f.vx + ox) * dt;
    f.y += (f.vy + oy) * dt;
    if (!f.perch && !f.leaving) {
      // The sky holds those who are in it. Whoever has been sitting on a lily pad has to fly up there first, and has not arrived yet.
      if (y0 >= flyTop() * 0.7 && y0 <= low) f.y = clamp(f.y, flyTop() * 0.7, low);
      if (behind(f.x, f.y)) {
        f.y += S.U * 0.5 * dt;
        f.vy = Math.max(f.vy, S.U * 0.1);
      }
    }
    f.rot = clamp((f.vx / (sp || 1)) * 0.32, -0.5, 0.5);
  }

  /* ---------- tongues ---------- */
  // Out, stuck, home again with the fly on the end of it, and down. Whatever a tongue has caught rides back on it.
  function shoot(q, target, o = {}) {
    const m = mouthOf(q);
    let from = null,
      riders = [];
    // You have one tongue. If it is out already it goes on from where it is, and what was on it starts running home.
    if (q.hero && !o.solo) {
      if (S.whip) haul(S.whip);
      const was = S.tongues.find(g => g.q === q && !g.over && !g.solo);
      if (was) {
        if (!was.hit && was.onHit) {
          was.hit = true;
          was.onHit(was);
        }
        was.over = true;
        from = { x: was.x, y: was.y };
        riders = [...was.riders, ...was.load.map((f, i) => ({ id: f.id, size: f.size, seed: f.t, t: -0.03 * i, lucky: f.lucky, ...TE.paperToads.left(was, f) }))];
      }
    }
    const d = from ? Math.hypot(target.x - from.x, target.y - from.y) : Math.hypot(target.x - m.x, target.y - m.y),
      out = o.out ? clamp(o.out, 0.045, 0.16) : from ? clamp(0.03 + (d / S.U) * 0.06, 0.03, 0.09) : flight(d);
    if (q.hero && !o.quiet) TE.audio.sfx('flick', { out: out * (o.soon || 1), v: from ? 0.6 : 1 }); // quiet: it was not your idea
    const g = {
      from,
      riders,
      solo: o.solo,
      q,
      target,
      m,
      tx: target.x,
      ty: target.y,
      t: 0,
      k: 0,
      x: m.x,
      y: m.y,
      out: o.out || (from ? clamp(0.03 + (d / S.U) * 0.06, 0.03, 0.09) : flight(d)),
      soon: o.soon || 1, // after how much of that it counts
      hold: o.hold || 0.02,
      back: clamp(0.09 + (d / S.U) * 0.1, 0.1, 0.24),
      load: [],
      w: S.U * 0.0125 * (o.w || 1) * clamp(q.size / (S.U * 0.23), 0.42, 1.2),
      bend: rnd(-0.16, 0.16),
      hit: false,
      onHit: o.onHit,
      onHome: o.onHome,
      chain: o.chain || null
    };
    S.tongues.push(g);
    q.busy = 0.3;
    if (q.hero && !S.calm) {
      q.leanTo = clamp((target.x - m.x) / S.U, -1, 1) * 0.17;
      q.sqv -= 5;
    }
    q.aimAt = { x: target.x, y: target.y, t: S.t + 0.25 };
    aimEyes(q);
    return g;
  }
  const eOut = t => 1 - Math.pow(1 - t, 3),
    eIn = t => t * t;
  function stepTongue(g, dt) {
    if (g.over) return;
    g.t += dt;
    if (g.riders.length) {
      for (const b of g.riders) b.t += dt;
      const down = g.riders.filter(b => b.t >= 0.17);
      if (down.length) {
        g.riders = g.riders.filter(b => b.t < 0.17);
        if (!(g.q.gulp > 0.3)) g.q.gulp = 1;
        TE.audio.sfx('glp');
        for (const fn of hooks.swallow) fn(down, down.some(b => b.lucky));
        G().emit('swallow');
      }
    }
    const m = (g.m = mouthOf(g.q));
    if (!g.hit) {
      if (!g.target.dead) {
        g.tx = g.target.x;
        g.ty = g.target.y;
      }
      if (g.t >= g.out * g.soon) {
        if (g.soon < 1) g.out = g.t; // there it is
        g.hit = true;
        if (g.onHit) g.onHit(g);
        TE.paperToads.hops(g);
      }
    }
    const home = g.out + g.hold;
    const e = g.t < g.out ? eOut(g.t / g.out) : 1;
    g.k = g.t < g.out ? (g.from ? 1 : e) : 1 - eIn(clamp((g.t - home) / g.back, 0, 1));
    g.x = g.from && g.t < g.out ? lerp(g.from.x, g.tx, e) : lerp(m.x, g.tx, g.k);
    g.y = g.from && g.t < g.out ? lerp(g.from.y, g.ty, e) : lerp(m.y, g.ty, g.k);
    if (g.t > home + g.back) {
      g.over = true;
      swallow(g);
    }
  }
  const flight = d => clamp(0.045 + (d / S.U) * 0.05, 0.05, 0.11), // how long a tongue is in the air
    TOUCH = 0.6, // it is slow at the end: after this much of the time it is 94% of the way, and seen to touch. Yours counts from there
    STUCK = 0.05; // three frames, in which you can see that it has
  // A caught fly stops being a fly and becomes something on a tongue.
  function stick(g, f) {
    f.dead = true;
    g.load.push({ id: f.look || f.type, x: f.x, y: f.y, size: f.size * f.grow * (f.special ? 1.12 : 1), rot: f.rot || 0, t: f.t, big: f.special });
  }
  // Toads shut their eyes to swallow, because it is the eyes that push it down.
  function swallow(g) {
    const q = g.q;
    q.sqv += g.load.length ? 7 : 4;
    if (!g.load.length) return;
    const last = !S.tongues.some(o => o !== g && o.q === q && !o.over) && !(q.hero && S.whip);
    if (!(q.gulp > 0.45)) {
      q.gulp = 1;
      q.side = 0;
    }
    if (last) q.busy = 0;
    if (q.hero) {
      TE.audio.sfx('glp', { big: g.feast });
      G().emit('swallow'); // the count takes a bite when you do
      if (last) q.wings = 1; // the wings always go last
      // Something large takes three goes: one eye, the other eye, and then both together.
      if (g.feast && last && S.t - (S.feasted || -9) > 1.5) {
        S.feasted = S.t;
        q.side = -1;
        q.gulps = [1, 0];
        q.puffTo = 0.62;
        q.puffT = 0.75;
      }
    }
    if (g.onHome) g.onHome(g);
    if (q.hero) for (const fn of hooks.swallow) fn(g.load, g.lucky);
  }
  // What a tongue is made of. Pink, unless something it caught has got into it (powers.js). k: how thick.
  const PINK = { edge: '#a82a4c', mid: '#ff6d8a', core: 'rgba(255,214,222,.75)', wet: 'rgba(255,230,235,.9)', k: 1 },
    inkOf = q => (S.ink && S.ink(q)) || PINK;
  // line: where it goes, from the mouth of q outwards. [x, y] is a point, and [cx, cy, x, y] a curve to x, y.
  function tonguePath(c, w, line, q = S.hero) {
    const ink = inkOf(q),
      [ex, ey] = line[line.length - 1].slice(-2),
      path = () => {
        c.beginPath();
        c.moveTo(...line[0]);
        for (const p of line.slice(1)) p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p);
      };
    if (TE.toads.cutOut(q)) return TE.paperToads.path(c, w, line, ink, q);
    w *= ink.k;
    c.lineCap = c.lineJoin = 'round';
    path();
    c.lineWidth = w * 1.75;
    c.strokeStyle = ink.edge;
    c.stroke();
    path();
    c.lineWidth = w * 1.12;
    c.strokeStyle = ink.mid;
    c.stroke();
    path();
    c.lineWidth = w * 0.3;
    c.strokeStyle = ink.core;
    c.stroke();
    oval(c, ex, ey, w * 1.35, w * 1.35);
    c.fillStyle = ink.edge;
    c.fill();
    oval(c, ex, ey, w * 1.02, w * 1.02);
    c.fillStyle = ink.mid;
    c.fill();
    oval(c, ex + w * 0.3, ey - w * 0.35, w * 0.34, w * 0.28);
    c.fillStyle = ink.wet;
    c.fill();
  }
  // The end of your tongue, on something. a: which way the tongue is going. flat: 1 is pressed against it, 0 is round again.
  function knob(c, x, y, r, a, flat, ink) {
    const long = r * (1 - 0.42 * flat),
      wide = r * (1 + 0.65 * flat),
      edge = r * 0.16;
    oval(c, x, y, long + edge, wide + edge, a);
    c.fillStyle = ink.edge;
    c.fill();
    oval(c, x, y, long - edge, wide - edge, a);
    c.fillStyle = ink.mid;
    c.fill();
  }
  function drawTongue(c, g) {
    if (TE.paperToads.tongue(c, g)) return;
    const m = g.m,
      dx = g.x - m.x,
      dy = g.y - m.y,
      wob = g.hit ? Math.sin(g.t * 60) * 0.05 * g.k * Math.exp((g.out - g.t) * 5) : 0,
      b = g.bend * (1 - g.k * 0.55) + wob,
      cx = (m.x + g.x) / 2 - dy * b,
      cy = (m.y + g.y) / 2 + dx * b,
      chain = (g.hit && g.chain) || [];
    tonguePath(c, g.w, [[m.x, m.y], [cx, cy, g.x, g.y], ...chain.map(p => [lerp(m.x, p.x, g.k), lerp(m.y, p.y, g.k)])], g.q);
    for (const b of g.riders) {
      const u = 1 - clamp(b.t / 0.17, 0, 1),
        v = 1 - u;
      drawFly(c, b.id, v * v * m.x + 2 * v * u * cx + u * u * g.x, v * v * m.y + 2 * v * u * cy + u * u * g.y, b.size * (0.6 + 0.4 * u), S.t + b.seed, 0, undefined, '', b);
    }
    if (!g.load.length) return;
    // squashed flat by the landing, pulled long by the journey, and smaller as it goes in
    const p = g.t - g.out,
      flat = p < 0.07 ? Math.sin((p / 0.07) * Math.PI) * 0.4 : 0,
      far = g.k < 1 ? Math.min(0.32, (1 - g.k) * 0.9) : 0,
      a = Math.atan2(dy, dx);
    for (const f of g.load) {
      const x = lerp(m.x, f.x, g.k),
        y = lerp(m.y, f.y, g.k),
        z = f.size * (0.5 + 0.5 * Math.min(1, g.k * 1.8)) * (f.lucky ? 1 + 0.45 * clamp(p / 0.07, 0, 1) : 1);
      if (f.lucky) {
        oval(c, x, y, z * 0.62, z * 0.62);
        c.fillStyle = 'rgba(255,226,122,.55)';
        c.fill();
      }
      if (!g.q.hero) {
        drawFly(c, f.id, x, y, z, f.t + g.t, f.rot, undefined, '', f);
        continue;
      }
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(1 + far - flat, 1 - far * 0.55 + flat);
      c.rotate(f.rot - a);
      drawFly(c, f.id, 0, 0, z, f.t + g.t, 0, undefined, '', f);
      if (f.silk) silk(c, 0, 0, z * 0.5);
      c.restore();
      // the end of the tongue is flat against it at first, and then it is wrapped round it
      knob(c, x - Math.cos(a) * z * 0.24, y - Math.sin(a) * z * 0.24, Math.min(g.w * 1.5, z * 0.34), a, clamp(1.4 - p / 0.06, 0, 1), inkOf(g.q));
    }
  }

  /* ---------- little effects ---------- */
  // The moment of contact: a few short strokes, flying apart.
  function smack(x, y, r, big) {
    if (S.smacks.length < 16) S.smacks.push({ x, y, r, big, t: 0, a: Math.random() * 3 });
  }
  // The same, by your own tongue: for three frames there is a star, and then nine strokes fly off. r: how far its points reach. gold: it is
  // something rare, or something lucky.
  const FLASH = 0.055;
  function hit(x, y, r, gold) {
    if (S.smacks.length > 15) S.smacks.shift();
    S.smacks.push({ x, y, r, big: !!gold, star: true, t: 0, a: Math.random() * 3 });
  }
  // How large a star this one makes. It has to come out from behind the fly, and a finger hides a good deal of what it does.
  const fingered = () => !S.ptr.mouse && (S.ptr.down || S.t - (S.tapT === undefined ? -9 : S.tapT) < 1),
    bang = f => Math.max(f.size * 0.78, (fingered() ? 40 : 24) * (f.special ? 1.4 : 1));
  // The star itself, around (0, 0). A radius, and a colour, is all it needs to know, so whoever can paint a better one may.
  function star(c, r, col = '#fffdf0') {
    c.beginPath();
    for (let i = 0; i < 18; i++) {
      const a = (i * TAU) / 18,
        z = r * (i % 2 ? 0.56 : 1);
      c.lineTo(Math.cos(a) * z, Math.sin(a) * z);
    }
    c.closePath();
    c.lineJoin = 'round';
    c.lineWidth = Math.max(3.5, r * 0.2);
    c.strokeStyle = '#0d3a35';
    c.stroke();
    c.fillStyle = col;
    c.fill();
  }
  const flash = s => (s.star && !S.calm ? FLASH : 0), // how long the star is there. Not in Calm, where it would only be something that flashes
    lasts = s => flash(s) + (s.big ? 0.26 : s.star ? 0.17 : 0.13);
  function drawSmack(c, s) {
    if (TE.paperFx.smack(c, s, flash(s), lasts(s) - flash(s))) return;
    if (s.t < flash(s)) {
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.a);
      star(c, s.r * (0.8 + s.t * 7), s.big ? '#ffe27a' : undefined);
      c.restore();
      return;
    }
    const life = lasts(s) - flash(s),
      p = (s.t - flash(s)) / life,
      e = eOut(p),
      n = s.star ? 9 : s.big ? 11 : 7,
      r0 = s.r * (0.75 + e * (s.big && !s.star ? 1.5 : 0.8)),
      r1 = r0 + s.r * (!s.big ? 0.62 : s.star ? 0.8 : 1.1) * (1 - p * 0.8),
      fat = s.r * (s.star ? 0.2 : s.big ? 0.3 : 0.24) * (1 - p);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = s.a + (i * TAU) / n,
        x = Math.cos(a),
        y = Math.sin(a),
        k = i % 2 ? 1 : 0.82;
      c.moveTo(s.x + x * r0, s.y + y * r0);
      c.lineTo(s.x + x * r1 * k, s.y + y * r1 * k);
    }
    c.lineCap = 'round';
    c.lineWidth = fat + 2.2;
    c.strokeStyle = '#0d3a35';
    c.stroke();
    c.lineWidth = fat;
    c.strokeStyle = s.big ? '#ffe27a' : '#fffdf0';
    c.stroke();
  }
  // rank: 0 is somebody else's, 1 is the one that adds up what you catch, and 2 is anything else. The lower ones are painted first, so they
  // never lie on top of the others.
  function pop(x, y, text, o = {}) {
    if (S.pops.length > 34) S.pops.shift();
    const p = {
        text,
        t: 0,
        life: o.life || 0.85,
        size: o.size || S.U * 0.042,
        col: o.col || '#fff6d6',
        weight: o.weight || 0, // 0: the fat letters. For whole sentences: 700
        prize: o.prize || 0, // what a landmark is worth. Nobody else says a number until it has been read
        rank: o.rank === undefined ? 2 : o.rank,
        lick: !!o.lick, // it says what you have caught
        need: o.need, // whether somebody who knows the game still wants to read it, where spare() would get that wrong
        dx: 0, // how far it still is from where it belongs
        dy: 0,
        vy: -S.U * (o.rise || 0.12)
      },
      i = S.pops.findIndex(q => q.rank > p.rank);
    hang(p, x, y);
    S.pops.splice(i < 0 ? S.pops.length : i, 0, p);
    return p;
  }
  function hang(p, x, y) {
    const half = Math.min(S.W / 2 - 4, Math.max(26, String(p.text).length * p.size * 0.27 + 6));
    p.x = clamp(x, half, S.W - half - (S.lane ? 40 : 0)); // nor behind the ruler
    // numbers in the air stay out from behind the count, the two buttons, and how long your run is (powers.js)
    p.top = p.x - half < S.hudW ? S.hudH + p.size : p.x + half > S.W - 108 ? 58 + p.size * 0.75 : 20;
    const d = S.disc;
    if (d && S.t - d.t < 0.1 && Math.abs(p.x - d.x) < half + d.r && y > d.y - d.r && y < d.y + d.r + p.size * 0.8) y = d.y - d.r - p.size * 0.1;
    p.y = Math.max(p.top, y);
  }
  // By how much the second of two numbers would have to be lower down for the first to be clear of it: 0 if it is.
  function clash(p, q) {
    if (Math.abs(p.x - q.x) > (String(p.text).length * p.size + String(q.text).length * q.size) * 0.3) return 0;
    const need = (p.size + q.size) * 0.46,
      d = q.y - q.size * 0.36 - (p.y - p.size * 0.36);
    return Math.abs(d) > need ? 0 : d < 0 ? -need - d : need - d;
  }
  const prized = () => S.pops.some(p => p.prize);
  // HOW MUCH IS WRITTEN (S.words). It is all there in any case, and paid, and only painted smaller or not at all, so it can be changed at any moment.
  // small(z): how tall a letter of z is then. Every line on the pond goes through it here (pop1, bubble), so only whoever puts one line under another has to ask.
  const small = z => (S.words ? Math.max(Math.min(z, 11), z * 0.65) : z),
    // Somebody who knows the game does without whatever is not a sum, and without what each lick was worth.
    spare = p => S.words > 1 && !(p.need === undefined ? p.rank > 1 && !p.lick && /^\+\d/.test(p.text) : p.need);
  function burst(x, y, n, cols, sp = 1, sz = 1) {
    if (S.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && S.bits.length < 260; i++) {
      const a = Math.random() * TAU,
        v = S.U * rnd(0.08, 0.4) * sp;
      S.bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - S.U * 0.1,
        t: 0,
        life: rnd(0.35, 0.8),
        s: S.U * rnd(0.004, 0.0095) * sz,
        col: pick(cols),
        spin: rnd(-9, 9)
      });
    }
  }
  // Is there water here? There is none above the bank, on the ice, or on dried mud.
  const wetAt = (x, y) => TE.backdrop.wetAt(G().state.pond, x / S.W, (y / S.H - S.hz) / (1 - S.hz));
  function splash(x, y, size) {
    if (wetAt(x, y)) S.rings.push({ x, y, t: 0, r: size * 0.5 }, { x, y, t: -0.12, r: size * 0.42 });
    S.stir(clamp(size / (S.U * 0.25), 0.3, 1), y);
    if (!hooks.land.some(fn => fn(x, y, size))) burst(x, y, 9, ['#e8fbf2', '#bfe9dc', '#8fd0c0'], 0.8, 1.1);
  }
  function ripple(x, y, r) {
    if (S.rings.length < 40 && wetAt(x, y)) S.rings.push({ x, y, t: 0, r });
  }
  const under = q => {
    for (let n = 0; q && q.on && n < 12; n++) q = q.on;
    return q;
  };
  // asks: he wants an answer, so he is heard however little is written
  function say(q, text, name, dur = 1.5, asks) {
    if (!text) return;
    S.says = S.says.filter(s => under(s.q) !== under(q)); // one at a time for everybody in a pile, or none of it can be read
    S.says.push({ q, text, name, t: 0, dur, asks });
  }

  /* ---------- catching ---------- */
  // Everything within reach of a tap, nearest first. Odd flies win ties.
  function near(x, y, r) {
    const a = [];
    for (const f of S.flies) {
      if (f.dead || f.held || f.leaving) continue;
      const d = Math.hypot(f.x - x, f.y - y) - (f.grip || f.size) * (f.special ? 0.7 : 0.45);
      if (d < r) a.push([d - (f.special ? r * 0.5 : f.still ? r * 0.2 : 0), f]);
    }
    return a.sort((p, q) => p[0] - q[0]).map(p => p[1]);
  }
  const reach = () => G().derived.radius * clamp(S.U / 520, 0.74, 1.35) * (S.ptr.mouse ? 1 : 1.15) * S.bigFlies;
  function tap(x, y, sweeping) {
    const g = G();
    if (S.egg) return sweeping ? false : S.tapEgg(x, y); // the egg lives in lives.js
    if (!sweeping) {
      const w = (S.webAt || []).find(q => Math.hypot(q.x - x, q.y - y) < Math.max(22, q.r * 1.5));
      const [f] = w ? near(x, y, reach()) : []; // a fly under the finger always wins
      if (w && !(f && g.canLick() && Math.hypot(f.x - x, f.y - y) < Math.hypot(w.x - x, w.y - y))) {
        openWeb(w);
        return true;
      }
    }
    for (const fn of hooks.touch) if (fn(x, y, reach(), 'tap')) return true;
    const hits = near(x, y, reach());
    if (hits.length) {
      if (g.canLick()) {
        // whatever was behind it feels it as well
        if (!sweeping) for (const fn of hooks.poke) fn(x, y, true);
        return snap(hits[0]);
      }
      if (!sweeping) g.emit('noTongue'); // nothing to catch it with, so whoever is behind it has the tap
    }
    if (sweeping) return false;
    // Somebody got there half a second before you. Nobody could have aimed at that, so there was another one behind it.
    const ghost = g.canLick() && (S.ghosts || []).find(q => S.t - q.t < 0.5 && Math.hypot(q.f.x - x, q.f.y - y) < reach() + (q.f.grip || q.f.size) * 0.45);
    if (ghost) {
      S.ghosts = S.ghosts.filter(q => q !== ghost);
      const f = newFly('fly', { x: ghost.f.x, y: ghost.f.y, grow: 1, look: ghost.f.look });
      S.flies.push(f);
      return snap(f);
    }
    if (S.parcel && !S.welcome(x, y)) {
      const [px, py, z] = parcelAt();
      if (Math.hypot(x - px, y - py + z * 0.5) < Math.max(24, z * 0.75)) {
        g.emit('parcel');
        return true;
      }
    }
    const u = Math.min(S.W, S.H * 1.15);
    if (!S.moon.gone && Math.hypot(x - S.moon.x * S.W, y - S.moon.y * S.H) < S.moon.r * u * 1.15) {
      g.emit('moonTap');
      return true;
    }
    const m = S.mumAt;
    if (m && Math.abs(x - m.x) < whereOn(m, 'half') + m.size * 0.05 && y > whereOn(m, 'top').y && y < m.y + 6) {
      say(m, pick(TE.text.MUM.filter(q => !q[1] || q[1](g.state, g.derived)))[0], 'Your mother', 2.4);
      TE.audio.sfx('ribbit', { id: g.state.mum.body });
      g.state.life.pets++;
      return true;
    }
    const q = toadAt(x, y);
    if (q) {
      touchToad(q, x, y);
      return true;
    }
    for (const fn of hooks.poke) if (fn(x, y, false)) return true;
    if (hooks.miss.some(fn => fn(x, y))) return false;
    if (y < S.H * (S.hz + 0.1) && g.canLick()) {
      shoot(S.hero, { x, y, dead: true, air: true });
      TE.audio.sfx('miss');
      if (!G().state.flags.air) {
        G().state.flags.air = 1;
        g.emit('air');
      }
    } else {
      ripple(x, y, S.U * 0.05);
      TE.audio.sfx('tick');
    }
    return false;
  }
  const tagOf = (type, n) => (TE.data.SPECIAL[type] && TE.data.SPECIAL[type].tag) || (type === 'dragon' && n <= 1 ? 'too soon' : '');
  // One fly, and as many more nearby as your tongue has learned to bounce on to.
  function chainFrom(first) {
    const taken = [first];
    let from = first;
    first.held = true;
    for (let i = 0; i < G().derived.bounce; i++) {
      let best = null,
        bd = 1e9;
      for (const f of S.flies) {
        if (first.past ? !f.past || f.dead || f.held : !plain(f)) continue; // from one of a formation to the next
        const d = Math.hypot(f.x - from.x, f.y - from.y),
          e = d < S.U * 0.32 ? TE.paperToads.leg(f, taken, d) : 1e9; // the nearest, or the nearest one can see him go to
        if (e < bd) {
          bd = e;
          best = f;
        }
      }
      if (!best) break;
      best.held = true;
      taken.push(best);
      from = best;
    }
    return taken;
  }
  // The moment of the touch. It is counted here, and nowhere else; onto() hangs it on whatever tongue touched it.
  function touch(taken, onto, held) {
    const g = G(),
      first = taken[0],
      beat = TE.paperToads.beat(taken); // when his tongue gets to each of them, if one can see it go there
    let sum = 0,
      crit = false,
      still = false,
      streak = 0,
      many = 0;
    for (const f of taken) {
      const res = g.catchFly(f.special ? f.type : 'fly', f.uid, f.daze ? 2 : f.still ? 1 : 0, f !== first);
      f.held = false;
      if (!res) {
        f.vx = (f.x < S.W / 2 ? 1 : -1) * rnd(0.6, 1.1) * S.U; // sideways, so that it does not hide behind the counter
        f.vy = rnd(-0.2, 0.3) * S.U;
        f.hurt = 0.25;
        hit(f.x, f.y, bang(f));
        burst(f.x, f.y, 4, ['#fff', '#ffd76b']);
        const s = g.state.specials.find(s => s.uid === f.uid);
        TE.audio.sfx('knock', { k: s ? 1 - s.hp / TE.data.SPECIAL[f.type].hp : 0, pan: (f.x / S.W) * 1.2 - 0.6 });
        continue;
      }
      const big = f.special;
      streak = res.streak || streak;
      onto(f, big ? 2 : res.crit ? 1 : 0);
      // each one it bounces on to is seen, and heard, a moment after the one before, so you can count them
      const { x, y } = f,
        z = bang(f) * (many ? (beat ? 0.7 : 0.5) : 1),
        wait = beat ? beat(taken.indexOf(f)) : many * 0.032,
        show = () => {
          hit(x, y, z, big || res.crit);
          if (!big) burst(x, y, 2, ['#e8fbf2', '#bfe9dc'], 0.7);
        };
      wait ? after(wait, show) : show();
      many++;
      if (!big) {
        sum += res.n;
        crit = crit || res.crit;
        still = still || res.still;
        continue;
      }
      const said = tagOf(f.type, res.n),
        top = y - f.size * 0.5;
      if (TE.prizes.gives(f.type)); // it is still in your mouth
      else if (said) after(BEAT, () => pop(x, top, said, { size: S.U * 0.074, col: '#ffe27a', life: 1.6 }));
      else if (res.n > 0) {
        const tell = TE.ui.owe(res.n);
        after(BEAT, () => tell(x, top));
      } else after(BEAT, () => pop(x, y, 'it did not', { size: S.U * 0.04 }));
      burst(f.x, f.y, 18, ['#ffe27a', '#fff6d6', '#9be7d2'], 1.5, 1.5);
      TE.audio.sfx('gold');
      if (!S.calm) S.stop = 0.06;
    }
    if (sum) tell(first, sum, { crit, still, streak, held });
    if (many) TE.audio.sfx('lick', { streak: g.state.streak.n, more: many - 1, beat, crit, still, pan: (first.x / S.W) * 1.2 - 0.6 });
  }
  const mine = o => {
    for (const fn of hooks.number) fn(o);
    return o;
  };
  const BEAT = 0.03, // two frames after the star, so that there is one thing to look at and then the next
    // clear of the star, and of your finger if there is one
    above = (f, size) => Math.max(f.y - f.size * 0.4 - (fingered() ? 32 : S.U * 0.02), S.hudH + size);
  // One number for each lick, however many flies were on it.
  function tell(f, n, o) {
    const r = { n, count: 1 };
    for (const fn of hooks.worth) fn(r);
    const size = S.U * (r.gold ? 0.07 : o.still ? 0.052 : 0.04 + Math.min(0.014, o.streak * 0.0005)),
      col = r.gold || o.crit ? '#ffe27a' : o.still ? '#d6f7c0' : '#fff6d6',
      x = f.x,
      y = above(f, size);
    if (r.gold) return TE.ui.travel(r.n, x, y, { size, lick: r });
    after(BEAT, () => {
      const how = mine({ size: o.crit ? Math.max(size * 1.25, S.U * 0.068) : size, col, life: o.crit ? 1.1 : 0.85, lick: o });
      if (!o.crit) return addUp(x, y, r.n, how);
      const p = pop(x, y, '+' + TE.fmt(r.n), how); // five times as much is worth a number to itself
      p.lucky = true;
      oust(p, q => q.lucky);
      tally.at = S.t;
    });
  }
  // What you catch in a hurry is all one number. It grows, and comes along to wherever you are, instead of lying about in a heap that nobody
  // can read. Whatever is rare or lucky says its own, and this one makes way for it.
  const HURRY = 0.45;
  let tally = { p: null, n: 0, at: -9 };
  function addUp(x, y, n, how) {
    let p = S.t - tally.at < HURRY && S.pops.includes(tally.p) ? tally.p : null;
    if (p) {
      const from = [p.x + p.dx, p.y + p.dy];
      tally.n += n;
      // it jumps a little each time, and is a little larger afterwards, but never as large as what is rare
      const size = Math.max(how.size, Math.min(S.U * 0.062, p.size * 1.05));
      Object.assign(p, { text: '+' + TE.fmt(tally.n), size, col: how.col, life: how.life, t: how.life * 0.1 });
      hang(p, x, y);
      makeWay(p, 9);
      if (!S.calm) Object.assign(p, { dx: from[0] - p.x, dy: from[1] - p.y });
    } else {
      p = pop(x, y, '+' + TE.fmt(n), { ...how, rank: 1 });
      tally = { p, n };
      makeWay(p, 9);
      oust(p, q => q.rank === 1);
    }
    tally.at = S.t;
  }
  // If the last one of the same kind is still hanging just there, its time is up.
  const oust = (p, same) => {
    for (const q of S.pops) if (q !== p && same(q) && clash(p, q)) q.life = Math.min(q.life, q.t + 0.1);
  };
  // rare: what is worth more than this, and hangs in the air as well. The golden ones are on their way to the count (moments.js).
  function makeWay(p, dt) {
    const rare = S.pops.filter(q => q.rank > 1).concat(TE.moments.sums.filter(q => q.t < q.wait));
    for (const q of rare) {
      const d = clash(q, p);
      if (!d) continue;
      const up = d < 0 && p.y + d > p.top; // or else there is no room up there
      p.y += (up ? -1 : 1) * Math.min(up ? -d : d > 0 ? d : d + (p.size + q.size) * 0.92, S.U * 1.6 * dt);
    }
  }

  // The hero's tongue goes for one fly, then bounces on to as many more as it has learned to.
  function snap(first) {
    const taken = chainFrom(first);
    shoot(S.hero, first, {
      w: 1 + Math.min(1, G().derived.bounce * 0.07),
      soon: TOUCH,
      hold: STUCK,
      chain: taken.slice(1),
      onHit(tongue) {
        touch(taken, (f, heavy) => {
          stick(tongue, f);
          if (!heavy) return;
          tongue.hold = Math.max(tongue.hold, heavy > 1 ? 0.11 : 0.07);
          if (heavy > 1) tongue.feast = true;
          else tongue.lucky = tongue.load[tongue.load.length - 1].lucky = true; // worth five, and it is going to be a tight fit
        });
      }
    });
    return true;
  }

  /* ---------- holding: one long lick ---------- */
  // Hold, and the tongue stays out at your finger, and whatever it touches sticks to it. It comes home when it is full, when you
  // let go, or when the first fly has been stuck there for a while. Then it goes out again.
  const LONG = { wait: 1.2, home: 0.17, rest: 0.09 };
  const plain = f => !(f.dead || f.held || f.special || f.leaving || f.past);
  function uncoil() {
    const q = S.hero,
      m = mouthOf(q),
      was = S.tongues.find(o => o.q === q && !o.over && !o.solo),
      w = (S.whip = { m, x: m.x, y: m.y, vx: 0, vy: 0, cx: m.x, cy: m.y, ux: 0, uy: 0, on: [], t: 0, first: -1, home: -1, hitAt: -9, stuckAt: -9 });
    if (was) {
      // the one that is out already will do
      if (!was.hit && was.onHit) was.onHit(was);
      was.over = true;
      w.x = was.x;
      w.y = was.y;
      w.cx = (m.x + w.x) / 2;
      w.cy = (m.y + w.y) / 2;
      w.on = was.load.map(f => ({ id: f.id, x: f.x, y: f.y, size: f.size, t: 0.05, seed: f.t, paid: true, lucky: f.lucky, at: TE.paperToads.left(was, f) }));
      if (w.on.length) w.first = 0;
    }
    return w;
  }
  // How close to the tip a fly has to be.
  const stickAt = () => reach() * 0.76;
  // Where the end of it is wanted: at the pointer, or well above a finger, because a finger covers more than you would think. Close to the
  // upper edge it is less, or the topmost flies would be safe.
  const ABOVE = 55,
    aim = () => ({ x: S.ptr.x, y: S.ptr.y - (S.ptr.mouse ? 0 : Math.min(ABOVE, S.ptr.y / 2)) });
  function stepLong(dt, held) {
    const q = S.hero,
      g = G(),
      D = g.derived;
    S.longIn = (S.longIn || 0) - dt;
    let w = S.whip;
    if (!w) {
      if (!held || S.longIn > 0) return;
      w = uncoil();
      if (!w.on.length) TE.audio.sfx('flick', { out: 0.09, v: 0.6 });
    }
    const m = (w.m = mouthOf(q));
    if (w.t > 0.5 && !g.state.flags.b_long) {
      g.state.flags.b_long = 1;
      TE.main.voice('You have left your tongue out.', { p: 3 });
    }
    w.t += dt;
    for (const b of w.on) b.t += dt;
    q.busy = 0.05;
    q.aimAt = { x: w.x, y: w.y, t: S.t + 0.2 };
    if (!S.calm) q.leanTo = clamp((w.x - q.x) / S.U, -1, 1) * 0.17;
    if (w.home < 0) {
      if (w.by) return w.by(w, dt);
      if (w.first >= 0) w.first += dt;
      if (!held || w.on.length >= D.room || w.first > LONG.wait) reel(w);
    }
    if (w.home >= 0) {
      const k = Math.pow(Math.min(1, (w.home += dt) / (w.back || LONG.home)), 2),
        [x, y, cx, cy] = w.from;
      w.x = lerp(x, m.x, k);
      w.y = lerp(y, m.y, k);
      w.cx = lerp(cx, m.x, k);
      w.cy = lerp(cy, m.y, k);
      if (k >= 1) haul(w);
      return;
    }
    // where it is going: to your finger, or if there is no finger to the nearest fly
    let { x: gx, y: gy } = aim();
    if (S.keyHeld) {
      let best = null,
        bd = 1e9;
      for (const f of S.flies) {
        if (f.dead || f.held || f.leaving) continue;
        const d = Math.hypot(f.x - w.x, f.y - w.y) * (f.special ? 0.3 : 1);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      best = lured(w.x, w.y, bd) || best;
      if (!w.at) w.at = [w.x, w.y];
      if (best) {
        const dx = best.x - w.at[0],
          dy = best.y - w.at[1],
          d = Math.hypot(dx, dy) || 1,
          s = Math.min(d, S.U * 1.4 * dt);
        w.at[0] += (dx / d) * s;
        w.at[1] += (dy / d) * s;
      }
      [gx, gy] = w.at;
    }
    gx = clamp(gx, 6, S.W - 6);
    gy = clamp(gy, 6, S.H - 6);
    const n = Math.max(1, Math.ceil(dt / 0.01)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      w.vx += ((gx - w.x) * 900 - w.vx * 54) * h;
      w.vy += ((gy - w.y) * 900 - w.vy * 54) * h;
      w.x += w.vx * h;
      w.y += w.vy * h;
      const mx = (m.x + w.x) / 2,
        my = (m.y + w.y) / 2;
      w.ux += ((mx - w.cx) * 150 - w.ux * (S.calm ? 25 : 14)) * h;
      w.uy += ((my - w.cy) * 150 - w.uy * (S.calm ? 25 : 14)) * h;
      w.cx += w.ux * h;
      w.cy += w.uy * h;
      // it bends like something with a will of its own, but not into a knot
      const bx = w.cx - mx,
        by = w.cy - my,
        far = Math.hypot(bx, by),
        most = Math.hypot(w.x - m.x, w.y - m.y) * (S.calm ? 0.12 : 0.4) + 2;
      if (far > most) {
        w.cx = mx + (bx / far) * most;
        w.cy = my + (by / far) * most;
      }
      if (w.home < 0) stickTo(w, h);
    }
    // the others come to look at what is going on
    if (w.on.length > 3)
      for (const f of S.flies) {
        if (!plain(f) || f.still) continue;
        const dx = w.x - f.x,
          dy = w.y - f.y,
          d = Math.hypot(dx, dy);
        if (d < S.U * 0.3 && d > 1) {
          f.x += (dx / d) * S.U * 0.1 * dt;
          f.y += (dy / d) * S.U * 0.1 * dt;
        }
      }
  }
  function stickTo(w, dt, r = stickAt()) {
    const g = G();
    w.stuckAt -= dt;
    if (w.stuckAt > 0) return;
    for (const fn of hooks.touch) if (fn(w.x, w.y, r, 'hold', w)) return;
    // The last of it lies between the tip and your finger, and whatever that goes over sticks to it as well. The nearer to the finger the
    // closer it has to be: half as far, just there.
    const dx = S.ptr.x - w.x,
      dy = S.ptr.y - w.y,
      last = S.ptr.down && !S.ptr.mouse && !S.keyHeld && !w.by && Math.hypot(dx, dy) < ABOVE * 1.6,
      off = f => {
        const k = last ? clamp(((f.x - w.x) * dx + (f.y - w.y) * dy) / (dx * dx + dy * dy || 1), 0, 1) : 0;
        return Math.hypot(f.x - w.x - dx * k, f.y - w.y - dy * k) + k * r * 0.5;
      };
    let best = null,
      bd = 0;
    for (const f of S.flies) {
      if (f.dead || f.held || f.leaving) continue;
      const d = off(f) - (f.grip || f.size) * (f.special ? 0.7 : 0.45) - r;
      if (d < bd && !(f.special && S.t - w.hitAt < 0.24)) {
        bd = d;
        best = f;
      }
    }
    if (!best) return;
    if (best.special) {
      // something odd ends the lick, and rides home on the tip
      w.hitAt = S.t;
      touch([best], (f, heavy) => {
        f.dead = true;
        w.on.unshift({ id: f.look || f.type, x: f.x, y: f.y, size: f.size * 1.1, t: 0, seed: f.t, paid: true });
        w.feast = heavy > 1;
        reel(w);
      });
      return;
    }
    best.dead = true;
    w.on.push({ id: best.look || best.type, x: best.x, y: best.y, size: best.size * best.grow, t: 0, seed: best.t, still: best.daze ? 2 : best.still ? 1 : 0, past: best.past });
    if (w.first < 0) w.first = 0;
    w.stuckAt = 0.032;
    g.holdStreak();
    hit(best.x, best.y, bang(best) * 0.5);
    TE.audio.sfx('bead', { i: w.on.length - 1, pan: (w.x / S.W) * 1.2 - 0.6 });
    if (w.on.length >= g.derived.room && !w.by) reel(w);
  }
  function reel(w) {
    if (w.home >= 0) return;
    w.home = 0;
    w.from = [w.x, w.y, w.cx, w.cy];
    if (w.on.length) TE.audio.sfx('slurp', { n: w.on.length });
  }
  const WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  // Home, shut, down.
  function haul(w) {
    const q = S.hero,
      g = G(),
      fresh = w.on.filter(b => !b.paid),
      n = w.on.length;
    S.whip = null;
    S.longIn = LONG.rest / Math.max(1, 0.24 / g.derived.sweepEvery);
    q.busy = 0;
    q.sqv += n ? 8 : 4;
    if (!n) return;
    q.gulp = 1;
    q.side = 0;
    q.wings = 1;
    if (w.feast && S.t - (S.feasted || -9) > 1.5) {
      S.feasted = S.t;
      q.side = -1;
      q.gulps = [1, 0];
    }
    if (n > 5 || w.feast) {
      q.puffTo = Math.min(0.75, 0.3 + n * 0.04);
      q.puffT = w.feast ? 0.75 : 0.18;
    }
    TE.audio.sfx('glp', { big: n > 5 || w.feast });
    const r = (fresh.length && g.catchString(fresh.map(b => b.still))) || { n: 0, count: 0 };
    for (const fn of hooks.worth) fn(r, w);
    for (const fn of hooks.swallow) fn(w.on, r.crit > 0 || w.on.some(b => b.lucky));
    if (!r.n) return;
    g.emit('swallow');
    const top = Math.max(whereOn(q, 'top', q, 5 + tall(q.hats)).y, S.hudH + S.U * 0.1),
      o = mine({
        size: S.U * Math.min(0.074, 0.042 + 0.0024 * r.count) * (r.crit ? 1.15 : 1),
        col: r.gold || r.crit ? '#ffe27a' : '#fff6d6',
        life: 1,
        lick: r
      }),
      size = o.size;
    if (r.count > 6 || r.gold) TE.ui.travel(r.n, q.x, top, { ...o, wait: 0.3 });
    else pop(q.x, top, '+' + TE.fmt(r.n), o);
    if (r.words || (r.count > 4 && (r.best || S.t - (S.boastAt || -9) > 8))) {
      S.boastAt = S.t;
      pop(q.x, top - size * 1.05, r.words || `${WORD[r.count] || r.count} at once`, { size: S.U * 0.05, col: '#ffe27a', life: r.words ? 1.9 : 1.4 });
    }
  }
  // Where something stuck to the tongue is: they queue up behind the tip, taking sides.
  function onTongue(w, b, i) {
    const L = Math.hypot(w.x - w.m.x, w.y - w.m.y) || 1,
      t = b.u || clamp(1 - (i * S.U * 0.019 + S.U * 0.003) / L, 0.06, 1),
      u = 1 - t,
      x = u * u * w.m.x + 2 * u * t * w.cx + t * t * w.x + Math.sin(i * 2.4) * S.U * 0.011,
      y = u * u * w.m.y + 2 * u * t * w.cy + t * t * w.y + Math.cos(i * 2.4) * S.U * 0.011,
      k = clamp(b.t / 0.05, 0, 1);
    return [lerp(b.x, x, k), lerp(b.y, y, k)];
  }
  function drawLong(c) {
    const w = S.whip;
    if (!w || TE.paperToads.long(c, w)) return;
    tonguePath(c, S.U * 0.0145 * clamp(S.hero.size / (S.U * 0.23), 0.8, 1.2) * (w.fat || 1), [[w.m.x, w.m.y], [w.cx, w.cy, w.x, w.y]]);
    if (w.tip) w.tip(c, w);
    for (let i = w.on.length - 1; i >= 0; i--) {
      const b = w.on[i],
        [x, y] = onTongue(w, b, i),
        shy = Math.hypot(x - w.m.x, y - w.m.y) < S.hero.size * 0.12 ? 0.7 : 1;
      drawFly(c, b.id, x, y, b.size * 0.9 * shy, S.t + b.seed, Math.sin(i * 1.7) * 0.9, 0.15 + 0.2 * Math.sin(S.t * 30 + i), '', b);
    }
  }
  // The circle that counts as touching yourself. Inside it, a press is a poke, a tickle or a stroke. Dragged out of it, it is your tongue.
  function onSelf(x, y) {
    if (!S.hero) return false;
    const o = whereOn(S.hero, 'self');
    return Math.hypot(x - o.x, y - o.y) < o.rx;
  }
  function toadAt(x, y) {
    const list = [...S.toads, ...S.others, S.hero].sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || b.v - a.v);
    for (const q of list)
      if (q && !(sunk(q) && y < whereOn(q, 'top').y + sunk(q))) { // the water above somebody asleep in the mud is only water
        const p = place(q),
          far = Math.abs(x - p.x),
          top = whereOn(q, 'top', p).y,
          ground = p.y + whereOn(q, 'low', p);
        if (far < whereOn(q, 'half', p) && y > top && y < ground) return q;
        if (!q.hero && !q.at) continue;
        // your hats are part of you, and so are your feet. And a crown is part of a king
        if (far < whereOn(q, 'neck', p) && y <= top && y > whereOn(q, 'top', p, 6 + tall(q.hats)).y) return q;
        if (q.hero && far < whereOn(q, 'feet', p) && y > p.y - (p.size || q.size) * 0.2 && y < ground) return q;
      }
    return null;
  }
  function touchToad(q, x, y) {
    const g = G(),
      id = q.id;
    if (id === 'wood' && !q.hero && !q.at && g.state.ice >= 1) {
      if (g.thaw()) return;
    }
    for (const fn of hooks.toad) if (fn(q, x, y)) return;
    if (!g.canLick() && !q.hero && g.cheer(id)) {
      TE.audio.sfx('ribbit', { id, deg: q.deg, pan: q.u * 1.4 - 0.7 });
      hop(q, 1);
      say(q, 'oh, thank you', q.name);
      return;
    }
    hop(q, 0.8);
    q.sqv = -5;
    q.happy = 0.5;
    q.puffTo = 1;
    q.puffT = 0.25;
    TE.audio.sfx('ribbit', { id, deg: q.deg, pan: q.u * 1.4 - 0.7 }); // deg: everybody has a note of their own (answers.js)
    const T = TE.text;
    say(q, pick((Math.random() < 0.55 && T.PETS[id]) || T.PET), q.name);
    g.emit('pet', q);
  }

  // What Susan does to a fly.
  function silk(c, x, y, r) {
    if (TE.paperSusan.silk(c, x, y, r)) return;
    oval(c, x, y, r, r * 0.92);
    c.fillStyle = 'rgba(248,252,252,.42)';
    c.fill();
    for (let k = 0; k < 4; k++)
      line(
        c,
        [
          [x - r, y - r * 0.5 + k * r * 0.36],
          [x, y - r * 0.3 + k * r * 0.36],
          [x + r, y - r * 0.55 + k * r * 0.36]
        ],
        r * 0.09,
        'rgba(255,255,255,.85)'
      );
  }
  function openWeb(w) {
    if (TE.prizes && TE.prizes.fetch(w)) return; // with your tongue, if you have one
    const r = G().unwrap(w.i);
    if (!r) return;
    burst(w.x, w.y, 20, ['#ffffff', '#ffe27a', '#fff6d6'], 1.3, 1.4);
    const said = r.n ? tagOf(r.type, r.n) : 'it did not';
    if (said) pop(w.x + S.U * 0.05, w.y, said, { size: S.U * 0.055, col: '#ffe27a', life: 1.3 });
    else TE.ui.travel(r.n, w.x + S.U * 0.05, w.y, { size: S.U * 0.062 });
    TE.audio.sfx('gold');
  }
  // Susan. She came with the pond. She keeps the odd flies you miss.
  // Her web has six strings (water.js). bow: how far a string is being shaken. nod, look, foot: what she thinks of it.
  const UNPLAYED = { bow: () => 0, nod: 0, look: [0, 0], foot: () => 0 },
    hung = new WeakMap(); // which corner of the web each parcel is in
  function susan(c, W, H, U) {
    const s = G().state,
      T = S.strings || UNPLAYED;
    S.webAt = [];
    S.web6 = null;
    if (!s.flags.susan || S.only) return;
    const since = S.calm ? 9 : S.t - (S.tugged || -9), // somebody has just pulled something out of it
      shiver = since < 0.7 ? Math.sin(since * 62) * Math.exp(-since * 7) * U : 0,
      cx = shiver * 0.006,
      cy = S.hz * H * 0.7 + shiver * 0.009,
      R = U * 0.17,
      n = G().derived.webSlots;
    c.lineWidth = Math.max(1, U * 0.0022);
    c.strokeStyle = 'rgba(245,252,250,.62)';
    const ang = i => -1.15 + i * 0.46,
      aside = (i, r) => {
        const b = T.bow(i) * Math.sin((Math.PI * r) / R);
        return [-Math.sin(ang(i)) * b, Math.cos(ang(i)) * b];
      };
    S.web6 = { x: cx, y: cy, r: R, ang };
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const [x, y] = aside(i, R / 2);
      c.moveTo(cx, cy);
      c.quadraticCurveTo(cx + (Math.cos(ang(i)) * R) / 2 + x * 2, cy + (Math.sin(ang(i)) * R) / 2 + y * 2, cx + Math.cos(ang(i)) * R, cy + Math.sin(ang(i)) * R);
    }
    for (let k = 1; k < 5; k++)
      for (let i = 0; i < 5; i++) {
        const r = (R * k) / 4.6,
          a = ang(i),
          b = ang(i + 1),
          p = aside(i, r),
          q = aside(i + 1, r),
          m = [cx + (p[0] + q[0]) / 2, cy + (p[1] + q[1]) / 2];
        c.moveTo(cx + Math.cos(a) * r + p[0], cy + Math.sin(a) * r + p[1]);
        c.quadraticCurveTo(m[0] + Math.cos((a + b) / 2) * r * 0.9, m[1] + Math.sin((a + b) / 2) * r * 0.9, cx + Math.cos(b) * r + q[0], cy + Math.sin(b) * r + q[1]);
      }
    TE.paperSusan.web(c, cx, cy, R, ang, aside, shiver || [0, 1, 2, 3, 4, 5].some(i => T.bow(i))) || c.stroke();
    const at = [
      [0.115, -0.05],
      [0.135, 0.035],
      [0.07, 0.085],
      [0.055, -0.095],
      [0.15, -0.115]
    ];
    // each stays where she hung it, whatever happens to the others
    const hook = w => {
      let k = hung.get(w);
      if (k === undefined) {
        const taken = s.web.map(o => hung.get(o));
        for (k = 0; taken.includes(k); ) k++;
        hung.set(w, k);
      }
      return at[k];
    };
    S.slotAt = i => {
      const p = s.web[i] && hook(s.web[i]);
      return p ? [cx + p[0] * U, cy + p[1] * U, U * 0.03] : null;
    };
    for (let i = 0; i < n && i < s.web.length; i++) {
      const w = s.web[i],
        p = hook(w);
      if (!p || S.wrapping.has(w)) continue;
      const x = cx + p[0] * U,
        y = cy + p[1] * U + Math.sin(S.t * 1.5 + at.indexOf(p)) * U * 0.003,
        r = U * 0.03;
      S.webAt.push({ x, y, r, i });
      if (TE.paperFlies.web(c, w.type, x, y, r, Math.sin(S.t * 5 + i) * 0.12)) {
        silk(c, x, y, r);
        continue;
      }
      c.beginPath();
      c.arc(x, y, r * 1.35, 0, TAU);
      c.fillStyle = 'rgba(255,240,170,.22)';
      TE.sheets.any || c.fill();
      drawFly(c, w.type, x, y, r * 1.9, 0, Math.sin(S.t * 5 + i) * 0.12, 0.1);
      silk(c, x, y, r);
    }
    const j = S.jig,
      P = S.spider || {}, // she may be busy (answers.js)
      x0 = cx + U * (0.062 + j.x) + Math.sin(S.t * 0.6) * U * 0.008,
      y0 = cy + U * (j.y - 0.012) + Math.sin(S.t * 1.1) * U * 0.006 - (shiver ? Math.abs(Math.sin(since * 26)) * Math.exp(-since * 5) * U * 0.022 : 0) +
        T.nod,
      x = x0 + (P.x || 0),
      y = y0 + (P.y || 0),
      r = U * 0.02,
      leg = (d, i, w = 0) => {
        // w: how far this one is up to her face
        const a = -0.7 + i * 0.46;
        line(
          c,
          [
            [x, y],
            [x + d * Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.5 - r * 0.7],
            [x + d * lerp(Math.cos(a) * r * 2.5, r * 0.28, w), y + lerp(Math.sin(a) * r * 2.3 + r * 0.3 - T.foot(d, i) * r, -r * (1 - 0.8 * (P.rub || 0)), w)]
          ],
          r * 0.2,
          '#2a2230'
        );
      };
    S.susanAt = [x, y, r * 2.4];
    if (TE.paperSusan.her(c, { x, y, x0, y0, home: [cx + U * 0.062, cy - U * 0.012] })) return;
    if (P.y > 1) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x, y);
      c.lineWidth = Math.max(1, U * 0.0022);
      c.strokeStyle = 'rgba(245,252,250,.8)';
      c.stroke();
    }
    for (const d of [-1, 1]) for (let i = P.wipe ? 1 : 0; i < 4; i++) leg(d, i);
    oval(c, x, y + r * 0.5, r * 1.05, r * 1.1);
    c.fillStyle = '#4b3b57';
    c.fill();
    oval(c, x + r * 0.3, y + r * 0.1, r * 0.3, r * 0.2, -0.4);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fill();
    oval(c, x, y - r * 0.5, r * 0.74, r * 0.66);
    c.fillStyle = '#5d4a6b';
    c.fill();
    for (const d of [-1, 1]) {
      oval(c, x + d * r * 0.3, y - r * 0.55, r * 0.25, r * (P.shut ? 0.05 : 0.27));
      c.fillStyle = P.shut ? '#1a141f' : '#fff';
      c.fill();
      if (P.shut) continue;
      oval(c, x + d * r * 0.26 + r * (0.05 + j.lx * 0.11 + T.look[0] * 0.1), y - r * (0.53 - j.ly * 0.11 - T.look[1] * 0.1), r * 0.12, r * 0.14);
      c.fillStyle = '#1a141f';
      c.fill();
    }
    if (P.wipe) for (const d of [-1, 1]) leg(d, 0, P.wipe);
  }

  // The five one can choose after the first one has been eaten are told apart by their eyes: tired, sad, in love, stuck on, and very pleased with herself.
  // z: how much larger they are, lid: how far down it is, from -1 to 1, slope: towards the outside. Out of paper it is workshop/paper/things/moon.js that says so.
  const HERS = {
    harvest: { z: 1.3, lid: 0.12, slope: 0.05, iris: '#a8571c', skin: '#cf9a52' },
    blue: { z: 1.4, lid: -0.4, slope: 0.34, iris: '#2f6f96', skin: '#8fb0bc' },
    honey: { z: 1.35, lid: -0.1, slope: 0.14, iris: '#8a4a22', skin: '#dcae62' },
    paper: { z: 1.3, lid: -0.3, slope: -0.08, skin: '#b9b6a9' },
    super: { z: 1.6, lid: -0.05, slope: 0, iris: '#5b6b4a', skin: '#dcc588' }
  };
  // at: where each eye looks, as P.glance has it. dark: she has switched herself off, and everything but the eyes is of this colour. Says whether she is one of them.
  S.herEyes = (c, kind, x, y, r, at, shut, dark) => {
    const q = HERS[kind];
    if (!q) return false;
    for (const d of [-1, 1]) {
      const z = r * 0.1 * q.z * (kind === 'paper' ? 1 + 0.2 * d : 1),
        edge = shut ? 0.55 : q.lid,
        [dx, dy] = at ? at[d < 0 ? 0 : 1] : [-0.6, 0.5],
        dot = (x, y, r, col, high = r) => {
          oval(c, x * z, y * z, r * z, high * z);
          c.fillStyle = col;
          c.fill();
        },
        // x0, y0, x1, y1 ..
        stroke = (w, col, ...p) => {
          const pts = [];
          for (let i = 0; i < p.length; i += 2) pts.push([p[i] * z, p[i + 1] * z]);
          line(c, pts, w * z, dark || col);
        };
      c.save();
      c.translate(x + (d < 0 ? -0.3 : 0.2) * r, y - 0.28 * r);
      c.rotate(q.slope * d);
      if (kind === 'harvest') for (const k of [1.25, 1.65]) stroke(0.2, '#a9672c', -0.85, k - 0.5, 0, k, 0.85, k - 0.5);
      if (kind === 'paper') dot(-0.14, 0.16, 1.06, 'rgba(40,46,44,.6)');
      c.save();
      dot(0, 0, 1, '#fffef6');
      c.clip();
      if (q.iris) dot(dx * 0.4, 0.3 + dy * 0.2, 0.48, q.iris);
      dot(dx * 0.4, 0.3 + dy * 0.2, kind === 'super' ? 0.2 : 0.3, '#1c1a14');
      c.fillStyle = dark || q.skin;
      c.fillRect(-z * 1.1, -z * 1.1, z * 2.2, z * (shut ? 2.2 : 1.1 + edge));
      c.restore();
      stroke(0.22, '#4a3820', -1.05, edge, 0, edge + 0.08, 1.05, edge);
      if (kind === 'honey') for (const [a, b] of Object.entries({ 0.75: 0.3, 1: 0, 1.1: -0.35 })) stroke(0.16, '#4a2f1c', d * a, edge, d * (+a + 0.55), edge + b);
      if (kind === 'blue') stroke(0.22, '#4d7686', -0.8, -1.35, 0, -1.5, 0.8, -1.35);
      if (kind === 'blue' && d < 0) dot(-0.4, 1.5, 0.2, '#5b9ab4', 0.32);
      if (kind === 'super') d < 0 ? stroke(0.42, '#3b2a18', -1.1, -1.1, 0, -1.15, 1.1, -0.85) : stroke(0.42, '#3b2a18', -1.1, -1.5, 0, -1.75, 1.1, -1.6);
      c.restore();
    }
    return true;
  };

  // Once your tongue is as long as it is wide, the Moon notices. Then it starts trying things.
  function moonFace(c, W, H, U) {
    if (S.moon.gone || S.moon.up || TE.paperPond.face(c, S, W, H, U)) return;
    const D = G().derived,
      act = S.moon.act,
      u = Math.min(W, H * 1.15),
      x = S.moon.x * W,
      y = S.moon.y * H,
      r = S.moon.r * u,
      kind = G().state.moonType;
    if (D.reach < 3474800 && !act && !HERS[kind]) return;
    if (act === 'off') {
      oval(c, x, y, r, r);
      c.fillStyle = '#12313c';
      c.fill();
      c.lineWidth = r * 0.04;
      c.strokeStyle = 'rgba(200,225,220,.25)';
      c.stroke();
    }
    if (act === 'back') {
      oval(c, x, y, r, r);
      c.fillStyle = '#e9ddb4';
      c.fill();
      c.lineWidth = r * 0.04;
      c.strokeStyle = '#b9a97a';
      c.stroke();
      c.save();
      c.translate(x, y);
      c.rotate(-0.12);
      c.fillStyle = '#fffdf2';
      c.fillRect(-r * 0.62, -r * 0.36, r * 1.24, r * 0.72);
      c.lineWidth = r * 0.03;
      c.strokeStyle = '#8f7f52';
      c.strokeRect(-r * 0.62, -r * 0.36, r * 1.24, r * 0.72);
      c.fillStyle = '#5a4d2b';
      c.textAlign = 'center';
      c.font = `800 ${r * 0.27}px "Baloo 2",sans-serif`;
      c.fillText('DO NOT', 0, -r * 0.04);
      c.fillText('LICK', 0, r * 0.25);
      c.restore();
      return;
    }
    const at = TE.paperPond.glance(S, x, y, r),
      blink = Math.sin(S.t * 0.9) > 0.975 || (act === 'off' && Math.sin(S.t * 2.1) > 0.6);
    if (!S.herEyes(c, kind, x, y, r, at, blink, act === 'off' && '#2c4c57'))
      for (const e of [-0.27, 0.14]) {
        const ex = x + e * r,
          ey = y - r * 0.28,
          z = r * 0.1;
        if (blink)
          line(
            c,
            [
              [ex - z, ey],
              [ex, ey + z * 0.4],
              [ex + z, ey]
            ],
            r * 0.035,
            act === 'off' ? '#e9f4dc' : '#7d6d45'
          );
        else {
          oval(c, ex, ey, z, z);
          c.fillStyle = '#fffef6';
          c.fill();
          const [dx, dy] = at[e < 0 ? 0 : 1];
          oval(c, ex + dx * z * 0.4, ey + dy * z * 0.4, z * 0.5, z * 0.5);
          c.fillStyle = '#3a3220';
          c.fill();
        }
      }
    if (act === 'lamp') {
      c.beginPath();
      c.moveTo(x - r * 0.62, y - r * 1.25);
      c.lineTo(x + r * 0.62, y - r * 1.25);
      c.lineTo(x + r * 1.12, y - r * 0.34);
      c.quadraticCurveTo(x, y - r * 0.14, x - r * 1.12, y - r * 0.34);
      c.closePath();
      c.fillStyle = '#f2a65a';
      c.fill();
      c.lineWidth = r * 0.05;
      c.strokeStyle = '#8f4f1e';
      c.stroke();
      for (let i = -3; i < 4; i++)
        line(
          c,
          [
            [x + i * r * 0.3, y - r * 0.2 - Math.abs(i) * r * 0.03],
            [x + i * r * 0.3, y - r * 0.08]
          ],
          r * 0.03,
          '#ffd9a0'
        );
    }
    if (act === 'cloud') {
      c.beginPath();
      smooth(c, [
        [x - r * 1.5, y + r * 0.5],
        [x - r * 1.1, y - r * 0.1],
        [x - r * 0.4, y - r * 0.3],
        [x + r * 0.2, y - r * 0.62],
        [x + r * 0.9, y - r * 0.2],
        [x + r * 1.5, y + r * 0.42],
        [x, y + r * 0.7]
      ]);
      c.fillStyle = '#dfeeea';
      c.fill();
    }
  }

  // You can pick them up. They let you. You can put one on top of another. They let you do that too.
  const GRIP = { goliath: 1, spadefoot: 1, purple: 1, surinam: 1 };
  function lift(q) {
    if (!q || q.hero || q.dropY || q.home || q.trip || GRIP[q.id] || S.others.includes(q)) return; // trip: a king on his way to his place (court.js)
    const p = place(q);
    q.up = { x: p.x, y: p.y, vx: 0, size: p.size || q.size };
    q.on = q.away = null;
    S.carry = q;
    S.says = S.says.filter(s => s.q !== q);
    say(q, pick(['oh', 'up', 'hello', 'all right', 'I was sitting there', 'higher', 'is this about the noise']), q.name, 1.6);
    TE.audio.sfx('ribbit', { id: q.id });
    G().state.quiet = 0;
  }
  const letGo = () => {
    putDown();
    S.grab = null;
    S.ptr.down = false;
  };
  function putDown() {
    const q = S.carry;
    if (!q) return;
    S.carry = null;
    const x = q.up.x,
      y = q.up.y;
    let best = null,
      bd = S.U * 0.13;
    for (const o of seats(q)) {
      const top = topOf(o),
        d = Math.hypot(x - top.x, y - top.y);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    if (hooks.drop.some(fn => fn(q, x, y, best))) return;
    if (best) return sit(q, best);
    if (S.susanAt && Math.hypot(x - S.susanAt[0], y - S.susanAt[1]) < S.U * 0.15) G().emit('inWeb', q);
    q.home = { x: x - q.x, y: y - q.y, t: 0, d: clamp((Math.hypot(x - q.x, y - q.y) / S.U) * 0.6, 0.2, 0.5), size: q.up.size };
    q.up = null;
  }
  // Whose head it could sit on.
  const seats = q =>
    [...S.toads, S.hero, ...(S.cowSeat ? [S.cowSeat] : [])].filter(
      o => o !== q && !o.dropY && !o.away && (!GRIP[o.id] || o.id === 'goliath') && !below(o, q) && riders(o) < 4
    );
  function sit(q, best) {
    if (best.cow && !riders(best)) {
      q.on = best;
      q.up = null;
      q.sqv = 8;
      G().emit('onCow', q);
    } else {
      let o = best,
        r;
      while ((r = S.toads.find(t => t.on === o))) o = r;
      q.on = o;
      q.up = null;
      q.sqv = 8;
      o.sqv = 7;
      TE.audio.sfx('ribbit', { id: o.id });
      say(o, pick(['ok', 'fine', 'you are heavy', 'nobody asked me', 'this is new', 'can you see anything']), o.name, 1.5);
      if (!G().state.flags.stack) {
        G().state.flags.stack = 1;
        G().emit('stacked');
      }
    }
  }
  const topOf = o => {
      const p = place(o);
      return { x: p.x, y: whereOn(o, 'head', p).y };
    },
    riders = o => {
      let n = 0,
        r = o;
      while ((r = S.toads.find(t => t.on === r))) n++;
      return n;
    },
    below = (o, q) => {
      for (let r = o, i = 0; r && i < 9; r = r.on, i++) if (r === q) return true;
      return false;
    };
  // Where a toad really is just now: in your hand, on somebody's head, or in its own place.
  function place(q) {
    if (q.away) return q.away;
    if (q.up) return q.up;
    if (q.home) {
      const k = q.home.t / q.home.d;
      return { x: q.x + q.home.x * (1 - k), y: q.y + q.home.y * (1 - k * k) - Math.sin(k * Math.PI) * S.U * 0.08, size: lerp(q.home.size || q.size, q.size, k) };
    }
    if (q.on) {
      if (q.on !== S.hero && q.on !== S.cowSeat && !S.toads.includes(q.on)) {
        q.on = null;
        return q;
      }
      const p = place(q.on),
        k = (p.size || q.on.size) / q.on.size,
        // on top of all the hats, and sunk in a little, or a little more if that head is just being squashed
        top = whereOn(q.on, 'head', p, tall(q.on.hats) - 4 - Math.max(0, q.on.sq) * 16);
      return {
        x: p.x + (q.on.dx || 0) + (q.sway || 0) * k,
        y: top.y + (q.on.dip || 0) + q.on.dropY - q.on.hop - (q.gap || 0),
        size: (q.size * k * (0.4 + 0.5 * q.on.v)) / (0.4 + 0.5 * q.v) // it is as near as whoever is underneath
      };
    }
    return q;
  }

  // A toad you own catches something by itself. n is how many flies it was worth.
  function autoLick(id, n) {
    if (S.leaving) return;
    const O = S.owed;
    O[id] = (O[id] || 0) + n;
    if (id === 'you' && (S.whip || S.tied || S.lent)) return; // it is out already, on business of its own (moments.js), or out of the pond altogether (page.js)
    const list = (id === 'you' ? [S.hero] : S.toads.filter(q => q.id === id && q.busy <= 0 && !q.dropY && !q.away)).filter(q => !(q.soon > S.t)); // soon: it has one in mind
    if (id === 'flying') {
      O[id] = 0;
      return;
    }
    if (!list.length && id !== 'you' && TE.giants && TE.giants.lick(id, O[id])) return (O[id] = 0);
    if (!list.length || S.tongues.length > (S.calm ? 8 : 24)) return;
    const q = pick(list);
    if ((S.lickBank || 0) < 1) return; // a steady patter of tongues, however rich the pond is
    if (NO_TONGUE[id]) {
      if (Math.random() < 0.25) {
        q.sqv += 3;
        O[id] = 0;
      }
      return;
    }
    let best = null,
      bd = 1e9,
      free = 0;
    const px = S.ptr.in || S.t - (S.tapT || -9) < 2 ? S.ptr : null;
    for (const f of S.flies) {
      if (!plain(f) || f.still || f.spoken || f.grow < 0.7) continue; // spoken: somebody else has seen it first
      free++;
      if (px && Math.hypot(f.x - px.x, f.y - px.y) < S.U * 0.17) continue;
      const d = Math.hypot(f.x - q.x, f.y - q.y) * rnd(0.7, 1.3);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    // There is always something left for you. But not more than that: on a phone there are hardly ever more than six of them.
    if (!best || free <= Math.max(3, (S.want || 10) * 0.62)) return;
    S.lickBank--;
    inTime(q, best, id, O);
  }
  // It sees the fly, sinks a little, and waits for the beat: all of them keep the time of the chorus, whether or not you can hear it.
  function inTime(q, best, id, O) {
    const fly = flight(Math.hypot(best.x - q.x, best.y - q.y)),
      beat = TE.audio.next(fly, Math.random() < 0.6 ? 2 : 1), // more often on the beat than off it, or it would only be a patter
      n = O[id];
    O[id] = 0;
    q.soon = S.t + beat.wait;
    q.aimAt = { x: best.x, y: best.y, t: q.soon };
    if (!S.calm && !q.hero) q.sqv -= 1.5;
    after(beat.wait - fly, () => {
      const busy = q.hero ? S.whip || S.tied || S.lent || S.tongues.some(o => o.q === q && !o.over) : q.busy > 0 || q.away || q.dropY || !S.toads.includes(q);
      if (plain(best) && !busy && !S.leaving && !S.only) return autoShoot(q, best, id, n, beat);
      // you were quicker, so it is still owed one
      S.lickBank++;
      O[id] = (O[id] || 0) + n;
    });
  }
  function autoShoot(q, best, id, n, beat) {
    S.earned = (S.earned || 0) + n;
    best.held = true;
    S.ghosts = (S.ghosts || []).filter(q => S.t - q.t < 0.5);
    S.ghosts.push({ f: best, t: S.t });
    TE.audio.sfx('tiny', { id, at: beat.at, k: beat.k, pan: q.u * 1.4 - 0.7 });
    shoot(q, best, {
      w: 0.85,
      out: clamp(TE.audio.until(beat.at), 0.045, 0.16),
      quiet: true,
      onHit(tongue) {
        stick(tongue, best);
        // a few numbers that can be read, and not a great many that cannot. Small, because they are not yours, and never on top of one that is
        if (S.earned && S.t - (S.toldAt || 0) > 0.34 && !prized()) {
          const p = { x: best.x, y: best.y - best.size * 0.4, text: '+' + TE.fmt(S.earned), size: Math.max(10, S.U * 0.021) };
          if (S.pops.some(q => q.rank && clash(q, p))) return; // the next one can say it
          S.toldAt = S.t;
          pop(p.x, p.y, p.text, { size: p.size, col: '#dff2d8', life: 0.75, rank: 0 });
          S.earned = 0;
        }
      }
    });
  }

  // A few things happen a moment later. Counted in the pond's own time.
  const after = (secs, fn) => S.later.push({ t: S.t + secs, fn });
  // One toad, one fly, now. If there is no fly to be had, there is one after all.
  function strike(q) {
    if (S.leaving || S.egg) return; // it was another life
    if (NO_TONGUE[q.id]) return hop(q, 0.8);
    let best = null,
      bd = S.U * 0.7;
    for (const f of S.flies) {
      if (!plain(f) || f.still || f.grow < 0.6) continue;
      const d = Math.hypot(f.x - q.x, f.y - q.y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    if (!best) S.flies.push((best = newFly('fly', { x: q.x + rnd(-0.13, 0.13) * S.U, y: Math.max(q.y - rnd(0.27, 0.4) * S.U, S.H * 0.12), grow: 0.8 })));
    best.held = true;
    shoot(q, best, {
      w: 0.95,
      onHit(tongue) {
        stick(tongue, best);
        smack(best.x, best.y, best.size * 0.5);
      }
    });
  }
  function birth() {
    const m = S.toads.find(q => q.id === 'surinam');
    if (m && S.babies.length < 4) S.babies.push({ x: m.x, y: m.y, t: 0, dx: (Math.random() < 0.5 ? -1 : 1) * rnd(0.12, 0.22) * S.U, s: S.U * 0.035 });
  }

  /* ---------- one frame of life ---------- */
  // On a slow machine a frame can be a tenth of a second long, and a spring that is stepped that far at once throws people at the Moon.
  function steps(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.034 - 0.01));
    for (let i = 0; i < n; i++) step(dt / n);
  }
  function step(dt) {
    if (!S.W) return; // there is no window yet
    const g = G(),
      D = g.derived;
    // at the biggest moments of contact, everything holds its breath for a few frames
    if (S.stop > 0) {
      S.stop -= dt;
      dt *= 0.06;
    }
    S.t += dt;
    for (const f of S.flies) stepFly(f, dt);
    S.flies = S.flies.filter(f => !f.dead);
    let about = 0; // how many ordinary ones there are
    for (const f of S.flies) if (!f.special) about++;
    if (S.noFlies)
      for (const f of S.flies)
        if (!f.leaving && !f.held) {
          f.leaving = true;
          f.still = false;
          f.perch = null;
          f.wait = 0;
          f.flee = 2.2;
          f.wx = f.x < S.W / 2 ? -80 : S.W + 80;
          f.wy = f.y - 120;
        }
    const want = S.only || S.noFlies ? 0 : D.swarm <= 4 ? D.swarm : D.swarm * clamp((S.W * S.H) / 300000, 0.55, 1.6) * (S.few || 1);
    S.spawnIn = (S.spawnIn || 0) - dt;
    S.want = want;
    S.lickBank = Math.min(3, (S.lickBank || 0) + dt * (S.calm ? 4 : S.W < 500 ? 6 : 8.5));
    if (about < want && S.spawnIn < 0) {
      const first = D.swarm === 1;
      const tier = Math.max(0, D.flyTier - (Math.random() < 0.25 ? 1 : 0));
      S.flies.push(
        newFly(
          D.reach > 1e5 && Math.random() < 0.3 ? 'space' : S.moon.gone && Math.random() < 0.5 ? 'star' : 'fly',
          first ? { x: S.W * 0.5, y: S.H * 0.3, grow: 0.2, size: S.U * 0.075 } : { look: tier && Math.random() < 0.9 ? 'fly' + tier : '' }
        )
      );
      S.spawnIn = about < want * 0.75 ? 0.045 : 0.13;
    }
    const ids = new Set();
    for (const s of g.state.specials) {
      ids.add(s.uid);
      if (!S.noFlies && !S.flies.some(f => f.uid === s.uid)) {
        const f = newFly(s.type, { uid: s.uid, stay: s.left, life: s.stay });
        S.flies.push(f);
        TE.audio.sfx('appear', { type: s.type, life: s.left, pan: clamp(f.x / S.W, 0, 1) * 1.6 - 0.8 });
      }
    }
    for (const f of S.flies)
      if (f.uid) {
        const s = g.state.specials.find(s => s.uid === f.uid);
        if (s) {
          f.left = s.left / s.stay;
          f.hp = s.hp;
          f.ate = s.ate;
        } else if (!f.held) {
          if (!f.leaving) {
            f.leaving = true;
            f.wx = f.x < S.W / 2 ? -80 : S.W + 80;
            f.wy = f.y - 90;
            f.wait = 0;
            f.flee = 2.6;
          }
          if (f.x < -40 || f.x > S.W + 40 || f.y < -40) f.dead = true;
        }
      }
    if (S.noFlies) TE.paperEnd.shoo();
    if (S.noFlies) for (const f of S.flies) if (f.leaving && (f.x < -40 || f.x > S.W + 40 || f.y < -40)) f.dead = true;
    shuffleUp(dt);
    for (const q of S.toads) stepToad(q, dt);
    for (const q of S.others) stepToad(q, dt);
    stepToad(S.hero, dt);
    for (const q of S.tongues) stepTongue(q, dt);
    S.tongues = S.tongues.filter(q => !q.over);
    if (S.tongues.some(q => q.q === S.hero)) S.hero.busy = 0.03;
    else if (!S.whip) S.hero.leanTo = 0;
    for (const p of S.pops) {
      p.t += dt;
      p.y = Math.max(p.top || 0, p.y + p.vy * dt * (1 - (p.t / p.life) * 0.7));
      if (p.rank !== 1) continue;
      makeWay(p, dt);
      const k = Math.exp(-dt * 24);
      p.dx *= k;
      p.dy *= k;
    }
    S.pops = S.pops.filter(p => p.t < p.life);
    for (const b of S.bits) {
      b.t += dt;
      b.vy += S.U * 1.1 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    S.bits = S.bits.filter(b => b.t < b.life);
    for (const r of S.rings) r.t += dt;
    S.rings = S.rings.filter(r => r.t < 1.1);
    if (S.later.length) {
      const due = S.later.filter(q => S.t >= q.t);
      if (due.length) {
        S.later = S.later.filter(q => S.t < q.t);
        for (const q of due) q.fn();
      }
    }
    for (const p of S.puffs) {
      p.t += dt;
      if (p.t > 0) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy *= 1 - dt * 1.4;
      }
    }
    S.puffs = S.puffs.filter(p => p.t < p.life);
    for (const fn of hooks.step)
      try {
        fn(dt);
      } catch (e) {
        oops(e);
      }
    for (const s of S.smacks) s.t += dt;
    S.smacks = S.smacks.filter(s => s.t < lasts(s));
    for (const s of S.says) s.t += dt;
    S.says = S.says.filter(s => s.t < s.dur);
    for (const b of S.babies) b.t += dt;
    S.babies = S.babies.filter(b => b.t < 1.6);
    S.lampK = clamp(S.lampK + (S.lit ? dt : -dt) / 0.7, 0, 1);
    if (S.big > 0) S.big -= dt;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 1.6);
    if (S.flash > 0) S.flash -= dt * 3;
    if (S.purpleUp > 0) S.purpleUp -= dt;
    S.rainK += ((D.raining ? 1 : 0) - S.rainK) * Math.min(1, dt * 1.6);
    S.mudK = (S.mudK || 0) + ((D.thunder ? 1 : 0) - (S.mudK || 0)) * Math.min(1, dt * 5);
    // sweeping: hold (or hover, if that is switched on) and pass over them
    S.sweepIn = (S.sweepIn || 0) - dt;
    if (S.keyNext && S.t >= S.keyAt) press();
    const key = S.keyHeld && (S.whip || !(S.t < S.keyAt)); // the space bar is down, and it is its turn
    if (S.carry) {
      const u = S.carry.up,
        k = Math.min(1, dt * 16),
        low = u.y - whereOn(S.carry, 'nape', u, -7).y, // its feet below the hand that has it
        x0 = u.x;
      u.x += (clamp(S.ptr.x, 20, S.W - 20) - u.x) * k;
      u.y += (clamp(S.ptr.y + low - (S.ptr.mouse ? 0 : S.U * 0.07), 40, S.H) - u.y) * k; // above a finger, so that there is a face to see
      u.vx = (u.x - x0) / Math.max(0.001, dt);
      S.carry.sq = -0.35 + Math.sin(S.t * 9) * 0.08;
    } else if (!D.sweep && S.sweepIn <= 0 && ((S.hover && S.ptr.in && S.ptr.mouse) || (key && !S.egg))) {
      if (key ? keyLick() : tap(S.ptr.x, S.ptr.y, true)) S.sweepIn = 0.45;
    }
    const able = D.sweep && S.sweepIn <= 0 && !S.egg && !S.only && !S.carry && !S.noHero && !S.leaving && !S.strained && g.canLick(),
      finger = S.ptr.down && !S.ptr.wet && !(S.grab && S.grab.q), // a finger in the water is only a finger
      hovering = S.hover && S.ptr.in && S.ptr.mouse && (S.whip ? S.whip.t < 0.7 || S.whip.on.length : near(S.ptr.x, S.ptr.y, reach()).length || lured(S.ptr.x, S.ptr.y, reach()));
    if (S.whip || able) stepLong(dt, able && (finger || key || hovering));
    const A = TE.audio;
    if (!(A.ctx && A.ctx.state === 'running') && S.toads.length && !S.only && !S.noFlies && (S.croakIn = (S.croakIn || 0) - dt) < 0) {
      S.croakIn = rnd(0.5, 1.5) / new Set(S.toads.map(q => q.id)).size;
      puffUp(pick(S.toads).id);
    } // no chorus to follow, so they keep their own time
    if (S.t > (S.nextRipple || 0)) {
      S.nextRipple = S.t + rnd(0.5, 2.2);
      ripple(rnd(0.1, 0.9) * S.W, waterY(rnd(0.1, 0.95)), S.U * rnd(0.02, 0.05));
    }
    const fl = count('flying');
    if (fl && !S.only && !S.noFlies && S.gliders.length < Math.min(3, showCount(fl)) && Math.random() < dt * 0.5) {
      const d = Math.random() < 0.5 ? 1 : -1;
      S.gliders.push(Object.assign(blank(), { id: 'flying', d, t: 0, y0: (S.hudH + S.U * 0.12) / S.H + rnd(0, 0.06), size: S.U * rnd(0.075, 0.1), life: rnd(5, 7) }));
    }
    for (const q of S.gliders) {
      q.t += dt / q.life;
      q.x = S.W * (q.d > 0 ? lerp(-0.12, 1.12, q.t) : lerp(1.12, -0.12, q.t));
      q.y = S.H * lerp(q.y0, Math.max(q.y0, S.hz * 0.72 + 0.09), q.t * q.t) + Math.sin(q.t * 14) * S.U * 0.012;
      q.aim.x = q.d * 0.7;
      q.aim.y = 0.2;
      q.look = q.aim;
      if (Math.random() < dt * 0.8) {
        const f = S.flies.find(f => !f.held && !f.special && !f.past && !f.still && Math.hypot(f.x - q.x, f.y - q.y) < S.U * 0.25);
        if (f) {
          f.dead = true;
          burst(f.x, f.y, 3, ['#eefaff', '#5d6c7b']);
          q.open = 1;
        }
      }
      q.open *= 0.9;
    }
    S.gliders = S.gliders.filter(q => q.t < 1);
  }

  // Once a year. A fly wrapped in a lily leaf and tied with straw, by somebody with no thumbs.
  // It is at the front of your lily pad, by your foot, where nobody is ever sitting in front of it. If somebody is, it is by the other foot.
  const parcelAt = () => {
    const h = S.hero,
      edge = whereOn(h, 'leaf').rx;
    if (TE.sheets.any) return TE.paperIcons.foot(h, edge);
    return [S.others.length ? h.x + edge - h.size * 0.44 : h.x - edge + h.size * 0.66, h.y + h.size * 0.25, h.size * 0.36];
  };
  // One of the small ones who climb out of the Surinam toad, on its way to wherever they go.
  function baby(c, b) {
    const k = b.t / 1.6;
    drawToad(
      c,
      'common',
      b.x + b.dx * k,
      b.y - Math.abs(Math.sin(k * Math.PI * 2)) * S.U * 0.07 * (1 - k),
      b.s * (k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1),
      { part: ['baby', (b.dx < 0 ? 2 : 0) + (Math.abs(Math.sin(k * Math.PI * 2)) > 0.25 ? 1 : 0)] },
      S.dpr,
      'near',
      sideOf(b)
    );
  }
  // Whoever or whatever is in among the toads and is not one of them, each with how near it is: { v, draw }. They are painted in their
  // turn with everybody else, so whoever sits nearer to you is in front of them.
  function among() {
    if (S.only || S.egg) return [];
    const list = S.babies.map(b => ({ v: depthOf(b.y) + 0.001, draw: c => baby(c, b) }));
    if (S.parcel) list.push({ v: S.hero.v + 0.001, draw: present });
    if (goldTo() > 2 || (TE.gild && TE.gild.at)) list.push(...goldens());
    if (TE.guests) list.push(...TE.guests.among());
    for (const fn of hooks.among) list.push(...fn());
    if (S.bg.swims(S.env)) list.push({ v: 0.04, draw: (c, W, H) => S.bg.swim(c, W, H, S.env) });
    return list;
  }
  // When it may be opened it cannot keep still.
  function present(c) {
    const t = S.t - (S.nudged === undefined ? -9 : S.nudged),
      now = S.parcel === 'now' && !S.calm ? Math.max(0, Math.sin(S.t * 1.9)) ** 6 * Math.sin(S.t * 31) * 0.09 : 0,
      fuss = t < 0.5 ? Math.sin(t * 34) * 0.16 * (1 - t * 2) : now; // it has been touched
    if (TE.paperIcons.parcel(c, ...parcelAt(), 0.05 + Math.sin(S.t * 1.7) * 0.012 + fuss)) return;
    thing(c, 'parcel', ...parcelAt(), [-0.65, -1.15, 1.5, 1.45], parcel, { z: 'hero', rot: 0.05 + Math.sin(S.t * 1.7) * 0.012 + fuss });
  }
  function parcel(c, z) {
    c.save();
    c.scale(z / 40, z / 40);
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 2.6;
    c.strokeStyle = '#24401c';
    const shut = () => {
      c.fill();
      c.stroke();
    };
    oval(c, 0, 3, 21, 4.5);
    c.fillStyle = 'rgba(8,44,34,.32)';
    c.fill();
    c.beginPath();
    c.moveTo(-5, -25);
    c.quadraticCurveTo(-13, -29, -12, -37);
    c.quadraticCurveTo(-6, -36, -4, -33);
    c.quadraticCurveTo(-1, -40, 2, -40);
    c.quadraticCurveTo(4, -36, 5, -33);
    c.quadraticCurveTo(9, -37, 13, -35);
    c.quadraticCurveTo(12, -28, 5, -25);
    c.closePath();
    c.fillStyle = '#8cc466';
    shut();
    c.beginPath();
    c.moveTo(-5, -25);
    c.bezierCurveTo(-24, -20, -24, 2, -11, 3);
    c.quadraticCurveTo(0, 5, 11, 3);
    c.bezierCurveTo(24, 2, 24, -20, 5, -25);
    c.closePath();
    c.fillStyle = '#6fae4f';
    shut();
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(36,64,28,.5)';
    for (const k of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(k * 2, -23);
      c.quadraticCurveTo(k * 15, -13, k * 10, 2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-15, -14);
    c.quadraticCurveTo(-12, -20, -7, -21);
    c.strokeStyle = 'rgba(255,255,230,.6)';
    c.lineWidth = 2.4;
    c.stroke();
    c.strokeStyle = '#6d5122';
    c.lineWidth = 5;
    const tie = () => {
      c.beginPath();
      c.moveTo(-6, -25);
      c.lineTo(6, -25);
      c.moveTo(0, -25);
      c.quadraticCurveTo(-13, -32, -13, -24);
      c.quadraticCurveTo(-10, -20, 0, -25);
      c.quadraticCurveTo(13, -32, 13, -24);
      c.quadraticCurveTo(10, -20, 0, -25);
      c.stroke();
    };
    tie();
    c.strokeStyle = '#e2c069';
    c.lineWidth = 2.2;
    tie();
    c.translate(15, -13);
    c.rotate(0.35);
    c.beginPath();
    c.rect(-1, -4.5, 14, 9);
    c.fillStyle = '#fff6d6';
    c.strokeStyle = '#6d5122';
    c.lineWidth = 1.6;
    shut();
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(3, -1);
    c.lineTo(10, -1);
    c.moveTo(3, 1.8);
    c.lineTo(8, 1.8);
    c.stroke();
    c.restore();
  }

  /* ---------- drawing ---------- */
  // Lily pads do not move, so each is painted once and stamped. Forgotten when the pond or its size changes.
  const pads = new Map(),
    things = new Map();
  let padKey = '';
  function forget() {
    const k = G().state.pond + S.U + S.dpr;
    if (k === padKey) return;
    padKey = k;
    pads.clear();
    things.clear();
  }
  // How much of its picture a leaf takes up. It lies flat, and none of them is higher than that. In the storm drain it is something else.
  const padBox = () => (G().state.pond === 'drain' ? [0.03, 0.27, 0.97, 0.81] : [0.085, 0.27, 0.915, 0.8]);
  function padStamp(c, x, y, r, notch, z = 'near', side = 1, now) {
    if (TE.paperPond.pad(c, x, y, r, { notch, z, now, k: S.padK })) return;
    forget();
    const PAD = padBox(),
      R = Math.max(4, Math.ceil(r / 4) * 4), // a few sizes, so that nobody needs a new one for being a little smaller
      key = R + ':' + notch.toFixed(2);
    let s = pads.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = Math.ceil(R * 2.7 * S.dpr);
      s.height = Math.ceil(R * 1.9 * S.dpr);
      const k = s.getContext('2d');
      k.scale(S.dpr, S.dpr);
      TE.backdrop.padFor(G().state.pond)(k, R * 1.35, R * 0.95, R, { notch });
      pads.set(key, s);
    }
    const f = r * (S.padK || 1) * (now ? now.k : 1),
      cv = TE.light.lit('pad' + key, s, z, side, (S.dpr * R) / 160, { box: PAD });
    if (f < r * 0.03) return;
    if (!now || !now.a) return TE.draw.part(c, cv, PAD, x - f * 1.35, y - f * 0.95, f * 2.7, f * 1.9);
    c.save();
    c.translate(x, y);
    c.rotate(now.a);
    TE.draw.part(c, cv, PAD, -f * 1.35, -f * 0.95, f * 2.7, f * 1.9);
    c.restore();
  }
  // Anything else that keeps its shape: painted once in a box of its own, given the light of the hour, and stamped.
  // size: how large it is on the screen. box: left, top, width and height as shares of that. fn(c, size) paints it around (0, 0).
  function thing(c, id, x, y, size, box, fn, o = {}) {
    forget();
    const [l, t, w, h] = box,
      Z = Math.max(4, Math.ceil(size / 4) * 4),
      key = id + '@' + Z;
    let s = things.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = Math.ceil(w * Z * S.dpr);
      s.height = Math.ceil(h * Z * S.dpr);
      const k = s.getContext('2d');
      k.scale(S.dpr, S.dpr);
      k.translate(-l * Z, -t * Z);
      fn(k, Z);
      things.set(key, s);
    }
    const art = TE.light.lit(key, s, o.z || 'near', o.side || 1, (S.dpr * Z) / 100, { tall: true, own: o.own, plain: o.plain });
    if (!o.rot) return c.drawImage(art, x + l * size, y + t * size, w * size, h * size);
    c.save();
    c.translate(x, y);
    c.rotate(o.rot);
    c.drawImage(art, l * size, t * size, w * size, h * size);
    c.restore();
  }
  // Somebody has made waves (water.js), so this pad goes up and down, and whoever is on it goes too. q.rock: { tilt, y }
  function afloat(c, q) {
    c.save();
    c.translate(q.x, q.y + q.rock.y);
    c.rotate(q.rock.tilt);
    c.translate(-q.x, -q.y);
  }
  // The lily pad somebody sits on, and the flower at the edge of yours.
  const leafOf = q => whereOn(q, q.hero ? 'leaf' : 'pad'),
    lotusAt = () => {
      const { x, y, rx } = leafOf(S.hero);
      const z = S.hero.size,
        [fx, fy] = S.flower;
      return [x + rx + z * ((TE.paperPond.now ? 0.17 : -0.02) + fx - 1.04), y + z * (0.05 + fy - 0.02)];
    };
  function leaf(c, q, dip = 0) {
    const { x, y, rx } = leafOf(q),
      notch = q.hero ? -0.5 : q.u * 9 + q.v * 5;
    padStamp(c, x, y + dip, rx, notch, TE.light.zone(q), sideOf(q), q.pad);
  }
  // Which side of somebody the light comes from.
  const sideOf = q => (S.moon.gone ? (q.hero || q.x < S.hero.x ? 1 : -1) : q.x < S.moon.x * S.W || q.hero ? 1 : -1);
  // The far bank, with its cows and souvenirs, is refreshed a few times a second and not sixty.
  const bank = { cv: null, at: -9, key: '', top: 0, tall: 1 };
  function farBank(c, W, H, U) {
    // in whole pixels, because it is large and then it can be copied instead of stretched
    const whole = v => Math.round(v * S.dpr) / S.dpr,
      top = (bank.top = whole(Math.max(0, S.hz * H - U * 0.42))),
      tall = (bank.tall = whole(Math.min(H - top, U * 0.42 + (H - S.hz * H) * 0.5))),
      key = [W, H, S.dpr, G().state.pond].join();
    if (!bank.cv) bank.cv = document.createElement('canvas');
    // every frame while somebody is walking on it (S.busyBank says until when), and nearly so while somebody is playing with it (S.lively)
    if (key !== bank.key || S.t - bank.at > (S.t < S.busyBank ? 0 : S.lively > S.t && !S.slow ? 0.04 : S.calm || S.slow ? 0.25 : 0.11) || S.t < bank.at) {
      bank.key = key;
      bank.at = S.t;
      const w = Math.ceil(W * S.dpr),
        h = Math.round(tall * S.dpr);
      if (bank.cv.width !== w || bank.cv.height !== h) {
        bank.cv.width = w;
        bank.cv.height = h;
      }
      const k = bank.cv.getContext('2d');
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, w, h);
      k.setTransform(S.dpr, 0, 0, S.dpr, 0, -top * S.dpr);
      scenery(k, W, H, U);
      // far away, so the evening is in between; and a little mist where the water starts
      const L = S.bg.light(),
        [tone, much] = TE.light.bank,
        y = (S.hz * H - top) * S.dpr,
        z = U * S.dpr,
        m = mix(L.sky[2], L.glow, 0.35);
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.globalCompositeOperation = 'source-atop';
      k.fillStyle = alpha(tone, TE.paperPond.now ? 0 : much);
      k.fillRect(0, 0, w, h);
      if (L.shade > 0.01) {
        k.fillStyle = alpha('#04222f', L.shade * 0.7);
        k.fillRect(0, 0, w, h);
      }
      k.globalCompositeOperation = 'source-over';
      k.setTransform(S.dpr, 0, 0, S.dpr, 0, -top * S.dpr);
      golden(k);
      k.setTransform(1, 0, 0, 1, 0, 0);
      if (TE.paperPond.now) return void c.drawImage(bank.cv, 0, top, bank.cv.width / S.dpr, tall);
      const g = k.createLinearGradient(0, y - z * 0.15, 0, y + z * 0.05);
      g.addColorStop(0, alpha(m, 0));
      g.addColorStop(0.72, alpha(m, 0.3 - 0.1 * L.night));
      g.addColorStop(1, alpha(m, 0));
      k.fillStyle = g;
      k.fillRect(0, y - z * 0.15, w, z * 0.2);
    }
    c.drawImage(bank.cv, 0, top, bank.cv.width / S.dpr, tall);
  }
  function put(c, q, sink = 0, own) {
    if (q.gone) return;
    if (q.paint && !own) return q.paint(c, () => put(c, q, sink, true));
    const id = q.id;
    let a = 1;
    if (id === 'glass' && !q.hero && !q.at) a = lerp(1, 0.38, clamp(G().state.quiet / (180 / G().derived.x('glass.speed')), 0, 1));
    if (a < 1) c.globalAlpha = a;
    const at = place(q),
      pose = {
        dangle: q.up ? 1 : 0,
        look: q.look,
        blink: q.blink,
        open: q.open,
        puff: q.puff,
        squash: clamp(q.sq + q.breath, -1, 1),
        awake: q.hero && (q.busy > 0 || S.big > 0),
        hats: q.hats,
        warts: q.hero ? q.warts : 0,
        gulp: q.gulp ? Math.sin(q.gulp * Math.PI) : 0,
        side: q.side,
        lean: q.lean,
        wings: q.wings,
        full: q.full,
        t: S.t
      };
    for (const fn of hooks.pose) fn(q, pose);
    if (pose.fade !== undefined) c.globalAlpha = a * pose.fade;
    for (const fn of hooks.under) fn(c, q, at);
    const foot = { x: at.x + q.dx + (pose.x || 0), y: at.y + q.dip + q.dropY - q.hop + sink + (pose.y || 0), size: at.size || q.size },
      z = TE.light.zone(at.v === undefined ? q : at);
    drawToad(c, TE.variants.of(q), foot.x, foot.y, foot.size, pose, S.dpr, z, sideOf(at));
    for (const fn of hooks.worn) fn(c, q, pose, foot, z);
    c.globalAlpha = 1;
  }
  function mud(c, q, up, sleepy) {
    const h = q.heap === undefined ? 1 : q.heap; // how much of it there is, while there is not very much yet
    if (h <= 0 || TE.paperToads.mud(c, q, up, sleepy, put)) return;
    const z = whereOn(q, 'bulk');
    c.save();
    c.beginPath();
    c.rect(q.x - z * 1.4, q.y - z * 2, z * 2.8, z * 2);
    c.clip();
    put(c, q, (1 - up) * whereOn(q, 'bed'));
    c.restore();
    c.beginPath();
    c.ellipse(q.x, q.y, z * 0.82 * h, z * 0.2 * h, 0, 0, TAU);
    c.fillStyle = TE.light.col('#4b3a2a', 'front');
    c.fill();
    c.beginPath();
    c.ellipse(q.x + z * 0.1 * h, q.y - z * 0.04 * h, z * 0.6 * h, z * 0.11 * h, 0, 0, TAU);
    c.fillStyle = TE.light.col('#6a5340', 'front');
    c.fill();
    if (sleepy && up < 0.5 && !q.show) {
      c.fillStyle = '#fff6d6';
      c.font = `600 ${q.size * 0.18}px "Baloo 2",sans-serif`;
      c.textAlign = 'center';
      for (let i = 0; i < 2; i++) {
        const p = (S.t * 0.3 + q.seed + i * 0.5) % 1;
        c.globalAlpha = (1 - p) * 0.8;
        c.fillText('z', q.x + q.size * (0.45 + p * 0.2), q.y - q.size * (0.5 + p * 0.5));
      }
      c.globalAlpha = 1;
    }
  }
  // q.cracked: when it was broken. For a second there is nothing there but a frog, and then it creeps back (prizes.js).
  const FROST = { hold: 0.14, bare: 1.1, back: 2.1 };
  function ice(c, q) {
    const g = G(),
      D = g.derived,
      since = q.cracked === undefined ? 99 : S.t - q.cracked,
      back = clamp((since - FROST.bare) / (FROST.back - FROST.bare), 0, 1),
      fill = D.iceRate ? clamp(g.state.ice / (D.iceRate * D.iceMax), 0, 1) : 0,
      at = place(q),
      s = whereOn(q, 'bulk'),
      x = at.x,
      y = at.y + q.dropY - q.hop,
      n = TE.light.night;
    if (since > FROST.hold && back <= 0) return;
    if (TE.paperToads.ice(c, q, { since, back: since > FROST.hold ? back : 1, fill, x, y })) return;
    c.save();
    if (q.lean) c.transform(1, 0, -q.lean, 1, q.lean * y, 0);
    if (back < 1 && since > FROST.hold) {
      c.beginPath();
      c.rect(x - s, y + s * 0.1 - s * 1.26 * back, s * 2, s * 1.3 * back);
      c.clip();
      c.globalAlpha = 0.4 + 0.6 * back;
    }
    c.beginPath();
    smooth(c, [
      [x - s * 0.72, y + s * 0.05],
      [x - s * 0.78, y - s * 0.5],
      [x - s * 0.5, y - s * 1.02],
      [x + s * 0.1, y - s * 1.1],
      [x + s * 0.6, y - s * 0.96],
      [x + s * 0.8, y - s * 0.44],
      [x + s * 0.7, y + s * 0.05]
    ]);
    c.fillStyle = alpha(TE.light.col('#c4ecf8'), (0.34 + fill * 0.3) * (1 - 0.25 * n));
    c.fill();
    c.lineWidth = Math.max(1.5, s * 0.035);
    c.strokeStyle = alpha(TE.light.col('#f0fcff'), 0.9 - 0.2 * n);
    c.stroke();
    if (q.id === 'wood' && back >= 1 && fill > 0.25) {
      // what it has caught so far is in there with it
      c.globalAlpha = 0.72;
      for (let i = 0; i < Math.floor(fill * 3.9); i++)
        drawFly(c, 'fly', x + s * [0.55, -0.56, 0.02][i], y - s * [0.3, 0.52, 0.94][i], s * 0.34, 0, [0.9, -0.7, 2.6][i], 0.2);
      c.globalAlpha = 1;
    }
    const glint = alpha(TE.light.col('#ffffff'), 0.8 - 0.55 * n);
    line(
      c,
      [
        [x + s * 0.34, y - s * 0.86],
        [x + s * 0.56, y - s * 0.5]
      ],
      s * 0.06,
      glint
    );
    if (fill > 0.5)
      line(
        c,
        [
          [x - s * 0.5, y - s * 0.3],
          [x - s * 0.2, y - s * 0.5],
          [x - s * 0.3, y - s * 0.8]
        ],
        s * 0.02,
        glint
      );
    if (since >= 0 && since < FROST.hold) {
      // three cracks, all at once
      const k = clamp(since / 0.05, 0, 1);
      for (const p of [
        [-0.7, -0.5, -0.24, -0.5, -0.02, -0.4],
        [0.36, -1, 0.16, -0.7, -0.02, -0.4],
        [0.6, 0.02, 0.3, -0.2, -0.02, -0.4]
      ])
        line(
          c,
          [
            [x + p[4] * s, y + p[5] * s],
            [x + lerp(p[4], p[2], k) * s + s * 0.04, y + lerp(p[5], p[3], k) * s],
            [x + lerp(p[4], p[0], k) * s, y + lerp(p[5], p[1], k) * s]
          ],
          s * 0.045,
          '#ffffff'
        );
    }
    c.restore();
  }
  const HERE = { x: 0, y: 0 };
  function way(what, i) {
    for (const fn of hooks.way) {
      const p = fn(what, i);
      if (p) return p;
    }
    return HERE;
  }
  // Something standing on the bank, and it may be hopping. All in its own size and about its own foot.
  function stand(c, id, x, y, z, draw) {
    const p = S.play[id];
    if (!p) return draw(c, 0);
    c.save();
    c.translate(x, y - (p.hop || 0) * z);
    c.rotate(p.turn || 0);
    c.scale(1 + (p.sq || 0), 1 - (p.sq || 0));
    c.translate(-x, -y);
    if (p.draw) p.draw(c, x, y, z);
    else draw(c, p);
    c.restore();
  }
  function scenery(c, W, H, U) {
    // cows, kings and souvenirs on the far bank
    const s = G().state,
      hz = S.hz * H,
      I = TE.icons || {},
      cows = s.up.cow3 ? 5 : s.up.cow2 ? 2 : s.up.cow ? 1 : 0;
    S.cowAt = [];
    if (I.drawCow)
      for (let i = 0; i < cows; i++) {
        const k = herd(i);
        const p = way('cow', i),
          x = k[0] * W + p.x,
          y = hz + U * k[2] + p.y,
          play = S.play['cow' + i];
        if (p.gone) continue;
        I.drawCow(c, x, y, U * k[1], S.t + i * 2.3, i % 2 === 1, play ? { ...p, ...play } : p);
        S.cowAt.push([x, y, U * k[1]]);
      }
    if (!S.cowAt.length) S.cowSeat = null;
    else
      S.cowSeat = Object.assign(S.cowSeat || { id: 'cow', cow: 1, v: 0, hop: 0, dropY: 0, sq: 0, sqv: 0, hats: [] }, {
        x: S.cowAt[0][0] - S.cowAt[0][2] * 0.1,
        y: S.cowAt[0][1],
        size: S.cowAt[0][2] * 0.94
      });
    if (TE.paperBank) TE.paperBank.trees(c, W, H, U);
    if (TE.props)
      for (let row = 2; row >= 0; row--)
        TE.data.MARKS.forEach((m, i) => {
          if (!s.marks[m.id] || m.id === 'moon' || S.coming[m.id] || SPOTS[i][1] !== row) return;
          const [x, y, z] = spot(i),
            B = TE.paperBank;
          if (row < 2 && !(B && B.under(c, i, x, y + z * 0.47, z))) {
            oval(c, x, y + z * 0.47, z * 0.44, z * 0.08);
            c.fillStyle = 'rgba(16,58,46,.3)';
            c.fill();
          }
          stand(c, m.id, x, y + z * 0.47, z, (c, p) => (B && B.whole(c, m.id, x, y + z * 0.47, z, p && p.turn)) || TE.props.drawMark(c, m.id, x, y, z, 0));
          if (row < 2 && B) B.before(c, i, x, y + z * 0.47, z, U);
        });
    if (s.up.log && I.drawLog) {
      const p = way('log'),
        x = W * 0.47 + p.x,
        y = waterY(0) + p.y;
      if (!p.gone) stand(c, 'log', x, y, U * 0.2, c => I.drawLog(c, x, y, U * 0.2, S.t, p));
    }
    if (s.up.stork && I.drawStork && !way('stork').gone) {
      const { x, y, z } = kingAt();
      stand(c, 'stork', x, y, z, (c, p) => I.drawStork(c, x, y, z, S.t, { ...p, dry: 1 }));
    }
    paint('bank', c);
    if (s.mum && !S.only) {
      const x = W * 0.175,
        y = waterY(-0.02),
        z = U * 0.075;
      S.mumAt = Object.assign(S.mumAt || {}, { id: s.mum.body, x, y, size: z, dropY: 0, hop: 0, u: 0.175 }); // the same one every time, so that say() knows whose line it was
      TE.backdrop.pad(c, x, y, z * 0.9, null, { notch: 2 });
      c.save();
      c.globalAlpha = 0.96;
      drawToad(
        c,
        s.mum.body,
        x,
        y,
        z * heroScale(s.mum.body),
        { look: { x: 0.5, y: 0.1 }, blink: Math.max(0.45, Math.sin(S.t * 0.5) > 0.96 ? 1 : 0), hats: s.mum.hats, t: S.t },
        S.dpr
      );
      c.fillStyle = 'rgba(214,220,210,.3)';
      c.restore();
    } else S.mumAt = null;
  }
  // The golden ones are not greyed by the distance like the cows. Nobody is going to lose sight of them again.
  // Once a hundred of them have become one, the others sit round that one (gild.js).
  const round = i => (TE.gild && TE.gild.small(i)) || null,
    goldAt = i => round(i) || [S.W * (i ? 0.5 + ((i * 0.618) % 1) * 0.47 : 0.885), waterY(goldV(i)) - S.H * 0.012, S.U * (i ? 0.058 : 0.08)],
    goldV = i => (round(i) || { 3: i ? -0.05 + (i % 4) * 0.035 : -0.02 })[3],
    // the first one has not arrived until the ending says so
    goldFrom = () => (TE.finale && TE.finale.on && TE.finale.long ? 1 : 0),
    // and the other four come in after him, one behind the other
    goldTo = () => (goldFrom() && !TE.finale.v.more ? 0 : TE.gild ? TE.gild.many() : Math.min(G().state.golden, 34)),
    goldWay = i => (goldFrom() ? clamp(1 - (TE.finale.v.more * 1.3 - (i - 1) * 0.1), 0, 1) : 0),
    goldSeat = i => {
      const [x, y, z] = goldAt(i),
        k = goldWay(i);
      return k ? [lerp(x, S.W * 1.06, k), y - Math.abs(Math.sin(k * Math.PI * 5)) * S.U * 0.02, z] : [x, y, z];
    };
  function goldOne(c, i) {
    const [x, y, z] = goldSeat(i);
    drawToad(c, 'golden', x, y, z, { look: { x: -0.4, y: 0.1 }, blink: Math.sin(S.t * 0.7 + i * 1.7) > 0.985 ? 1 : 0, sits: i }, S.dpr, 'near', sideOf({ x }));
  }
  function golden(c) {
    const n = TE.light.night,
      from = goldFrom(),
      great = TE.gild && TE.gild.light(), // the large one has a large pool
      laid = TE.paperFx.pools(c, from, goldTo() + (great ? 1 : 0), i => (great && i === goldTo() ? great : goldSeat(i)), i => S.play['golden' + i]);
    if (great && !laid) {
      const [x, y, z] = great;
      c.globalAlpha = 0.2 + 0.2 * n;
      c.drawImage(TE.light.glow('water'), x - z * 1.7, y - z * 0.7, z * 3.4, z * 1.4);
    }
    for (let i = goldTo() - 1; i >= from; i--) {
      const [x, y, z] = goldSeat(i),
        lamp = S.play['golden' + i] ? 1 + S.play['golden' + i].glow : 1;
      if (!laid) c.globalAlpha = Math.min(1, (0.2 + 0.16 * n) * lamp);
      if (!laid) c.drawImage(TE.light.glow('water'), x - z * 1.5 * lamp, y - z * (0.4 + 1.5 * lamp), z * 3 * lamp, z * 3 * lamp);
      c.globalAlpha = 1;
      if (goldV(i) <= ROW || S.egg) goldOne(c, i);
    }
  }
  // Those of them who sit further out than the toads on the bank do, sit in front of them (among).
  const ROW = -0.02;
  function goldens() {
    const list = [];
    for (let i = goldTo() - 1; i >= goldFrom(); i--) if (goldV(i) > ROW) list.push({ v: goldV(i), draw: c => goldOne(c, i) });
    return list;
  }
  function draw() {
    const c = S.c,
      W = S.W,
      H = S.H,
      U = S.U,
      g = G(),
      B = S.bg,
      R = TE.weather,
      st = g.state;
    if (!W) return;
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    // S.held: the hour, if somebody is holding it still. In the ending it is always the middle of the night. So it is where it stays night.
    const time = S.held ? S.held : g.derived.x('always.night') > 1 ? 0.76 : st.time,
      h = S.hero,
      // When the Moon is inside you, you are the lamp. In the ending that starts when you have swallowed it.
      lit = (S.lit = !!S.moon.gone && !S.egg && !S.noHero && (!!S.held || !(TE.finale && TE.finale.on))),
      lamp = lit || (S.lampK > 0 && !S.egg && !S.noHero) ? { x: h.x, y: h.y + h.size * 0.2, k: S.lampK } : null,
      env = (S.env = {
        pond: st.pond,
        time,
        horizon: S.hz,
        moon: S.moon,
        rain: S.air.rain,
        t: S.t,
        dpr: S.dpr,
        loose: S.room,
        calm: S.calm,
        lamp,
        stir: S.stirred,
        water: S.water,
        stems: S.stems
      });
    c.save();
    if (S.shake > 0) c.translate(Math.sin(S.t * 71) * S.shake * U * 0.008, Math.cos(S.t * 63) * S.shake * U * 0.008);
    const hidden = S.covered && S.covered(); // the ending paints over all of this, so do not paint it
    if (!hidden) {
      TE.light.set(B.light(), lit, S.air.rain, S.air.after);
      TE.paperPage.ground(B.light(), S);
      B.back(c, W, H, env);
      if (st.galaxy) TE.inside.sky(c, W, H, U, env);
      R.behind(c, W, H, U);
      B.hang(c, W, H, env, k => {
        if (S.moon.act !== 'off') B.moon(k, W, H, env);
        moonFace(k, W, H, U);
        paint('moon', k);
      });
      R.before(c, W, H, U); // from here on everything that is in the sky: it is all nearer than she is
      if (S.overSky) S.overSky(c, W, H, U);
      B.sky(c, W, H, env);
      R.over(c, W, H, U);
      B.glints(c, W, H, env);
      B.extra(c, W, H, env);
      R.veil(c, W, H, U);
      paint('sky', c);
      c.globalAlpha = S.seen;
      if (!S.only) farBank(c, W, H, U);
      c.globalAlpha = 1;
      if (TE.sky && !S.only) TE.sky.draw(c, W, H, U);
      if (TE.guests) TE.guests.back(c, W, H, U);
      R.far(c, W, H, U);
      if (lamp) TE.light.pool(c, h, U, lamp.k);
      c.lineWidth = Math.max(1, U * 0.003);
      for (const r of S.rings)
        if (r.t > 0) {
          const k = r.t / 1.1;
          if (TE.paperFx.ring(c, r.x, r.y, r.r * (0.5 + k * 1.5), k, Math.floor(r.x) & 1) || TE.paperPond.ring(c, r.x, r.y, r.r * (0.5 + k * 1.5), k)) continue;
          c.beginPath();
          c.ellipse(r.x, r.y, r.r * (0.5 + k * 1.5), r.r * (0.5 + k * 1.5) * 0.32, 0, 0, TAU);
          c.strokeStyle = `rgba(236,255,240,${(1 - k) * 0.6})`;
          c.stroke();
        }
      const allIce = g.derived.x('all.ice') > 1,
        deepAt = q => (q.away && q.away.v !== undefined ? q.away.v : q.v),
        all = S.only ? [S.hero] : [...S.toads.filter(q => !q.on && !q.up), ...S.others, S.hero, ...among()].sort((a, b) => deepAt(a) - deepAt(b));
      paint('water', c);
      TE.paperFx.behind(c, S, flash);
      if (S.egg) {
        padStamp(c, S.hero.x, S.hero.y, leafOf(S.hero).rx, -0.5);
        S.drawEgg(c, U);
        all.length = 0;
      }
      if (S.noHero) all.splice(all.indexOf(S.hero), 1);
      if (!S.only && !S.egg) TE.paperToads.under(c);
      if (!S.only)
        for (const q of [...S.toads, ...S.others])
          if ((q.on || q.up || q.away) && !padless(q) && !q.draw) {
            if (q.rock) afloat(c, q);
            leaf(c, q); // they have left, but not for good
            if (q.rock) c.restore();
          }
      for (const q of all) {
        if (q.draw) {
          q.draw(c, W, H, U); // not a toad
          continue;
        }
        if (q.hidden) continue;
        if (muddy(q)) {
          mud(c, q, risen(q), q.id === 'spadefoot');
          continue;
        }
        if (q.away) {
          put(c, q);
          continue;
        }
        const rock = q.rock;
        if (rock) afloat(c, q);
        const swims = TE.paperToads.swims(q);
        if (padless(q) && !swims) {
          const z = whereOn(q, 'bulk');
          c.beginPath();
          c.ellipse(q.x, q.y + z * 0.02, z * 0.8, z * 0.15, 0, 0, TAU);
          c.fillStyle = 'rgba(3,40,42,.35)';
          TE.paperPond.shadow(c, q.x, q.y + z * 0.02, z * 1.7) || c.fill();
        } else if (!swims) leaf(c, q, q.dip);
        const bloom = front => {
          if (!q.hero || st.pond !== 'garden' || S.flower[1] > 0.1 !== front) return;
          const open = Math.round(10 * (1 - 0.62 * B.light().night) * (S.lotus === undefined ? 1 : S.lotus)) / 10; // it shuts at night, and when it is touched
          c.globalAlpha = S.seen;
          const [x, y] = lotusAt();
          TE.paperPond.lotus(c, x, y, q.size * 0.3, open) || thing(c, 'lotus' + open, x, y, q.size * 0.3, [-1.1, -1.1, 2.2, 1.35], (k, s) => TE.backdrop.lotus(k, 0, 0, s, open), {
            z: 'hero',
            own: 0.7,
            plain: 0.7
          });
          c.globalAlpha = 1;
        };
        bloom(false);
        put(c, q);
        bloom(true);
        if (q.hero && lamp) TE.light.belly(c, q, where(q), lamp.k);
        if (!q.hero && (q.id === 'wood' || allIce) && !S.others.includes(q)) ice(c, q);
        if (rock) c.restore();
        if (!S.calm && st.cheer.left > 0 && st.cheer.id === q.id && !q.hero && Math.sin(S.t * 14 + q.seed) > 0.5) hop(q, 0.5);
      }
      if (!S.only) {
        const stacked = S.toads.filter(q => q.on),
          deep = q => {
            let n = 0;
            while (q.on && n < 9) {
              q = q.on;
              n++;
            }
            return n;
          };
        stacked.sort((a, b) => deep(a) - deep(b));
        for (const q of stacked) if (!S.carry || !below(q, S.carry)) put(c, q);
        if (S.carry) for (const q of [S.carry, ...stacked]) if (below(q, S.carry)) put(c, q);
      }
      if (S.overWater) S.overWater(c, W, H, U);
      c.save();
      c.globalAlpha = S.seen;
      if (S.webGive) c.transform(1 - S.webGive[0], S.webGive[1], 0, 1, 0, 0); // somebody has landed in it
      susan(c, W, H, U);
      c.restore();
      paint('middle', c);
      for (const q of S.gliders) {
        const L = q.loop; // { x, y, turn }: showing off (answers.js)
        if (L) {
          const mid = whereOn(q, 'mid');
          c.save();
          c.translate(mid.x + L.x, mid.y + L.y);
          c.rotate(L.turn);
          c.translate(-mid.x, -mid.y);
        }
        drawToad(c, TE.variants.of(q), q.x, q.y, q.size, { look: q.look, open: q.open, flip: q.d < 0, part: ['glide', (q.d < 0 ? 'left' : 'right') + (q.open > 0.3 ? 'open' : '')] }, S.dpr, 'near', sideOf(q));
        if (L) c.restore();
      }
      const mist = B.light().sky[1];
      TE.paperFlies.ahead();
      for (const f of S.flies.length > 1 ? [...S.flies].sort((a, b) => (a.deep || 0) - (b.deep || 0)) : S.flies)
        if (!f.special) {
          if (TE.paperFlies.air(c, f, mist)) continue;
          if (f.still) {
            c.beginPath();
            c.arc(f.x, f.y, f.size * 0.72, 0, TAU);
            c.lineWidth = 1.4;
            c.setLineDash([3, 5]);
            c.lineDashOffset = -S.t * 8;
            c.strokeStyle = 'rgba(236,255,214,.7)';
            c.stroke();
            c.setLineDash([]);
          }
          if (f.paint) f.paint(c, f); // one that is not like the others (chase.js)
          else drawFly(c, f.look || f.type, f.x, f.y, f.size * f.grow, f.t, f.rot, f.still ? 0.06 : undefined, f.deep < 0 ? mist : '');
        }
      paint('flies', c);
      for (const p of S.puffs)
        if (p.t > 0) {
          if (TE.paperFx.puff(c, p)) continue;
          const k = p.t / p.life;
          oval(c, p.x, p.y, p.r * (0.7 + k * 1.5), p.r * (0.7 + k * 1.3));
          c.fillStyle = `rgba(${p.col || '222,246,206'},${0.5 * (1 - k)})`;
          c.fill();
        }
      for (const s of S.smacks) drawSmack(c, s);
      for (const q of S.tongues) drawTongue(c, q);
      drawLong(c);
      for (const f of S.flies)
        if (f.special) {
          if (TE.paperFlies.odd(c, f, U)) continue;
          const r = f.size * (0.95 + Math.sin(S.t * 4) * 0.06);
          c.beginPath();
          c.arc(f.x, f.y, r, 0, TAU);
          c.fillStyle = 'rgba(255,240,170,.2)';
          c.fill();
          if (!f.leaving) {
            c.beginPath();
            c.arc(f.x, f.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f.left === undefined ? 1 : f.left, 0, 1));
            c.lineWidth = Math.max(1.8, U * 0.005);
            c.strokeStyle = 'rgba(255,248,214,.9)';
            c.stroke();
          }
          const k = f.type === 'dragon' ? 1 + Math.min(0.5, (1 - (f.left || 1)) * 0.6) : 1;
          drawFly(c, f.type, f.x + (f.hurt ? rnd(-3, 3) : 0), f.y, f.size * 1.12 * k * f.grow, f.t, f.rot * 0.5);
          if (f.hp > 1) {
            const n = f.hp;
            for (let i = 0; i < Math.min(n, 10); i++) {
              oval(c, f.x + (i - (Math.min(n, 10) - 1) / 2) * U * 0.013, f.y + r + U * 0.014, U * 0.0045, U * 0.0045);
              c.fillStyle = '#ff6d8a';
              c.fill();
            }
          }
          if (f.ate >= 1) pop1(c, f.x, f.y + r + U * 0.036, TE.fmt(f.ate * 3), U * 0.03, '#ffe27a');
        }
      for (const b of S.bits) {
        if (TE.paperFx.bit(c, b)) continue;
        c.globalAlpha = 1 - b.t / b.life;
        c.fillStyle = b.col;
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.t * b.spin);
        c.beginPath();
        c.ellipse(0, 0, b.s * 1.5, b.s * 0.8, 0, 0, TAU);
        c.fill();
        c.restore();
      }
      c.globalAlpha = 1;
      R.near(c, W, H, U);
      if (TE.guests) TE.guests.front(c, W, H, U);
      paint('front', c);
      B.front(c, W, H, env);
    }
    if (S.over) S.over(c, W, H, U);
    for (const p of S.pops) {
      if (spare(p) || TE.paperPage.pop(c, p)) continue;
      const k = p.t / p.life,
        z = p.size * (k < 0.12 ? 0.6 + (k / 0.12) * 0.5 : 1.1 - Math.min(0.1, (k - 0.12) * 0.5));
      c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      pop1(c, p.x + p.dx, p.y + p.dy, p.text, z, p.col, 0.24, p.weight);
    }
    c.globalAlpha = 1;
    for (const s of S.says) if (S.words < 2 || s.asks) bubble(c, s);
    if (!S.over) paint('top', c);
    if (S.ptr.in && S.ptr.mouse && !hidden) {
      const r = S.carry || S.strained || (S.whip && S.whip.by) ? 0 : S.whip ? stickAt() : reach(), // a hand that is full does not catch flies
        first = st.life.caught < 1;
      c.beginPath();
      c.arc(S.ptr.x, S.ptr.y, r, 0, TAU);
      c.lineWidth = 1.6;
      c.strokeStyle = `rgba(255,246,214,${S.ptr.down ? 0.8 : 0.4})`;
      c.stroke();
      oval(c, S.ptr.x, S.ptr.y, 3.4, 3.4);
      c.fillStyle = '#ff6d8a';
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = '#fff6d6';
      c.stroke();
      if (first) S.ptr.first = 1;
    }
    c.restore();
  }
  // keep.whole: it is as large as ever, however little is written
  function pop1(c, x, y, text, z, col, edge = 0.24, weight = 0, keep) {
    if (S.words && c === S.c && edge && !(keep && keep.whole)) z = small(z); // what lies on a badge is as large as the badge
    if (TE.paperPage.on) return TE.paperPage.word(c, x, y, text, z, col, keep || edge);
    c.font = weight ? `${weight} ${z}px "Baloo 2",sans-serif` : `${z}px "Bagel Fat One","Baloo 2",sans-serif`;
    c.textAlign = 'center';
    if (edge) {
      c.lineJoin = 'round';
      c.lineWidth = z * edge;
      c.strokeStyle = '#0d3a35';
      c.strokeText(text, x, y);
    }
    c.fillStyle = col;
    c.fillText(text, x, y);
  }
  function bubble(c, s) {
    const q0 = s.q,
      at = place(q0),
      q = at !== q0 ? { ...q0, x: at.x, y: at.y, dropY: 0, size: (at.size || q0.size) * (at.tall || 1) } : q0,
      rider = S.toads.find(t => t.on === q0), // whoever is sitting on its head is not to be covered up
      z = small(Math.max(13, S.U * 0.03)),
      k = clamp(s.t / 0.1, 0, 1) * (s.t > s.dur - 0.2 ? (s.dur - s.t) / 0.2 : 1);
    c.font = `700 ${z}px "Baloo 2",sans-serif`;
    let w = c.measureText(s.text).width;
    c.font = `600 ${Math.max(11, z * 0.74)}px "Baloo 2",sans-serif`;
    if (s.name) w = Math.max(w, c.measureText(s.name).width);
    w += z * 1.3;
    const h = z * (s.name ? 2.5 : 1.8),
      aside = rider ? (q.x < S.W / 2 ? 1 : -1) * (whereOn(rider, 'neck', place(rider)) + w / 2) : 0,
      x = clamp(q.x + aside, w / 2 + (S.phone && S.others.includes(q0) ? 88 : 6), S.W - w / 2 - (S.lane ? 48 : 6)), // not behind the button that croaks, nor the ladder
      y = Math.max(h + 6, whereOn(q, 'top', q, 12 + tall(q.hats) * 0.9).y + q.dropY - q.hop),
      tail = clamp(q.x - x, z * 0.9 - w / 2, w / 2 - z * 0.9);
    c.save();
    c.globalAlpha = Math.max(0, k);
    c.translate(x, y);
    c.scale(0.8 + k * 0.2, 0.8 + k * 0.2);
    if (TE.paperPage.bubble(c, s, w, h, z, tail, k)) return c.restore();
    c.beginPath();
    c.roundRect(-w / 2, -h, w, h, z * 0.8);
    c.fillStyle = '#fff8df';
    c.fill();
    c.beginPath();
    c.moveTo(tail - z * 0.4, -1);
    c.lineTo(tail, z * 0.55);
    c.lineTo(tail + z * 0.5, -1);
    c.fill();
    c.textAlign = 'center';
    if (s.name) {
      c.fillStyle = '#6d8577';
      c.fillText(s.name, 0, -h + z * 0.98);
    }
    c.font = `700 ${z}px "Baloo 2",sans-serif`;
    c.fillStyle = '#173f38';
    c.fillText(s.text, 0, -z * 0.55);
    c.restore();
  }
  // The one with the bent wing.
  function drawBent(c, x, y, size, t, rot = 0, still) {
    if (TE.paperFlies.bent(c, x, y, size, t, rot, still)) return;
    const f = still ? 0.05 : (Math.sin(t * 55) + 1) / 2,
      k = size / 40;
    drawFly(c, 'fly', x, y, size, t, rot, f);
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(k, k);
    c.translate(12, -7);
    c.rotate(0.9);
    c.beginPath();
    c.moveTo(-3, 0);
    c.quadraticCurveTo(5, -6, 11, 0);
    c.quadraticCurveTo(5, 5, -3, 0);
    c.fillStyle = 'rgba(214,234,244,.95)';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = '#1d2630';
    c.stroke();
    c.restore();
  }

  /* ---------- pointer and keys ---------- */
  function at(e) {
    const r = S.cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  function listen() {
    const cv = S.cv;
    cv.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      if (S.carry && S.ptr.down) {
        // One hand is full, and the other one can still catch.
        const [x, y] = at(e),
          [f] = e.pointerId === S.finger ? [] : near(x, y, reach());
        if (f && G().canLick()) {
          e.preventDefault();
          snap(f);
        }
        return;
      }
      S.finger = e.pointerId;
      e.preventDefault();
      const was = document.activeElement;
      if (was && was !== document.body && was !== cv) was.blur();
      [S.ptr.x, S.ptr.y] = at(e);
      S.tapT = S.t;
      S.ptr.mouse = e.pointerType === 'mouse';
      S.ptr.down = S.ptr.in = true;
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
      TE.audio.start();
      if (S.onTap && S.onTap(S.ptr.x, S.ptr.y)) return;
      if (!S.egg && !S.only && heard('down', S.ptr.x, S.ptr.y, e)) return;
      S.grab = !S.egg && !near(S.ptr.x, S.ptr.y, reach()).length ? { q: toadAt(S.ptr.x, S.ptr.y), x: S.ptr.x, y: S.ptr.y } : null;
      tap(S.ptr.x, S.ptr.y);
      S.sweepIn = 0.16;
    });
    cv.addEventListener('pointermove', e => {
      if (S.ptr.down && e.pointerId !== S.finger) return;
      [S.ptr.x, S.ptr.y] = at(e);
      S.ptr.mouse = e.pointerType === 'mouse';
      S.ptr.in = S.ptr.x >= 0 && S.ptr.y >= 0 && S.ptr.x <= S.W && S.ptr.y <= S.H;
      if (heard('move', S.ptr.x, S.ptr.y, e)) return;
      const h = S.grab;
      if (h && h.q && !h.q.hero && S.ptr.down && !S.carry && Math.hypot(S.ptr.x - h.x, S.ptr.y - h.y) > 16) {
        lift(h.q);
        S.grab = null;
      }
    });
    const up = e => {
      if (e.pointerId !== S.finger) return;
      heard('up', S.ptr.x, S.ptr.y, e);
      letGo();
      if (!S.ptr.mouse) S.ptr.in = false;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => {
      if (!S.ptr.down) S.ptr.in = false;
    });
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  function keyLick() {
    if (S.egg) return S.tapEgg(S.hero.x, S.hero.y - S.U * 0.1);
    if (!G().canLick()) return false;
    let best = null,
      bd = 1e9;
    for (const f of S.flies) {
      if (f.dead || f.held || f.leaving) continue;
      const d = Math.hypot(f.x - S.hero.x, f.y - S.hero.y) * (f.special ? 0.1 : f.still ? 0.5 : 1);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    const l = lured(S.hero.x, S.hero.y, bd);
    if (l) return tap(l.x, l.y);
    return best ? snap(best) : false;
  }

  // One press of the space bar is one lick, and then the tongue has to come home. Whoever presses sooner has it done as soon as it is, once,
  // so that hammering brings no more than somebody who aims. secs: Enter (main.js) takes longer over it, and remembers nothing.
  function press(secs) {
    if (!S.egg && S.t < S.keyAt) {
      if (!secs) S.keyNext = true;
      return;
    }
    S.keyNext = false;
    if (keyLick()) S.keyAt = S.t + (secs || 0.36);
    S.sweepIn = 0.2;
  }

  function init(canvas) {
    S.cv = canvas;
    S.c = canvas.getContext('2d');
    S.bg = TE.backdrop.create();
    makeHero(G().state.body);
    resize();
    listen();
    new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      if (Math.abs(r.width - S.W) > 0.5 || Math.abs(r.height - S.H) > 0.5) resize();
    }).observe(canvas);
    S.alive = true;
  }
  TE.scene = Object.assign(S, {
    join,
    oops,
    mend,
    stage,
    taken,
    reach,
    strike,
    uncoil,
    stickTo,
    onTongue,
    haul,
    reel,
    plain,
    init,
    resize,
    step: steps,
    draw,
    syncToads,
    makeHero,
    autoLick,
    after,
    FROST,
    stick,
    PINK,
    NO_TONGUE,
    birth,
    puffUp,
    pop,
    small,
    spare,
    text: pop1,
    smack,
    hit,
    bang,
    star,
    lasts,
    drawSmack,
    aim,
    BEAT,
    above,
    addUp,
    burst,
    say,
    hop,
    splash,
    ripple,
    keyLick,
    press,
    snap,
    drawBent,
    near,
    behind,
    shoot,
    mouthOf,
    partOf,
    tonguePath,
    newFly,
    waterY,
    paint,
    posed: (q, pose) => hooks.pose.forEach(fn => fn(q, pose)), // for somebody who is drawn elsewhere and is a toad all the same
    seat,
    toadAt,
    onSelf,
    hasPad: q => !NO_PAD[q.id] && q.id !== 'clawed' && q.id !== 'glass',
    place,
    lift,
    seats,
    sit,
    riders,
    topOf,
    leafOf,
    herd,
    lotusAt,
    GRIP,
    sideOf,
    openWeb,
    tagOf,
    letGo,
    where,
    bank,
    spot,
    aloft,
    kingAt,
    parcelAt,
    depthOf,
    thing,
    pad: padStamp,
    seat,
    somebody: o => Object.assign(blank(), o), // a toad who is not one of yours (court.js)
    SEATS,
    goldAt,
    NO_PAD,
    // a tap that found nothing, for whoever wants it
    missed: (x, y) => hooks.miss.some(fn => fn(x, y))
  });
})(typeof window !== 'undefined' ? window : globalThis);
