/* Toadal Eclipse: what the water shows.
   Everything below the horizon is painted on a canvas of its own, with everybody in it upside down, a few times a second. Every frame it is
   put on the screen in strips that slide a little, thin ones far away and thick ones near. When something falls in, they slide further. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    { mix, TAU } = TE.draw,
    { BOX, UNITS, at: whereOn } = TE.toads;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const N = 34,
    CUT = Array.from({ length: N + 1 }, (_, i) => Math.pow(i / N, 1.35)),
    REACH = 0.08; // how far a splash is felt, as a share of the pond's height
  const want = new Array(N).fill(0), // how much each strip has been shaken
    now = new Array(N).fill(0), // and how much it shows, which is a moment later
    sway = CUT.map((_, i) => i * 1.3);

  // k: how hard, from 0 to 1. y: where, in the pond's own pixels. Leave y out and it is all of the water.
  // It adds up, but never to more than 1, and it is over in about a second. Calm water stays calm.
  V.stir = (k, y) => {
    if (V.calm) return;
    const top = V.hz * V.H,
      D = V.H - top;
    for (let i = 0; i < N; i++) {
      const at = top + (D * (CUT[i] + CUT[i + 1])) / 2,
        f = y === undefined ? 1 : clamp(1.4 * (1 - Math.abs(at - y) / (V.H * REACH)), 0, 1);
      if (f > 0) want[i] = Math.min(1, want[i] + k * f);
    }
  };
  V.join('step', dt => {
    const fade = Math.pow(0.5, dt / 0.35),
      quick = Math.min(1, dt * 18),
      rain = V.calm ? 0 : 0.35 * V.air.rain;
    let most = 0;
    for (let i = 0; i < N; i++) {
      want[i] *= fade;
      now[i] += (Math.max(want[i], rain) - now[i]) * quick;
      sway[i] += dt * (V.calm ? 0.8 : 1.5 + 4 * now[i]);
      most += now[i];
    }
    V.stirred = most / N; // the Moon's road wants to know
  });

  /* ---------- everybody, upside down ---------- */
  // At half size, because it is only a reflection. All of them solid, so that the ones in front hide the ones behind.
  const glass = document.createElement('canvas'),
    wet = document.createElement('canvas'),
    solid = document.createElement('canvas');
  let at = -9,
    seen = '';
  TE.lost.on(() => (seen = ''));
  function reflect(k, W, D, hz, z0) {
    const M = TE.light,
      bank = V.bank,
      moon = V.moon;
    k.setTransform(z0, 0, 0, -z0 * 0.8, 0, 0);
    // the Moon is in there as well, in slices
    if (!moon.gone && !moon.up && moon.act !== 'off') {
      const r = moon.r * V.U * 1.064,
        x = moon.x * W,
        y = moon.y * V.H - hz;
      k.globalAlpha = 0.2 + 0.45 * M.night;
      if (!TE.planets.plain(k, x, y, moon.r * V.U)) k.drawImage((moon.full < 1 && moon.art) || TE.backdrop.moonSprite(), x - r, y - r, r * 2, r * 2);
      k.globalAlpha = 1;
    }
    k.save();
    k.beginPath();
    k.rect(0, -D * 1.25, W, D * 1.25);
    k.clip();
    if (V.paint) {
      k.save();
      k.translate(0, -hz);
      V.paint('mirror', k);
      k.restore();
    }
    if (bank && bank.cv) k.drawImage(bank.cv, 0, bank.top - hz, W, bank.tall);
    k.restore();
    for (const q of [...V.toads, V.hero].sort((a, b) => a.v - b.v)) {
      if (q.gone || q.away || (V.NO_PAD[q.id] && !q.hero) || q.up || q.on || q.home || (q.hero && V.noHero)) continue;
      const z = M.zone(q),
        id = TE.variants.of(q), // in the colours it is wearing
        L = TE.toads.LOOKS[id];
      if (TE.paperToads.mirrored(k, q, z, z0, q.y - hz + q.hop - q.dropY)) continue;
      const full = L.custom ? 0 : q.full,
        shut = !!L.mouth && !L.custom, // the picture that is there already, from when it was above the water
        B = TE.toads.bodySprite(id, q.size * V.dpr, full, shut),
        box = TE.toads.boxOf(id),
        f = (q.size / 100) * z0;
      k.setTransform(f, 0, 0, -f * 0.8, q.x * z0, (q.y - hz + q.hop - q.dropY) * z0);
      TE.draw.part(k, M.lit(id + full + (shut ? 'm' : ''), B, z, V.sideOf(q), B.width / BOX.w, { eye: L.custom ? null : L.eye, own: L.own, box }), box, BOX.x, BOX.y, BOX.w, BOX.h);
      if (L.custom) continue;
      // their eyes as well, which at night is most of what there is to see
      const lid = Math.max(L.eye.lid, q.blink);
      if (lid > 0.9) continue;
      k.beginPath();
      for (const e of whereOn(q, 'eyes', UNITS)) {
        const r = e.rx * 0.8,
          y = e.y + r * lid;
        k.moveTo(e.x + r, y);
        k.ellipse(e.x, y, r, r * (1 - lid), 0, 0, TAU);
      }
      k.fillStyle = mix(M.look(id, z).eye.iris, M.water[1], 0.35);
      k.fill();
    }
  }

  // Painted by the backdrop, in place of the lower part of its picture. still: that picture. cut: the first row of water in it.
  V.water = (c, W, H, still, cut, L, made) => {
    const dpr = V.dpr,
      w = still.width,
      h = still.height - cut,
      y0 = cut / dpr,
      hz = V.hz * H,
      D = H - y0,
      edge = Math.ceil(V.U * 0.03 * dpr), // the strips slide by this much at the very most
      pond = V.env ? V.env.pond : TE.game.state.pond,
      { pool, stands } = TE.backdrop.ART[pond] || {},
      key = [w, h, made, pond, V.only].join();
    if (stands && key !== seen) {
      solid.width = w;
      solid.height = Math.ceil(V.U * 0.1 * dpr);
      const k = solid.getContext('2d');
      k.setTransform(dpr, 0, 0, dpr, 0, -cut);
      stands(k, W, H, hz, V.U, L);
    }
    if (key !== seen || V.t - at > (V.calm || V.slow ? 0.25 : 0.11) || V.t < at) {
      seen = key;
      at = V.t;
      const gw = Math.ceil(w / 2),
        gh = Math.ceil(h / 2);
      if (glass.width !== gw || glass.height !== gh) {
        glass.width = gw;
        glass.height = gh;
        wet.width = w + edge * 2;
        wet.height = h;
      }
      let k = glass.getContext('2d');
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, gw, gh);
      if (!V.only && TE.light.water) reflect(k, W, D, hz, dpr / 2);
      if (!pool) {
        k = wet.getContext('2d');
        k.globalAlpha = 1;
        k.drawImage(still, 0, cut, w, h, edge, 0, w, h);
        k.drawImage(still, 0, cut, 1, h, 0, 0, edge, h);
        k.drawImage(still, w - 1, cut, 1, h, edge + w, 0, edge, h);
        k.globalAlpha = 0.4 + 0.12 * L.night;
        // the glass starts at the horizon, and the strips start three pixels lower
        k.drawImage(glass, edge, -3 * dpr, gw * 2, gh * 2);
        k.globalAlpha = 1;
      }
    }
    const calm = V.calm ? 0.3 : 1,
      far = i => Math.sin(sway[i]) * V.U * (0.0006 + (0.0054 * i) / N) * (1 + 3 * now[i]) * calm * dpr;
    if (pool) {
      // Ice does not slide, and neither does mud. What is in the hole does.
      c.drawImage(still, 0, cut, w, h, 0, y0, w / dpr, h / dpr);
      if (V.only) return;
      c.save();
      c.beginPath();
      pool(c, W, H, hz, V.U);
      c.clip();
      c.globalAlpha = 0.4 + 0.12 * L.night;
      for (let i = 0; i < N; i++) {
        const a = Math.floor((h * CUT[i]) / 2),
          b = Math.floor((h * CUT[i + 1]) / 2);
        if (b > a) c.drawImage(glass, 0, a, glass.width, b - a, far(i) / dpr, hz + (a * 2) / dpr, (glass.width * 2) / dpr, ((b - a) * 2) / dpr);
      }
      c.restore();
      return;
    }
    for (let i = 0; i < N; i++) {
      const a = Math.floor(h * CUT[i]),
        b = Math.floor(h * CUT[i + 1]);
      if (b > a) c.drawImage(wet, edge - far(i), a, w, b - a, 0, y0 + a / dpr, w / dpr, (b - a) / dpr);
    }
    if (stands) c.drawImage(solid, 0, y0, w / dpr, solid.height / dpr);
  };
  // again: somebody is not there any more, and that cannot wait for the next time.
  TE.mirror = { N, now, glass, wet, again: () => (at = -9) };
})(typeof window !== 'undefined' ? window : globalThis);
