/* Toadal Eclipse: the page for the rare ones. Who you have, who is in charge, who might get on with whom, and what is in the nest.
     picks(choice)   for the page between two lives: your rares, as something to be. choice.me is the one that is chosen */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  let sig = '';
  function build() {
    const p = document.createElement('div');
    p.className = 'panel';
    p.innerHTML = '<div id="rareBox"></div>';
    return p;
  }
  function draw(force) {
    const g = TE.game,
      S = g.state,
      D = g.derived,
      R = g.rares,
      X = TE.data,
      esc = TE.ui.esc,
      key = [S.rares.length, S.lead, S.box.have, S.eggs.map(e => !e.left), D.leadSlots, S.rares.filter(r => r.z > 0).length].join();
    if (key === sig && !force) return;
    sig = key;
    const box = document.querySelector('#rareBox');
    box.innerHTML = `<h2>Rares <small>${S.rares.length} of ${R.room}</small></h2>${S.box.have ? `<p><button class="big" data-box>Open a box (${S.box.have})</button></p>` : ''}<p>In charge: ${S.lead.length} of ${D.leadSlots}</p><div class="rares"></div>`;
    const b = box.querySelector('[data-box]');
    if (b) b.onclick = () => TE.box.open();
    for (const r of S.rares) {
      const n = document.createElement('div');
      n.className = 'rare';
      n.innerHTML = `<canvas></canvas><b>${esc(r.m)}</b><small>${X.TIERS[r.t].name} ${esc(X.TOAD[r.k].name.toLowerCase())}${r.w ? ', half ' + esc(X.TOAD[r.w].name.toLowerCase()) : ''}. ${TE.rares.words(r.l).join(', ')}. ${Object.entries(r.n).map(([k, l]) => X.KNACK[k].does(l)).join(' ')} ${r.e.map(e => X.ELEMENT[e].name).join(' and ')}</small><button data-lead>${S.lead.includes(r.u) ? 'Stand down' : 'Put in charge'}</button><button data-lay>Breed</button>`;
      TE.ui.face(n.firstChild, TE.variants.look(r), 64, 56);
      n.querySelector('[data-lead]').onclick = () => {
        S.lead.includes(r.u) ? R.unlead(r.u) : R.lead(r.u, R.led().length < D.leadSlots ? undefined : 0);
        draw(true);
      };
      n.querySelector('[data-lay]').onclick = () => {
        const o = S.rares.find(q => q !== r && !(q.z > 0));
        if (o) R.lay(r.u, o.u);
        draw(true);
      };
      box.lastChild.append(n);
    }
  }
  const when = () => {
    const S = TE.game.state;
    return S.rares.length > 0 || S.box.have > 0 || S.life.boxes > 0;
  };
  TE.rarepage = { build, draw, when, picks: () => null };
})(typeof window !== 'undefined' ? window : globalThis);
