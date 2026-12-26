P='/home/user/toadal-eclipse/js/props.js'
s=open(P).read()
a=s.index("  // Sitting, from the front."); b=s.index("  // Sitting, from the side.")
s=s[:a]+"""  // Sitting, from the front. For all of them, everything goes down twice: once a little too big in ink, then in colour.
  function sitter(c, x, y, k, col, belly) {
    c.save(); c.translate(x, y); c.scale(k, k);
    for (const o of [1.5 / k, 0]) {
      const f = o ? INK : col; for (const d of [-1, 1]) { dot(c, d * 4.8, -2.2, 2.6 + o, f, 2.1 + o); dot(c, d * 3.3, -8.1, 2.7 + o, f); }
      dot(c, 0, -3.6, 4.6 + o, f, 3.6 + o); dot(c, 0, -5.6, 5.4 + o, f, 2.9 + o);
    }
    inside(c, round(0, -5.6, 5.4, 2.9), () => dot(c, 0, -2.4, 6, belly, 2.7)); dot(c, 0, -1.6, 2.8, belly, 1.6); line(c, [[-3.4, -5], [0, -4.1], [3.4, -5]], .9, INK);
    for (const d of [-1, 1]) { dot(c, d * 3.3, -8.2, 2.3, INK); dot(c, d * 3.3, -8.1, 1.85, '#ffd86a'); dot(c, d * 3.3, -8.4, .95, INK, .65); } c.restore();
  }
"""+s[b:]
def sub(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
sub("line(c, [[d * 2, 3], [d * 6.6, 3.6], [d * 5.6, 7.4], [d * 9, 9]], 2.1 + o * 2, f); dot(c, d * 2.6, -5.4, 2.1 + o, f); }","line(c, [[d * 2, 3], [d * 6.6, 3.6], [d * 5.6, 7.4], [d * 9, 9]], 2.1 + o * 2, f); dot(c, d * 2.8, -5.6, 2.6 + o, f); }")
sub("dot(c, 0, 1.2, 2.3, '#e9f5b8', 2.9); for (const d of [-1, 1]) dot(c, d * 2.6, -5.6, 1.1, INK); c.restore();","dot(c, 0, 1.2, 2.3, '#e9f5b8', 2.9); for (const d of [-1, 1]) { dot(c, d * 2.8, -5.8, 1.95, '#ffe27a'); dot(c, d * 2.8, -5.8, 1, INK); } c.restore();")
sub("1.36, '#b08850', '#f6ebc6');","1.36, '#b39c4c', '#f8eecb');")
open(P,'w').write(s)
