/* FIVE THAT ARE EATEN AFTER THE MOON: Jupiter, Saturn, Uranus, Neptune and the Earth. The other four are in planets-a.js.
   100 units are the Moon's radius, (0, 0) is the middle of each body, and all pieces of one planet have the same (0, 0). They lie as the Moon does (things/moon.js): the same paper, light, edge and lift.
     planet.<id>                 the body, without a face. Saturn's has all of the rings behind it, Uranus' has all of its ring
     planet.<id>.eye.l, .r       shut, nearly shut, as far open as it ever is. No pupils: the engine puts them in (stare, js/paper-pond.js)
     planet.<id>.mouth           at rest, and an "oh" for when a tongue arrives
     planet.<id>.moon.<n>        a moon of its own, round its own (0, 0), in the same units: the engine lets it go round (B.FACES, moons)
     planet.saturn.over          the front of the rings. It ends where the body ends, and there lies exactly on the rings that are behind
     planet.uranus.back          the other side of it
     planet.pick.<id>            all of it with its face and its moons, small, for the page
   B.FACES is what the engine has to know (bake/planets-b-numbers.js writes it to planet-<id>.data.json); what the numbers mean is said at M.FACES in things/moon.js.
   Uranus lies on its side, and its whole face with it: its eyes are turned by about ninety degrees, so whatever it looks at has to be turned back by as much.
   moons: r how far out, flat how flat the way round looks, tilt how it leans (degrees), secs once round (less than nothing: the wrong way), at where it starts, 0 to 1.
     With a = 2 pi (at + t / secs) it is at (r cos a, r flat sin a), turned by tilt, and it is in front of the body wherever sin a > 0 */
(function (root) {
'use strict';
const K = root.PAPERKIT, KIT = root.KIT, C = root.COLOURS, { ell, clamp, band } = K, B = root.PLANETS_B = {}, EYE = '#fbf3d6';
B.FACES = {
  // it has asked whether you know who it is
  jupiter: { size: 1.25, eyes: { l: [-55, -6, 39, 5], r: [45, -13, 41, -2] }, ball: [0.02, 0.56], low: 0.24, hang: 0.04, look: { iris: ['#a4502a', 0.32], pupil: 0.17, by: [0.2, 0.28], out: 0.52 },
    // each of them goes round once while the one before goes round twice. The last one does not join in
    moons: [{ r: 156, flat: 0.26, tilt: -6, secs: 24, at: 0.93 }, { r: 180, flat: 0.23, tilt: -6, secs: 48, at: 0.44 }, { r: 208, flat: 0.21, tilt: -6, secs: 96, at: 0.06 }, { r: 240, flat: 0.19, tilt: -6, secs: 224, at: 0.56 }] },
  // it was here before the Moon was
  saturn: { size: 0.86, eyes: { l: [-36, -18, 20, -9], r: [23, -24, 21, 12] }, ball: [-0.22, 0.86], low: 0.24, hang: 0.08, look: { iris: ['#4e6a72', 0.44], pupil: 0.23, by: [0.2, 0.3], out: 0.46 },
    moons: [{ r: 212, flat: 0.368, tilt: -14, secs: 90, at: 0.9 }] },
  // five more minutes
  uranus: { size: 0.92, eyes: { l: [13, -42, 25, 83], r: [18, 24, 27, 98] }, ball: [-0.12, 0.76], low: 0.16, hang: 0.14, look: { iris: ['#3f7470', 0.42], pupil: 0.24, by: [0.24, 0.36], out: 0.42 },
    moons: [{ r: 160, flat: 0.45, tilt: -81, secs: 70, at: 0.96 }] },
  // it did not expect anybody to be in
  neptune: { size: 0.9, eyes: { l: [-43, 1, 26, -14], r: [27, -5, 28, 11] }, ball: [0.3, 1.0], low: 0.52, hang: 0.12, look: { iris: ['#2b5a96', 0.6], pupil: 0.36, by: [0.5, 0.76], out: 0.3 },
    moons: [{ r: 142, flat: 0.46, tilt: 21, secs: -56, at: 0.86 }] },
  // she has seen everything, and it is all right
  earth: { size: 1.05, eyes: { l: [-46, -8, 28, -4], r: [28, -15, 30, 8] }, ball: [-0.1, 0.72], low: 0.14, hang: 0.18, look: { iris: ['#7a4a26', 0.42], pupil: 0.23, by: [0.26, 0.34], out: 0.4 }, moons: [] }
};
B.KINDS = Object.keys(B.FACES);
const thick = v => Math.pow(Math.sin(Math.PI * clamp(v)), 0.3), hair = v => Math.pow(1 - clamp(v), 0.55);
const body = (h, rx, ry, col, o = {}) => h.piece(ell(0, 0, rx, ry, 0, 24), col, { v: 0.1, lift: 5, edge: 1, ek: 0.8, tex: 'chalk', tk: 0.7, soft: 0.4, turn: 13, amp: 0.6, ...o });
// the limb that falls away from the light, for a body of radius r: the same as the Moon's. It is a thin dark sheet, so whatever is painted on the body goes on under it
const limb = (h, r, col, a = 0.3) => h.at(0, 0, 1, 0, { seed: 18 }).flat([[-1.3, -0.3], [-0.96, -0.3], [-0.92, 0.08], [-0.74, 0.44], [-0.4, 0.74], [0.06, 0.9], [0.4, 0.92], [0.6, 1.3], [-1.3, 1.3]].map(p => p.map(z => z * r)), col, { v: 0, a, tk: 0 });
// a belt round a body: from y0 to y1, hanging lower in the middle by bow, and by over wider than the body is
const belt = (rx, ry, y0, y1, bow, over = 0, wob = []) => { const at = y => Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) * rx + over, side = (y, a) => { const x = at(y); return [-1, -0.62, -0.24, 0.2, 0.6, 1].map((k, i) => [k * x, y + bow * (1 - k * k) + (wob[a + i] || 0), ...(Math.abs(k) === 1 ? [1] : [])]); }, m = (y0 + y1) / 2; return [...side(y0, 0), [at(m) + 0.5, m], ...side(y1, 6).reverse(), [-at(m) - 0.5, m]]; };

/* ---------- eyes ---------- */
// what can be seen of the ball below a line; a folded lid. Both as in things/moon.js
const below = (w, [by, x], y) => { const k = clamp((y / w - by) / x, -1, 1), a0 = Math.asin(k), pts = []; for (let i = 0; i <= 10; i++) { const a = a0 + (Math.PI - 2 * a0) * (i / 10); pts.push([Math.cos(a) * w, by * w + Math.sin(a) * x * w, ...(i % 10 ? [] : [1])]); } return pts; };
function folded(e, w, y, hang, [col, ink], o = {}) { const top = -w * (o.top || 0.8), z = 1.16 - (o.round ? Math.max(0, y / w) * 0.24 : 0), edge = [[-w * z, y, 1], [-w * 0.6, y + hang * 0.72], [0, y + hang], [w * 0.62, y + hang * 0.7], [w * z, y, 1]];
  e.piece([[-w * z, y, 1], ...(o.round && y > w * 0.2 ? [[-w * 1.15, 0]] : []), [-w * 1.1, Math.min(y - w * 0.3, top * 0.42)], [-w * 0.64, top * 0.86], [0, top], [w * 0.66, top * 0.88], [w * 1.12, Math.min(y - w * 0.3, top * 0.44)], ...(o.round && y > w * 0.2 ? [[w * 1.15, 0]] : []), ...edge.slice(1).reverse()], col, { v: 0.05, lift: 1.8, edge: 0.9, ek: 0.6, tex: 'chalk', tk: 0.5, turn: 18 });
  e.slit(edge.map(p => p.slice(0, 2)), o.ink || 3, { w: thick, col: ink }); }
const LIDS = { jupiter: ['#cf9d70', '#3b2116'], saturn: ['#c8a565', '#4a3518'], uranus: ['#86bab6', '#1f4648'], neptune: ['#2b5088', '#14284a'], earth: ['#7fb9a8', '#1f4640'] }, SHUT = { jupiter: 0.4, saturn: 0.4, uranus: 0.36, neptune: 0.68, earth: 0.34 }, TOP = { jupiter: 0.62, saturn: 0.86, uranus: 0.86, neptune: 0.66, earth: 0.86 };
// one eye. n: 0 shut, 1 nearly shut, 2 as far open as it ever is
B.eye = (h, id, s, n) => { const F = B.FACES[id], [x, y, w, turn] = F.eyes[s], r = s === 'r', out = r ? 1 : -1, e = h.at(x, y, 1, turn, { seed: h.seed + 40 }), own = (seed, a = 0, b = 0, t = 0) => e.at(a, b, 1, t, { seed: h.seed + seed });
  const at = n === 2 ? 0 : F.low * w, deep = (F.ball[0] + F.ball[1]) * w, line = n ? at : SHUT[id] * w, bag = (q, a, b, col) => q.piece([[-w * a, w * 0.08, 1], [w * a, w * 0.08, 1], [w * a * 0.9, w * b * 0.62], [w * a * 0.42, w * b * 0.96], [-w * a * 0.22, w * b], [-w * a * 0.8, w * b * 0.74]], col, { v: 0, lift: 1.4, edge: 0.7, ek: 0.4, tex: 'chalk', tk: 0.5 });
  if (id === 'saturn') bag(own(70), 1.02, 1.36, '#bd9853');
  if (id === 'uranus') bag(own(71), 1, 0.96, '#8dbfba');
  if (n) e.hole(below(w, F.ball, at - 1), null, { deep: 1.6, cut: 0, col: id === 'neptune' ? '#eaf0ea' : EYE, sa: 0.34 });
  if (n && id === 'neptune') own(75).piece([...below(w * 0.99, F.ball, deep * 0.72), [w * 0.4, deep * 0.9], [-w * 0.1, deep * 0.94], [-w * 0.5, deep * 0.86]], '#a9d0df', { v: 0.2, lift: 0, edge: 0, cut: 0, tk: 0.2 });
  // it is so pleased that its cheeks come up as far as its eyes
  if (id === 'jupiter') own(71).piece([[-w * 1.12, w * 0.37, 1], [-w * 0.6, w * 0.53], [0, w * 0.585], [w * 0.62, w * 0.52], [w * 1.12, w * 0.33, 1], [w * 0.96, w * 0.66], [w * 0.4, w * 0.92], [-w * 0.3, w * 0.94], [-w * 0.92, w * 0.72]], '#dcb283', { v: 0.05, lift: 1.8, edge: 0.9, ek: 0.6, tex: 'chalk', tk: 0.5 });
  folded(e, w, n ? at : line - w * 0.12, n ? F.hang * w : w * 0.22, LIDS[id], { top: TOP[id], round: id === 'neptune', ink: id === 'jupiter' ? 4.4 : 3.2 });
  if (id === 'jupiter') { // eyebrows that are brushed every morning, upwards
    const q = own(78, 0, r ? -w * 0.26 : 0, r ? 1 : -3), P = r ? [[-1.12, -0.46], [-0.98, -0.86], [-0.4, -1.08], [0.3, -1.14], [0.84, -1.12], [1.14, -1.24], [1.44, -1.44, 1], [1.4, -1.06], [1.2, -0.78], [0.76, -0.62], [0.1, -0.68], [-0.5, -0.56]] : [[1.1, -0.42], [1.02, -0.84], [0.5, -1.06], [-0.2, -1.1], [-0.76, -1.06], [-1.06, -1.16], [-1.36, -1.32, 1], [-1.34, -0.98], [-1.12, -0.72], [-0.7, -0.6], [-0.1, -0.66], [0.5, -0.54]];
    const p = q.piece(P.map(([a, b, c]) => [a * w, b * w, ...(c ? [1] : [])]), '#6b2c18', { v: 0.1, lift: 2.8, edge: 1, ek: 0.35, tk: 0.5, turn: 18 });
    if (h.px > 60) q.on(p, () => { for (const [a, b] of [[-0.7, 0.3], [-0.1, 0.34], [0.5, 0.36]]) q.slit([[out * a * w, -w * 0.62], [out * (a + 0.16) * w, -w * 0.84], [out * (a + b) * w, -w * 1.02]], 2, { col: '#43180c', w: hair }); }); }
  if (id === 'saturn') { own(76).slit([[-w * 0.92, line - w * 0.5], [0, line - w * 0.38], [w * 0.9, line - w * 0.52]], 1.8, { col: '#8a6830', w: thick }); own(74).slit([[-w * 0.7, w * 0.84], [-w * 0.1, w * 1.06], [w * 0.62, w * 0.86]], 1.8, { col: '#8a6830', w: thick });
    own(78, 0, r ? -w * 0.86 : -w * 0.02, r ? -2 : 8).piece(r ? [[-w * 1.2, -w * 0.3, 1], [-w * 0.62, -w * 1.02], [w * 0.06, -w * 1.3], [w * 0.8, -w * 1.02], [w * 1.5, -w * 0.16, 1], [w * 0.7, -w * 0.8], [w * 0.06, -w * 1.05], [-w * 0.56, -w * 0.8]] : [[-w * 1.5, -w * 0.62, 1], [-w * 0.6, -w * 1.16], [w * 0.2, -w * 1.16], [w * 1.12, -w * 0.86, 1], [w * 0.2, -w * 0.92], [-w * 0.56, -w * 0.92]], '#5f4a2c', { v: 0.1, lift: 2, edge: 0.9, ek: 0.4, tk: 0.5, cut: 0 }); }
  if (id === 'uranus') own(76).slit([[-w * 0.9, line - w * 0.46], [0, line - w * 0.28], [w * 0.9, line - w * 0.5]], 1.8, { col: '#5d9793', w: thick });
  if (id === 'neptune') { // two small ones, high up, and not at all sure
    own(78, -out * w * 0.16, 0, out * 20).piece([[-w * 0.5, -w * 1.1, 1], [0, -w * 1.26], [w * 0.52, -w * 1.12, 1], [w * 0.46, -w * 0.94], [0, -w * 1.02], [-w * 0.46, -w * 0.92]], '#1c3866', { v: 0, lift: 1.4, edge: 0.7, ek: 0.5, tk: 0.4 });
    // it has not decided yet whether to let it go
    if (r) own(79, w * 0.52, deep * 0.94, -11).piece([[0, -6, 1], [6.4, 6], [5.4, 13.4], [0, 16.4], [-5.4, 13.6], [-6.2, 6]], '#a7d3e2', { v: 0.2, lift: 2, edge: 1.1, ek: 0.7, tk: 0.2, cut: 0 }); }
  if (id === 'earth') { // she has laughed a good deal, over the years
    own(77).slit([[-w * 0.9, w * 0.56], [-w * 0.1, w * 0.92], [w * 0.84, w * 0.58]], 2.6, { col: '#2f6a68', w: thick });
    for (const [a, b] of [[-0.02, -0.26], [0.2, 0.04], [0.4, 0.32]]) own(72).slit([[out * w * 1.2, w * a], [out * w * 1.36, w * (a + b * 0.7)], [out * w * 1.5, w * (a + b * 1.2)]], 2.6, { col: '#2f6a68', w: hair }); } };
for (const id of B.KINDS) for (const s of ['l', 'r']) KIT.thing('planet.' + id + '.eye.' + s, { seed: s === 'l' ? 21 : 22, frames: [{ n: 0 }, { n: 1 }, { n: 2 }] }, (h, o) => B.eye(h, id, s, o.n === undefined ? 2 : o.n));
// pupils where no engine puts them in: the same as stare() there. look: across and down, from -1 to 1, as one sees it, however the eye is turned
B.pupil = (h, id, s, n = 2, look = [-0.9, 0.6]) => { if (!n) return; const { eyes, ball, low, hang, look: L } = B.FACES[id], [x, y, w, turn] = eyes[s], e = h.at(x, y, 1, turn), at = (n === 2 ? 0 : low * w) + 2; let [a, b] = look; if (id === 'uranus') [a, b] = [b, -a];
  const px = a * L.out * w, py = (L.by[0] + (L.by[1] - L.by[0]) * (b + 1) / 2 + (n === 1 ? low * 0.35 : 0)) * w, pts = below(w * 0.97, [ball[0] / 0.97, ball[1]], at), z = pts[pts.length - 1][0];
  e.on(e.path(e.outline([...pts, [z * 0.6, at + hang * w * 0.7], [0, at + hang * w], [-z * 0.6, at + hang * w * 0.7]], { cut: 0 })), () => { const dot = (r, col) => e.flat(ell(px, py, r, r, 0, 20), col, { flat: 1, cut: 0, tk: 0 }); dot(L.iris[1] * w, L.iris[0]); dot(L.pupil * w, C.black); }); };

/* ---------- mouths ---------- */
const cut = (h, pts, w, col = C.black, k = 0.4) => h.slit(pts, w, { col, w: t => Math.pow(Math.sin(Math.PI * clamp(t)), k) }), oh = (h, x, y, a, b, turn, col = '#3a2a1c') => h.hole(ell(x, y, a, b, turn, 14), null, { deep: 1.6, col });
B.MOUTHS = {
  // it has said something, and is waiting for it to sink in. There is another chin below that
  jupiter: (h, o) => { if (o.oh) oh(h, -10, 58, 14, 12, 4, '#3a1c12'); else { cut(h, [[-48, 58], [-28, 58.6], [0, 58.2], [21, 52.4]], 5.4); cut(h, [[16.6, 46], [23.4, 51], [25, 59]], 3.4, '#6b3a22'); }
    cut(h, [[-48, 80], [-26, 88], [2, 89], [28, 80]], 3, '#8a5434', 0.6); },
  // nobody has seen its teeth
  saturn: (h, o) => { if (o.oh) oh(h, -8, 27, 5.6, 6.6, 4); else cut(h, [[-25, 29.6], [-17, 26.6], [-4, 25.6], [10, 28.4]], 3); },
  uranus: (h, o) => { const q = h.at(0, 0, 1, 91); if (o.oh) oh(q, -9, 47, 13, 11, 8, '#16393a'); else cut(q, [[-31, 45], [-16, 44], [2, 46], [15, 52]], 4.6, '#12302f'); },
  // it would like to say something
  neptune: (h, o) => { if (o.oh) oh(h, -8, 53, 6.4, 7.4, 6, '#0f1f3c'); else cut(h, [[-20, 52.4], [-13, 54.2], [-4, 53.8], [4, 50.2]], 4, '#0d1b33'); },
  earth: (h, o) => { if (o.oh) oh(h, -10, 47, 8.4, 9.4, 6, '#12312f'); else cut(h, [[-34, 43], [-22, 47], [-2, 47.4], [13, 42.4]], 4.4, '#12312f'); }
};
// a cut leaves nothing that could be measured, so it has to be said where they are
const ROOM = { jupiter: [-52, 40, 32, 94], saturn: [-30, 18, 14, 36], uranus: [-62, -36, -30, 22], neptune: [-25, 42, 9, 63], earth: [-39, 34, 18, 60] };
for (const id of B.KINDS) KIT.thing(`planet.${id}.mouth`, { seed: 23, box: ROOM[id], frames: [{}, { oh: 1 }] }, B.MOUTHS[id]);

/* ---------- moons ---------- */
const small = (h, r, col, o = {}) => { const m = h.piece(ell(0, 0, r, r * 0.98, 0, 13), col, { v: 0.1, lift: 3.4, edge: 0.9, ek: 0.8, tex: 'chalk', tk: 0.6, turn: 17, soft: 0.4, ...o }); h.on(m, () => h.flat([[-1.4, -0.2], [-0.9, -0.1], [-0.62, 0.42], [-0.1, 0.78], [0.5, 0.86], [0.5, 1.4], [-1.4, 1.4]].map(p => p.map(z => z * r)), C.black, { v: 0, a: 0.2, tk: 0 })); return m; };
const MOONS = {
  jupiter: [
    // Io has got a pimple. It is a volcano
    h => { h.piece([[-12.4, -5.4, 1], [-16.6, -13.4, 1], [-10.6, -17.8, 1], [-3.4, -12.6, 1]], '#b9502a', { v: 0.1, lift: 2, edge: 0.7, tk: 0.3, cut: 0 }); const m = small(h, 14.5, '#e3c65c'); h.on(m, () => { h.flat(ell(4, -4, 4.4, 3.4, 0, 8), '#b9742c', { v: 0 }); h.flat(ell(-4, 6, 3, 2.4, 0, 8), '#c98a34', { v: 0 }); h.flat(ell(8, 7, 2.4, 2, 0, 8), '#b9742c', { v: 0 }); }); },
    // Europa is an egg that somebody has tapped, once
    h => { const m = small(h, 13, '#f1ede0'); h.on(m, () => { for (const [p, w] of [[[[-14, -4], [-5, -1], [3, -5], [14, -3]], 1.7], [[[-8, 12], [-3, 4], [-4, -1], [2, -12]], 1.5], [[[-3, 4], [5, 5], [12, 9]], 1.3]]) h.slit(p, w, { col: '#a5633f', w: () => 1 }); }); },
    // Ganymede is larger than Mercury, and has been asked not to bring it up
    h => { const m = small(h, 19, '#b3a28a'); h.on(m, () => { h.flat([[-20, -14], [-8, -19], [4, -12], [2, -2], [-9, 2], [-20, -2]], '#85745f', { v: 0 }); h.flat([[6, 4], [18, 2], [18, 14], [8, 16], [3, 10]], '#8f7e68', { v: 0 }); h.flat(ell(-4, 10, 3, 2.6, 0, 8), '#efe6d0', { v: 0 }); }); },
    // Callisto has been hit by everything there is
    h => { const m = small(h, 17, '#7a6a5e'); h.on(m, () => { for (const [x, y, r] of [[-6, -6, 3.4], [5, -9, 2.2], [7, 2, 3], [-3, 5, 2.4], [2, -2, 1.7], [-10, 3, 2], [4, 10, 2.6]]) h.flat(ell(x, y, r, r * 0.86, 0, 8), '#d9cbb0', { v: 0 }); }); }],
  // Titan does not let anybody see what is underneath
  saturn: [h => { const m = small(h, 17.5, '#d98a3c'); h.on(m, () => { h.flat([[-20, -20], [20, -20], [20, -9], [2, -7], [-20, -10]], '#c57430', { v: 0, tex: 'roll', grain: 0 }); h.flat([[-20, 3], [0, 6], [20, 3], [20, 7], [0, 10], [-20, 7]], '#e6a35a', { v: 0, tex: 'roll', grain: 0 }); }); }],
  // Miranda looks as if it had been taken apart and put together by somebody else
  uranus: [h => { const m = small(h, 11.5, '#c9cdc6'); h.on(m, () => { h.flat([[-4, -12, 1], [4, -3, 1], [-1, 3, 1], [-13, -2, 1], [-12, -12, 1]], '#9aa5a2', { v: 0, cut: 0 }); h.slit([[2, 8], [6, 3], [12, 4]], 1.5, { col: '#6d7c7b', w: () => 1 }); }); }],
  // Triton. A shade of clay it got from the cold
  neptune: [h => { const m = small(h, 13, '#dcc3b4'); h.on(m, () => { h.flat([[-14, 2], [-4, 5], [4, 2], [14, 5], [14, 14], [-14, 14]], '#c79f8f', { v: 0 }); for (const [x, y] of [[-4, 7], [4, 8.6]]) h.slit([[x, y], [x + 5, y - 2.4]], 1.7, { col: '#5b4640', w: hair }); }); }],
  earth: []
};
for (const id of B.KINDS) MOONS[id].forEach((f, i) => KIT.thing(`planet.${id}.moon.${i + 1}`, { seed: 31 + i }, f));

/* ---------- Jupiter ---------- */
// wider than it is tall, and its belts go round it like something that has been let out twice
KIT.thing('planet.jupiter', { seed: 12 }, h => { const X = 127, Y = 121, q = h.at(0, 0, 1, -6, { seed: 12 }), t = { tex: 'roll', grain: -4, tk: 0.5, torn: 0.7, edge: 0.8, ek: 0.25, v: 0 }, m = body(q, X, Y, '#ecd9ac');
  q.on(m, () => { for (const [y0, y1, bow, col, lift, wob] of [[-160, -103, 12, '#a98463', 2, []], [-97, -84, 12, '#cfa274', 1.6, [0, 1, -1, 0, 1]], [-74, -44, 11, '#b8703f', 2.4, [0, 2, -3, 1, -2, 0, 0, -1, 4, -3, 2, 0]], [-44, -33, 11, '#d9b283', 1.4, [0, -2, 1, 0, 2, 0, 0, 2, -2, 1, 0, 0]],
      [10, 21, 13, '#d9b283', 1.4, [0, 1, 0, -2, 1]], [21, 47, 14, '#bf7a48', 2.4, [0, -2, 1, 2, -2, 0, 0, 3, -2, 2, -6, -4]], [70, 78, 15, '#cfa274', 1.4, [0, 1, 0, -1]], [86, 180, 15, '#a27a57', 2, []]]) q.piece(belt(X, Y, y0, y1, bow, 40, wob), col, { ...t, lift }); });
  h.on(m, () => limb(h, 125, '#5e2f1a', 0.24));
  // it has been there for at least two hundred years. One is not supposed to stare
  const z = q.at(77, 56, 1, -4, { seed: 40 }); z.piece(ell(0, 0, 27, 17, 0, 14), '#e2bb8a', { v: 0.1, lift: 1.6, edge: 0.8, ek: 0.4, tk: 0.5 }); z.piece(ell(0, 0.4, 21.6, 12.8, 0, 13), '#c4562c', { v: 0, lift: 1.4, edge: 0.7, ek: 0.3, tk: 0.5 }); z.piece(ell(1, 0.8, 13.4, 7, 0, 11), '#9c3219', { v: 0, lift: 1.2, edge: 0.6, ek: 0.3, tk: 0.5 }); z.slit([[-5.6, 1.6], [0, 3.8], [6.6, 1.4]], 1.8, { col: '#6d1f10' }); });

/* ---------- Saturn ---------- */
const TILT = -14, RING0 = [0, 7], FLAT = 0.368, RINGS = [[165, 17, '#dcc189', 0.15], [140, 27, '#b98f55', 0], [111, 6, '#8f6d43', 0]]; // in the gap between the first two there is only dark paper
// the whole of the rings, always the same, so that the front of them can lie exactly on themselves
const rings = h => { const q = h.at(...RING0, 1, TILT, { seed: 303 }); q.piece(K.cutout(ell(0, 0, 151, 151 * FLAT, 0, 44), ell(0, 0, 136, 136 * FLAT, 0, 40)), '#2c2a26', { v: 0, lift: 0, edge: 0, tk: 0.3, turn: 9, soft: 0.45, amp: 0.2, seed: 6990 }); RINGS.forEach(([a, w, col, v], i) => { q.piece(K.cutout(ell(0, 0, a, a * FLAT, 0, 44), ell(0, 0, a - w, (a - w) * FLAT, 0, 40)), col, { v, lift: 3, edge: 1, ek: 0.6, tex: 'roll', grain: TILT, tk: 0.5, turn: 9, soft: 0.45, amp: 0.2, seed: 7000 + i }); if (i === 1) q.piece(K.cutout(ell(0, 0, 131, 131 * FLAT, 0, 44), ell(0, 0, 125, 125 * FLAT, 0, 40)), '#cda66a', { v: 0, lift: 0, edge: 0, tk: 0.4, turn: 9, soft: 0.45, amp: 0.2, seed: 7010 }); }); };
KIT.thing('planet.saturn', { seed: 12 }, h => { rings(h); const m = body(h.at(0, 0, 1, 0, { seed: 12 }), 86, 85, '#ecd5a0');
  h.on(m, () => { const q = h.at(0, 0, 1, TILT, { seed: 17 }), t = { tex: 'roll', grain: TILT, tk: 0.5, v: 0 }; q.flat(belt(86, 85, -130, -68, 5, 40), '#cfae72', t); q.flat(belt(86, 85, -61, -55, 6, 40), '#dfc38a', t); q.flat(belt(86, 85, 8, 15, 9, 40), '#dfc38a', t); q.flat(belt(86, 85, 62, 130, 9, 40), '#cfae72', t); limb(h, 86, '#6e4a20', 0.26); }); });
KIT.thing('planet.saturn.over', { seed: 12 }, h => { const q = h.at(...RING0, 1, TILT), P = h.path(h.at(0, 0, 1, 0).outline(ell(0, 0, 86, 85), { cut: 0 })), S = q.path(q.outline([[-200, 0, 1], [200, 0, 1], [200, 120, 1], [-200, 120, 1]], { cut: 0 })); h.on(S, () => h.on(P, () => rings(h))); });

/* ---------- Uranus ---------- */
// it has a ring as well. One can see by it which way up it was meant to be
const LEAN = 9, hoop = h => { const q = h.at(0, 0, 1, LEAN, { seed: 404 }); [[60, 133, 6.4, '#dbe7d6', 0.1], [48, 119, 3, '#9dbcb4', 0]].forEach(([a, b, w, col, v], i) => q.piece(K.cutout(ell(0, 0, a, b, 0, 40), ell(0, 0, a - w, b - w, 0, 38)), col, { v, lift: 3, edge: 0.9, ek: 0.7, tk: 0.4, turn: 9, soft: 0.45, amp: 0.2, seed: 8000 + i })); };
const lying = (h, back) => { hoop(h); const m = body(h.at(0, 0, 1, 0, { seed: 12 }), 92, 92, '#abdad4'), side = back ? -1 : 1; h.on(m, () => { const q = h.at(0, 0, 1, LEAN - 90, { seed: 19 }), t = { tex: 'chalk', tk: 0.5, v: 0 }; if (back) { q.flat(belt(92, 92, -150, -54, -9, 40), '#c9e8df', t); q.flat(belt(92, 92, 48, 58, -8, 40), '#97cac5', t); } else { q.flat(belt(92, 92, 58, 150, 9, 40), '#c9e8df', t); q.flat(belt(92, 92, -68, -58, 9, 40), '#97cac5', t); } limb(h, 92, '#1f5a5a', 0.24); });
  const S = h.at(0, 0, 1, LEAN); h.on(h.path(h.at(0, 0, 1, 0).outline(ell(0, 0, 92, 92), { cut: 0 })), () => S.on(S.path(S.outline([[0, -160, 1], [side * 90, -160, 1], [side * 90, 160, 1], [0, 160, 1]], { cut: 0 })), () => hoop(h)));
  // what a pillow does to one in four billion years
  if (back) for (const p of [[[6, -44], [30, -36], [46, -14]], [[2, -26], [22, -18], [36, 6]], [[10, 38], [28, 34], [44, 20]]]) h.slit(p, 2.8, { col: '#66a19d', w: thick }); };
KIT.thing('planet.uranus', { seed: 12 }, h => lying(h, 0));
KIT.thing('planet.uranus.back', { seed: 12 }, h => lying(h, 1));

/* ---------- Neptune ---------- */
// there is a wind
KIT.thing('planet.neptune', { seed: 12 }, h => { const t = { tex: 'chalk', tk: 0.4, lift: 2, edge: 0.8, ek: 0.5 }, wisp = (seed, pts, w, col) => h.at(0, 0, 1, 0, { seed }).piece(band(pts, w, { ends: [0, 0] }), col, t);
  const m = body(h, 90, 90, '#3f70b4', { ek: 0.6 }); h.on(m, () => { h.flat([[-100, -52], [-50, -60], [0, -56], [60, -66], [100, -62], [100, -90], [0, -110], [-100, -90]], '#315d9c', { v: 0, tex: 'chalk' }); h.flat([[-90, 66], [-30, 72], [30, 70], [84, 54], [84, 62], [30, 80], [-30, 82]], '#5587c6', { v: 0, tex: 'chalk' });
    h.piece(ell(63, 33, 19, 10.5, -14, 12), '#1b3766', { v: 0, lift: 0, edge: 0, tk: 0.4 }); limb(h, 90, '#122c5c', 0.34); });
  wisp(51, [[-52, -58], [-20, -73], [20, -79], [56, -81], [84, -92], [97, -110]], [0, 7, 10, 8, 5, 0], '#e6eeea'); wisp(52, [[-10, -64], [26, -69], [62, -66], [90, -70], [108, -84]], [0, 6, 7, 5, 0], '#c4d9e4'); wisp(53, [[42, 47], [62, 48], [84, 39]], [0, 5, 0], '#e6eeea'); wisp(54, [[-80, 34], [-68, 37], [-54, 36]], [0, 3.6, 0], '#c4d9e4'); });

/* ---------- the Earth ---------- */
KIT.thing('planet.earth', { seed: 12 }, h => { const R = 105, land = { tex: 'sponge', tk: 0.7, lift: 2, edge: 0.9, ek: 0.4 }, own = seed => h.at(0, 0, 1, 0, { seed }), m = body(h, R, R, '#4f9fa6', { tex: 'roll', grain: 0, tk: 0.6 });
  h.on(m, () => { h.flat([[-120, 10], [-60, 22], [0, 18], [60, 26], [120, 14], [120, 40], [40, 44], [-40, 40], [-120, 44]], '#5cadb0', { v: 0, tex: 'roll', grain: 0 });
    own(61).piece([[-112, -40], [-96, -72], [-60, -84], [-30, -74], [-34, -56], [-56, -44], [-70, -30], [-84, -14], [-78, 4], [-92, 14], [-112, 4]], '#7ba04c', { ...land, v: 0 });
    own(63).piece([[44, -78], [70, -74], [112, -60], [116, 70], [88, 74], [66, 62], [52, 40], [58, 22], [74, 12], [66, -6], [72, -34], [52, -52]], '#6f9a45', { ...land, v: 0.1 }); own(64).flat([[84, -50], [120, -50], [120, -10], [92, -8], [80, -26]], '#c9a765', { v: 0, tex: 'sponge', a: 0.9 });
    own(65).piece([[-46, 66], [-20, 62], [2, 72], [-6, 92], [-26, 108], [-52, 100], [-58, 82]], '#6b9442', { ...land, v: 0 });
    own(66).piece([[-90, -120, 1], [90, -120, 1], [80, -72], [66, -70], [52, -84], [30, -88], [8, -78], [-8, -82], [-22, -90], [-44, -80], [-64, -66], [-78, -62]], '#f4eedb', { v: 0.1, tex: 'chalk', tk: 0.5, lift: 2.4, edge: 0.9 }); limb(h, R, '#0f3a48', 0.3); });
  // somebody lives there
  const p = own(67); p.hole(ell(79, 47, 19, 10, -8, 12), z => { z.flat(ell(76, 50, 9, 3.6, -4, 10), '#3f9470', { v: 0, tk: 0.2 }); z.flat(ell(90, 43, 4.4, 1.8, -4, 9), '#3f9470', { v: 0, tk: 0.2 }); }, { deep: 1.2, col: '#1d5562' }); KIT.THINGS.you.draw(h.at(76, 51, 0.088, 0, { seed: 8 }), {});
  const c = { torn: 0.6, tex: 'roll', grain: 0, tk: 0.4, edge: 1, ek: 0.4 }; own(68).piece([[-122, 56], [-104, 46], [-84, 48], [-66, 40], [-46, 50], [-34, 60], [-60, 64], [-100, 66]], '#f0ead6', { ...c, v: 0, lift: 4 }); own(69).piece([[50, -56], [66, -66], [84, -62], [100, -70], [122, -58], [114, -48], [74, -46]], '#f4eedb', { ...c, v: 0.1, lift: 4 }); });

/* ---------- all of it ---------- */
// where the moons are in the small pictures: close by, so that the planet may stay large
const CLOSE = { jupiter: [[-124, 88], [130, -84], [-138, -70], [134, 96]], saturn: [[118, 84]], uranus: [[96, 84]], neptune: [[-96, 76]], earth: [] };
B.orbit = (id, i, t = 0) => { const { r, flat, tilt, secs, at } = B.FACES[id].moons[i], a = 2 * Math.PI * (at + t / secs), x = r * Math.cos(a), y = r * flat * Math.sin(a), q = tilt * Math.PI / 180; return [x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q), Math.sin(a) > 0]; };
B.whole = (h, id, o = {}) => { const part = (n, a, x = 0, y = 0) => { const T = KIT.THINGS[n]; if (T) T.draw(h.at(x, y, 1, 0, { seed: T.seed }), a || {}); }, n = o.n === undefined ? 2 : o.n, moons = front => MOONS[id].forEach((_, i) => { const [x, y, f] = o.t === undefined ? [...CLOSE[id][i], true] : B.orbit(id, i, o.t); if (f === front) part(`planet.${id}.moon.${i + 1}`, {}, x, y); });
  moons(false); part('planet.' + id); for (const s of ['l', 'r']) { part(`planet.${id}.eye.${s}`, { n }); B.pupil(h, id, s, n, o.look); } part(`planet.${id}.mouth`, o.oh ? { oh: 1 } : {}); part(`planet.${id}.over`); moons(true); };
for (const id of B.KINDS) KIT.thing('planet.pick.' + id, { seed: 12 }, h => B.whole(h, id));
})(typeof self !== 'undefined' ? self : globalThis);
