# puts into page/paper.js what the game needs of it. Without a third argument to start() the page is what it was. python3 game/hooks.py [file]
import sys, os
f = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../page/paper.js')
t = open(f).read()
if 'o.caught' in t: sys.exit('it has them already')
def put(a, b, n=1):
    global t
    assert t.count(a) == n, (t.count(a), a[:90])
    t = t.replace(a, b)
put("""    start = (canvas, base = 'sheets/') => {
      stop();
      here = pond(canvas, base && !/\\/$/.test(base) ? base + '/' : base);
      here.load();
    };""", """    start = (canvas, base = 'sheets/', o) => {
      stop();
      here = pond(canvas, base && !/\\/$/.test(base) ? base + '/' : base, o);
      here.load();
      return here;
    };""")
# what a fly is worth
put("      S.n++;\n      S.beat = S.t;", "      S.n++;\n      const worth = o.caught && o.caught(f);\n      S.beat = S.t;")
put("      S.plus.push(plusFor(f, T));", "      S.plus.push(Object.assign(plusFor(f, T), { text: worth }));")
# in the game they lick when they have caught something, and only then
put("      if (!S.calm && !S.tongue && (S.hunger -= dt) < 0)", "      if (!o.here && !S.calm && !S.tongue && (S.hunger -= dt) < 0)")
put("          q.k.fed = S.t;\n", "          q.k.fed = S.t;\n          if (q.text) aloft(q.k, q.text);\n")
# another one comes as long as there are to be so many
put("      later(S.flies.length < 5 ? 0.12 : 0.8, () => arrive(f.kind, f.coat));", """      later(S.flies.length < 5 ? 0.12 : 0.8, () => (S.flies.length < most() ? arrive(f.kind, f.coat) : 0));""")
put("    function arrive(kind, coat) {", """    const most = () => Math.min(S.L.many, o.many ? o.many(S.L.many) : 99);
    // the game may ask for more of them, for somebody new in the pond, for a catch that he makes by himself, and for the nearest one
    S.fill = () => {
      const KINDS = ['arms', 'side', 'loop', 'back', 'zig', 'walk', 'side', 'arms', 'rub'];
      for (let i = S.flies.length + S.later.length; S.L && i < most(); i++) later(rnd(0.1, 1.4), () => S.flies.length < most() && arrive(KINDS[Math.floor(rnd(0, KINDS.length))], Math.random() < 0.5 ? 'BLUE' : 'GREEN'));
    };
    S.join = () => {
      const L = S.L;
      if (!L || !L.all) return;
      const had = L.seats;
      L.seats = L.all.filter(k => o.here(k.n));
      L.heads = L.allHeads.filter(h => L.seats.includes(h.of));
      if (S.ready) for (const k of L.seats) if (!had.includes(k)) k.up = S.t;
    };
    const free = () => S.flies.filter(f => !f.held && !f.coming && f.x > 20 && f.x < S.L.W - 20);
    S.auto = n => {
      const near = free().sort((a, b) => Math.hypot(a.x - S.L.me.x, a.y - S.L.me.y) - Math.hypot(b.x - S.L.me.x, b.y - S.L.me.y))[0];
      if (!near || S.tongue || !S.ready) return false;
      near.auto = n;
      shoot(near.x, near.y, near);
      return true;
    };
    S.nearest = () => {
      const f = free()[0];
      if (f && S.ready) tap(f.x, f.y);
    };
    // one of the others has had something. If a fly hangs over him he takes it with his tongue; else he blinks. The number stands over his head
    S.earned = (n, text) => {
      const k = S.L && S.L.seats.find(k => k.n === n);
      if (!k || !S.ready || S.plus.filter(q => q.of).length > 3 || S.plus.some(q => q.of === k) || S.licks.some(q => q.k === k)) return;
      if (!S.calm && !S.tongue && S.t - (S.fedAt || -9) > 2.2 && S.lick(n)) {
        S.fedAt = S.t;
        S.licks[S.licks.length - 1].text = text; // he says it when it is down
        return;
      }
      k.blink = 0.18;
      aloft(k, text);
    };
    const aloft = (k, text) => S.plus.push({ x: k.x, y: k.y + sheets.kin.p[k.n][5] / S.L.dpr - 2 * S.L.z, up: 0, t: 0, text, of: k });
    function arrive(kind, coat) {""")
put("      for (const q of S.plus.slice(0, -3)) q.gone", "      for (const q of S.plus.filter(q => !q.of).slice(0, -3)) q.gone")
put("      for (const [k, q] of all.slice(0, L.many)) newFly(k, q, true);", "      for (const [k, q] of o.many && most() < 3 ? [['arms', 'BLUE']] : all.slice(0, most())) newFly(k, q, true);")
# a wider finger, and the Moon
put("      const r = touch ? REACH : THUMB,\n        b = flyAt(x, y, r),", "      const r = (touch ? REACH : THUMB) + (o.reach ? o.reach() : 0),\n        b = flyAt(x, y, r),")
put("      if (b) shoot(b.x, b.y, b);", "      if (!b && o.moon && Math.hypot(x - S.L.moon.x, y - S.L.moon.y) < S.L.moon.r) o.moon();\n      if (b) shoot(b.x, b.y, b);")
# the count is written by the page
put("      L.count = { x: 170 * hz, y: 80 * hz };", "      if (o.hud) Object.assign(L.hud, o.hud(L));\n      L.count = o.hud ? { ...L.hud } : { x: 170 * hz, y: 80 * hz };")
put("""      L.hud.x = Math.max(230, 20 + wide * f) * L.hz;
      L.count.x = (22 + wide * f) * L.hz;
      if (f < 1) c""", """      if (!o.hud) {
        L.hud.x = Math.max(230, 20 + wide * f) * L.hz;
        L.count.x = (22 + wide * f) * L.hz;
      }
      if (f < 1 && !o.hud) c""")
put("      for (const n of line) {\n        lay(", "      for (const n of o.hud ? [] : line) {\n        lay(")
put("      lay(c, s, word, Math.round(x + 9 * k), y);", "      if (!o.hud) lay(c, s, word, Math.round(x + 9 * k), y);")
put("""          lay(c, s, 'plus', Math.round(q.x * d), Math.round((q.y - (S.calm ? 0.5 : eOut(v)) * 34 * L.z) * d));""", """          const py = q.y - (S.calm ? 0.5 : eOut(v)) * (q.of ? 18 : 34) * L.z;
          if (q.text && o.write) {
            c.setTransform(d, 0, 0, d, 0, 0);
            o.write(c, clamp(q.x, 30, L.W - 30), py, q.text, (q.of ? 17 : 27) * Math.max(0.8, L.z), q.of ? 'green' : 'cream');
            c.setTransform(1, 0, 0, 1, 0, 0);
          } else lay(c, s, 'plus', Math.round(q.x * d), Math.round(py * d));""")
# she is on the bank as soon as somebody has bought her
put("      at('land', 'cow', tall ? 215 * z : W / 2 - 74 * z, wl - 21 * q);", "      S.cow = () => at('land', 'cow', tall ? 215 * z : W / 2 - 74 * z, wl - 21 * q);\n      if (!o.cow || o.cow()) S.cow();")
# who is there
put("      L.eyes = { x: 0, y: 0, ax: -0.9", """      if (o.here) {
        L.all = L.seats;
        L.allHeads = L.heads;
        S.join();
      }
      L.eyes = { x: 0, y: 0, ax: -0.9""")
# Somebody new is pushed up out of the leaf, like a figure on a paper stage
put("""      const p = s.p[n];
      if (!p) return;
      const still = n === 'redeye1'""", """      const p = s.p[n];
      if (!p) return;
      const e = k.up === undefined || S.calm ? 1 : clamp((S.t - k.up) / 0.42);
      if (e < 1) {
        const h = Math.round(p[3] * (1 - Math.pow(1 - e, 3) * (1 + 2.2 * e))); // a little too far, and back
        const seen = clamp(h, 0, p[3]);
        if (seen) c.drawImage(s.cv, p[0], p[1], p[2], seen, X + p[4], Y + p[5] + p[3] - seen - Math.max(0, h - p[3]), p[2], seen);
        return;
      }
      const still = n === 'redeye1'""")
open(f, 'w').write(t)
print('done')
