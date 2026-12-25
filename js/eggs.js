/* Toadal Eclipse: the eggs of the rare ones. No two look the same: each is painted from what its parents look like, what is in their blood, and
   its own seed. e is an egg from g.state.eggs.
     draw(c, e, x, y, size, o)   (x, y) is the bottom of it. o.t: the time, o.k: how far along it is, 0 to 1, o.squash, o.ripe */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { oval, mix, alpha } = TE.draw;
  function draw(c, e, x, y, size, o = {}) {
    const L = TE.toads.LOOKS,
      a = L[e.a.k].skin,
      b = L[e.b.k].skin,
      k = o.k === undefined ? 1 - e.left / e.secs : o.k,
      r = size / 2;
    c.save();
    c.translate(x, y);
    c.scale(1 + (o.squash || 0) * 0.15, 1 - (o.squash || 0) * 0.15);
    oval(c, 0, -r, r * 0.86, r);
    c.fillStyle = alpha(mix(a, '#e8fbf2', 0.5), 0.75);
    c.fill();
    c.lineWidth = Math.max(1.5, r * 0.07);
    c.strokeStyle = mix(a, '#0d3a35', 0.6);
    c.stroke();
    oval(c, Math.sin((o.t || 0) * 1.3) * r * 0.1, -r * 0.95, r * (0.2 + 0.35 * k), r * (0.18 + 0.28 * k));
    c.fillStyle = mix(b, '#1d2a26', 0.35);
    c.fill();
    c.restore();
  }
  TE.eggs = { draw };
})(typeof window !== 'undefined' ? window : globalThis);
