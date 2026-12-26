/* LIGHT, THE GAME'S SIDE. Everything js/light.js, js/lives.js and js/finale.js need to draw light with, out of the numbers in light.data.json: plain canvas, no kit, nothing baked, sharp at every size. Copy it over.
     const G = LIGHTGAME(data); G.U = 390            how wide the pond is, in css px. Set it whenever the window changes: shadows, cut edges and the strokes of the paint grow with it, as in the approved picture (840)
     G.veil(c, w, h, G.veilAt(hours, row, x))        the light of the hour on a finished evening picture: ONE fill, source-atop, and its shadow keeps its colour (no pale seam, nothing to cure)
     G.colour('#98a942', V)                          the same for a plain colour (a lid, a mouth)
     G.between(data.hours.dusk, data.hours.night, k) one list on its way to being another; it goes into lists in lists
     G.words(list)                                   [paint of the count, paint of the line under it, 1 if they are dark ones] for such a list: all day long at least 3.4 to 1 against the sky
     G.steps(data.lamp.steps, hours)                 how many sheets a light has just now. It goes by the hour alone, also when the Moon is inside him
     G.rings(c, 'pool', [[x, y, R, cut, steps], ..], { lie: 'round', steps: 3, flat: 0.33, breathe, kind })     one light, or many: where the pools of many touch they are one sheet. The last two numbers may be left out
     G.sliver(c, [x, y, length, thickness, where it is thickest], colour, cut)     a spindle of light on the water
     G.bulb(c, x, y, k)                              the porch lamp itself and the ring round it on the wall: all there is of it by day. k: css px for one unit of the house
     G.wake(c, W, H, x, y, t)                        the dark with the hole in it, t in seconds since the egg lit up
     G.under(sheet, V, about)                        one of the big ones (castpose.js) under the veil V, part by part, so that his eyes and what shines in his belly stay as they are
     G.belly(c, u, { image, table, .. })             the Moon inside him: the light, as wide as he is, and she on it. For the hook of castpose.js between his body and his arms; in the ending on top of the dark
                                                     hours, with her inside him: the shares of the clock as always, and gone: 1 beside them: { noon: 0.8, dusk: 0.2, gone: 1 }. 'gone' alone, as a name, is only for the ending, where there is no hour
     G.hers(c, x, y, R, t, steps, papers)   G.rays(c, x, y, R, t)     the eclipse: her three sheets breathing, forty-six rays sliding. R is her radius       G.hic(c, x, y, R, t)   the hiccup, behind his black shape. G.hic(c, x, y, R, t, 1): the same where it is not dark, on the pond of all the endings after the first
     G.sheet(c, draw, ['#17323f', 1], { lift, kind })     one sheet of painted paper of any outline, for whoever needs one: a dark that comes down, a curtain. draw(path, dx, dy) puts the outline into a path
     G.film('eclipse', c, W, H, t, z => ..)          twelve pictures a second are enough for what moves this slowly: a fifth of the work
     G.ready(c)                                      mixes the ten papers of the ending before somebody needs them, or the first picture takes too long: call it while it gets dark. G.forget() when it is over
   What lies on black is painted paper one cannot look through, with the strokes of the roller on it. What lies on the pond is tracing paper: the pond shows through it.
   Lengths are css px; the context may be scaled (dpr). A light that stands still is painted once on a canvas of its own and stamped */
(function (root) {
'use strict';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), DEG = Math.PI / 180;
root.LIGHTGAME = data => {
  const G = { U: 840 }, LAMP = [0.68, -0.73]; // where the light comes from: the upper right, always
  const px = v => v * G.U / 840; // so many px of the approved picture
  const lin = v => (clamp(v, 0, 255) / 255) ** 2.2, edgeOf = (col, k) => hex(rgb(col).map((v, i) => 255 * lerp(lin(v * 1.25 + 12), lin([246, 230, 180][i]), k) ** (1 / 2.2))); // where paper is cut it catches the lamp: the recipe of the kit
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = q => '#' + q.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const make = (w, h) => (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h));

  /* ---------- the hours ---------- */
  G.between = (A, B, k) => {
    if (Array.isArray(A) && Array.isArray(B)) return A.map((a, i) => G.between(a, B[i], k));
    if (typeof A === 'string' && typeof B === 'string') return hex(rgb(A).map((v, i) => lerp(v, rgb(B)[i], k)));
    if (typeof A === 'number') return lerp(A, B, k);
    if (A && B) return Object.fromEntries(Object.keys(A).map(n => [n, G.between(A[n], B[n], k)]));
    return k < 0.5 ? A : B; // what only one of them has (the torn strips)
  };
  G.mixVeil = (p, q, k) => { const a = lerp(p[3], q[3], k); return a > 0.002 ? [...[0, 1, 2].map(i => (p[i] * p[3] * (1 - k) + q[i] * q[3] * k) / a), a] : [0, 0, 0, 0]; };
  /* hours: a name, or shares { dusk: 0.7, night: 0.3 } as lightAt() gives them. row: hero near mid far bank. x: 0 at the left edge of the pond, 1 at the right one, where she is
     gone: 1 stands BESIDE the shares when the Moon is inside you. It counts as much as the hour says (data.gone.counts): at night all of it, for then nobody else gives light; at noon nothing, for by day she gives none, so nothing is missing
     when she is gone. 'gone' as a name, or alone, is all of it: the ending, where there is no hour
     rain, after: how hard it rains, how much it has just stopped, 0 .. 1. Both lie on top of the hour. What shines after the rain is the day: at night it is nothing */
  const HOURS = ['dawn', 'noon', 'dusk', 'night'], shares = hours => { const S = typeof hours === 'string' ? { [hours]: 1 } : hours; return [S, HOURS.reduce((a, n) => a + (S[n] || 0), 0)]; };
  G.goneAt = hours => { const [S, all] = shares(hours); return (S.gone || 0) * (all ? HOURS.reduce((a, n) => a + (S[n] || 0) * data.gone.counts[n], 0) / all : 1); };
  G.veilAt = (hours, row, x = 1) => { const [S, all] = shares(hours), one = n => { const q = data.veils[n][row]; return Array.isArray(q) ? q : G.mixVeil(q.left, q.right, clamp((x - 0.12) / 0.7)); }, gone = G.goneAt(S); let v = [0, 0, 0, 0], sum = 0;
    for (const n of HOURS) if (S[n]) { sum += S[n]; v = G.mixVeil(v, one(n), S[n] / sum); } if (gone) v = G.mixVeil(v, one('gone'), gone);
    for (const [q, k] of [[data.weather.rain, S.rain || 0], [data.weather.after, (S.after || 0) * (1 - (all ? (S.night || 0) / all : 0))]]) if (k) { const a = q[3] * k, b = v[3] * (1 - a), w = a + b; v = [...[0, 1, 2].map(i => (q[i] * a + v[i] * b) / w), w]; } return v; };
  G.veil = (c, w, h, [r, g, b, a]) => { if (a < 0.004) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`; c.fillRect(0, 0, w, h); c.restore(); };
  G.colour = (col, V) => hex(rgb(col).map((v, i) => lerp(v, V[i], V[3])));
  // how light a paint is, 0 .. 1
  const bright = h => rgb(h).reduce((s, v, i) => s + [0.2126, 0.7152, 0.0722][i] * ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0);
  // the count and the line under it stand on the first paint of the sky. Pale paper and ink change places in one step, for halfway they are grey on grey; near that step the line takes the paint of the count. data.words: [how light the sky is, paint], ..
  G.words = list => { const s = bright(list.sky[0]), W = data.words, ink = s >= W.turn, at = L => { let i = 0; while (i < L.length - 1 && s > L[i + 1][0]) i++; const [a, p] = L[i], [b, q] = L[i + 1] || L[i]; return G.between(p, q, b > a ? clamp((s - a) / (b - a)) : 0); }; return [...(ink ? W.ink : W.pale).map(at), ink ? 1 : 0]; };
  // by the hour alone: whether she is up there or inside him changes nothing here. No hour at all (the ending) is night
  G.steps = (S, hours) => { const [q, all] = shares(hours); return all ? Math.round(HOURS.reduce((a, n) => a + S[n] * (q[n] || 0), 0) / all) : S.night; };

  /* ---------- painted paper ---------- */
  /* The paper itself, by the recipe of the kit (kit/cut/paper.js, Sheets), painted once when somebody first wants it. A picture of it would have to be pressed, and the press irons out the tooth, which is all there is to see.
     roll: level strokes of a roller, for sheets. chalk: for what is pale */
  const grey = {}, dyed = new Map();
  G.paper = kind => { if (grey[kind]) return grey[kind]; const roll = kind === 'roll', T = 512, H = roll ? 1024 : 512, q = make(T, H), z = q.getContext('2d', { willReadFrequently: true }); let s = roll ? 7 : 19;
    const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    // a stroke that runs out at one side comes in again at the other. They are painted four times shorter than they are, for along a stroke little happens
    const N = 4, n = make(T / N, H), g = n.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, T / N, H);
    const strokes = (count, len, wid, turn, a) => { for (let i = 0; i < count; i++) { const x = r() * T, y = r() * H, l = len * (0.5 + r()), w = wid * (0.5 + r()), k = a * (0.4 + r()), up = (r() - 0.5) * turn * DEG, white = r() > 0.5 ? 255 : 0;
      for (let v = -w / 2; v < w / 2; v += 2.2 + r() * 2.4) { const b = r() * l * 0.16, e = l * (1 - r() * r() * 0.4); g.strokeStyle = `rgba(${white},${white},${white},${k * (0.55 + 0.6 * r())})`; g.lineWidth = 1.6 + r() * 2.6;
        for (let X = x - Math.ceil((x + l) / T) * T; X < T; X += T) for (const Y of [y + v - H, y + v, y + v + H]) { if (Y < -60 || Y > H + 60) continue; g.beginPath(); g.moveTo((X + b) / N, Y + up * b); g.quadraticCurveTo((X + l / 2) / N, Y + w * 0.1 + up * l / 2, (X + e) / N, Y + up * e); g.stroke(); } } } };
    if (roll) { strokes(70, 750, 70, 5, 0.025); strokes(64, 560, 15, 4, 0.052); } else strokes(12, 260, 90, 40, 0.014);
    z.drawImage(n, 0, 0, T, H); const pic = z.getImageData(0, 0, T, H), d = pic.data, w = new Float32Array(T * H), [tooth, pit, deep] = roll ? [12, 13, 2.4] : [22, 15, 2.6]; for (let i = 0; i < w.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; w[i] = (s >>> 8) / 16777216 - 0.5; }
    for (let y = 0; y < H; y++) { const o = y * T, u = ((y + 1) % H) * T; for (let x = 0; x < T; x++) { const e = x + 1 < T ? x + 1 : 0, v = (w[o + x] + w[o + e] + w[u + x] + w[u + e]) * tooth, i = (o + x) * 4; d[i] = d[i + 1] = d[i + 2] = d[i] + v + (v > pit ? (v - pit) * deep : v < -pit ? (v + pit) * deep : 0); } }
    z.putImageData(pic, 0, 0); return (grey[kind] = q); };
  /* a paint on this paper, to fill a path with: colour and grain are one tile, so a sheet is ONE fill, however large it is, and nothing has to be laid over it. n: another place of the same roll; x, y: how far the piece has moved, and its grain with it.
     In the approved picture a dot of the roller is 0.55 px large; the chalk is 0.25 px everywhere */
  G.paint = (c, col, kind = 'roll', n = 0, tk = 0.5, x = 0, y = 0) => { const key = kind + col + tk; let p = dyed.get(key); if (!p) { const g = G.paper(kind), q = make(g.width, g.height), z = q.getContext('2d'); z.fillStyle = col; z.fillRect(0, 0, q.width, q.height); z.globalCompositeOperation = 'overlay'; z.globalAlpha = tk; z.drawImage(g, 0, 0); p = c.createPattern(q, 'repeat'); if (dyed.size > 11) dyed.delete(dyed.keys().next().value); dyed.set(key, p); }
    const k = kind === 'roll' ? Math.max(0.28, px(0.55)) : 0.25; p.setTransform(new DOMMatrix([k, 0, 0, k, x + (n * 91) % 256, y + (n * 157) % 512])); return p; };

  /* ---------- sheets ---------- */
  // the corners of an outline, in thousandths of its radius, become a path: straight cuts, each corner rounded a little
  G.cut = (p, V, x, y, rx, ry = rx, k = data.soft) => {
    const n = V.length / 2, at = i => { const j = ((i + n) % n) * 2; return [x + V[j] / 1000 * rx, y + V[j + 1] / 1000 * ry]; };
    for (let i = 0; i < n; i++) { const [a, b, d] = [at(i - 1), at(i), at(i + 1)], s = [lerp(b[0], a[0], k), lerp(b[1], a[1], k)]; i ? p.lineTo(s[0], s[1]) : p.moveTo(s[0], s[1]); p.quadraticCurveTo(b[0], b[1], lerp(b[0], d[0], k), lerp(b[1], d[1], k)); }
    p.closePath(); return p; };
  // an outline for something so many px across
  G.pick = (wide, k = 1) => { const want = clamp(7 + 0.7 * Math.sqrt(wide), 10, 30), n = Object.keys(data.cuts).reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a)), L = data.cuts[n]; return L[k % L.length]; };
  /* one sheet: a hard shadow to the lower left, a lit edge to the upper right, the paper. draw(path, dx, dy) puts its outline into a path.
     paint [colour, how much of it one sees]. 1 is paper, and covers its own shadow. Less is tracing paper: there shadow and edge lie only outside it, or one would see them through it.
     o.lift, o.edge: length of the shadow and width of the edge, in px of the approved picture   o.shine: how much of the lamp the edge catches   o.hole(path, dx, dy): what is cut out   o.under(path): where something else lies on it, so that nobody sees it: not painted   o.kind 'chalk'   o.n: which place of the roll   o.box [l, t, r, b]: it is many outlines that touch */
  G.sheet = (c, draw, [col, a], o = {}) => {
    const d = px(o.lift === undefined ? 3 : o.lift), e = o.edge === 0 ? 0 : Math.max(0.35, px(o.edge || 0.9)), [sr, sg, sb, thin, dense] = data.shade, dark = `rgb(${sr},${sg},${sb})`, all = c.globalAlpha, path = (x, y, p = new Path2D()) => { draw(p, x, y); if (o.hole) o.hole(p, x, y); return p; }, rule = o.hole ? 'evenodd' : 'nonzero', paint = () => G.paint(c, col, o.kind, o.n, o.tk, o.x, o.y), at = v => [LAMP[0] * v, LAMP[1] * v];
    c.save(); c.imageSmoothingEnabled = false; // the grain needs no smoothing: it stays crisp, and costs half
    if (a >= 1) { // paper. Of the shadow only the crescent is painted that looks out, of the paper only what nothing else lies on: painted in full, the three sheets of the eclipse take twice as long
      const many = !!o.box, how = many ? 'nonzero' : 'evenodd', seen = p => { if (o.under && !many) o.under(p); return p; };
      if (d) { c.globalAlpha = all * dense; c.fillStyle = dark; c.fill(many ? path(...at(-d)) : path(...at(-d), path(0, 0)), how); } c.globalAlpha = all; if (e) { c.fillStyle = edgeOf(col, o.shine || 0.24); c.fill(seen(path(...at(e))), how); } c.fillStyle = paint(); c.fill(seen(path(0, 0)), how); c.restore(); return; }
    const whole = path(0, 0), under = [[-d, dark, thin], [e, hex(rgb(col).map((v, i) => lerp(v, [255, 246, 216][i], 0.5))), Math.min(0.9, a * 1.5)]].filter(q => q[0]);
    if (o.box) { const m = c.getTransform(), S = Math.hypot(m.a, m.b) || 1, l = Math.floor(o.box[0] * S) - 9, t = Math.floor(o.box[1] * S) - 9, q = make(Math.ceil(o.box[2] * S) - l + 9, Math.ceil(o.box[3] * S) - t + 9), z = q.getContext('2d'), big = p => { const w = new Path2D(); w.addPath(p, new DOMMatrix([S, 0, 0, S, -l, -t])); return w; };
      for (const [w, fill, al] of under) { z.globalCompositeOperation = 'source-over'; z.clearRect(0, 0, q.width, q.height); z.fillStyle = fill; z.fill(big(path(...at(w)))); z.globalCompositeOperation = 'destination-out'; z.fill(big(whole)); c.save(); c.setTransform(1, 0, 0, 1, m.e, m.f); c.globalAlpha = all * al; c.drawImage(q, l, t); c.restore(); } }
    else { c.save(); const out = path(0, 0); out.rect(-1e4, -1e4, 3e4, 3e4); c.clip(out, 'evenodd'); for (const [w, fill, al] of under) { c.globalAlpha = all * al; c.fillStyle = fill; c.fill(path(...at(w)), rule); } c.restore(); }
    c.globalAlpha = all * a; c.fillStyle = paint(); c.fill(whole, rule); c.restore(); };
  G.rings = (c, name, list, o = {}) => {
    const lie = data.lie[o.lie || 'hang'], paint = typeof name === 'string' ? data.paints[name] : name, f = o.flat || 1, all = Array.isArray(list[0]) ? list : [list], steps = q => (q[4] === undefined ? (o.steps === undefined ? 3 : o.steps) : q[4]);
    for (let i = Math.min(lie.length, paint.length) - 1; i >= 0; i--) { const who = all.filter(q => steps(q) > i); if (!who.length) continue; const [r, x, y] = lie[i], z = r * (o.breathe === undefined ? 1 : 1 + 0.02 * Math.sin(o.breathe - i * 0.9)); // the sheets breathe one after the other
      const box = who.length < 2 ? null : [Math.min(...who.map(q => q[0] - q[2] * 1.2)), Math.min(...who.map(q => q[1] - q[2] * 1.2 * f)), Math.max(...who.map(q => q[0] + q[2] * 1.2)), Math.max(...who.map(q => q[1] + q[2] * 1.35 * f))];
      const [X1, Y1, R1, k1 = 1] = who[0], [ri, xi, yi] = i ? lie[i - 1] : [o.core || 0, 0, 0], under = paint[i][1] < 1 || !ri ? null : p => (i ? G.cut(p, G.pick(2 * R1 * ri, k1 * 5 + i - 1), X1 + xi * R1, Y1 + yi * R1 * f, R1 * ri * 0.94, R1 * ri * 0.94 * f) : (p.moveTo(X1 + R1 * ri, Y1), p.arc(X1, Y1, R1 * ri, 0, 7), p.closePath()));
      G.sheet(c, (p, dx, dy) => { for (const [X, Y, R, k = 1] of who) G.cut(p, G.pick(2 * R * r, k * 5 + i), X + x * R + dx, Y + y * R * f + dy, R * z, R * z * f); }, paint[i], { lift: o.lift || 1.5 + 0.5 * i, edge: o.edge, kind: o.kind, tk: o.tk, n: i + 1, box, under }); } };
  G.sliver = (c, [x, y, l, t, m = 0.5], col, k = 0) => { const a = x - l / 2, u = 0.42 + 0.03 * (k % 5), d = ((k * 7) % 5 - 2) * 0.1 * t, P = [[a, y + d], [a + l * m * 0.55, y - t * u * 0.8], [a + l * m, y - t * u], [a + l * (m + (1 - m) * 0.55), y - t * u * 0.7], [a + l, y - d], [a + l * (m + (1 - m) * 0.42), y + t * u * 0.8], [a + l * m * 0.8, y + t * u], [a + l * m * 0.36, y + t * u * 0.6]], n = P.length;
    c.fillStyle = col; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n; i++) { const b = P[i], e = P[(i + 1) % n]; if (i === 4) c.lineTo(b[0], b[1]); else c.quadraticCurveTo(b[0], b[1], i === 3 || i === n - 1 ? e[0] : (b[0] + e[0]) / 2, i === 3 || i === n - 1 ? e[1] : (b[1] + e[1]) / 2); } c.closePath(); c.fill(); };
  G.bulb = (c, x, y, k = px(0.9)) => { const { ring, bulb } = data.lamp.bulb; c.save(); const all = c.globalAlpha; [ring, bulb].forEach(([r, col, a], i) => { c.globalAlpha = all * a; c.fillStyle = col; c.fill(G.cut(new Path2D(), data.cuts[i ? 14 : 12][i + 1], x, y, r * k)); }); c.restore(); };

  /* ---------- the egg wakes ---------- */
  G.wake = (c, W, H, x, y, t) => { const D = data.wake, far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.06, e = Math.max(0.5, px(1.4)); c.save();
    for (let i = 2; i >= 0; i--) { const r = lerp(D.first * W, far * 1.5, Math.pow(clamp((t - D.late * i) / D.secs), D.power)); if (r * 0.93 > far) continue; const V = G.pick(900, i * 2 + 1), p = new Path2D(); p.rect(-20, -20, W + 40, H + 40); G.cut(p, V, x, y, r);
      c.globalAlpha = D.paint[1]; c.fillStyle = D.paint[0]; c.fill(p, 'evenodd'); c.save(); c.clip(p, 'evenodd'); c.globalAlpha = 0.55; c.fillStyle = D.rim; c.fill(G.cut(new Path2D(), V, x - LAMP[0] * e, y - LAMP[1] * e, r)); c.restore(); } c.restore(); };

  /* ---------- one of the big ones ---------- */
  /* The veil belongs on his parts, once for each, and not on him as a whole: the Moon in his belly would be veiled with him, and his eyes too. So
       const him = CASTPOSE(G.under(sheet, G.veilAt(hours, 'hero'), about), about);      a new one when the hour has moved on a step
       him.draw(c, x, y, size, { ..pose, belly: (c, u) => G.belly(c, u, { image, table, glow, her, stomach: pose.stomach }) });      and nothing else has to be done
     sheet: what CASTPOSE.cut gives. about: his row in things/cast.data.json; its holes say where his eyes are: there the picture lies once more, as it was cut */
  G.under = (sheet, V, about) => { if (V[3] < 0.004) return sheet; const kept = {}; return { ...sheet, get(part, frame) { const key = part + ' ' + frame; if (key in kept) return kept[key]; const q = sheet.get(part, frame); if (!q) return (kept[key] = q); const [s, x, y, w, h, ax, ay] = q, n = make(w, h), z = n.getContext('2d'), hole = /^eye[01]$/.test(part) && about ? about.holes[part[3]][frame] : null;
    z.drawImage(s, x, y, w, h, 0, 0, w, h); G.veil(z, w, h, V); if (hole) { const p = new Path2D(); hole.forEach(([a, b], i) => p[i ? 'lineTo' : 'moveTo'](ax + a * sheet.u, ay + b * sheet.u)); p.closePath(); z.clip(p); z.drawImage(s, x, y, w, h, 0, 0, w, h); } return (kept[key] = [n, 0, 0, w, h, ax, ay]); } }; };
  // for the ending: only his body, and only what is in front of it
  const some = (sheet, yes) => ({ ...sheet, get: (part, frame) => (yes(part) ? sheet.get(part, frame) : null) }); G.back = sheet => some(sheet, part => part === 'body' || part === 'hung'); G.front = sheet => some(sheet, part => !['body', 'hung', 'legs', 'toeL', 'toeR'].includes(part));
  /* the Moon inside him. c stands on his ground, one unit of it is one dot of the screen (as in the hooks of castpose.js). u: dots for one of his units.      image, table: out/light-<d>.webp and out/light.json, d: which density (2)
     kind 'you', or whoever he is just now (js/data.js, BODIES). Where she lies in him stands in data.belly.places: G.place(kind, legs); at and r: from outside, if his own table knows better. As long as the light of a kind has not been
       baked (belly.glow.<kind>), she lies there alone: that is a Moon, and not an error      legs: he hangs, as in the pose of castpose.js: the belly hangs lower then, and she with it
     glow 0 at rest, 1 a breath wider, 2 touched, 3 one sheet, null none      her 0 asleep, 1 one lid half up, null not there      stomach 0 .. 1: he gets wider and the light with him, row by row, as in castpose.js; she stays round
     back(z), front(z): only for the ending, where it lies on top of the dark. They paint, on the same ground, his body and what is in front of it:
       const S = G.under(sheet, G.veilAt('gone', 'hero'), about), part = f => z => CASTPOSE(f(S), about).draw(z, 0, 0, 100 * S.u, pose);      G.belly(c, S.u, { .., back: part(G.back), front: part(G.front) })
     Then what the light falls on comes along, his own belly with its folds, exactly as it was before the dark came, and his hands and his jaw are cut out. Over black alone the light would be khaki. His stomach is empty then */
  const bellies = new Map(), first = (key, f) => { let q = bellies.get(key); if (!q) { if (bellies.size > 15) bellies.delete(bellies.keys().next().value); bellies.set(key, (q = f())); } return q; };
  // a picture out of a sheet, k times as large, smaller by halves so that nothing gets ragged; its (0, 0) on a whole dot
  const cutout = (img, [x, y, w, h, ax, ay], k) => { const ox = Math.ceil(ax * k) + 1, oy = Math.ceil(ay * k) + 1, q = make(Math.ceil((w - ax) * k) + ox + 1, Math.ceil((h - ay) * k) + oy + 1); let s = img, a = x, b = y, l = w, t = h, g = k; const fine = z => { z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; return z; };
    while (g < 0.5) { const n = make(Math.ceil(l / 2), Math.ceil(t / 2)); fine(n.getContext('2d')).drawImage(s, a, b, l, t, 0, 0, l / 2, t / 2); s = n; a = b = 0; l /= 2; t /= 2; g *= 2; } fine(q.getContext('2d')).drawImage(s, a, b, l, t, ox - ax * k, oy - ay * k, w * k, h * k); return [q, ox, oy]; };
  G.place = (kind, legs) => { const p = data.belly.places[kind] || data.belly.places.you; return { at: legs === undefined ? p.at : p.hung, r: p.r }; };
  G.belly = (c, u, { image, table, d = 2, kind = 'you', glow = 0, her = 0, stomach = 0, legs, back, front, ...o }) => {
    const B = data.belly, home = G.place(kind, legs), [mx, my] = o.at || home.at, r = o.r || home.r, full = Math.round(clamp(stomach) * 8) / 8, wide = y => { const t = clamp((y - B.grow.from) / (B.grow.to - B.grow.from)); return 1 + B.grow.by * full * t * t * (3 - 2 * t); }, T = table.things['belly.glow' + (kind === 'you' ? '' : '.' + kind)], M = table.things['belly.moon'], lay = (z, [q, ox, oy], x = 0, y = 0) => z.drawImage(q, Math.round(x) - ox, Math.round(y) - oy), frame = legs === undefined || glow === null ? glow : B.parts.hung;
    const light = () => first(['glow', kind, frame, u, full].join(), () => { const one = cutout(image, T.at[d][frame], u / T.unit / d); if (!full) return one; const [q, ox, oy] = one, most = 1 + B.grow.by, X = Math.ceil(ox * most) + 1, n = make(Math.ceil((q.width - ox) * most) + X + 1, q.height), z = n.getContext('2d'); z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; for (let j = 0; j < q.height; j++) { const k = wide((j - oy) / u); z.drawImage(q, 0, j, q.width, 1, X - ox * k, j, q.width * k, 1); } return [n, X, oy]; });
    const both = z => { if (glow !== null && T && T.at[d][frame]) lay(z, light()); if (her !== null) lay(z, first(['her', her, u, r].join(), () => cutout(image, M.at[d][her], u * r / 100 / M.unit / d)), mx * u * wide(my), my * u); };
    if (!back) return both(c); const w = Math.ceil(u * 160), h = Math.ceil(u * 130), apart = f => { const q = make(w * 2, h + Math.ceil(u * 60)), z = q.getContext('2d'); z.translate(w, h); f(z); z.setTransform(1, 0, 0, 1, 0, 0); return [q, z]; }, cut = (z, how, q) => { z.globalCompositeOperation = how; z.drawImage(q[0], 0, 0); };
    const [q, z] = apart(k => { back(k); both(k); }); cut(z, 'destination-in', apart(k => { for (let i = 0; i < 8; i++) both(k); })); cut(z, 'destination-out', apart(front)); c.drawImage(q, -w, -h); }; // (eight times over itself: as an outline it has to be solid)

  /* ---------- the end ---------- */
  // her three sheets, or two: paper, not tracing paper, like those of the approved sky. She has to lie on them: under her there is a hole. papers: from the inside to the outside; without them the three of the eclipse
  G.hers = (c, x, y, R, t = 0, steps = 3, papers = data.hers) => G.rings(c, papers.map(p => [p, 1]), [x, y, R, 1], { lie: 'her', steps, breathe: t * 1.3, lift: 3.4, core: 0.9 });
  // forty-six strips of chalk paper, the longest undermost. Each slides out and in as it is, and its grain with it
  G.rays = (c, x, y, R, t = 0) => { const { list, order, paints, slide } = data.rays; for (const i of order) { const [a, reach, w, slip, col] = list[i], C = Math.cos(a * DEG), S = Math.sin(a * DEG), out = slide * (0.5 + 0.5 * Math.sin(t * 0.5 + a * 1.7 + reach * 9)), X = x + C * out * R, Y = y + S * out * R, m = 1 + (reach - 1) * 0.42;
    const P = [[0.78, -w * 0.5], [1, -w * 0.55], [m, -w * 0.34 + slip * 0.35], [reach, slip], [m, w * 0.36 + slip * 0.3], [1, w * 0.5], [0.78, w * 0.5]].map(([p, q]) => [X + (p * C - q * S) * R, Y + (p * S + q * C) * R]); G.sheet(c, (p, dx, dy) => { P.forEach((q, j) => (j ? p.lineTo(q[0] + dx, q[1] + dy) : p.moveTo(q[0] + dx, q[1] + dy))); p.closePath(); }, [paints[col], 1], { lift: 2, edge: 0.8, shine: 0.5, kind: 'chalk', n: i, x: X, y: Y }); } };
  // t: seconds since the hiccup. Gives back how far his mouth is open just then
  // pond: 1 when it has not got dark. Then it is not painted paper, or the pond would be gone for 0.8 s, but tracing paper: her own four sheets, one after the other, and they leave from the outside
  G.hic = (c, x, y, R, t, pond) => { const D = data.hic, now = l => l.reduce((v, q) => (t >= q[0] ? q[1] : v), l[0][1]); if (pond) { G.rings(c, D.pond.paint, [x, y, R, D.pond.cut], { lie: D.pond.lie, steps: now(D.pond.steps) }); return now(D.mouth); } const on = now(D.steps), cut = (i, p, dx = 0, dy = 0, k = 1) => { const [r, , , u, v] = D.cuts[i]; G.cut(p, G.pick(2 * R * r, i * 2 + 1), x + u * R + dx, y + v * R + dy, r * R * k); };
    if (on) for (let i = 2; i >= 0; i--) if (on[i]) G.sheet(c, (p, dx, dy) => cut(i, p, dx, dy), [D.papers[i], 1], { lift: 3.4, kind: D.kind, tk: D.tk, n: i + 4, hole: i && !on[i - 1] ? (p, dx, dy) => cut(i - 1, p, dx, dy) : null, under: i && on[i - 1] && (i < 2 || on[i - 2]) ? p => cut(i - 1, p, 0, 0, 0.94) : null }); // (through a hole one sees the sheet behind)
    return now(D.mouth); };
  // she moves so slowly that twelve pictures a second are enough. G.film('eclipse', c, W, H, t, z => ..) paints one on a canvas of its own when it is time and lays it down again in between: a fifth of the work, and nobody sees it
  const films = {}; G.film = (name, c, W, H, t, paint, often = 12) => { const m = c.getTransform(), S = Math.hypot(m.a, m.b) || 1, w = Math.round(W * S), h = Math.round(H * S), n = Math.floor(t * often); let q = films[name]; if (!q || q.width !== w || q.height !== h) q = films[name] = Object.assign(make(w, h), { shown: null }); if (q.shown !== n) { q.shown = n; const z = q.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, w, h); z.setTransform(S, 0, 0, S, 0, 0); paint(z, n / often); } c.drawImage(q, 0, 0, W, H); };
  G.ready = c => { for (const [list, kind] of [[data.hers, 'roll'], [data.hic.papers, data.hic.kind], [data.rays.paints, 'chalk']]) for (const p of list) G.paint(c, p, kind); };
  G.forget = () => { dyed.clear(); bellies.clear(); for (const n in films) delete films[n]; };
  return G; };
})(typeof self !== 'undefined' ? self : globalThis);
