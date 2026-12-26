p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
a=s.index("  function rose(c, x, y, s, col, dark, light) {"); b=s.index("  ART.moat = {")
s=s[:a]+r'''  function rose(c, x, y, s, col, dark, light) {                          // three rings of petals, each turned a little from the last
    for (const [n, k, r, q, turn, d] of [[5, .5, .56, dark, .3, 0], [5, .36, .42, col, .95, .06], [3, .19, .32, light, .2, .12]]) for (let i = 0; i < n; i++) { const a = turn + i * TAU / n; dot(c, x + (d + Math.cos(a) * k) * s, y + (Math.sin(a) * k - d) * s, s * r, s * r, q); }
    c.beginPath(); c.arc(x + s * .12, y - s * .12, s * .17, .6, 4.4); c.lineWidth = s * .09; c.strokeStyle = dark; c.lineCap = 'round'; c.stroke(); dot(c, x + s * .13, y - s * .12, s * .06, s * .06, dark);
  }

'''+s[b:]
s=s.replace("curve(c, q([[-.86, .02], [-.6, -.25], [-.1, -.27], [.42, -.22], [.62, -.06], [.3, .02], [.16, .14], [.08, .24], [-.02, .15], [-.2, .13], [-.3, .28], [-.42, .14], [-.62, .15], [-.72, .2]]), '#6f9a55')","curve(c, q([[-.9, .06], [-.66, -.25], [-.1, -.27], [.42, -.22], [.62, -.06], [.36, .03], [.2, .1], [.17, .22], [.08, .25], [.02, .13], [-.18, .12], [-.24, .26], [-.33, .28], [-.42, .15], [-.6, .14], [-.68, .22], [-.8, .2]]), '#6f9a55')")
open(p,'w').write(s)
