p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
# warmer noon mist
s=s.replace("noon: { sky: ['#7cc09a', '#c4e6b4', '#f4f7ce'], far: '#a1d3a2'","noon: { sky: ['#78bf97', '#c6e5ad', '#fbf5c6'], far: '#a1d3a2'")
# the falls
a=s.index("      poly(c, at([[-.02, -.368]"); b=s.index("      mist(c, w, hz - u * .2, hz, haze, .8);")
s=s[:a]+r'''      c.beginPath(); smooth(c, at([[-.017, -.3], [-.015, -.24], [-.021, -.16], [-.026, -.08], [-.034, .01]]), false); smooth2(c, at([[.034, .01], [.03, -.08], [.02, -.17], [.021, -.25], [.017, -.32], [.019, -.369]])); c.lineTo(X + u * .03, hz - u * .382); c.lineTo(X - u * .004, hz - u * .382); c.lineTo(X - u * .017, hz - u * .369); c.closePath(); c.fillStyle = foam; c.fill();
      curve(c, at([[.05, -.262], [.058, -.262], [.06, -.18], [.066, -.1], [.074, 0], [.056, 0], [.056, -.1], [.053, -.19]]), alpha(foam, .8));
      line(c, at([[-.004, -.355], [-.002, -.27], [-.006, -.17], [-.008, -.07]]), u * .0045, alpha(dim, .6)); line(c, at([[.008, -.36], [.01, -.3], [.009, -.23]]), u * .003, alpha(dim, .5)); line(c, at([[.01, -.17], [.015, -.1], [.017, -.05]]), u * .004, alpha(dim, .45));
'''+s[b:]
# front
a=s.index('      // vines from somewhere above'); b=s.index('    },\n  };\n',a)
s=s[:a]+r'''      // vines from somewhere above
      for (const [x, y, i] of [[u * .03, .5, 1], [u * .085, .3, 2], [w - u * .025, .42, 3]]) { const s = Math.sin(t * .6 + i * 2) * u * .012, H = h * y; line(c, [[x, -4], [x + u * .008, H * .5], [x + s, H]], u * .006, f2); for (let j = 1; j < 9; j++) { const k = j / 8.4, d = j % 2 ? 1 : -1; dot(c, x + s * k * k + d * u * .013, H * k, u * .014, u * .008, f2, d * .7); } }
      // leaves bigger than any toad
      leaf(c, BANANA, -u * .035, h + u * .04, u * .5, .08 + sw(1), f2, rib2, .14); leaf(c, MONSTERA, -u * .15, h - u * .22, u * .25, .9 + sw(2), f2, rib2, .1);
      leaf(c, MONSTERA, -u * .11, h + u * .02, u * .32, .42 + sw(4), f, rib, .06);
      leaf(c, BANANA, w + u * .045, h + u * .04, u * .56, -.05 - sw(5), f2, rib2, -.14); leaf(c, BANANA, w + u * .03, h + u * .04, u * .36, -.3 - sw(6), f, rib, -.14); leaf(c, MONSTERA, w + u * .14, h - u * .02, u * .32, -.5 - sw(7), f, rib, -.06);
      leaf(c, MONSTERA, -u * .06, -u * .05, u * .23, 2.3 + sw(3), f, rib, .06);
'''+s[b:]
a=s.index('    extra(c, w, h, hz, u, L, t) { pillars')
s=s[:a]+r'''    // The giant water lily: a plate with its edge turned up, green inside and wine red outside.
    pad(c, x, y, r, o = {}) {
      const ry = r * .34, t = r * .085, y1 = y - t * .4, y2 = y + t * .9, n = o.notch === undefined ? -.5 : o.notch;
      dot(c, x, y + r * .13, r * 1.04, ry * 1.08, 'rgba(2,28,20,.34)');
      c.beginPath(); c.ellipse(x, y1, r, ry, 0, 0, Math.PI); c.ellipse(x, y2, r * .95, ry * .95, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = '#8a3a35'; c.fill();
      c.beginPath(); for (let i = 0; i < 9; i++) { const a = .24 + i * .333; c.moveTo(x + Math.cos(a) * r, y1 + Math.sin(a) * ry); c.lineTo(x + Math.cos(a) * r * .95, y2 + Math.sin(a) * ry * .95); } c.lineWidth = Math.max(.8, r * .022); c.strokeStyle = '#b9614f'; c.stroke();
      oval(c, x, y1, r, ry); c.fillStyle = '#397a3a'; c.fill(); c.save(); c.clip();
      oval(c, x, y2, r * .95, ry * .95); const g = c.createLinearGradient(x - r, y, x + r, y - ry); g.addColorStop(0, '#4a9a45'); g.addColorStop(1, '#b3d963'); c.fillStyle = g; c.fill();
      c.beginPath(); for (let i = 0; i < 11; i++) { const a = n + i * TAU / 11; c.moveTo(x, y2); c.lineTo(x + Math.cos(a) * r * .95, y2 + Math.sin(a) * ry * .95); } c.moveTo(x + r * .56, y2); c.ellipse(x, y2, r * .56, ry * .56, 0, 0, TAU); c.lineWidth = Math.max(.8, r * .014); c.strokeStyle = 'rgba(240,255,190,.36)'; c.stroke(); c.restore();
      oval(c, x, y1, r, ry); c.lineWidth = Math.max(1, r * .028); c.strokeStyle = '#cbe784'; c.stroke();
    },
'''+s[a:]
# smooth2: carry on a curve without lifting the pen
s=s.replace("  function poly(c, pts, col)","  function smooth2(c, pts) { c.lineTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; if (i < pts.length - 1) { const n = pts[i + 1]; c.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2); } else c.lineTo(q[0], q[1]); } }   // the same, without lifting the pen\n  function poly(c, pts, col)",1)
open(p,'w').write(s)
