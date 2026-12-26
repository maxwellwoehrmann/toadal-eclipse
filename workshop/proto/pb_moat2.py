p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
a=s.index("  /* ---------- the castle moat"); b=s.index("  TE._b = {")
moat=r'''  /* ---------- the castle moat: there is a princess, and she is holding you slightly too tightly ---------- */
  // Her window, 1 wide, with (0,0) in the middle of the sill.
  function princess(c, glow, ink) {
    const arch = k => { c.beginPath(); c.moveTo(-.5 * k, 0); c.lineTo(-.5 * k, -.98); c.arc(0, -.98, .5 * k, Math.PI, 0); c.lineTo(.5 * k, 0); c.closePath(); };
    arch(1.28); c.fillStyle = ink; c.fill(); arch(1); c.fillStyle = glow; c.fill(); c.save(); c.clip();
    curve(c, [[-.02, -1.03], [.13, -.9], [.1, -.62], [-.12, -.42], [-.3, -.12], [-.5, -.1], [-.36, -.5], [-.22, -.9]], ink);                       // hair
    curve(c, [[-.06, -.98], [.12, -.98], [.18, -.84], [.24, -.76], [.17, -.73], [.13, -.62], [0, -.58], [-.12, -.74]], ink);                    // face, looking out
    curve(c, [[-.06, -.62], [.08, -.62], [.14, -.44], [.2, -.2], [.3, .1], [-.42, .1], [-.3, -.28], [-.18, -.46]], ink);                        // dress
    poly(c, [[-.17, -.95], [-.24, -1.2], [-.1, -1.08], [-.02, -1.26], [.06, -1.1], [.19, -1.2], [.15, -.96]], ink);
    dot(c, .26, -.32, .12, .2, '#7f9a3e'); for (const d of [-1, 1]) { line(c, [[.26 + d * .05, -.18], [.26 + d * .11, -.06], [.26 + d * .07, .04]], .07, '#7f9a3e'); dot(c, .26 + d * .11, -.6, .075, .075, '#9cb84f'); }
    dot(c, .26, -.5, .2, .125, '#9cb84f'); for (const d of [-1, 1]) dot(c, .26 + d * .11, -.61, .035, .035, ink); line(c, [[-.16, -.34], [.06, -.27], [.38, -.33]], .12, ink); c.restore();
    c.fillStyle = mix(ink, glow, .35); c.fillRect(-.68, -.02, 1.36, .13);
  }
  // Where the last one landed. In the old version of the story she does not kiss him, she throws him at the wall.
  function splat(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(.35); dot(c, 0, 0, .2, .27, col); dot(c, 0, -.3, .2, .15, col); for (const d of [-1, 1]) { dot(c, d * .13, -.42, .075, .075, col); line(c, [[d * .12, -.12], [d * .36, -.2], [d * .42, -.46]], .09, col); line(c, [[d * .12, .16], [d * .4, .12], [d * .36, .42], [d * .5, .5]], .1, col); }
    for (const [a, l] of [[-1.1, .5], [.5, .42], [2.5, .5], [-2.3, .4]]) line(c, [[Math.cos(a) * .52, Math.sin(a) * .52], [Math.cos(a + .14) * (.52 + l * .5), Math.sin(a + .14) * (.52 + l * .5)], [Math.cos(a) * (.52 + l), Math.sin(a) * (.52 + l)]], .035, col); c.restore();
  }
  function stoneOf(L) { return { stone: tone(L, '#cbc1dc', '#c08aa6', '#4c4a89'), lit: tone(L, '#f4eaec', '#f7c09c', '#7d7bb8'), dark: tone(L, '#a196c0', '#85608f', '#35346d'), roof: tone(L, '#5c6db3', '#4c3c84', '#232259'), roofLit: tone(L, '#8a9ad6', '#8a62a4', '#45468f'), glow: tone(L, '#fbe3a4', '#ffd779', '#ffdc84'), ink: tone(L, '#4a3a6e', '#3a2356', '#1c1440') }; }
  // The castle, in units of u, with (0,0) where its middle meets the water.
  function castle(c, L) {
    const { stone, lit, dark, roof, roofLit, glow, ink } = stoneOf(L), haze = k => col => mix(col, L.sky[1], k), box = (x0, y0, x1, y1, col) => { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); };
    const drum = (x, wd, top, f = q => q) => { box(x - wd / 2, top, x + wd / 2, 0, f(stone)); box(x - wd / 2, top, x - wd * .24, 0, f(dark)); box(x + wd * .18, top, x + wd / 2, 0, f(lit)); };
    const cone = (x, hw, y, ht, f = q => q) => {
      c.beginPath(); c.moveTo(x, y - ht); c.quadraticCurveTo(x + hw * .3, y - ht * .3, x + hw, y); c.quadraticCurveTo(x, y + hw * .3, x - hw, y); c.quadraticCurveTo(x - hw * .3, y - ht * .3, x, y - ht); c.fillStyle = f(roof); c.fill();
      c.beginPath(); c.moveTo(x, y - ht); c.quadraticCurveTo(x + hw * .3, y - ht * .3, x + hw, y); c.quadraticCurveTo(x + hw * .6, y + hw * .12, x + hw * .16, y + hw * .15); c.closePath(); c.fillStyle = f(roofLit); c.fill();
    };
    const teeth = (x0, x1, y, n, col) => { const s = (x1 - x0) / (n * 2 - 1); for (let i = 0; i < n; i++) box(x0 + i * 2 * s, y - s * 1.1, x0 + (i * 2 + 1) * s, y + .002, col); };
    const slit = (x, y, k = 1, col = dark) => { c.beginPath(); c.roundRect(x - .004 * k, y - .012 * k, .008 * k, .024 * k, .004 * k); c.fillStyle = col; c.fill(); };
    // towers at the back
    const f = haze(.32), g = haze(.12); drum(-.168, .05, -.2, f); cone(-.168, .034, -.197, .085, f); drum(.083, .042, -.235, f); cone(.083, .029, -.232, .08, f); drum(.16, .036, -.16, f); cone(.16, .025, -.157, .065, f); slit(-.168, -.165, 1, glow); slit(.083, -.2, 1, glow);
    // the keep, with a mark on it
    box(-.125, -.16, .12, 0, g(stone)); box(.09, -.16, .12, 0, g(lit)); teeth(-.125, .12, -.16, 9, g(stone)); splat(c, .043, -.128, .034, dark);
    // her tower
    drum(-.045, .072, -.24); for (const [x0, x1, x2, x3, col] of [[-.103, .013, -.009, -.081, stone], [-.103, -.08, -.066, -.081, dark], [-.011, .013, -.009, -.021, lit]]) poly(c, [[x0, -.322], [x1, -.322], [x1, -.244], [x2, -.218], [x3, -.218], [x0, -.244]], col);
    if (L.dusk + L.night > .1) for (const k of [1.5, 1]) dot(c, -.047, -.277, .034 * k, .042 * k, alpha(glow, .16 * (L.dusk + L.night)));
    put(c, -.047, -.249, .042, 0, q => princess(q, glow, ink)); cone(-.045, .073, -.318, .1);
    // the wall, the corner and the gate
    box(-.28, -.082, .21, 0, stone); teeth(-.28, .2, -.082, 19, stone); box(-.28, -.074, .2, -.07, dark); drum(-.28, .066, -.13); cone(-.28, .046, -.127, .09);
    box(.196, -.15, .256, 0, stone); box(.196, -.15, .21, 0, dark); box(.256, -.15, .288, 0, lit); box(.19, -.158, .258, -.148, stone); box(.258, -.158, .294, -.148, lit); teeth(.19, .258, -.158, 4, stone); teeth(.262, .294, -.158, 2, lit);
    for (const [x, y] of [[-.21, -.042], [-.14, -.042], [-.07, -.042], [0, -.042], [.07, -.042], [.14, -.042], [.233, -.1]]) slit(x, y); slit(-.275, -.095, 1, glow);
    c.beginPath(); c.moveTo(.262, -.012); c.lineTo(.262, -.062); c.quadraticCurveTo(.2725, -.086, .283, -.062); c.lineTo(.283, -.012); c.closePath(); c.fillStyle = ink; c.fill(); poly(c, [[.267, -.012], [.267, -.05], [.283, -.056], [.283, -.012]], glow);
    for (const [x, y] of [[-.24, -.026], [-.175, -.058], [-.105, -.03], [.035, -.062], [.105, -.026], [.17, -.054], [-.06, -.15], [-.045, -.19], [.222, -.05], [.236, -.128]]) box(x, y, x + .014, y + .006, mix(stone, dark, .5));
    box(-.313, -.01, .288, 0, dark);
    // the drawbridge, down
    const wood = tone(L, '#8a6048', '#6e4148', '#2f2850'), board = tone(L, '#c49670', '#c98a72', '#5a4f86');
    for (const [x0, y0, x1, y1, k] of [[.291, -.128, .448, -.022, .003], [.284, -.122, .44, -.016, .0042]]) line(c, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + .004], [x1, y1]], k, k > .004 ? ink : mix(ink, stone, .4));
    poly(c, [[.272, -.0185], [.462, -.0185], [.468, -.012], [.278, -.012]], board); box(.278, -.0125, .468, -.004, wood); for (let i = 0; i < 11; i++) box(.292 + i * .016, -.018, .2935 + i * .016, -.0125, wood);
  }
  // A long thin flag with a cut in the end, blowing away from the Moon.
  function pennant(c, x, y, s, t, col, pole) {
    const q = i => Math.sin(t * 3.2 + i * 1.5 + x * 9) * s * .07; line(c, [[x, y + s * 1.05], [x, y - s * .06]], Math.max(1, s * .07), pole);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * .4, y - s * .12 + q(0), x - s * .68, y + s * .04 + q(1)); c.lineTo(x - s * 1.12, y + s * .06 + q(2)); c.lineTo(x - s * .88, y + s * .24 + q(2)); c.lineTo(x - s * 1.08, y + s * .44 + q(2)); c.quadraticCurveTo(x - s * .5, y + s * .36 + q(1), x, y + s * .5); c.closePath(); c.fillStyle = col; c.fill();
  }
  const FLAGS = [[-.045, -.448, .04], [-.168, -.309, .03], [.083, -.341, .028], [-.28, -.244, .032], [.16, -.246, .022]];
  function flags(c, X, hz, u, L, t) { const col = tone(L, '#f2a33a', '#ffcb62', '#b98a4c'), pole = stoneOf(L).ink; for (const [x, y, s] of FLAGS) pennant(c, X + x * u, hz + y * u, s * u, t, col, pole); }
  function poplar(c, x, base, s, col, light) {
    c.fillStyle = col; c.fillRect(x - s * .025, base - s * .14, s * .05, s * .15); curve(c, [[0, -1], [.1, -.74], [.15, -.42], [.1, -.12], [0, -.07], [-.1, -.12], [-.15, -.42], [-.1, -.74]].map(p => [x + p[0] * s, base + p[1] * s]), col); curve(c, [[.015, -.92], [.085, -.7], [.12, -.42], [.08, -.2], [.05, -.42]].map(p => [x + p[0] * s, base + p[1] * s]), alpha(light, .5));
  }

  ART.moat = {
    light: {
      dawn: { sky: ['#8c9cd4', '#e2bbd4', '#ffe6cb'], far: '#c5abcb', mid: '#8f88b8', near: '#4b5a86', water: ['#f2cfd2', '#8a8fc2', '#343a74'], frame: '#2a2b5c', glow: '#fff1d6', shade: 0 },
      noon: { sky: ['#7aa4e0', '#b7ccf0', '#f7eef4'], far: '#b0b6e0', mid: '#808dc4', near: '#445f98', water: ['#e0e2f6', '#7b92cf', '#2f468c'], frame: '#27396f', glow: '#fffbe8', shade: 0 },
      dusk: { sky: ['#383380', '#c2689c', '#ffc488'], far: '#b3709b', mid: '#785391', near: '#413870', water: ['#ffc090', '#885a9a', '#282461'], frame: '#1e194a', glow: '#ffe2ac', shade: .05 },
      night: { sky: ['#10103a', '#292968', '#5c5599'], far: '#434180', mid: '#2d2c66', near: '#1e1e4f', water: ['#7d78bf', '#33336f', '#0f1036'], frame: '#0a0a2a', glow: '#fdf3d0', shade: .28 },
    },
    far(c, w, hz, u, L) {
      const X = w * .345, r = seeded(8), lit = mix(L.mid, L.glow, .3), bank = X + u * .452;
      ridge(c, w, hz, u * .2, 11, mix(L.far, L.sky[2], .5), 4, hz + 4); ridge(c, w, hz, u * .13, 3, L.far, 6, hz + 4);
      for (let i = 0; i < 26; i++) poplar(c, (i + r()) / 26 * w * 1.04 - w * .02, hz, u * (.05 + r() * .06), mix(L.mid, L.far, .45), mix(L.far, L.glow, .3));
      c.save(); c.translate(X, hz); c.scale(u, u); castle(c, L); c.restore(); if (!waving) flags(c, X, hz, u, L, 1);
      // the far side of the bridge
      for (const [x, s] of [[.1, .13], [.17, .1], [.3, .15], [.37, .12], [.55, .14], [.72, .11], [.8, .15], [.95, .12]]) if (bank + x * u < w + u * .05) poplar(c, bank + x * u, hz - u * .016, u * s, L.mid, lit);
      const land = mix(L.near, L.mid, .45); c.beginPath(); c.moveTo(bank, hz + 2); c.lineTo(bank + u * .004, hz - u * .018); c.quadraticCurveTo(bank + u * .1, hz - u * .028, bank + u * .25, hz - u * .02); c.quadraticCurveTo(bank + u * .4, hz - u * .034, w + 9, hz - u * .026); c.lineTo(w + 9, hz + 2); c.closePath(); c.fillStyle = land; c.fill();
      const K = stoneOf(L); c.fillStyle = K.stone; c.fillRect(bank, hz - u * .02, u * .034, u * .022); c.fillStyle = K.dark; c.fillRect(bank, hz - u * .006, u * .034, u * .008);
    },
    water(c, w, h, hz, u, L) { mirror(c, w, h, hz, u, L, .62, .008); streaks(c, w, h, hz, u, L); },
    extra(c, w, h, hz, u, L, t) { waving = true; flags(c, w * .345, hz, u, L, t); },
  };

'''
s=s[:a]+moat+s[b:]
s=s.replace("  const { ART, ridge, blade } = TE.backdrop;","  const { ART, ridge, blade } = TE.backdrop;\n  let waving = false;                                                    // true once somebody calls extra(), which then waves the flags",1)
s=s.replace("  TE._b = { leaf, MONSTERA, BANANA, crown, giant, palm };","  TE._b = { leaf, MONSTERA, BANANA, crown, giant, palm, princess, splat, castle, put };")
open(p,'w').write(s)
