p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
a=s.index('      // leaves bigger than any toad'); b=s.index('    },\n  };\n',a)
s=s[:a]+r'''      // leaves bigger than any toad, and somebody. They shut now and then, and then there is nobody
      leaf(c, BANANA, -u * .02, h + u * .04, u * .53, .1 + sw(1), f2, rib2, .1);
      const e = t % 13, open = e > 10.4 ? 0 : e % 4.3 < .16 ? .15 : 1, lx = Math.sin(t * .37) * u * .003; dot(c, u * .012, h - u * .335, u * .058, u * .075, mix(f, '#000000', .45));
      if (open) for (const d of [0, 1]) { const x = u * (.016 + d * .032), y = h - u * (.338 + d * .005); dot(c, x, y, u * .0125, u * .0125 * open, '#f6e27a'); dot(c, x + lx, y, u * .0045, u * .0095 * open, '#12201a'); if (open === 1) dot(c, x + u * .004, y - u * .005, u * .003, u * .003, '#ffffff'); }
      leaf(c, MONSTERA, -u * .14, h - u * .4, u * .24, 1.15 + sw(2), f, rib, .06); leaf(c, MONSTERA, -u * .12, h + u * .01, u * .32, .4 + sw(4), f, rib, .06);
      leaf(c, BANANA, w + u * .045, h + u * .04, u * .56, -.05 - sw(5), f2, rib2, -.14); leaf(c, BANANA, w + u * .03, h + u * .04, u * .36, -.3 - sw(6), f, rib, -.14); leaf(c, MONSTERA, w + u * .14, h - u * .02, u * .32, -.5 - sw(7), f, rib, -.06);
      leaf(c, MONSTERA, -u * .06, -u * .05, u * .23, 2.3 + sw(3), f, rib, .06);
'''+s[b:]
open(p,'w').write(s)
