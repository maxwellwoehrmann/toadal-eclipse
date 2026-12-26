/* SPRING PEEPER and DART FROG, the two who act: 'peeper' and 'dart'. What CAST is: cast.js. Whom one sees in the approved picture: kit/cut/peeper.js (peeper0), kit/cut/dart.js (dart0).
   Mouth shut they ARE those two, cut for cut: that is why the parts carry odd numbers, to('jaw', 0), and why the outlines of the shut mouth are the old ones. Everything that moves is new:
     both have two open mouths. The heavy one, whenever nothing comes out of it: a flat slot, then a jaw that falls straight down, one dark hole, the tongue flat in it (CAST lays it). The funnel, o.tongue === 0, for
     a tongue that is out or a fly that goes in: that of the approved picture, cut smaller, and never the same twice
   The peeper's head is turned by three degrees and cut at 0.96, so his outlines are in units of the FACE: (0, 0) is the middle of his shut mouth. U() takes them to the ground under him.
   The dart frog has no lids to speak of. He is calm: his eyes are open at rest (lid 0.72), and the window in the black says where he looks */
(function (root) {
'use strict';
const { ell, band, curve, lerp, clamp, D } = root.PAPERKIT, { arm, fingers, sheet } = root.LIMBS, { put, limb, tips, nose, mouth, chin } = root.KIN, C = root.COLOURS, CAST = root.CAST, between = CAST.between;
const flat2 = P => P.map(p => [p[0], p[1]]), black = { flat: 1, cut: 0, tk: 0 }, turned = list => list.map(([a, l, w, t, b]) => [180 - a, l, w, t, -(b || 0)]);
/* what both do with the outlines of an open mouth: cut { rim, roof, chin }, each [shut, wide open, a crack open], point for point, from left to right */
const opened = (cut, t) => { const rim = between(cut.rim, t), roof = between(cut.roof, t), lip = curve(rim, false, 0.7), bar = curve(roof, false, 0.7); return { rim, roof, chin: between(cut.chin, t), bar, lip, hole: [...lip, ...bar.slice().reverse().map(p => [p[0], p[1] - 2.4])] }; };

/* over an open mouth nobody has his eyes open, or he shouts. The big one is told so by the game (it says 'bored', 'drop'); the small pictures of the pond know it themselves. large: how cast.js marks the big one */
const large = h => Math.abs(h.lift / h.k - 0.672) < 1e-6, lidsOf = (h, o, s, low) => (!o.part && !large(h) && s.t > 0.38 && o.eyes === undefined ? [low, low] : o.lid);
// a limb that begins under another piece of paper: cut() lays the limbs and gives back their outlines, edge is that piece. In one go nothing is needed, for there it is laid over them
function under(h, whole, n, edge, lift, cut) {
  if (whole) return cut(); h.n = n; const e = h.outline(edge), c = h.c, out = new Path2D(); out.rect(-9999, -9999, 29999, 29999); h.path(e, 0, 0, out);
  c.save(); c.clip(out, 'evenodd'); const L = cut(); if (!h.mono) for (const p of L) h.on(p, () => h.shadow(e, { lift })); c.restore();
}

// for 50 px: three fingers instead of four, thicker ones, and thicker limbs
const thick = (list, few) => (few ? (list.length > 3 ? [list[0], list[1].map((v, i) => (v + (list[2][i] || 0)) / 2), list[3]] : list).map(([a, l, w, t, b]) => [a, l * 1.06, w * 1.5, t * 1.42, b || 0]) : list), stout = (w, few) => (few ? w.map(v => v * 1.22) : w);
// a drawing of the approved family that only rests: it keeps its own seed. It listens to h.shut and h.gaze
const resting = id => (h, o) => { const H = h.at(0, 0, 1, 0, { seed: root.KIT.THINGS[id].seed }); H.shut = h.shut; H.gaze = h.gaze; root.FAMILY[id](H, {}); };
// the lids over the open mouth of the two smallest sets. The frames of cast.js are one and the same object for all kinds, so whoever writes into them writes for everybody: these are its own
const lidded = (id, eyes) => { for (const n of ['.far', '.head']) { const T = root.KIT.THINGS[id + n], i = CAST.SETS[id][n === '.far' ? 'F' : 'H'][id + n].indexOf('open'), own = { open: 1, eyes }; T.frames[i] = own; T.coats = { ...T.coats, open: own }; } };
// where a wart on a folded thigh is when the thigh hangs: from the box of the one to the box of the other, a little closer to its middle. pairs: [sitting, hanging] [left, top, right, bottom]
const lowered = pairs => ([x, y]) => { for (const [a, b] of pairs) if (x > a[0] && x < a[2] && y > a[1] && y < a[3]) return [0, 1].map(i => { const u = ([x, y][i] - a[i]) / (a[i + 2] - a[i]) - 0.5; return b[i] + (0.5 + u * 0.72) * (b[i + 2] - b[i]); }); return null; };
// the last of a fly in the shut mouth is cut for his mouth, 107 wide. In one of 60 its wings are a moustache: so it is as much smaller as their tongue is
const smaller = (id, k) => { const T = root.KIT.THINGS[id + '.L.last'], draw = T.draw; T.draw = (h, a) => draw(h.at(0, 0, k), a); };
// a picture of its own, beside the usual ones; kept in the list of the set, so that castbake.js takes it along in the size of that set
const beside = (id, set, name, frames, f, o = {}) => { CAST.SETS[id][set][name] = Object.keys(frames); root.KIT.thing(name, { seed: CAST.KINDS[id].seed, box: CAST.KINDS[id].box, frames: Object.values(frames), coats: frames, arg: { ...Object.values(frames)[0] }, ...o }, f || ((h, a) => CAST.run(id, h, a, set))); };

/* ================================================================ THE SPRING PEEPER ================================================================ */
{
const P = { S: '#c99a63', D: '#5b3b27', W: '#efdaa9', B: '#dfbf8a', T: '#d08a4e', L: '#e6c58d', J: '#ad8350' }, BAG = { S: '#c5ce9a', L: '#dde3b6', D: '#8a9661' }, BEAD = { palm: 5.6, big: 1.2 };
const HAND = [[174, 20, 5.8, 4.4, -12], [134, 23, 5.8, 4.4, -8], [94, 23, 5.8, 4.4, 0], [42, 23, 5.8, 4.4, -12]], FOOT = [[206, 18, 6, 4.4, 8], [184, 26, 6, 4.4, 4], [162, 27, 6, 4.4, 0], [138, 19, 6, 4.4, -4]];
const AT = [2, -72, 0.96, 3], UP = 8, c3 = Math.cos(AT[3] * D) * AT[2], s3 = Math.sin(AT[3] * D) * AT[2], U = ([x, y]) => [AT[0] + x * c3 - y * s3, AT[1] + x * s3 + y * c3]; // the face; how far it goes up with an open mouth; and from the face to the ground

/* ---------- the outlines that move, in units of the face ---------- */
const LINE = [[-38, -3.4], [-20, -1.6], [0, -0.8], [20, -1.8], [39.6, -4]];
const SHUT = { rim: [[-36, -3.2, 1], [-33.6, -3], [-28, -2.4], [-20, -1.6], [-10, -1.1], [0, -0.8], [10, -1.2], [20, -1.8], [29, -2.8], [35, -3.5], [37.6, -3.8, 1]], roof: [[-36, -3.2, 1], [-31, -2.7], [-18, -1.4], [0, -0.8], [19, -1.7], [32.6, -3.2], [37.6, -3.8, 1]],
  chin: [[-36, -7, 1], [-38.8, -1.6], [-34, 2.4], [-25, 5.6], [-14, 7.4], [-1, 8], [12, 7.2], [24, 5], [33, 1.8], [39.4, -2.2], [37.6, -7.4, 1]] };
const HEAVY = {
  rim: [SHUT.rim, [[-38, -6.4, 1], [-40.4, 2.4], [-40.6, 11], [-36.4, 18.4], [-25.4, 21.2], [-6, 20.5], [13.6, 20.2], [31, 20.6], [40, 13.2], [42, 2.4], [39.4, -6.8, 1]], [[-36.8, -4.2, 1], [-37.8, 0], [-35.8, 4], [-28.4, 5.8], [-16.6, 5.8], [-3, 5.3], [10.4, 5.1], [24, 5.4], [33.8, 3.8], [38.4, -0.2], [38.2, -4.6, 1]]],
  roof: [SHUT.roof, [[-38, -6.4, 1], [-33.4, -10.2], [-18, -11.4], [0, -11.9], [19, -11.6], [35, -10.7], [39.4, -6.8, 1]], [[-36.8, -4.2, 1], [-31.8, -6.4], [-17, -7.4], [0, -7.7], [18, -7.5], [33.4, -6.8], [38.2, -4.6, 1]]],
  chin: [SHUT.chin, [[-40, -14, 1], [-44.6, -3], [-45.2, 11.6], [-40, 25], [-25, 29.6], [-4, 29.8], [16, 29.2], [34.4, 26], [44.4, 14], [46.6, -3], [41.6, -14, 1]], [[-37.6, -9, 1], [-41.8, -3], [-41.6, 5.4], [-34.6, 12.8], [-20, 15.8], [-3, 16], [12, 15.4], [27.6, 13.4], [38.8, 6.8], [42.8, -2.6], [38.6, -9, 1]]] };
const FUNNEL = {
  rim: [SHUT.rim, [[-38, -6.4, 1], [-37, 2], [-31, 11.4], [-22.6, 19.8], [-13, 26], [-3, 28.4], [7.4, 27.2], [18.6, 21.6], [29.6, 12], [37.4, 2.2], [39.4, -6.8, 1]], [[-36.8, -4.2, 1], [-35.4, 0.2], [-31, 3.2], [-23, 4.8], [-13, 5.6], [-2, 5.8], [9, 5.6], [20, 4.8], [30, 3.2], [36.4, 0], [38.2, -4.6, 1]]], roof: HEAVY.roof,
  chin: [SHUT.chin, [[-40, -14, 1], [-41.8, -4], [-38.6, 9], [-29, 22.6], [-16.4, 33.4], [-3, 37.8], [10, 36.2], [23.4, 27.4], [36.6, 13.6], [43.6, -3], [41.6, -14, 1]], [[-37.6, -9, 1], [-41.2, -3], [-39, 4.8], [-31, 11.4], [-18, 14.6], [-2, 15.6], [11, 15], [24.4, 12.4], [36.6, 6.2], [42.4, -2.6], [38.6, -9, 1]]] };
// the head, from the left corner of the mouth round the cheek and over the brows to the right one. Shut its lower edge is the line of the mouth, open it is the upper lip
const HEAD = [[-34.4, -2.8, 1], [-36.8, 0.1], [-40.8, -1.8], [-43, -14], [-43, -28], [-37.4, -39], [-27, -41.6], [-15, -37.6], [0, -36.4], [15, -38], [28, -42.6], [38.6, -39.6], [44, -28], [43.8, -14], [42, -2.2], [38, -0.3], [35.4, -3.3, 1], [20, -1.8], [0, -0.8], [-20, -1.6]];
const LIFTED = { 1: [-39.6, -4.4], 2: [-42.4, -7], 3: [-43.6, -21], 13: [44.2, -21], 14: [43.4, -7.4], 15: [41, -4.8] };
const EYES = [[-33.6, -22, 1, 0.2], [34.6, -22.6, -1, 0.55]]; // [x, y, where the nose is, plane of the lid]

function shape(o) {
  const t = o.open, shut = t <= 0.02, cut = o.tongue === 0 ? FUNNEL : HEAVY, m = opened(cut, t), dy = -UP * t, [sl, sr] = o.sink, up = ([x, y, c]) => [x, y + dy, ...(c ? [1] : [])];
  let head = HEAD.map((p, i) => (shut ? p : [...(LIFTED[i] ? [lerp(p[0], LIFTED[i][0], t), lerp(p[1], LIFTED[i][1], t)] : up(p).slice(0, 2)), ...(p[2] ? [1] : [])]));
  if (sl || sr) head = head.map((p, i) => (i > 3 && i < 13 ? [p[0], p[1] + 5 * lerp(sl, sr, clamp((p[0] + 14) / 28)) * (Math.abs(p[0]) > 20 ? 1 : 0.4)] : p)); // the brows come down with the eyes
  const [fl, fr] = o.full, balls = []; if (fl > 0.5) balls.push([1, 3, [[-38.6, 2.4], [-46, 3.4], [-52.6, -1], [-54, -9], [-50, -17], [-44, -22.4]]]); if (fr > 0.5) balls.push([13, 3, [[45.4, -22], [52, -17.4], [56, -9.6], [54, -1.2], [47, 2.8], [39.4, 1.6]]]); // a full cheek is a ball at the corner of the mouth
  for (const [i, n, q] of balls.reverse()) head.splice(i, n, ...q);
  if (!shut) head = [...m.bar.slice(0, 1).map(p => [p[0], p[1], 1]), ...head.slice(1, -4), ...m.bar.slice(1).reverse().map((p, i) => (i ? [p[0], p[1]] : [p[0], p[1], 1]))];
  return { ...m, t, shut, dy, head, heavy: cut === HEAVY, eyes: EYES.map((e, i) => [e[0], e[1] + dy + o.sink[i] * 3, e[2], e[3]]) };
}

/* ---------- the eye: an upright oval of copper, its lid a stern brow that falls towards the nose. Half open (0.5) it is the approved one, and so it is at rest; bored it comes down a little ---------- */
const EDGE = [[-10, -5], [-4, -7.4], [3, -6.6], [11, -2]], RX = 7.8, RY = 9.8;
const edgeOf = lid => { const d = lid > 0.5 ? lerp(0, -4.4, (lid - 0.5) / 0.45) : lerp(0, 7.4, (0.5 - lid) / 0.58), k = lid > 0.5 ? lerp(1, 0.5, (lid - 0.5) / 0.45) : lerp(1, 0.4, (0.5 - lid) / 0.58); return EDGE.map(([x, y]) => [x, -5.8 + (y + 5.8) * k + d]); }; // further open and nearly shut a lid is more level than at rest
function eye(q, [x, y, n, v], lid, look, o) {
  const few = o.far, w = few ? 1.5 : 1, m = p => p.map(([a, b]) => [a * n, b]);
  if (lid < -1.5) { q.piece(ell(x, y, 9.4, 7.6, 12 * n, 12), P.S, { v, lift: 1, edge: 0.5, tk: 0.2 }); for (const [p, a, col] of [[[[-9.6, -2.4], [-3, -0.6], [4, 2], [10.4, 5]], 2.9], [[[-8, -6.6], [-1, -5], [6, -2]], 1.4, P.D], [[[-6, 3.4], [0, 5.4], [5, 7.4]], 1.3, P.D]]) q.slit(m(p).map(z => [x + z[0], y + z[1]]), a * w, col ? { col } : {}); return null; }
  if (lid < -0.5) { x += 2.6 * n; y += n < 0 ? 0.6 : 0; v = n < 0 ? 0.5 : v; q.piece(ell(x, y, 9.4, 7.6, 12 * n, 12), P.S, { v, lift: 1, edge: 0.5, tk: 0.2 }); q.slit([[x - 9.4, y + 1 + n * 1.2], [x - 3, y + 5], [x + 4, y + 5], [x + 9.6, y + 1 - n * 1.2]], 2.3 * w); return null; } // shut: a cushion, and a line that hangs
  const k = few ? 1.28 : 1, e = q.at(x, y, k), wide = lid > 0.8, E = edgeOf(lid), line = m(E).sort((a, b) => a[0] - b[0]);
  e.piece(ell(0, 0, RX, RY, 0, 16), '#c98a4a', { v: 0.1, lift: 0.9, edge: 0.4, cut: 0, tk: 0.1 }); e.flat(ell(0.5 * n, 0.3, 6.5, 8.7, 0, 16), '#8f4c26', { cut: 0, tk: 0 });
  if (o.pupil) { const f = wide ? CAST.FEAR : 1, py = clamp(look[1] < 0 ? look[1] * 2.6 : look[1] * 2.4, -2.6, 2.4), low = lid < 0.34 ? (0.34 - lid) * 7 : 0; e.flat(ell(0.6 + look[0] * 2, 0.2 + py + low, 4.6 * f, 6.2 * f, 0, 14), C.black, black); }
  if (!few) e.slit(m([[4.4, -5.8], [6.4, 0], [4.6, 5.4]]), 1.5, { col: '#f3cd8b', v: 0.3 });
  if (wide) { e.piece(m([[-9.8, -6.6], [-8, -12.6], [0, -14.6], [7, -12.2], [10.6, -6], [6.4, -9.4], [-1, -10.8]]), P.S, { v, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit(m([[-10, -6.4], [-5, -10], [3, -10.4], [10.6, -5.8]]), 1.7 * w); }
  else { const top = [[-7.4, -10.6], [0, -12.4], [7, -9.4]], [a, b, c, d] = E; e.piece(m([[a[0] + 0.4, a[1] - 0.4], ...top, [d[0] - 0.6, d[1] - 0.8], [6, (c[1] + d[1]) / 2 - 0.6], [-1, (b[1] + c[1]) / 2 + 0]]), P.S, { v, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit(m(E), 2 * w); }
  // what one sees of the ball under its lid, for the pupil that the game moves
  const under = curve(wide ? line.map(p => [p[0], p[1] - 9]) : line, false, 0.5), at = X => { let i = 1; while (i < under.length - 1 && under[i][0] < X) i++; return under[i][1]; }, hole = ell(0, 0, RX * 0.97, RY * 0.97, 0, 40).map(([a, b]) => [a, Math.max(b, Math.min(RY * 0.9, at(a) + 0.4))]);
  return hole.map(([a, b]) => U([x + a * k, y + b * k]));
}

/* ---------- the parts ---------- */
const foot = (h, x, y, side, v, few) => put(h, sheet(arm([[x - side * 26, y], [x, y]], [11, 9]), fingers(x + side * 2, y, thick(side < 0 ? FOOT : turned(FOOT), few), 'bead', { palm: 5.4, big: 1.2, web: 0.42 })), P.T, v, 1);
const toeL = (h, few) => foot(h, -72, -4, -1, -0.2, few), toeR = (h, few) => put(h, sheet(arm([[46, -6], [72, -7]], [11, 9]), fingers(74, -7, thick([[-30, 17, 6, 4.4, -6], [-6, 25, 6, 4.4, 4], [17, 27, 6, 4.4, 4], [42, 21, 6, 4.4, 4]], few), 'bead', { palm: 5.4, big: 1.2, web: 0.42 })), P.T, 0.2, 1);
function back(h) {
  { const t = put(h, [[-44, -4], [-66, -1], [-82, -10], [-82, -28], [-70, -46], [-54, -46], [-43, -26]], P.S, -0.42, 1.8); h.on(t, () => { h.flat([[-90, -34], [-74, -42], [-64, -38], [-70, -28], [-90, -22]], P.D, { v: -0.1 }); h.flat([[-90, -14], [-70, -23], [-60, -17], [-68, -8], [-90, -2]], P.D, { v: -0.1 }); }); }
  { const t = put(h, [[44, -3], [68, 0], [85, -11], [85, -31], [72, -49], [55, -48], [43, -27]], P.S, 0.12, 1.8); h.on(t, () => { h.flat([[94, -40], [77, -47], [64, -44], [67, -35], [79, -31], [94, -29]], P.D, { v: 0.1 }); h.flat([[94, -20], [76, -23], [61, -20], [66, -11], [80, -8], [94, -8]], P.D, { v: 0.1 }); }); }
  put(h, [[-40, -4], [-54, -24], [-56, -52], [-46, -76], [-26, -88], [4, -91], [30, -86], [48, -72], [57, -50], [54, -22], [40, -4]], P.S, -0.4, 2);
}
/* in the air: a pear that hangs by its shoulders. The thighs are let down with their bands, the body runs out into a tail between them */
function hung(h) {
  { const t = put(h, [[-40, -16], [-52, -30], [-66, -30], [-76, -12], [-80, 10], [-76, 25], [-65, 29], [-55, 18], [-45, 4]], P.S, -0.42, 1.8); h.on(t, () => { h.flat([[-92, -8], [-74, -14], [-60, -9], [-62, 1], [-74, 0], [-92, 6]], P.D, { v: -0.1 }); h.flat([[-92, 14], [-74, 9], [-58, 13], [-60, 22], [-76, 20], [-92, 25]], P.D, { v: -0.1 }); }); }
  { const t = put(h, [[41, -17], [54, -33], [68, -32], [79, -14], [82, 7], [78, 23], [67, 27], [57, 17], [46, 3]], P.S, 0.12, 1.8); h.on(t, () => { h.flat([[94, -10], [77, -17], [62, -13], [64, -3], [77, -2], [94, 3]], P.D, { v: 0.1 }); h.flat([[94, 11], [78, 6], [61, 9], [62, 18], [78, 17], [94, 22]], P.D, { v: 0.1 }); }); }
  put(h, [[-24, 24], [-42, 10], [-53, -12], [-56, -46], [-46, -76], [-26, -88], [4, -91], [30, -86], [48, -72], [57, -46], [54, -12], [43, 10], [26, 23], [0, 29]], P.S, -0.4, 2);
}
/* the pale front, one piece from under his chin down to the ground. It goes out a little when he breathes. (With a throat fold on it he had a second mouth there, and it smiled.) His arms come out from under it, as
   from a waistcoat; so when they are a part of their own, and lie over it, they stop at its edge and bring its shadow with them */
const FRONT = [[-27, -72], [-36.6, -58], [-42, -40], [-40.6, -22], [-30, -7], [0, -1.6], [31, -6.6], [42.6, -21], [44.4, -41], [39, -60], [29, -73], [1, -76]], HANGS = [[-27, -72], [-36.6, -58], [-42, -38], [-43.6, -14], [-38, 9], [-25, 26], [-4, 34.6], [18, 32], [36, 17], [44.6, -6], [44.8, -34], [39, -60], [29, -73], [1, -76]];
const front = o => (o.legs ? HANGS : FRONT).map(([x, y]) => [x * (1 + 0.035 * o.breath), y > -40 ? y + 1.6 * o.breath : y]);
function belly(h, o) {
  const pale = { tex: 'chalk' }, t = put(h, front(o), P.B, -0.1, 1.4, pale);
  h.on(t, () => h.flat(o.legs ? [[-60, -80], [-31, -56], [-33.6, -20], [-25, 6], [-4, 19.6], [22, 17], [52, -4], [52, 52], [-60, 52]] : [[-60, -80], [-31, -56], [-31.6, -36], [-24, -19], [-6, -10.4], [18, -9.6], [46, -17], [50, 14], [-60, 14]], P.B, { v: -0.4, ...pale }));
}
function arms(h, few) { const W = stout([14, 14, 13, 11], few);
  return [limb(h, [[-34, -58], [-54, -46], [-54, -26], [-48, -5]], W, fingers(-48, -3, thick(HAND, few), 'bead', BEAD), P.S, -0.05, { lift: 2 }), limb(h, [[36, -58], [57, -47], [57, -27], [52, -6]], W, fingers(52, -4, thick([[4, 19, 5.8, 4.4, 10], [42, 23, 5.8, 4.4, 6], [80, 22, 5.8, 4.4, 2], [128, 23, 5.8, 4.4, 10]], few), 'bead', BEAD), P.S, 0.3, { lift: 2 })];
}
function limp(h, swing, few) { const W = stout([14, 14, 12, 9.6], few); const d = swing === 1 ? -4 : 4, a = d * 0.45;
  return [limb(h, [[-34, -58], [-53, -47], [-56 + a, -24], [-55 + d, -2]], W, fingers(-55 + d, -1, thick([[126 - d, 15, 5.8, 4.4, -12], [103 - d, 24, 5.8, 4.4, -4], [80 - d, 25, 5.8, 4.4, 2], [54 - d, 17, 5.8, 4.4, 12]], few), 'bead', { palm: 5, big: 1.2 }), P.S, -0.05, { lift: 2 }),
  limb(h, [[36, -58], [56, -48], [59 + a, -25], [58 + d, -3]], W, fingers(58 + d, -2, thick([[54 - d, 15, 5.8, 4.4, 12], [79 - d, 25, 5.8, 4.4, 3], [102 - d, 23, 5.8, 4.4, -3], [128 - d, 16, 5.8, 4.4, -12]], few), 'bead', { palm: 5, big: 1.2 }), P.S, 0.3, { lift: 2 })]; }
function legs(h, swing, few) { const d = swing === 1 ? -5 : 5, leg = (x, s, v, toes) => put(h, sheet(arm([[x, 8], [x + s * 5 + d * 0.3, 26], [x + s + d * 0.72, 44], [x + s * 2 + d * 0.92, 54]], stout([17, 13, 8.6, 9], few)), fingers(x + s * 2 + d * 0.94, 55, thick(toes, few), 'bead', { palm: 5, big: 1.2, web: 0.42 })), P.T, v, 1.6);
  leg(-68, -1, -0.3, [[132 - d, 15, 6, 4.4, -6], [108 - d, 24, 6, 4.4, -3], [84 - d, 25, 6, 4.4], [60 - d, 15, 6, 4.4, 6]]); leg(71, 1, 0.12, [[118 - d, 16, 6, 4.4, -6], [94 - d, 25, 6, 4.4], [71 - d, 23, 6, 4.4, 3], [47 - d, 14, 6, 4.4, 6]]); }
/* the bubble, larger than the singer: skin, blown thin, tight as a drum. One sees his chest and arms through it. The approved one at puff 1; from there it still grows to 1.15 (when he arrives) */
function throat(h, pf) {
  const f = Math.min(pf, 1), g = Math.max(1, pf), R = [0.6, lerp(-56, -33.4, f) + (g - 1) * 26, lerp(31, 58, f) * g, lerp(17, 42.6, f) * g], bag = q => (pf === 1 ? q : q.map(([x, y]) => [R[0] + (x - 0.6) * R[2] / 58, R[1] + (y + 33.4) * R[3] / 42.6]));
  h.flat(ell(R[0] - 1.6, R[1] + 2.4, R[2], R[3], -2, 40), '#06151b', { a: 0.34, tk: 0, cut: 0 }); const b = h.flat(ell(...R, -2, 40), BAG.S, { a: 0.82, v: 0.25, tex: 'chalk', tk: 0.3, turn: 11, soft: 0.46, amp: 0.3, cut: 1 });
  h.on(b, () => { h.flat(bag([[-76, -70], [-52, -54], [-50.6, -30], [-40, -9.4], [-20, 2.4], [6, 4.6], [32, -0.4], [40, 6], [10, 20], [-40, 20], [-80, 0]]), BAG.L, { v: 0.15, a: 0.85, tex: 'chalk', tk: 0.3 });
    for (const [q, w] of [[[[-24, -72], [-30, -63], [-32.6, -54]], 1.5], [[[-12, -73], [-15.4, -62], [-16, -50]], 1.8], [[[1, -73], [1.4, -63], [0.6, -53]], 1.4], [[[14, -73], [17.6, -62], [19, -49]], 1.8], [[[26, -73], [31.4, -64], [33.6, -56]], 1.4]]) h.slit(bag(q), w, { col: BAG.D, w: t => Math.pow(1 - t, 0.6) }); });
  h.slit(ell(...R, -2, 72).slice(56, 72).concat(ell(...R, -2, 72).slice(0, 7)), 1.2, { col: BAG.L, v: 0.4, w: t => Math.pow(Math.sin(Math.PI * t), 0.5) });
}
// the lower jaw. Shut: the crescent of the approved one, and when he sings it is part of the bubble
function jaw(q, s, o) {
  if (s.shut) { const sings = o.puff > 0.5; chin(q, LINE, sings ? 3.4 : 9, sings ? BAG.S : P.J, sings ? BAG.L : P.L, { low: 0.47, lift: sings ? 0 : 1.5, flat: sings }); return; }
  const t = s.t, k = (a, b) => lerp(a, b, t), J = put(q, [...s.chin, [28, -24], [-28, -24]], P.J, 0, 1.5 + 2.4 * t, { tex: 'chalk', amp: 0.2, turn: 12, soft: 0.42 }), [l, r] = [s.chin[1], s.chin[9]];
  q.on(J, () => { q.flat([[-70, -16], [l[0] + 3, k(-4, -10)], ...s.chin.slice(2, 9).map(([x, y], i) => [x + 3.2 - i * 0.3, y - k(4.8, 3.4) + i * 0.55]), [40, 50], [-70, 50]], P.J, { v: -0.36, tex: 'chalk' }); q.flat([[r[0] + 12, -20], [r[0] - 2.4, k(-6, -12)], [r[0] - 2, 3], [r[0] - 7, k(5, 15)], [r[0] + 12, k(12, 26)]], P.J, { v: 0.3, tex: 'chalk' }); });
}
function inside(q, s) {
  q.hole(s.hole, () => {}, { col: C.throat, deep: 0, raw: 1, cut: 0 }); CAST.lip(q, s.rim, P.L, s.t, 0, s.heavy ? { max: 3 } : { max: 3.2, ends: 1.5, by: 1 });
}
function head(q, s, o) {
  const few = o.far, y = s.dy, m = p => p.map(([a, b]) => [a, b + y]), hd = put(q, s.head, P.S, 0.2, s.shut ? 2.4 : [lerp(2.4, 0.1, clamp(s.t * 3)), 0, -8, 2.4, 0, -30]);
  q.on(hd, () => { // two dark bands from the nose through the eye to the shoulder, the pale wedge between them. With an open mouth the bands and the wedge end at the lip
    q.flat(m([[-60, -34], [-36, -31], [-22, -22], [-9, -10], [-5.4, 1], [-14, -4], [-28, -7.4], [-60, -10]]), P.D, { tk: 0.4 }); q.flat(m([[60, -34], [37, -31], [22, -22], [9.4, -10], [5.6, 1], [14, -4], [28, -7.4], [60, -10]]), P.D, { v: 0.12, tk: 0.4 });
    q.flat(m([[-27, -33.6], [-13, -30.6], [0, -30], [13, -30.8], [28, -34], [18, -19], [8.6, -8.4], [5.4, 1], [-5, 1], [-8, -8.4], [-17, -19]]), P.W, { v: 0.1, tk: 0.3 }); q.flat(m([[-60, -48], [-40, -44], [-39, -30], [-43, -14], [-36, 2], [-60, 2]]), P.S, { v: -0.35 }); });
  if (!few) { q.n = 18; nose(q, [-4.6, -11 + y, 1], [5, -11.4 + y, -1], 0.86); }
  if (s.shut) mouth(q, [[-38.2, LINE[0][1] + 2], [-34.2, LINE[0][1] - 0.1], LINE[1], LINE[2], LINE[3], [35.4, LINE[4][1]], [39.4, LINE[4][1] + 2.2]], few ? 4.4 : 2.4);
}

const draw = (h, o, to) => {
  const s = shape(o), q = h.at(...AT), open = !s.shut, whole = !o.part, lids = lidsOf(h, o, s, 0.2), bare = whole && o.puff > 0.98, on = (part, n) => to(part, n) && ((q.n = n), true);
  if (o.legs && to('legs')) legs(h, o.legs, o.far); if (!o.legs) { if (to('toeL', 0)) toeL(h, o.far); if (to('toeR', 12)) toeR(h, o.far); }
  const hands = () => { if (to('arms', 38)) under(h, whole, 64, front({ ...o, breath: 0 }), 1.4, () => { h.n = 38; return o.legs ? limp(h, o.legs, o.far) : arms(h, o.far); }); };
  if (to('back', 24)) o.legs ? hung(h) : back(h); if (whole) hands(); if (!bare && to('belly', 64)) belly(h, o); if (!whole) hands(); // with the bubble full there is no front to be seen, as in the approved picture
  if (o.puff && to('throat', 64)) { throat(h, o.puff); if (!whole && o.puff > 0.5) { q.n = 0; jaw(q, s, o); } } if (on('jaw', 0)) // when he sings, his chin is part of the bubble: a bubble that is a part of its own brings it along
    jaw(q, s, o); if (open && on('inside', 40)) inside(q, s); if (open && on('shade', 50)) CAST.shade(q, s.hole, 5);
  if (on('head', 4)) head(q, s, o); const holes = on('eyes', 14) ? s.eyes.map((e, i) => (o.eye === undefined || o.eye === i ? eye(q, e, lids[i], o.look[i], o) : null)) : [];
  if (open && on('lip', 60)) CAST.lip(q, s.rim, P.L, s.t, 1, s.heavy ? { max: 3 } : { max: 3.2, ends: 1.5, by: 1 });
  return { rim: curve(s.rim, false, 2).map(U), roof: curve(s.roof, false, 2).map(U), eyes: s.eyes.map(U), holes };
};
/* his face alone, for 44 px. The crescent of his chin, so small, is a smile whatever the mouth says; so here the jaw is a plain bar, level below, and under it a roll of his pale front, that one sees both his colours */
function face(h, o) {
  const s = shape(o), q = h.at(...AT), t = s.t, d = 21 * t, tall = [[-30, -12], [-37.6, 4 + d], [-38, 18 + d], [-28, 25.6 + d], [0, 27 + d], [29, 25 + d], [39, 17 + d], [38.6, 3 + d], [31, -12]]; h.n = q.n = 64; const b = put(q, tall, P.B, -0.05, 1.4, { tex: 'chalk' }); q.on(b, () => q.flat([[-60, -10], [-31, 6 + d], [-28, 14 + d], [-4, 18.6 + d], [24, 17 + d], [60, 9 + d], [60, 60], [-60, 60]], P.B, { v: -0.4, tex: 'chalk' }));
  q.n = 0; if (s.shut) { const J = put(q, [[-36, -10, 1], [-40.4, -3], [-39.6, 5.4], [-32, 10.6], [-12, 11], [12, 10.8], [32, 9.8], [40.8, 4.6], [42, -3.6], [37.6, -10, 1]], P.J, 0, 1.5, { tex: 'chalk' }); q.on(J, () => q.flat([[-60, 5], [-30, 6.4], [30, 5.6], [60, 3], [60, 30], [-60, 30]], P.J, { v: -0.36, tex: 'chalk' })); } else { jaw(q, s, o); q.n = 40; inside(q, s); }
  q.n = 4; head(q, s, o); q.n = 14; s.eyes.forEach((e, i) => eye(q, e, o.lid[i], o.look[i], o)); if (!s.shut) CAST.lip(q, s.rim, P.L, t, 1, { max: 4 }); return { rim: curve(s.rim, false, 2).map(U), roof: curve(s.roof, false, 2).map(U) };
}
const eyes = EYES.map(e => [...U(e), RX * AT[2], RY * AT[2], AT[3]].map(v => Math.round(v * 100) / 100)), flatEll = ell(0.45 / RX, -0.35 / RY, 4.6 / RX, 6.2 / RY, 0, 24);
// 68 warts, one for every achievement, always the same place for the same one. Found by castwarts.js, seed 5
const WARTS_P = [
  [52.5, -48.8, 2.6, 15, 2], [-55.3, -43.2, 4.2, 12, 2], [53.2, -11.7, 2, 23, 2], [-50.4, -12.4, 2.8, 14, 2], [56.7, -29.9, 3.8, 19, 2], [-41.3, -74, 1.8, 10, 0], [-78.4, -14.5, 3.2, 33, 0], [80.5, -16.6, 2.9, 33, 0], [73.5, -39.7, 3.5, 31, 0], [44.8, -69.8, 1.6, 5, 0], [-72.1, -35.5, 4, 30, 0],
  [-42, -56.5, 2.6, 8, 2], [-56.7, -27.1, 2, 11, 2], [66.5, -17.3, 2.7, 32, 0], [39.2, -9.6, 2, 11, 0], [-65.8, -6.1, 1.8, 10, 0], [45.5, -22.2, 2, 11, 0], [72.8, -15.2, 1.7, 35, 0], [42.7, -57.2, 1.8, 23, 2], [67.2, -30.6, 1.9, 17, 0], [45.5, -64.9, 1.7, 10, 0], [-65.1, -43.2, 1.6, 11, 0],
  [56.7, -16.6, 1.6, 22, 2], [-39.2, -10.3, 2.5, 9, 0], [-69.3, -18.7, 2, 35, 0], [60.9, -41.1, 2, 22, 2], [-45.5, -67, 1.7, 10, 0], [79.8, -27.8, 1.7, 16, 0], [-51.8, -53, 1.9, 10, 2], [47.6, -39.7, 1.9, 11, 0], [-65.1, -25.7, 2.5, 8, 0], [-76.3, -28.5, 1.7, 35, 0], [-60.2, -8.9, 1.9, 10, 0],
  [-39.2, -69.1, 1.8, 11, 0], [-52.5, -34.8, 1.9, 16, 2], [60.2, -46.7, 2.1, 23, 2], [-51.1, -20.8, 1.8, 11, 2], [-44.1, -25, 1.5, 11, 0], [-33.6, -70.5, 1.7, 11, 0], [-44.8, -49.5, 2, 10, 2], [79.1, -35.5, 1.6, 35, 0], [65.8, -8.2, 1.3, 17, 0], [-45.5, -32.7, 1.3, 11, 0], [-75.6, -8.2, 1.5, 35, 0],
  [46.9, -34.8, 1.3, 11, 0], [34.3, -6.1, 1.3, 10, 0], [45.5, -50.2, 1.6, 11, 2], [44.1, -15.2, 2, 11, 0], [53.2, -24.3, 1.3, 16, 2], [41.3, -67, 1.3, 10, 0], [67.9, -43.2, 1.3, 35, 0], [67.9, -25, 1.3, 16, 0], [-49, -46.7, 1.3, 17, 2], [49.7, -54.4, 1.8, 22, 2], [-64.4, -15.9, 2.1, 35, 0],
  [61.6, -9.6, 1.3, 16, 0], [-42.7, -17.3, 1.3, 4, 0], [-58.8, -36.9, 1.3, 11, 2], [-38.5, -60.7, 1.3, 10, 2], [46.9, -27.1, 1.3, 10, 0], [44.1, -8.9, 1.3, 11, 0], [-51.1, -26.4, 2.1, 10, 2], [73.5, -28.5, 2, 17, 0], [55.3, -43.2, 2.1, 16, 2], [-72.1, -12.4, 1.8, 34, 0], [76.3, -11.7, 1.3, 34, 0],
  [-45.5, -40.4, 1.3, 11, 0], [-48.3, -62.8, 1.3, 10, 0]];
CAST.kind('peeper', draw, { seed: 1122, big: 1, sac: 1, chin: 'sac', sings: { eyes: 'shut' }, wide: 97, lid: 0.5, eyes, pupil: flatEll, mouth: { corners: [U([-36, -3.2]), U([37.6, -3.8])].map(p => p.map(v => Math.round(v * 10) / 10)), root: [-1, -40], wide: 54 }, last: [4.2, -71.7],
  nose: [2.6, -83, 6], belly: [1, -28, 34, 22], hat: [5, -108, 3, 0.75], pad: 92, water: -83, warts: WARTS_P, skin: P.S, ankles: [[-64, -4, 9], [66, -7, 9]], marks: [P.D], down: lowered([[[-84, -47, -54, 2], [-80, -30, -50, 26]], [[56, -50, 87, 2], [48, -33, 82, 25]], [[-48, -28, -30, 0], [-51.4, -46, -47, -12]], [[30, -28, 50, 0], [47.6, -46, 51.6, -12]]]), face, rests: { folded: resting('peeper1'), moon: (h, o) => { resting('peeper2')(h, o); if (!h.shut) return; // his lid stands out of the head, and a patch cannot take paper away: so it stays there, as a fold over the shut eye
    const e = h.at(34.6, -101.4, 1, -6, { seed: 77 }); e.piece([[-11, -3], [-8.6, -9.6], [-1, -12.6], [7, -10.8], [11.6, -5], [6, -1], [-4, -1]], P.S, { v: 0.6, lift: 0.8, edge: 0.4, tk: 0.2 }); e.piece(ell(0, 1, 9.4, 7.2, 12, 12), P.S, { v: 0.5, lift: 1, edge: 0.5, tk: 0.2 }); e.slit([[-9.4, 2.2], [-3, 5.6], [4, 5.6], [9.6, 1]], 2.3); } } });
lidded('peeper', 0.2); smaller('peeper', 0.7); beside('peeper', 'P', 'arrive.peeper', { full: { eyes: 'shut', puff: 1.15 } }); // so far it goes only once, when he arrives
}

/* ================================================================ THE DART FROG ================================================================ */
{
const P = { L: '#a3cbd6', S: '#335c89', M: '#2a4a70', T: '#4f7ba4', B: '#5a81aa', R: '#4b7599' }, BOWL = '#0f1c33', RIM = root.PAPERKIT.mix('#a3cbd6', '#4f7ba4', 0.5), PALM = { palm: 6.4 }, UP = 7;
const HAND = [[178, 18, 7, 5.6, -10], [136, 20, 7, 5.6, -6], [94, 20, 7, 5.6, 0], [40, 20, 7, 5.6, -10]], HANDR = [[4, 18, 7, 5.6, 8], [44, 20, 7, 5.6, 8], [82, 19, 7, 5.6], [128, 19, 7, 5.6, 8]], BACKFOOT = [[200, 17, 6.6, 5.2, 6], [170, 21, 6.6, 5.2], [138, 16, 6.4, 5.2]];
const leg = (h, line, w, list, col, v, o = {}) => { const [x, y] = line[line.length - 1], hand = fingers(x, y + 1, list, 'axe', PALM), p = limb(h, line, w, hand, col, v, o); tips(h, p, hand, P.T, v - 0.1); return p; };
const hind = (h, x, y, list, v, few) => { const hand = fingers(x, y, thick(list, few), 'axe', { palm: 6 }), p = put(h, sheet(arm([[x * 0.8, y - 9], [x, y]], [12, 10]), hand), P.M, v - 0.06, 1.4); tips(h, p, hand, P.T, v - 0.16); }, thigh = (h, pts, v) => { const t = put(h, pts, P.M, v, 1.8); h.on(t, () => h.flat(pts.map(([a, b]) => [a - 7, b + 6]), P.M, { v: v - 0.24 })); };

/* ---------- the outlines that move ---------- */
const LINE = [[-29.6, -69], [0, -68.4], [32, -69.8]];
const SHUT = { rim: [[-29.6, -69, 1], [-27.4, -69], [-22, -68.8], [-15, -68.6], [-7, -68.4], [1, -68.4], [9, -68.6], [17, -68.8], [25, -69.4], [30, -69.7], [32, -69.8, 1]], roof: [[-29.6, -69, 1], [-25, -68.9], [-14, -68.6], [1, -68.4], [16, -68.8], [28, -69.6], [32, -69.8, 1]],
  chin: [[-31, -76, 1], [-32, -70], [-30, -64.6], [-24, -59], [-12, -55.4], [-1, -55], [10, -55.6], [23, -58.4], [31, -64], [34, -70], [33, -76, 1]] };
const HEAVY = {
  rim: [SHUT.rim, [[-30.4, -71.4, 1], [-33, -64], [-33.2, -56.6], [-29.6, -50.4], [-20.4, -48], [-4, -48.6], [12.6, -48.9], [27, -48.5], [34.6, -54.8], [35.8, -64], [33, -72.2, 1]], [[-29.8, -69.6, 1], [-31, -66], [-29.4, -62.6], [-23, -61.2], [-13, -61.2], [-2, -61.6], [9.6, -61.8], [21, -61.5], [29.8, -62.8], [33.4, -66.6], [32.4, -70.4, 1]]],
  roof: [SHUT.roof, [[-30.4, -71.4, 1], [-26.8, -75.2], [-14, -76.4], [1, -76.8], [16.6, -76.6], [29.4, -75.8], [33, -72.2, 1]], [[-29.8, -69.6, 1], [-25.8, -71.8], [-14, -72.8], [1, -73], [16, -72.9], [28.6, -72.4], [32.4, -70.4, 1]]],
  chin: [SHUT.chin, [[-32.6, -80, 1], [-37, -68], [-37.6, -55.4], [-33, -44.6], [-20, -40.8], [-3, -40.4], [14, -41], [30, -43.8], [38.4, -54], [40, -67.4], [35, -80, 1]], [[-31.4, -77, 1], [-34.6, -69], [-34.6, -61], [-28.8, -54.2], [-16, -51.4], [-2, -51], [11, -51.6], [24.6, -53.8], [33.8, -60], [36.6, -68.4], [33.6, -77, 1]]] };
const FUNNEL = {
  rim: [SHUT.rim, [[-30.4, -71.4, 1], [-29.6, -63.6], [-24.8, -55.6], [-18, -48.6], [-10, -43.4], [-1.6, -41.2], [7.4, -42.4], [16.4, -47], [25.4, -55], [31.4, -63.6], [33, -72.2, 1]], [[-29.8, -69.6, 1], [-28.6, -65.8], [-25, -63.2], [-18.6, -61.8], [-10, -61], [-1, -60.8], [8, -61], [17, -61.8], [26, -63.6], [31.2, -66.4], [32.4, -70.4, 1]]], roof: HEAVY.roof,
  chin: [SHUT.chin, [[-32.6, -80, 1], [-34.6, -68], [-31, -56.6], [-23.4, -45.6], [-13, -36.4], [-1.6, -33], [10, -34.6], [21, -42], [32, -54], [37.4, -67.6], [35, -80, 1]], [[-31.4, -77, 1], [-34, -69], [-32.4, -61.6], [-26, -55.4], [-15, -52], [-1.4, -51], [10, -51.6], [21.6, -54], [31.6, -59.8], [36, -68.4], [33.6, -77, 1]]] };
const EYES = [[-28.6, -86.6, 5.4, 8.6, 9], [30.8, -87.4, 5.4, 8.6, -9]];

function shape(o) { const t = o.open, shut = t <= 0.02, cut = o.tongue === 0 ? FUNNEL : HEAVY, dy = -UP * t; return { ...opened(cut, t), t, shut, dy, heavy: cut === HEAVY, eyes: EYES.map((e, i) => [e[0], e[1] + dy + o.sink[i] * 3, e[2], e[3], e[4]]) }; }

/* ---------- the eye: a black ball in a black patch, a thin blue rim, and the window. o.look moves the window: at rest it is the approved one, up on the right, for the Moon stands there ---------- */
const WINDOW = { rest: [[0.02, -0.62], [0.5, -0.34], [0.62, 0.12]], left: [[-0.06, -0.66], [-0.56, -0.36], [-0.68, 0.12]], right: [[0.3, -0.6], [0.76, -0.24], [0.74, 0.34]], up: [[-0.6, -0.42], [0, -0.78], [0.6, -0.42]], down: [[-0.62, 0.36], [0, 0.74], [0.62, 0.36]] };
const window = (rx, ry, look, w) => { const [x, y] = look, n = Math.abs(x) < 0.3 && Math.abs(y) < 0.5 ? 'rest' : Math.abs(y) > Math.abs(x) ? (y < 0 ? 'up' : 'down') : x < 0 ? 'left' : 'right'; return band(WINDOW[n].map(([a, b]) => [a * rx, b * ry]), t => Math.max(0.12, w * Math.pow(Math.sin(Math.PI * clamp(t)), 0.62)), { ends: [0, 0], step: 0.5 }); };
function eye(h, [x, y, rx, ry, rot], n, lid, look, o) {
  const e = h.at(x, y, 1, rot), few = o.far, w = few ? 1.7 : 1;
  if (lid < -1.5) { e.piece(ell(0, 0, rx * 1.12, ry * 1.06, 0, 16), P.S, { v: 0.35, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit([[-rx * 1.06, -ry * 0.2 * n], [0, ry * 0.06], [rx * 1.06, ry * 0.28 * n]], 2.6 * w); e.slit([[-rx * 0.86, -ry * (0.4 + 0.14 * n)], [0, -ry * 0.36], [rx * 0.86, -ry * (0.4 - 0.14 * n)]], 1.3 * w, { col: P.M, v: -0.5 }); return null; }
  if (lid < -0.5) { e.piece(ell(0, 0, rx * 1.12, ry * 1.06, 0, 16), P.S, { v: 0.35, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit([[-rx, ry * 0.1], [0, ry * 0.42], [rx, ry * 0.06]], 2 * w); return null; }
  const wide = lid > 0.8, k = wide ? 1.1 : 1; e.flat(ell(0, 0, rx * 1.16 * k, ry * 1.12 * k, 0, 16), wide ? P.T : P.R, { cut: 0, tk: 0 }); e.flat(ell(0, 0, rx * k, ry * k, 0, 16), C.black, black);
  if (o.pupil) e.flat(window(rx * (wide ? CAST.FEAR : 1), ry * (wide ? CAST.FEAR : 1), look, (look[0] || look[1] ? 2.1 : 1.7) * w * (wide ? CAST.FEAR : 1)).map(p => [p[0], p[1] + (lid < 0.6 ? (0.6 - lid) * ry * 0.5 : 0)]), '#d9eef2', { cut: 0, tk: 0, raw: 1 });
  // a lid he has, but one sees it only when he is tired or has his mouth open. It is of the blue of his jaw
  const top = -ry * lerp(0.62, -0.12, clamp((0.6 - lid) / 0.68)), lidded = lid < 0.6; if (lidded) { e.piece([[-rx * 1.22, top - 0.6], [-rx * 1.08, -ry * 0.72], [-rx * 0.4, -ry * 1.16], [rx * 0.4, -ry * 1.16], [rx * 1.08, -ry * 0.72], [rx * 1.22, top - 0.6], [0, top + 0.5]], P.S, { v: 0.45, lift: 0.8, edge: 0.4, tk: 0.2 }); e.slit([[-rx * 1.26, top - 0.5], [0, top + 0.6], [rx * 1.26, top - 0.5]], 1.9 * w); }
  const a = rot * D, c = Math.cos(a), s = Math.sin(a); return ell(0, 0, rx * k, ry * k, 0, 32).map(([u, v]) => [u, lidded ? Math.max(v, Math.min(ry * 0.9, top + 0.6)) : v]).map(p => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]);
}

/* ---------- the parts ---------- */
const toeL = (h, few) => hind(h, -70, -7, BACKFOOT, -0.22, few), toeR = (h, few) => hind(h, 74, -8, turned(BACKFOOT), 0.22, few);
const BODY = [[-15, -23], [-27, -34], [-32, -56], [-31, -80], [0, -84], [33, -80], [34, -57], [29, -34], [16, -22], [0, -20]], LONG = [[-15, 27], [-27, 17], [-33, -2], [-34, -28], [-33, -56], [-31, -80], [0, -84], [33, -80], [35, -56], [36, -28], [34, -3], [28, 16], [16, 27], [0, 31]];
const body = (h, o) => put(h, o.legs ? LONG : BODY, P.S, -0.05, 2.4);
function back(h) { thigh(h, [[-18, -24], [-26, -44], [-44, -58], [-64, -58], [-77, -46], [-77, -31], [-66, -19], [-46, -13], [-28, -14]], -0.22); h.n = 34; thigh(h, [[20, -24], [29, -46], [48, -61], [68, -60], [80, -47], [79, -31], [68, -19], [48, -12], [30, -13]], 0.22); }
function hung(h) { thigh(h, [[-20, -18], [-32, -32], [-49, -34], [-61, -21], [-65, -2], [-62, 13], [-52, 19], [-41, 12], [-28, -2]], -0.22); h.n = 34; thigh(h, [[22, -19], [35, -35], [51, -36], [64, -22], [68, -4], [64, 11], [54, 17], [43, 10], [30, -4]], 0.22); }
function belly(h, o) { const b = body(h, o), s = 1 + 0.06 * o.breath, y0 = o.legs ? 26 : 0, by = q => q.map(([x, y]) => [4 + (x - 4) * s, -37 + y0 + (y + 37) * s * (o.legs ? 1.35 : 1)]);
  h.on(b, () => { h.flat(o.legs ? [[-60, 50], [-60, -110], [-21, -80], [-22, -30], [-18, 4], [-4, 18], [20, 21], [50, 12], [50, 50]] : [[-50, -10], [-50, -110], [-21, -80], [-19, -50], [-9, -30], [10, -10]], P.S, { v: -0.45 }); h.flat(by([[-15, -47], [4, -51], [23, -46], [23, -33], [8, -25], [-9, -28]]), P.B, { v: 0.05 }); }); }
// the arms begin under his chest (see under)
// toe: by so many degrees the outer toe of his right hand is up (he taps with it when he arrives)
const arms = (h, few, toe = 0) => [leg(h, [[-20, -60], [-41, -63], [-52, -51], [-49, -29], [-47, -6]], [17, 19, 18, 16, 13], thick(HAND, few), P.S, -0.08), leg(h, [[22, -60], [44, -65], [56, -53], [52, -29], [51, -5]], [17, 19, 18, 16, 13], thick(toe ? [[HANDR[0][0] - toe, 19.6, 7, 5.6, -8], ...HANDR.slice(1)] : HANDR, few), P.S, 0.28)];
function limp(h, swing, few) { const d = swing === 1 ? -4 : 4, a = d * 0.45;
  return [leg(h, [[-20, -60], [-40, -61], [-49 + a * 0.3, -46], [-49 + a, -22], [-48 + d, -4]], [17, 18, 16, 13, 10.6], thick([[128 - d, 13, 7, 5.4, -8], [103 - d, 21, 7, 5.4, -3], [79 - d, 22, 7, 5.4, 2], [54 - d, 14, 7, 5.4, 8]], few), P.S, -0.08),
  leg(h, [[22, -60], [43, -63], [52 + a * 0.3, -48], [52 + a, -23], [51 + d, -5]], [17, 18, 16, 13, 10.6], thick([[52 - d, 13, 7, 5.4, 8], [78 - d, 22, 7, 5.4, 3], [101 - d, 20, 7, 5.4, -2], [127 - d, 14, 7, 5.4, -8]], few), P.S, 0.28)]; }
function legs(h, swing, few) { const d = swing === 1 ? -5 : 5, one = (x, s, v, toes) => { const X = x + s * 2 + d * 0.92, hand = fingers(X, 52, thick(toes, few), 'axe', { palm: 5.6 }), p = put(h, sheet(arm([[x, 6], [x + s * 5 + d * 0.3, 24], [x + s + d * 0.72, 42], [X, 51]], [17, 14, 10, 10]), hand), P.M, v, 1.6); tips(h, p, hand, P.T, v - 0.1); };
  one(-54, -1, -0.28, [[122 - d, 15, 6.6, 5.2, -6], [96 - d, 22, 6.6, 5.2], [70 - d, 16, 6.6, 5.2, 6]]); one(57, 1, 0.16, [[110 - d, 16, 6.6, 5.2, -6], [84 - d, 22, 6.6, 5.2], [58 - d, 15, 6.6, 5.2, 6]]); }
// his sac is small: a round bib of paler blue under the chin, no more
function throat(h, pf) { const R = [1.4, lerp(-55, -45, pf), lerp(15, 27, pf), lerp(6, 17, pf)], b = h.piece(ell(...R, -2, 22), P.B, { v: 0.2, lift: 2.4, edge: 0.6 }); h.on(b, () => h.flat(ell(R[0] - R[2] * 0.3, R[1] + R[3] * 0.42, R[2] * 0.95, R[3] * 0.8, 0, 14), P.B, { v: -0.2 })); }

// shut: the dark block of the approved one, whose chin is a fold of its own
const blockOf = ([l, r]) => [[-30.6, -90], ...(l > 0.5 ? [[-32.4, -82], [-41, -80], [-46.6, -72.4], [-44, -63.4], [-35, -59]] : [[-32, -72]]), [-27, -60], [-12, -55], [6, -55], [24, -58], ...(r > 0.5 ? [[36, -58.6], [46, -63], [49.4, -72.6], [44, -81], [35, -83]] : [[34, -70]]), [33, -90], [0, -96]]; // a full cheek is a ball at the end of the line
function jaw(h, s, o) {
  if (s.shut) { const g = put(h, blockOf(o.full), P.S, 0.14, 1.8); h.on(g, () => { h.flat([[-50, -96], [-26, -92], [-25, -72], [-12, -62], [10, -61], [50, -68], [50, -46], [-50, -46]], P.S, { v: -0.22 }); }); return; }
  const t = s.t, k = (a, b) => lerp(a, b, t), J = put(h, [...s.chin, [26, -92], [-24, -92]], P.S, 0.1, 1.8 + 2 * t), r = s.chin[9];
  h.on(J, () => { h.flat([[-60, -90], [s.chin[1][0] + 4, k(-78, -76)], ...s.chin.slice(2, 9).map(([x, y], i) => [x + 3.4 - i * 0.3, y - k(5, 3) + i * 0.5]), [50, -20], [-60, -20]], P.S, { v: -0.24 }); h.flat([[r[0] + 12, -84], [r[0] - 2.4, -78], [r[0] - 2.4, k(-68, -62)], [r[0] - 7, k(-62, -52)], [r[0] + 12, k(-58, -42)]], P.S, { v: 0.4 }); });
}
const LIP = { min: 1.6, max: 2.7 }, LIPS = { min: 1.6, max: 2.8, ends: 1.5, by: 1 };
function inside(h, s) { h.hole(s.hole, () => {}, { col: BOWL, deep: 0, raw: 1, cut: 0 }); CAST.lip(h, s.rim, RIM, s.t, 0, s.heavy ? LIP : LIPS); }
const net = (h, list, y) => { for (const [a, b, rx, ry, rot] of list) h.dab(a, b + y, rx, ry, rot, C.black, { flat: 1, tk: 0, n: 8 }); };
/* the net on his cap: six large spots and five small ones at its edge. No two frogs have the same, and there are four on the far bank: 0 is the approved one, 1 to 3 have six others. The small ones stay, for they are cut by the
   edge of the cap; so the other three are one small picture that is laid inside it (dart.P.spots), on whatever he does just then */
const EDGESPOTS = [[-24, -97, 2, 1.6], [26, -98.4, 2, 1.7], [-4, -101.4, 2.4, 1.2], [9, -101.8, 1.9, 1.1], [18, -87, 1.5, 1.7]], INNER = [[-21.4, -101.4], [-14, -101.4], [-8, -99.8], [2, -98.9], [11.6, -100.2], [16, -101.8], [23, -103], [23.4, -96], [19, -90.2], [13.4, -80.6], [11, -77.8], [-9.6, -77.8], [-14, -81.6], [-20.6, -91], [-22, -95]];
const SPOTS = [[[-15, -96.6, 5.2, 3, 16], [1, -94.4, 4.6, 3.6, 0], [17, -97.6, 5, 2.9, -20], [-7, -87, 4.4, 2.8, 14], [9.6, -87, 4.6, 2.7, -16], [1.4, -80.2, 3.2, 2, 0]], [[-10.6, -94.4, 6.6, 3.4, -14], [6, -95.6, 3, 2.4, 10], [15.6, -94.2, 4.2, 3.1, 34], [-1.6, -86.4, 4, 3.1, 0], [9.4, -83.4, 3.3, 2.3, -20], [-7.4, -80.6, 2.3, 1.7, 10]],
  [[-16.6, -96, 3.5, 2.5, 24], [-6.4, -91.6, 4.4, 3.3, -22], [6.6, -93.8, 5.4, 3.2, 14], [18.6, -96.6, 3, 2.5, -10], [-0.6, -83.4, 3.3, 3.3, 0], [11, -85, 3.2, 2.3, 34]], [[-13.6, -92.4, 4.4, 3.9, 30], [1.4, -95.8, 6.6, 2.4, -2], [16.6, -93.6, 5.2, 2.9, -32], [4.6, -87, 3.2, 2.5, 0], [-4.6, -82.4, 4.3, 2.4, 22], [6.4, -80, 2.3, 1.6, -10]]];
const larger = (list, few) => (few ? list.map(([x, y, a, b, r]) => [x * 1.04, y, a * 1.2, b * 1.24, r]) : list);
function head(h, s, o) {
  const y = s.dy, m = q => q.map(([a, b, c]) => [a, b + y, ...(c ? [1] : [])]), t = s.t;
  if (o.cap) { /* only the cap is wanted, for the spots of the others */ } else if (!s.shut) { // the upper half of the block, which goes up with him: a strip of lip under the cap, and the cheeks down to the corners
    const [l, r] = [s.bar[0], s.bar[s.bar.length - 1]]; h.n = 86; const g = put(h, [[l[0], l[1], 1], [l[0] - 2.4 * t - 0.6, l[1] - 2.6], [-32.6, -82 + y], [-31, -94 + y], [0, -98 + y], [33.4, -94 + y], [35, -82 + y], [r[0] + 2.4 * t + 0.6, r[1] - 2.4], [r[0], r[1], 1], ...flat2(s.bar.slice(1, -1)).reverse()], P.S, 0.14, 0.4);
    h.on(g, () => h.flat([[-50, -110], [-26, -99], [-25, -79 + y * 0.5], [-14, -70 + y * 0.5], [-50, -50]], P.S, { v: -0.22 })); }
  else if (o.part && !h.mono) { h.n = 86; const all = h.path(h.outline(blockOf(o.full))); h.on(all, () => h.on(h.path([[-60, -120], [-60, -69.2], ...LINE, [60, -70.4], [60, -120]].map(p => h.T(p))), () => { h.n = 86; jaw(h, s, o); })); } // the lip above the line once more, for what still looks out of his mouth lies between jaw and head
  h.n = 90; if (!o.cap) { h.flat(m([[-31, -92], [-20, -88], [-12, -78], [-13, -74.6], [-22, -75], [-31, -80]]), C.black, black); h.flat(m([[33, -93], [22, -88], [14.6, -78], [15.6, -74.6], [24, -75], [33, -80.6]]), C.black, black); } h.n = 92;
  // the cap: a half-moon that narrows from the brows to a blunt nose. When the eyes go in it comes down with them
  const [sl, sr] = o.sink, cap = [[-32, -96], [-26, -104], [-14, -103], [0, -101], [14, -103.6], [26, -105.6], [34, -97.6], [27, -90.6], [20, -81.4], [14, -74, 1], [-11, -74, 1], [-17.6, -81.4], [-25, -90]].map((p, i) => [p[0], p[1] + (i < 7 && Math.abs(p[0]) > 20 ? 3 * (p[0] < 0 ? sl : sr) : 0), ...(p[2] ? [1] : [])]);
  const c = put(h, m(cap), P.L, 0.1, 2);
  h.on(c, () => { h.flat(m([[-50, -70], [-50, -110], [-25, -110], [-24, -94], [-14, -82], [-9, -70]]), P.L, { v: -0.25 }); net(h, [...larger(SPOTS[o.spots || 0], o.far), ...(o.far ? [] : EDGESPOTS)], y); });
  if (!o.far) { h.n = 107; nose(h, [-9, -76.4 + y, 1], [12, -76.4 + y, -1], 0.8); }
  if (s.shut) h.slit(LINE, o.far ? 4 : 2.1, { w: u => Math.pow(Math.sin(Math.PI * u), 0.35) }); // one dead straight line
}

const draw = (h, o, to) => {
  const s = shape(o), open = !s.shut, whole = !o.part, lids = lidsOf(h, o, s, 0.3);
  const hands = () => { if (to('arms', 38)) under(h, whole, 80, o.legs ? LONG : BODY, 2.4, () => { h.n = 38; return o.legs ? limp(h, o.legs, o.far) : arms(h, o.far, o.toe); }); };
  if (o.legs && to('legs')) legs(h, o.legs, o.far); if (!o.legs) { if (to('toeL', 0)) toeL(h, o.far); if (to('toeR', 19)) toeR(h, o.far); }
  if (to('back', 15)) o.legs ? hung(h) : back(h); if (whole) hands(); if (to('belly', 80)) belly(h, o); if (!whole) hands();
  if (o.puff && to('throat')) throat(h, o.puff); if (to('jaw', 86)) jaw(h, s, o); if (open && to('inside')) inside(h, s); if (open && to('shade')) { if (s.heavy) h.on(h.path(s.hole.map(p => h.T(p))), () => h.flat([[-60, -100, 1], [60, -100, 1], [60, 0, 1], [-60, 0, 1]], BOWL, { a: 0.5, cut: 0, tk: 0, flat: 1 })); CAST.shade(h, s.hole, 4.4); } // his tongue lies in the blue dark, not in the brown one
  if (to('head', 90)) head(h, s, o); const holes = to('eyes') ? s.eyes.map((e, i) => (o.eye === undefined || o.eye === i ? eye(h, e, i ? -1 : 1, lids[i], o.look[i], o) : null)) : [];
  if (open && to('lip')) CAST.lip(h, s.rim, RIM, s.t, 1, s.heavy ? LIP : LIPS);
  return { rim: flat2(curve(s.rim, false, 2)), roof: flat2(curve(s.roof, false, 2)), eyes: s.eyes.map(e => [e[0], e[1]]), holes };
};
// the two who only rest: where they look is told by the window too, and in the approved ones it knows only left and right. So for all four it is painted here, over theirs
const glance = (id, list) => (h, o) => { const look = o.look[0], H = h.at(0, 0, 1, 0, {}); H.shut = h.shut; H.gaze = null; resting(id)(H, o); if (h.shut || !(look[0] || look[1])) return; for (const [x, y, rx, ry, rot] of list) { const e = h.at(x, y, 1, rot); e.flat(ell(0, 0, rx * 0.98, ry * 0.98, 0, 16), C.black, black); e.flat(window(rx, ry, look, 2.1 * Math.min(1, rx / 5)), '#d9eef2', { cut: 0, tk: 0, raw: 1 }); } };
const radii = p => p.map(([a, b]) => [a / 5.4 - 0.02, b / 8.6 - 0.04]); // the game moves it, so it is given in radii, round the place where castpose.js puts a pupil that looks nowhere
// 68 warts, one for every achievement, always the same place for the same one. Found by castwarts.js, seed 3
const WARTS_D = [
  [53.2, -32, 3.2, 20, 2], [-49, -15.9, 4.3, 13, 2], [-37.8, -67.7, 2, 10, 2], [39.9, -69.8, 2.6, 20, 2], [-51.8, -43.2, 3.6, 6, 2], [76.3, -45.3, 1.8, 10, 0], [28.7, -20.8, 2.7, 2, 0], [-30.8, -29.2, 2.8, 2, 0], [56, -54.4, 3.7, 19, 2], [-73.5, -34.8, 1.8, 4, 0], [37.8, -46, 3.7, 0, 0],
  [51.1, -13.1, 2.8, 20, 2], [72.8, -29.2, 2, 4, 0], [-35, -43.9, 3.2, 3, 0], [33.6, -25, 1.7, 5, 0], [-67.2, -50.9, 1.7, 5, 0], [-52.5, -59.3, 1.8, 5, 2], [-62.3, -24.3, 2, 5, 0], [-49, -29.2, 1.7, 16, 2], [49, -67.7, 1.6, 23, 2], [-38.5, -49.5, 1.7, 4, 0], [44.8, -64.9, 1.9, 23, 2],
  [68.6, -55.1, 1.9, 10, 0], [-47.6, -36.9, 1.7, 16, 2], [-35.7, -22.9, 2.7, 3, 0], [58.8, -42.5, 2.1, 23, 2], [-37.8, -17.3, 1.7, 5, 0], [41.3, -34.8, 1.8, 5, 0], [-51.8, -50.2, 1.7, 11, 2], [-25.9, -21.5, 1.9, 5, 0], [53.9, -46, 2.1, 22, 2], [-34.3, -37.6, 1.6, 5, 0], [63, -21.5, 1.6, 5, 0],
  [37.8, -18, 2, 5, 0], [28.7, -27.1, 2, 4, 0], [-66.5, -32.7, 2, 5, 0], [49, -22.9, 3, 8, 2], [67.2, -32, 1.6, 4, 0], [-72.8, -43.2, 2.5, 3, 0], [42.7, -40.4, 1.6, 4, 0], [-40.6, -61.4, 2.7, 3, 2], [-48.3, -23.6, 1.8, 16, 2], [42, -51.6, 1.8, 4, 0], [70, -48.8, 1.9, 11, 0],
  [-64.4, -44.6, 1.7, 5, 0], [72.1, -43.2, 1.3, 5, 0], [-61.6, -29.9, 1.6, 4, 0], [-63.7, -54.4, 1.7, 4, 0], [52.5, -61.4, 2, 23, 2], [37.8, -63.5, 1.9, 10, 2], [-36.4, -31.3, 1.5, 4, 0], [33.6, -38.3, 1.7, 5, 0], [-45.5, -66.3, 2.1, 11, 2], [67.2, -26.4, 2, 5, 0], [77, -39, 1.3, 4, 0],
  [-34.3, -57.2, 1.3, 10, 2], [23.8, -23.6, 1.3, 4, 0], [-53.9, -34.8, 1.8, 10, 2], [56, -25, 1.8, 22, 2], [40.6, -25, 1.7, 5, 0], [53.2, -39, 1.8, 22, 2], [-56.7, -54.4, 2, 4, 2], [-68.6, -27.1, 1.5, 4, 0], [-31.5, -18, 1.9, 5, 0], [49, -53.7, 1.6, 11, 2], [-46.2, -50.2, 1.6, 10, 2],
  [-39.2, -36.2, 1.9, 4, 0], [55.3, -18, 1.9, 23, 2]];
CAST.kind('dart', draw, { seed: 651, big: 1, sac: 1, wide: 89, lid: 0.72, eyes: EYES, pupil: radii(window(5.4, 8.6, [0, 0], 1.7)), ink: '#d9eef2', windows: Object.fromEntries(Object.keys(WINDOW).map(n => [n, radii(window(5.4, 8.6, { rest: [0, 0], left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[n], n === 'rest' ? 1.7 : 2.1)).map(p => p.map(v => Math.round(v * 100) / 100))])),
  mouth: { corners: [[-29.6, -69], [32, -69.8]], root: [-0.6, -35], wide: 44 }, last: [2.6, -65.9], nose: [1.5, -78, 6], belly: [3, -37, 20, 13], hat: [-3, -102, 0, 0.62], pad: 88, water: -80, warts: WARTS_D, skin: P.S, ankles: [[-62, -11, 8], [65, -12, 8]], extra: [{ id: 'arrive.dart.tap', px: 38 }], down: lowered([[[-78, -59, -18, -11], [-66, -34, -36, 16]], [[20, -62, 81, -10], [37, -36, 69, 14]]]),
  rests: { side: glance('dart1', [[39.4, -90, 7.8, 7.4, 8]]), waves: glance('dart2', [[-17.4, -85, 7.4, 9, 6], [41.6, -92, 3, 7, -12]]) } });
lidded('dart', 0.3); smaller('dart', 0.6);
// he looks to four sides, not to three: the window says it, and down is one of them
for (const n of ['dart.P.rest', 'dart.P.side', 'dart.P.waves']) { const T = root.KIT.THINGS[n], down = { gaze: [0, 1] }; T.frames.push(down); T.coats = { ...T.coats, down }; CAST.SETS.dart.P[n].push('down'); }
beside('dart', 'P', 'dart.P.spots', { s1: { spots: 1 }, s2: { spots: 2 }, s3: { spots: 3 } }, (h, a) => h.on(h.path(INNER.map(p => h.T(p))), () => CAST.run('dart', h, { ...a, cap: 1, part: ['head'] }, 'P'))); // laid over his forehead, 7 units higher with his mouth wide open, 3.5 half
beside('dart', 'P', 'arrive.dart', { up: { toe: 40 }, down: { toe: 0 } }, null, { points: { tip: [72, -3] } }); // one toe, three times: up, down, up, down
// they stand above the toe, for there is his dark thigh behind them; to the right of it lie the toes of his foot, as pale as they are
root.KIT.thing('arrive.dart.tap', { seed: 651, box: [-20, -34, 28, 4] }, h => { for (const [a, r, l] of [[-122, 11, 12], [-86, 12, 15], [-50, 11, 12.6]]) { const c = Math.cos(a * D), s = Math.sin(a * D); h.piece(band([[c * r, s * r], [c * (r + l), s * (r + l)]], t => 0.8 + 3.2 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)), { ends: [0, 0] }), '#efe6c8', { flat: 1, lift: 0.6, edge: 0, tk: 0.2, cut: 0.2 }); } });
}

/* The game paints a black pupil. The dart frog has none: what moves in his eye is a pale window. castpose.js already asks for the colour (about.ink), but cast.js does not write it down; so it is added here, for this kind only */
if (!CAST.about.inks) { const about = CAST.about; CAST.about = id => { const a = about(id), t = CAST.KINDS[id]; if (t.ink) { a.ink = t.ink; a.windows = t.windows; } if (t.chin) a.chin = t.chin; return a; }; CAST.about.inks = 1; }
})(typeof self !== 'undefined' ? self : globalThis);
