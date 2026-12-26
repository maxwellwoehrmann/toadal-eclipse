/* CASTPOSE: puts one of the big ones together out of its baked parts (set L), as the game does it. It knows nothing of node, of the kit or of the page: js/toads.js can take it over as it is.
     const him = CASTPOSE(sheet, about);  him.draw(c, x, y, size, pose)        (x, y) the ground under his middle, 100 of his units are size px
     So that nothing is blurred: cut the sheet once to the size in which he is going to be seen (as cut() does in the toy), then one dot of it is one dot of the screen, and every part is laid on whole dots. And paint
     the warts he has into his body, arms and head once, whenever there is a new one, not 68 of them in every frame.
     CASTPOSE.cut({ image, table, frames, kind, u, canvas }) makes such a sheet out of out/<key>-L-<kind>-2.webp or -3.webp:   image: { 2: img, 3: img } what is loaded, table: the .json beside it, frames: out of
     things/<key>.data.json, u: dots of the screen for one unit (size / 100 x devicePixelRatio), canvas: (w, h) => a canvas. It takes the smaller sheet as long as that is enough
     sheet   { u: dots of the sheet for one unit, get(part, frame) -> [image, x, y, w, h, ax, ay] or nothing, canvas }     part and frame are the names of cast.js: ('body', 'air3'), ('eye0', 'bored')
     about   what stands in things/<key>.data.json under the name of the kind: eyes, pupil, heads (for each of the six mouths { eyes, rim, roof }), holes (for each eye { lid: points round its middle }), lids, air, sac, ankles, warts, last, swing
   pose, all of it may be missing:
     open 0..1   breath 0..1   puff 0..1   stomach 0..1 (the body up to 1.16 wide, from the shoulders down; the head not; the feet go out with it)   cheeks 0..1
     lids  a name or a number, or two of them: 'wide' 'up' 'half' 'rise' 'bored' 'low' 'drop' 'shut' 'tight'      look [x, y] -1..1, or two of them.  Which lids go with which mouth: cast.js, 2
     sink [l, r] 0..1  the eyes go into the head      rise [l, r]  units an eye stands higher than it should      nod  the head so many units lower
     legs  nothing: he sits; -1..1: he hangs, and legs and arms swing that way, smoothly. In the air he has another body, 'hung', and holds his breath       toes -1..1  the left foot (minus) or the right one lifts, 1 = 31 degrees
     warts  how many, or a list of places      wings 0..1  what still looks out of the shut mouth (last: 'blue' or 'green', from -1: the tongue came home from the left)
     squash -1..1   lean  radians
   He has two open mouths. The heavy one (part mouth), with his tongue flat in the dark, is there whenever nothing else is said: croak, yawn, burp, sneeze, a mouth that opens and shuts. There is no other empty tongue: also when it
   comes home and has caught nothing it goes back behind the lip, 'tongue' and 'inside' stay away, and this is the picture one sees. The funnel (jaw, shade, lip), which was cut round a tongue, is there when one of these says so:
     inside(c, unit, mouth)  paints what lies in the open mouth (a fly on its way down, on its tongue): it is cut off at both lips
     tongue(c, unit, mouth, lip)  paints what comes out of it, over the head. It goes over the lip somewhere, and only whoever paints it knows where: lip() lays the lip down, cut off by whatever c is clipped to,
                             so to the left and right of a tongue that leaves sideways there is lip and on top of it there is none. Whoever takes only three gets the whole lip laid over it, which is right as long as it goes up
     laughs 1                nothing in it. The empty funnel laughs: only for who is tickled
     belly(c, unit)  what shines through his belly or lies on it (heart, light, the Moon): over the body, under arms and jaw             hat(c, unit)  on his head, moves with it        */
(function (root) {
'use strict';
const D = Math.PI / 180, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, two = v => (Array.isArray(v) ? v : [v, v]);
const LIDS = { wide: 0.95, up: 0.72, half: 0.5, rise: 0.43, bored: 0.34, low: 0.2, drop: -0.08, shut: -1, tight: -2 };
const GROW = 0.16, belly = y => { const t = clamp((y + 72) / 40); return t * t * (3 - 2 * t); }; // how much of the stomach there is at this height: nothing at the shoulders, for on them lies the head, and all of it from the elbows down
root.CASTPOSE = (sheet, about) => {
  const u = sheet.u, A = about, W = A.warts || {}, names = Object.keys(LIDS).filter(n => A.holes[0][n] || n === 'shut' || (A.lids || []).includes(n)), paths = {};
  const level = open => (open <= 0.02 ? 0 : clamp(Math.round(open * 5), 1, 5)), closest = (list, v) => list.reduce((best, q, i) => (Math.abs(q - v) < Math.abs(list[best] - v) ? i : best), 0);
  const nearest = v => (typeof v === 'string' ? (names.includes(v) ? v : v === 'tight' ? 'shut' : v === 'rise' ? 'half' : 'bored') : v <= -1.5 && names.includes('tight') ? 'tight' : names.filter(n => n !== 'tight').reduce((a, b) => (Math.abs(LIDS[b] - v) < Math.abs(LIDS[a] - v) ? b : a)));
  const trace = (key, P, k) => { if (!paths[key]) { const p = paths[key] = new Path2D(); P.forEach((q, j) => (j ? p.lineTo(q[0] * k, q[1] * k) : p.moveTo(q[0] * k, q[1] * k))); p.closePath(); } return paths[key]; };
  // the nearest step of breath (about.air: [breath, puff] for each), or 0
  const air = (b, f) => { let best = 0, d = f > 0.1 ? 9 : Math.abs(b); A.air.forEach(([x, y], i) => { if ((f > 0.1) !== (y > 0)) return; const e = f > 0.1 ? Math.abs(y - f) : Math.abs(x - b); if (e < d - 1e-6) { d = e; best = i + 1; } }); return best; };
  // whatever gets wider with the stomach is cut anew for each of its eight steps, one row of dots after the other, and kept until the next step
  let step = 0, kept = {}; const grown = (part, frame, grow) => { const key = part + ' ' + frame; if (key in kept) return kept[key]; const q = sheet.get(part, frame); if (!q || !sheet.canvas) return (kept[key] = q);
    const [s, x, y, w, h, ax, ay] = q, most = 1 + grow, l = Math.min(-ax, -ax * most), r = Math.max(w - ax, (w - ax) * most), ox = Math.ceil(-l) + 1, wide = Math.ceil(r) + ox + 1, k = sheet.canvas(wide, h), g = k.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (let j = 0; j < h; j++) { const z = 1 + grow * belly((j - ay) / u); g.drawImage(s, x, y + j, w, 1, ox - ax * z, j, w * z, 1); } return (kept[key] = [k, 0, 0, wide, h, ox, ay]); };
  const him = { level, u,
    draw(c, x, y, size, pose = {}) {
      const p = pose, lv = level(p.open || 0), H = A.heads[lv], nod = p.nod || 0, sq = p.squash || 0, k = size / 100 / u, hangs = p.legs !== undefined, swing = p.legs < 0 ? 0 : 1, up = nod + H.eyes[0][1] - A.heads[0].eyes[0][1]; // up: how the head and all that is on it has moved
      const s8 = Math.round(clamp(p.stomach || 0) * 8), grow = GROW * s8 / 8; if (s8 !== step) { step = s8; kept = {}; }
      const lay = (q, dx = 0, dy = 0) => { if (q) c.drawImage(q[0], q[1], q[2], q[3], q[4], Math.round(dx * u) - q[5], Math.round(dy * u) - q[6], q[3], q[4]); }, put = (part, frame, dx, dy) => lay(sheet.get(part, frame), dx, dy), low = (part, frame) => lay(grow ? grown(part, frame, grow) : sheet.get(part, frame)); // low: the parts that get wider
      const sink = p.sink || [0, 0], rise = p.rise || [0, 0], lids = two(p.lids === undefined ? A.lid || 0.34 : p.lids), look = p.look || [0, 0], looks = Array.isArray(look[0]) ? look : [look, look], full = !lv && (p.cheeks || 0) > 0.5;
      const warts = !p.warts ? [] : Array.isArray(p.warts) ? p.warts : Array.from({ length: p.warts }, (_, i) => i); // on: 0 those on the body, 1 on the head, 2 on the arms
      const dot = on => { for (const i of warts) { const w = W.places && W.places[i]; if (!w || (w[4] || 0) !== on) continue; const q = sheet.get('wart', 'w' + w[3]), z = w[2] / W.sizes[(w[3] % 6) >> 1], at = !hangs || on === 1 ? w : on === 2 ? [W.limp && W.limp[i] ? W.limp[i][swing] : null, w[1]] : aloft && W.hung && i in W.hung ? W.hung[i] : w; if (!q || !at || at[0] === null) continue; const wx = at[0], wy = at[1] + (on === 1 ? up : 0); c.drawImage(q[0], q[1], q[2], q[3], q[4], wx * (on === 1 ? 1 : 1 + grow * belly(wy)) * u - q[5] * z, wy * u - q[6] * z, q[3] * z, q[4] * z); } };
      c.save(); const m = c.getTransform(); if (!sq && !p.lean && !m.b && !m.c && Math.abs(k * m.a - 1) < 0.004) c.setTransform(1, 0, 0, 1, Math.round(m.e + x * m.a), Math.round(m.f + y * m.d)); else { c.translate(x, y); if (p.lean) c.transform(1, 0, -p.lean, 1, 0, 0); c.scale(k * (1 + sq * 0.1), k * (1 - sq * 0.16)); }
      // while he hangs there is one picture of legs and arms for each side. Each is pulled over towards the middle as far as the swing wants it, so one goes over into the other and nobody sees them change
      const aloft = hangs && sheet.get('hung', 'hung'), swung = (part, f) => { const q = hangs && A.swing && A.swing[part], k = q ? (clamp(p.legs, -1) - (swing ? 1 : -1)) * q[1] : 0; if (Math.abs(k) < 0.004) return f(); c.save(); c.transform(1, 0, k, 1, -k * q[0] * u, 0); f(); c.restore(); };
      // behind him: legs that hang, or toes. They lie behind the body, so with a full stomach they go out with it, or nobody would see them any more
      if (hangs) swung('legs', () => low('legs', 'legs' + swing));
      else for (const i of [0, 1]) { const n = i ? 'toeR' : 'toeL', lift = clamp((p.toes || 0) * (i ? 1 : -1)); if (!A.ankles) continue; const [ax, ay, far = 0] = A.ankles[i], out = grow * ax * 1.15; if (!lift) { put(n, n, out); continue; } c.save(); c.translate((ax + out + far * lift * (i ? 1 : -1)) * u, ay * u); c.rotate(lift * 31 * D * (i ? -1 : 1)); c.translate(-ax * u, -ay * u); put(n, n); c.restore(); }
      // the body, over it what is different while he breathes or while the jaw hangs on it, and then the arms. And the sac, for a singer
      if (aloft) low('hung', 'hung'); else { low('body', 'body'); const b = lv ? 0 : A.sac && p.puff > 0.1 ? A.air.length : air(p.breath || 0, p.puff || 0); if (lv) low('body', 'sag' + lv); else if (b) low('body', 'air' + b); }
      dot(0); if (p.belly) { c.save(); p.belly(c, u); c.restore(); } swung('arms', () => { low('arms', hangs ? 'limp' + swing : 'arms'); dot(2); }); if (A.sac && p.puff > 0.1) put('sac', 'sac' + (closest(A.sac, p.puff) + 1), 0, 0);
      const heavy = lv && !p.tongue && !p.inside && !p.laughs && sheet.get('mouth', 'm' + lv); // nothing comes out of it and nothing goes in: jaw, dark, tongue and shadow are one picture
      if (heavy) lay(heavy, 0, nod); else put('jaw', full ? 'cheeks' : 'jaw' + lv, 0, nod);
      if (lv < 2 && p.wings > 0 && A.last) put('last', (p.last || 'blue') + (p.from < 0 ? 'L' : ''), p.from < 0 ? -4 - A.last[0] : A.last[0], A.last[1] - (lv ? 6 : 0) - (1 - p.wings) * 26 + nod);
      if (lv && p.inside) { c.save(); c.translate(0, nod * u); c.clip(trace('mouth' + lv, [...H.rim, ...H.roof.slice().reverse()], u)); p.inside(c, u, H); c.restore(); }
      if (lv && !heavy) put('shade', 's' + lv, 0, nod); // the shadow of the upper lip on whatever is in there
      // the head, its own warts, the eyes. The pupil is painted here, inside the hole
      const s = Math.max(sink[0], sink[1]), one = Math.abs(sink[0] - sink[1]) > 0.4, down = lv || s < 0.25 ? null : one ? (sink[0] > sink[1] ? 'sinkL' : 'sinkR') : s > 0.75 ? 'sink2' : 'sink1';
      put('head', full ? 'cheeks' : down || 'head' + lv, 0, nod); dot(1);
      for (const i of [0, 1]) {
        const e = H.eyes[i], [rx, ry, tilt] = A.eyes[i].slice(2), z = !lv ? sink[i] : 0, lid = z > 0.75 ? 'shut' : z > 0.25 ? 'drop' : nearest(lids[i]), dy = nod - rise[i] + z * 3; put('eye' + i, lid, e[0], e[1] + dy);
        const hole = A.holes[i][lid], P = A.pupil; if (!hole || !P) continue; const v = LIDS[lid], [lx, ly] = looks[i], px = clamp(lx * 0.33 + 0.02, -0.33, 0.34) * rx, py = clamp(ly < 0 ? lerp(0.04, -0.26, -ly) : lerp(0.04, 0.24, ly), Math.max(-0.3, 0.12 - v), 0.3) * ry;
        c.save(); c.translate(Math.round(e[0] * u), Math.round((e[1] + dy) * u)); c.clip(trace(i + lid, hole, u)); c.rotate((tilt || 0) * D); c.translate(px * u, py * u); if (lid === 'wide') c.scale(0.76, 0.76); c.fillStyle = A.ink || '#0c181b'; c.fill(trace('pupil' + i, P.map(q => [q[0] * rx, q[1] * ry]), u)); c.restore(); }
      if (p.hat) { c.save(); c.translate(0, up * u); p.hat(c, u); c.restore(); }
      if (p.tongue) { const lip = () => { if (lv) put('lip', 'lip' + lv, 0, nod); }; p.tongue(c, u, H, lip); if (p.tongue.length < 4) lip(); }
      c.restore();
    } };
  return him;
};
/* one part after the other, when it is needed for the first time: shrunk by halves and then the rest, so that nothing gets ragged, and with its origin on a whole dot.
   A patch (body: air1 .., sag1 ..) is laid on its picture first, and both are made smaller together. Made smaller alone it gets a pale rim, and one sees a hair in his throat with every breath */
root.CASTPOSE.cut = ({ image, table, frames, kind, u, canvas }) => {
  const ds = table.densities.filter(d => image[d]).sort((a, b) => a - b), unit = table.things.body.unit, d = ds.find(q => unit * q >= u * 0.98) || ds[ds.length - 1], f = Math.min(1, u / (unit * d)), kept = {}, fine = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return g; };
  const smaller = (s, x, y, w, h, ax, ay) => { const W = w * f, H = h * f, ox = Math.ceil(ax * f), oy = Math.ceil(ay * f); let g = f;
    while (g < 0.5) { const c = canvas(Math.ceil(w / 2), Math.ceil(h / 2)); fine(c.getContext('2d')).drawImage(s, x, y, w, h, 0, 0, w / 2, h / 2); s = c; x = y = 0; w /= 2; h /= 2; g *= 2; }
    const c = canvas(Math.ceil(W) + 2, Math.ceil(H) + 2); fine(c.getContext('2d')).drawImage(s, x, y, w, h, ox - ax * f, oy - ay * f, W, H); return [c, 0, 0, c.width, c.height, ox, oy]; };
  return { u: unit * d * f, canvas, get(part, frame) {
    const key = part + ' ' + frame; if (key in kept) return kept[key]; const T = table.things[part], i = (frames[kind + '.L.' + part] || []).indexOf(frame); if (!T || i < 0) return (kept[key] = null); const s = image[d], [x, y, w, h, ax, ay] = T.at[d][i];
    if (f === 1) return (kept[key] = [s, x, y, w, h, ax, ay]); if (part !== 'body' || !i) return (kept[key] = smaller(s, x, y, w, h, ax, ay));
    const [bx, by, bw, bh, bax, bay] = T.at[d][0], X = Math.max(bax, ax), Y = Math.max(bay, ay), wide = X + Math.max(bw - bax, w - ax), high = Y + Math.max(bh - bay, h - ay), both = canvas(wide, high), g = both.getContext('2d'); g.drawImage(s, bx, by, bw, bh, X - bax, Y - bay, bw, bh); g.drawImage(s, x, y, w, h, X - ax, Y - ay, w, h); // as large as the two together: a patch may reach further than its picture
    const [all, , , W, H, ox, oy] = smaller(both, 0, 0, wide, high, X, Y), l = Math.max(0, Math.floor(ox - ax * f) - 2), t = Math.max(0, Math.floor(oy - ay * f) - 2), r = Math.min(W, Math.ceil(ox + (w - ax) * f) + 2), e = Math.min(H, Math.ceil(oy + (h - ay) * f) + 2), c = canvas(r - l, e - t); c.getContext('2d').drawImage(all, l, t, r - l, e - t, 0, 0, r - l, e - t); return (kept[key] = [c, 0, 0, r - l, e - t, ox - l, oy - t]); } };
};
})(typeof self !== 'undefined' ? self : globalThis);
