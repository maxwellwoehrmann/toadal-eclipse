/* Toadal Eclipse: the box. Somebody has lost one. You pour flies in, and the more you pour, the rarer what is in it. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene;
  const at = () => {
    const k = 1 - Math.max(0, TE.game.state.box.afloat) / 80;
    return { x: V.W * (0.08 + 0.84 * k), y: V.waterY(0.42), z: V.U * 0.09 };
  };
  V.join('water', c => {
    if (!(TE.game.state.box.afloat > 0) || V.egg) return;
    const { x, y, z } = at();
    c.fillStyle = '#8a5a34';
    c.fillRect(x - z / 2, y - z * 0.8, z, z * 0.8);
  });
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap' || !(TE.game.state.box.afloat > 0) || V.egg) return false;
    const p = at();
    if (Math.hypot(x - p.x, y - p.y + p.z * 0.4) > p.z) return false;
    TE.game.rares.keepBox('tap');
    open();
    return true;
  });
  // The page on which it is opened.
  function open() {
    const g = TE.game,
      R = g.rares,
      S = g.state,
      fmt = TE.fmt;
    if (!S.box.have) return;
    const d = TE.ui.dialog('<h2>A box</h2><p>Pour in flies. The more there are, the rarer what is inside.</p><input type="range" min="0" max="100" value="20" aria-label="How many flies"><p id="boxCost"></p><ul id="boxOdds"></ul><p class="ask"><button class="big">Open it</button></p>', 'box'),
      i = d.querySelector('input'),
      spend = () => Math.max(R.least(), Math.floor(R.least() + ((S.flies - R.least()) * i.value ** 2) / 1e4)),
      show = () => {
        d.querySelector('#boxCost').textContent = `${fmt(spend())} flies`;
        d.querySelector('#boxOdds').innerHTML = R.odds(spend())
          .map((v, t) => (t < 5 ? `<li>${TE.data.TIERS[t].name}: ${(v * 100).toFixed(1)}%</li>` : ''))
          .join('');
      };
    i.oninput = show;
    show();
    d.querySelector('.big').onclick = () => {
      const r = R.openBox(spend());
      if (r) d.close();
    };
  }
  TE.box = { open, at };
})(typeof window !== 'undefined' ? window : globalThis);
