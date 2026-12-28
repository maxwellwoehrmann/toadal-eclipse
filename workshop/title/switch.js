/* Only for choosing (workshop/title/preview.js): a row underneath the picture, with the menus by name, and whether the pond is new or has been played.
   What has been chosen is in the address, and the page begins again. TE.trial.save: a played pond (preview.js puts it in front of this file). */
(function (root) {
  'use strict';
  const T = root.TE.title,
    NAMES = { mirage: 'Mirage', pads: 'Lily pads', tongue: 'Tongue', moon: 'Moon', threads: 'Threads' },
    names = Object.keys(NAMES).filter(n => T.looks[n]),
    hash = root.location.hash,
    asked = k => ((root.location.search + '&' + hash).match(new RegExp('[?&#]' + k + '=([\\w-]+)')) || [])[1];
  T.look = [asked('look'), names[0]].find(n => T.looks[n]) || '';
  // It has a place of its own for what it keeps (preview.js), so nobody's pond is touched.
  const pond = asked('pond'),
    KEY = 'toadal-trial';
  if (pond) {
    try {
      for (const k of ['', '-b', '-c', '-paper']) localStorage.removeItem(KEY + k);
    } catch (e) {}
    root.name = pond === 'played' ? root.TE.trial.save : ''; // main.js looks there first
    try {
      history.replaceState(null, '', '#look=' + T.look); // once is enough
    } catch (e) {}
  }
  if (names.length < 2) return;
  const css = document.createElement('style');
  css.textContent = `#game { height: calc(100% - 48px); }
#trial { height: 48px; box-sizing: border-box; display: flex; gap: 4px; align-items: center; justify-content: center; background: #0b2027; padding: 0 6px; position: relative; z-index: 9; }
#trial button { min-height: 40px; padding: 0 12px; border: 0; background: none; color: #a5bdd0; font: 600 15px/1 var(--text); cursor: pointer; }
#trial button[aria-pressed=true] { background: #efdfae; color: #14313a; }
#trial i { width: 1px; height: 24px; background: #2b4a55; margin: 0 6px; }
@media (max-width: 560px) { #trial { gap: 0; padding: 0; } #trial button { padding: 0 7px; font-size: 13px; } #trial i { margin: 0 2px; } }`;
  document.head.append(css);
  const row = document.createElement('div');
  row.id = 'trial';
  const add = (text, on, fn) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.setAttribute('aria-pressed', !!on);
    b.onclick = fn;
    row.append(b);
  };
  const go = (look, pond) => {
    root.location.hash = 'look=' + look + (pond ? '&pond=' + pond : '');
    root.location.reload();
  };
  for (const n of names) add(NAMES[n], n === T.look, () => go(n));
  row.append(document.createElement('i'));
  let isNew = pond !== 'played'; // as it was when the page began: once you have woken up there is always a save
  try {
    const l = root.TE.loadText(localStorage.getItem(KEY)).life;
    if (!pond) isNew = !l.caught && !l.metas; // the same as in main.js
  } catch (e) {}
  add(isNew ? 'Try a saved game' : 'Try a new game', false, () => go(T.look, isNew ? 'played' : 'new'));
  document.querySelector('#game').after(row);
})(typeof window !== 'undefined' ? window : globalThis);
