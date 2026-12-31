/* Toadal Eclipse: the larder, the second place the pond is kept in.
   In a frame on somebody else's page, which is how claude.ai shows this game, Safari keeps localStorage in its head and nowhere else: whoever closes it
   comes back to one toad and one fly. What the same frame puts into the Cache, where pages keep their pictures, is still there the next day. So the pond
   goes there as well.
   Nothing in here knows what a pond is. It takes texts and hands them back, and main.js says which of them is the one to go on with.
   There are two shelves, and they take turns: if the lights go out while one of them is being filled, the other still has the pond of twelve seconds ago. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const NAME = 'toadal-eclipse',
    LATE = 8000; // a shelf that takes longer than that has gone wrong
  let boxes = null;
  try {
    // From a folder there are none, and a browser that keeps nothing may throw when they are only looked at.
    if (/^https?:$/.test(location.protocol)) boxes = root.caches || null;
  } catch (e) {}
  const shelf = n => location.origin + '/toadal-eclipse/pond-' + n;

  // What lies on the two shelves, '' where there is nothing. It says no if neither of them could be looked at, and it may never answer.
  function look() {
    let bad = 0;
    const one = async n => {
      try {
        const r = await boxes.match(shelf(n), { cacheName: NAME });
        return r ? await r.text() : '';
      } catch (e) {
        bad++;
        return '';
      }
    };
    return Promise.all([one(0), one(1)]).then(both => {
      if (bad > 1) throw new Error('no larder');
      return both;
    });
  }

  let box = null,
    turn = 0,
    next = '', // what is to be put away as soon as somebody has a hand free. Only ever the last one
    sweep = false, // and whether both shelves are to be emptied before that
    since = 0, // since when somebody has been carrying one there, 0 if nobody is
    well = false, // the last one got there
    ill = false, // or it did not
    carrying = Promise.resolve();
  // One at a time, so that no old pond can overtake a newer one, and nobody waits for it.
  async function carry() {
    while (sweep || next) {
      const text = sweep ? '' : next;
      since = Date.now();
      try {
        if (text) {
          next = '';
          box = box || (await boxes.open(NAME));
          await box.put(shelf(turn), new Response(text, { headers: { 'content-type': 'text/plain' } }));
          turn = 1 - turn;
        } else {
          sweep = false;
          box = null;
          await boxes.delete(NAME);
        }
        well = !!text;
        ill = false;
      } catch (e) {
        box = null; // it may have been cleared out in the meantime. The next one opens it again
        well = false;
        ill = true;
      }
    }
    since = 0;
  }
  function go() {
    if (boxes && !since) carrying = carry();
    return carrying;
  }
  const stuck = () => !!since && Date.now() - since > LATE;

  TE.larder = {
    here: !!boxes,
    first: boxes && look(), // asked while the rest of the page is still being read, so hardly anybody ever waits for it
    look,
    put(text) {
      next = text;
      return go();
    },
    clear() {
      next = '';
      sweep = true;
      return go();
    },
    use: n => (turn = n), // the shelf that is written next: not the one with the later pond on it
    // Is the pond really there? Nobody says so before it is.
    get well() {
      return well && !stuck();
    },
    get ill() {
      return ill || stuck();
    }
  };
  if (boxes) TE.larder.first.catch(() => {});
})(window);
