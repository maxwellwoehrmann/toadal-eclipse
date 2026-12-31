/* Toadal Eclipse: the sheets.
   Whatever has been cut out of paper beforehand lies on sheets, many pictures on each, and sheet-table.js says where. Here a sheet is fetched
   when somebody is going to want it, and its pictures are laid down. While a sheet is not there, or if it never comes, has() says no, and
   whoever asked goes on painting the thing by hand, as they always did.
   A page may be opened from a folder, and then the browser lets nobody look at the dots of a picture. So nothing here ever reads one.

   A thing has a middle, its (0, 0), and that is what is laid down at x, y. size is how long its longer side is on the screen; or, if units is
   given, how long so many of its own units are: { units: 100 } is the measure of a toad. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    T = () => TE.sheetTable;
  const FOLDER = 'sheets/',
    MB = 1048576,
    PLAIN = {};

  /* ---------- fetching them ---------- */
  const kept = {}, // by name: { pic: the sheet, unpacked, tries, slot, turn: how many had been asked for before }
    told = [];
  let off = false,
    dots = 0,
    asked = 0,
    waits = 0; // so many times somebody has asked for one that was not there yet
  // How many dots there are across the pond, at most. That is decided once, by the screen and not by the window, because a window can be made
  // larger at any moment.
  const across = () => dots || (dots = Math.min(root.screen.width, root.screen.height * 1.15) * Math.min(root.devicePixelRatio || 1, 2)),
    phone = () => Math.min(root.screen.width, root.screen.height) < 600;
  // There are two of every sheet, of the largest animals three, and one of them will do. The pictures of the coarse one are 1.25 dots for every
  // pixel of a pond that is a thousand pixels wide, which is enough for a telephone and for most screens. The third is for large sharp screens alone, and
  // there only for whoever says that he needs it.
  const usual = list => Math.min(list.length - 1, across() <= 1400 ? 0 : across() > 1900 && !(list[2] && list[2][1] > 3) ? 2 : 1),
    // Whoever knows how large he is going to be gets the first that will do: need, so many dots for a pixel of what was painted. On a telephone only
    // somebody on a page all by himself ever does. name: the sheet it is about.
    enough = (list, need, slot) => {
      if (!need || (phone() && !/^page/.test(slot))) return usual(list);
      const n = list.findIndex(q => q[1] * 1.04 >= need);
      return Math.max(usual(list), n < 0 ? list.length - 1 : n);
    },
    which = (list, name) => list[Math.min(list.length - 1, name && kept[name] ? kept[name].n : usual(list))];
  // Where everything lies on the third ones is in a file of its own, and only a large sharp screen asks for that: a telephone knows of two. It is on its
  // way while the rest of the page is still being read. If it never comes there are two of each here as well.
  let fine = null;
  function finest() {
    const file = T() && T().fine;
    if (!file || !root.document || across() <= 1400) return;
    fine = new Promise(done => {
      const s = document.createElement('script');
      s.src = FOLDER + file;
      s.onload = s.onerror = done;
      setTimeout(done, 2500);
      document.head.append(s);
    });
  }
  function finer({ sheets, at }) {
    for (const n in sheets) T().sheets[n].push(sheets[n]);
    for (const id in at) T().things[id].at.push(at[id]);
  }
  // Somebody is going to need this one. In a slot there is only room for one, so whatever was in it goes as soon as this one has come: nobody
  // is more than one large animal at a time. The one you are goes before one on a page, and that before a giant behind the pond, who has cut his pieces
  // soon. need: how fine it has to be, if anybody knows (enough).
  const rank = slot => (slot === 'giant' ? 0 : /^page/.test(slot) ? 1 : 2);
  function want(name, slot, need) {
    const list = T().sheets[name];
    if (!list) return;
    // the finest one may still be far away, and the usual one is here, pressed: that one until then
    const best = enough(list, need, slot),
      two = best > 1 && usual(list) < best && packed[FOLDER + list[usual(list)][0]],
      q = kept[name] || { pic: null, tries: 0, slot, since: performance.now(), n: two ? usual(list) : best },
      fresh = !kept[name];
    q.turn = ++asked;
    if (slot && !(q.slot && rank(slot) < rank(q.slot))) q.slot = slot; // it may have been there before anybody knew what for
    kept[name] = q;
    if ((q.pic || (fresh && two)) && q.n < best && !(q.finer >= best)) bring(name, q, (q.finer = best)); // the coarse one will do until then
    if (!q.pic || q.n < best) waits++;
    if (fresh) bring(name, q, q.n);
    else clear(slot);
  }
  function clear(slot) {
    if (!slot) return;
    const here = Object.keys(kept).filter(n => kept[n].slot === slot && kept[n].pic);
    here.sort((a, b) => kept[b].turn - kept[a].turn);
    for (const n of here.slice(1)) drop(n);
  }
  // Unpacking a large one takes a tenth of a second. If it is fetched as data the browser does that on the side, and nobody notices. Out of
  // a folder it can only be had as a picture, and then everything stands still for that long, once. Either way it stays unpacked: otherwise
  // that would be done by whichever frame needs it first, and again later on.
  const packed = {}, // by file: a promise of what has come through the air, still pressed
    pack = (file, o) => {
      if (!packed[file]) {
        packed[file] = fetch(file, o).then(r => (r.ok ? r.blob() : Promise.reject(r.status)));
        packed[file].catch(() => delete packed[file]);
      }
      return packed[file];
    },
    asData = file => pack(file).then(b => root.createImageBitmap(b)),
    asPicture = file => {
      const img = new Image();
      img.src = file;
      return img.decode().then(() => (root.createImageBitmap ? root.createImageBitmap(img) : img));
    },
    unpack = file => (root.createImageBitmap && location.protocol !== 'file:' ? asData(file).catch(() => asPicture(file)) : asPicture(file));
  function bring(name, q, n) {
    const { round } = again;
    unpack(FOLDER + T().sheets[name][n][0]).then(
      pic => {
        if (kept[name] !== q || (q.pic && q.n >= n)) return pic.close && pic.close(); // nobody wants it any more, or it has been asked for again
        if (round !== again.round) return void ((pic.close && pic.close()), bring(name, q, n)); // it may have gone with all the others
        if (q.pic) {
          // this is the finer one, and everything that has been cut out of the other is cut again
          if (q.pic.close) q.pic.close();
          for (const [key, s] of pile) if (s.of === name) forget(key);
        }
        q.pic = pic;
        q.n = n;
        clear(q.slot);
        tell(name);
      },
      // Nobody asks twice, so it goes on trying by itself: after two seconds, four, eight, and then every half a minute. Until then they are
      // painted by hand, and one bad moment on a train does not mean that it stays like that.
      () => setTimeout(() => bring(name, q, n), Math.min(30, 2 ** ++q.tries) * 1000)
    );
  }
  function drop(name) {
    const { pic } = kept[name];
    delete kept[name];
    if (pic.close) pic.close();
    for (const [key, s] of pile) if (s.of === name) forget(key);
  }
  // The browser has lost every picture there was (lost.js). The sheets are unpacked again, each as fine as it was, and until all of them are here nothing is
  // laid down in their place: the old drawings would only flash up. After that, anew(): whatever has been cut out of the empty ones goes.
  function again() {
    const round = ++again.round;
    pile.clear();
    bytes = 0;
    return Promise.all(
      Object.keys(kept).map(name => {
        const q = kept[name],
          { n, pic } = q;
        if (!pic) return;
        if (pic.close) pic.close(); // there is little room as it is
        q.pic = document.createElement('canvas');
        const mine = () => round === again.round && kept[name] === q && q.n === n;
        return unpack(FOLDER + T().sheets[name][n][0]).then(
          pic => (mine() ? (q.pic = pic) : pic.close && pic.close()),
          () => mine() && ((q.pic = null), bring(name, q, n))
        );
      })
    );
  }
  again.round = 0;
  function anew() {
    pile.clear();
    bytes = 0;
    tell();
  }
  // on(fn): fn(name) is called when a sheet has come, and without a name when all of them have been switched on or off. Whoever has kept a
  // picture made of the old drawings throws it away then.
  const on = fn => told.push(fn),
    tell = name => told.forEach(fn => fn(name));
  // What has to be there before anybody sees the pond, or the old drawings would flash up first. Whoever lays those down says so while the page is
  // being read: first('cast'), or a function that says it later, when the save is known: first(save => 'cast-L-' + save.body).
  const early = [];
  const first = name => early.push(name);
  // fn is called as soon as they are there, and after five seconds in any case.
  function start(save, fn) {
    if (fine) return void fine.then(() => ((fine = null), start(save, fn)));
    const names = any() ? early.flatMap(q => (typeof q === 'function' ? q(save) || [] : q)).filter(n => T().sheets[n]) : [];
    let over = false;
    const go = () => {
        if (over || (names.some(n => !ready(n)) && !late)) return;
        over = true;
        fn();
        setTimeout(() => stock(save), 1200);
      },
      wait = names.length ? setTimeout(() => ((late = true), go()), 5000) : 0;
    let late = false;
    on(() => over || go() || (over && clearTimeout(wait)));
    // the large one may be you. How large that is nobody knows yet, but on such a screen it is very large
    names.forEach(n => want(n, '', across() > 1900 ? 9 : 0));
    go();
  }
  // Whoever turns up has to be there in paper at once, and a sheet takes its time to come through the air. So once the pond is open all of them are
  // fetched, one after the other, while nobody is waiting: first those that somebody expects soon, soon(save => names), then the rest. They stay
  // pressed, which is a thirtieth of the room, and only want() unpacks one. Whoever has asked his browser to save data gets the first ones only.
  // The ones that hardly anybody is ever going to see, seldom(name), are only fetched when they are wanted.
  const next = [],
    odd = new Set();
  const soon = fn => next.push(fn),
    seldom = name => odd.add(name);
  const rest = ms => new Promise(go => setTimeout(go, ms));
  let stocked = false;
  async function stock(save) {
    if (stocked || !any() || !root.createImageBitmap || location.protocol === 'file:') return;
    stocked = true;
    const thrifty = (root.navigator.connection || PLAIN).saveData;
    for (const n of new Set([...next.flatMap(q => q(save) || []), ...(thrifty ? [] : Object.keys(T().sheets))]))
      if (T().sheets[n] && !kept[n] && !odd.has(n)) {
        await pack(FOLDER + which(T().sheets[n])[0], { priority: 'low' }).catch(() => rest(3000)); // want() asks again if it has to
        await rest(60); // the pond has enough to do in its first seconds
      }
  }
  // It has been asked for and will be here any moment. Better nothing for that long than one flash of the old drawings.
  // It goes by the name of the sheet, or of something that lies on it.
  const coming = id => {
    const name = T().things[id] ? T().things[id].in : id,
      q = kept[name];
    return !off && !!q && !q.pic && !q.tries && performance.now() - q.since < 4000;
  };
  // Is this the edition out of paper? Without a table there is nothing here but the old drawings, and nothing below is ever used.
  // Asked for hundreds of times a picture, so it is counted once and not every time.
  let counted, some;
  const any = () => {
    const all = T().sheets;
    if (all !== counted) some = Object.keys((counted = all)).length > 0;
    return !off && some;
  };
  // ready is handed to every() and the like, which put a number behind the name. So it knows of nothing but names.
  const ready = name => !off && !!kept[name] && !!kept[name].pic,
    // and is it as fine as that? It is not, if a finer one is on its way
    sharp = (name, need, slot) => ready(name) && kept[name].n >= enough(T().sheets[name], need, slot),
    has = id => {
      const t = !off && T().things[id];
      if (!t) return false;
      if (!drawer) return ready(t.in);
      if (ready(t.in)) drawer.knows.add(id);
      return drawer.knows.has(id);
    },
    // so many dots there are of it for one of its units. If it is laid down any larger than that it gets blurred
    grain = id => T().things[id].unit * which(T().sheets[T().things[id].in], T().things[id].in)[1];

  /* ---------- laying them down ---------- */
  // Which picture of a thing: a number, or the name the artist has given it. There is always one: the first, if nothing is called that
  // (tools/check.js looks for names with a mistake in them), and the last, if there are not so many.
  const nth = (t, frame) => (typeof frame === 'string' ? Math.max(0, (t.names || []).indexOf(frame)) : Math.max(0, Math.min(which(t.at, t.in).length - 1, frame | 0))),
    // how much larger than it was painted
    scale = (t, size, units) => size / (units ? units * t.unit : t.px);
  // One picture, with its middle at x, y. z: pixels on the canvas for each pixel it was painted at.
  function lay(c, t, n, x, y, z) {
    const { pic } = kept[t.in],
      d = which(T().sheets[t.in], t.in)[1],
      [sx, sy, w, h, ax, ay] = which(t.at, t.in)[n];
    z /= d;
    c.drawImage(pic, sx, sy, w, h, x - ax * z, y - ay * z, w * z, h * z);
  }
  // Some things have one whole picture, and the others are only what is different, to be laid over it.
  function whole(c, t, n, x, y, z) {
    if (t.patch && n) lay(c, t, 0, x, y, z);
    lay(c, t, n, x, y, z);
  }
  // o: { frame, turn, k: so many times as large, alpha, units,
  //   keep: it will be wanted at this size again, so it is cut to that size once and copied dot by dot from then on, which costs a tenth as much
  //   grow: it is changing its size just now, so the nearest one that has been kept will do
  //   z, u: it stands in the light of the hour, in this row of the pond, and so far across it, 0 to 1 (light.js). Then it is kept as well }
  // Says whether there was anything to lay down.
  function draw(c, id, x, y, size, o = PLAIN) {
    if (!has(id)) return false;
    const t = T().things[id],
      long = size * (o.k || 1),
      a = c.globalAlpha;
    if (o.alpha !== undefined) c.globalAlpha = a * o.alpha;
    if (o.keep || o.z) copy(c, id, x, y, long, o);
    else {
      c.save();
      c.translate(x, y);
      if (o.turn) c.rotate(o.turn);
      whole(c, t, nth(t, o.frame), 0, 0, scale(t, long, o.units));
      c.restore();
    }
    c.globalAlpha = a;
    return true;
  }
  const STEP = Math.log(1.12);
  function copy(c, id, x, y, size, o) {
    const m = c.getTransform(),
      f = Math.hypot(m.a, m.b), // so many dots is a pixel here
      plain = !o.turn && !m.b && !m.c && m.a > 0 && Math.abs(m.a - m.d) < 1e-6,
      px = size * f,
      near = plain && !o.grow ? px : Math.exp(Math.ceil(Math.log(px) / STEP) * STEP),
      s = cut(id, near, o.frame, o.units),
      cv = o.z ? TE.light.lit(s.key, s.cv, o.z, 1, 1, { paper: o.u === undefined ? 1 : o.u }) : s.cv;
    c.save();
    if (near === px && plain) {
      // dot on dot
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(cv, Math.round(m.e + x * m.a) + s.x, Math.round(m.f + y * m.d) + s.y);
    } else {
      c.translate(x, y);
      if (o.turn) c.rotate(o.turn);
      c.scale(size / near, size / near);
      c.drawImage(cv, s.x, s.y);
    }
    c.restore();
  }

  /* ---------- cut to size ---------- */
  // Whatever has been cut to size lies on one pile, and so does every copy of it in another light (light.js), which is half of it at night. What
  // has not been wanted for longest goes first, and the copies of a picture go when it goes. There has to be room for everything a large toad
  // does, by day and by night, or he would be cut anew with every lick. That came to 8 MB on a telephone and to 79 on 1920 by 1080 at two dots
  // a pixel, because it goes by the number of dots: so that is what the room goes by as well. With all seventeen kinds, their young and flies in
  // every coat there is five times as much to lie about: 82 MB at 1280 by 800, 58 on a telephone. With less, pictures are thrown away and cut again.
  const pile = new Map(); // by key: { cv, base: what it is a copy of, of: the sheet it is from, bytes }
  const room = () => Math.min(160 * MB, Math.max(40 * MB, 100 * across() ** 2));
  let bytes = 0;
  const copies = new WeakMap(); // by what they are copies of: their keys, so that nobody has to go through the whole pile for them
  // Somebody very large behind the pond is cut from the large sheets, and there can be fourteen of those: unpacked they would come to a hundred megabytes.
  // But he always has the same size, and he only wants the pieces he is made of. So he has a drawer of his own. As long as it is open everything that is cut
  // goes in there and not on the pile, and it is still there when the sheet has gone. from(drawer, fn): fn, while it is open. drawer.short: there was
  // something that he has never had cut, and there is no sheet any more to cut it from.
  let drawer = null;
  const BLANK = { key: '', cv: null, x: 0, y: 0 },
    newDrawer = () => ({ all: new Map(), knows: new Set(), short: false });
  function from(d, fn) {
    const was = drawer;
    drawer = d;
    try {
      return fn();
    } finally {
      drawer = was;
    }
  }
  function letGo(name, slot = 'giant') {
    if (kept[name] && kept[name].pic && kept[name].slot === slot) drop(name);
  }
  function get(key) {
    if (drawer && drawer.all.has(key)) return drawer.all.get(key);
    const s = pile.get(key);
    if (s) {
      pile.delete(key);
      pile.set(key, s);
    }
    return s;
  }
  function put(key, s) {
    if (drawer) {
      drawer.all.set(key, s);
      return s;
    }
    s.bytes = s.cv.width * s.cv.height * 4;
    pile.set(key, s);
    if (s.base) {
      if (!copies.has(s.base)) copies.set(s.base, new Set());
      copies.get(s.base).add(key);
    }
    bytes += s.bytes;
    for (const old of pile.keys()) {
      if (bytes <= room() || old === key) break;
      forget(old);
    }
    return s;
  }
  function forget(key) {
    const s = pile.get(key);
    pile.delete(key);
    bytes -= s.bytes;
    if (s.base && copies.has(s.base)) copies.get(s.base).delete(key);
    for (const k of copies.get(s.cv) || []) if (pile.has(k) && pile.get(k).base === s.cv) forget(k);
  }
  // Making sixty pictures smaller in every frame costs more than copying them, so each is made as large as it is going to be, once, and kept.
  // px is size in real pixels. x and y say where its upper left corner is, seen from its middle, in whole dots, so that several pictures of
  // the same animal fit together.
  function cut(id, px, frame, units) {
    if (!has(id)) return null;
    const t = T().things[id],
      n = nth(t, frame),
      key = id + '#' + n + '@' + px.toFixed(2) + (units || '');
    if (drawer) {
      const q = drawer.all.get(key + looks());
      if (q) return q;
      if (!ready(t.in)) {
        drawer.short = true;
        return (BLANK.cv || (BLANK.cv = document.createElement('canvas'))) && BLANK;
      }
    }
    const s = get(key);
    if (s) return worn(s, id, n, scale(t, px, units) * t.unit);
    const z = scale(t, px, units),
      d = which(T().sheets[t.in], t.in)[1],
      box = i => {
        const [, , w, h, ax, ay] = which(t.at, t.in)[i],
          k = z / d;
        return [-ax * k, -ay * k, (w - ax) * k, (h - ay) * k];
      },
      a = box(n),
      b = t.patch && n ? box(0) : a,
      x = Math.floor(Math.min(a[0], b[0])),
      y = Math.floor(Math.min(a[1], b[1])),
      cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(Math.max(a[2], b[2])) - x);
    cv.height = Math.max(1, Math.ceil(Math.max(a[3], b[3])) - y);
    const c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    whole(c, t, n, -x, -y, z);
    return worn(put(key, { key, cv, x, y, of: t.in }), id, n, z * t.unit);
  }
  // Is that lying there already, the way whoever is being painted just now wears it?
  function there(id, px, frame, units) {
    return !!drawer || pile.has(id + '#' + nth(T().things[id], frame) + '@' + px.toFixed(2) + (units || '') + looks());
  }
  // A rare one is cut like all the others of its kind, and dressed after that (paper-kin.js).
  const looks = () => (TE.paperKin ? TE.paperKin.now() : '');
  function worn(s, id, n, u) {
    const q = TE.paperKin ? TE.paperKin.wear(s, id, n, u) : s;
    if (drawer) {
      drawer.all.set(s.key + looks(), q);
      if (q !== s) drawer.all.delete(s.key);
    }
    return q;
  }

  /* ---------- things in several parts ---------- */
  // x.leg1 hangs at the point leg1 of x.body, and turns there: joints = { leg1: 0.3 }, in radians, or { head: { turn: 0.1, frame: 'shut' } }.
  // They are laid down in the order in which they were painted, back first, and whatever hangs on a part goes where that part goes. size is
  // that of the part everything hangs on.
  const plans = {};
  function plan(name) {
    const S = T().things,
      own = Object.keys(S).filter(id => id.startsWith(name + '.') && !id.endsWith('@' + S[id].in)),
      parts = own.map(id => ({ id, t: S[id], joint: id.slice(name.length + 1), on: null }));
    for (const p of parts) p.on = parts.find(q => q !== p && q.t.points && q.t.points[p.joint]) || null;
    return parts;
  }
  function puppet(c, name, x, y, size, joints = PLAIN) {
    const parts = plans[name] || (plans[name] = plan(name)),
      trunk = parts.find(p => !p.on);
    if (!trunk || !parts.every(p => has(p.id))) return false;
    const u = scale(trunk.t, size) * trunk.t.unit, // one unit of the drawing, on the screen
      go = p => {
        if (p.on) {
          go(p.on);
          const at = p.on.t.points[p.joint],
            k = u / p.on.t.unit;
          c.translate(at[0] * k, at[1] * k);
        }
        const j = joints[p.joint];
        if (j) c.rotate(typeof j === 'number' ? j : j.turn || 0);
      };
    for (const p of parts) {
      c.save();
      c.translate(x, y);
      go(p);
      whole(c, p.t, nth(p.t, (joints[p.joint] || PLAIN).frame), 0, 0, u / p.t.unit);
      c.restore();
    }
    return true;
  }

  /* ---------- changing the colour ---------- */
  const like = cv => {
    const q = document.createElement('canvas');
    q.width = cv.width;
    q.height = cv.height;
    return q;
  };
  // A picture that is laid over itself a few times has no shadows that one can half see through any more, only what is cut out of paper, in
  // its own colours. A new colour must not be laid over anything else: where there is only half a shadow, it would shine through it, and there
  // would be a pale halo round everybody at night.
  function solid(c, cv) {
    c.globalCompositeOperation = 'copy';
    c.drawImage(cv, 0, 0);
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 4; i++) c.drawImage(cv, 0, 0);
  }
  // The same picture in the light of a colour. much: 0 to 1.
  function tint(cv, colour, much = 1) {
    const q = like(cv),
      c = q.getContext('2d');
    solid(c, cv);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = TE.draw.mix('#ffffff', colour, much);
    c.fillRect(0, 0, q.width, q.height);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(cv, 0, 0);
    return q;
  }
  // Only the shape of it. Each time it is cut out with itself the shadow gets thinner, and after five times there is none.
  function shape(cv, colour) {
    const q = like(cv),
      c = q.getContext('2d');
    c.drawImage(cv, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < 5; i++) c.drawImage(cv, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = colour;
    c.fillRect(0, 0, q.width, q.height);
    return q;
  }

  TE.sheets = {
    want,
    finer,
    seldom,
    has,
    grain,
    ready,
    sharp,
    get any() {
      return any();
    },
    get waits() {
      return waits;
    },
    // There is room to keep something that may never be wanted. Not on a telephone
    get roomy() {
      return !phone();
    },
    later: () => void waits++, // somebody wants one that he cannot have just now. He is painted again when the next one comes
    on,
    first,
    soon,
    coming,
    start,
    draw,
    cut,
    pile: { get, put, size: () => bytes }, // for the copies in another light
    ...{ newDrawer, from, letGo, there },
    ...{ again, anew }, // for lost.js
    puppet,
    shape,
    tint,
    // true: everything is painted by hand, as it used to be. For comparing the two on the same machine.
    get off() {
      return off;
    },
    set off(v) {
      off = !!v;
      tell();
    }
  };
  finest();
})(typeof window !== 'undefined' ? window : globalThis);
