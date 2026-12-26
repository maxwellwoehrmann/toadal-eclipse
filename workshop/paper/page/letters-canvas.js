/* How a letter lies on the pond. For the engine: V.text = TE.cut.text takes the place of pop1() (js/scene.js). Same order of arguments, and it still understands the old ones: '#ffe27a' is gold,
   '#fff6d6' cream and so on, and an edge of 0 means no shadow; so the seven files that call V.text can stay as they are. No outline any more. (TE.letters is taken: that is the fly's post.)
     TE.cut.ground = { light, W, H, hz, moon: [x, y, r] }          once a frame: what the pond is made of just now. Then every line finds its own paper (see WHICH PAPER)
     TE.cut.text(c, x, y, 'toads ×2', 44, 'gold')                 middle of the line at x, its foot at y, letters 44 px (a figure is 0.8 of that high)
     TE.cut.text(c, x, y, '+38', 10, 'palegreen', { keep: p })    keep: any object that lives as long as the number does. It stays of one paper then while it rises, and does not change its mind on the way
     TE.cut.text(c, x, y, 'KEX', 84, 'cream', { pale: 0 })        pale: 0 light paper, 1 dark paper, whatever lies behind it. For everything that is painted on a canvas of its own first
   What it does: a dark copy to the lower left, from 16 px on a pale one half a px to the upper right, the letter, and from 30 px on the grain of the paper (out/letters-paper.webp, 160 dots = 80 css px). Never a stroke.
   For words that slam in, shrink or fly away: paint them ONCE at their largest size on a canvas of their own and move that. only: 'shade' or 'face' paints one half of it, for words whose parts may touch: all the shadows first, then all the letters.
   Nothing here gets paler: TE.cut.size(k) says how large a number is at k = 0 .. 1 of its life, and it leaves by getting smaller. If somebody does set globalAlpha, the line is painted aside and laid down as one flat picture, or one would see the dark copy through the letter. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}), FONT = '"Bagel Fat One","Baloo 2",sans-serif';
  // the same eight papers twice: for dark ground (evening, night, deep water) and for pale ground (the sky by day, the Moon, ice, sand). [letter, its cut edge, how dark its shadow is if not .3]. Three have another one for pale ground under 17 px: a browner gold, a deeper green and blue, or the smallest cannot be read
  const INK = {
    cream: [['#efdfae', '#f8f0d9'], ['#14313a', '#aeb7b8']], // the count, your own catches, names, the title
    straw: [['#d8c27c', '#eee2c4'], ['#1f4752', '#aebbbd']], // so many a second
    gold: [['#efb137', '#f8dcaa'], ['#b5740c', '#e6cfa4', 0.42], ['#a35c0c', '#d9bba8']], // large, lucky, royal, a landmark
    mint: [['#c0dba2', '#e2eed4'], ['#2c6440', '#b1c3b6']], // sat still, +1, rising, a prize's second line
    orange: [['#e88f45', '#f5cdaf'], ['#ad4619', '#ddb6a9']], // while the tongue is hot
    palegreen: [['#d3e2c2', '#ebf1e3'], ['#3f6853', '#b6c5bc'], ['#29513f', '#b6c5bc']], // what the others catch
    steel: [['#a5bdd0', '#d6dfe9'], ['#3b5877', '#b5bfca'], ['#2b4766', '#b5bfca']], // the robot
    paleblue: [['#b5d9e2', '#ddedf1'], ['#1e5f7b', '#aec1cc']] }; // out of the ice
  const SHADE = ['rgba(6,18,24,.6)', 'rgba(16,44,54,.3)'], part = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))),
    lift = z => Math.min(4, 1 + z * 0.0275), // how long the shadow is, in css px: 1.3 at 10 px, 2.2 at 44, 3 at 70
    rim = z => 0.55 * part(z, 16, 32), // the pale copy: none below 16 px, there it would fill the gaps between the letters
    wide = z => 0.035 * part(z, 30, 12); // and small letters stand a little wider apart, in em. To know how long a word is, ask width()
  const OLD = { '#fff6d6': 'cream', '#fffdf0': 'cream', '#ffe27a': 'gold', '#d6f7c0': 'mint', '#dff2d8': 'palegreen', '#ffd36b': 'orange', '#dbe8ee': 'steel', '#d8f4ff': 'paleblue' }; // the colours the game has asked for so far
  const inkOf = (ink, n, z = 99) => { const l = INK[ink] || INK[OLD[ink]]; return !l ? [ink, ink] : n && z < 17 && l[2] ? l[2] : l[n]; }, shadeOf = (n, q) => (n && q[2] ? `rgba(16,44,54,${q[2]})` : SHADE[n]);
  // the second cut of a letter, for figures that stand alone in a cell: the same one twice running is never the same piece of paper. other('0')
  const other = ch => (/^[a-zA-Z0-9]$/.test(ch) ? String.fromCharCode(0xe000 + ch.charCodeAt(0)) : ch);

  /* ---------- WHICH PAPER ----------
     Whoever writes does not look at the clock but at what lies behind the line: noon has a pale sky, dawn a strip of sand on the water, the frozen lake is pale at midnight.
     ground: { light, W, H, hz, moon }. light: the hour's list out of things/light.data.json as G.between() mixes it (or that of any other pond: sky, far, near, water; rings and sheets if it has them); W, H, hz in css px, hz the horizon;
     moon [x, y, r], or null when she is not there; shore, how far below the horizon the water begins (0.022 of W, there the meadow ends). behind(x, y), if the engine knows better than the tables below which sheet lies where: a paint, or a list of paints.
     A line that lies on something else, a badge, a toad: text(.., { on: '#98a942' }) */
  const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)), at = (h, i) => parseInt(h.slice(i, i + 2), 16);
  let known = new Map(); const bright = h => { let v = known.get(h); if (v === undefined) { if (known.size > 600) known = new Map(); known.set(h, (v = /^#[0-9a-f]{6}$/i.test(h) ? 0.2126 * lin(at(h, 1)) + 0.7152 * lin(at(h, 3)) + 0.0722 * lin(at(h, 5)) : 0.5)); } return v; };
  const apart = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), ink = paint => bright(paint) > bright('#54888f'); // ink(paint): the count and the line under it are of ink as long as light.sky[0] says so, exactly as parcel light has it
  const mid = (a, b) => '#' + [1, 3, 5].map(i => Math.round((at(a, i) + at(b, i)) / 2).toString(16).padStart(2, '0')).join(''), lists = new WeakMap(); // a pond with three sheets of sky or water gets the two in between
  const listOf = l => { let q = lists.get(l); if (!q) { const s = l.sky, w = l.water; lists.set(l, (q = { rings: l.rings || [s[0], mid(s[0], s[1]), s[1], s[2], s[2]], sheets: l.sheets || [w[0], mid(w[0], w[1]), w[1], mid(w[1], w[2]), w[2]], far: l.mid ? [l.far, l.mid] : l.far, near: l.near, moon: l.moon || '#f3e4b2' })); } return q; };
  const RINGS = [[0.238, -0.155, 1.357, 1.31], [0.595, -0.369, 2.214, 2.119], [1, 1, 3.94, 5.12], [1.286, -0.69, 5.38, 5.05]], // the sheets of the sky round her, the nearest first, in parts of her radius: middle, half width, half height (kit/cut/pond.js)
    EDGES = [[0.111, 0.089], [0.272, 0.217], [0.494, 0.267], [0.772, 0.167]]; // where the next sheet of the water begins, in parts of the water's height: on the left, and how much lower on the right, under her
  function behind(x, y, g) {
    if (g.behind) return g.behind(x, y); const { W, H, hz, moon, shore = W * 0.022 } = g, l = listOf(g.light), d = y - hz;
    if (d > shore) { const v = d / (H - hz), u = x / W, q = part(u, 0.512, 0.869), dip = q * q * (3 - 2 * q) * (u > 0.905 ? 1 - (u - 0.905) * 2.1 : 1); return l.sheets[EDGES.filter(([a, b]) => v > a + b * dip).length]; }
    if (d > -W * 0.04) return l.near; if (d > -W * 0.11) return l.far; if (!moon) return l.rings[0]; // far: the hills and the trees before them, both
    const i = RINGS.findIndex(([a, b, rx, ry]) => (((x - moon[0]) / moon[2] - a) / rx) ** 2 + (((y - moon[1]) / moon[2] - b) / ry) ** 2 < 1); return l.rings[i < 0 ? 0 : 4 - i]; }
  // how well both papers can be read on these paints. A line is as good as its worst letter
  const worst = (paints, name, z) => [0, 1].map(n => { const v = bright(inkOf(name, n, z)[0]); return paints.reduce((m, p) => Math.min(m, apart(v, bright(p))), 99); });
  // a light letter has a dark copy under it, and that is worth a sixth: so cream turns to ink just where the count does, and gold a little later, for on middling blue it is the light gold that shines
  const darker = ([a, b], z) => (b > a * (z < 16 ? 1 : 1.16) ? 1 : 0);
  // everything that lies behind a line from x0 to x0 + w, without the Moon
  function under(g, x0, w, y, z) { const l = [], n = Math.max(2, Math.min(9, Math.round(w / z))), m = g.moon; for (let i = 0; i < n * 2; i++) { const x = x0 + (w * ((i >> 1) + 0.5)) / n, u = y - z * (i & 1 ? 0.6 : 0.12); if (!m || Math.hypot(x - m[0], u - m[1]) >= m[2]) l.push(...[].concat(behind(x, u, g))); } return l; }
  const tiny = (g, y, z) => z < 16 && ink(listOf(g.light).rings[0]) && y < g.hz + g.H * 0.25; // the smallest by day: dark down to a quarter of the pond below the horizon
  // 1 if a line reads better from dark paper
  const ask = (g, x0, w, y, z, name) => (tiny(g, y, z) ? 1 : darker(worst(under(g, x0, w, y, z), name, z), z));
  // pale(ground, x, y, z, ink, w): the same question from outside, for what is painted on a canvas of its own: middle of the line, its foot, size, paper, how long. (Three numbers are the old rule by the clock: y, day 0 .. 1, how far down)
  const pale = (g, x, y, z = 30, name = 'cream', w = z * 2) => (typeof g === 'number' ? (x > 0.45 && g < y ? 1 : 0) : ask(g, x - w / 2, w, y, z, name));

  /* ---------- letter by letter ----------
     Where the Moon lies behind a line, nobody cuts a letter along her rim: each one is whole. More than a third of it on her: dark paper, or else what the rest of the line is of.
     And where neither paper can be read from one end to the other (out of the evening sky into the light round her) every letter looks for itself, but only if the worst of them gains by half: a patchy word is hard to read as well */
  const twins = l => { const q = []; l.forEach((ch, i) => { const two = other(ch); let a = ch; if (two !== ch) for (let d = 1; d < 4; d++) { const b = q[i - d]; if (!b || b === two || /\s/.test(b)) break; if (b === ch) { a = two; break; } } q.push(a); }); return q; }; // the font does this by itself (calt); a line that is painted in pieces has to be told
  // [sign, where it begins, how wide]. The font measures, so the letters stand where they stand in one piece
  const lay = (c, words, x0) => { const l = [...words], cuts = twins(l); let s = ''; return l.map((ch, i) => { s += ch; const w = c.measureText(ch).width; return [cuts[i], x0 + c.measureText(s).width - w, w]; }); };
  // how much of a letter lies on her. All have boxes of one height, or an i would turn dark by itself among its neighbours
  const share = ([, x, w], y, z, [mx, my, r]) => { let n = 0; for (let i = 0; i < 36; i++) if (Math.hypot(x + (w * ((i % 6) + 0.5)) / 6 - mx, y - (z * 0.75 * (Math.floor(i / 6) + 0.5)) / 6 - my) < r) n++; return n / 36; };
  const near = (x0, w, y, z, [mx, my, r]) => Math.hypot(Math.max(x0 - mx, 0, mx - x0 - w), Math.max(y - z - my, 0, my - y - z * 0.3)) < r;
  // 0: light paper, 1: dark paper, or a list with a 0 or 1 for every sign
  function papers(c, x0, w, x, y, words, z, name, o) {
    if (Array.isArray(o.pale)) return o.pale; if (o.pale) return 1; if (o.on) return darker(worst([o.on], name, z), z);
    const g = o.ground || (o.lift === 0 || o.pale !== undefined || o.moon ? null : TE.cut.ground), moon = o.moon || (g && g.moon); if ((!g && !moon) || !INK[INK[name] ? name : OLD[name]]) return 0;
    const k = o.keep && o.keep._cut; if (k && k[0] === words.length && k[1] === name && Math.hypot(x - k[2], y - k[3]) < 3 * z) return k[4];
    const her = moon && near(x0, w, y, z, moon), split = f => { let last = 0; const l = lay(c, words, x0).map(q => (last = /\s/.test(q[0]) ? last : her && share(q, y, z, moon) > 1 / 3 ? 1 : f(q))); return !l.includes(1) ? 0 : !l.includes(0) ? 1 : l; }; let n = 0;
    if (g && o.pale === undefined && !(n = tiny(g, y, z) ? 1 : 0)) { const q = worst(under(g, x0, w, y, z), name, z), best = Math.max(...q); n = darker(q, z);
      if (best < 2.2) { let least = 99; const l = split(r => { const v = worst([].concat(behind(r[1] + r[2] / 2, y - z * 0.3, g)), name, z), i = darker(v, z); least = Math.min(least, v[i]); return i; }); if (Array.isArray(l) && least > best * 1.5) n = l; } }
    if (her && n === 0) n = split(() => 0);
    if (o.keep) o.keep._cut = [words.length, name, x, y, n]; return n; }

  let paper = null, aside = null; // paper: set it once, TE.cut.paper = picture
  const pattern = {}; // made once
  function text(c, x, y, words, z, name = 'cream', o = {}) {
    if (typeof o !== 'object') o = o ? {} : { lift: 0 }; words = String(words); if (!(z > 3) || !words) return; const see = c.globalAlpha; if (see < 0.004) return;
    c.font = `${z}px ${FONT}`; c.letterSpacing = (wide(z) * z).toFixed(2) + 'px'; const align = o.align || 'center', free = o.pale !== undefined && !o.moon && !Array.isArray(o.pale), w = free ? 0 : c.measureText(words).width, x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    const n = papers(c, x0, w, x, y, words, z, name, o); if (see < 0.996 && !o.only) { const long = c.measureText(words).width, l = align === 'left' ? x : align === 'right' ? x - long : x - long / 2; return asOne(c, l - z / 2, y - z * 1.2, long + z, z * 1.7, q => text(q, x, y, words, z, name, { align, pale: n, lift: o.lift, plain: o.plain })); } const rows = typeof n === 'number' ? [[words, x, n]] : lay(c, words, x0).reduce((l, [ch, u], i) => { const b = l[l.length - 1]; if (b && b[2] === n[i]) b[0] += ch; else l.push([ch, u, n[i] ? 1 : 0]); return l; }, []);
    c.textAlign = typeof n === 'number' ? align : 'left'; const l = o.lift === undefined ? lift(z) : o.lift, e = rim(z);
    if (l && o.only !== 'face') for (const [s, u, i] of rows) { c.fillStyle = shadeOf(i, inkOf(name, i, z)); c.fillText(s, u - l * 0.68, y + l * 0.73); } // first all the shadows
    if (o.only !== 'shade') { if ((l || o.only) && e) for (const [s, u, i] of rows) { c.fillStyle = inkOf(name, i, z)[1]; c.fillText(s, u + e, y - e * 1.07); }
      for (const [s, u, i] of rows) { c.fillStyle = inkOf(name, i, z)[0]; c.fillText(s, u, y); }
      if (TE.cut.paper && z >= 30 && !o.plain) { if (paper !== TE.cut.paper) { paper = TE.cut.paper; delete pattern.p; } const p = pattern.p || (pattern.p = c.createPattern(paper, 'repeat')); p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, x, y])); const a = c.globalAlpha, op = c.globalCompositeOperation; c.globalCompositeOperation = 'overlay'; c.globalAlpha = a * 0.6; c.fillStyle = p; for (const [s, u] of rows) c.fillText(s, u, y); c.globalAlpha = a; c.globalCompositeOperation = op; } }
    c.letterSpacing = '0px'; // what others write on this canvas is not to be spaced
  }
  // whoever paints see-through gets ONE flat picture that is see-through: paint(q) is done aside, on a canvas of its own, for the box l, t, w, h
  function asOne(c, l, t, w, h, paint) {
    const see = c.globalAlpha, m = c.getTransform(), k = Math.hypot(m.a, m.b) || 1, W = Math.ceil(w * k), H = Math.ceil(h * k); if (!aside) aside = document.createElement('canvas');
    if (aside.width < W || aside.height < H) { aside.width = Math.max(aside.width, W); aside.height = Math.max(aside.height, H); } const q = aside.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W + 2, H + 2); q.setTransform(k, 0, 0, k, -l * k, -t * k); // two dots more, or what lay there before looks in at the edge
    paint(q); c.letterSpacing = '0px'; c.globalAlpha = see; c.drawImage(aside, 0, 0, W, H, l, t, W / k, H / k); }
  // how wide it will be, in css px
  const width = (c, words, z) => { c.font = `${z}px ${FONT}`; c.letterSpacing = (wide(z) * z).toFixed(2) + 'px'; const w = c.measureText(words).width; c.letterSpacing = '0px'; return w; };
  // how large a number is at k = 0 .. 1 of its life: it springs in, hangs, and leaves by getting smaller. Never paler: a letter one can look through is not of paper, and the dark copy would show
  const size = k => (k < 0.12 ? 0.6 + (k / 0.12) * 0.5 : k < 0.32 ? 1.1 - (k - 0.12) * 0.5 : k < 0.82 ? 1 : Math.max(0, 1 - ((k - 0.82) / 0.18) ** 2));
  /* The Big Croak lies BESIDE the Moon, whole, all of one paper; she sleeps through it. q { z, x, y } as layout() in js/powers.js finds it, moon [x, y, r] or nothing. BREKEKEKEX is LONGEST em long.
     Gives back { z, x, y, sum }: the first line at y, the second 1.17 z lower, the sum at sum */
  const LONGEST = 5.33, beside = ({ z, x, y }, moon) => { if (moon) { z = Math.min(z, (moon[0] - moon[2] - 14) / LONGEST); x = Math.min(x, moon[0] - moon[2] - 8 - (LONGEST * z) / 2); } return { z, x, y, sum: y + 2.66 * z }; };

  /* The baked words (out/letters-1.webp, letters-2.webp) come without grain, or the press would leave stains on them. grain(sheet, 1 or 2) lays it over once, after loading, and gives back a canvas
     that is used like the sheet. ink: in another paper, e.g. grain(sheet, 2, 'gold') for the count in gold, grain(sheet, 2, 'cream', 1) for the count by day */
  function grain(sheet, density, name, onPale) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'), all = (op, a, fill) => { c.globalCompositeOperation = op; c.globalAlpha = a; c.fillStyle = fill; c.fillRect(0, 0, cv.width, cv.height); }; cv.width = sheet.width; cv.height = sheet.height;
    for (let i = 0; i < 7; i++) c.drawImage(sheet, 0, 0); // seven times over itself, until the shadow is as solid as the letter; or it would soak up the grey of the tile. The last line cuts it back to what it was
    if (name && (name !== 'cream' || onPale)) { const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = hex(INK.cream[0][0]), b = hex(inkOf(name, onPale ? 1 : 0)[0]); all('multiply', 1, `rgb(${b.map((v, i) => Math.min(255, Math.round((v / a[i]) * 255))).join()})`); }
    if (TE.cut.paper) { const p = c.createPattern(TE.cut.paper, 'repeat'); p.setTransform(new DOMMatrix([density / 2, 0, 0, density / 2, 0, 0])); all('overlay', 0.6, p); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(sheet, 0, 0); c.globalCompositeOperation = 'source-over'; return cv; }

  /* The title, letter by letter, as it lies in the picture title.sign: [sign, x, y, turn, size], a figure is 100, (0, 0) the middle of its line. DOT is where the Moon sits on the i. Written by letters-tools/titlelist.js */
  const TITLE = [['T', -367.5, 11.2, -5.6, 1.06], ['o', -312.8, 8.8, 0.6, 1], ['a', -249.8, 3.9, -2.5, 1], ['d', -189.8, 3.8, 0.7, 1], ['\ue061', -125.8, 0.2, 0.3, 1], ['l', -63.8, 0.9, -1.2, 1], ['E', 2, 0, 0.8, 1.06], ['c', 61.7, 1.9, 0.1, 1], ['\ue06c', 114.7, 0.4, 1.6, 1], ['\u0131', 148.7, 3.1, 0.1, 1], ['p', 181.7, 3.9, 2.8, 1], ['s', 246.7, 8.3, -0.5, 1], ['e', 302.7, 10.2, 3.2, 1]], DOT = [166.3, -87.8], LONG = 741;
  // title(c, x, y, long, { ink, moon, only, pale }): long css px from end to end. moon(c, x, y, r) paints the dot: lay title.dot.moon there, and title.dot.eaten over it when she is gone. only: how many letters have landed yet
  function title(c, x, y, long, o = {}) {
    if (c.globalAlpha < 0.004) return; if (c.globalAlpha < 0.996) return asOne(c, x - long * 0.56, y - long * 0.2, long * 1.12, long * 0.3, q => title(q, x, y, long, o));
    const k = long / LONG, l = o.lift === undefined ? lift(125 * k) * 1.1 : o.lift; c.save(); c.translate(x, y);
    for (const only of l ? ['shade', 'face'] : ['face']) TITLE.forEach(([ch, a, b, turn, s], i) => { if (o.only !== undefined && i >= o.only) return; c.save(); c.translate(a * k, b * k); c.rotate((turn * Math.PI) / 180); text(c, 0, 0, ch, 125 * k * s, o.ink || 'cream', { align: 'left', lift: l, pale: o.pale || 0, only }); c.restore(); });
    if (o.moon) o.moon(c, DOT[0] * k, DOT[1] * k, 15.2 * k); c.restore(); }

  TE.cut = { text, width, size, title, beside, grain, other, pale, ink, behind, lift, rim, wide, INK, SHADE, FONT, paper: null, ground: null };
})(typeof window !== 'undefined' ? window : globalThis);
