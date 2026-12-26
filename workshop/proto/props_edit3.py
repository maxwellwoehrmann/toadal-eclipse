P='/home/user/toadal-eclipse/js/props.js'
s=open(P).read()
def sub(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
sub("""  function drawMark(c, id, x, y, size, t = 0) {
    if (!MARKS[id]) return; c.save(); c.translate(x, y); c.scale(size / 40, size / 40); MARKS[id](c, t); c.restore();
  }
""","""  /* ---------- painting once, stamping often ---------- */
  // At t = 0 nothing moves, so a souvenir is painted once for each size it is wanted at and stamped on whole pixels after
  // that. It costs the pond next to nothing, and a stamp can be faded with globalAlpha without its insides showing.
  const stamps = new Map();
  function stamp(id, px) {
    const key = id + '@' + px; let cv = stamps.get(key);
    if (!cv) {
      if (stamps.size > 240) stamps.clear(); cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(px * .54) * 2;
      const c = cv.getContext('2d'); c.translate(cv.width / 2, cv.height / 2); c.scale(px / 40, px / 40); MARKS[id](c, 0); stamps.set(key, cv);
    }
    return cv;
  }
  // (x,y) is the middle, size is how wide its 40 units come out, t is seconds; leave t out for one that keeps still.
  function drawMark(c, id, x, y, size, t = 0) {
    if (!MARKS[id]) return; const m = c.getTransform(), px = Math.round(size * m.a); c.save();
    if (!t && px > 0 && px < 400 && !m.b && !m.c && m.a === m.d) { const cv = stamp(id, px), h = cv.width / 2; c.setTransform(1, 0, 0, 1, Math.round(m.a * x + m.e) - h, Math.round(m.d * y + m.f) - h); c.drawImage(cv, 0, 0); }
    else { c.translate(x, y); c.scale(size / 40, size / 40); MARKS[id](c, t); }
    c.restore();
  }
""")
sub("// t = seconds, for anything that moves by itself. At t = 0 everything is where it looks best.","// t = seconds, for anything that moves by itself. At t = 0 everything is where it looks best and nothing is mid-blink.")
sub("sprawl(c, 9.4, 1.4, .9,","sprawl(c, 9.2, 1.4, .9,")
open(P,'w').write(s)
