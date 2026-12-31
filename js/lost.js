/* Toadal Eclipse: when all the pictures have gone.
   Safari paints in a program of its own, and when an iPad runs short of memory that one is stopped, and a new one begun. The page goes on and is not
   told. But every canvas that was painted before is empty now, in its old size, and so is every sheet that was unpacked, and every pattern.
   So there is a witness here, a few dots that were painted once, and somebody looks at it now and then. If that is empty, everything is. Then
   the sheets are unpacked again (sheets.js), and once they are here everybody forgets what he has kept, and paints it as he did the first time.
   Nobody says a word about it. Where pictures do not get lost nothing here ever does anything but look.

   Whoever keeps a picture says so:
     TE.lost.keep(x)   a Map, a Set, a list or a plain object with nothing but such pictures in it. It is given back, and emptied when they are gone
     TE.lost.on(fn)    whatever is kept in another way: fn forgets it
     TE.lost.n         how often it has happened, for those who come and go themselves, like a pond, and cannot be reached from here
     cv.anew           on a canvas that belongs to the page: how to paint it again (ui.js and paper-icons.js see to most of them) */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { document } = root;
  const EVERY = 1000, // milliseconds from one look to the next
    PATIENCE = 6000, // no longer than that for the sheets. Whoever is late is put in when he comes
    TRIES = 5; // so often in a row, and then it is not the pictures but the browser, and there is no point in going on

  /* ---------- who keeps something ---------- */
  const all = [],
    on = fn => void all.push(fn);
  function empty(x) {
    if (x.clear) x.clear();
    else if (Array.isArray(x)) x.length = 0;
    else for (const k in x) delete x[k];
  }
  function keep(x) {
    on(() => empty(x));
    return x;
  }

  /* ---------- the witness ---------- */
  // Nothing but a colour is ever put on it, so it can be looked at from a folder as well.
  let c = null,
    tries = 0,
    turn = 0,
    since = -EVERY; // when it was empty the last time
  function paint() {
    c.fillStyle = '#d6305d';
    c.fillRect(0, 0, 4, 4);
  }
  // All of its dots, because there are browsers that do not tell the truth about one, so that nobody is recognised by his.
  const gone = () => c.getImageData(0, 0, 4, 4).data.every(v => !v);
  function look() {
    const now = performance.now();
    if (!c || document.hidden || now - since < EVERY / 2) return; // whoever comes back to the page is announced three times
    if (!gone()) return void (tries = 0);
    since = now;
    if (++tries > TRIES) return void (c = null);
    paint(); // first of all, or nobody would notice if it happened again meanwhile
    lost();
  }
  // Something has gone wrong with one of them: the others still have to come back.
  function safely(fn) {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  }
  async function lost() {
    const mine = ++turn,
      back = TE.sheets ? TE.sheets.again() : Promise.resolve();
    const wait = setTimeout(() => mine === turn && anew(), PATIENCE);
    await back;
    clearTimeout(wait);
    if (mine === turn) anew(); // or else it has happened once more meanwhile, and that one does it
  }
  function anew() {
    TE.lost.n++;
    all.forEach(safely);
    if (TE.sheets) safely(TE.sheets.anew);
    for (const cv of document.querySelectorAll('canvas')) if (cv.anew) safely(cv.anew);
  }
  function watch() {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 4;
    c = cv.getContext('2d', { willReadFrequently: true });
    if (!c) return;
    paint();
    if (gone()) return void (c = null); // here it always looks like that
    setInterval(look, EVERY);
    document.addEventListener('visibilitychange', look);
    for (const e of ['pageshow', 'focus']) root.addEventListener(e, look);
  }

  TE.lost = { n: 0, on, keep, look };
  if (document && document.addEventListener) watch();
})(typeof window !== 'undefined' ? window : globalThis);
