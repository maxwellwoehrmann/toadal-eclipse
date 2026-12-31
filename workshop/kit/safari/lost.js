/* The same as ../lost.js in Safari's engine: everything is lost on purpose, and who has stayed empty, or has laid down a picture from before, is told. Nobody
   compares the pictures here, they are only put into the folder.
     node workshop/kit/safari/lost.js <edition folder> <folder for the pictures> [scene ..] */
'use strict';
const fs = require('fs'), path = require('path'), W = require('./wk'), { SPY, HELP, SCENES } = require('../lost');
const [, , dir, out, ...names] = process.argv;
(async () => {
  let bad = 0;
  for (const name of names.length ? names : ['early', 'late', 'egg', 'title', 'forest', 'inside', 'space', 'tab-rares']) {
    const [save, js, ms, awake = true] = SCENES[name], text = save && fs.readFileSync(path.join(__dirname, '..', 'saves', save + '.save'), 'utf8').trim();
    const s = await W.serve(dir, `(${SPY})();${awake ? 'window.awake = true;' : ''}${text ? `localStorage.getItem('toadal-eclipse') || localStorage.setItem('toadal-eclipse', ${JSON.stringify(text)});` : ''}`), w = await W.open(1194, 663);
    try {
      await w.go(s.url);
      for (let i = 0; i < 40 && !(await w.run(() => !!(window.TE && TE.game && TE.scene.cv))); i++) await w.sleep(500);
      await w.run(`() => { (${HELP})(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.querySelectorAll('.back,.post,.wallfly').forEach(n => n.remove()); ${js} }`);
      await w.sleep(ms + 2000);
      await w.shot(path.join(out, `wk-${name}-before.png`));
      await w.run(() => ((window.was = TE.lost.n), LOST.go(), LOST.back(TE.lost.n), 0));
      await w.sleep(150);
      await w.shot(path.join(out, `wk-${name}-lost.png`));
      for (let i = 0; i < 40 && !(await w.run(() => LOST.after)); i++) await w.sleep(300);
      await w.sleep(2500);
      await w.shot(path.join(out, `wk-${name}-after.png`));
      const [n, left, old, errors] = await w.run(() => [TE.lost.n - was, LOST.left(), Object.keys(LOST.seen), LOST.errors]), fine = n && !left.length && !old.length && !errors.length;
      if (!fine) bad++;
      console.log(fine ? 'ok ' : 'NO ', name, n ? '' : 'NOT NOTICED', [...left.map(l => 'still empty: ' + l), ...old.map(l => 'from before: ' + l), ...errors.map(l => 'error: ' + l)].map(l => '\n     ' + l).join(''));
    } catch (e) { bad++; console.log('NO ', name, e.message.slice(0, 300)); }
    await w.close();
    s.close();
  }
  process.exit(bad ? 1 : 0);
})();
