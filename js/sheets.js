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
    PLAIN = {},
    LOOSE = root.location && root.location.protocol === 'file:', // opened from a folder, where everything can only be had as a picture
    APPLE = /^Apple/.test((root.navigator && root.navigator.vendor) || '');

  /* ---------- fetching them ---------- */
  const kept = {}, // by name: { pic: the sheet, unpacked, bed: the same while it is asleep, used: in which beat, tries, slot, turn: how many had been asked for before }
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
    if ((here(q) || (fresh && two)) && q.n < best && !(q.finer >= best)) bring(name, q, (q.finer = best)); // the coarse one will do until then
    if (!here(q) || q.n < best) waits++;
    if (fresh) bring(name, q, q.n);
    else clear(slot);
  }
  function clear(slot) {
    if (!slot) return;
    const all = Object.keys(kept).filter(n => kept[n].slot === slot && here(kept[n]));
    all.sort((a, b) => kept[b].turn - kept[a].turn);
    for (const n of all.slice(1)) drop(n);
  }
  // Unpacking a large one takes a tenth of a second. If it is fetched as data the browser does that on the side, and nobody notices. Out of
  // a folder it can only be had as a picture, and then everything stands still for that long, once. In Safari it is the other way round: there it is the
  // data that everything stands still for, and a picture is unpacked on the side. Either way it stays unpacked for as long as it is in use: otherwise that
  // would be done by whichever frame needs it first.
  const packed = {}, // by file: a promise of what has come through the air, still pressed
    pack = (file, o) => {
      if (!packed[file]) {
        packed[file] = fetch(file, o).then(r => (r.ok ? r.blob() : Promise.reject(r.status)));
        packed[file].catch(() => delete packed[file]);
      }
      return packed[file];
    },
    // a picture that has come, and that nobody has unpacked yet
    framed = src =>
      new Promise((ok, no) => {
        const img = new Image();
        img.onload = () => ok(img);
        img.onerror = no;
        img.src = src;
      }),
    // Safari holds on to what it has unpacked for as long as there is anybody left with a picture from the same address. So nobody gets the same one twice.
    lent = b => {
      const src = URL.createObjectURL(b);
      return framed(src).finally(() => URL.revokeObjectURL(src));
    },
    folded = file => (LOOSE ? framed(file) : pack(file).then(lent).catch(() => framed(file))),
    asData = file => pack(file).then(b => root.createImageBitmap(b)),
    asPicture = async file => {
      const img = await folded(file);
      await img.decode();
      if (!root.createImageBitmap) return img;
      const pic = await root.createImageBitmap(img);
      img.removeAttribute('src');
      return pic;
    },
    unpack = file => (!root.createImageBitmap || LOOSE ? asPicture(file) : APPLE ? asPicture(file).catch(() => asData(file)) : asData(file).catch(() => asPicture(file)));
  function bring(name, q, n) {
    const { round } = again;
    // Once the pond is open whatever is asked for is only going to be needed in a while: one goes by what may come next. So it goes straight to bed, unless
    // somebody is waiting for it. The giants cut what they need at once (paper-giants.js).
    const file = FOLDER + T().sheets[name][n][0],
      calm = () => !LOOSE && !q.hurry && (lazy.has(name) || (open && !/^(giant|body|page)/.test(q.slot || '')));
    (calm() ? folded(file).then(img => (calm() && (lazy.has(name) || sizeOf(img) > SMALL) ? img : unpack(file))) : unpack(file)).then(
      pic => {
        const lies = calm() && pic instanceof Image;
        if (kept[name] !== q || (here(q) && q.n >= n)) return pic.close && pic.close(); // nobody wants it any more, or it has been asked for again
        if (!lies && round !== again.round) return void ((pic.close && pic.close()), bring(name, q, n)); // it may have gone with all the others
        // this may be the finer one, and then everything that has been cut out of the other is cut again
        if (here(q)) clearOut(name, q);
        q.pic = lies ? null : pic;
        q.bed = lies ? pic : null;
        q.used = sizeOf(pic) > LARGE ? beat : beat - REST + NAP; // for a start he is not trusted: many are fetched, and few are cut from
        q.n = n;
        clear(q.slot);
        if (q.hurry) wake(name);
        tell(name);
      },
      // Nobody asks twice, so it goes on trying by itself: after two seconds, four, eight, and then every half a minute. Until then they are
      // painted by hand, and one bad moment on a train does not mean that it stays like that.
      () => setTimeout(() => bring(name, q, n), Math.min(30, 2 ** ++q.tries) * 1000)
    );
  }
  function drop(name) {
    const q = kept[name];
    delete kept[name];
    clearOut(name, q);
  }
  // The browser has lost every picture there was (lost.js). The sheets are unpacked again, each as fine as it was, but not those that are asleep, unless the pond itself is cut from
  // them. Until all of them are here nothing is laid down in their place: the old drawings would only flash up. After that, anew(): whatever has been cut out of
  // the empty ones goes.
  function again() {
    const round = ++again.round,
      bare = new Set(TE.paperPond && TE.paperPond.needs ? TE.paperPond.needs() : []);
    wipe();
    return Promise.all(
      Object.keys(kept).map(name => {
        const q = kept[name],
          { n, pic } = q;
        if (!pic && !(q.bed && bare.has(name))) return;
        if (pic && pic.close) pic.close(); // there is little room as it is
        q.bed = null;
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
    wipe();
    tell();
  }

  // It goes, and so does everything that has been cut from it.
  function clearOut(name, { pic }) {
    if (pic && pic.close) pic.close();
    for (const list of [pile, copies]) for (const [key, s] of list) if (s.of === name) forget(key);
  }

  /* ---------- asleep ---------- */
  // Unpacked a sheet takes thirty times the room it takes pressed, and hardly anybody is at work on more than a dozen at once. A tablet has not got the room for
  // the other ninety, and its browser gives up painting altogether. So whichever has not been cut from for a while is put to bed: it lies there pressed, as a
  // picture that nobody has unpacked, and what has been cut out of it stays where it is. It still counts as being here, has() and ready() say yes.
  // wake(name) gets it up again on the side, in a few frames. Whoever knows that he is going to cut says so beforehand, or asks whether he can, handy(), and
  // does something else for as long as he cannot. If somebody cuts from one that is asleep all the same, he gets the right picture, but that frame has to wait.
  const here = q => !!q.pic || !!q.bed,
    NAP = 6, // seconds in which nobody has cut from it,
    REST = 20, // and from one that is not large
    LARGE = 7 * MB,
    // So much may lie about without anybody being at work on it. A screen that one touches belongs to something with little room; on a desk there is plenty.
    TOUCHED = ((root.navigator && root.navigator.maxTouchPoints) || 0) > 0,
    ROOMY = () => (phone() ? 45 : TOUCHED ? 90 : 240) * MB,
    SMALL = 2 * MB, // for these it is not worth it
    sizeOf = p => (p.width || 0) * (p.height || 0) * 4,
    naps = { up: 0, down: 0, rushed: {} }; // for the tests
  let beat = 0, // seconds, but only those in which somebody could see the pond
    open = false; // it can be seen
  function wake(name) {
    const q = kept[name];
    if (!q) return want(name), false;
    q.used = beat;
    if (q.pic) return true;
    if (!q.bed) q.hurry = true;
    if (!q.bed || q.rises) return false;
    const { n } = q,
      { round } = again,
      up = (q.rises = {});
    unpack(FOLDER + T().sheets[name][n][0]).then(
      pic => {
        if (q.rises === up) q.rises = null;
        if (kept[name] !== q || q.pic || q.n !== n) return pic.close && pic.close();
        if (round !== again.round) return void ((pic.close && pic.close()), wake(name)); // see bring()
        q.pic = pic;
        q.bed = null;
        q.used = beat;
        naps.up++;
        if (q.calls) q.calls = tell(name);
      },
      () => setTimeout(() => q.rises === up && (q.rises = null), 1000)
    );
    return false;
  }
  // Somebody wants one that he cannot have just now. He is painted again when the next one comes. name: it is this one, and it is only asleep, so it is
  // got up, and then he is asked again. Until then he paints the rest. c: what he paints on. If that is not to be seen he is going to keep it, and then
  // nothing may be missing from it: later() says no, and it is cut there and then. Unless it is painted ten times a second anyway (patient).
  function later(name, c) {
    if (c && !c.canvas.isConnected && !c.canvas.patient) return false;
    waits++;
    if (name && !wake(name) && kept[name].bed) kept[name].calls = true;
    return true;
  }
  // These come through the air at once, but as nobody is going to need them for a while they go straight to bed: slow('lives').
  const lazy = new Set(),
    slow = (...names) => names.forEach(n => lazy.add(n));
  // now: he who has just cut from it knows that nobody is going to do so for a long time.
  function nap(name, now) {
    const q = kept[name];
    if (!q || !q.pic || !q.pic.close || q.lies || LOOSE) return;
    const { pic, used } = q;
    q.lies = true;
    folded(FOLDER + T().sheets[name][q.n][0]).then(
      img => {
        q.lies = false;
        if (kept[name] !== q || q.pic !== pic || (!now && q.used !== used)) return; // somebody has come for it after all
        q.bed = img;
        q.pic = null;
        pic.close();
        naps.down++;
      },
      () => (q.lies = false)
    );
  }
  // Once a second somebody goes round. The one that has been lying about for longest goes to bed first, and only as long as there are too many out.
  // You are always cut from a sheet of your own, and that one stays up with you.
  function rounds() {
    if (root.document.hidden) return;
    beat++;
    let all = 0;
    const idle = [];
    for (const name in kept) {
      const q = kept[name],
        b = q.pic ? sizeOf(q.pic) : 0;
      all += b;
      if (b > SMALL && beat - q.used > (b > LARGE ? NAP : REST) && q.slot !== 'body') idle.push([q.used, -b, name]);
    }
    idle.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [, b, name] of idle) {
      if (all <= ROOMY()) break;
      nap(name);
      all += b;
    }
    tidy();
  }
  // Nobody is looking. A tablet that is short of room begins with the pages that nobody sees, and the largest of them goes first.
  if (TOUCHED && root.document && root.document.addEventListener)
    root.document.addEventListener('visibilitychange', () => {
      if (root.document.hidden) for (const name in kept) if (kept[name].pic && sizeOf(kept[name].pic) > LARGE && kept[name].slot !== 'body') nap(name, true);
    });
  // The pond is dark, and there is nobody in it any more (paper-lives.js). Whoever has lived there goes to bed at once, with all that was cut of him, and so does
  // everybody else who is large and has not been needed just now.
  function hush() {
    for (const name in kept) {
      const q = kept[name];
      if (q.pic && sizeOf(q.pic) > LARGE && (DEAR.test(name) || beat - q.used > 1) && q.slot !== 'body') nap(name, DEAR.test(name));
    }
    for (const list of [copies, pile]) for (const [key, q] of list) if (q.dear || list === copies) forget(key);
  }
  // Can that be laid down in this frame? Either it has been cut before, or the sheet is up. If not it is being got up.
  function handy(id, px, frame, units) {
    const name = T().things[id].in;
    return !here(kept[name] || PLAIN) || !!kept[name].pic || pile.has(id + '#' + nth(T().things[id], frame) + '@' + px.toFixed(2) + (units || '')) || there(id, px, frame, units) || wake(name);
  }
  const awake = name => !off && !!kept[name] && !!kept[name].pic;
  // on(fn): fn(name) is called when a sheet has come, and without a name when all of them have been switched on or off. Whoever has kept a
  // picture made of the old drawings throws it away then.
  const on = fn => told.push(fn),
    tell = name => void told.forEach(fn => fn(name));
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
        over = open = true;
        fn();
        setInterval(rounds, 1000);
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
    if (off || !q || here(q)) return false;
    q.hurry = true;
    return !q.tries && performance.now() - q.since < 4000;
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
  const ready = name => !off && !!kept[name] && here(kept[name]),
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
    const q = kept[t.in],
      pic = q.pic || rushed(t.in, q),
      d = which(T().sheets[t.in], t.in)[1],
      [sx, sy, w, h, ax, ay] = which(t.at, t.in)[n];
    q.used = beat;
    z /= d;
    c.drawImage(pic, sx, sy, w, h, x - ax * z, y - ay * z, w * z, h * z);
  }
  function rushed(name, q) {
    wake(name);
    naps.rushed[name] = (naps.rushed[name] || 0) + 1;
    return q.bed;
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
    else if (wake(t.in) || !later(t.in, c)) {
      if (notes) notes.set(t.in, t.in);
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
      t = T().things[id];
    let near = plain && !o.grow ? px : Math.exp(Math.ceil(Math.log(px) / STEP) * STEP),
      s = null;
    if (!handy(id, near, o.frame, o.units)) {
      // it is asleep. The way it was last time will do for three frames, and if there was no last time it comes three frames later
      s = t.last && get(t.last);
      if (s) near = t.near;
      else if (later(t.in, c)) return;
    }
    if (!s) {
      s = cut(id, near, o.frame, o.units);
      t.last = s.key;
      t.near = near;
    }
    const cv = o.z ? TE.light.lit(s.key, s.cv, o.z, 1, 1, { paper: o.u === undefined ? 1 : o.u }) : s.cv;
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
  // A copy can be made again at any time, and nobody needs a sheet for it. A cut may have to wait until somebody has got one up. So the copies lie on a pile of
  // their own, and it is they who go first: when nobody has wanted them for a few seconds, and when there is no room.
  const pile = new Map(), // by key: { cv, base: what it is a copy of, free: it stays when that goes, of: the sheet it is from, bytes, used: in which beat, brief: nobody holds on to it for longer than a frame, dear }
    copies = new Map(), // and so are these, but they all have a base
    made = new WeakMap(), // by what they are copies of: their keys, so that nobody has to go through all of them
    BRIEF = /^(kin|cast|flies|odd|fx)/,
    DEAR = /^kin/,
    COPY = 8, // seconds in which nobody has wanted it
    CUT = 150;
  // Too little is no saving: at 130 MB on a tablet everybody's faces were thrown away and cut again, and for one eye a sheet of twenty had to get up each time.
  const room = () => Math.min(TOUCHED ? Math.max(130 * MB, 64 * across() ** 2) : 160 * MB, Math.max(40 * MB, 100 * across() ** 2));
  let bytes = 0;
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
    if (kept[name] && here(kept[name]) && kept[name].slot === slot) drop(name);
  }
  function get(key) {
    if (drawer && drawer.all.has(key)) return drawer.all.get(key);
    const s = pile.get(key) || copies.get(key);
    if (s) {
      const list = s.base ? copies : pile;
      list.delete(key);
      list.set(key, s);
      s.used = beat;
    }
    return s;
  }
  function put(key, s) {
    if (drawer) {
      drawer.all.set(key, s);
      return s;
    }
    s.bytes = s.cv.width * s.cv.height * 4;
    s.used = beat;
    (s.base ? copies : pile).set(key, s);
    if (s.base && !s.free) {
      if (!made.has(s.base)) made.set(s.base, new Set());
      made.get(s.base).add(key);
    }
    bytes += s.bytes;
    // Whoever has only just been wanted is wanted again in the next frame, and goes last. Before that go those who sit in the pond (dear): their sheets are
    // large, and asleep as long as all of their faces lie here. Whatever is cut from a sheet that is up all the time anyway goes before they do.
    if (bytes > room())
      for (const [list, age, all] of [
        [copies, 2, true],
        [pile, 5, false],
        [pile, 2, true],
        [copies, -1, true],
        [pile, -1, true]
      ])
        for (const [old, q] of list) {
          if (bytes <= room()) return s;
          if (old === key || beat - q.used <= age) break;
          if (all || !q.dear) forget(old);
        }
    return s;
  }
  function forget(key) {
    const s = pile.get(key) || copies.get(key);
    (s.base ? copies : pile).delete(key);
    bytes -= s.bytes;
    if (s.base && made.has(s.base)) made.get(s.base).delete(key);
    for (const k of made.get(s.cv) || []) if (copies.has(k) && copies.get(k).base === s.cv) forget(k);
    if ((s.base || s.brief) && beat - s.used > 2) TE.draw.scrap(s.cv);
  }
  // It was only there for something else to be made of it.
  function toss(key) {
    if (drawer) return void drawer.all.delete(key);
    const s = copies.get(key);
    if (!s) return;
    forget(key);
    TE.draw.scrap(s.cv);
  }
  // All of it, as when somebody has to begin anew. The sheets stay as they are, up or asleep.
  function wipe() {
    pile.clear();
    copies.clear();
    bytes = 0;
  }
  // The oldest lie at the front of either.
  function tidy() {
    for (const [list, age] of [
      [copies, COPY],
      [pile, CUT]
    ])
      for (const [key, s] of list) {
        if (beat - s.used <= age) break;
        forget(key);
      }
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
    if (notes) notes.set(key, t.in);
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
    return worn(put(key, { key, cv, x, y, of: t.in, brief: BRIEF.test(t.in), dear: DEAR.test(t.in) }), id, n, z * t.unit);
  }
  // The same, for somebody who is there in every frame and only changes his face now and then: if the new one has to be got up first he keeps the last one, which
  // is for three frames.
  function lately(id, px, frame, units) {
    const t = T().things[id],
      had = t && t.had;
    if (had && had[0] === px && !handy(id, px, frame, units)) {
      const s = get(had[1]);
      if (s) return s;
    }
    const s = cut(id, px, frame, units);
    if (s) t.had = [px, s.key];
    return s;
  }
  // For whoever is going to do the same again (paper-ahead.js): what fn said, and which pieces it wanted from which sheet.
  let notes = null;
  function noted(fn) {
    const was = notes,
      list = (notes = new Map());
    try {
      return [fn(), list];
    } finally {
      notes = was;
    }
  }
  // Can all of that be laid down once more without anybody having to get up? If not, those who have to are being woken.
  function fit(list) {
    let ok = true;
    for (const [key, name] of list) if (!pile.has(key) && !wake(name)) ok = false;
    return ok;
  }
  // What cut() is going to call it, for whoever makes something out of it and may have done that already.
  const keyOf = (id, px, frame, units) => id + '#' + nth(T().things[id], frame) + '@' + px.toFixed(2) + (units || '') + looks();
  // Is that lying there already, the way whoever is being painted just now wears it?
  function there(id, px, frame, units) {
    const key = keyOf(id, px, frame, units);
    return !!drawer || pile.has(key) || copies.has(key);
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
    on,
    first,
    soon,
    coming,
    awake,
    wake,
    later,
    nap,
    hush,
    wipe,
    slow,
    handy,
    lately,
    noted,
    fit,
    naps,
    keyOf,
    // how much there is of everything, in bytes. For the tests
    weigh() {
      const o = { sheets: 0, cuts: 0, copies: 0, up: [], bed: [] };
      for (const n in kept) kept[n].pic ? ((o.sheets += sizeOf(kept[n].pic)), o.up.push(n)) : kept[n].bed && o.bed.push(n);
      for (const s of pile.values()) o.cuts += s.bytes;
      for (const s of copies.values()) o.copies += s.bytes;
      return o;
    },
    start,
    draw,
    cut,
    pile: { get, put, drop: toss, size: () => bytes }, // for the copies in another light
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
