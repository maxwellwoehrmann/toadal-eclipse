p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
s=s.replace("dawn: { sky: ['#7fae8c', '#d3dfb0', '#fff0c6'], far: '#b2d0a0', mid: '#69a079'","dawn: { sky: ['#82ab95', '#dcdcb2', '#ffe8bd'], far: '#bccfa2', mid: '#6f9f7c'")
a=s.index("  TE._b = {")
moat=r'''  /* ---------- the castle moat ---------- */
  // The castle, in units of u, with (0,0) where its middle meets the water.
  function castle(c, L) {
    const stone = tone(L, '#cbc1dc', '#c08aa6', '#4c4a89'), lit = tone(L, '#f4eaec', '#f7c09c', '#7d7bb8'), dark = tone(L, '#a196c0', '#85608f', '#35346d'), roof = tone(L, '#5c6db3', '#4c3c84', '#232259'), roofLit = tone(L, '#8a9ad6', '#8a62a4', '#45468f'), glow = mix(tone(L, '#f0d59a', '#ffd779', '#ffdc84'), L.sky[1], .08);
    const haze = k => col => mix(col, L.sky[1], k), box = (x0, y0, x1, y1, col) => { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); };
    const drum = (x, wd, top, f = q => q) => { box(x - wd / 2, top, x + wd / 2, 0, f(stone)); box(x - wd / 2, top, x - wd * .24, 0, f(dark)); box(x + wd * .18, top, x + wd / 2, 0, f(lit)); };
    const cone = (x, hw, y, ht, f = q => q) => { for (const [k, col] of [[-1, f(roof)], [.12, f(roofLit)]]) { c.beginPath(); c.moveTo(x, y - ht); c.quadraticCurveTo(x + hw * .3, y - ht * .3, x + hw, y); c.quadraticCurveTo(x + hw * .5, y + hw * .2, x + hw * k, y + (k < 0 ? 0 : hw * .2)); if (k < 0) c.quadraticCurveTo(x - hw * .3, y - ht * .3, x, y - ht); c.closePath(); c.fillStyle = col; c.fill(); } };
    const teeth = (x0, x1, y, n, col) => { const s = (x1 - x0) / (n * 2 - 1); for (let i = 0; i < n; i++) box(x0 + i * 2 * s, y - s * 1.1, x0 + (i * 2 + 1) * s, y + .002, col); };
    const slit = (x, y, k = 1, col = dark) => { c.beginPath(); c.roundRect(x - .004 * k, y - .012 * k, .008 * k, .024 * k, .004 * k); c.fillStyle = col; c.fill(); };
    // towers at the back
    const f = haze(.32); drum(-.165, .05, -.2, f); cone(-.165, .034, -.197, .085, f); drum(.078, .042, -.235, f); cone(.078, .029, -.232, .08, f); drum(.158, .036, -.16, f); cone(.158, .025, -.157, .065, f); slit(-.165, -.165, 1, glow); slit(.08, -.2, 1, glow);
    // the keep
    const g = haze(.14); box(-.12, -.16, .115, 0, g(stone)); box(.08, -.16, .115, 0, g(lit)); teeth(-.12, .115, -.16, 9, g(stone));
    // her tower
    drum(-.035, .07, -.24); poly(c, [[-.07, -.22], [-.086, -.24], [-.086, -.318], [.016, -.318], [.016, -.24], [0, -.22]], stone); poly(c, [[-.07, -.22], [-.086, -.24], [-.086, -.318], [-.068, -.318], [-.068, -.24], [-.058, -.22]], dark); poly(c, [[-.02, -.22], [-.008, -.24], [-.008, -.318], [.016, -.318], [.016, -.24], [0, -.22]], lit); cone(-.035, .064, -.312, .112);
    // the wall, the corner and the gate
    box(-.28, -.082, .21, 0, stone); teeth(-.28, .2, -.082, 19, stone); box(-.28, -.074, .2, -.07, dark); drum(-.28, .066, -.13); cone(-.28, .046, -.127, .09);
    box(.196, -.15, .256, 0, stone); box(.196, -.15, .21, 0, dark); box(.256, -.15, .288, 0, lit); box(.19, -.158, .258, -.148, stone); box(.258, -.158, .294, -.148, lit); teeth(.19, .258, -.158, 4, stone); teeth(.262, .294, -.158, 2, lit);
    for (const [x, y] of [[-.21, -.045], [-.14, -.045], [-.07, -.045], [0, -.045], [.07, -.045], [.14, -.045], [.23, -.1]]) slit(x, y); slit(-.275, -.095, 1, glow);
    c.beginPath(); c.moveTo(.263, -.012); c.lineTo(.263, -.062); c.quadraticCurveTo(.2725, -.084, .282, -.062); c.lineTo(.282, -.012); c.closePath(); c.fillStyle = mix(dark, '#1b1230', .5); c.fill(); poly(c, [[.268, -.012], [.268, -.05], [.282, -.054], [.282, -.012]], glow);
    box(-.313, -.011, .288, 0, dark);
    return { stone, lit, dark, glow };
  }

  ART.moat = {
    light: {
      dawn: { sky: ['#8c9cd4', '#e2bbd4', '#ffe6cb'], far: '#c5abcb', mid: '#8f88b8', near: '#4b5a86', water: ['#f2cfd2', '#8a8fc2', '#343a74'], frame: '#2a2b5c', glow: '#fff1d6', shade: 0 },
      noon: { sky: ['#7aa4e0', '#b7ccf0', '#f7eef4'], far: '#b0b6e0', mid: '#808dc4', near: '#445f98', water: ['#e0e2f6', '#7b92cf', '#2f468c'], frame: '#27396f', glow: '#fffbe8', shade: 0 },
      dusk: { sky: ['#383380', '#c2689c', '#ffc488'], far: '#b3709b', mid: '#785391', near: '#413870', water: ['#ffc090', '#885a9a', '#282461'], frame: '#1e194a', glow: '#ffe2ac', shade: .05 },
      night: { sky: ['#10103a', '#292968', '#5c5599'], far: '#434180', mid: '#2d2c66', near: '#1e1e4f', water: ['#7d78bf', '#33336f', '#0f1036'], frame: '#0a0a2a', glow: '#fdf3d0', shade: .28 },
    },
    far(c, w, hz, u, L) {
      ridge(c, w, hz, u * .2, 11, mix(L.far, L.sky[2], .5), 4, hz + 4); ridge(c, w, hz, u * .13, 3, L.far, 6, hz + 4);
      c.save(); c.translate(w * .345, hz); c.scale(u, u); castle(c, L); c.restore();
    },
    water(c, w, h, hz, u, L) { mirror(c, w, h, hz, u, L, .62, .008); streaks(c, w, h, hz, u, L); },
  };

'''
s=s[:a]+moat+s[a:]
open(p,'w').write(s)
