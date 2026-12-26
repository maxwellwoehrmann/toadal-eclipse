p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
a=s.index("  TE._b = {")
ice=r'''  /* ---------- the frozen lake: so quiet you can hear somebody not having a heartbeat ---------- */
  function snowOf(L) { return { snow: tone(L, '#ffffff', '#fdeeee', '#a9c8e2'), blue: tone(L, '#cfe6f3', '#c3c3e6', '#5f87ad'), pine: tone(L, '#3f7d93', '#50659c', '#143454'), glow: tone(L, '#ffd98f', '#ffc55e', '#ffcf6c') }; }
  function pine(c, x, base, s, col, snow, blue) {
    c.fillStyle = col; c.fillRect(x - s * .03, base - s * .12, s * .06, s * .14);
    for (let i = 0; i < 4; i++) {
      const y = base - s * (.07 + i * .2), H = s * (.4 - i * .015), k = s * (.29 - i * .057), q = (...a) => c.quadraticCurveTo(x + a[0] * k, y - a[1] * H, x + a[2] * k, y - a[3] * H), top = () => { c.beginPath(); c.moveTo(x, y - H); };
      top(); q(.3, .35, 1, 0); q(.7, -.07, .45, .03); q(.22, -.1, 0, 0); q(-.22, -.1, -.45, .03); q(-.7, -.07, -1, 0); q(-.3, .35, 0, 1); c.fillStyle = col; c.fill();
      top(); q(.3, .35, .97, .02); q(.72, .13, .52, .16); q(.34, .02, .16, .2); q(-.04, .36, -.22, .26); q(-.42, .1, -.6, .2); q(-.26, .42, 0, 1); c.fillStyle = snow; c.fill();
      top(); q(-.02, .5, -.22, .26); q(-.42, .1, -.6, .2); q(-.26, .42, 0, 1); c.fillStyle = blue; c.fill();
    }
  }
  // Somebody's hut, in units of u. Whoever is in there is wearing a very tall hat.
  function hut(c, L) {
    const { snow, blue, glow } = snowOf(L), wood = tone(L, '#a4705f', '#94606a', '#433d61'), dark = tone(L, '#744a48', '#5f3f5a', '#25233f'), box = (x0, y0, x1, y1, col) => { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); };
    line(c, [[-.064, -.004], [.05, -.004], [.062, -.012]], .006, dark); box(-.036, -.136, -.024, -.08, dark); box(-.039, -.139, -.021, -.132, snow);
    poly(c, [[-.052, -.008], [-.052, -.064], [0, -.104], [.052, -.064], [.052, -.008]], wood); poly(c, [[-.052, -.008], [-.052, -.064], [-.04, -.073], [-.04, -.008]], dark); for (const x of [-.022, -.002, .018, .038]) box(x, -.09 + Math.abs(x) * .7, x + .0014, -.008, alpha(dark, .55));
    box(-.034, -.054, -.008, -.008, dark); dot(c, -.012, -.03, .0016, .0016, glow);
    box(.0015, -.059, .0425, -.022, dark); box(.0055, -.055, .0385, -.026, glow);
    dot(c, .021, -.026, .0095, .0075, dark); dot(c, .021, -.0355, .0048, .0052, dark); poly(c, [[.0158, -.0365], [.0178, -.049], [.0232, -.049], [.0262, -.0365]], dark); dot(c, .0205, -.0508, .0036, .0036, dark); c.fillStyle = dark; c.fillRect(.0055, -.0265, .033, .003);
    curve(c, [[-.011, -.078], [-.002, -.0835], [.007, -.079], [.012, -.084], [.012, -.072], [.007, -.077], [-.002, -.0725]], snow);
    curve(c, [[-.068, -.054], [-.036, -.088], [0, -.118], [.038, -.09], [.07, -.056], [.064, -.049], [.05, -.056], [.026, -.076], [0, -.095], [-.026, -.076], [-.05, -.055], [-.062, -.047]], snow); curve(c, [[-.068, -.054], [-.036, -.088], [-.006, -.114], [-.012, -.1], [-.036, -.078], [-.052, -.06], [-.062, -.047]], blue);
  }
  // Curtains of light: each is one long wave, brightest along its lower edge.
  function aurora(c, w, hz, u, a) {
    if (a > .02) for (const [y, ht, col, p, q] of [[.36, .3, '#7f6bf0', 2.2, .9], [.5, .34, '#46e0b4', 0, 1], [.62, .24, '#58d6e8', 4.1, 1.3]]) {
      const edge = x => hz * y + Math.sin(x * 5.2 * q + p + clock * .03) * u * .045 + Math.sin(x * 11 * q + p * 2 - clock * .02) * u * .016 - x * u * .1;
      for (let i = 0; i < 6; i++) { const k = ht * u * Math.pow((i + 1) / 6, 1.7); c.beginPath(); for (let j = 0; j <= 24; j++) c.lineTo(j / 24 * w * 1.04 - 9, edge(j / 24)); for (let j = 24; j >= 0; j--) c.lineTo(j / 24 * w * 1.04 - 9, edge(j / 24) - k * (.8 + .2 * Math.sin(j * 1.9 + p))); c.closePath(); c.fillStyle = alpha(col, .075 * a); c.fill(); }
    }
  }

  ART.frozen = {
    light: {
      dawn: { sky: ['#97bee3', '#d8ddf0', '#ffe7d8'], far: '#c8d6e9', mid: '#94b1cf', near: '#5a7fa8', water: ['#f8eeea', '#b9d4e8', '#82a9cf'], frame: '#2b517a', glow: '#fff6e8', shade: 0 },
      noon: { sky: ['#74b9e6', '#bae0f3', '#f1fafb'], far: '#c1ddeb', mid: '#87b5d1', near: '#4b84a8', water: ['#f3fbfd', '#bbdeed', '#86bcd9'], frame: '#235a80', glow: '#ffffff', shade: 0 },
      dusk: { sky: ['#5b7cc0', '#bdaedc', '#ffd6c8'], far: '#b2b3d9', mid: '#7d8cbe', near: '#4d6299', water: ['#fde0dc', '#abb9e0', '#6b87c4'], frame: '#283b70', glow: '#fff0de', shade: .03 },
      night: { sky: ['#050f28', '#0e2b52', '#28597f'], far: '#38628c', mid: '#214871', near: '#133256', water: ['#6b9aba', '#2c5680', '#10294d'], frame: '#061730', glow: '#eef7ff', shade: .22 },
    },
    far(c, w, hz, u, L) {
      const { snow, blue, pine: green } = snowOf(L), r = seeded(5), haze = L.sky[2];
      aurora(c, w, hz, u, L.night);
      ridge(c, w, hz, u * .24, 14, mix(L.far, haze, .55), 4, hz + 4); ridge(c, w, hz, u * .15, 6, mix(L.far, haze, .15), 6, hz + 4);
      for (let i = 0; i < 24; i++) pine(c, (i + r()) / 24 * w * 1.06 - w * .03, hz, u * (.08 + r() * .05), mix(L.mid, L.far, .45), mix(snow, L.far, .55), mix(blue, L.far, .6));
      for (let i = 0; i < 13; i++) { const x = (i + r() * .7) / 13 * w * 1.06 - w * .02, k = Math.abs(x / w - .6) < .24 ? .55 : 1; pine(c, x, hz, u * (.13 + r() * .05) * k, mix(green, L.far, .35), mix(snow, L.far, .25), mix(blue, L.far, .3)); }
      for (const [x, s] of [[.02, .27], [.215, .19], [.115, .245], [.94, .2], [.995, .25]]) pine(c, x * w, hz + u * .004, u * s, green, snow, blue);
      put(c, w * .69, hz + u * .004, u * 1.24, 0, g => hut(g, L));
      const top = []; for (let i = -1; i < 15; i++) top.push([i / 13 * w, hz - u * (.004 + r() * .014)]); c.beginPath(); smooth(c, top, false); c.lineTo(w * 1.1, hz + 2); c.lineTo(-w * .1, hz + 2); c.closePath(); c.fillStyle = snow; c.fill();
    },
    water(c, w, h, hz, u, L) {
      const D = h - hz, { snow, blue, glow } = snowOf(L), P = pts => pts.map(p => [p[0] * w, hz + p[1] * D]), deep = [tone(L, '#3f86aa', '#5165a6', '#0d2c50'), tone(L, '#1d587f', '#33437f', '#051833')];
      mirror(c, w, h, hz, u, L, .3, .002);
      for (const [x, k] of [[.1, .1], [.25, .04], [.62, .14], [.8, .05], [1.02, .1]]) poly(c, [[x * w, hz], [(x + k) * w, hz], [(x + k) * w - D * .9, h], [x * w - D * .9, h]], alpha(L.glow, .13));
      // where somebody has been skating
      c.lineWidth = Math.max(1, u * .0028); c.strokeStyle = alpha(snow, .65); for (const [x, y, k, a, b] of [[.2, .3, .16, .2, 2.4], [.21, .33, .16, .3, 2.3], [.84, .72, .2, 3.4, 5.8], [.85, .755, .2, 3.5, 5.7], [.12, .84, .13, 3.6, 6.1]]) { c.beginPath(); c.ellipse(x * w, hz + y * D, k * u, k * u * .3, 0, a, b); c.stroke(); }
      for (const d of [-1, 1]) { c.beginPath(); c.ellipse(w * .285 + d * u * .042, hz + D * .8, u * .042, u * .016, d * .1, 0, TAU); c.stroke(); }
      // the hole: the cut edge of the ice, then the water a little lower down
      const hole = P([[.31, .27], [.35, .15], [.44, .125], [.53, .09], [.62, .14], [.69, .23], [.675, .36], [.6, .42], [.52, .47], [.42, .435], [.345, .39]]); c.beginPath(); smooth(c, hole); c.fillStyle = tone(L, '#a5d8ea', '#b7bbe6', '#4a86ad'); c.fill(); c.lineWidth = u * .008; c.strokeStyle = snow; c.stroke();
      c.save(); c.clip(); c.translate(0, u * .014); c.beginPath(); smooth(c, hole); const g = c.createLinearGradient(0, hz + D * .1, 0, hz + D * .5); g.addColorStop(0, deep[0]); g.addColorStop(1, deep[1]); c.fillStyle = g; c.fill();
      for (const [x, y, k] of [[.4, .2, .05], [.6, .19, .06], [.36, .31, .05], [.63, .31, .04], [.5, .15, .04]]) dot(c, x * w, hz + y * D, k * u, u * .0022, alpha(L.glow, .4)); c.restore();
      for (const [x, y, k] of [[.375, .25, .02], [.65, .25, .026], [.6, .35, .015]]) { curve(c, [[-1, .1], [-.5, -.4], [.6, -.35], [1, .1], [.3, .5]].map(p => [x * w + p[0] * k * u, hz + y * D + p[1] * k * u * .6 + u * .005]), tone(L, '#7fbdd8', '#8b93cc', '#33648c')); curve(c, [[-1, .1], [-.5, -.4], [.6, -.35], [1, .1], [.3, .5]].map(p => [x * w + p[0] * k * u, hz + y * D + p[1] * k * u * .6]), snow); }
      // cracks
      for (const [k, pts] of [[1, [[.685, .29], [.735, .33], [.77, .3], [.84, .39], [.92, .36], [1.02, .44]]], [.7, [[.77, .3], [.79, .2], [.86, .15]]], [.8, [[.84, .39], [.86, .52], [.93, .6]]], [1, [[.335, .37], [.27, .45], [.22, .43], [.15, .56], [.05, .61], [-.02, .7]]], [.7, [[.22, .43], [.195, .33], [.13, .27]]], [1.3, [[.55, .465], [.6, .6], [.66, .66], [.7, .82], [.79, .94], [.8, 1.05]]], [.9, [[.66, .66], [.77, .69]]], [1.2, [[.41, .43], [.36, .58], [.385, .72], [.32, .88], [.33, 1.05]]]]) {
        for (const [dy, col, m] of [[.004, alpha(L.water[2], .7), 1], [0, snow, .8]]) { c.beginPath(); P(pts).forEach((p, i) => i ? c.lineTo(p[0], p[1] + dy * u) : c.moveTo(p[0], p[1] + dy * u)); c.lineWidth = u * .0044 * k * m; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); }
      }
      // drifts, the light from the hut, and a small hole with a line down it
      for (const [x, y, k] of [[.06, .16, .13], [.47, .035, .07], [.93, .1, .12], [.985, .66, .12], [.02, .4, .08]]) { dot(c, x * w - u * .006, hz + y * D + u * .006, k * u, k * u * .13, blue); dot(c, x * w, hz + y * D, k * u, k * u * .12, snow); }
      if (L.dusk + L.night > .1) poly(c, [[w * .698, hz + u * .006], [w * .69 + u * .05, hz + u * .006], [w * .69 + u * .085, hz + u * .06], [w * .69 - u * .01, hz + u * .06]], alpha(glow, .34 * (L.dusk + L.night)));
    },
  };

'''
s=s[:a]+ice+s[a:]
s=s.replace("  let waving = false;                                                    // true once somebody calls extra(), which then waves the flags","  let waving = false, clock = 0;                                         // set by extra(): somebody is there to wave the flags, and what time it is",1)
s=s.replace("princess, splat, castle, put, swan, rose, briar };","princess, splat, castle, put, swan, rose, briar, pine, hut };")
open(p,'w').write(s)
