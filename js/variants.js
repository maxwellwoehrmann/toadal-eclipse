/* Toadal Eclipse: what the rare ones look like.
   A rare's genes (X.GENOME in rares.js) become a look like those in toads.js, under a name of its own, so everything that can draw a toad can
   draw a rare: drawToad(c, TE.variants.look(r), x, y, size, pose, ...).
     look(r, o)    the name to draw this rare by. o.kind: as one of that kind (whoever it is in charge of wears its colours). o.army: a plain
                   soldier, without what is special about its build.
     dress(kind)   the name to draw anybody of that kind in the pond by, just now.
     of(q)         the same for one of the toads in the pond, you included. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { mix, hexToRgb } = TE.draw,
    LOOKS = TE.toads.LOOKS;
  const G = () => TE.game,
    made = new Map();
  const hex = v => '#' + v.map(q => Math.max(0, Math.min(255, Math.round(q))).toString(16).padStart(2, '0')).join('');
  // Colours by how light they are, how strong, and which: OKLCH, so that a dark red and a light red are the same red.
  const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
    gam = v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  function toLch(h) {
    const [r, g, b] = hexToRgb(h).map(lin),
      l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b),
      L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI];
  }
  function fromLch([L, C, H]) {
    const A = C * Math.cos((H * Math.PI) / 180),
      B = C * Math.sin((H * Math.PI) / 180),
      l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3),
      m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3),
      s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
    return hex([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => gam(Math.max(0, v))));
  }
  // What each colour form does to a colour.
  const FORM = {
    dusky: ([L, C, H]) => [L * 0.6, C * 0.7, H],
    pale: ([L, C, H]) => [L + (0.93 - L) * 0.45, C * 0.7, H],
    brick: ([L, C]) => [L * 0.92, Math.max(C, 0.1), 38],
    golden: ([L, C]) => [L + (0.88 - L) * 0.4, Math.max(C, 0.12), 88],
    slate: ([L, C, H]) => [L, C * 0.15, H],
    blue: ([L, C]) => [L * 0.95, Math.max(0.06, C * 0.75), 245],
    pied: v => v,
    ghost: ([L]) => [0.72 + L * 0.27, 0.012, 90],
    albino: ([L, C]) => [0.68 + L * 0.27, Math.max(0.05, C * 0.5), 92]
  };
  const IRIS = { copper: '#c4622d', silver: '#cfd6d4', red: '#d8322f', black: '#1b1a1a', ringed: '#58b7d6' },
    SKIN = ['skin', 'dark', 'light', 'wart', 'blotch', 'hand'],
    THROAT = { throat: '#f2cf4a', lips: '#fbf7e6' };
  const paint = (h, id, k) => (h && h[0] === '#' && FORM[id] ? mix(h, fromLch(FORM[id](toLch(h))), k) : h);

  function look(r, o = {}) {
    const kind = o.kind || r.k,
      name = ['r', r.u, kind, o.army ? 'a' : ''].join('.');
    if (made.get(name) === r.l && LOOKS[name]) return name;
    const B = LOOKS[kind],
      s = TE.rares.shown(r.l),
      L = { ...B, eye: { ...B.eye }, base: kind, genes: s, army: !!o.army };
    if (s.c.k) {
      for (const f of SKIN) L[f] = paint(B[f], s.c.id, s.c.k);
      if (s.c.id === 'albino' || s.c.id === 'ghost' || s.c.id === 'pale') L.belly = paint(B.belly, 'ghost', s.c.k * 0.6);
      if (s.c.id === 'albino') L.eye.iris = mix(B.eye.iris, '#e8718a', s.c.k);
      if (s.c.id === 'ghost') L.eye.iris = mix(B.eye.iris, '#22201f', s.c.k);
    }
    if (s.e.k && IRIS[s.e.id] && s.c.id !== 'albino') L.eye.iris = mix(L.eye.iris, IRIS[s.e.id], s.e.k);
    if (s.a.id === 'throat') L.throat = mix(B.throat || B.belly, THROAT.throat, s.a.k);
    if (s.a.id === 'hands') L.hand = mix(B.hand || L.dark, '#e2572f', s.a.k);
    LOOKS[name] = L;
    made.set(name, r.l);
    return name;
  }
  function dress(kind) {
    const g = G(),
      u = g && g.derived.dress && g.derived.dress[kind],
      r = u && g.rares.of(u);
    return r ? look(r, { kind, army: true }) : kind;
  }
  function me() {
    const g = G(),
      r = g && g.state.me && g.rares.of(g.state.me);
    return r ? look(r) : '';
  }
  const of = q => (q.rare ? look(q.rare) : q.hero ? me() || q.id : dress(q.id));

  TE.variants = { look, dress, of, me, toLch, fromLch, paint };
})(typeof window !== 'undefined' ? window : globalThis);
