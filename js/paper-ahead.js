/* Toadal Eclipse: cut ahead.
   A piece of paper is cut when it is wanted for the first time, and an ability may want sixty of them at the same moment: that is one long picture,
   once. So whoever is going to need many says so beforehand, and then they are cut a few at a time, a little in every frame, as soon as it is clear
   that the ability is there to be used, and never while one is going on.

     TE.ahead.add({
       name: 'common',               what it is called
       when: () => true or false,    is it there to be used? Asked about once a second. As long as it is not, nothing is cut
       of: () => 'text',             (or nothing) what the pieces depend on, apart from the size of the pond, the pond and the number of dots.
                                     When it has changed everything is cut again
       steps: () => [c => { ... }]   what there is to be done, in pieces that take 3 ms at most. Asked again whenever any of that has changed
     })

   A step does what the ability is going to do, with the same words and at the same size, on c, which is one dot large and measures in pixels of the
   pond. Whatever has been cut for that lies on the pile then (sheets.js), or wherever the step itself keeps it. If it has asked for a sheet that had
   not come yet, or says false because it could not do it, it is asked again a little later.
   Every half a minute all of it is gone through once more. That costs next to nothing, but the pile throws away what has not been wanted for longest.
   Without a table of sheets nothing in here is ever done. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    jobs = [],
    FIRST = 6, // seconds. When a pond has just been opened there is enough to do
    LONG = 2.5, // ms in one frame. A step that has taken longer is paid back with frames in which there is none
    AGAIN = 30,
    LATER = 3;
  let dot = null,
    rest = 0;
  const add = o => void jobs.push({ ...o, key: null, todo: [], n: 0, look: 0, again: 0, short: false });
  // Nobody is waiting for anything else just now.
  const free = () => {
    const G = TE.giants;
    return !!TE.sheets && TE.sheets.any && V.t > FIRST && !V.only && !V.egg && !V.leaving && !V.noHero && !(TE.acts && TE.acts.now) && !(G && G.all && G.all().some(k => (G.of(k) || {}).filling));
  };
  function next() {
    for (const j of jobs) {
      if (V.t >= j.look || V.t < j.look - 2) {
        j.look = V.t + 1;
        const key = j.when() ? [V.W, V.H, V.dpr, TE.game && TE.game.state.pond, j.of ? j.of() : ''].join() : null;
        if (key !== j.key) {
          j.key = key;
          j.todo = key === null ? [] : j.steps();
          j.n = 0;
        } else if (j.n >= j.todo.length && (V.t >= j.again || V.t < j.again - 2 * AGAIN)) j.n = 0;
        if (!j.n) j.short = false;
      }
      if (j.n < j.todo.length) return j;
    }
    return null;
  }
  function tend() {
    if (rest > 0) return void rest--;
    if (!jobs.length || !free()) return;
    const j = next();
    if (!j) return;
    if (!dot) dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    const t = performance.now(),
      { waits } = TE.sheets;
    let took = 0;
    dot.canvas.width = 1; // and nothing of the last time is kept
    do {
      dot.save();
      dot.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
      try {
        if (j.todo[j.n](dot) === false) j.short = true;
      } catch (e) {
        V.oops(e);
      }
      dot.restore();
      took = performance.now() - t;
    } while (++j.n < j.todo.length && took < LONG);
    if (TE.sheets.waits > waits) j.short = true;
    if (j.n >= j.todo.length) j.again = V.t + (j.short ? LATER : AGAIN);
    rest = Math.min(8, Math.floor(took / (2 * LONG)));
  }
  V.join('top', tend);
  // left: how many steps there still are, and those that could not be done yet count as well. jobs: whose they are. For the tests
  TE.ahead = {
    add,
    left: () => jobs.reduce((n, j) => n + j.todo.length - j.n + (j.short ? 1 : 0), 0),
    jobs: () => jobs.filter(j => j.key !== null).map(j => [j.name, j.n, j.todo.length, j.short])
  };
})(typeof window !== 'undefined' ? window : globalThis);
