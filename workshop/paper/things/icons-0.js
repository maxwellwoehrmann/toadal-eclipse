/* ICONS-0: what every small picture is made with. Nothing is entered here; icons*.js, genes*.js, marks*.js, hats*.js, deliveries*.js and faces.js ask for it by require('./icons-0.js').
     mend(id, 'old.ups.hold', { drop: [..], paint: { 3: '#..' }, before(h, o), after(h, o), hide: 1 }, more)   an old drawing, converted and mended. Like KIT.fix, but the old game is only loaded when somebody wants to see it
     icon(id, more, draw)       a new one. 40 by 40, (0, 0) in the middle; more: { box, frames, points, seed }
     bug(h, x, y, wide, turn, name, o)      our fly, so many units from wing tip to wing tip
     head(h, x, y, wide, o)     his head (or o.who's), its middle at x, y, so many units wide. o: shut, open 0 .. 1, eyes, gaze, sunk, turn, tongue: { path, width, .. } in the units of this hand
     tongue(h, path, width, o)  the tongue alone, in the units of this hand. o: fly, flyk
     wing(h, x, y, turn, long, wide)   one wing, held at its root
     sound(h, x, y, turn, long)        a mark for noise: a strip of straw that runs out at both ends                                                                                        */
(function (root) {
'use strict';
const fs = require('fs'), path = require('path'), host = require('../kit/host.js'), K = root.PAPERKIT, KIT = root.KIT, C = root.COLOURS, { band, ell } = K, D = Math.PI / 180;
if (!fs.existsSync(host.GAME)) host.GAME = path.join(__dirname, '../../..'); // where the old drawings are
const SQUARE = [-20, -20, 20, 20], I = { SQUARE };
I.old = () => host.old();
I.mend = (id, from, f = {}, more = {}) => KIT.thing(id, { box: SQUARE, seed: 7, ...more }, (h, o) => { const { V } = I.old(), T = KIT.THINGS[from]; if (!T || !T.old) throw new Error(from + ' is no converted drawing');
  if (f.before) f.before(h, o); if (!f.hide) { const L = V.list(T.old), q = L.map((e, i) => (f.paint && f.paint[i] ? { ...e, col: V.colour(f.paint[i]) } : e)).filter((e, i) => !(f.drop || []).includes(i) && !(f.keep && !f.keep.includes(i))); q.u = L.u; q.view = L.view; V.lay(h, q, { id: from.slice(4), ...(f.lay || {}) }); } if (f.after) f.after(h, o); });
I.icon = (id, more, draw) => { if (typeof more === 'function') { draw = more; more = {}; } return KIT.thing(id, { box: SQUARE, seed: 7, ...more }, draw); };
// whoever is in the register, laid down as wide as wanted: its box comes to stand with its middle at x, y
I.put = (h, id, x, y, wide, turn = 0, o = {}) => { const T = KIT.of(id), b = o.box || KIT.box(id), k = wide / (b[2] - b[0]), q = h.at(x, y, k, turn, { seed: o.seed || T.seed || 3, flip: o.flip, ...(o.set || {}) }); return T.draw(q.at(-(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2, 1, 0, { seed: o.seed || T.seed || 3 }), { ...T.arg, ...(o.arg || {}) }); };
// our fly. At this size it is one of the small ones, with fewer pieces and thicker legs. (0, 0) is its breast
I.bug = (h, x, y, wide, turn = 0, name = 'mite0', o = {}) => { const T = KIT.THINGS['fly.' + name], b = KIT.box('fly.' + name); T.draw(h.at(x, y, wide / (b[2] - b[0]), turn, { seed: o.seed || T.seed || 8, flip: o.flip, beat: o.beat || 0 }), { high: 1.4, ...(o.coat ? { coat: root.FLYCOAT[o.coat] } : {}), ...(o.arg || {}) }); };
const WHO = { you: 'you.head' };
I.who = kind => WHO[kind] || kind + '.head';
/* With his mouth open he is the small face of the cast (cast.you.js: face): the upper lip a flat bar, straight sides, a flat bottom. The mouth of kit/cut/you.js is a funnel, and without a tongue as wide as the whole of it a funnel laughs.
   Lids: never shut over an open mouth. o.lid: [left, right], 0.34 bored, 0.2 low. (x, y) is the middle of the face, as in I.head, and paths and widths are in units of the picture */
const TALL = 1.24, tall = y => -64 + (y + 64) * TALL;
const gape = (h, x, y, wide, o) => {
  const T = KIT.of('you.head'), mx = 3, my = -74, k = wide / 131, c = Math.cos((o.turn || 0) * D), s = Math.sin((o.turn || 0) * D), to = ([u, v, w]) => { const X = (u - x) / k, Y = (v - y) / k, r = [X * c + Y * s + mx, -X * s + Y * c + my]; if (w) r.push(1); return r; };
  const q = h.at(x, y, k, o.turn || 0, { seed: 21 }).at(-mx, -my, 1, 0, { seed: 21 }), M = T.draw(q, { ...T.arg, open: o.open || 0, eyes: o.shut ? 'shut' : 'low', ...(o.gaze ? { gaze: o.gaze } : {}), ...(o.sink ? { sink: o.sink } : {}), ...(o.lid ? { lid: o.lid } : {}) });
  if (o.tongue) {
    const rim = M.rim && M.rim.map(([a, b, w]) => (w ? [a, tall(b), 1] : [a, tall(b)])), shut = !(o.open > 0.02);
    root.TONGUE.draw(q, { rim: shut || o.tongue.over ? undefined : K.curve ? K.curve(rim, false, 2) : rim, rise: 3, low: 1, ...o.tongue, path: o.tongue.path.map(to), width: o.tongue.width.map(w => w / k) });
  }
  return { k, q, M };
};
// (x, y): the middle of the resting face. The jaw drops from there when he opens his mouth, and nothing else moves
I.head = (h, x, y, wide, o = {}) => { const kind = o.who || 'you', id = I.who(kind);
  if (kind !== 'you') { const b = KIT.box(id), k = wide / (b[2] - b[0]), mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2, T = KIT.of(id), q = h.at(x, y, k, o.turn || 0, { seed: T.seed || 21 }).at(-mx, -my, 1, 0, { seed: T.seed || 21 }); T.draw(q, { ...T.arg, ...(o.shut ? { eyes: 'shut' } : {}), ...(o.gaze ? { gaze: o.gaze } : {}), ...(o.eyes ? { eyes: o.eyes } : {}), ...(o.open ? { open: o.open } : {}), ...(o.arg || {}) }); return { k, mx, my }; }
  if (o.open > 0.02 || o.now) return gape(h, x, y, wide, o);
  const mx = 1, my = -80, k = wide / 128, q = h.at(x, y, k, o.turn || 0, { seed: 21 }).at(-mx, -my, 1, 0, { seed: 21 }), a = { open: o.open || 0, eyes: o.eyes || 'flat', sunk: o.shut ? 1 : 0, ...(o.arg || {}) }, c = Math.cos((o.turn || 0) * D), s = Math.sin((o.turn || 0) * D), to = ([u, v, w]) => { const X = (u - x) / k, Y = (v - y) / k, r = [X * c + Y * s + mx, -X * s + Y * c + my]; if (w) r.push(1); return r; };
  const M = root.YOU.draw(q, { ...a, part: ['jaw', 'lip', 'head', 'eyes', 'slit', 'shade'] });
  if (o.tongue) { root.TONGUE.draw(q, { rim: a.open > 0.02 && !o.tongue.over ? M.rim : undefined, rise: 3, low: 1, ...o.tongue, path: o.tongue.path.map(to), width: o.tongue.width.map(w => w / k) }); if (a.open > 0.02 && !o.tongue.over) { const [X, Y] = to(o.tongue.path[0]), w = o.tongue.width[0] / k * 0.7; q.on(q.path([[X - w, Y - 60], [X + w, Y - 60], [X + w, Y + 60], [X - w, Y + 60]].map(p => q.T(p))), () => root.YOU.draw(q.at(0, 0, 1, 0, { seed: 21 }), { ...a, part: ['lip'] })); } }
  return { k, q, M, from: ([X, Y]) => { const u = (X - mx) * k, v = (Y - my) * k; return [x + u * c - v * s, y + u * s + v * c]; } }; };
I.tongue = (h, p, width, o = {}) => root.TONGUE.draw(h, { rise: 2, low: 0.8, ...o, path: p, width });
I.wing = (h, x, y, turn, long, wide, v = 0.2) => root.FLYPARTS.wing(h, x, y, turn, long, wide, v, { still: 1, lean: 0.3 });
I.sound = (h, x, y, turn, long, wide = 2.6, col = C.straw) => h.at(x, y, 1, turn).piece(band([[-long / 2, 0.5], [0, -0.6], [long / 2, 0.3]], [wide * 0.3, wide, wide * 0.36], { ends: [0.6, 0.6] }), col, { v: 0.2, lift: 1.2, edge: 0.5 });
root.ICONS = I; module.exports = I;
})(typeof self !== 'undefined' ? self : globalThis);
