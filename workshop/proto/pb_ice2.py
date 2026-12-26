p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
s=s.replace("  function dot(c, x, y, rx, ry, col, rot) { oval(c, x, y, rx, ry, rot); c.fillStyle = col; c.fill(); }","  function dot(c, x, y, rx, ry, col, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = col; c.fill(); }")
# smooth aurora
a=s.index("      for (let i = 0; i < 6; i++) { const k = ht * u * Math.pow"); b=s.index("    }\n  }\n",a)
s=s[:a]+r'''      for (let i = 0; i < 7; i++) { const k = ht * u * Math.pow((i + 1) / 7, 1.6); c.beginPath(); for (let j = 0; j <= 30; j++) c.lineTo(j / 30 * (w + 18) - 9, edge(j / 30)); for (let j = 30; j >= 0; j--) c.lineTo(j / 30 * (w + 18) - 9, edge(j / 30) - k * (.78 + .22 * Math.sin(j * .55 + p * 3))); c.closePath(); c.fillStyle = alpha(col, .07 * a); c.fill(); }
'''+s[b:]
# cracks that start wide at the hole and run out
a=s.index("      // cracks\n"); b=s.index("      // drifts, the light from the hut",a)
s=s[:a]+r'''      // cracks run out from it, wide at the hole and gone at the far end
      for (const [k, pts] of [[1, [[.68, .28], [.72, .325], [.745, .305], [.79, .35], [.83, .37], [.87, .35], [.93, .38]]], [.6, [[.745, .305], [.765, .24], [.81, .2], [.83, .15]]], [.6, [[.83, .37], [.845, .45], [.89, .5], [.9, .56]]], [1, [[.34, .37], [.29, .43], [.25, .42], [.2, .5], [.13, .54], [.08, .62]]], [.6, [[.25, .42], [.225, .34], [.17, .31], [.15, .26]]], [1.3, [[.55, .46], [.585, .57], [.63, .62], [.65, .74], [.71, .84], [.72, .97]]], [.8, [[.63, .62], [.7, .64], [.74, .7], [.8, .7]]], [1.1, [[.415, .43], [.375, .55], [.385, .66], [.34, .78], [.35, .9]]]]) {
        const q = P(pts); for (const [dy, col] of [[.0045, alpha(L.water[2], .55)], [0, snow]]) { c.beginPath(); c.moveTo(q[0][0] - u * .005 * k, q[0][1] + dy * u); q.slice(1).forEach((p, i) => c.lineTo(p[0] - u * .003 * k * (1 - (i + 1) / (q.length - 1)), p[1] + dy * u)); for (let i = q.length - 2; i >= 0; i--) c.lineTo(q[i][0] + u * .0035 * k * (1 - i / (q.length - 1)), q[i][1] + (dy + .0025 * k * (1 - i / (q.length - 1))) * u); c.closePath(); c.fillStyle = col; c.fill(); }
      }
'''+s[b:]
s=s.replace("alpha(L.glow, .13));\n      // where somebody has been skating","alpha(L.glow, .13 - L.night * .06));\n      // where somebody has been skating")
s=s.replace("c.save(); c.clip(); c.translate(0, u * .014); c.beginPath(); smooth(c, hole); const g","c.save(); c.clip(); c.translate(0, u * .018); c.beginPath(); smooth(c, hole); const g")
a=s.index("      if (L.dusk + L.night > .1) poly(c, [[w * .698"); b=s.index("  };\n",a)
s=s[:a]+r'''      if (L.dusk + L.night > .1) poly(c, [[w * .698, hz + u * .006], [w * .69 + u * .05, hz + u * .006], [w * .69 + u * .085, hz + u * .06], [w * .69 - u * .01, hz + u * .06]], alpha(glow, .34 * (L.dusk + L.night)));
    },
    extra(c, w, h, hz, u, L, t) {
      const col = tone(L, '#ffffff', '#f3e4ea', '#8fabc9'), r = seeded(33); clock = t;
      for (let i = 0; i < 6; i++) { const k = (t * .085 + i / 6) % 1; dot(c, w * .69 - u * (.037 + k * k * .09 - Math.sin(k * 9 + i) * .004), hz - u * (.176 + k * .12), u * (.007 + k * .02), u * (.006 + k * .015), alpha(col, .6 * (1 - k))); }
      for (let i = 0; i < 22; i++) { const v = .5 + r(), x = (r() + t * -.008 * v + Math.sin(t * .5 + i) * .006) % 1, y = (r() + t * .028 * v) % 1; dot(c, (x + 1) % 1 * w, y * h * .96, u * .0024 * v, u * .0024 * v, alpha(col, .8)); }
    },
    // Floes, and now and then a drift of snow.
    pad(c, x, y, r, o = {}) {
      const n = o.notch === undefined ? -.5 : o.notch, k = Math.abs(Math.round(n * 2.3)) % 3, d = k ? r : -r, q = pts => pts.map(p => [x + p[0] * d, y + p[1] * r]); dot(c, x, y + r * .16, r * 1.05, r * .34, 'rgba(10,44,84,.3)');
      if (k === 2) { curve(c, q([[-1.02, .14], [-.86, -.06], [-.5, -.22], [-.02, -.3], [.4, -.27], [.76, -.12], [1.03, .13], [.66, .29], [0, .34], [-.62, .3]]), '#fafdff'); curve(c, q([[-1.02, .14], [-.86, -.06], [-.68, -.02], [-.5, .12], [-.1, .2], [.36, .2], [.86, .22], [.5, .32], [0, .34], [-.62, .3]]), '#c3deef'); dot(c, x + d * .9, y + r * .2, r * .13, r * .1, '#c3deef'); dot(c, x + d * .92, y + r * .18, r * .11, r * .08, '#fafdff'); return; }
      const top = [[-1, .0], [-.8, -.19], [-.36, -.3], [.2, -.33], [.7, -.23], [1, -.04], [.86, .15], [.42, .28], [-.12, .32], [-.66, .21]];
      c.save(); c.translate(0, r * .13); curve(c, q(top), '#5e9fc6'); c.translate(0, -r * .06); curve(c, q(top), '#93c9e2'); c.restore(); curve(c, q(top), '#dcf0f9');
      curve(c, q([[-.72, -.1], [-.34, -.26], [.2, -.29], [.66, -.2], [.92, -.04], [.76, .1], [.3, .17], [-.1, .14], [-.4, .02]]), '#ffffff'); line(c, q([[-.86, .06], [-.6, .1], [-.46, .2]]), r * .022, '#93c9e2'); line(c, q([[-.6, .1], [-.42, .07]]), r * .018, '#93c9e2');
    },
    front(c, w, h, u, L, t) {
      const f = L.frame, f2 = mix(L.frame, L.near, .5), { snow, blue } = snowOf(L), head = mix('#7a5230', f, .3), R = seeded(31), sw = i => Math.sin(t * .8 + i) * u * .006, cold = mix(blue, L.near, .25);
      for (const side of [0, 1]) {
        const X = side ? w : 0, d = side ? -1 : 1;
        for (let i = 0; i < 7; i++) { const x = X + d * (R() * u * .14 - u * .02), hh = u * (.2 + R() * .3), l = d * u * (.03 + R() * .09), s = sw(i + side * 4); blade(c, x, h + 6, hh, l, s, u * .02, i % 3 ? f : f2); if (i % 2) blade(c, x + l * .42 + s * .4, h + 6 - hh * .62, hh * .385, l * .57, s * .6, u * .009, snow); }
        for (const [a, k, l] of side ? [[.05, .56, .03], [.11, .38, .05]] : [[.05, .46, .03], [.105, .33, .05]]) { const x = X + d * u * a, s = sw(side * 3 + k * 9); cattail(c, x, h + 4, u * k, d * u * l, s, f, head); dot(c, x + d * u * l + s, h + 4 - u * k + u * .004, u * k * .036, u * k * .03, snow); dot(c, x + d * u * l + s + u * k * .008, h + 4 - u * k - u * .006, u * k * .022, u * k * .022, snow); }
        curve(c, [[X - d * u * .1, h + 20], [X - d * u * .1, h - u * .07], [X + d * u * .03, h - u * .062], [X + d * u * .11, h - u * .028], [X + d * u * .19, h - u * .008], [X + d * u * .24, h + 20]], cold); curve(c, [[X - d * u * .1, h - u * .03], [X - d * u * .1, h - u * .072], [X + d * u * .03, h - u * .064], [X + d * u * .11, h - u * .03], [X + d * u * .18, h - u * .008], [X + d * u * .08, h - u * .018]], snow);
        // a bough across the corner, with icicles
        c.save(); c.translate(X, u * (side ? .335 : .215)); c.scale(d * u, u); c.rotate(Math.sin(t * .7 + side) * .012);
        c.beginPath(); for (let i = 0; i < 15; i++) { const k = i / 14, x = -.02 + k * .17, y = k * k * .062; for (const [a, l] of [[1.25, .036], [.7, .04], [-.25, .024]]) { c.moveTo(x, y); c.lineTo(x + Math.cos(a + k * .3) * l, y + Math.sin(a + k * .3) * l); } } c.lineWidth = .0052; c.lineCap = 'round'; c.strokeStyle = f2; c.stroke();
        taper(c, [[-.04, -.004], [.03, .004], [.09, .024], [.155, .066]], .014, .005, f);
        for (const [x, y, l] of [[.012, .012, .075], [.04, .018, .045], [.071, .03, .085], [.102, .044, .04], [.13, .06, .055]]) { poly(c, [[x - .0055, y], [x + .0055, y], [x, y + l]], alpha(cold, .95)); poly(c, [[x, y], [x + .0055, y], [x, y + l]], alpha(snow, .95)); }
        curve(c, [[-.05, -.03], [-.01, -.032], [.03, -.018], [.06, -.02], [.09, -.001], [.12, .012], [.15, .046], [.162, .072], [.14, .062], [.1, .032], [.05, .014], [-.05, .004]], snow); curve(c, [[-.05, -.01], [.0, -.008], [.05, .002], [.1, .02], [.14, .054], [.1, .034], [.05, .015], [-.05, .005]], cold); c.restore();
      }
    },
'''+s[b:]
s=s.replace("const { ART, ridge, blade } = TE.backdrop;","const { ART, ridge, blade, cattail } = TE.backdrop;")
open(p,'w').write(s)
