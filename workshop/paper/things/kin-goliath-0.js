/* WHAT FIVE OF THEM SHARE: goliath (kin-goliath.js), spadefoot and purple (kin-spadefoot-purple.js), wood and cane (kin-wood-cane.js). It paints nobody. It is loaded before them, for files come by the alphabet.
   The contract is cast.js, and its chapter 2 (the open mouth) is what stands here as numbers: the outlines of the common toad's two mouths (kin-common-bullfrog.js), measured in half widths of the mouth. Every kind stretches,
   deepens and skews them its own way and then says where it wants them different.
     FIVE.mouth(q)          the outlines that move, each [shut, wide open, a crack open]. line: the shut mouth, corner to corner; deep, spout: how far the heavy mouth and the funnel fall; chin, thick: the jaw below the lip, shut and
                            open; drop: how much higher the corners stand when it is open; wide: how much wider; seed: which cut. spit: how pointed the funnel is (1 as his)
     FIVE.shape(o, M)       everything that depends on how it is, once for all parts. M: { up, eyes, mouth, head: { left, top, right }, dome: [radius, depth], ball }
     FIVE.only .lowered .smaller      resting drawings; warts that hang; the last of a fly
     FIVE.jaw .inside .corners .stripe .face .eyes .tongue     the paper that goes with it                                                                                                                              */
(function (root) {
'use strict';
const KIT = root.KIT, K = root.PAPERKIT, { ell, curve, lerp, clamp, band, hash } = K, { put, chin, mouth } = root.KIN, C = root.COLOURS, CAST = root.CAST, between = CAST.between, F = root.FIVE = {};
const BOWL = '#5b2230', FLOOR = '#9a3148';
const round = p => p.map(q => [q[0], q[1]]), flip = p => p.slice().reverse();

/* [across, in half widths of the mouth; down, in depths of it]. 1: a corner of the scissors */
const HEAVY = [[-1, 0], [-1.07, 0.29], [-1.08, 0.61], [-0.97, 0.88], [-0.68, 1], [-0.17, 0.975], [0.33, 0.957], [0.77, 0.97], [1.02, 0.72], [1.08, 0.32], [1, 0]];
const SLOT = [[-1, 0], [-1.02, 0.42], [-0.97, 0.81], [-0.78, 1], [-0.46, 0.98], [-0.1, 0.92], [0.25, 0.89], [0.64, 0.93], [0.9, 0.8], [1.02, 0.4], [1, 0]];
const FUN = [[-1, 0], [-0.96, 0.24], [-0.82, 0.505], [-0.6, 0.75], [-0.35, 0.93], [-0.09, 1], [0.16, 0.973], [0.45, 0.825], [0.73, 0.56], [0.96, 0.27], [1, 0]];
const FSLOT = [[-1, 0], [-0.96, 0.4], [-0.84, 0.72], [-0.61, 0.9], [-0.36, 0.97], [-0.07, 1], [0.22, 0.97], [0.51, 0.9], [0.77, 0.74], [0.95, 0.4], [1, 0]];
const ROOF = [[-1, 0], [-0.92, -0.55], [-0.72, -0.86], [-0.05, -1], [0.69, -0.93], [0.95, -0.66], [1, 0]];
// the outer edge of the jaw: across, and down in units of its own thickness below the lip there (the first and the last point lie under the head)
const CHIN = [[-1.01, 0, -9], [-1.15, 0.14, 0.5], [-1.19, 0.61, 0.6], [-1.04, 0.93, 0.8], [-0.62, 1, 1], [-0.12, 1, 1.03], [0.38, 1, 0.98], [0.87, 0.93, 0.8], [1.13, 0.61, 0.6], [1.19, 0.16, 0.5], [1.03, 0, -9]];
const FCHIN = [[-1.01, 0, -9], [-1.09, 0.08, 0.4], [-1.02, 0.44, 0.7], [-0.77, 0.76, 0.86], [-0.45, 0.95, 1], [-0.11, 1, 1.02], [0.23, 0.97, 1], [0.58, 0.8, 0.9], [0.92, 0.46, 0.7], [1.13, 0.1, 0.4], [1.04, 0, -9]];
const SHUT = [[-1.01, -4.2], [-1.1, -0.04], [-1.06, 0.42], [-0.82, 0.82], [-0.5, 0.98], [-0.08, 1.02], [0.3, 0.98], [0.65, 0.82], [0.95, 0.5], [1.12, 0.02], [1.05, -4.2]];

F.mouth = q => {
  const l = curve(q.line, false, 0.5), len = [0]; for (let i = 1; i < l.length; i++) len.push(len[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  const on = u => { const d = u * len[len.length - 1]; let i = 1; while (i < l.length - 1 && len[i] < d) i++; const f = clamp((d - len[i - 1]) / (len[i] - len[i - 1] || 1)); return [lerp(l[i - 1][0], l[i][0], f), lerp(l[i - 1][1], l[i][1], f)]; };
  const L = q.line[0], R = q.line[q.line.length - 1], cx = (L[0] + R[0]) / 2, hw = (R[0] - L[0]) / 2, seed = q.seed || 1, wide = q.wide || 1.085, drop = q.drop === undefined ? 4.6 : q.drop, slot = 1 + (wide - 1) * 0.45, crack = q.crack || 11.3;
  let n = 0; const off = (k, a) => (hash(seed, ++n) - 0.5) * 2 * a * k; // no two are cut alike
  const at = (x, w, up) => { const X = cx + x * hw * w, f = (x + 1) / 2; return [X, lerp(L[1], R[1], f) - up]; }, ends = P => P.map((p, i) => (i && i < P.length - 1 ? p : [p[0], p[1], 1]));
  const line = (T, w, up, deep, f = 1) => ends(T.map(([x, y], i) => { const e = i && i < T.length - 1 ? 1 : 0, p = at(x, w, up); return [p[0] + off(e, hw * 0.018), p[1] + y * deep * f + off(e * Math.min(1, deep / 20), 0.8)]; }));
  const jaw = (T, w, up, deep, thick) => ends(T.map(([x, y, z], i) => { const p = at(x, w, up); return [p[0] + off(z > 0 ? 1 : 0, hw * 0.018), p[1] + (z < 0 ? z : y * deep + z * thick + off(1, 0.6))]; }));
  const shut = (T => T.map((u, i) => [...on(u), ...(i && i < T.length - 1 ? [] : [1])])), eleven = [0, 0.04, 0.13, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87, 0.96, 1], seven = [0, 0.05, 0.18, 0.46, 0.75, 0.93, 1];
  const chin0 = ends(SHUT.map(([x, y]) => { const p = at(x, 1, 0); return [p[0], p[1] + (y < -1 ? y : y * (q.chin || 9))]; })), rim0 = shut(eleven), thick = q.thick || 11.4, spit = q.spit === undefined ? 1 : q.spit;
  const point = T => T.map(([x, y, ...z]) => [Math.sign(x) * Math.pow(Math.abs(x), 1 + (1 - Math.abs(x)) * (spit - 1) * 0.9) || x, y, ...z]);
  return { roof: [shut(seven), line(ROOF, wide, drop, q.arch || 5.8), line(ROOF, slot, 1, (q.arch || 5.8) * 0.74)],
    heavy: { rim: [rim0, line(HEAVY, wide, drop, q.deep), line(SLOT, slot, 1, crack)], chin: [chin0, jaw(CHIN, wide, drop, q.deep, thick), jaw(CHIN, slot, 1, crack, thick * 1.05)] },
    funnel: { rim: [rim0, line(point(FUN), wide, drop, q.spout), line(FSLOT, slot, 1, crack * 0.93)], chin: [chin0, jaw(point(FCHIN), wide, drop, q.spout, thick * 0.9), jaw(FCHIN, slot, 1, crack, thick)] },
    y0: (L[1] + R[1]) / 2 + 2, cx, hw,
    bowl: [[-1.39, -0.35], [-0.9, -0.16], [-0.83, 0.16], [-0.65, 0.44], [-0.35, 0.585], [0, 0.63], [0.35, 0.59], [0.66, 0.42], [0.87, 0.16], [0.92, -0.16], [1.39, -0.35], [1.39, 1.6], [-1.39, 1.6]].map(([x, y]) => { const p = at(x, wide, drop); return [p[0], p[1] + y * q.spout]; }),
    floor: [[-1.2, 0.36], [-0.8, 0.47], [-0.53, 0.62], [-0.28, 0.69], [-0.04, 0.712], [0.24, 0.697], [0.54, 0.6], [0.8, 0.45], [1.2, 0.345], [1.2, 1.6], [-1.2, 1.6]].map(([x, y]) => { const p = at(x, wide, drop); return [p[0], p[1] + y * q.spout]; }) };
};

F.shape = (o, M) => {
  const t = o.open, shut = t <= 0.02, Q = M.mouth, cut = o.tongue === 0 ? Q.funnel : Q.heavy, rim = between(cut.rim, t), roof = between(Q.roof, t), lip = curve(rim, false, 0.6), bar = curve(roof, false, 0.6), [sl, sr] = o.sink, [fl, fr] = o.full;
  const my = Q.y0 - 2, ey = (M.eyes[0][1] + M.eyes[1][1]) / 2, [dr, dd] = M.dome || [11, 8], up = y => y - M.up * t * clamp(y > my ? 0 : 0.42 + 0.7 * (my - y) / (my - ey)); // the cheeks stretch, the skull goes up as a whole
  const down = (x, y) => { let d = 0; M.eyes.forEach((e, i) => { const s = o.sink[i]; if (s) d += s * dd * Math.exp(-Math.pow((x - e[0]) / dr, 2)) * clamp((e[1] + 6 - y) / 10); }); return d; }, move = p => [p[0], up(p[1]) + down(p[0], p[1]), ...(p[2] ? [1] : [])];
  const a = bar[0], z = bar[bar.length - 1], b = M.ball || 1, side = (P, s, c, full) => { // the cheek of one side, from the corner of the mouth up. A full one is a ball at the corner
    const q = full > 0.5 ? P.filter(p => p[1] < c[1] - 19 * b) : shut ? P : P.filter(p => p[1] < my - 5); return [...(full > 0.5 ? [[4.2, 5.4], [14.6, 8.4], [24.2, 2.8], [26.6, -8.2], [20.6, -17], [11.6, -19.6]].map(([x, y]) => [c[0] + s * x * b, c[1] + y * b]) : []), ...q.map(move)]; };
  const l0 = Q.roof[0][0], r0 = Q.roof[0][6], head = [shut ? l0 : [a[0], a[1], 1], ...side(M.head.left, -1, l0, fl), ...M.head.top.map(move), ...flip(side(flip(M.head.right), 1, r0, fr)), shut ? r0 : [z[0], z[1], 1], ...(shut ? flip(Q.roof[0]).slice(1, -1) : flip(bar).slice(1, -1))];
  return { t, shut, heavy: cut === Q.heavy, up, move, rim, roof, lip, bar, chin: between(cut.chin, t), head, hole: [...lip, ...flip(bar).map(p => [p[0], p[1] - 3])], eyes: M.eyes.map((e, i) => [e[0], up(e[1]) + o.sink[i] * 3, ...e.slice(2)]) };
};
F.answer = (s, holes) => ({ rim: round(curve(s.rim, false, 2.4)), roof: round(curve(s.roof, false, 2.4)), eyes: s.eyes.map(e => [e[0], e[1]]), holes });

/* the lower jaw. Shut: a crescent under the line of the mouth, darker than face and belly. Open: J, its dark plane, and up at the corners the stretched skin of the cheeks. q: { J, S, deep, top: how far it goes up behind the head } */
F.jaw = (h, s, M, q) => {
  const tex = q.tex || 'chalk', few = q.few; if (s.shut) return chin(h, M.mouth.roof[0].map(p => [p[0], p[1]]), q.deep || 8.6, q.J, few ? null : q.lip, { low: 0.48, full: 0.66, tex, ...q.o });
  const b = s.chin, t = s.t, w = M.mouth.hw * 0.86, x = M.mouth.cx, y = b[0][1] - 8, P = put(h, [...b, [x + w, y], [x - w, y]], q.J, 0.02, [1.4, 0, b[0][1] + 6, 2.2 + 2.2 * t, 0, b[0][1] + 42], { tex }), k = M.mouth.hw / 43;
  h.on(P, () => { h.flat([[-160, y - 10], [b[1][0] + 3.4 * k, b[1][1]], [b[2][0] + 4.4 * k, b[2][1]], [b[3][0] + 5 * k, b[3][1] - 4.4], [b[4][0] + 6 * k, b[4][1] - 5], [b[5][0] + 8 * k, b[5][1] - 3], [b[6][0] + 8 * k, b[6][1] + 1], [b[6][0] + 4, 40], [-160, 40]], q.J, { v: -0.38, tex });
    if (q.S) { const f = 0.34 + 0.2 * t; h.flat([[-160, y - 10], [x - w * 0.7, y - 10], [b[0][0] - 1, b[0][1] + 13], [b[2][0] - 8, lerp(b[1][1], b[2][1], f)]], q.S, { v: -0.42 }); h.flat([[160, y - 10], [x + w * 0.7, y - 10], [b[10][0] + 1, b[10][1] + 13], [b[8][0] + 10, lerp(b[9][1], b[8][1], f)]], q.S, { v: 0.1 }); } });
  return P;
};
// the open mouth. Heavy: one dark hole. Funnel: the throat, the wall of the cheeks a little less dark, and the floor that runs along behind the lip. Few: a dark hole and a broad thread of lip
F.inside = (h, s, M, lip, few) => {
  if (few) { h.hole(s.hole, () => {}, { col: C.throat, deep: s.heavy ? 3 : 0, raw: 1, cut: 0 }); h.flat(band(s.lip, u => 4 * Math.pow(Math.sin(Math.PI * u), 2.6), { ends: [0, 0] }), lip, { raw: 1, cut: 0, v: 0.1, tex: 'chalk', tk: 0.3 }); return; }
  if (s.heavy) { h.hole(s.hole, () => {}, { col: C.throat, deep: 0, raw: 1, cut: 0 }); CAST.lip(h, s.rim, lip, s.t); return; }
  const at = P => P.map(([x, y]) => [x, lerp(M.mouth.y0, y, s.t)]);
  h.hole(s.hole, () => { h.flat(at(M.mouth.bowl), BOWL, { cut: 0.3, tk: 0.3 }); h.piece(at(M.mouth.floor), FLOOR, { v: 0, lift: 1.4 * s.t, edge: 0.5, ek: 0.1, tk: 0.3 }); }, { col: C.throat, deep: 0, raw: 1, cut: 0 });
  CAST.lip(h, s.rim, lip, s.t, 0, HIS);
};
const HIS = F.HIS = { max: 3.3, ends: 1.5, by: 1 };
F.lip = (h, s, lip) => CAST.lip(h, s.rim, lip, s.t, 1, s.heavy ? {} : HIS);
// a cut in the cheek below each corner of the open mouth: its ends go down a touch, open or shut
F.corners = (h, s, col, w = 1) => { const a = s.bar[0], z = s.bar[s.bar.length - 1]; for (const [[x, y], d] of [[a, -1], [z, 1]]) h.slit([[x + d * 0.2, y], [x + d * 2, y + 2], [x + d * 2.8, y + 5.6]], w * s.t, { col, w: u => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.7) }); };
// a stripe of paint on the upper lip, from x0 to x1 (both to the left or to the right of the nose), so high at each end
F.stripe = (h, s, x0, x1, h0, h1, col, o = {}) => { const P = s.bar.filter(p => p[0] > Math.min(x0, x1) && p[0] < Math.max(x0, x1)), n = P.length - 1, f = i => (P[i][0] - x0) / (x1 - x0); if (n < 3) return; const pick = P.filter((_, i) => i % 6 === 0 || i === n); h.flat([...pick.map(p => [p[0], p[1] - lerp(h0, h1, (p[0] - x0) / (x1 - x0))]), [P[n][0], P[n][1] + 12], [P[0][0], P[0][1] + 12]], col, { tex: 'chalk', cut: 0.4, ...o }); };
// the cut of the shut mouth: from corner to corner, a touch beyond, and there its ends go down
F.seam = (h, M, w, out = 4, fall = 2.4, few) => { const l = M.mouth.roof[0], n = l.length - 1; if (few) return h.slit([[l[0][0] - out, l[0][1] + fall], ...l.map(p => [p[0], p[1]]), [l[n][0] + out, l[n][1] + fall]], w, { w: u => Math.pow(Math.sin(Math.PI * u), 0.42) }); mouth(h, [[l[0][0] - out, l[0][1] + fall], ...l.map(p => [p[0], p[1]]), [l[n][0] + out, l[n][1] + fall]], w); };
// 50 px and less: three fingers instead of four, all of it thicker
F.thick = (list, few) => (few ? (list.length > 3 ? [list[0], list[1].map((v, i) => (v + (list[2][i] || 0)) / 2), list[3]] : list).map(([a, l, w, t, b]) => [a, l * 1.05, w * 1.4, t * 1.36, b || 0]) : list); F.stout = (w, few) => (few ? w.map(v => v * 1.2) : w);
F.few = (e, k = 1.32) => [e[0], e[1], e[2] * k, e[3] * k, e[4]];
// the lids over an open mouth, in the small pictures. The frames of cast.js are one and the same object for all kinds, so these are copies: { all: 0.18, .. }
F.lids = (id, lids) => { for (const [set, name] of [['P', id + '.P.open'], ['F', id + '.far'], ['H', id + '.head']]) { const t = KIT.THINGS[name], names = CAST.SETS[id][set] && CAST.SETS[id][set][name]; if (!names) continue; t.frames = t.frames.map((f, i) => (names[i] in lids ? { ...f, eyes: lids[names[i]] } : { ...f })); t.coats = Object.fromEntries(names.map((n, i) => [n, t.frames[i]])); } };
// a picture of its own beside the usual ones; it stands in the list of the set, so castbake.js takes it along
F.beside = (id, set, name, frames, f, o = {}) => { const t = CAST.KINDS[id]; CAST.SETS[id][set][name] = Object.keys(frames); KIT.thing(name, { seed: t.seed, box: t.box, frames: Object.values(frames), coats: frames, arg: { ...Object.values(frames)[0] }, ...o }, f || ((h, a) => CAST.run(id, h, a, set))); };

// only these parts of it, for a drawing that rests: the head of the front one, laid on another body. The numbers of the scissors stay those of the front one
F.only = (h, draw, o, names) => draw(h, o, (n, k) => { if (!names.includes(n)) return false; h.n = k === undefined ? 1000 * (CAST.PARTS.indexOf(n) + 1) : k; return true; });
F.FACE = ['jaw', 'head', 'eyes'];
// the last of a fly in the shut mouth is cut for a mouth 107 wide. In a smaller one its wings are a moustache
F.smaller = (id, k) => { const T = KIT.THINGS[id + '.L.last'], d = T.draw; T.draw = (h, a) => d(h.at(0, 0, k), a); };
// where a wart is when its thigh hangs or its body sags: from one box to the other, a little closer to its middle. pairs: [sitting, hanging] [left, top, right, bottom]
F.lowered = pairs => ([x, y]) => { for (const [a, b] of pairs) if (x > a[0] && x < a[2] && y > a[1] && y < a[3]) return [0, 1].map(i => b[i] + (0.5 + (([x, y][i] - a[i]) / (a[i + 2] - a[i]) - 0.5) * 0.76) * (b[i + 2] - b[i])); return null; };

/* its tongue, for TONGUE.draw: one sheet of pink from behind the lower lip. q: { path, width, flyk, rise, look, home: { path, width, flyk } }, everything seen from table.mouth.root. The same numbers stand in the .data.json under "tongues".
   Enters <kind>.catch, the whole animal with a fly out there, and <kind>.home, the fly in the mouth */
F.tongue = (id, draw, M, lip, q) => {
  const t = CAST.KINDS[id], r = t.mouth.root, at = P => P.map(([x, y]) => [r[0] + x, r[1] + y]), hand = h => h.at(0, 0, 1, 0, { seed: t.seed }), full = o => CAST.pose({ ...o, tongue: 0 }, t); t.tongue = q;
  const pink = (h, m, o = {}) => { if (!o.home) return root.TONGUE.draw(h, { rim: m.rim, path: at(q.path), width: q.width, rise: q.rise, fly: 'caught', flyk: q.flyk, ...o }); const low = Math.max(...m.rim.map(p => p[1])) - Math.max(...M.mouth.funnel.rim[1].map(p => p[1]));
    h.on(h.path([...m.rim, ...flip(m.roof)].map(p => h.T(p))), () => root.TONGUE.draw(h.at(0, low), { home: 1, path: at(q.home.path), width: q.home.width, fly: 'caught', flyk: q.home.flyk, ...o })); };
  const run = (h, p, before) => { const H = hand(h); let first = 1; return draw(H, p, (n, k) => { if (first && before && (n === 'shade' || n === 'head')) { first = 0; before(H, draw(H, p, () => false)); } H.n = k === undefined ? 1000 * (CAST.PARTS.indexOf(n) + 1) : k; return true; }); };
  KIT.thing(id + '.catch', { seed: t.seed }, (h, o) => { const p = full({ open: 1, eyes: q.lid || 'bored', gaze: q.look, ...o }), m = run(h, p); pink(hand(h), m, o.tongue); CAST.lip(hand(h), m.rim, lip, p.open, 1, HIS); });
  KIT.thing(id + '.home', { seed: t.seed }, (h, o) => run(h, full({ open: 1, eyes: q.lid || 'bored', ...o }), (H, m) => pink(hand(h), m, { home: 1, ...o.tongue })));
};
})(typeof self !== 'undefined' ? self : globalThis);
