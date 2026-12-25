/* Toadal Eclipse: the row of abilities. One round button for each; 1 to 9 on the keyboard. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  let box = null,
    key = '';
  function draw() {
    const g = TE.game;
    if (!g) return;
    if (!box) {
      box = document.createElement('div');
      box.id = 'strip';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Abilities');
      document.querySelector('#pond').append(box);
    }
    const list = g.state.flags.egg || g.state.flags.ending ? [] : g.rares.abilities(),
      now = list.map(q => q.key).join();
    if (now !== key) {
      key = now;
      box.replaceChildren(
        ...list.map(q => {
          const b = document.createElement('button');
          b.dataset.key = q.key;
          b.innerHTML = '<canvas></canvas><b></b>';
          b.title = q.name + '. ' + q.does;
          b.setAttribute('aria-label', b.title);
          TE.ui.face(b.firstChild, q.rare ? TE.variants.look(q.rare) : TE.variants.dress(q.kind), 40, 36);
          b.onclick = () => g.rares.cast(q.key);
          return b;
        })
      );
    }
    list.forEach((q, i) => {
      const b = box.children[i];
      b.classList.toggle('ready', !q.left);
      b.classList.toggle('now', !q.left && q.now);
      b.lastChild.textContent = q.left ? Math.ceil(q.left) : '';
    });
  }
  function keys(k) {
    const q = TE.game.rares.abilities()[+k - 1];
    return !!q && !!TE.game.rares.cast(q.key);
  }
  TE.strip = { draw, keys };
})(typeof window !== 'undefined' ? window : globalThis);
