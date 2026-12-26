p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
# bromeliads on the trunks
a=s.index("  // The near ones go straight up out of the picture."); b=s.index("  ART.forest = {")
s=s[:a]+r'''  // A plant that lives on other plants: a rosette of straps with a hot spike in the middle.
  function bromeliad(c, x, y, s, col, col2, hot) {
    for (const [a, k] of [[-1.15, .8], [1.2, .8], [-.62, 1], [.66, 1]]) blade(c, x, y, s * k * .8, a * s * .75, 0, s * .2, k > .9 ? col2 : col);
    for (const [d, h, k] of [[0, 1.12, 1], [-1, .5, .8], [1, .62, .8], [-1, .78, .66], [1, .9, .6]]) { c.beginPath(); c.moveTo(x - s * .05, y - s * h * .55); c.quadraticCurveTo(x + d * s * .3 * k, y - s * h * .72, x + d * s * .36 * k, y - s * h * .98); c.quadraticCurveTo(x + d * s * .02, y - s * h * .86, x + s * .05, y - s * h * .55); c.closePath(); c.fillStyle = hot; c.fill(); }
    blade(c, x, y - s * .1, s * 1.06, 0, 0, s * .16, hot);
    for (const [a, k] of [[-.2, .5], [.24, .5]]) blade(c, x + a * s * .3, y + s * .03, s * k, a * s * 1.4, 0, s * .2, col);
  }
  // The near ones go straight up out of the picture. They are painted twice: once to be reflected, once in front of the clouds.
  function pillars(c, w, hz, u, L) {
    const col = mix(L.near, L.mid, .3), light = mix(L.near, L.mid, .68), hot = tone(L, HOT, '#ff5a30', '#b8442f');
    for (const [x, s] of [[w * .15, u * .058], [w * .968, u * .05]]) {
      c.beginPath(); c.moveTo(x - s * .4, -4); c.quadraticCurveTo(x - s * .56, hz * .5, x - s * .5, hz - s * 1.9); c.quadraticCurveTo(x - s * .62, hz - s * .5, x - s * 1.7, hz + 2); c.lineTo(x + s * 1.9, hz + 2); c.quadraticCurveTo(x + s * .7, hz - s * .6, x + s * .5, hz - s * 2.1); c.quadraticCurveTo(x + s * .44, hz * .5, x + s * .46, -4); c.closePath(); c.fillStyle = col; c.fill();
      c.beginPath(); c.moveTo(x + s * .46, -4); c.quadraticCurveTo(x + s * .44, hz * .5, x + s * .5, hz - s * 2.1); c.quadraticCurveTo(x + s * .7, hz - s * .6, x + s * 1.9, hz + 2); c.lineTo(x + s * 1.25, hz + 2); c.quadraticCurveTo(x + s * .4, hz - s * .8, x + s * .24, hz - s * 2.2); c.quadraticCurveTo(x + s * .16, hz * .5, x + s * .2, -4); c.closePath(); c.fillStyle = light; c.fill();
      line(c, [[x - s * .14, hz - s * 1.9], [x - s * .2, hz - s * .9], [x - s * .75, hz]], s * .1, L.near);
    }
    line(c, [[w * .15 + u * .02, -4], [w * .15 + u * .07, hz * .34], [w * .15 + u * .135, hz * .3], [w * .15 + u * .2, -4]], u * .006, col); line(c, [[w * .15 - u * .02, -4], [w * .15 - u * .07, hz * .42], [w * .15 - u * .16, -4]], u * .006, col);
    bromeliad(c, w * .15 + u * .012, hz * .56, u * .07, L.near, light, hot); bromeliad(c, w * .968 - u * .012, hz * .74, u * .055, L.near, light, hot);
  }

'''+s[b:]
# shafts of light, right after the falls
s=s.replace("      // layer after layer of wood, each with mist in its feet\n", r'''      for (const [a, b, k] of [[.98, .62, .07], [.86, .42, .1], [.7, .2, .06]]) poly(c, [[w * a, -4], [w * a + u * k, -4], [w * b + u * k * 1.9, hz], [w * b, hz]], alpha(L.glow, .13));
      // layer after layer of wood, each with mist in its feet
''')
# hot flowers along the bank
s=s.replace("j % 2 ? L.near : mix(L.near, L.mid, .4)); } }\n    },\n    // The giant water lily", r'''j % 2 ? L.near : mix(L.near, L.mid, .4)); } }
      const hot = tone(L, HOT, '#ff5a30', '#a83d2e'); for (const x of [.055, .3, .335, .54, .71, .89]) bromeliad(c, x * w, hz + 1, u * .036, L.near, mix(L.near, L.mid, .4), hot);
    },
    // The giant water lily''')
s=s.replace("ry = r * .34, t = r * .085, y1 = y - t * .4","ry = r * .34, t = r * .095, y1 = y - t * .4")
# extra: falling water and drifting mist
a=s.index('    extra(c, w, h, hz, u, L, t) { pillars'); b=s.index('    front(c, w, h, u, L, t) {',a)
s=s[:a]+r'''    extra(c, w, h, hz, u, L, t) {
      const X = w * .43; c.save(); c.setLineDash([u * .03, u * .05]);
      for (const [x, k, v] of [[-.009, .004, .3], [.003, .005, .36], [.013, .003, .32]]) { c.beginPath(); c.moveTo(X + x * u, hz - u * .36); c.quadraticCurveTo(X + x * u * .8, hz - u * .2, X + x * u * 1.6, hz - u * .06); c.lineDashOffset = -t * u * v; c.lineWidth = u * k; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); } c.restore();
      for (const [y, k, v] of [[.055, .3, .012], [.03, .22, -.016]]) { const x = ((k + t * v) % 1.4 + 1.4) % 1.4 * w - w * .2; dot(c, x, hz - y * u, k * u, u * .016, alpha(L.sky[2], .22)); }
      pillars(c, w, hz, u, L);
    },
'''+s[b:]
# somebody in the leaves
a=s.index('      leaf(c, MONSTERA, -u * .11, h + u * .02, u * .32')
s=s[:a]+r'''      // and somebody. They shut now and then, and then there is nobody
      const e = t % 13, open = e > 10.4 ? 0 : e % 4.3 < .16 ? .15 : 1, lx = Math.sin(t * .37) * u * .0035; curve(c, [[-9, h - u * .47], [u * .05, h - u * .43], [u * .085, h - u * .36], [u * .075, h - u * .3], [u * .03, h - u * .25], [-9, h - u * .26]], mix(f, '#000000', .35));
      if (open) for (const d of [0, 1]) { const x = u * (.022 + d * .034), y = h - u * (.355 + d * .006); dot(c, x, y, u * .0135, u * .0135 * open, '#f6e27a'); dot(c, x + lx, y, u * .0045, u * .0105 * open, '#12201a'); if (open === 1) dot(c, x + u * .004, y - u * .005, u * .0032, u * .0032, '#ffffff'); }
'''+s[a:]
open(p,'w').write(s)
