p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()

# ---- frozen: fixes from the close look
a=s.index("    line(c, [[-.064, -.004], [.05, -.004], [.062, -.012]], .006, dark);"); b=s.index("    curve(c, [[-.011, -.078]",a)
s=s[:a]+r'''    line(c, [[-.064, -.004], [.05, -.004], [.062, -.012]], .006, dark); box(-.036, -.136, -.024, -.08, dark); box(-.039, -.139, -.021, -.132, snow);
    poly(c, [[-.052, -.008], [-.052, -.064], [0, -.104], [.052, -.064], [.052, -.008]], wood); poly(c, [[-.052, -.008], [-.052, -.064], [-.043, -.071], [-.043, -.008]], dark); for (const x of [-.029, -.011, .007, .025, .043]) box(x, -.09 + Math.abs(x) * .7, x + .0014, -.008, alpha(dark, .55));
    box(-.038, -.054, -.016, -.008, dark); dot(c, -.0195, -.03, .0016, .0016, glow); box(-.01, -.066, .044, -.02, dark); box(-.0055, -.0615, .0395, -.0245, glow);
    curve(c, [[-.0005, -.02], [.002, -.031], [.01, -.0355], [.0245, -.0355], [.032, -.031], [.034, -.02]], dark); dot(c, .0172, -.0385, .0068, .0066, dark); curve(c, [[.0092, -.0405], [.0104, -.0445], [.0132, -.0545], [.0212, -.0545], [.024, -.0445], [.0252, -.0405], [.0172, -.0395]], dark); dot(c, .0172, -.0568, .0044, .0042, dark); line(c, [[.0098, -.0425], [.0172, -.0412], [.0246, -.0425]], .0013, glow);
    line(c, [[.052, -.03], [.07, -.05], [.084, -.056]], .0022, dark);
'''+s[b:]
s=s.replace("[[-.011, -.078], [-.002, -.0835], [.007, -.079], [.012, -.084], [.012, -.072], [.007, -.077], [-.002, -.0725]]","[[-.011, -.08], [-.002, -.0855], [.007, -.081], [.012, -.086], [.012, -.074], [.007, -.079], [-.002, -.0745]]")
s=s.replace("      if (L.dusk + L.night > .1) poly(c, [[w * .698, hz + u * .006], [w * .69 + u * .05, hz + u * .006], [w * .69 + u * .085, hz + u * .06], [w * .69 - u * .01, hz + u * .06]], alpha(glow, .34 * (L.dusk + L.night)));",r'''      if (L.dusk + L.night > .1) poly(c, [[w * .69 - u * .007, hz + u * .006], [w * .69 + u * .049, hz + u * .006], [w * .69 + u * .085, hz + u * .06], [w * .69 - u * .02, hz + u * .06]], alpha(glow, .34 * (L.dusk + L.night)));
      const hx = w * .69 + u * .1045; dot(c, hx, hz + u * .02, u * .022, u * .007, snow); dot(c, hx, hz + u * .021, u * .016, u * .0046, deep[1]); line(c, [[hx, hz - u * .065], [hx, hz + u * .02]], Math.max(.8, u * .0016), alpha(deep[1], .8));''')
a=s.index("        for (let i = 0; i < 7; i++) { const x = X + d * (R() * u * .14"); b=s.index("        curve(c, [[X - d * u * .1, h + 20]",a)
s=s[:a]+r'''        for (let i = 0; i < 7; i++) {
          const x = X + d * (R() * u * .14 - u * .02), hh = u * (.2 + R() * .3), l = d * u * (.03 + R() * .09), s = sw(i + side * 4), y = h + 6; blade(c, x, y, hh, l, s, u * .02, i % 3 ? f : f2); if (i % 2 === 0) continue;
          const on = (k, o) => [2 * k * (1 - k) * l * .25 + k * k * (l + s) + x - d * o, y - 2 * k * (1 - k) * hh * .55 - k * k * hh]; curve(c, [on(.93, 0), on(.84, u * .008), on(.7, u * .012), on(.57, u * .009), on(.5, 0), on(.62, -u * .002), on(.8, -u * .001)], snow);
        }
        for (const [a, k, l] of side ? [[.05, .42, .02], [.11, .3, .04]] : [[.05, .46, .03], [.105, .33, .05]]) { const x = X + d * u * a, s = sw(side * 3 + k * 9); cattail(c, x, h + 4, u * k, d * u * l, s, f, head); dot(c, x + d * u * l + s, h + 4 - u * k + u * .004, u * k * .036, u * k * .03, snow); dot(c, x + d * u * l + s + u * k * .008, h + 4 - u * k - u * .006, u * k * .022, u * k * .022, snow); }
'''+s[b:]
a=s.index("        c.beginPath(); for (let i = 0; i < 15; i++) { const k = i / 14, x = -.02 + k * .17"); b=s.index("        for (const [x, y, l] of [[.012, .012, .075]",a)
s=s[:a]+r'''        c.beginPath(); c.moveTo(-.05, -.01); c.quadraticCurveTo(.07, -.005, .178, .1); for (const [x, y, X, Y] of [[.142, .072, .138, .108], [.108, .05, .1, .088], [.074, .034, .064, .072], [.04, .022, .028, .06], [.004, .016, -.01, .052], [-.03, .01, -.05, .05]]) { c.quadraticCurveTo(x + .012, y + .012, x, y); c.quadraticCurveTo(x - .001, y + .026, X, Y); } c.closePath(); c.fillStyle = f2; c.fill();
'''+s[b:]
s=s.replace("for (const [x, y, l] of [[.012, .012, .075], [.04, .018, .045], [.071, .03, .085], [.102, .044, .04], [.13, .06, .055]])","for (const [x, y, l] of [[.014, .012, .08], [.05, .02, .05], [.084, .034, .085], [.118, .052, .045]])")

# ---- the mountain
a=s.index("  TE._b = {")
tarn=r'''  /* ---------- the mountain: you can see your old pond from here ---------- */
  function rockOf(L) { return { dark: tone(L, '#56637f', '#514e6e', '#1a2944'), lit: tone(L, '#8d9ab0', '#b98578', '#384d72'), snow: tone(L, '#ffffff', '#ffd5b0', '#b4cae4'), blue: tone(L, '#c0d5ea', '#9f8fb8', '#54749d') }; }
  // A peak: shadow side, sunny side, and snow with a torn hem on both.
  function peak(c, x, base, ht, wd, K) {
    const P = pts => pts.map(p => [x + p[0] * wd, base + p[1] * ht]);
    poly(c, P([[-1.1, .02], [-.72, -.3], [-.6, -.34], [-.38, -.62], [-.28, -.64], [-.06, -.97], [0, -1], [.09, -.9], [.26, -.66], [.33, -.64], [.5, -.42], [.66, -.36], [1.1, .02]]), K.dark);
    poly(c, P([[0, -1], [.09, -.9], [.26, -.66], [.33, -.64], [.5, -.42], [.66, -.36], [1.1, .02], [.1, .02], [.2, -.16], [.04, -.34], [.13, -.5], [-.03, -.66], [.04, -.82]]), K.lit);
    poly(c, P([[0, -1], [-.06, -.97], [-.28, -.64], [-.33, -.63], [-.35, -.55], [-.26, -.58], [-.2, -.47], [-.12, -.6], [-.03, -.66], [.04, -.82]]), K.blue);
    poly(c, P([[0, -1], [.09, -.9], [.26, -.66], [.31, -.55], [.24, -.6], [.19, -.46], [.11, -.6], [.07, -.52], [-.03, -.66], [.04, -.82]]), K.snow);
  }
  // Nobody knows how it got up there. It has no plans to come down.
  function goat(c, L) {
    const coat = tone(L, '#fffaf0', '#ffe8d2', '#b3c0d8'), back = tone(L, '#c9cfdd', '#c69c9c', '#5f7396'), horn = tone(L, '#4a4f63', '#47405a', '#1d2a45');
    line(c, [[-.3, -.6], [-.3, -.36], [-.06, 0]], .1, back); line(c, [[.24, -.6], [.2, -.3], [.1, 0]], .1, back);
    curve(c, [[-.52, -.7], [-.42, -.88], [-.1, -.9], [.25, -.93], [.46, -.84], [.46, -.6], [.2, -.48], [-.1, -.46], [-.42, -.5]], coat); curve(c, [[-.52, -.7], [-.4, -.72], [-.1, -.6], [.3, -.6], [.2, -.48], [-.1, -.46], [-.42, -.5]], back);
    line(c, [[-.36, -.62], [-.4, -.38], [-.12, 0]], .105, coat); line(c, [[.36, -.62], [.3, -.32], [.03, 0]], .105, coat); for (const x of [-.11, -.02, .08]) dot(c, x, -.005, .055, .04, horn);
    line(c, [[.36, -.82], [.46, -1], [.54, -1.12]], .24, coat); curve(c, [[.44, -1.16], [.56, -1.27], [.7, -1.2], [.86, -1.06], [.82, -.98], [.68, -1.01], [.52, -1.02]], coat); poly(c, [[.66, -1.02], [.78, -1.0], [.68, -.84]], coat);
    for (const [x, k] of [[.5, .85], [.58, 1]]) line(c, [[x, -1.22], [x - .03, -1.42 * (.9 + k * .1)], [x - .2, -1.58 * (.9 + k * .1)], [x - .36, -1.54 * (.9 + k * .1)]], .075 * k, horn); dot(c, .43, -1.16, .1, .04, back, .5); dot(c, .66, -1.13, .026, .03, horn); line(c, [[-.5, -.8], [-.6, -.92]], .09, coat);
  }
  function billow(c, set, col, dx = 0, dy = 0, k = 1) { c.beginPath(); for (const [x, y, r] of set) { c.moveTo(x + dx + r * k, y + dy); c.arc(x + dx, y + dy, r * k, 0, TAU); } c.fillStyle = col; c.fill(); }

  ART.tarn = {
    light: {
      dawn: { sky: ['#2a5ea9', '#8bb6dd', '#ffdcc2'], far: '#b9b8cf', mid: '#8087a8', near: '#4b556f', water: ['#f0d6cb', '#3a7fae', '#0c325a'], frame: '#232d44', glow: '#fff0d8', shade: 0 },
      noon: { sky: ['#1454aa', '#55a3df', '#d6f0fb'], far: '#b5c8dc', mid: '#7b8fae', near: '#48566f', water: ['#c4e8f4', '#1f7db6', '#082c5a'], frame: '#1e2a41', glow: '#ffffff', shade: 0 },
      dusk: { sky: ['#132a66', '#6b7fba', '#ffbb8c'], far: '#a58fa8', mid: '#6a6785', near: '#3c405a', water: ['#ffba95', '#3f6594', '#0a2147'], frame: '#181c34', glow: '#ffe2bc', shade: .05 },
      night: { sky: ['#030a1e', '#0a2043', '#264e78'], far: '#3b5577', mid: '#24385a', near: '#14233d', water: ['#5a8bb1', '#143d64', '#041328'], frame: '#050c1b', glow: '#f2f8ff', shade: .28 },
    },
    far(c, w, hz, u, L) {
      const r = seeded(21), K = rockOf(L), ch = hz - u * .135, haze = k => Object.fromEntries(Object.entries(K).map(([n, v]) => [n, mix(v, L.sky[2], k)])), X = w * .475;
      // so high up that the stars are out by day
      const s = seeded(9); for (let i = 0; i < 46; i++) { const y = s(), a = (1 - y) * .75 * (1 - L.night); dot(c, s() * w, y * hz * .6, .5 + s() * .7, .5 + s() * .7, alpha('#ffffff', a)); }
      // a sea of cloud, with other people's mountains sticking out of it
      for (const [x, ht, wd] of [[.3, .13, .1], [.41, .19, .13], [.55, .12, .1], [.68, .1, .11], [.8, .13, .13], [.92, .1, .1]]) peak(c, x * w, ch + u * .03, u * ht, u * wd, haze(.6));
      const lit = mix(L.sky[2], tone(L, '#ffffff', '#fff0dc', '#8fb0d0'), .7), dim = mix(L.sky[2], tone(L, '#9fc2e0', '#a78fb8', '#1f3f66'), .55), row = (y, k, n) => { const set = []; for (let i = 0; i < n; i++) set.push([(i + r() * .8) / n * w * 1.1 - w * .05, y + r() * k * .5, k * (.7 + r() * .7)]); billow(c, set, lit); c.fillStyle = mix(lit, dim, .5); c.fillRect(0, y + k * .4, w, hz - y); billow(c, set, mix(lit, dim, .5), -k * .22, k * .3, .92); };
      row(ch + u * .01, u * .016, 34); row(ch + u * .034, u * .024, 24);
      // a hole in it, and home at the bottom of the hole
      const Y = ch + u * .07, q = pts => pts.map(p => [X + p[0] * u, Y + p[1] * u]), grass = mix(tone(L, '#79b77c', '#8f9a74', '#23514f'), L.sky[1], .28), wood = mix(tone(L, '#3f8a62', '#57705f', '#143b3f'), L.sky[1], .2);
      curve(c, q([[-.15, .01], [-.11, -.026], [-.02, -.036], [.08, -.032], [.145, -.012], [.15, .03], [0, .05], [-.13, .04]]), grass); curve(c, q([[.03, -.034], [.09, -.03], [.145, -.012], [.12, .0], [.05, -.016]]), mix(grass, '#f4e6a0', .3));
      for (const [x, y, k] of [[-.115, -.004, .009], [-.1, -.012, .011], [-.084, -.006, .009], [-.03, -.022, .008], [-.018, -.018, .009], [.108, .0, .009], [.12, .006, .008]]) dot(c, X + x * u, Y + y * u, k * u, k * u, wood);
      dot(c, X + u * .018, Y + u * .006, u * .046, u * .012, mix(tone(L, '#3f9f95', '#e0a487', '#4f8f95'), L.sky[1], .15)); dot(c, X + u * .012, Y + u * .008, u * .036, u * .0075, mix(tone(L, '#2f8a86', '#7c8a86', '#1c5a63'), L.sky[1], .1));
      const hx = X - u * .058, hy = Y + u * .0; poly(c, [[hx - u * .01, hy], [hx - u * .01, hy - u * .011], [hx, hy - u * .02], [hx + u * .01, hy - u * .011], [hx + u * .01, hy]], tone(L, '#f6ecd0', '#d9b09a', '#2c4a5c')); poly(c, [[hx - u * .013, hy - u * .009], [hx, hy - u * .021], [hx + u * .013, hy - u * .009]], tone(L, '#c5584a', '#8f4a4d', '#1a2f45')); c.fillStyle = tone(L, '#5f93a5', '#ffd779', '#ffdc84'); c.fillRect(hx - u * .004, hy - u * .007, u * .006, u * .005);
      const cx = X + u * .083, cy = Y + u * .013, cow = tone(L, '#ffffff', '#ffeedd', '#c3d2e2'), ink = tone(L, '#2b3340', '#3a2f42', '#0c1a2c'); c.fillStyle = cow; c.fillRect(cx - u * .009, cy - u * .0105, u * .018, u * .0075); for (const x of [-.0085, -.005, .003, .0065]) c.fillRect(cx + x * u, cy - u * .004, u * .002, u * .005); c.fillRect(cx + u * .008, cy - u * .0135, u * .006, u * .005); c.fillStyle = ink; c.fillRect(cx - u * .006, cy - u * .0105, u * .005, u * .004); c.fillRect(cx + u * .002, cy - u * .008, u * .005, u * .005); c.fillRect(cx + u * .012, cy - u * .011, u * .002, u * .0025);
      const lip = [[-.17, .02, .03], [-.13, .038, .026], [-.085, .046, .024], [-.035, .055, .026], [.02, .052, .024], [.07, .056, .026], [.12, .04, .026], [.165, .018, .03], [-.2, -.01, .028], [.2, -.012, .026]].map(p => [X + p[0] * u, Y + p[1] * u, p[2] * u]); billow(c, lip, lit); billow(c, lip, mix(lit, dim, .5), -u * .005, u * .008, .92);
      row(ch + u * .125, u * .034, 17);
      // our own mountains, coming up out of the lake
      const near = haze(.12); peak(c, w * -.04, hz + 2, u * .3, u * .2, haze(.28)); peak(c, w * .115, hz + 2, u * .43, u * .25, near); peak(c, w * .29, hz + 2, u * .16, u * .13, near); peak(c, w * .885, hz + 2, u * .13, u * .13, haze(.28)); peak(c, w * 1.02, hz + 2, u * .37, u * .2, near);
      // the needle
      const nx = w * .625, N = pts => pts.map(p => [nx + p[0] * u, hz + p[1] * u]); poly(c, N([[-.05, .004], [-.036, -.06], [-.028, -.07], [-.02, -.15], [-.013, -.16], [-.009, -.245], [.009, -.25], [.014, -.18], [.021, -.17], [.026, -.09], [.036, -.08], [.052, .004]]), near.dark); poly(c, N([[.001, -.248], [.009, -.25], [.014, -.18], [.021, -.17], [.026, -.09], [.036, -.08], [.052, .004], [.012, .004], [.016, -.05], [.004, -.1], [.008, -.16]]), near.lit);
      put(c, nx, hz - u * .247, u * .05, 0, g => goat(g, L));
    },
    water(c, w, h, hz, u, L) {
      mirror(c, w, h, hz, u, L, .6, .004); streaks(c, w, h, hz, u, L, 34);
      const K = rockOf(L), r = seeded(41); for (let i = 0; i < w / (u * .022); i++) { const x = (i + r()) * u * .022, e = Math.abs(x / w - .47), k = u * (.006 + r() * .01) * (.45 + e * 2.6); poly(c, [[x - k * 1.5, hz + u * .005], [x - k * .9, hz - k * .9], [x + k * .4, hz - k * 1.2], [x + k * 1.5, hz + u * .005]], K.dark); poly(c, [[x, hz - k * 1.05], [x + k * .4, hz - k * 1.2], [x + k * 1.5, hz + u * .005], [x + k * .3, hz + u * .005]], K.lit); }
    },
  };

'''
s=s[:a]+tarn+s[a:]
s=s.replace("rose, briar, pine, hut };","rose, briar, pine, hut, goat, peak };")
open(p,'w').write(s)
