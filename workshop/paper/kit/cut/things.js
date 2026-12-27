/* THINGS: the register. One name, one drawing, cut around its own (0, 0), in units of its own, for any size and any light, on nothing.

     KIT.thing('duck', { foot: [0, 0] }, (h, o) => { h.piece(...); ... })      enters a drawing. h is the hand (paper.js), o what the caller wants of it
     KIT.paint(ctx, 'duck', x, y, 68, { light: 'day', flip: 1, arg: {..} })    lays it down: its (0, 0) comes to x, y; its longer side is 68 css px
     KIT.sprite('duck', { px: 68, dpr: 2, light: 'lamp' })                     the same on a canvas of its own: { canvas, ax, ay, w, h }, all in dots; (ax, ay) is where its (0, 0) lies
     KIT.box('duck')                                                           [left, top, right, bottom] of the paper, without the shadow, in its own units. It is measured, nobody has to write it down

   What can stand in the second argument of thing():
     foot    [x, y] where it stands, or hangs, or is held. (0, 0) if nothing is said
     points  { name: [x, y], .. }   places the game has to know (a mouth, a hand, a wing's root). They are baked with it
     frames  [{..}, {..}]           several pictures of the same thing: each entry is an o. Without it there is one
     box     [l, t, r, b]           only if it must not be measured (a thing that is cut off on purpose)
     seed    which cut of the scissors. Another number, another hand-cut edge
     like    another name: longer side and box are taken from there, so that both have the same scale
   The approved animals also listen to what stands on the hand: KIT.paint(.., { set: { shut: 1 } }) eyes shut, { gaze: [-1, 0] } they look over there; flies: { beat: 0 .. 2 } the wings, { hand: 1 } they rub the other way.
   And him: arg { open 0 .. 1, mood -1 .. 1, eyes 'flat' 'side' 'up' 'bored', sunk 0 .. 1, breath 0 .. 1, cheeks 0 .. 1, tongue: {..}, part: [..] } (you.js)                                          */
(function (root) {
'use strict';
const K = root.PAPERKIT, C = root.COLOURS, { Hand, Light, Sheets } = K, THINGS = {}, KIT = { THINGS, C };

/* ---------- the four lights ---------- */
// Evening is the light of the approved picture. A light never repaints a thing: it says what becomes of its paint, and how dark a shadow is
KIT.LIGHTS = { evening: {},
  day: { gloom: 0.4, lamp: '#fff6d6', night: '#2a5a64', haze: '#b4d5cc', lit: 0.14, gain: 0.1, dim: 0.4, haz: 0.45, shade: [16, 44, 54], sa: 0.42 },
  night: { gloom: 0.8, lamp: '#e6ebc8', night: '#0a1a26', haze: '#1f454e', lit: 0.12, gain: 0.2, dim: 0.6, amb: 0.3, haz: 0.5, shade: [2, 8, 12], sa: 0.6 },
  lamp: { gloom: 0, lamp: '#fff0c6', night: '#3a3630', haze: '#cdbf98', lit: 0.12, gain: 0.14, dim: 0.46, haz: 0.4, shade: [58, 44, 24], sa: 0.44 } }; // indoors, on the pale paper of the shop: the shadows are brown there
root.LIGHTS = root.LIGHTS || KIT.LIGHTS;
const lights = {}; KIT.light = name => typeof name === 'object' ? new Light(name) : lights[name] || (lights[name] = new Light(KIT.LIGHTS[name] || {}));
/* a hand for something that is going to be px large. Shadow and cut edge do not grow with the thing, they grow with the root of it: a small one has a shadow of nearly the same length as a large one,
   because it is cut from the same paper */
KIT.hand = (c, o = {}) => { const h = new Hand(c, KIT.light(o.light || 'evening'), { seed: o.seed || 3, mono: o.mono }), z = (o.px || 100) / 100; h.lift = o.lift || (z < 1 ? Math.pow(z, 0.3) : Math.pow(z, 0.52)); h.thick = o.thick || (z < 1 ? Math.pow(z, 0.2) : Math.pow(z, 0.42)); h.px = o.px || 100; return h; };

/* ---------- entering, measuring, laying down ---------- */
KIT.thing = (id, o, draw) => { if (typeof o === 'function') { draw = o; o = {}; } if (KIT.busy && THINGS[id] && KIT.busy !== THINGS[id].file) console.log('! ' + id + ' is entered twice: ' + (THINGS[id].file || 'the kit') + ' and ' + KIT.busy); THINGS[id] = { id, file: KIT.busy, ...o, draw }; return THINGS[id]; };
KIT.of = id => { const [name, coat] = id.split('@'), t = THINGS[name]; if (!t) throw new Error('no such thing: ' + id); return coat ? { ...t, id, arg: { ...t.arg, ...(t.coats ? (c => c && c.T ? { coat: c } : c)(t.coats[coat]) : { coat }) } } : t; };
const run = (t, h, arg) => { if (root.POND) root.POND.use(KIT.hourOf(h)); return t.draw(h, { ...t.arg, ...arg }); };
KIT.hourOf = h => h.light === lights.day ? 'day' : h.light === lights.night ? 'night' : 'evening';
const seen = (c, w, h) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1; for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4 + 3; x < w; x++, i += 4) if (d[i] > 40) { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; f = y; } return e < 0 ? null : [a, b, e + 1, f + 1]; };
KIT.box = (id, arg) => { const t = KIT.of(id); if (t.box) return t.box; if (t.like) return KIT.box(t.like); const key = JSON.stringify(arg || 0); t.boxes = t.boxes || (THINGS[t.id.split('@')[0]].boxes = {}); if (t.boxes[key]) return t.boxes[key];
  let k = 1, B; for (let i = 0; i < 2; i++) { const R = i ? Math.ceil(Math.max(...B.map(Math.abs)) * k) + 8 : 620, c = Sheets.canvas(R * 2, R * 2), g = c.getContext('2d', { willReadFrequently: true }), h = KIT.hand(g, { seed: t.seed, mono: '#000000' }); run(t, h.at(R, R, k), { ...((t.frames || [])[0]), ...arg });
    const b = seen(c, R * 2, R * 2); if (!b) return (t.boxes[key] = [-1, -1, 1, 1]); B = b.map(v => (v - R) / k); const size = Math.max(B[2] - B[0], B[3] - B[1]); if (size > 200) break; k = 300 / size; }
  return (t.boxes[key] = B.map(v => Math.round(v * 10) / 10)); };
KIT.scale = (id, px, arg) => { const b = KIT.box(id, arg); return px / Math.max(b[2] - b[0], b[3] - b[1]); };
KIT.paint = (c, id, x, y, px, o = {}) => { const t = KIT.of(id), k = o.k || KIT.scale(id, px), size = o.k ? o.k * Math.max(...(b => [b[2] - b[0], b[3] - b[1]])(KIT.box(id))) : px, h = KIT.hand(c, { ...o, px: size, seed: o.seed || t.seed, ...(o.light === 'black' ? { light: 'evening', mono: '#14181a' } : {}) }); return run(t, h.at(x, y, k, o.rot || 0, { flip: o.flip, seed: o.seed || t.seed || 3, far: o.far || 0, gloom: o.gloom || 0, ...(o.set || {}) }), o.arg); };
/* on a canvas of its own. It is painted twice as large as needed and halved with every dot weighed by its paint, as the approved picture was: that is where the crisp soft edge comes from. o.fast: straight away, for looking */
KIT.sprite = (id, o = {}) => { const px = o.px || 100, dpr = o.dpr || 2, t = KIT.of(id), k = o.k || KIT.scale(id, px), b = o.box || KIT.box(id, o.arg), q = o.fast ? 1 : 2, S = dpr * q, m = 10 + 6 * Math.pow(Math.max(1, px / 100), 0.6) + (o.margin || 0), L = Math.ceil(-b[0] * k + m), U = Math.ceil(-b[1] * k + m), W = L + Math.ceil(b[2] * k + m), H = U + Math.ceil(b[3] * k + m);
  let w = Math.ceil(W * dpr), h = Math.ceil(H * dpr); const c = Sheets.canvas(w * q, h * q), g = c.getContext('2d', { willReadFrequently: true }); g.scale(S, S); const meta = KIT.paint(g, id, L, U, px, { ...o, k }); let d = g.getImageData(0, 0, w * q, h * q); /* whole dots, whatever the density is */ if (q === 2) d = KIT.halve(d);
  let a = w, e = -1, f = h, j = -1; for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4 + 3; x < w; x++, i += 4) if (d.data[i] > 1) { if (x < a) a = x; if (x > e) e = x; if (y < f) f = y; j = y; } if (e < 0) { a = f = 0; e = j = 0; }
  w = e - a + 1; h = j - f + 1; const out = { ax: L * dpr - a, ay: U * dpr - f, w, h, k: k * dpr, meta, cut: d, from: [a, f] }; Object.defineProperty(out, 'canvas', { get() { const q = Sheets.canvas(w, h), z = q.getContext('2d'), im = z.createImageData(w, h); for (let y = 0; y < h; y++) { const s = ((f + y) * d.width + a) * 4; im.data.set(d.data.subarray(s, s + w * 4), y * w * 4); } z.putImageData(im, 0, 0); return q; } }); return out; };
KIT.halve = s => { const w = s.width >> 1, h = s.height >> 1, S = s.data, W = s.width * 4, o = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * 2 * W + x * 8, q = p + W, a = S[p + 3], b = S[p + 7], c = S[q + 3], d = S[q + 7], A = a + b + c + d; if (!A) continue; const i = (y * w + x) * 4; for (let n = 0; n < 3; n++) o[i + n] = (S[p + n] * a + S[p + 4 + n] * b + S[q + n] * c + S[q + 4 + n] * d) / A; o[i + 3] = A / 4; } return { data: o, width: w, height: h }; };

/* ---------- what lies under things ---------- */
// the plain paper of the pond by the hour, and the pale one of the shop
KIT.SHOP = '#e9dcb8';
KIT.ground = (c, x, y, w, h, light = 'evening') => { if (light === 'black') { c.fillStyle = '#9aa3a0'; c.fillRect(x, y, w, h); return; } const P = root.POND, q = { tex: 'roll', grain: 0, big: 2.2, tk: 0.5, cut: 0, lift: 0, edge: 0 }, H = new Hand(c, KIT.light(light), { seed: 3 }), T = P.use(light === 'lamp' ? 'evening' : light), R = [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (light === 'lamp') H.flat(R, KIT.SHOP, { flat: 1, cut: 0, tex: 'chalk', tk: 0.5 }); else { const col = light === 'day' ? T.water[1] : T.water[2]; H.piece(R, col, { ...q, flat: 1 }); H.flat(R, col, { ...q, flat: 1, grain: 1.5, big: 3.3, a: 0.55 }); } c.restore(); };

/* ================= the approved drawings ================= */
const { thing } = KIT, F = root.FAMILY, FLY = root.FLY, P = root.POND, at = (x, y, f) => (h, o) => f(h.at(-x, -y, 1), P.T, o);
// him. Units: 100 = his size, (0, 0) the ground under his middle
const YOU = root.YOU, CATCH = { path: [[-4, -14], [-0.5, -35], [5.7, -58.3], [7.5, -77.1], [7.2, -98.5], [1, -120.4], [-7.5, -142], [-10.4, -160], [-5.4, -177], [6.6, -190.4], [24, -198.6], [46.6, -203.6]], width: [80, 44.6, 29.1, 22.7, 16.7, 16.2, 16.6, 17.6, 19, 22.4, 30, 36], fly: 'caught', flyk: 0.68, rise: 15 };
thing('you', { seed: 21 }, (h, o) => YOU.sit(h, o)); thing('you.up', { seed: 21, like: 'you' }, (h, o) => YOU.sit(h, { eyes: 'up', ...o })); thing('you.open', { seed: 21, like: 'you' }, (h, o) => YOU.strike(h, o)); thing('you.catch', { seed: 21 }, (h, o) => YOU.strike(h, { tongue: CATCH, ...o }));
thing('you.home', { seed: 21, like: 'you' }, (h, o) => YOU.draw(h, { open: 0.97, tongue: { home: 1, fly: 'caught', flyk: 0.45 }, ...o })); thing('you.gulp', { seed: 21, like: 'you' }, (h, o) => YOU.sit(h, { sunk: 1, wing: 1, ...o }));
thing('tongue', { seed: 5 }, (h, o) => root.TONGUE.draw(h, { path: [[0, 0], [5, -30], [1, -58], [-7, -84], [-4, -106], [10, -120], [30, -128]], width: [40, 24, 17, 16.6, 18.4, 25, 36], rise: 11, ...o }));
// the flies. Units: 100 = from wing tip to wing tip, (0, 0) the middle of the breast. In the air they throw their shadow far
for (const n of ['rub', 'side', 'arms', 'up', 'dive', 'turn', 'back', 'loop', 'mite0', 'mite1', 'mite2', 'mite3', 'mite4']) thing('fly.' + n, { seed: 8, coats: { blue: root.FLYCOAT.BLUE, green: root.FLYCOAT.GREEN } }, (h, o) => root.fly(h, n, o));
for (const n of ['caught', 'walk', 'leftover', 'dot']) thing('fly.' + n, { seed: 5, coats: { blue: root.FLYCOAT.BLUE, green: root.FLYCOAT.GREEN } }, (h, o) => FLY[n](h, o));
// the relatives. Units: 100 = their size, (0, 0) the ground under them. bull1 is in the water, (0, 0) is the water line; redeye1 holds on to a reed, (0, 0) is a point of its stem
for (const [n, s] of [['common0', 2295], ['common1', 1225], ['common2', 2561], ['common3', 882], ['dart0', 651], ['dart1', 879], ['dart2', 1127], ['peeper0', 1122], ['peeper1', 759], ['peeper2', 1472], ['redeye0', 2464], ['redeye2', 3111], ['bull0', 2925], ['bull1', 2670], ['surinam0', 1058]]) thing(n, { seed: s }, (h, o) => F[n](h, o));
thing('redeye1', { seed: 2883 }, (h, o) => F.redeye1(h, { stem: () => P.bulrush(h, 17, 268, -12, -160, { k: 1.6, bend: 0, w: 1.9 }), ...o }));
// only their heads. In every one of these drawings the head begins with the chin (kin.js); what comes before goes on to a canvas that nobody sees
const unseen = () => Sheets.canvas(2, 2).getContext('2d'); thing('you.head', { seed: 21 }, (h, o) => YOU.draw(h, { open: 0, part: ['jaw', 'lip', 'head', 'eyes', 'slit'], ...o }));
for (const [n, s] of [['common0', 2295], ['common2', 2561], ['common3', 882], ['peeper1', 759], ['redeye0', 2464], ['bull0', 2925], ['dart0', 651], ['dart2', 1127]]) thing(n + '.head', { seed: s }, (h, o) => { const H = h.at(0, 0, 1, 0, { headonly: h.c, seed: h.seed }); H.c = unseen(); F[n](H, o); });
// her. Units: 100 = her radius, (0, 0) her middle
thing('moon', { seed: 12 }, (h, o) => root.MOON.moon(h, { col: P.T.moon, ...o }));
// what stands round the pond. (0, 0) is where it stands. Units are those of the approved picture, 840 wide
const T = root.TREES;
thing('willow', { seed: 14 }, at(55, 424, (h, t) => T.willow(h, t))); thing('poplars', { seed: 20 }, at(265, 404, (h, t) => T.poplars(h, t))); thing('hedge', { seed: 13 }, at(570, 404, (h, t) => T.hedge(h, t))); thing('pine', { seed: 13 }, h => T.pine(h, P.T, 0, 0)); thing('oak', { seed: 13 }, h => T.oak(h, P.T, 0, 0)); thing('alder', { seed: 13 }, h => T.alder(h, P.T, 0, 0));
thing('house', { seed: 16 }, h => P.house(h, 0, 0)); thing('cow', { seed: 17, coats: { brown: { coat: 1 }, red: { coat: 2 }, fawn: { coat: 3 } } }, (h, o) => P.cow(h, 0, 0, 1, o.coat));
for (const [n, s] of [['duck', 5], ['stork', 9], ['hand', 4], ['crown', 7]]) thing(n, { seed: s }, (h, o) => root.WHO[n](h, o));
thing('pad', { seed: 3 }, (h, o) => P.pad(h, 0, 0, o.rx || 66, o.ry || 18, { ribs: 7, cut: 60, deep: 1, ...o })); thing('lily', { seed: 3 }, h => P.lily(h, 0, 0)); thing('bulrush', { seed: 4 }, (h, o) => P.bulrush(h, 0, 0, o.lean || 4, -150, { k: 1.1, w: 1.1, ...o }));
thing('reeds.left', { seed: 31 }, at(0, 800, h => root.REEDS.left(h))); thing('reeds.right', { seed: 32 }, at(840, 800, h => root.REEDS.right(h)));
thing('sound', { seed: 9 }, h => P.button(h, 0, 0, 19, 'sound')); thing('menu', { seed: 9 }, h => P.button(h, 0, 0, 19, 'menu'));
/* the little sheet of evening pond on which every picture of the shop lies. On the pale paper of the shop itself the Moon, a lily or a bone cannot be seen; on this one everything can. No two are cut alike: card@1 .. card@4 */
thing('card', { seed: 3, coats: { 1: { n: 1 }, 2: { n: 2 }, 3: { n: 3 }, 4: { n: 4 } } }, (h, o) => { const n = o.n || 1, j = i => (K.hash(i, n * 7) - 0.5) * 5, p = [[-49 + j(1), -48 + j(2), 1], [j(3) * 3, -49.6 + j(4) * 0.3], [49 + j(5), -48.6 + j(6), 1], [49.6 + j(7) * 0.3, j(8) * 3], [48.6 + j(9), 49 + j(10), 1], [j(11) * 3, 49.6 + j(12) * 0.3], [-48.6 + j(13), 48.6 + j(14), 1], [-49.6 + j(15) * 0.3, j(16) * 3]];
  const P1 = h.piece(p, P.T.water[2], { v: 0, lift: 2.6, edge: 0.8, ek: 0.24, tex: 'roll', grain: 0, big: 1.4, tk: 0.6, turn: 12 }); h.on(P1, () => h.flat([[-70, 30], [-30, 24], [10, 33], [70, 26], [70, 70], [-70, 70]], P.T.water[3], { v: 0, tex: 'roll', grain: 0, big: 1.4, a: 0.5 })); });
// letters: KIT.word(hand, x, y, height of a figure in own units, text, colour)
KIT.word = root.LETTERS.word; thing('count', { seed: 5, box: [-2, -60, 262, 14] }, (h, o) => KIT.word(h, 0, 0, 56, o.text || '24,180', o.col || P.T.words[0], { seed: 5, flat: 1 }));
root.KIT = KIT;
})(typeof self !== 'undefined' ? self : globalThis);
