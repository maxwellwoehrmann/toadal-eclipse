p='/home/user/toadal-eclipse/js/ponds-b.js'
s=open(p).read()
s=s.replace("  // A thing's own colour by day,","  // Draw something in its own little space: moved to x, y, turned, and scaled so that 1 is s pixels.\n  function put(c, x, y, s, rot, fn) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); fn(c); c.restore(); }\n  // A thing's own colour by day,",1)
open(p,'w').write(s)
