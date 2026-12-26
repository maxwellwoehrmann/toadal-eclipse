/* What render.js can paint. The five pictures first, then the sheets that show single things. Everything is drawn by the same functions the pond uses. */
(function (root) {
  'use strict';
  const S = root.SHEETS = {}, I = root.Ink;
  const fill = (g, x, y, w, h, c) => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = c; g.fillRect(x, y, w, h); };
  const pond = W => { const k = W / 840, c = I.make(W, W / 840 * 800), g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); Pond.first(g); return c; };
  const hour = o => { if (o && o.light) Lt.use(o.light); };

  // node render.js screen screen.png 1680 1600 ['{"light":"night"}']
  S.screen = (g, W, H, o) => { hour(o); g.drawImage(pond(W), 0, 0); };
  // node render.js near close.png 1600 1600
  S.near = (g, W, H, o) => { hour(o); Pond.near(g, W); };
  // node render.js phone phone.png 390 371 : the same picture made small, not painted small
  S.phone = (g, W, H, o) => { hour(o); let c = pond(1680); for (const w of [780, W]) { const d = I.make(w, Math.round(w * 800 / 840)), q = d.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, d.width, d.height); c = d; } g.drawImage(c, 0, 0, W, H); };
  // the three hours, side by side. 1920 x 620
  S.hours = (g, W, H) => { fill(g, 0, 0, W, H, '#5b5b56'); const w = Math.floor((W - 40) / 3); ['day', 'evening', 'night'].forEach((n, i) => { Lt.use(n); g.imageSmoothingQuality = 'high'; g.drawImage(pond(1680), 10 + i * (w + 10), 10, w, Math.round(w * 800 / 840)); }); Lt.use('evening'); };

  // the whole catch in six steps, from bored to bored. node render.js strike strike.png 2400 900
  S.strike = (g, W, H) => { const n = 6, dx = W / n, k = dx / 400 * 1.27, at = [78, -484], F = [
      // he has seen it. Nothing moves but his eyes
      { sky: 3, f: q => { You.shut(q, { face: { fly: at, lids: [0.08, 0.02], pupil: [0.56, 0.8] } }); }, fly: 'c' },
      // the jaw is down, the tongue is half way: thrown, not raised. And now the fly has seen him
      { sky: 2, f: q => { You.open(q, { gape: 1, face: { fly: at, lids: [0.12, 0.06] } }); You.lick(q, { end: [84, -398] }); }, fly: 'c2' },
      // it has arrived from behind and below. The fly has not landed on it: it sticks to it
      { sky: 1, f: q => { You.open(q, { gape: 1, face: { fly: at, lids: [0.14, 0.08] } }); You.tongue(q, { at: [...at, 1, 0], lean: 0.15, up: 0.34, sweep: 1, dir: -20, thin: 24 }); } },
      // home. He watches it come in with both eyes, as one watches a lift
      { sky: 2, f: q => { You.open(q, { gape: 0.86, face: { fly: [54, -296], lids: [0.2, 0.16] } }); You.tongue(q, { gape: 0.86, at: [54, -296, 1, 0], thin: 32, long: 160, lean: -0.25, up: 0.44, sweep: 0.56, dir: -36 }); } },
      // shut. The eyes go down into the head and push, and one sees it go down his throat ; a wing has not been told yet
      { sky: 3, f: q => { You.shut(q, { gulp: 1, face: { lids: [0.97, 0.97], sink: 7 } }); You.wing(q); } },
      // nothing has happened
      { sky: 4, f: q => { You.shut(q, { face: { lids: [0.3, 0.24], look: [0.0, 0] } }); } }];
    fill(g, 0, 0, W, H, Lt.ink); F.forEach((p, i) => { const X = Math.round(dx * i); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(X + (i ? 4 : 0), 0, dx - (i < n - 1 ? 4 : 0) - (i ? 4 : 0), H); g.clip(); fill(g, X, 0, dx, H, Lt.bands[p.sky]); fill(g, X, H * 0.74, dx, H, Lt.water[3 - Math.abs(p.sky - 1)]); I.light = [0.54, -0.84]; g.setTransform(k, 0, 0, k, X + dx * 0.44, H - 42 * k); p.f(g); if (p.fly) { g.save(); g.translate(at[0] + 8, at[1]); g.scale(1.5, 1.5); Fly[p.fly](g); g.restore(); } g.restore(); }); };

  // the hit all round: up and left, straight up, up and right, flat to either side. node render.js ways more/ways.png 2400 640
  S.ways = (g, W, H) => { const L = [[-150, -400], [6, -440], [210, -330], [-240, -250], [240, -200]]; fill(g, 0, 0, W, H, Lt.bands[2]); I.light = [0.54, -0.84]; L.forEach(([x, y], i) => { const k = W / L.length / 660, d = [0, 0, -10, 20, -34][i]; g.setTransform(k, 0, 0, k, W / L.length * (i + 0.5) + d, H * 0.9); You.open(g, { face: { look: [Math.max(-1, Math.min(1, x / 260)), y > -260 ? 0.4 : 0], lids: [0.1, 0.06] } }); You.tongue(g, { at: [x, y, 1, 0] }); }); };
  // the flies, every one of them. 2000 x 640
  S.flies = (g, W, H) => { fill(g, 0, 0, W, H, Lt.bands[2]); I.light = [0.6, -0.8]; const L = Fly.all.filter(n => n !== 'caught').concat('c2', 'caught'), n = 8, r = Math.ceil(L.length / n); L.forEach((q, i) => { g.setTransform(2.7, 0, 0, 2.7, W / n * (i % n + 0.5), H / r * (Math.floor(i / n) + 0.46)); Fly[q](g); }); };
  // the seven kinds of the first life, once or twice each, on the plain colour of the pond. node render.js cast cast.png 2400 1600
  S.cast = (g, W, H) => { fill(g, 0, 0, W, H, Lt.water[1]); I.light = [0.6, -0.8]; I.rim = Lt.rim; const C = Kin.common, Q = Kin.peeper, R = Kin.redeye, D = Kin.dart, B = Kin.bullfrog, U = Kin.surinam, z = W / 2400, put = (f, x, y, k) => { g.setTransform(k * z, 0, 0, k * z, x * z, y * z); f(g); };
    put(C.b, 330, 452, 2.72); put(R.b, 890, 428, 2.7); put(R.a, 1452, 452, 2.7); put(D.a, 2068, 456, 2.72);
    put(B.a, 398, 1000, 2.5); I.rim = null; put(You.shut, 1206, 986, 1.68); I.rim = Lt.rim; put(B.c, 1984, 946, 2.4);
    put(Q.b, 238, 1506, 2.3); put(Q.a, 684, 1508, 2.24); put(U.a, 1176, 1372, 2.2); put(D.b, 1672, 1500, 2.3); put(C.c, 2148, 1508, 2.1); I.rim = null; };
  // one animal alone on a transparent ground, as the game will need it. '{"who":"common.a","k":4,"light":[0.6,-0.8],"hour":"night"}' ; who: you.shut, you.open, <kind>.<drawing>, fly.<letter>
  S.one = (g, W, H, o) => { hour({ light: o.hour }); I.light = o.light || [0.6, -0.8]; const [a, b] = (o.who || 'you.shut').split('.'), f = a === 'you' ? You[b] : a === 'fly' ? Fly[b] : Kin[a][b]; if (a !== 'you') I.rim = Lt.rim; g.setTransform(o.k || 3, 0, 0, o.k || 3, W / 2 + (o.x || 0), H * (o.y ?? 0.8)); f(g); I.rim = null; };
  // one kind, every drawing of it, large and at pond size on dusk and on ink.  '{"kind":"common","k":2.1,"base":380}'
  S.kin = (g, W, H, o) => { fill(g, 0, 0, W, H, Lt.dusk); fill(g, 0, H - 170, W, 170, Lt.ink); const names = Object.keys(Kin[o.kind]), k = o.k || 2.1, dx = W / names.length, z = o.size || 1.17; I.light = o.light || [0.6, -0.8]; names.forEach((q, i) => { g.setTransform(k, 0, 0, k, dx * (i + 0.5), o.base || 380); Kin[o.kind][q](g); for (const [x, y] of [[0.3, H - 200], [0.7, H - 30]]) { g.setTransform(z, 0, 0, z, dx * (i + x), y); Kin[o.kind][q](g); } }); };
  // twenty faces of you, to choose one. 1900 x 1000
  S.faces = (g, W, H, o) => { fill(g, 0, 0, W, H, Lt.dusk); I.light = [0.54, -0.84]; const L = (o && o.list) || [{}, { lids: [0.26, 0.22] }, { lids: [0.38, 0.36] }, { w: 30, h: 25 }, { w: 23, h: 18 }, { look: [0.7, 0] }, { look: [-0.7, 0.1] }, { look: [0.6, 0.2], lids: [0.3, 0.04] }, { smile: 2 }, { smile: -6, lids: [0.2, 0.16] }, { smile: 15 }, { tilt: [0.1, -0.12], smile: 4 }, { tilt: [-0.1, 0.08] }, { pupil: [0.8, 0.5] }, { pupil: [0.5, 1.0] }, { wedge: 0.34, w: 29 }, { smile: 5, skew: 5, lids: [0.26, 0.08], look: [0.5, 0] }, { w: 30, h: 22, lids: [0.1, 0.1], smile: 6 }, { w: 25, h: 24, lids: [0.02, 0.02] }, { lids: [0.96, 0.96] }], n = 5, dx = W / n, dy = H / Math.ceil(L.length / n), k = dx / 500; L.forEach((face, i) => { g.setTransform(k, 0, 0, k, dx * (i % n + 0.5), dy * (Math.floor(i / n) + 0.86)); You.shut(g, { face }); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.fillText(String(i + 1), dx * (i % n) + 8, dy * Math.floor(i / n) + 24); }); };
  // black on grey, large and at 60 pixels: does one still know who it is? 1400 x 700
  S.silhouettes = (g, W, H) => { fill(g, 0, 0, W, H, '#b4b4ae'); const all = [['you', q => You.shut(q)], ['you, striking', q => { You.body(q); You.arms(q); You.head(q); }]].concat(...Object.keys(Kin).map(k => Object.keys(Kin[k]).map(n => [k + ' ' + n, q => Kin[k][n](q)])));
    all.forEach(([name, f], i) => { const c = I.make(700, 700), q = c.getContext('2d'), z = i < 2 ? 1.4 : 2.4; q.translate(350, 470); q.scale(z, z); f(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#111'; q.fillRect(0, 0, 700, 700); const d = q.getImageData(0, 0, 700, 700).data; let x0 = 700, x1 = 0, y0 = 700, y1 = 0; for (let y = 0; y < 700; y += 2) for (let x = 0; x < 700; x += 2) if (d[(y * 700 + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0, h = y1 - y0, n = 7, X = 14 + (i % n) * (W / n), Y = 14 + Math.floor(i / n) * 170; for (const [s, a, b] of [[110, 0, 0], [60, 122, 50]]) { const k = s / Math.max(w, h); g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, w, h, X + a, Y + b + (s - h * k), w * k, h * k); } g.fillStyle = '#444'; g.font = '13px sans-serif'; g.fillText(name, X, Y + 128); }); };
})(typeof window === 'undefined' ? globalThis : window);
