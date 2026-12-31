/* Toadal Eclipse: hats, pictures of the shop, genes, landmarks, cows, kings and parcels, out of paper.
   Nothing in here does anything unless there is a table of sheets (sheets.js, TE.sheets.any): then, before the first picture, everybody who
   paints one of these things by hand (icons-ups.js, icons-genes.js, hats.js, powers.js, propeller.js, props.js) is asked to look here first.
   So nobody who wants a cow or a hat has to know what it is made of. The few places where there is more to it than one picture ask by themselves.

   While a sheet is on its way there is nothing to be seen for a moment, and not the old drawing: it would only flash up. If it has not come
   after six seconds, the thing is painted by hand. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    P = (TE.paperIcons = {}),
    T = () => TE.sheetTable.things,
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    state = () => TE.game && TE.game.state,
    // so many dots there are for one unit of whatever is being painted here
    dots = c => {
      const m = c.getTransform();
      return Math.hypot(m.a, m.b);
    };

  /* ---------- is it there yet ---------- */
  const asked = {}, // by sheet: when it was wanted for the first time
    hoping = {}, // by sheet: the canvases that are waiting for it
    LATE = 6000;
  let bell = 0;
  // 0: there is no such picture, or it does not come. 1: it is on its way. 2: here it is.
  function got(id, c, slot) {
    const t = S.any && T()[id];
    if (!t) return 0;
    if (S.has(id)) return 2;
    S.want(t.in, slot);
    const now = root.performance.now();
    if (!asked[t.in]) {
      asked[t.in] = now;
      clearTimeout(bell);
      bell = setTimeout(() => document.querySelectorAll('canvas').forEach(again), LATE + 50);
    }
    if (c && c.canvas) (hoping[t.in] = hoping[t.in] || new Set()).add(c.canvas);
    return now - asked[t.in] < LATE ? 1 : 0;
  }
  const again = cv => cv.again && cv.again(); // ui.js knows how
  if (S)
    S.on(name => {
      const L = TE.moments && TE.moments.now,
        list = hoping[name];
      if (L && name && (name === sheetOf('mark.' + L.mark.id) || name === sheetOf('view.' + L.mark.id))) L.key = 0; // the glass is open already
      if (!list) return;
      delete hoping[name];
      list.forEach(again); // at once: a large landmark makes room for the next one
    });
  // Lays it down, with its middle where the pen is. units: so many of its own units are one of ours. Says whether that is settled.
  function lay(c, id, o = {}) {
    const g = got(id, c, o.slot);
    if (g < 2) return !!g;
    return S.draw(c, id, o.x || 0, o.y || 0, 100 * (o.size || 1), { units: 100, keep: 1, ...o });
  }
  // Somebody is about to be looked at from close by (moments.js), and is painted in one go then. Is everybody up for that? If not they are now.
  P.rouse = id =>
    !S.any ||
    ['mark.' + id, 'view.' + id, small(id), 'fly.bent.arms']
      .filter(q => T()[q])
      .map(q => (S.has(q) || got(q, null, way(id) ? 'way' : undefined), S.wake(T()[q].in)))
      .every(Boolean);
  P.lay = lay; // for the Guide (paper-guests.js)
  const sheetOf = id => (T()[id] || {}).in,
    want = id => T()[id] && S.want(T()[id].in);
  // How much room a picture takes up round its middle, in its own units, with its shadow.
  function room(id, frame = 0) {
    const t = T()[id],
      k = 1 / (TE.sheetTable.sheets[t.in][0][1] * t.unit),
      [, , w, h, ax, ay] = t.at[0][frame];
    return [-ax * k, -ay * k, (w - ax) * k, (h - ay) * k];
  }

  /* ---------- cut to the size it is shown at ---------- */
  // Some cards are smaller on a telephone, or once there are many of them, than the pictures on them were painted. The browser would make them
  // smaller, and then no dot of paper is one dot of the screen any more. So each is looked at once it lies on the page, and painted again if it
  // has to be: x is how many dots there are for a unit of what is painted there, 0 if it was right to begin with.
  const shown = new WeakMap(),
    ruler = S && root.ResizeObserver && new root.ResizeObserver(list => list.forEach(q => measure(q.target)));
  P.paint = (cv, w, h, fn) => {
    if (!S.any || !ruler) return false;
    let q = shown.get(cv);
    if (!q) {
      shown.set(cv, (q = { w, h, x: 0 }));
      ruler.observe(cv);
    }
    if (q.w !== w || q.h !== h) q.x = 0;
    Object.assign(q, { w, h, fn, post: null });
    if (!q.x) return false;
    fresh(cv, q);
    return true;
  };
  function measure(cv) {
    const q = shown.get(cv);
    if (!q || !cv.isConnected || !cv.clientWidth || cv.parentNode.classList.contains('stop')) return; // the ladder paints a fly over its own
    const css = root.getComputedStyle(cv),
      n = k => parseFloat(css[k]) || 0,
      a = (cv.clientWidth - n('paddingLeft') - n('paddingRight')) / q.w,
      b = (cv.clientHeight - n('paddingTop') - n('paddingBottom')) / q.h,
      x = (css.objectFit === 'cover' ? Math.max(a, b) : Math.min(a, b)) * Math.min(3, root.devicePixelRatio || 1);
    if (!(x > 0) || Math.abs(q.w * (q.x || cv.width / q.w) - q.w * x) < 1.5) return;
    q.x = x;
    q.a = css.objectFit === 'cover' ? 1 : a / Math.min(a, b);
    q.b = css.objectFit === 'cover' ? 1 : b / Math.min(a, b);
    const { post } = q;
    fresh(cv, q);
    if (post) post(cv);
  }
  function fresh(cv, q) {
    const { w, h, x, fn } = q,
      { waits } = S;
    cv.width = Math.round(w * x * q.a);
    cv.height = Math.round(h * x * q.b);
    const c = cv.getContext('2d');
    c.setTransform(x, 0, 0, x, (cv.width - w * x) / 2, (cv.height - h * x) / 2);
    fn(c, w, h);
    cv.again = S.waits > waits && (() => fresh(cv, q));
  }

  /* ---------- everybody who is asked to look here first ---------- */
  function over(set, id, fn) {
    const old = set && set[id];
    if (old) set[id] = (c, ...a) => fn(c, ...a) || old(c, ...a);
  }
  let dressed = false;
  function dress() {
    if (dressed) return;
    dressed = true;
    const { UPS, UI, GENES } = TE.icons,
      { HATS, stackOf } = TE.toads;
    for (const id in UPS) over(UPS, id, c => lay(c, id === 'sandwich' && dots(c) > 2.6 ? 'sandwich' : 'icon.up.' + id));
    for (const id in GENES) over(GENES, id, c => lay(c, 'gene.' + id));
    for (const id of ['spawn', 'lock', 'card', 'book']) over(UI, id, c => lay(c, 'icon.ui.' + id));
    over(UI, 'star', (c, on) => lay(c, 'icon.ui.star' + (on ? '' : '.none')));
    over(UI, 'wart', (c, on) => lay(c, 'icon.ui.wart' + (on ? '' : '.none'), { frame: wartOf(c.canvas) }));
    over(UI, 'croak', (c, full) => lay(c, 'icon.ui.croak', { frame: full > 0.6 ? 3 : full > 0.34 ? 2 : full > 0.14 ? 1 : 0 }));
    for (const id in HATS) over(HATS, id, (c, t, o, L) => hat(c, id, t, o, L));
    over(TE.icons, 'drawCow', cow);
    over(TE.icons, 'drawLog', log);
    over(TE.icons, 'drawStork', stork);
    over(TE.props, 'drawMark', mark);
    // Whoever keeps a tower of hats keeps it as it was painted first. So a hat is only put on when it is there, however long that takes.
    TE.toads.stackOf = list => stackOf(list).filter(id => !S.any || !T()[hatOf(id)] || got(hatOf(id)) > 1);
    TE.scene.join('step', step);
  }

  /* ---------- in time ---------- */
  // What stands in the pond has to be there before it is seen for the first time. The pictures of the shop come right behind it, first those of the
  // first few minutes; the others when there is going to be a use for them.
  const owned = s => {
    const up = s.up || {},
      marks = Object.keys(s.marks || {}).filter(id => id !== 'moon');
    return [
      ...(s.worn || []).map(hatOf),
      up.cow || up.cow2 || up.cow3 ? 'cow.0' : '',
      up.log ? 'king.log' : '',
      up.stork ? 'king.stork' : '',
      up.light ? 'lamp.post' : '',
      up.sandwich ? 'sandwich' : '',
      (s.life || {}).eclipses ? small('webb') : '', // after the first Moon they are on the rope, and in the sky
      // and the next few on the ladder
      ...(marks.length ? TE.data.MARKS.filter((m, i, all) => s.marks[m.id] || all.slice(Math.max(0, i - 3), i).some(q => s.marks[q.id])).map(m => small(m.id)) : [])
    ].filter(id => T()[id]);
  };
  if (S)
    S.first(save => {
      dress();
      setTimeout(() => want('icon.up.reflex1'));
      return [...new Set(owned(save || {}).map(id => T()[id].in))];
    });
  let next = 0,
    said = '';
  function step() {
    const V = TE.scene;
    if (!S.any || (V.t < next && next - V.t < 2)) return;
    next = V.t + 1;
    const s = state();
    if (!s) return;
    owned(s).forEach(want);
    const up = Object.keys(s.up || {}).length,
      id = (TE.data.MARKS.find(m => !s.marks[m.id]) || {}).id;
    if (up > 3) ['icon.up.reflex3', 'face.you'].forEach(want);
    if (s.life.eclipses || up > 12) ['gene.bodies', 'icon.ui.spawn', 'hat.leaf@hats-card'].forEach(want);
    // the next landmark, large, for when your tongue gets there
    if (id && id !== said) soon((said = id));
    ahead(s);
  }
  // Four of them at most can be waiting for their turn (moments.js).
  let turn = 0;
  function soon(id) {
    const slot = 'glass' + (turn++ % 5);
    for (const q of ['mark.', 'view.']) if (T()[q + id]) S.want(T()[q + id].in, q + slot);
    want('glass.rim');
  }

  /* ---------- signs ---------- */
  // Each wart on the page is a different one, and stays the same one.
  const warts = new WeakMap();
  let counted = 0;
  function wartOf(cv) {
    if (!warts.has(cv)) warts.set(cv, (counted++ % TE.data.ACH.length) % 6);
    return warts.get(cv);
  }

  /* ---------- faces ---------- */
  const faceOf = id => (T()['face.' + id] ? 'face.' + id : T()[id + '.head'] ? id + '.head' : '');
  // The purple frog has turned half away. As a whole he would be a long thin thing with two dots in it, so he is larger, and comes in from the right
  const AWAY = { purple: 1.42 };
  // Somebody's head, as large as it can be in w by h with its middle at x, y.
  function head(c, id, x, y, w, h) {
    const f = faceOf(id),
      g = f ? got(f, c) : 0;
    if (g < 2) return g ? [] : null;
    const [l, t, r, b] = room(f),
      away = AWAY[id] || 1,
      k = Math.min(w / (r - l), h / (b - t)) * away,
      mid = x + ((r - l) * k - w) * (away > 1 ? 0.5 : 0);
    S.draw(c, f, mid - ((l + r) / 2) * k, y - ((t + b) / 2) * k, 100 * k, { units: 100, keep: 1 });
    return [x, y - ((b - t) / 2) * k, k];
  }
  // For ui.js and court.js. hats: the king has only the one.
  P.face = (c, id, w, h, pose) => {
    const king = pose && pose.hats && pose.hats.includes('crown'),
      at = S.any && head(c, id, w / 2, h * (king ? 0.6 : 0.5), w * 0.9, h * (king ? 0.7 : 0.9));
    if (!at) return false;
    if (king && at.length) lay(c, 'hat.crown@hats-card', { x: at[0], y: at[1] + h * 0.13, size: 0.46 * (h / 52) });
    return true;
  };
  // Something for one kind only: his head on his card, and the card has been punched, once for each time. The holes are real ones: whatever the card
  // lies on is to be seen in them.
  P.ticket = (c, size, u) => {
    if (!S.any) return false;
    const at = head(c, TE.data.TOAD[u.who] ? u.who : 'you', size / 2, size * 0.42, size * 0.88, size * 0.74);
    if (!at) return false;
    const n = u.tier || 0,
      step = Math.min(size * 0.15, (size * 0.9) / Math.max(1, n)),
      r = Math.min(size * 0.055, step * 0.41), // up to six are as large as each other. From nine on they would run into one long slit
      y = size * 0.9,
      xs = Array.from({ length: n }, (_, i) => size / 2 + (i - (n - 1) / 2) * step),
      // in shares of the picture, because some of the cards are smaller than they were painted
      pc = v => ((v / size) * 100).toFixed(2) + '%',
      holes = xs.map(x => `radial-gradient(${pc(r)} ${pc(r)} at ${pc(x)} ${pc(y)}, #0000 94%, #000 106%)`).join(),
      css = c.canvas.style;
    css.maskImage = css.webkitMaskImage = holes;
    css.maskClip = 'no-clip'; // the edge of the card is further out than the canvas
    css.maskComposite = 'intersect';
    // the cut edge on the side the light falls on
    c.strokeStyle = 'rgba(255,246,214,.55)';
    c.lineWidth = Math.max(1, size * 0.022);
    for (const x of xs) {
      c.beginPath();
      c.arc(x, y, r + c.lineWidth / 2, TAU * 0.27, TAU * 0.52);
      c.stroke();
    }
    return true;
  };
  // Only the shape of somebody: first his shadow has to go, or he would be larger than he is.
  P.thin = (cv, shadow) => {
    if (!S.any) return;
    if (shown.has(cv)) shown.get(cv).post = shadow;
    const c = cv.getContext('2d');
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < 5; i++) c.drawImage(cv, 0, 0);
    c.restore();
  };

  /* ---------- hats ---------- */
  const hatOf = id => 'hat.' + id,
    // how far in he is: 0, not at all, to 3, gone
    snail = o => (!o ? 0 : o.hide > 0.8 ? 3 : o.hide > 0.3 || Math.min(...o.eyes) < 0.3 ? (o.hide > 0.3 || Math.max(...o.eyes) < 0.3 ? 2 : 1) : 0);
  const SIZE = { fly: 0.62 }; // that one is as large as flies are drawn, and it is a small one
  // Two of them have a picture of their own for the card: nobody swims there, and nobody sits there with fifteen legs, hairs and wings
  const CARD = { bowl: 'hat.bowl.full', fly: 'hat.fly.card' };
  function hat(c, id, t, o, L) {
    if (id === 'propeller') return beanie(c, o, L);
    if (id === 'fly' && !T()['hat.fly']) return false;
    // On your own head there are parts to it that move. A small one on a card is only a picture.
    const large = hatOf(id),
      own = T()[CARD[id]] ? CARD[id] : '',
      card = own || large + '@hats-card',
      flat = T()[card] && ((own && c.canvas.parentNode && c.canvas !== TE.scene.cv) || !S.has(large)) && dots(c) < 1.5;
    if (flat) return lay(c, card, { size: own ? 1 : SIZE[id] });
    const g = got(large, c);
    if (g < 2) return !!g;
    c.imageSmoothingQuality = 'high'; // whoever wears it keeps it, so there is no need to keep it here as well
    const put = (part, more) => S.draw(c, part, 0, 0, 100 * (SIZE[id] || 1), { units: 100, ...more });
    if (id === 'snail') return put(large, { frame: snail(o) });
    if (id === 'toucan') return put(large, { frame: t % 5.3 > 5.1 ? 1 : 0 });
    if (id === 'toad') return put(large, { frame: t % 4.1 > 3.9 ? 1 : 0 });
    if (id === 'raincloud') {
      // each drop gathers, hangs for a moment and lets go
      for (const [x, from, v, far] of [
        [-17, 0.55, 0.5, 10],
        [1.5, 0.58, 0.4, 22],
        [18, 0.3, 0.56, 10]
      ]) {
        const p = (t * v + from) % 1;
        S.draw(c, 'hat.raincloud.drop', x, 6 * Math.min(1, p * 4) - 18 + far * Math.pow(Math.max(0, p - 0.25) / 0.75, 1.6), 100 * Math.min(1, p * 4, (1 - p) * 8) + 1, { units: 100 });
      }
      c.translate(0, Math.sin(t * 1.5) * 1.3);
      put(large);
      return c.translate(0, -Math.sin(t * 1.5) * 1.3), true;
    }
    if (id === 'bobble' && o) {
      put(large, { frame: 1 });
      return S.draw(c, 'hat.bobble.ball', 1 + (o.x || 0), -49.6 + (o.y || 0), 100, { units: 100 });
    }
    if (id === 'pot' && o) return put(large, { turn: (o.nod || 0) * 0.2 });
    if (id === 'bowl') {
      const a = t * 0.35; // he is still in there
      put(large);
      c.save();
      c.translate(Math.cos(a) * 24, 30 + Math.sin(a * 2) * 5);
      if (Math.sin(a) > 0) c.scale(-1, 1);
      S.draw(c, 'hat.bowl.fish', 0, 0, 100, { units: 100, frame: Math.floor(t * 4) & 1 });
      c.restore();
      return true;
    }
    return put(large);
  }
  // The cap, and the two blades on their pin: twelve pictures for half a turn, and a ring when it goes too fast to see.
  const tinted = TE.lost.keep(new Map());
  function beanie(c, o, L) {
    const { P: spin, CAP, ALL } = TE.propeller,
      live = o === spin || o === ALL,
      s = S.has('hat.propeller') ? '' : T()['hat.propeller@hats-card'] && dots(c) < 1.5 ? '@hats-card' : '',
      g = got('hat.propeller' + s, c);
    if (g < 2) return !!g;
    if (o !== spin) S.draw(c, 'hat.propeller' + s, 0, 0, 100, { units: 100, keep: live ? 1 : 0 });
    if (o === CAP) return true;
    const fast = live ? clamp((spin.v - 2.8) / 3.4) : 0,
      n = live ? Math.floor(((spin.a % 0.5) / 0.5) * 12) : 1,
      put = (id, frame, alpha) => {
        // whoever wears it breathes, and they are not cut anew for every breath
        const px = live ? Math.ceil(25 * dots(c)) * 4 : 100 * dots(c),
          q = S.cut(id, px, frame, 100),
          cv = q && L ? inAir(q, L) : q && q.cv,
          k = 100 / px;
        if (!cv) return;
        c.globalAlpha = alpha;
        c.drawImage(cv, q.x * k, q.y * k, cv.width * k, cv.height * k);
        c.globalAlpha = 1;
      };
    c.save();
    c.translate(0, -38);
    if (fast > 0) put('hat.propeller.blur', 0, fast);
    if (fast < 1) put('hat.propeller.blades' + s, n, 1 - 0.8 * fast);
    c.restore();
    return true;
  }
  // The air of the hour is asked for as a colour here. What it makes of white and of black says how much of which there is.
  function inAir(q, L) {
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
      read = v => (v[0] === '#' ? hex(v) : v.match(/[\d.]+/g).slice(0, 3).map(Number)),
      w = read(L('#ffffff')),
      b = read(L('#000000')),
      much = clamp(1 - (w[1] - b[1]) / 255);
    if (much < 0.01) return q.cv;
    const key = q.key + w.map(Math.round) + b.map(Math.round);
    let cv = tinted.get(key);
    if (cv) return cv;
    if (tinted.size > 60) tinted.clear();
    cv = document.createElement('canvas');
    cv.width = q.cv.width;
    cv.height = q.cv.height;
    const c = cv.getContext('2d');
    c.drawImage(q.cv, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = `rgba(${b.map(v => Math.round(clamp(v / much, 0, 255)))},${much})`;
    c.fillRect(0, 0, cv.width, cv.height);
    tinted.set(key, cv);
    return cv;
  }
  // The wing it had folded away: front 1 is the near one. For answers-hats.js, which knows when.
  P.wing = (c, t, front) => {
    if (!S.any || !S.has('hat.toucan.wing')) return false;
    const a = Math.sin(t * 34) * 0.85;
    return S.draw(c, 'hat.toucan.wing', -14, -26, 100, { units: 100, keep: 1, turn: front > 0 ? a - 0.2 : a * 0.8 - 0.75 });
  };
  P.fish = (c, wag) => S.any && S.has('hat.bowl.fish') && S.draw(c, 'hat.bowl.fish', 0, 0, 130, { units: 100, frame: wag > 0 ? 1 : 0 });
  P.inside = c => S.any && S.has('hat.top.inside') && S.draw(c, 'hat.top.inside', 0, 3, 100, { units: 100, keep: 1 });

  /* ---------- landmarks ---------- */
  const small = id => ['marks-near', 'marks-far', 'way-small'].map(n => `mark.${id}@${n}`).find(k => T()[k]) || 'mark.' + id,
    // What lies between the planets is large on two sheets only, seven on each with the sky behind it. There is only ever one of the two unpacked, from a few
    // stretches before you get there until it has gone up, and nobody else is given a large one.
    WAY = ['way-1', 'way-2'],
    way = id => WAY.includes(sheetOf('mark.' + id));
  if (S) WAY.forEach(S.seldom);
  function ahead(s) {
    const g = TE.game,
      L = TE.moments,
      m = g.ladder[s.run.marks],
      next = (L.now && way(L.now.mark.id) && L.now) || L.next.find(q => way(q.mark.id)),
      id = next ? next.mark.id : m && !s.marks[m.id] && way(m.id) && g.stretchesTo(m.m) < 4 ? m.id : '';
    if (id) S.want(sheetOf('mark.' + id), 'way');
    else WAY.forEach(n => S.letGo(n, 'way'));
  }
  // Out in the pond everything stands in the light of the hour. On a card it is always evening. The far bank is painted on a canvas of its own first
  // (scene.js, farBank), as wide as the pond; no card is.
  const air = (c, x) => (Math.abs(c.canvas.width - TE.scene.cv.width) < 2 ? { z: 'bank', u: Math.max(0, Math.min(1, x / TE.scene.W)) } : {});
  // A small one for the page, the ladder and the far bank, and a large one for a postcard and for when somebody goes up to it (look). It has another
  // one or two pictures of what it feels about that.
  function mark(c, id, x, y, size, t, look) {
    if (!TE.props.MARKS[id] || !T()['mark.' + id]) return false;
    const big = 'mark.' + id,
      long = size * dots(c),
      far = small(id),
      much = look && look.much && !(look.secs < 0.36 && TE.views.V[id].late) ? 1 : 0,
      frame = much && look.secs > 0.5 ? 2 : much;
    let use = long > 140 && (look || !way(id)) ? big : far;
    // while the large one is on its way the small one has to do
    if (use === big && got(big, c, look ? (way(id) ? 'way' : undefined) : 'card' + (TE.data.MARKS.findIndex(m => m.id === id) % (TE.finale && TE.finale.on ? 6 : 3))) < 2) use = far; // on the way up four are in sight at once
    const g = got(use, c);
    if (g < 2) return !!g;
    return S.draw(c, use, x, y, size, { units: 40, keep: look ? 0 : 1, frame: use === big ? frame : 0, ...(look || t ? {} : air(c, x)) });
  }
  // From behind: the picture of what he does about a tongue is of him turned round. Until it is there he looks at you a little longer.
  P.gnome = c => {
    if (!S.any || !T()['mark.gnome']) return false;
    const there = got('mark.gnome', c) === 2,
      id = there ? 'mark.gnome' : small('gnome');
    return got(id, c) === 2 && S.draw(c, id, 0, 0, 40, { units: 40, frame: there ? 1 : 0 });
  };
  // What is out past the Moon: a snip of its own colour each, with five crooked points, and no beams.
  const SNIPS = ['#efb137', '#d2a679', '#f1e3b4', '#d8694a', '#b9aed6', '#a9cdd8', '#fbf6e6'];
  P.star = (c, x, y, r, i) => {
    if (!S.any) return false;
    const cut = (dx, dy) => {
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = i * 1.9 + (k * Math.PI) / 5 + 0.16 * Math.sin(k * 2.7 + i),
          far = r * (k % 2 ? 0.5 : 0.92 + 0.14 * Math.sin(k * 1.9 + i * 3));
        c[k ? 'lineTo' : 'moveTo'](x + dx + Math.cos(a) * far, y + dy + Math.sin(a) * far);
      }
      c.fill();
    };
    c.fillStyle = 'rgba(12,38,44,.6)';
    cut(-r * 0.16, r * 0.2);
    c.fillStyle = SNIPS[i % 7];
    cut(0, 0);
    return true;
  };
  // Where your tongue has been it is wet: the paper is darker there, with a cut edge, and nothing shines. For moments.js.
  P.wet = (c, way, w, far) => {
    if (!S.any) return false;
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.lineCap = c.lineJoin = 'round';
    for (const [k, col] of [
      [1, 'rgba(12,58,72,.2)'],
      [0.62, 'rgba(12,58,72,.16)']
    ]) {
      c.beginPath();
      way.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      c.lineWidth = w * k * (0.6 + 0.4 * far);
      c.strokeStyle = col;
      c.stroke();
    }
    c.restore();
    return true;
  };

  // What is behind it, and the ring round it. For moments.js, which paints the first of them once and keeps it (key).
  P.behind = (c, id) => {
    const g = S.any ? got('view.' + id, c, way(id) ? 'way' : undefined) : 0;
    if (g === 2) S.draw(c, 'view.' + id, 0, 0, 200 / 100, { units: 200 });
    else if (g) {
      c.fillStyle = TE.views.V[id].dark ? '#122230' : '#a9cfc9'; // plain paper, until it is there
      c.fillRect(-1.1, -1.1, 2.2, 2.2);
    }
    return g > 0;
  };
  // What it is and how far away, on strips of their own at any hour: on a phone there are houses and half the pond behind them. The upper one lies on the lower,
  // and on the rim of the glass, because further down there are his eyes.
  const plate = { strip: 2 };
  P.named = (c, words, far, x, y, z, s) => {
    if (!P.under()) return false;
    const n = words.length - 1;
    if (n) s *= 0.82;
    const row = z * s * 1.14;
    y -= z * 0.7 + n * row * 0.65;
    TE.scene.text(c, x, y + n * row + z * (0.12 + 0.7 * s), far, z * 0.62, '#fff6d6', undefined, 0, plate);
    for (let i = n; i >= 0; i--) TE.scene.text(c, x, y + i * row, words[i], z * s, '#fff6d6', undefined, 0, plate);
    return true;
  };
  // The glass throws its own shadow, to the lower left, like everything else.
  P.under = () => S.any && S.has('glass.rim');
  // What still comes off the thing when your tongue has let go of it: crooked snips. Off the Sun it goes up.  s: how long ago
  P.drips = (c, x, y, r, s, hot) => {
    if (!S.any || !TE.paperPowers.on) return false;
    const { pieces, pick } = TE.paperPowers,
      left = 1 - s / 0.7;
    [0, 1].forEach(k =>
      pieces(
        c,
        (dx, dy) => {
          for (let i = k; i < 7; i += 2) {
            const a = -2.7 + i * 0.36,
              d = (0.34 + (i % 3) * 0.16) * s,
              px = (x + 0.04 + Math.cos(a) * d) * r + dx,
              py = (y + 0.1 + Math.sin(a) * d + (hot ? -0.5 : 1.5) * s * s) * r + dy,
              z = r * (hot ? 0.05 : 0.036) * Math.min(1, left * 2.2) * (0.8 + 0.5 * pick(i)),
              b = pick(i + 9) * 6 + (hot ? Math.floor(s * 9) : 0),
              long = hot ? 1 : 1.5;
            for (let j = 0; j < 5; j++) c[j ? 'lineTo' : 'moveTo'](px + Math.cos(b + j * 1.257) * z * (j & 1 ? 0.7 : 1), py + Math.sin(b + j * 1.257) * z * long * (j & 1 ? 0.8 : 1));
            c.closePath();
          }
        },
        hot ? ['#f1d88f', '#e8883c'][k] : ['#e3efe2', '#a9d3cd'][k],
        { e: 0.8 }
      )
    );
    return true;
  };
  P.rim = (c, x, y, r) => S.any && got('glass.rim', c) === 2 && S.draw(c, 'glass.rim', x, y, r, { units: 100 });
  P.slap = (c, x, y, r, p) => S.any && !!TE.paperFx && !!TE.paperFx.smack && TE.paperFx.smack(c, { x, y, r, t: p, a: 0.3 }, 0, 1);

  /* ---------- cows and kings ---------- */
  const COATS = [0, 1, 2, 3, 1]; // from left to right the fifth, the first, the third, the fourth, the second: no two of a coat side by side
  function cow(c, x, y, size, t = 0, flip, o = {}) {
    const n = Math.max(0, Math.round((t - TE.scene.t) / 2.3)),
      id = 'cow.' + (o.coat === undefined ? COATS[n % 5] : o.coat % 4),
      g = got(id, c);
    if (g < 2) return !!g;
    const s = o.walk === undefined ? 0 : Math.sin(o.walk),
      k = size / 100,
      frame = (o.moo || 0) > 0.35 || (o.head || 0) > 0.12 ? 1 : s > 0.35 ? 2 : s < -0.35 ? 3 : 0,
      laps = o.flies === undefined ? 3 : o.flies,
      d = flip ? -1 : 1,
      buzz = front => {
        for (let i = 0; i < laps; i++) {
          const a = t * (1.5 + i * 0.23) + i * 2.1;
          if (Math.sin(a) > 0 === front) TE.flies.drawFly(c, 'fly', x + d * (45 + Math.cos(a) * 34) * k, y + (-84 + Math.sin(a) * 8 - i * 4) * k, 15 * k, t + i, Math.cos(a) * -0.3 * d);
        }
      };
    buzz(false);
    c.save();
    c.translate(x, y - Math.abs(s) * 1.6 * k);
    if (flip) c.scale(-1, 1);
    S.draw(c, id, 0, 0, size, { units: 100, keep: 1, frame, turn: s * 0.02, ...air(c, x) });
    c.restore();
    buzz(true);
    return true;
  }
  const LOG = 1.5; // he has been cut a third smaller than he was painted
  function log(c, x, y, size, t = 0, o = {}) {
    const id = o.bare ? 'king.log.bare' : 'king.log',
      g = got(id, c);
    if (g < 2) return !!g;
    return S.draw(c, id, x, y + (o.dry ? 0 : Math.sin(t * 1.1) * 0.013 * size), size * LOG, { units: 100, keep: 1, turn: o.dry ? 0 : Math.sin(t * 0.8) * 0.012, ...air(c, x) });
  }
  function stork(c, x, y, size, t, o = {}) {
    const g = got('king.stork', c),
      up = o.up || 0;
    if (g < 2) return !!g;
    c.save();
    c.translate(x, y);
    if (o.flip) c.scale(-1, 1);
    S.draw(c, 'king.stork', 0, 0, size, { units: 100, keep: 1, frame: up < 0.45 ? 0 : (o.beak || 0) > 0.4 ? 2 : 1, ...air(c, x) });
    c.restore();
    return true;
  }
  // For deliveries.js: a wing of his while he is still flying, his crown on its way down to the log, and the porch light.
  P.pinion = (c, x, y, k, turn, far) => S.any && S.has('stork.wing') && S.draw(c, 'stork.wing', x, y, 100 * k, { units: 100, keep: 1, grow: 1, turn, frame: far ? 1 : 0, ...air(c, TE.scene.W * 0.4) });
  P.crown = (c, x, y, s, k) => S.any && S.has('king.crown') && S.draw(c, 'king.crown', x - 5 * s, y + 12 * s * k * k, 100 * s * LOG, { units: 100, keep: 1, turn: -0.09 + (1 - k) * 0.5, ...air(c, x) });
  P.lamp = (c, house, on, x, y, z) => {
    const id = house ? 'lamp.house' : 'lamp.post',
      g = S.any ? got(id, c) : 0;
    return g < 2 ? !!g : S.draw(c, id, x, y, 100 * z, { units: 100, keep: 1, frame: on ? 1 : 0 });
  };

  /* ---------- parcels ---------- */
  // It lies in front of your belly. The Surinam toad has her mouth there, so it lies by her side: nobody sticks a parcel's bow out at you.
  P.foot = h => (h.id === 'surinam' ? [h.x + h.size * 0.62, h.y + h.size * 0.2, h.size * 0.42] : [h.x - h.size * 0.02, h.y + h.size * 0.13, h.size * 0.42]);
  P.parcel = (c, x, y, z, turn) => {
    const g = S.any ? got('icon.ui.present', c) : 0;
    return g < 2 ? !!g : S.draw(c, 'icon.ui.present', x, y, z, { units: 40, turn, z: 'hero', u: x / TE.scene.W });
  };
  P.heart = (c, z) => {
    const g = S.any ? got('icon.ui.heart', c) : 0;
    return g < 2 ? !!g : S.draw(c, 'icon.ui.heart', 0, 0, z * 3.4, { units: 40, keep: 1, grow: 1 });
  };
})(typeof window !== 'undefined' ? window : globalThis);
