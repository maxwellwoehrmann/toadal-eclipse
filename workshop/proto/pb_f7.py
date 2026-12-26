p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
# the mirror, in whole device pixels so that the strips never overlap
a=s.index('  // Water with everything above it lying in it upside down.'); b=s.index('  // Long flat glints, small far away and wide close to.')
s=s[:a]+r'''  function still(c, w, h, hz, L) { const g = c.createLinearGradient(0, hz, 0, h); g.addColorStop(0, L.water[0]); g.addColorStop(.16, mix(L.water[0], L.water[1], .55)); g.addColorStop(.46, L.water[1]); g.addColorStop(1, L.water[2]); c.fillStyle = g; c.fillRect(0, hz, w, h - hz); }
  // Water with everything above it lying in it upside down, a strip at a time so that it wobbles. The picture is copied
  // off the canvas instead of being drawn again, so nothing shows through anything else.
  let glass = null;
  function mirror(c, w, h, hz, u, L, clear, wave) {
    const k = c.getTransform().a, W = c.canvas.width, H = Math.floor(hz * k), D = c.canvas.height - H; glass = glass || document.createElement('canvas'); glass.width = W; glass.height = H; glass.getContext('2d').drawImage(c.canvas, 0, 0);
    still(c, w, h, hz, L); c.save(); c.setTransform(1, 0, 0, -1, 0, H * 2); c.globalAlpha = clear;
    for (let y = 0, d; y < D && y < H - 8; y += d) { const p = y / D, x = Math.sin(Math.sqrt(p) * 46) * p * wave * u * k; d = Math.round(1 + p * 3 * k); c.drawImage(glass, 0, H - y - d, W, d, x - 4, H - y - d, W + 8, d); }
    c.restore();
    let g = c.createLinearGradient(0, hz, 0, hz + (h - hz) * .62); g.addColorStop(0, alpha(L.water[0], 0)); g.addColorStop(1, alpha(L.water[1], .92)); c.fillStyle = g; c.fillRect(0, hz, w, h - hz);
    g = c.createLinearGradient(0, hz + (h - hz) * .5, 0, h); g.addColorStop(0, alpha(L.water[2], 0)); g.addColorStop(1, alpha(L.water[2], .8)); c.fillStyle = g; c.fillRect(0, hz, w, h - hz);
  }
'''+s[b:]
# bromeliad with arching straps
a=s.index('  function bromeliad('); b=s.index('  // The near ones go straight up')
s=s[:a]+r'''  function bromeliad(c, x, y, s, col, col2, hot) {
    const strap = (a, l, col) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l * .6 + s * .1, mx = x + Math.cos(a) * l * .55, my = y + Math.sin(a) * l * .95; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, X, Y); c.quadraticCurveTo(mx, my + s * .26, x, y); c.fillStyle = col; c.fill(); };
    strap(-2.75, s * .95, col2); strap(-.4, s * .95, col2); strap(-2.2, s, col); strap(-.92, s, col);
    for (const [d, h, k] of [[-1, .62, .9], [1, .74, .9], [-1, .9, .7], [1, 1.02, .62]]) { c.beginPath(); c.moveTo(x, y - s * (h - .42)); c.quadraticCurveTo(x + d * s * .3 * k, y - s * (h - .22), x + d * s * .36 * k, y - s * h); c.quadraticCurveTo(x + d * s * .04, y - s * (h - .1), x, y - s * (h - .16)); c.closePath(); c.fillStyle = hot; c.fill(); }
    blade(c, x, y, s * 1.2, 0, 0, s * .2, hot); strap(-2.62, s * .55, col2); strap(-.52, s * .55, col2);
  }
'''+s[b:]
# lip of the falls sits between two bushes
s=s.replace("      mist(c, w, hz - u * .2, hz, haze, .8);", "      for (const [x, y, k] of [[-.03, -.366, .013], [.036, -.366, .011]]) dot(c, X + x * u, hz + y * u, k * u, k * u, rock);\n      mist(c, w, hz - u * .2, hz, haze, .8);")
# extra: water that stops where the spray starts, and spray that breathes
a=s.index("      const X = w * .43; c.save(); c.setLineDash"); b=s.index("      pillars(c, w, hz, u, L);\n    },\n    front",a)
s=s[:a]+r'''      const X = w * .43, foam = mix(L.glow, '#ffffff', .45); c.save(); c.setLineDash([u * .03, u * .05]);
      for (const [x, k, v] of [[-.009, .004, .3], [.003, .005, .36], [.013, .003, .32]]) { c.beginPath(); c.moveTo(X + x * u, hz - u * .355); c.quadraticCurveTo(X + x * u * .8, hz - u * .2, X + x * u * 1.5, hz - u * .1); c.lineDashOffset = -t * u * v; c.lineWidth = u * k; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); } c.restore();
      for (let i = 0; i < 4; i++) { const k = (t * .16 + i / 4) % 1; dot(c, X + Math.sin(i * 2.4) * u * .045, hz - u * (.055 + k * .05), u * (.018 + k * .035), u * (.014 + k * .026), alpha(foam, .34 * Math.sin(k * Math.PI))); }
'''+s[b:]
# vines: leaves that hang from the vine they belong to
a=s.index('      for (const [x, y, i] of [[u * .03, .5, 1]'); b=s.index('      // leaves bigger than any toad',a)
s=s[:a]+r'''      for (const [x, y, i] of [[u * .03, .5, 1], [u * .085, .3, 2], [w - u * .025, .42, 3]]) {
        const s = Math.sin(t * .6 + i * 2) * u * .012, H = h * y, X = k => x + u * .012 * Math.sin(k * 5 + i) + s * k * k; line(c, [0, .25, .5, .75, 1].map(k => [X(k), H * k - 4]), u * .006, f2);
        c.beginPath(); for (let j = 1; j < 10; j++) { const k = j / 9, d = j % 2 ? 1 : -1, a = X(k), b = H * k - 4; c.moveTo(a, b); c.quadraticCurveTo(a + d * u * .026, b - u * .006, a + d * u * .027, b + u * .018); c.quadraticCurveTo(a + d * u * .004, b + u * .02, a, b); } c.fillStyle = f2; c.fill();
      }
'''+s[b:]
s=s.replace("dot(c, u * .012, h - u * .335, u * .058, u * .075, mix(f, '#000000', .45));","curve(c, [[-9, h - u * .42], [u * .03, h - u * .4], [u * .066, h - u * .35], [u * .062, h - u * .3], [u * .02, h - u * .26], [-9, h - u * .26]], mix(f, '#000000', .45));")
open(p,'w').write(s)
