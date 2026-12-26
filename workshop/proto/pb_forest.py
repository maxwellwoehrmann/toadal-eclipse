p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
a=s.index('  /* ---------- the rainforest'); b=s.index("})(typeof window")
new=r'''  /* ---------- the rainforest: everything here is somebody ---------- */
  const HOT = '#ff5a2b';                                                 // one hot flower colour, and nothing else as loud

  // One crown: a heap of rounds, flatter underneath, with a lighter shoulder.
  function crown(c, x, y, s, col, light) {
    const heap = (dx, dy, k) => { c.beginPath(); for (const q of [[-.62, .02, .36], [.6, .04, .37], [-.24, -.24, .42], [.24, -.28, .43], [0, .02, .44]]) { const X = x + (q[0] + dx) * s, Y = y + (q[1] + dy) * s, r = q[2] * s * k; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, Math.PI, true); c.ellipse(X, Y, r, r * .45, 0, Math.PI, 0, true); } };
    heap(0, 0, 1); c.fillStyle = col; c.fill(); c.save(); c.clip(); heap(.13, -.1, .74); c.fillStyle = alpha(light, .5); c.fill(); c.restore();
  }
  // A whole wood of them, its feet in mist, lower where the waterfall comes down at x = gap.
  function canopy(c, w, base, size, seed, col, light, haze, n, gap) {
    const r = seeded(seed), set = []; for (let i = 0; i < n; i++) { const x = (i + r() * .8) / n * w * 1.1 - w * .05, k = Math.min(1, .34 + Math.abs(x - gap) / size * .36); set.push([x, base - size * (.45 + r() * .55) * k, size * (.4 + r() * .2) * (.5 + k * .5)]); }
    const g = c.createLinearGradient(0, base - size * .5, 0, base); g.addColorStop(0, col); g.addColorStop(1, haze);
    c.beginPath(); c.moveTo(-9, base + 2); c.lineTo(-9, base - size * .6); for (const q of set) c.lineTo(q[0], q[1]); c.lineTo(w + 9, base - size * .6); c.lineTo(w + 9, base + 2); c.closePath(); c.fillStyle = g; c.fill();
    for (const q of set.sort((p, q) => p[1] - q[1])) crown(c, q[0], q[1], q[2], col, light);
  }
  // A giant: a trunk that spreads at the foot, and a crown far above everybody else's.
  function giant(c, x, base, ht, s, col, light) {
    const t = s * .13, y = base - ht;
    c.beginPath(); c.moveTo(x - t * .7, y); c.quadraticCurveTo(x - t, base - ht * .24, x - t * 3, base + 2); c.lineTo(x + t * 3, base + 2); c.quadraticCurveTo(x + t, base - ht * .24, x + t * .7, y); c.closePath(); c.fillStyle = col; c.fill();
    line(c, [[x, y + s * .62], [x + s * .22, y + s * .34], [x + s * .5, y + s * .1]], t * .8, col); line(c, [[x, y + s * .8], [x - s * .24, y + s * .4], [x - s * .5, y + s * .1]], t * .8, col); crown(c, x, y, s, col, light);
  }
  function palm(c, x, base, ht, lean, col) {
    const tx = x + lean, ty = base - ht, f = ht * .5; line(c, [[x, base], [x + lean * .25, base - ht * .55], [tx, ty]], Math.max(1.2, ht * .045), col);
    c.beginPath(); for (const a of [-2.95, -2.45, -1.95, -1.4, -.9, -.4, .05]) { const X = tx + Math.cos(a) * f, Y = ty + Math.sin(a) * f * .55 + f * .32, mx = tx + Math.cos(a) * f * .6, my = ty + Math.sin(a) * f * .8 - f * .12; c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, X, Y); c.quadraticCurveTo(mx, my + f * .24, tx, ty); } c.fillStyle = col; c.fill();
  }
  // The near ones go straight up out of the picture. They are painted twice: once to be reflected, once in front of the clouds.
  function pillars(c, w, hz, u, L) {
    const col = mix(L.near, L.mid, .3), light = mix(L.near, L.mid, .68);
    for (const [x, s] of [[w * .15, u * .058], [w * .968, u * .05]]) {
      c.beginPath(); c.moveTo(x - s * .4, -4); c.quadraticCurveTo(x - s * .56, hz * .5, x - s * .5, hz - s * 1.9); c.quadraticCurveTo(x - s * .62, hz - s * .5, x - s * 1.7, hz + 2); c.lineTo(x + s * 1.9, hz + 2); c.quadraticCurveTo(x + s * .7, hz - s * .6, x + s * .5, hz - s * 2.1); c.quadraticCurveTo(x + s * .44, hz * .5, x + s * .46, -4); c.closePath(); c.fillStyle = col; c.fill();
      c.beginPath(); c.moveTo(x + s * .46, -4); c.quadraticCurveTo(x + s * .44, hz * .5, x + s * .5, hz - s * 2.1); c.quadraticCurveTo(x + s * .7, hz - s * .6, x + s * 1.9, hz + 2); c.lineTo(x + s * 1.25, hz + 2); c.quadraticCurveTo(x + s * .4, hz - s * .8, x + s * .24, hz - s * 2.2); c.quadraticCurveTo(x + s * .16, hz * .5, x + s * .2, -4); c.closePath(); c.fillStyle = light; c.fill();
      line(c, [[x - s * .14, hz - s * 1.9], [x - s * .2, hz - s * .9], [x - s * .75, hz]], s * .1, L.near);
    }
    line(c, [[w * .15 + u * .02, -4], [w * .15 + u * .07, hz * .34], [w * .15 + u * .135, hz * .3], [w * .15 + u * .2, -4]], u * .006, col); line(c, [[w * .15 - u * .02, hz * .1], [w * .15 - u * .07, hz * .42], [w * .15 - u * .16, hz * .1]], u * .006, col);
  }

  ART.forest = {
    light: {
      dawn: { sky: ['#7fae8c', '#d3dfb0', '#fff0c6'], far: '#b2d0a0', mid: '#69a079', near: '#1c6147', water: ['#e6e3b4', '#569a73', '#0d4738'], frame: '#093628', glow: '#fff3c6', shade: 0 },
      noon: { sky: ['#7cc09a', '#c4e6b4', '#f4f7ce'], far: '#a1d3a2', mid: '#52a171', near: '#12694a', water: ['#cfecbc', '#3b9d70', '#094e3b'], frame: '#073b2a', glow: '#fffcdc', shade: 0 },
      dusk: { sky: ['#3d6f55', '#d29b55', '#ffd88c'], far: '#b59c62', mid: '#69794c', near: '#1b4a37', water: ['#ffce84', '#5b7f57', '#0a3a2f'], frame: '#05291e', glow: '#ffe5a2', shade: .06 },
      night: { sky: ['#041f1a', '#0c3f31', '#2b7256'], far: '#286950', mid: '#134f3d', near: '#09352a', water: ['#4d9a75', '#12503e', '#03261f'], frame: '#021712', glow: '#eef8cf', shade: .3 },
    },
    far(c, w, hz, u, L) {
      const X = w * .43, at = pts => pts.map(p => [X + p[0] * u, hz + p[1] * u]), haze = L.sky[2], rock = mix(L.far, L.sky[1], .3), dim = mix(L.far, L.mid, .28), foam = mix(L.glow, '#ffffff', .45);
      ridge(c, w, hz, u * .16, 8, mix(L.far, haze, .6), 5, hz + 4);
      // the cliff, with a wood along the top and a river that has run out of cliff
      c.beginPath(); smooth(c, [[-9, hz - u * .27], ...at([[-.5, -.31], [-.36, -.29], [-.25, -.36], [-.1, -.385], [.03, -.37], [.1, -.39], [.17, -.37], [.2, -.29], [.22, -.2], [.3, -.14], [.45, -.12]]), [w + 9, hz - u * .15]], false); c.lineTo(w + 9, hz + 4); c.lineTo(-9, hz + 4); c.closePath(); c.fillStyle = rock; c.fill();
      c.beginPath(); for (const [x, y, k] of [[-.47, -.31, .035], [-.41, -.3, .026], [-.35, -.295, .03], [-.29, -.34, .032], [-.235, -.37, .026], [-.18, -.38, .034], [-.12, -.39, .024], [-.066, -.385, .03], [.062, -.385, .026], [.11, -.395, .034], [.165, -.375, .028], [.2, -.32, .02]]) { c.moveTo(X + (x + k) * u, hz + y * u); c.arc(X + x * u, hz + y * u, k * u, 0, TAU); } c.fill();
      curve(c, at([[-.03, -.37], [0, -.366], [.03, -.37], [.046, -.3], [.062, -.22], [.11, -.12], [.13, .02], [-.12, .02], [-.09, -.1], [-.05, -.2], [-.04, -.3]]), dim);
      for (const [x, y, l, k] of [[-.32, -.27, .16, .016], [-.2, -.33, .2, .02], [-.12, -.32, .13, .012], [.13, -.33, .17, .014]]) curve(c, at([[x, y], [x + k, y + .02], [x + k * .6, y + l * .6], [x, y + l], [x - k * .8, y + l * .5]]), alpha(dim, .7));
      poly(c, at([[-.02, -.368], [-.008, -.382], [.03, -.382], [.022, -.368], [.02, -.3], [.026, -.17], [.05, -.15], [.054, -.08], [.06, .01], [.03, .01], [.026, -.08], [.02, -.13], [.012, -.14], [.008, -.08], [.006, .01], [-.04, .01], [-.034, -.08], [-.03, -.15], [-.016, -.17], [-.012, -.3]]), foam);
      line(c, at([[0, -.36], [.002, -.28], [.003, -.18]]), u * .0045, alpha(dim, .6)); line(c, at([[.012, -.36], [.014, -.3], [.016, -.24]]), u * .003, alpha(dim, .5));
      mist(c, w, hz - u * .2, hz, haze, .8);
      // layer after layer of wood, each with mist in its feet
      const pale = mix(L.mid, L.far, .6), lit = mix(L.far, L.glow, .35);
      giant(c, w * .62, hz, u * .27, u * .08, pale, lit); giant(c, w * .235, hz, u * .24, u * .09, pale, lit); canopy(c, w, hz, u * .17, 4, pale, lit, haze, 13, X);
      for (const [x, y, k] of [[-.05, -.03, .05], [.03, -.045, .06], [.1, -.02, .045], [-.11, -.012, .035]]) dot(c, X + x * u, hz + y * u, k * u, k * u * .8, alpha(foam, .4));
      for (const [x, k, n] of [[.3, .17, 1], [.56, .13, 1], [.7, .16, -1], [.765, .12, 1], [.885, .17, -1]]) palm(c, x * w, hz, u * k, u * k * .22 * n, L.mid);
      canopy(c, w, hz, u * .095, 9, L.mid, mix(L.mid, L.glow, .32), mix(L.mid, haze, .5), 15, X);
      pillars(c, w, hz, u, L);
    },
    water(c, w, h, hz, u, L) {
      mirror(c, w, h, hz, u, L, .5, .006); streaks(c, w, h, hz, u, L);
      const r = seeded(17); for (let i = 0; i < w / (u * .03); i++) { const x = (i + r()) * u * .03, k = 1.4 - Math.sin(x / w * Math.PI) * .7; for (let j = 0; j < 4; j++) { const hh = u * (.02 + r() * .032) * k; blade(c, x, hz + 2, hh, (j - 1.5) * u * .02 * k, 0, u * .009, j % 2 ? L.near : mix(L.near, L.mid, .4)); } }
    },
    extra(c, w, h, hz, u, L, t) { pillars(c, w, hz, u, L); },
    front(c, w, h, u, L, t) {
      const f = L.frame, f2 = mix(L.frame, L.near, .55), rib = mix(L.frame, L.near, .6), rib2 = mix(L.near, L.mid, .25), sw = i => Math.sin(t * .8 + i) * .03;
      // left: leaves bigger than any toad, and somebody
      leaf(c, BANANA, u * .02, h + u * .04, u * .66, .1 + sw(1), f2, rib2, .16); leaf(c, MONSTERA, -u * .03, h - u * .3, u * .27, .95 + sw(2), f2, rib2, .1, .9);
      leaf(c, BANANA, u * .06, h + u * .04, u * .46, .36 + sw(3), f, rib, .14); leaf(c, MONSTERA, -u * .02, h - u * .1, u * .34, .5 + sw(4), f, rib, .06);
      // right
      leaf(c, BANANA, w - u * .02, h + u * .04, u * .72, -.08 - sw(5), f2, rib2, -.16); leaf(c, BANANA, w - u * .04, h + u * .04, u * .52, -.34 - sw(6), f, rib, -.14); leaf(c, MONSTERA, w + u * .03, h - u * .06, u * .32, -.62 - sw(7), f, rib, -.06);
    },
  };
'''
open(p,'w').write(s[:a]+new+s[b:])
