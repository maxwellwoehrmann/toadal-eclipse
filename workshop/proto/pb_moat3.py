p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
# jagged cracks round the mark
a=s.index("    for (const [a, l] of [[-1.1, .5]"); b=s.index("  function stoneOf(L)")
s=s[:a]+r'''    c.beginPath(); for (const [x, y, d] of [[.2, -.62, 1], [-.62, -.1, -1], [.62, .1, 1], [-.12, .62, -1]]) { const X = x * 1.5, Y = y * 1.5; c.moveTo(x, y); c.lineTo((x + X) / 2 + d * .07, (y + Y) / 2); c.lineTo((x + X) / 2 - d * .02, (y + Y) / 2 + .09); c.lineTo(X, Y); } c.lineWidth = .045; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); c.restore();
  }
'''+s[b:]
# bridge: thinner chains, ends at the bank
s=s.replace("[[.291, -.128, .448, -.022, .003], [.284, -.122, .44, -.016, .0042]]","[[.291, -.128, .444, -.021, .0022], [.284, -.122, .436, -.016, .0032]]").replace("k > .004 ? ink","k > .003 ? ink")
s=s.replace("[(x0 + x1) / 2, (y0 + y1) / 2 + .004]","[(x0 + x1) / 2, (y0 + y1) / 2 + .008]")
s=s.replace("poly(c, [[.272, -.0185], [.462, -.0185], [.468, -.012], [.278, -.012]], board); box(.278, -.0125, .468, -.004, wood); for (let i = 0; i < 11; i++)","poly(c, [[.272, -.0185], [.456, -.0185], [.456, -.012], [.278, -.012]], board); box(.278, -.0125, .456, -.004, wood); for (let i = 0; i < 10; i++)")
# the castle is painted to one side whenever the light changes, and put down twice
a=s.index("  // A long thin flag with a cut in the end")
s=s[:a]+r'''  // Painted to one side when the light changes, and put down twice: under the clouds, to be reflected, and again over them.
  let keep = null;
  function raise(c, X, hz, u, L) {
    const k = c.getTransform().a; if (!keep || keep.L !== L || keep.u !== u || keep.k !== k) { const cv = keep ? keep.cv : document.createElement('canvas'); cv.width = Math.ceil(u * k * .83); cv.height = Math.ceil(u * k * .45); const g = cv.getContext('2d'); g.scale(k * u, k * u); g.translate(.36, .44); castle(g, L); keep = { cv, L, u, k }; }
    c.drawImage(keep.cv, Math.round((X - u * .36) * k) / k, Math.round((hz - u * .44) * k) / k, keep.cv.width / k, keep.cv.height / k);
  }
'''+s[a:]
s=s.replace("      c.save(); c.translate(X, hz); c.scale(u, u); castle(c, L); c.restore(); if (!waving) flags(c, X, hz, u, L, 1);","      raise(c, X, hz, u, L); if (!waving) flags(c, X, hz, u, L, 1);")
# swan, briars, pads
a=s.index("  ART.moat = {")
s=s[:a]+r'''  function swan(c, s, L) {
    const white = tone(L, '#ffffff', '#fff0e2', '#c3c2e8'), grey = tone(L, '#c9cde8', '#d3a3b4', '#7f7dba');
    curve(c, [[-.5, -.02], [-.62, -.34], [-.3, -.3], [.1, -.36], [.36, -.2], [.34, 0], [0, .06]].map(p => [p[0] * s, p[1] * s]), white); curve(c, [[-.5, -.02], [-.5, -.16], [-.2, -.1], [.1, -.04], [.3, -.02], [0, .06]].map(p => [p[0] * s, p[1] * s]), grey);
    line(c, [[.3, -.14], [.44, -.38], [.3, -.62], [.42, -.82]].map(p => [p[0] * s, p[1] * s]), s * .12, white); dot(c, s * .45, -s * .83, s * .1, s * .075, white); poly(c, [[.52, -.88], [.7, -.79], [.52, -.77]].map(p => [p[0] * s, p[1] * s]), '#f0913a');
  }

  // A stem that gets thinner: the outline of a curve.
  function taper(c, pts, w0, w1, col) {
    const n = pts.length - 1, side = d => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], k = d * (w0 + (w1 - w0) * i / n) / 2 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); return [p[0] - (b[1] - a[1]) * k, p[1] + (b[0] - a[0]) * k]; });
    curve(c, side(1).concat(side(-1).reverse()), col);
  }
  // Briars, curling at the ends like the border of an old book.
  function briar(c, pts, curl, col, rib, t, seed) {
    const [x, y, r, a0, d] = curl, all = pts.slice(); for (let i = 0; i < 11; i++) { const a = a0 + d * i * .72, k = r * (1 - i / 12.5); all.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } const sway = all.map(p => [p[0] + Math.sin(t * .8 + seed + p[1] * 3) * p[1] * -.012, p[1]]);
    taper(c, sway, .017, .004, col);
    for (let i = 1; i < pts.length; i++) { const p = sway[i], q = sway[i + 1], e = i % 2 ? 1 : -1, a = Math.atan2(q[1] - p[1], q[0] - p[0]), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], X = Math.cos(a + e * 1.2), Y = Math.sin(a + e * 1.2);
      poly(c, [[m[0] - Math.cos(a) * .008, m[1] - Math.sin(a) * .008], [m[0] + X * .02, m[1] + Y * .02], [m[0] + Math.cos(a) * .008, m[1] + Math.sin(a) * .008]], col);
      for (const [b, s] of [[-e * .9, .05], [-e * 1.75, .042]]) put(c, p[0], p[1], s, a + b, g => { curve(g, [[0, 0], [.3, -.3], [.72, -.24], [1.1, 0], [.72, .24], [.3, .3]], col); line(g, [[.1, 0], [.9, 0]], .05, rib); }); }
    return sway;
  }
  function rose(c, x, y, s, col, dark, light) {
    for (let i = 0; i < 5; i++) dot(c, x + Math.cos(i * 1.257 + .3) * s * .48, y + Math.sin(i * 1.257 + .3) * s * .48, s * .6, s * .58, i < 3 && i > 0 ? dark : col); dot(c, x + s * .1, y - s * .1, s * .58, s * .56, light);
    c.beginPath(); for (let i = 0; i < 15; i++) { const a = -1 + i * .62, k = s * (.05 + i * .042); c.lineTo(x + s * .04 + Math.cos(a) * k, y - s * .04 + Math.sin(a) * k * .94); } c.lineWidth = s * .1; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = dark; c.stroke();
  }

'''+s[a:]
a=s.index("    extra(c, w, h, hz, u, L, t) { waving = true;"); b=s.index("  };\n",a)
s=s[:a]+r'''    extra(c, w, h, hz, u, L, t) {
      const X = w * .345; waving = true; raise(c, X, hz, u, L); flags(c, X, hz, u, L, t);
      const x = ((t * .005 + .42) % 1.3 - .15) * w, y = hz + u * (.034 + Math.sin(t * 1.1) * .0008), s = u * .058; c.save(); c.translate(x, y); c.save(); c.globalAlpha = .28; c.scale(1, -1); swan(c, s, L); c.restore(); swan(c, s, L); c.restore(); dot(c, x - s * .05, y + s * .05, s * .62, s * .035, alpha(L.water[0], .7));
    },
    // Lily pads. Now and then one with a crown on it, and now and then a piece of the castle.
    pad(c, x, y, r, o = {}) {
      const n = o.notch === undefined ? -.5 : o.notch, kind = Math.abs(Math.round(n * 2.3)) % 5;
      if (kind === 3) {
        const q = pts => pts.map(p => [x + p[0] * r, y + p[1] * r]), slab = (pts, col) => { poly(c, q(pts), col); c.lineWidth = r * .07; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };
        dot(c, x, y + r * .22, r * 1.06, r * .32, 'rgba(18,16,60,.36)'); slab([[-.88, .1], [.9, .1], [.86, .34], [-.84, .34]], '#6b6192'); slab([[-.7, -.24], [.76, -.24], [.9, .1], [-.88, .1]], '#a99fc4');
        curve(c, q([[-.86, .02], [-.6, -.25], [-.1, -.27], [.42, -.22], [.62, -.06], [.3, .02], [.16, .14], [.08, .24], [-.02, .15], [-.2, .13], [-.3, .28], [-.42, .14], [-.62, .15], [-.72, .2]]), '#6f9a55'); curve(c, q([[-.5, -.2], [-.1, -.23], [.36, -.19], [.44, -.1], [.1, -.06], [-.3, -.09]]), '#9cc06a');
        line(c, q([[.5, .16], [.44, .24], [.52, .34]]), r * .025, '#463c70'); return;
      }
      TE.backdrop.pad(c, x, y, r, null, { notch: n, rim: '#22554f', dark: '#33795f', light: '#94cb84' }); if (kind) return;
      const s = r * .3, X = x + r * .8, Y = y + r * .06, p = pts => pts.map(q => [X + q[0] * s, Y + q[1] * s]);
      dot(c, X, Y + s * .04, s * .5, s * .16, '#22554f'); poly(c, p([[-.42, 0], [-.62, -.78], [-.26, -.46], [0, -1], [.26, -.46], [.62, -.78], [.42, 0]]), '#ffcf4a'); poly(c, p([[-.42, 0], [-.62, -.78], [-.26, -.46], [-.1, 0]]), '#e09a2c'); dot(c, X, Y, s * .42, s * .13, '#ffcf4a'); for (const [a, b] of [[-.62, -.8], [0, -1.02], [.62, -.8]]) dot(c, X + a * s, Y + b * s, s * .12, s * .12, '#fff3c4');
    },
    front(c, w, h, u, L, t) {
      const f = L.frame, f2 = mix(L.frame, L.near, .55), rib = mix(L.frame, L.near, .7), cols = [tone(L, '#f3d6a8', '#f2bd86', '#8d84b8'), tone(L, '#c99a78', '#b9705f', '#565090'), tone(L, '#fff1d0', '#ffe0a8', '#b5aede')], r = seeded(12);
      for (const d of [1, -1]) {
        const X = d > 0 ? 0 : w; for (let i = 0; i < 6; i++) blade(c, X + d * u * (r() * .12 - .02), h + 6, u * (.16 + r() * .24), d * u * (.02 + r() * .07), Math.sin(t * .8 + i * 2 + d) * u * .006, u * .02, f2);
        c.save(); c.translate(X, h); c.scale(d * u, u); const k = d > 0 ? 1 : 1.16, m = pts => pts.map(p => [p[0], p[1] * k]);
        const A = briar(c, m([[-.03, .04], [.04, -.06], [.006, -.16], [.062, -.255], [.024, -.35]]), [.062, -.43 * k, .042, 2.6, 1], f, rib, t, d); const B = briar(c, m([[.05, .04], [.105, -.05], [.072, -.13], [.118, -.2]]), [.105, -.262 * k, .034, .8, -1], f, rib, t, d + 2);
        rose(c, A[3][0] + .004, A[3][1], .034, ...cols); rose(c, B[2][0] - .002, B[2][1] + .008, .029, ...cols); rose(c, A[1][0] - .012, A[1][1] - .01, .036, ...cols); c.restore();
      }
    },
'''+s[b:]
s=s.replace("princess, splat, castle, put };","princess, splat, castle, put, swan, rose, briar };")
open(p,'w').write(s)
