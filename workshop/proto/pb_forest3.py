p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
a=s.index('  const BANANA'); b=s.index('  /* ---------- the rainforest')
s=s[:a]+r'''  const BANANA = [[0, -1.03], [.06, -.94], [.13, -.78], [.155, -.64], [.15, -.57], [.05, -.5], [.165, -.54], [.17, -.4], [.15, -.24], [.09, -.08], [0, 0]];
  const VEINS = new Map([[MONSTERA, [[-.72, .11, -.83], [-.54, .29, -.61], [-.33, .37, -.35], [-.12, .4, -.13], [0, .3, .09]]], [BANANA, [[-.66, .08, -.78], [-.44, .11, -.6], [-.3, .13, -.42], [-.12, .1, -.24]]]]);
  function leaf(c, half, x, y, s, rot, col, rib, bend = 0, thin = 1) {
    const b = p => [p[0] * thin + bend * p[1] * p[1], p[1]];
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); curve(c, mirrored(half).map(b), col); line(c, [[0, .3], [0, 0], [0, -.5], [0, -.95]].map(b), .02, rib);
    c.beginPath(); for (const v of VEINS.get(half)) for (const d of [-1, 1]) { const p = b([0, v[0]]), q = b([d * v[1], v[2]]); c.moveTo(p[0], p[1]); c.quadraticCurveTo((p[0] + q[0]) / 2, Math.max(p[1], q[1]) - .01, q[0], q[1]); } c.lineWidth = .012; c.strokeStyle = rib; c.stroke();
    c.restore();
  }

'''+s[b:]
a=s.index('    front(c, w, h, u, L, t) {\n      const f = L.frame, f2'); b=s.index('    },\n  };\n',a)
s=s[:a]+r'''    front(c, w, h, u, L, t) {
      const f = L.frame, f2 = mix(L.frame, L.near, .55), rib = mix(L.frame, L.near, .65), rib2 = mix(L.near, L.mid, .3), sw = i => Math.sin(t * .8 + i) * .03;
      // vines from somewhere above
      for (const [x, y, i] of [[u * .035, .5, 1], [u * .1, .3, 2], [w - u * .03, .42, 3]]) { const s = Math.sin(t * .6 + i * 2) * u * .012, H = h * y; line(c, [[x, -4], [x + u * .008, H * .5], [x + s, H]], u * .006, f2); for (let j = 1; j < 9; j++) { const k = j / 8.4, d = j % 2 ? 1 : -1; dot(c, x + s * k * k + d * u * .013, H * k, u * .014, u * .008, f2, d * .7); } }
      // leaves bigger than any toad
      leaf(c, BANANA, u * .0, h + u * .04, u * .6, .06 + sw(1), f2, rib2, .14); leaf(c, MONSTERA, -u * .1, h - u * .3, u * .24, .8 + sw(2), f2, rib2, .1);
      leaf(c, MONSTERA, -u * .09, h - u * .02, u * .33, .42 + sw(4), f, rib, .06);
      leaf(c, BANANA, w + u * .0, h + u * .04, u * .64, -.05 - sw(5), f2, rib2, -.14); leaf(c, BANANA, w - u * .02, h + u * .04, u * .42, -.3 - sw(6), f, rib, -.14); leaf(c, MONSTERA, w + u * .1, h - u * .06, u * .32, -.5 - sw(7), f, rib, -.06);
      leaf(c, MONSTERA, -u * .06, -u * .05, u * .24, 2.3 + sw(3), f, rib, .06);
'''+s[b:]
open(p,'w').write(s)
