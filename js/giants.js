/* Toadal Eclipse: armies and giga frogs. What a kind looks like when there are a hundred of it, and five hundred, and one.
     row(n, id)   called for every toad's row in the shop whenever it is refreshed; n is the row
     lick(id, n)  somebody of this kind has caught n flies, and there is nobody of it in the pond but the giga frog. Say true if it has been shown */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene;
  const away = {};
  const all = () => TE.data.TOADS.filter(q => TE.game.state.giga[q.id]).map(q => q.id);
  const seat = (i, n) => ({ x: V.W * (n < 2 ? 0.3 : 0.12 + (0.74 * i) / (n - 1)), y: V.hz * V.H + V.U * 0.03, z: V.U * (n < 4 ? 0.34 : 0.26) });
  V.join('sky', c => {
    if (V.only || V.egg) return;
    all().forEach((id, i, a) => {
      if (away[id]) return; // somebody else is drawing it just now
      const p = seat(i, a.length);
      TE.toads.drawToad(c, TE.variants.dress(id), p.x, p.y, p.z / Math.sqrt(TE.toads.LOOKS[id].scale), { look: { x: 0, y: 0.3 } }, V.dpr, 'far', V.sideOf({ x: p.x }));
    });
  });
  V.join('poke', (x, y, caught) => {
    if (caught) return false;
    const a = all(),
      i = a.findIndex((id, i) => Math.abs(x - seat(i, a.length).x) < seat(i, a.length).z * 0.5 && y < V.hz * V.H && y > V.hz * V.H - seat(i, a.length).z);
    if (i < 0) return false;
    return !!TE.game.rares.cast('giga.' + a[i]);
  });
  function row(n, id) {
    const R = TE.game.rares;
    if (id === 'axolotl' || id[0] === '?') return;
    let b = n.parentNode && n.nextSibling && n.nextSibling.className === 'merge' ? n.nextSibling : null;
    const can = R.mass(id) >= R.need(id);
    if (!can) return b && b.remove();
    if (!b) {
      b = document.createElement('button');
      b.className = 'merge';
      b.onclick = () => R.merge(id);
      n.after(b);
    }
    b.textContent = `${TE.fmt(R.need(id))} of them. Become one giga frog`;
  }
  TE.giants = { row, lick: () => false, seat, all, away };
})(typeof window !== 'undefined' ? window : globalThis);
