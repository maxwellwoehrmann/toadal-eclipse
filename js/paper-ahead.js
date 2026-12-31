/* Toadal Eclipse: cut ahead.
   A piece of paper is cut when it is wanted for the first time, and an ability may want sixty of them at the same moment: that is one long picture,
   once. So whoever is going to need many says so beforehand, and then they are cut a few at a time, a little in every frame, as soon as it is clear
   that the ability is there to be used, and never while one is going on. Unless it has been used before all of that was done, as by somebody who has just
   opened the page and found it ready: then what is missing is done in its first moments, as much of it in every frame as nobody notices.

     TE.ahead.add({
       name: 'common',               what it is called
       when: () => true or false,    is it there to be used? Asked about once a second. As long as it is not, nothing is cut
       of: () => 'text',             (or nothing) what the pieces depend on, apart from the size of the pond, the pond and the number of dots.
                                     When it has changed everything is cut again
       steps: () => [c => { ... }],  what there is to be done, in pieces that take 3 ms at most. Asked again whenever any of that has changed
       ripe: () => true or false,    (or nothing) somebody could use it this moment, and nobody else has to be there for it. Then it does not wait until
                                     the pond has been open for a while, only for the giant frogs. Asked about once a second until then
       act: t => true or false       (or nothing) this is what is on, and it is not done yet: is it wanted for that?
       asks: 'acts1-large'           (or nothing) the large sheet they are cut from, which may be asleep
     })
     TE.ahead.room                   how many ms there still are in this frame for what an act cannot wait for. Whoever has taken some of it says so

   A step does what the ability is going to do, with the same words and at the same size, on c, which is one dot large and measures in pixels of the
   pond. Whatever has been cut for that lies on the pile then (sheets.js), or wherever the step itself keeps it. If it has asked for a sheet that had
   not come yet, or says false because it could not do it, it is asked again a little later. If it says 'more', it has only done a part of it, and is asked
   for the rest before it is anybody else's turn.
   Every half a minute all of it is gone through once more. That costs next to nothing, but the pile throws away what has not been wanted for longest.
   Without a table of sheets nothing in here is ever done. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    jobs = [],
    FIRST = 6, // seconds. When a pond has just been opened there is enough to do
    SOON = 1.5, // but somebody may have come for just this
    LONG = 2.5, // ms in one frame. A step that has taken longer is paid back with frames in which there is none
    AGAIN = 30,
    LATER = 3,
    ROOM = 18; // ms in one frame, for an act that has come too early
  let dot = null,
    rest = 0,
    slept = 0, // for how many frames somebody has been waited for. He may not come at all
    room = ROOM,
    last = null, // the act that is on,
    age = 0, // for how many frames,
    list = []; // and whose steps are still wanted for it
  TE.lost.on(() => jobs.forEach(j => j.key && Object.assign(j, { key: 'gone', look: 0 }))); // all of it once more
  const add = o => void jobs.push({ ...o, key: null, todo: [], notes: [], n: 0, look: 0, early: 0, go: false, again: 0, short: false });
  // Nobody is waiting for anything else just now.
  const free = () => !!TE.sheets && TE.sheets.any && V.t > SOON && !V.only && !V.egg && !V.leaving && !V.noHero && !(TE.acts && TE.acts.now),
    // the giants there are are being cut, and that is enough at a time
    busy = () => {
      const G = TE.giants;
      return !!(G && G.all && G.all().some(k => (G.of(k) || {}).filling));
    };
  function next() {
    if (busy()) return null;
    const all = V.t > FIRST;
    for (const j of jobs) {
      if (!all) {
        if (!j.ripe) continue;
        if (V.t >= j.early || V.t < j.early - 2) {
          j.early = V.t + 1;
          j.go = j.ripe();
        }
        if (!j.go) continue;
      }
      if (V.t >= j.look || V.t < j.look - 2) {
        j.look = V.t + 1;
        const key = j.when() ? [V.W, V.H, V.dpr, TE.game && TE.game.state.pond, j.of ? j.of() : ''].join() : null;
        if (key !== j.key) {
          j.key = key;
          j.todo = key === null ? [] : j.steps();
          j.notes = [];
          j.n = 0;
        } else if (j.n >= j.todo.length && (V.t >= j.again || V.t < j.again - 2 * AGAIN)) j.n = 0;
        if (!j.n) j.short = false;
      }
      if (j.n < j.todo.length) return j;
    }
    return null;
  }
  // One step of somebody's. How long it took, or nothing, if it has been done before and what it was cut from is asleep by now (sheets.js): then it is being
  // woken, and nobody has to wait for that in the middle of a frame.
  function one(j) {
    const up = j.notes[j.n] ? TE.sheets.fit(j.notes[j.n]) : !j.asks || TE.sheets.wake(j.asks);
    if (!up && slept++ < 90) return;
    slept = 0;
    if (!dot) dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    const t = performance.now();
    let said;
    dot.canvas.width = 1; // and nothing of the last time is kept
    dot.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    try {
      [said, j.notes[j.n]] = TE.sheets.noted(() => j.todo[j.n](dot));
    } catch (e) {
      V.oops(e);
    }
    if (said === false) j.short = true;
    if (said !== 'more') j.n++;
    return performance.now() - t;
  }
  function tend() {
    const now = TE.acts && TE.acts.now;
    if (now !== last) {
      last = now;
      for (const j of list) if (!j.key) Object.assign(j, { todo: [], n: 0 }); // that was for this one only
      list = now && TE.sheets && TE.sheets.any ? jobs.filter(j => j.act && j.act(now) && !(j.key && j.n >= j.todo.length)) : [];
      for (const j of list) if (!j.key) Object.assign(j, { todo: j.steps(), n: 0, notes: [] });
    }
    if (now) {
      for (const j of list)
        while (j.n < j.todo.length && room > 1) {
          const ms = one(j);
          if (ms === undefined) break;
          room -= ms;
        }
      return;
    }
    if (rest > 0) return void rest--;
    if (!jobs.length || !free()) return;
    const j = next();
    if (!j) return;
    const { waits } = TE.sheets;
    let took = 0,
      ms;
    do took += (ms = one(j)) || 0;
    while (ms !== undefined && j.n < j.todo.length && took < LONG);
    if (TE.sheets.waits > waits) j.short = true;
    if (j.n >= j.todo.length) j.again = V.t + (j.short ? LATER : AGAIN);
    rest = Math.min(8, Math.floor(took / (2 * LONG)));
  }
  // In the frame in which an act begins there is enough to do without that, and nobody has seen anything of it yet.
  V.join('step', () => {
    const now = TE.acts && TE.acts.now;
    age = now && now === last ? age + 1 : 1;
    room = now && age < 3 ? (ROOM * (age - 1)) / 2 : ROOM;
  });
  V.join('top', tend);
  // left: how many steps there still are, and those that could not be done yet count as well. jobs: whose they are. For the tests
  TE.ahead = {
    add,
    get room() {
      return room;
    },
    set room(ms) {
      room = ms;
    },
    left: () => jobs.reduce((n, j) => n + j.todo.length - j.n + (j.short ? 1 : 0), 0),
    jobs: () => jobs.filter(j => j.key !== null).map(j => [j.name, j.n, j.todo.length, j.short])
  };
})(typeof window !== 'undefined' ? window : globalThis);
