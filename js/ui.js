/* Toadal Eclipse: the near bank. Everything that is a page and not the pond.
   Lists are rebuilt only when what is in them changes; numbers are patched in place eight times a second. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    X = TE.data,
    { fmt, words, rank, dist, span, missing } = TE,
    { drawToad, LOOKS, at: whereOn } = TE.toads,
    { drawFly } = TE.flies;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let g,
    S,
    D,
    many = 1,
    tab = 'pond',
    page = 'toads',
    picked = 'memory',
    choice = {},
    tick = 0,
    sig = {},
    talk = [],
    talkT = 0,
    talkP = 0;

  /* ---------- small tools ---------- */
  function el(tag, cls, inner) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (inner !== undefined) n.innerHTML = inner;
    return n;
  } // inner is only ever our own text
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  function set(n, t) {
    if (n && n._t !== t) {
      n._t = t;
      n.textContent = t;
    }
  }
  function flag(n, c, on) {
    if (n && n['_' + c] !== !!on) {
      n['_' + c] = !!on;
      n.classList.toggle(c, !!on);
      if (c === 'can') afresh(n);
    }
  }
  // Safari can know that something is within reach and go on showing the price tag from before, until somebody clicks there. So whatever has
  // just changed its paper is put on a sheet of its own and taken off it again, twice: each time it has to be painted anew.
  const APPLE = /^Apple/.test(navigator.vendor || '');
  // And it fetches a piece of paper only when it is wanted, so the first card and the first red tag would come late. It gets them while the title is up.
  const early = [];
  function fetchPaper() {
    if (!APPLE) return;
    const st = getComputedStyle(document.documentElement);
    for (const k of 'yes-1 yes-2 yes-3 no-1 no-2 no-3 down fly slip-1 slip-2 slip-3 strip-1 strip-2 straw-1 straw-2 straw-3 plate-1 tab-1 tab-2 big gold card-1 card-2 card-3 card-4 grain folder'.split(' ')) {
      const m = /^\s*url\((["']?)(.*)\1\)\s*$/s.exec(st.getPropertyValue('--p-' + k));
      if (m) (early[early.length] = new Image()).src = m[2].replace(/\\(.)/g, '$1');
    }
  }
  function afresh(n) {
    if (!APPLE) return;
    clearTimeout(n._sheet);
    const turn = i => {
      n.style.willChange = i % 2 ? '' : 'opacity';
      if (i < 3) n._sheet = setTimeout(turn, [250, 450, 800][i], i + 1);
    };
    turn(n.style.willChange ? 1 : 0);
  }
  function tip(n, t) {
    if (n && n._tip !== t) n.title = n._tip = t;
  }
  function prop(n, k, v) {
    if (n && n['_p' + k] !== v) {
      n['_p' + k] = v;
      n.style.setProperty(k, v);
    }
  }
  function paint(cv, w, h, fn) {
    // the same again, if all pictures have gone (lost.js). post: what somebody has done to it afterwards
    cv.post = null;
    cv.anew = () => {
      const { post } = cv;
      paint(cv, w, h, fn);
      if (post) post(cv), (cv.post = post);
    };
    if (TE.paperIcons.paint(cv, w, h, fn)) return;
    const d = Math.min(2, root.devicePixelRatio || 1);
    if (cv.width !== w * d || cv.height !== h * d) {
      cv.width = w * d;
      cv.height = h * d;
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
    }
    const c = cv.getContext('2d'),
      waits = TE.sheets.waits;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    fn(c, w, h);
    cv.again = TE.sheets.waits > waits && (() => paint(cv, w, h, fn)); // there was something in it that is still on its way (sheets.js)
  }
  let anew = 0;
  TE.sheets.on(() => {
    clearTimeout(anew);
    anew = setTimeout(() => document.querySelectorAll('canvas').forEach(cv => cv.again && cv.again()), 60);
  });
  // A 40-unit drawing, scaled to fill a square canvas.
  const icon = (cv, size, fn) =>
    paint(cv, size, size, c => {
      c.translate(size / 2, size / 2);
      c.scale(size / 44, size / 44);
      try {
        fn && fn(c, 0.6);
      } catch (e) {}
    });
  const FIT = { goliath: 0.74, bullfrog: 0.82, cane: 0.86, flying: 0.78, surinam: 0.9, axolotl: 0.82, clawed: 0.8, purple: 0.86 };
  const kindOf = id => (LOOKS[id] && LOOKS[id].base) || id; // a rare is drawn under a name of its own (variants.js)
  function face(cv, id, w, h, pose = {}) {
    paint(cv, w, h, c => {
      if (TE.paperIcons.face(c, id, w, h, pose)) return;
      const like = kindOf(id),
        k = Math.min(h * 0.74 * (FIT[like] || 1), TE.paperToads.widest(id, w)),
        y = like === 'surinam' ? h * TE.paperToads.lying(0.62) : like === 'flying' ? h * 0.74 : h * 0.84;
      TE.backdrop.pad(c, w / 2, h * 0.86, w * 0.46, null, { notch: -0.5 });
      drawToad(c, id, w / 2, y, k, { look: { x: 0.2, y: -0.2 }, ...pose }, 2);
    });
  }
  // Somebody or something you have not met yet: only the shape of it, dark on a light bank and pale on a dark one.
  const darkBank = () => {
    if (TE.paperPage.on) return true; // they lie on dark cards
    const t = document.documentElement.dataset.theme;
    return CSS.supports('color', 'light-dark(red, red)') && (t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  };
  const shadow = cv => {
    const c = cv.getContext('2d');
    TE.paperIcons.thin(cv, shadow);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = darkBank() ? 'rgba(206,228,200,.6)' : 'rgba(20,60,52,.55)';
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
    const { again } = cv;
    if (again) cv.again = () => (again(), shadow(cv));
    cv.post = shadow;
  };
  const odd = (cv, size, id, t = 0.3) =>
    paint(cv, size, size, c => drawFly(c, id, size / 2, size * 0.5, size * (id === 'dragon' ? 0.62 : 0.8), t, 0, 0.4));
  const I = () => TE.icons || {},
    upIcon = (cv, size, u) => {
      const f = I().UPS && I().UPS[u.id];
      if (f) return icon(cv, size, f);
      paint(cv, size, size, c => {
        if (TE.paperIcons.ticket(c, size, u)) return;
        drawToad(
          c,
          X.TOAD[u.who] ? u.who : 'you',
          size / 2,
          u.who === 'surinam' ? size * TE.paperToads.lying(0.64) : size * 0.8,
          size * 0.66 * (FIT[u.who] || 1),
          { look: { x: 0, y: -0.3 } },
          2
        );
        for (let i = 0; i < u.tier; i++) {
          c.beginPath();
          c.arc(size * 0.5 + (i - (u.tier - 1) / 2) * size * 0.13, size * 0.93, size * 0.05, 0, 7);
          c.fillStyle = '#d6305d';
          c.fill();
        }
      });
    };
  const say = n => words(n).filter(Boolean).join(' ');
  const mark = (cv, size, id) =>
    paint(cv, size, size, c => {
      if (TE.props && TE.props.MARKS[id]) TE.props.drawMark(c, id, size / 2, size / 2, size * 0.92, 0.4);
    });
  const ALL = X.TOADS.concat(X.AXOLOTL);

  /* ---------- the voice: one line at a time, never stacked ---------- */
  // p: how much it matters, and what matters more is said first. cue: it belongs to something you are looking at, so it is said now, and
  // before anything else, however much that matters. What it cuts short and nobody can have read yet is said again afterwards. Two that
  // belong to what you are looking at take turns, unless they are about the same thing (tag): then only the later one is of any interest.
  // Nobody gets in between the two halves of a remark, and nothing is cut short twice, but for what cannot wait (now): a landmark, say, is
  // only there for a moment.
  // need: whoever knows the game has to be told this as well. If only the useful words are wanted (Settings) the rest of it is still said, for
  // whoever has it read out, but it is not on the water, and nothing waits for it.
  // until: a function that says when it would no longer be true, or no longer news. If nobody has got round to it by then it is not said.
  function voice(text, o = {}) {
    const p = o.p === undefined ? 1 : o.p;
    if ((TE.finale && TE.finale.on && p < 9) || (TE.guests && TE.guests.now && p < 3)) return;
    if (talk.some(q => q.full === text) || (p < 1 && talk.length) || (p === 0 && !document.querySelector('#voice').classList.contains('off'))) return;
    if (o.tag) talk = talk.filter(q => q.tag !== o.tag); // only the latest news of the same thing
    const cue = o.cue && !(TE.chase.now && !NOW.includes(o.tag)) ? 1 : 0; // what you were looking at will have gone by the time he may speak of it
    const same = !!o.tag && !!saying && saying.tag === o.tag,
      read = !saying || talkMin <= saying.min / 4,
      turns = !!saying && !same && (o.now ? !!saying.cue : firm(saying) || (read && halfway()));
    if (cue && !turns && !same && (!read || halfway())) again();
    const bits = p < 9 && innerWidth < 640 ? breaths(text) : [text];
    talk.push({
      bits,
      i: 0, // which of the bits comes next. After the first he has begun, and finishes before anybody else says anything
      full: text,
      p,
      cue,
      now: o.now,
      tag: o.tag,
      keep: o.keep,
      until: o.until,
      on: o.on, // something that belongs to it, and happens when it is said
      grand: !!o.grand,
      need: p >= 8 || !!o.need,
      at: performance.now(),
      secs: bits.map(t => (bits.length < 2 && o.secs) || clamp(t.length * 0.062, 2.4, 7))
    });
    talk.sort((a, b) => (b.i > 0) - (a.i > 0) || b.cue - a.cue || b.p - a.p);
    for (let i = talk.length - 1; talk.length > 6 && i >= 0; i--) if (!talk[i].keep) talk.splice(i, 1);
    if (p >= 3 || cue) talkT = Math.min(talkT, p >= 8 || (cue && !turns) ? 0 : Math.max(0.05, talkMin));
    return true;
  }
  // What had only just been said is said again when there is room, all of it, unless it was small talk (p under 1).
  function again() {
    talkMin = 0;
    if (!saying || saying.p < 1) return;
    talk = talk.filter(q => q.full !== saying.full);
    talk.unshift({ ...saying, i: 0, again: 1, on: null, keep: 1, cue: 0, at: performance.now(), p: Math.min(8.6, saying.p + 1.1) });
  }
  // firm: nobody should cut this short. halfway: there is a second half to come. soon: there is something on the screen that he is just about
  // to speak of (he looks up from time to time, and not in every frame).
  const firm = q => !!q.cue || q.i > 0 || !!q.again,
    halfway = () => !!talk[0] && talk[0].i > 0,
    soon = () => talk.some(q => q.cue);
  // On a phone there is room for about two lines between the buttons, so a long remark is made in two breaths.
  function breaths(t) {
    if (t.length <= 62) return [t];
    const out = [];
    for (const s of t.replace(/([.?]\)?)\s+/g, '$1\n').split('\n')) {
      const k = out.length - 1;
      if (k >= 0 && (out[k] + ' ' + s).length <= 62) out[k] += ' ' + s;
      else out.push(s);
    }
    return out;
  }
  const NOW = ['chase', 'neck']; // while the fly is in front of the Moon he speaks of that, or of the first thing you have eaten off a price
  // Something is about to happen that has a sentence of its own. So for a moment nobody begins to talk about anything that is not on the
  // screen. Whoever has begun finishes, or not even that (how: 'hush'). Or there is a title in the sky, and then nobody begins at all, but for
  // what cannot wait ('alone').
  const rests = { hold: 0, hush: 0, alone: 0 }; // until when
  function hold(secs, how) {
    const t = performance.now() + secs * 1000;
    rests.hold = Math.max(rests.hold, t);
    if (how) rests[how] = Math.max(rests[how], t);
  }
  const may = (q, now) => (q.i > 0 ? now >= rests.hush : now < rests.alone ? q.now : q.cue);
  let talkMin = 0, // long enough to have been read
    spokeAt = 0, // when he stopped, or is going to
    saying = null; // what is on the water just now
  // On a short pond there is only room for one of them: the picture, or the card that says how long you were gone, or him. The card is larger.
  // And while an ability is going on, or somebody new is being introduced, there is something else to read (acts.js, strip.js).
  const mute = () =>
    talkP < 9 && (TE.acts.speaking() || TE.strip.telling() || (TE.scene.H < 300 && !!TE.moments.now) || (TE.scene.H < 360 && TE.scene.welcome()));
  function speak(dt) {
    if (TE.box.showing()) return; // nobody can see him, so he waits
    talkT -= dt;
    talkMin -= dt;
    const v = $('#voice'),
      only = TE.chase.now, // while that goes on nobody speaks of anything else (chase.js), and having to wait for it is not being late
      still = performance.now() < rests.hold;
    if (only || still) for (const q of talk) if (q.tag !== 'chase') q.at += dt * 1000;
    if (mute()) {
      v.classList.add('off');
      if (saying && talkMin > saying.min / 4) again();
      saying = null;
      talkT = 0;
      return;
    }
    if (talkT > 0) return;
    const now = performance.now();
    // a remark that has missed its moment is not made
    talk = talk.filter(q => !(q.until && q.until()) && (q.p >= 4 || q.keep || now - q.at < (q.p < 3 ? 7000 : 18000)));
    const i = only ? talk.findIndex(q => NOW.includes(q.tag)) : still ? talk.findIndex(q => may(q, now)) : 0;
    if (talk[i]) {
      const [q] = talk.splice(i, 1),
        text = q.bits[q.i],
        secs = q.secs[q.i],
        seen = q.need || TE.scene.words !== 2;
      if (q.cue) for (const o of talk) o.at += secs * 1000; // nor is it, if somebody has pushed in
      if (q.i + 1 < q.bits.length) talk.unshift({ ...q, i: q.i + 1, on: null, until: null, at: now }); // the second breath comes straight after the first
      if (q.on) q.on();
      saying = q;
      v.textContent = text;
      spokeAt = now + (seen ? secs * 1000 : 0);
      v.classList.toggle('grand', q.grand);
      v.classList.toggle('need', q.need);
      v.classList[seen ? 'remove' : 'add']('off');
      talkP = q.p;
      talkMin = q.min = seen ? Math.min(secs, 0.8 + text.length * 0.042) : 0;
      talkT = talk.some(o => o.cue || (o.need && !seen)) ? q.min : secs; // if there is something to look at it stays no longer than it takes to read
    } else if (talkP < 9) v.classList.add('off');
  }

  // Change what is in a box without losing the place of somebody using the keyboard.
  function swap(box, list) {
    const a = document.activeElement,
      i = [...box.children].findIndex(n => n.contains(a));
    if (list.length !== box.children.length || list.some((n, k) => n !== box.children[k])) box.replaceChildren(...list);
    if (i >= 0 && document.activeElement !== a) {
      const n = a.isConnected ? a : box.children[Math.min(i, box.children.length - 1)];
      if (n) (n.matches('.offer') ? n.firstChild : n).focus({ preventScroll: true });
    }
  }
  function keep(root, fn) {
    const a = document.activeElement,
      q = a && root.contains(a) && ['b', 'p', 'h'].map(k => a.dataset[k] && `[data-${k}="${a.dataset[k]}"]`).find(Boolean);
    fn();
    if (q && !root.contains(document.activeElement)) {
      const n = root.querySelector(q);
      if (n) n.focus({ preventScroll: true });
    }
  }

  /* ---------- the shop ---------- */
  const price = (cls = '') => `<span class="price ${cls}"><i></i><b></b></span>`;
  function buildPond() {
    const p = el('div', 'panel');
    p.id = 'p-pond';
    p.innerHTML = `<div class="two"><div><div id="stretchBox" hidden><button class="stretch buy" data-buy="stretch"><span><b>Stretch</b><small id="stFrom"></small></span><span class="pay">${price()}<small></small></span><span class="lick"><span class="rail"></span><span class="tip"></span><canvas></canvas></span></button>${SAVE('stretch', '')}<p id="stSay"></p><div id="ground" hidden><canvas></canvas><div><b></b><small id="groundN"></small><span class="ranks"><i></i></span><p></p></div><button type="button" class="big" id="btnGround" hidden>Eat it</button></div></div>
      <div id="ideaBox" hidden><h2>Improvements <button id="ideaMore" class="more" hidden></button><button id="btnAll" class="all" hidden>All of them</button></h2><div class="ideas" id="ideas"></div></div></div><div><h2>Toads <span class="seg" id="many" role="group" aria-label="How many to buy"><button data-n="1">1</button><button data-n="2" title="As many as it takes to fill the bar">to ×2</button><button data-n="0">Max</button></span></h2><div id="toads"></div></div></div>`;
    p.prepend(buildBar(), TE.court.box);
    p.querySelector('#btnGround').onclick = () =>
      TE.finale.play(); // it asks, before it does (void.js)
    return p;
  }

  /* ---------- what is bought without you ---------- */
  // The bar at the top of the shop: whether anything is being bought by itself just now, the switch for all of it, and one for each
  // kind. While you are saving up for something it says for what, and how much longer.
  const KINDS = { toads: ['Toads', 'a fifth'], stretch: ['Stretches', 'a third'], up: ['Improvements', 'half'] },
    rule = k => `when one costs less than ${KINDS[k][1]} of your flies`;
  function buildBar() {
    const one = (k, t, tip) =>
        `<button class="sw${k ? '' : ' all'}" role="switch" data-k="${k}" aria-label="${t}" title="${tip}"><i></i><b>${t}</b></button>`,
      n = el(
        'div',
        '',
        `<div class="tray" role="group" aria-label="What is bought by itself">${one('', 'Auto-buy', 'All of it at once. The key for it is A')}<span class="kinds">${Object.keys(KINDS)
          .map(k => one(k, KINDS[k][0], 'Bought by themselves ' + rule(k)))
          .join('')}<small></small></span><span class="aim" hidden><canvas></canvas><span><small></small><b></b><small></small></span><button>Stop</button></span></div>`
      );
    n.id = 'autoBar';
    n.hidden = true;
    n.onclick = e => {
      const b = e.target.closest('button');
      if (b) b.dataset.k === undefined ? pin() : flip(b.dataset.k);
    };
    return n;
  }
  // What it is called. how: 'a' in the middle of a sentence, 'had' once you have it.
  function goal(q, how) {
    if (q.k === 'up') return X.UP[q.id].name;
    if (q.k === 'stretch') return how === 'had' ? 'One more stretch' : how ? 'the next stretch' : 'The next stretch';
    const T = X.TOAD[q.id],
      low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
    return q.n > 1 ? `${q.n} ${low(T.many)}` : how === 'a' ? (/^[aeiou]/i.test(T.name) ? 'an ' : 'a ') + low(T.name) : T.name;
  }
  let got = { q: null, until: 0 }; // what you had been saving up for, just after it has come
  function drawBar() {
    const B = $('#autoBar'),
      mine = g.instincts(),
      on = mine.length > 0;
    flag($('#panels'), 'saver', on);
    if (B.hidden === on) B.hidden = !on;
    if (!on) return;
    const q = S.save,
      there = !q && performance.now() < got.until,
      busy = !!q || there,
      tray = B.firstChild,
      [all, kinds, aim] = tray.children;
    for (const n of B.querySelectorAll('.sw')) {
      const k = n.dataset.k,
        yes = g.buying(k);
      if (k && n.hidden === mine.includes(k)) n.hidden = !n.hidden;
      if (n._on !== yes) n.setAttribute('aria-checked', (n._on = yes));
    }
    set(all.firstChild, !all._on ? 'Off' : q ? '' : 'On');
    const held = !!q && all._on;
    if (all._wait !== held) all.setAttribute('aria-label', 'Auto-buy' + (held ? ', waiting until you have what you are saving up for' : ''));
    flag(all, 'wait', held);
    flag(tray, 'three', mine.length > 2);
    // as long as there is only one of them, there is room to say what it does
    set(kinds.lastChild, mine.length > 1 ? '' : all._on ? rule(mine[0]) : 'Nothing is bought by itself');
    if (aim.hidden === busy) {
      if (!busy && aim.contains(document.activeElement)) all.focus({ preventScroll: true });
      flag(tray, 'saving', busy);
      aim.hidden = !busy;
      kinds.hidden = busy;
    }
    if (!busy) return;
    const [pic, text, stop] = aim.children,
      [what, name, when] = text.children,
      it = q || got.q,
      c = g.goalCost();
    if (aim._there !== there) {
      aim._there = there;
      what.innerHTML = there ? 'Bought' : 'Saving up<u> for</u>'; // there is not always room for all of it
      stop.hidden = there;
    }
    flag(aim, 'got', there);
    set(name, goal(it, there && 'had'));
    set(when, there ? '' : wait(c));
    prop(aim, '--f', there ? 1 : Math.round(clamp(S.flies / c, 0, 1) * 200) / 200);
    if (aim._id === it.k + it.id) return;
    aim._id = it.k + it.id;
    if (it.k === 'toad') face(pic, it.id, 40, 34);
    else if (it.k === 'up') upIcon(pic, 34, X.UP[it.id]);
    else icon(pic, 34, I().GENES && I().GENES.stretchbuy);
  }
  // The switches. Without a kind it is the big one.
  function flip(k) {
    if (!g.instincts().length) return;
    g.setBuying(k, !g.buying(k));
    TE.audio.sfx('tick');
    refresh();
    return g.buying(k);
  }
  // Something has been bought by itself, and the switch that did it gives a little.
  function twitch(k) {
    const n = $(`.sw[data-k="${k}"] i`),
      t = performance.now();
    if (still() || !n.offsetParent || t - (n._at || 0) < 600) return;
    n._at = t;
    n.animate([{ transform: 'none' }, { transform: 'scale(1.2,.8)' }, { transform: 'scale(.94,1.1)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }
  // Under the price of whatever you cannot afford yet: set your heart on it, or think better of it. One button cannot be inside
  // another, so it lies next to the card, and on top of it.
  const SAVE = (k, id) => `<button class="saveup" data-k="${k}" data-id="${id}" hidden><b></b><span></span></button>`;
  function offered(n) {
    const box = el('div', 'offer', SAVE(n.dataset.buy, n.dataset.id));
    box.dataset.id = n.dataset.id;
    box.prepend(n);
    return box;
  }
  function pin(n) {
    const on = !!n && n.getAttribute('aria-pressed') !== 'true';
    if (on ? !g.saveFor(n.dataset.k, n.dataset.id, n._many) : !S.save) return;
    if (!on) g.stopSaving();
    TE.audio.sfx(on ? 'plop' : 'tick', { size: 0.7 });
    refresh();
    if (on && TE.main.once('saveup')) voice('Nobody buys anything else until you have that.', { p: 4, need: 1 });
  }
  const LONG = 86400 * 30,
    brief = s => (s < 3600 || s > 36000 ? span(Math.max(1, s)) : Math.round(s / 3600) + ' h');
  // Not for something that is here in a moment, or that is not coming this month, or if nobody would have spent it anyway.
  function drawSave(box, cost, ok, many) {
    let n = box.nextElementSibling;
    while (n && !n.matches('.saveup')) n = n.nextElementSibling;
    if (!n) return;
    const { k, id } = n.dataset,
      goalN = k === 'toad' ? many || 1 : 1,
      mine = !!S.save && S.save.k === k && S.save.id === id && S.save.n === goalN,
      left = (cost - S.flies) / Math.max(1e-9, income()),
      now = performance.now(),
      asked = box.id !== 'btnStretch' || now - (box._asked || -1e9) < 7000; // on the water there is only room for it if you have asked
    // "In a moment", and it has been saying so for six seconds: somebody keeps spending it on other things. That is when this is wanted most.
    if (!ok && left <= 6) {
      box._near = box._near || now;
      box._far = 0;
    } else if (!box._far) box._far = now;
    else if (now - box._far > 3000) box._near = 0;
    const late = box._near > 0 && now - box._near > 6000 && g.buying(),
      on = !ok && asked && g.instincts().length > 0 && (mine || ((late || left > (n.hidden ? 6 : 3)) && left < LONG)) && g.goalCost({ k, id, n: goalN }) > 0;
    if (n.hidden === on) {
      if (!on && document.activeElement === n) box.focus({ preventScroll: true });
      n.hidden = !on;
      n._since = performance.now();
      box.classList.toggle('offers', on);
    }
    if (!on) return;
    n._many = many;
    set(n.firstChild, mine ? 'Saving up' : 'Save up');
    set(n.lastChild, mine ? '' : brief(left));
    if (n._mine !== mine || n._goalN !== goalN) {
      n._mine = mine;
      n._goalN = goalN;
      n.setAttribute('aria-pressed', mine);
      n.setAttribute('aria-label', 'Save up for ' + goal({ k, id, n: goalN }, 'a'));
      n.title = mine ? 'Nothing else is bought by itself until you have it. Press to stop.' : 'Nothing else is bought by itself until you have it.';
    }
  }

  /* ---------- prices ---------- */
  function income() {
    return D.income + (S.streak.n > 2 ? D.click * 2 : 0);
  }
  const wait = (c, pond = Infinity) => missing(c - S.flies, pond, income());
  function payment(box, cost, ok, extra, many) {
    const pill = box.querySelector('.price');
    set(pill.lastChild, fmt(cost));
    flag(box, 'can', ok);
    if (box._ok !== ok) {
      if (ok) nowYouCan(box, pill, cost);
      else box._poor = performance.now();
      box._ok = ok;
      box.setAttribute('aria-disabled', !ok);
    }
    prop(pill, '--f', ok ? 1 : Math.round(clamp(S.flies / cost, 0, 1) * 200) / 200);
    const sm = box.querySelector('.pay small');
    if (sm) set(sm, ok ? extra || '' : wait(cost, D.income));
    drawSave(box, cost, ok, many);
  }

  // The moment something comes within reach it breathes once: once for each price, and only if you have had to wait for it.
  let breathed = 0;
  function nowYouCan(box, pill, cost) {
    const t = performance.now();
    if (box._ok !== false || !(t - box._poor > 4000) || cost <= (box._said || 0)) return;
    box._said = cost;
    if (still() || t - breathed < 900 || t - touched < 1500 || !box.offsetParent) return;
    breathed = t;
    const ring = (r, a) => `0 3px 0 var(--tongue-deep), 0 0 0 ${r}px rgba(214,48,93,${a})`;
    pill.animate(
      [
        { transform: 'scale(1)', boxShadow: ring(0, 0.5) },
        { transform: 'scale(1.08)', boxShadow: ring(4, 0.3), offset: 0.35 },
        { transform: 'scale(1)', boxShadow: ring(11, 0) }
      ],
      { duration: 620, easing: 'ease-out' }
    );
  }
  // Ten of them, or twenty-five: the bar runs full, lights up, and starts again from nothing.
  function doubled(n, bar, to) {
    if (!bar.animate || !n.offsetParent) return;
    const leaf = getComputedStyle(bar).backgroundColor,
      from = getComputedStyle(bar).width,
      gold = '#ffd35a';
    bar.animate(
      still()
        ? [{ background: gold }, { background: gold, offset: 0.7 }, { background: leaf }]
        : [
            { width: from, background: leaf, easing: 'ease-in' },
            { width: '100%', background: leaf, offset: 0.2 },
            { width: '100%', background: gold, offset: 0.24 },
            { width: '100%', background: gold, offset: 0.58, easing: 'cubic-bezier(.5,0,.2,1)' },
            { width: '0%', background: gold, offset: 0.8, easing: 'ease-out' },
            { width: to, background: leaf }
          ],
      { duration: 760 }
    );
    const t = el('b', 'twice', n.dataset.id === 'surinam' ? '×1.5' : '×2');
    bar.parentNode.after(t); // at the end of it, where you are looking
    setTimeout(() => t.remove(), 1500);
  }

  // What they do now, and the end of the sentence, which has to do without where there is no room for it (style.css).
  function liveLine(id, d) {
    if (id === 'axolotl') return [S.axo ? `All flies +${Math.round((D.axoBonus - 1) * 100)}%, in every life` : ''];
    if (!d.n) return [''];
    if (id === 'surinam') return [D.births >= 1 ? `${fmt(D.births)} more toads a second` : `One more toad every ${span(1 / Math.max(1e-9, D.births))}`];
    if (id === 'purple' && !d.total) return ['Underground', ' until it is dark'];
    if (id === 'wood' || D.x('all.ice') > 1) return [`${fmt(d.total)} a second`, ' into the ice'];
    const share = D.perSecAll ? d.total / D.perSecAll : 0;
    return share > 0.005 ? [`${fmt(d.total)} a second, ${Math.round(share * 100)}%`, ' of the pond'] : [`${fmt(d.total)} a second`];
  }
  // 0.09 is 9% more, and 219 is 220× as much, because nobody can picture 21,900%.
  const muchMore = v => (v < 4 ? Math.max(1, Math.round(v * 100)) + '% more' : fmt(Math.round(1 + v)) + '× as much');
  // What so many more would do for the whole pond, with everything that comes of it. Worked out about once a second for each kind,
  // and once for each of the two places where it is said (at), so that they do not keep asking each other to start again.
  const worths = {};
  function worth(id, k, at = '') {
    const q = worths[at + id] || (worths[at + id] = { at: -1e9 }),
      own = g.bought(id);
    if (performance.now() - q.at > 1100 || q.k !== k || q.own !== own) Object.assign(q, { at: performance.now(), k, own, v: g.wouldAdd(id, k) });
    const pct = q.v * 100;
    return D.income > 0 && pct >= 0.01 ? `pond +${pct >= 10 ? fmt(Math.round(pct)) : pct.toFixed(pct >= 0.1 ? 1 : 2)}%` : '';
  }
  // The one rule of each toad, with the number it has now and not the number it started with.
  const pc = v => +v.toFixed(1) + '%',
    ruleOf = id => (RULE[id] ? RULE[id](D.x) : X.TOAD[id].rule),
    her = x => x('birth.rate') * Math.pow(X.BROOD, g.steps(g.bought('surinam'))),
    RULE = {
      peeper: x => `Every peeper makes all the peepers ${pc(x('chorus.power'))} better. They will not stop telling you.`,
      redeye: x => `Catches ${+(3 * x('redeye.night')).toFixed(1)}× as much at night.`,
      bullfrog: x => `Eats anything. ${pc(8 * x('bull.power'))} better for every kind of odd fly in your field guide.`,
      dart: x => `You are what you eat. ${pc(4 * x('toxic.power'))} better for every odd fly the pond has eaten in this life.`,
      surinam: x =>
        `No tongue. Catches nothing. ${her(x) > 1 ? `${+her(x).toFixed(1)} common toads a minute climb` : 'Once a minute a common toad climbs'} out of her back.`,
      wood: x => `Keeps its catch in the ice, then thaws and pays ${+(2 * x('thaw.power')).toFixed(1)}×. Tap the ice to thaw it early.`,
      spadefoot: x => `Asleep in the mud. Thunder wakes it: ${Math.round((14 * x('spade.rain')) / 0.15)}× as much for as long as the rain lasts.`,
      glass: x =>
        `Fades while you leave things alone. After ${span(180 / x('glass.speed'))} without a tap, ${+(1 + 5 * x('glass.power')).toFixed(1)}× as much.`,
      flying: x => `Glides down from the tip of your tongue. ${pc(25 * x('glide.power'))} better for every landmark you have passed in this life.`,
      goliath: x => `Moves the rocks. Every one makes all the other toads ${pc(2 * x('goliath.power'))} better.`,
      clawed: x =>
        `Has been cloned. Has been to space. Each one counts as ${['no', 'one', 'two', 'three', 'four'][x('clone.power')] || fmt(x('clone.power'))} more of every other toad.`,
      axolotl: x =>
        `Not a frog. Never metamorphoses, so it stays with you from life to life. Each one makes all flies ${pc(13 * x('axolotl.power'))} better.`
    };
  // many: 1 is one, 2 is as many as it takes until all of them are twice as good, and 0 is as many as you can pay for.
  function howMany(id) {
    if (many === 1 || id === 'axolotl') return 1;
    return many ? g.toTwice(id) || 1 : Math.max(1, g.toadMax(id));
  }
  // The tongue: one card in the shop, and on a phone one button on the water. Kept up to date whichever tab is open.
  // How far it may go: as long as there are planets, one cannot get past the next of them until it has been eaten (core.js). From the Sun on nothing is in the way.
  const farthest = () => (S.course < X.MEALS.length - 2 ? g.moonM() : Infinity),
    // How much of the way: in noughts, from what the last one took to what this one takes, because that is how flies grow
    pulled = () => {
      const to = Math.log10(g.moonW()),
        from = Math.min(S.flung.w, to - 1);
      return g.isReady() ? 1 : clamp((Math.log10(S.run.made + 1) - from) / (to - from), 0, 0.99);
    },
    pulls = () => `${fmt(S.run.made)} of ${fmt(g.moonW())} flies`,
    holds = q => `${q.name} is holding on. It takes ${say(g.moonW())} flies in one life to pull it out${g.coming() ? ', and fewer every minute' : ''}.`,
    // While it comes round the price of a stretch falls, and so does what it takes to pull it out (core.js). It is said once, behind whatever is next.
    round = who => (g.coming() ? ` ${who} is coming round: every minute the way there gets cheaper, and it holds on less.` : '');
  function drawStretch() {
    const open = !!(S.flags.bent || S.life.metas) && !S.flags.adrift, // adrift there is nothing under you to stretch from
      box = $('#stretchBox'),
      onWater = $('#btnStretch');
    const below = performance.now() - touched < 1500; // somebody is buying further down, and nothing above their finger moves
    if (box.hidden === open && !below) slide([$('#ideaBox'), $('#many').closest('.two > div')], () => (box.hidden = !open));
    const q = g.meal(), // who is up there
      first = !S.life.eclipses,
      ground = open && !!q && !!S.course && g.dark(); // what you are sitting on is a line of its own, because the tongue goes on past everything else
    drawGround(ground && q);
    if (!open) return;
    const b = $('.stretch'),
      L = g.ladder,
      nx = L[S.run.marks],
      m = g.moonM(),
      sun = S.course && !g.dark() && m <= D.reach, // the Sun is nearer than some of what he has licked before
      up = !g.dark() && !sun && (!nx || nx.m > m), // nothing left to lick before that
      goal = up ? m : nx ? nx.m : D.reach,
      prev = S.run.marks ? L[S.run.marks - 1].m : X.STRETCH.start * 0.9,
      c = g.stretchCost(),
      at = D.reach >= farthest(),
      pull = !!q && !first && !g.dark() && D.reach >= m, // he has got there, and it does not let go
      empty = !first && !q;
    flag(box, 'at', at || empty || ground || pull);
    flag(box, 'pull', pull);
    set($('#stFrom'), pull ? pulls() : at ? dist(D.reach) : `${dist(D.reach)}, then ${dist(D.further)}`);
    for (const b of [$('.stretch'), onWater])
      if (at) {
        flag(b, 'can', false);
        set(b.querySelector('.price b'), 'long enough');
        set(b.querySelector('.pay small'), pull && b !== onWater && !g.isReady() ? wait(g.moonW() - S.run.made + S.flies, D.income) : '');
        prop(b.querySelector('.price'), '--f', 0);
        drawSave(b, 0, true);
      } else {
        const left = goal > D.reach && !pull ? g.stretchesTo(goal) : 0,
          pass = !up && nx && g.stretchesTo(nx.m) === 1 ? X.MARK_BONUS : 1;
        payment(b, c, S.flies >= c, left > 1 ? left + ' to go' : left ? 'gets there' : '');
        tip(b, 'All flies +' + Math.round(((1 + X.STRETCH.bonus + D.add('stretch.power')) * pass - 1) * 100) + '%');
      }
    const k = pull ? pulled() : goal > prev ? clamp(Math.log(D.reach / prev) / Math.log(goal / prev), 0, 1) : 1;
    prop(b.querySelector('.tip'), '--w', (4 + k * 94).toFixed(1) + '%');
    const id = pull || up ? (q ? q.id : '') : nx ? nx.id : '';
    if (sig.goal !== id) {
      sig.goal = id;
      (pull || up) && !first ? moonFace(b.querySelector('canvas'), id, 34, 34, 14) : mark(b.querySelector('canvas'), 34, id);
    }
    const nobody = !S.course || S.flags.adrift ? '' : g.dark() ? 'There is nobody left up there. A hundred golden toads would like to become one.' : 'There is nobody up there at the moment.',
      far = m => `${m.name}, ${dist(m.m)} away.`;
    let line = first
      ? D.touching
        ? g.isReady()
          ? 'You can reach it.'
          : `You are touching the Moon. It weighs ${say(g.moonW())} flies and you weigh ${say(S.run.made)}. If you pull now, you will go up.`
        : up
          ? X.MARK.moon.fly
          : nx.fly || far(nx)
      : pull
        ? g.isReady()
          ? `${q.name} can be eaten now. Tap it.`
          : holds(q)
        : up
          ? q
            ? `${q.name}, ${dist(m)} away.${round('It')}`
            : nobody
          : [nx ? far(nx) + (q ? round(q.name) : '') : '', q ? '' : nobody || (nx ? '' : 'There is nothing further away than this.')].filter(Boolean).join(' ');
    if (!below) set($('#stSay'), line);
    flag($('#stSay'), 'need', pull || empty || !!D.touching); // the rest of it is only a story (words.css)
  }
  // The Earth. One does not have to stretch for it.
  function drawGround(q) {
    const box = $('#ground');
    if (box.hidden === !!q) box.hidden = !q;
    if (!q) return;
    const ready = g.isReady(),
      b = $('#btnGround');
    if (sig.ground !== q.id) moonFace(box.querySelector('canvas'), (sig.ground = q.id), 64, 60, 25);
    set(box.querySelector('b'), q.name);
    set($('#groundN'), pulls());
    prop(box.querySelector('.ranks i'), '--w', (pulled() * 100).toFixed(1) + '%');
    set(box.querySelector('p'), ready ? 'You are sitting on it. It can be eaten now.' : `You are sitting on it. It takes ${say(g.moonW())} flies to pull it out from under you${g.moonW() > S.run.made ? `, ${wait(g.moonW() - S.run.made + S.flies, D.income)}` : ''}.`);
    if (b.hidden === ready) b.hidden = !ready;
  }
  function drawShop(force) {
    drawBar();
    TE.court.page();
    // Somebody is buying toads: nothing above their finger moves until they stop. Nor does it while a tongue is going down the list.
    const busy = (!force && performance.now() - touched < 1500) || !!(sweep && !sweep.turn);
    // improvements. Beside the pond the next one is a card, and whatever comes after it is one line each (style.css, .line). It is not a
    // card because you can pay for it, or the list would jump under your finger. The toads underneath have to be on the screen as well,
    // and whoever wants to be king takes the place of two lines.
    if (!($('#p-pond').scrollTop > 4)) fewer = TE.court.open() ? 2 : 0; // only while you can see it
    const room = allIdeas || (innerWidth < 980 && innerHeight > 430) ? 8 : (innerHeight < 800 ? 3 : innerHeight < 1000 ? 4 : 6) - fewer;
    const box = $('#ideas'),
      ups = g.upgradesOpen().sort((a, b) => a.cost - b.cost),
      shown = ups.slice(0, allIdeas ? 99 : room),
      ghosts = [...box.children].filter(n => !n.dataset.id), // cards that have been bought and are on their way out
      key = shown.map(u => u.id).join() + (ups.length || ghosts.length ? '' : 'none');
    if (!busy) {
      $('#btnAll').hidden = affordable().length < 3;
      set($('#ideaMore'), ups.length > shown.length ? `and ${ups.length - shown.length} more` : allIdeas && ups.length > 3 ? 'fewer' : '');
      $('#ideaMore').hidden = !$('#ideaMore').textContent;
    }
    if (key !== sig.ups && !busy) {
      const first = sig.ups === undefined;
      sig.ups = key;
      const old = {};
      for (const n of [...box.children]) old[n.dataset.id] = n;
      const fresh = [],
        list = shown.map(u => {
          let n = old[u.id];
          if (!n) {
            n = el(
              'button',
              'idea buy',
              `<canvas></canvas><b>${esc(u.name)}</b><span class="what"><small>${esc(u.does)}</small><em>${esc(u.joke)}</em></span><span class="pay">${price()}<small></small></span>`
            );
            n.dataset.buy = 'up';
            n.dataset.id = u.id;
            upIcon(n.firstChild, 42, u);
            fresh.push((n = offered(n)));
          }
          return n;
        }),
        home = box.scrollLeft < 8;
      if (!first && !still()) {
        box.style.scrollSnapType = 'none'; // or the scroller goes after a card that is only on its way
        clearTimeout(box._snap);
        box._snap = setTimeout(() => {
          const home = box.scrollLeft < 8;
          box.style.scrollSnapType = '';
          // now and then it would rather have the second one in the middle, and then the first is out of sight
          if (home) requestAnimationFrame(() => requestAnimationFrame(() => (box.scrollLeft = 0)));
        }, gap + 420);
      }
      slide(
        first ? [] : [...box.children, $('#many').closest('.two > div')],
        () => {
          $('#ideaBox').hidden = !ups.length && !ghosts.length;
          swap(box, [...list, ...ghosts]);
          list.forEach((n, i) => {
            n.firstChild.classList.toggle('line', i > 0);
            tip(n.firstChild, i ? '' : X.UP[n.dataset.id].joke); // a line says what it does instead, in the same place
          });
          fold();
          if (home) box.scrollLeft = 0;
        },
        gap
      );
      if (!first && !still())
        fresh.forEach((n, i) =>
          n.animate([{ opacity: 0, transform: 'translate(0,30px)' }, { opacity: 1, offset: 0.25 }, { opacity: 1, transform: 'none' }], {
            duration: 180,
            delay: gap + 30 + i * 22,
            fill: 'backwards',
            easing: 'cubic-bezier(.25,.9,.35,1)'
          })
        );
    }
    for (const o of box.children) {
      const u = X.UP[o.dataset.id],
        n = o.firstChild;
      if (!u || n.classList.contains('taken')) continue;
      const c = g.upCost(u);
      payment(n, c, S.flies >= c, g.buying('up') && !S.save ? 'by itself at ' + fmt(c * 2) : ''); // the instinct wants to have twice the price
    }
    // toads, newest first, with the next one as a shape in the mist
    const vis = ALL.filter(q => g.toadShown(q.id)),
      next = X.TOADS.find(q => !g.toadShown(q.id) && !(q.id === 'common')),
      short = innerWidth < 640,
      at = q => (q.id === 'axolotl' ? (short ? -1 : 0.5) : X.TOADS.indexOf(q)),
      rows = [...vis].sort((a, b) => at(b) - at(a)),
      mine = rows.findIndex(q => q.id !== 'axolotl' && D.toad[q.id].n > 0);
    // On a phone there is room for one of them and a bit. The newest you have goes first there, because that is the one you can pay for, then
    // whoever you have none of yet, the cheapest of them first, and then everybody else.
    if (short) rows.unshift(...rows.splice(0, mine < 0 ? rows.length : mine + 1).reverse());
    // The golden ones come before everybody else. On a phone they leave the one place there is to whoever you can pay for, until there are enough of them
    if (S.golden || S.gild.lv) rows.splice(short && S.golden < g.goldNeed() ? 1 : 0, 0, GOLDEN);
    const ids = rows.map(q => q.id),
      tk = ids.join() + '|' + (next && vis.length ? next.id : ''),
      // So when you have bought the first of a new kind they change places. Not under your thumb, though
      here = tk === sig.toads ? [] : [...$('#toads').children].map(n => n.dataset.id).filter(id => ids.includes(id)),
      swaps = here.join() !== ids.filter(id => here.includes(id)).join();
    if (tk !== sig.toads && !busy && !(swaps && !force && thumb())) {
      sig.toads = tk;
      const box = $('#toads'),
        old = {};
      for (const n of [...box.children]) old[n.dataset.id] = n;
      const list = [];
      const shy = () => {
        const n = el('div', 'row shy', `<canvas></canvas><span><b>Somebody</b><small>You will hear them before you see them.</small></span>`);
        n.dataset.id = '?' + next.id;
        face(n.firstChild, next.id, 64, 56);
        shadow(n.firstChild);
        list.push(n);
      };
      for (const q of rows) {
        let n = old[q.id];
        if (!n && q === GOLDEN) n = goldRow();
        if (!n) {
          n = el(
            'button',
            'row buy',
            `<canvas></canvas><span><span class="name"><b>${esc(q.name)}</b><span class="n"></span><span class="plus"></span></span><small class="live"><b></b><i></i></small><small class="rule">${esc(q.rule)}</small><span class="pips"><i></i></span></span><span class="pay">${price()}<small></small></span><small class="until"><b></b><span></span><i></i></small>`
          );
          n.dataset.buy = 'toad';
          n.dataset.id = q.id;
          face(n.firstChild, q.id, 64, 56);
          if (box.firstChild && !still()) n.classList.add('seen'); // so that is who it was. And once is enough, or everybody would do it again with the next one
          n.addEventListener('animationend', e => /^seen/.test(e.animationName) && e.currentTarget.classList.remove('seen'));
          n = offered(n);
        }
        list.push(n);
      }
      if (next && vis.length) shy();
      // Somebody new arrives at the top, or just underneath. Whatever your thumb is over must not move.
      const P = $('#p-pond'),
        top = P.getBoundingClientRect().top + under(),
        there = n => n.getBoundingClientRect().bottom > top,
        rests = thumb() && [...box.children].find(n => n.matches('.offer:hover') && there(n)), // a mouse that lies still on a price
        stay = rests || (performance.now() - touched < 4000 && (box.contains(pressed) && there(pressed) ? pressed : [...box.children].find(n => n.matches('.offer') && there(n)))),
        y0 = stay && stay.getBoundingClientRect().top;
      slide([...box.children], () => {
        swap(box, list);
        if (stay && stay.isConnected) {
          const was = P.scrollTop;
          P.scrollTop += stay.getBoundingClientRect().top - y0;
          owed = Math.max(0, owed + P.scrollTop - was);
        }
      });
      $('#many').hidden = vis.length < 2;
      $('#many').parentNode.hidden = !rows.length;
    }
    for (const o of $('#toads').children) {
      const id = o.dataset.id,
        n = o.firstChild;
      if (!id || id[0] === '?') continue; // somebody in the mist
      if (id === GOLDEN.id) {
        drawGold(o);
        continue;
      }
      const d = id === 'axolotl' ? { n: S.axo, own: S.axo, next: S.axo + 1 } : D.toad[id],
        k = howMany(id),
        c = g.toadCost(id, k),
        ok = S.flies >= c,
        rule = ruleOf(id);
      set(n.querySelector('.n'), d.n ? fmt(d.n) : '');
      set(n.querySelector('.plus'), k > 1 ? '+' + fmt(k) : '');
      const [now, rest] = liveLine(id, d);
      set(n.querySelector('.live b'), now);
      set(n.querySelector('.live i'), rest || '');
      // Whoever is here already has been explained. After that it is in the tooltip and in the Guide.
      flag(n, 'known', d.n > 0);
      set(n.querySelector('.rule'), rule);
      tip(n, d.n > 0 ? rule : '');
      TE.giants.row(n, id);
      payment(n, c, ok, ok ? worth(id, k) : '', k);
      until(n.querySelector('.until'), id, d.n > 0 && g.toTwice(id));
      const pip = n.querySelector('.pips'),
        prev = Math.max(0, ...X.MILESTONES.filter(m => m <= d.own));
      pip.hidden = !g.toTwice(id) || !d.own;
      if (!pip.hidden) {
        const i = pip.firstChild,
          w = Math.round(((d.own - prev) / (d.next - prev)) * 100) + '%',
          full = g.steps(d.own);
        if (full > i._full) doubled(n, i, w);
        i._full = full;
        prop(i, '--w', w);
      }
    }
  }
  // The golden toads have a row as well, but nobody can buy one. Where the price would be there is whoever hangs in the sky, and when there are a hundred of them
  // there is something to press underneath, as with everybody else (giants.js).
  const GOLDEN = { id: 'golden' },
    TENS = { 10: 'Ten', 20: 'Twenty' },
    gilt = k => `+${fmt(Math.round(k * D.goldEach * 100))}%`; // what so many of them are worth
  // Something out of the sky, with its face: one of X.MEALS. r: how large the Moon would be, and the others next to her
  function moonFace(cv, id, w, h, r) {
    const x = w / 2,
      y = h / 2,
      pick = 'planet.pick.' + id,
      cut = (TE.sheetTable && TE.sheetTable.things) || {};
    if (id === 'moon' && !cut[pick] && TE.sheets.any && w === h) return mark(cv, w, 'moon');
    paint(cv, w, h, c => {
      if (!id) return;
      const t = cut[pick];
      if (t) {
        // as large as there is room for, with whatever goes round it
        const [, , a, b, ax, ay] = t.at[0][0],
          one = 1 / (TE.sheetTable.sheets[t.in][0][1] * t.unit),
          k = Math.min((w - 3) / a, (h - 3) / b, (r * 2.3) / Math.min(a, b));
        if (TE.paperIcons.lay(c, pick, { x: x + (ax - a / 2) * k, y: y + (ay - b / 2) * k, size: k / one })) return;
      }
      if (id === 'moon' && TE.sheets.any && TE.props && TE.props.MARKS.moon) return TE.props.drawMark(c, 'moon', x, y, r * 2.2, 0.4);
      const q = TE.planets.LOOK && TE.planets.LOOK[id],
        size = (q && q.size) || 1;
      TE.planets.draw(c, id, x, y, (r * clamp(size, 0.8, 1.06)) / size, { dpr: 2 });
    });
  }
  function goldRow() {
    const n = el(
        'div',
        'row goldrow',
        `<canvas></canvas><span><span class="name"><b>Golden toad</b><span class="n"></span></span><small class="live"><b></b><i></i></small><small class="one" hidden></small><small class="rule"></small><span class="ranks"><i></i><small></small></span></span><span class="pay"><button type="button" class="moonly"><canvas></canvas></button><small></small></span><small class="tell" aria-hidden="true"></small>`
      ),
      box = el('div', 'offer'),
      b = n.querySelector('.moonly');
    box.dataset.id = GOLDEN.id;
    box.append(n);
    face(n.firstChild, 'golden', 64, 56);
    // a mouse only has to point at it. A finger cannot, so it stays open for a while
    b.onclick = e => {
      TE.audio.sfx('tick');
      clearTimeout(n._shut);
      n.classList.add('asked');
      n._shut = setTimeout(() => n.classList.remove('asked'), 6000);
      if (!still()) b.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-7deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      if (e.detail) b.blur(); // so that the space bar goes back to catching flies
    };
    return box;
  }
  function drawGold(box) {
    const n = box.firstChild,
      { worth: larger } = X.GOLD,
      { lv, m } = S.gild,
      need = g.goldNeed(),
      enough = S.golden >= need,
      extra = D.perSecAll * (1 - 1 / D.goldenBonus), // the pond would make so much less without them
      q = g.meal(), // nobody hears how many come with somebody who is not there yet
      b = n.querySelector('.moonly'),
      tell = !q
        ? enough
          ? 'There is nobody up there at the moment. That is enough of them, though.'
          : 'There is nobody up there at the moment. Golden toads come with whatever you eat out of the sky.'
        : q.gold
          ? `To get more golden toads, eat ${q.the}. ${TENS[q.gold] || q.gold} come with it.`
          : `There are none on ${q.the}. You would have noticed.`;
    set(n.querySelector('.n'), S.golden ? fmt(S.golden) : '');
    set(n.querySelector('.live b'), `Every toad +${fmt(Math.round((D.goldenBonus - 1) * 100))}%`);
    set(n.querySelector('.live i'), extra > 0 ? `, or ${fmt(extra)} a second` : '');
    const one = n.querySelector('.one');
    if (one.hidden === !!lv) one.hidden = !lv;
    if (lv) set(one, `The giga golden frog: ${gilt(m * larger)}`);
    set(n.querySelector('.rule'), `They catch nothing. Each of them adds ${+(D.goldEach * 100).toFixed(1)}% to every other toad and to your own tongue, in every life.`);
    const bar = n.querySelector('.ranks');
    prop(bar.firstChild, '--w', Math.min(100, (S.golden / need) * 100).toFixed(1) + '%');
    set(bar.lastChild, enough ? 'That is enough of them.' : `${fmt(S.golden)} of ${fmt(need)} ${lv ? 'until they can climb on' : 'for a giga golden frog'}`);
    const id = q ? q.id : '-' + (g.upNext() ? 'moon' : ''); // when there is nobody it is dark and round, and says nothing about who comes next
    if (b._moon !== id) {
      b._moon = id;
      moonFace(b.firstChild, q ? id : 'moon', 74, 54, 23);
      if (!q) shadow(b.firstChild);
    }
    flag(b, 'eaten', !q);
    set(n.querySelector('.pay small'), !q ? 'nobody there' : q.gold ? `${q.gold} for ${q.the}` : 'none there');
    if (n._tell !== tell) {
      set(n.querySelector('.tell'), (n._tell = tell));
      b.setAttribute('aria-label', tell);
    }
    // a hundred of them
    let up = box.querySelector('.merge');
    if (!enough) return up && up.remove();
    if (!up) {
      up = el('button', 'merge', '<canvas></canvas><b></b><small></small>');
      up.type = 'button';
      up.dataset.b = 'gild';
      up.onclick = () => g.gild();
      box.append(up);
    }
    if (up._lv !== lv) {
      up._lv = lv;
      TE.giants.together(up.firstChild, 'golden');
      up.children[1].textContent = lv ? 'Climb on' : 'Become one';
    }
    const instead = `${gilt(need * larger)} instead of ${gilt(need)}`;
    set(
      up.lastChild,
      lv
        ? `A hundred of them. They are worth ${instead} up there, and ${X.SPRING.name} lasts ${X.SPRING.lasts(lv + 1) - X.SPRING.lasts(lv)} seconds longer.`
        : `A hundred of them. One giga golden frog is worth ${instead}, has an ability, and stays in every life.`
    );
    if (S.gild.told > lv) return;
    // you have been to look, once it has been in sight for long enough to be read
    const r = up.getBoundingClientRect(),
      P = $('#p-pond').getBoundingClientRect(),
      seen = r.height > 0 && r.top >= P.top && r.bottom <= P.bottom && !document.querySelector('dialog[open]');
    if (!seen) up._seen = 0;
    else if (!up._seen) up._seen = performance.now();
    else if (performance.now() - up._seen > 4000) S.gild.told = lv + 1;
  }
  const goldNews = () => S.golden >= g.goldNeed() && S.gild.told <= S.gild.lv; // there are enough of them, and you have not been to look
  // Under the bar: how many more until all of them are twice as good. The best thing in the shop used to look like the worst, because one
  // more common toad is next to nothing, and two more are twenty-five times two. As soon as you can pay for all of it, it says so.
  function until(box, id, to) {
    const [what, brings, costs] = box.children,
      c = to ? g.toadCost(id, to) : 0,
      can = to > 0 && S.flies >= c,
      more = can ? worth(id, to, 'all ') : '';
    set(what, to ? `${to} more: ${id === 'surinam' ? '50% more young' : 'twice as good'}` : '');
    set(brings, more && ', ' + more);
    set(costs, can ? ', ' + fmt(c) : '');
    flag(box, 'now', can);
  }

  /* ---------- the Gene Pool ---------- */
  const poolBox = () => `<div class="pool" id="pool"><canvas></canvas><div id="eggs"></div></div><div id="gene"></div>`;
  function buildGenes() {
    const p = el('div', 'panel water');
    p.id = 'p-genes';
    p.innerHTML = `<div id="metaBox"></div><h2>The Gene Pool <span class="purse"><canvas></canvas><b id="spawnN"></b></span></h2>${poolBox()}`;
    return p;
  }
  function drawGenes(force) {
    const m = $('#metaBox'),
      egg = !!S.flags.egg,
      mk = [egg, D.canMeta, S.life.metas > 0].join();
    if (!m) return;
    if (sig.meta !== mk || force) {
      sig.meta = mk;
      m.innerHTML = egg
        ? ''
        : `<h2>Metamorphosis</h2><p>Lay your spawn and start again from an egg. You remember more each time.</p><button class="big" id="btnMeta"><span></span></button><p class="soft" id="metaNote"></p>`;
      if (!egg) $('#btnMeta').onclick = () => TE.main.askMeta();
    }
    if (!egg) {
      const n = D.spawnNow,
        b = $('#btnMeta');
      b.disabled = !n;
      set(b.firstChild, n ? `Lay ${fmt(n)} spawn` : 'Not yet');
      const need = g.madeFor(n + 1) - S.life.made;
      set(
        $('#metaNote'),
        n
          ? `That makes all flies worth ${muchMore((n * (X.SPAWN_EACH + D.add('spawn.each'))) / D.spawnBonus)}, in every life after this one. The next is ${wait(need + S.flies)}.`
          : `You are ${fmt(need)} flies away from feeling the urge${S.life.metas && income() > 0 ? ', about ' + span(need / income()) : ''}.` // the first time it comes ten times as soon as that, so there is only the percentage on the tab
      );
    }
    set($('#spawnN'), fmt(S.spawn));
    if (!sig.purse) {
      sig.purse = 1;
      icon($('.purse canvas'), 26, I().UI && I().UI.spawn);
    }
    const has = id => S.genes[id] || 0,
      vis = X.GENES.filter(q => has(q.id) || g.geneOpen(q) || ((!q.after || S.life.eclipses > 0) && (q.from || []).some(f => X.GENE[f] && g.geneOpen(X.GENE[f]) && S.laid > 0))),
      key = vis.map(q => q.id + has(q.id)).join() + S.spawn + picked + S.laid;
    if (key === sig.genes && !force) return;
    sig.genes = key;
    const pool = $('#pool'),
      W = pool.clientWidth || 360,
      cell = Math.min(92, W / 7),
      y0 = Math.min(...vis.map(q => q.at[1])),
      y1 = Math.max(...vis.map(q => q.at[1])),
      H = (y1 - y0 + 1) * cell + 16,
      px = q => W / 2 + q.at[0] * cell,
      py = q => (q.at[1] - y0 + 0.5) * cell + 8;
    pool.style.height = H + 'px';
    paint(pool.firstChild, W, H, c => {
      c.lineCap = 'round';
      for (const q of vis)
        for (const f of q.from || []) {
          const o = X.GENE[f];
          if (!vis.includes(o)) continue;
          if (TE.paperPage.strand(c, px(o), py(o), px(q), py(q), cell * (has(f) && has(q.id) ? 0.34 : 0.2), !!has(f))) continue;
          c.beginPath();
          c.moveTo(px(o), py(o));
          c.lineTo(px(q), py(q));
          c.lineWidth = cell * (has(f) && has(q.id) ? 0.34 : 0.2);
          c.strokeStyle = has(f) ? 'rgba(214,240,226,.26)' : 'rgba(214,240,226,.09)';
          c.stroke();
        }
    });
    const box = $('#eggs'),
      old = {};
    for (const n of [...box.children]) old[n.dataset.id] = n;
    swap(
      box,
      vis.map(q => {
        let n = old[q.id];
        const lv = has(q.id),
          open = g.geneOpen(q),
          full = lv >= (q.max || 1),
          can = open && !full && S.spawn >= g.geneCost(q);
        if (!n) {
          n = el('button', 'egg', '<canvas></canvas><i></i>');
          n.dataset.id = q.id;
          n.onclick = () => {
            if (!g.geneOpen(q)) {
              TE.audio.sfx('no');
              return;
            }
            if (picked === q.id && matchMedia('(pointer:fine)').matches) buyGene(q.id);
            picked = q.id;
            drawGenes(true);
          };
        }
        const z = Math.round(cell * 0.92);
        n.style.cssText = `left:${px(q)}px;top:${py(q)}px;width:${z}px;height:${z}px`;
        n.className = 'egg' + (lv ? ' got' : '') + (can ? ' can' : '') + (open ? '' : ' mist') + (picked === q.id && open ? ' on' : '');
        n.setAttribute(
          'aria-label',
          open
            ? `${q.name}. ${lv ? ((q.max || 1) > 1 ? `Level ${lv} of ${q.max}. ` : 'Yours. ') : ''}${full ? '' : fmt(g.geneCost(q)) + ' spawn. '}${q.does}`
            : 'Something not yet clear'
        );
        n.setAttribute('aria-pressed', picked === q.id);
        const st = open ? 1 : 0;
        if (n._st !== st || n._z !== z) {
          n._st = st;
          n._z = z;
          icon(n.firstChild, Math.round(z * 0.62), open ? I().GENES && I().GENES[q.id] : I().UI && I().UI.lock);
        }
        n.lastChild.textContent = lv && (q.max || 1) > 1 ? lv : '';
        return n;
      })
    );
    if (!X.GENE[picked] || !g.geneOpen(X.GENE[picked])) picked = 'memory';
    const q = X.GENE[picked],
      lv = has(q.id),
      max = q.max || 1,
      full = lv >= max,
      c = g.geneCost(q),
      G = $('#gene'),
      had = G.contains(document.activeElement);
    G.innerHTML = `<div><b>${esc(q.name)}</b>${max > 1 ? `<small class="lv">${lv} of ${max}</small>` : ''}<p>${esc(q.does)}</p><em>${esc(q.joke)}</em></div>${full ? '<span class="done">Yours</span>' : `<button class="pay ${S.spawn >= c ? 'can' : ''}">${price('spawn')}</button>`}`;
    if (!full) {
      const b = G.querySelector('.pay');
      b.querySelector('b').textContent = fmt(c);
      b.querySelector('.price').style.setProperty('--f', clamp(S.spawn / c, 0, 1));
      b.onclick = () => buyGene(q.id);
      if (had) b.focus({ preventScroll: true });
    }
  }
  const spare = () => X.GENES.filter(q => g.geneOpen(q) && (S.genes[q.id] || 0) < (q.max || 1) && S.spawn >= g.geneCost(q));
  function buyGene(id) {
    if (g.buyGene(id)) {
      TE.audio.sfx('upgrade');
      if ((S.genes[id] || 0) >= (X.GENE[id].max || 1)) {
        const nx = spare().sort((a, b) => (b.love || 0) - (a.love || 0))[0];
        if (nx) picked = nx.id;
      }
      drawGenes(true);
      if (S.flags.egg) drawEgg(true);
    } else TE.audio.sfx('no');
  }

  /* ---------- between lives ---------- */
  function buildEgg() {
    const p = el('div', 'panel water');
    p.id = 'p-egg';
    p.innerHTML = `<p class="lead" id="eggSay"></p><div id="eggBody"></div><div id="eggPond"></div><div id="eggHats"></div><h2>The Gene Pool <span class="purse"><canvas></canvas><b></b></span></h2><div id="eggPool"></div><p class="soft"><button class="quiet" id="btnRefund">Put all the genes back</button></p><div class="foot"><button class="big" id="btnHatch">Hatch</button></div>`;
    return p;
  }
  function openEgg() {
    if (!g.rares.of(S.me)) S.me = 0;
    choice = { body: S.body, pond: S.pond, me: S.me }; // me: one of your rares (rarepage.js), or 0
    picked = (spare().sort((a, b) => (b.love || 0) - (a.love || 0))[0] || { id: 'memory' }).id;
    const host = $('#eggPool');
    host.append($('#pool'), $('#gene'));
    set(
      $('#eggSay'),
      S.life.metas === 1
        ? `You laid ${fmt(S.laid)} spawn. It is quiet in here. Pick something to remember.`
        : `Life number ${S.life.metas + 1}. It is quiet in here.`
    );
    $('#btnHatch').onclick = () => TE.main.hatch(choice.body, choice.pond, choice.me);
    const back = $('#btnRefund'),
      label = 'Put all the genes back';
    set(back, label);
    back.onclick = () => {
      if (!g.genesKept() && back.textContent === label) return set(back, 'Genes cost more than they used to, and you could not buy all of these again. Put them back all the same');
      set(back, label);
      g.refund();
      choice = { body: S.body, pond: S.pond, me: 0 };
      TE.scene.eggKind = S.body;
      drawEgg(true);
      drawGenes(true);
    };
    $('#tabs').hidden = true;
    show('egg');
    $('#eggSay').tabIndex = -1;
    $('#eggSay').focus({ preventScroll: true });
    drawEgg(true);
    drawGenes(true);
  }
  function closeEgg() {
    $('#p-genes').append($('#pool'), $('#gene'));
    $('#tabs').hidden = false;
    sig = {};
    show('pond');
  }
  const thumbs = TE.lost.keep({});
  function pondView(cv, id, w, h) {
    paint(cv, w, h, c => {
      if (TE.paperPond.small(c, id, w, h)) return;
      const key = id + w;
      if (!thumbs[key]) {
        const t = document.createElement('canvas');
        t.width = w * 2;
        t.height = h * 2;
        const k = t.getContext('2d');
        k.scale(2, 2);
        const B = TE.backdrop.create(),
          s = {
            pond: id,
            time: id === 'garden' ? 0.5 : id === 'drain' ? 0.77 : 0.3,
            horizon: 0.6,
            moon: { x: TE.scene.moon.x, y: 0.24, r: 0.1 }, // where it hangs outside as well
            t: 3,
            dpr: 2,
            rain: 0
          };
        B.back(k, w, h, s);
        B.moon(k, w, h, s);
        B.sky(k, w, h, s);
        B.glints(k, w, h, s);
        B.extra(k, w, h, s);
        TE.backdrop.padFor(id)(k, w * 0.42, h * 0.84, h * 0.2, { notch: -0.5 });
        drawToad(k, 'you', w * 0.42, h * 0.85, h * 0.32, {}, 2);
        B.shade(k, w, h, s);
        B.front(k, w, h, s);
        thumbs[key] = t;
      }
      c.drawImage(thumbs[key], 0, 0, w, h);
    });
  }
  const starRow = (id, big) =>
    X.POND[id].stars
      .map((q, i) => `<span class="${(S.stars[id] || 0) > i ? 'on' : ''}">${dist(q.m)}${big ? ': ' + esc(q.does) : ''}</span>`)
      .join('');
  const drawEgg = force => keep($('#p-egg'), () => eggPage(force)),
    drawYou = force => keep($('#p-you'), () => youPage(force));
  function eggPage(force) {
    if (!S.flags.egg) return;
    const key = [S.genes.bodies, S.genes.ponds, S.genes.hat1, D.hatSlots, choice.body, choice.pond, choice.me, S.rares.length, S.worn, S.spawn].join('|');
    if (key === sig.egg && !force) return;
    sig.egg = key;
    $('#btnRefund').hidden = !Object.values(S.genes).some(Boolean); // there is nothing to put back yet
    set($('#btnHatch'), spare().length ? `Hatch, with ${fmt(S.spawn)} spawn to spare` : 'Hatch');
    document.querySelectorAll('#p-egg .purse b').forEach(n => (n.textContent = fmt(S.spawn)));
    icon($('#p-egg .purse canvas'), 26, I().UI && I().UI.spawn);
    const p = $('#p-egg'),
      B = $('#eggBody'),
      P = $('#eggPond'),
      H = $('#eggHats'),
      rows = () => [...p.querySelectorAll('#eggBody .picks, #eggPond .picks')],
      was = rows().map(n => n.scrollLeft);
    if (S.genes.bodies || S.rares.length) {
      const me = g.rares.of(choice.me),
        // Nobody needs a gene to be one of their own rares, but it takes one to be anybody else
        be = (body, r) => {
          choice.body = body;
          S.me = choice.me = r ? r.u : 0; // from now on, so that whoever is in the egg has the right colours
          TE.scene.eggKind = body;
          drawEgg(true);
        };
      B.innerHTML = `<h2>What will you be?</h2><div class="picks">${X.BODIES.filter(b => b.id === 'you' || (S.genes.bodies && S.met[b.id]))
        .map(b => `<button data-b="${b.id}" aria-pressed="${!me && choice.body === b.id}" aria-label="${esc(b.name)}"><canvas></canvas>${S.genes.bodies ? '' : `<b>${esc(b.name)}</b>`}</button>`)
        .join('')}</div>${me ? TE.rarepage.being(me) : `<p class="chosen"><b>${esc(X.BODY[choice.body].name)}.</b> ${esc(X.BODY[choice.body].rule)}</p>`}`;
      for (const n of B.querySelectorAll('[data-b]')) {
        face(n.firstChild, n.dataset.b, 66, 58);
        n.onclick = () => {
          TE.audio.sfx('ribbit', { id: n.dataset.b });
          be(n.dataset.b);
        };
      }
      // Your rares stand next to them. If there is a whole row of the others, they get one of their own.
      if (S.rares.length) {
        const mine = TE.rarepage.picks(choice, r => be(choice.body, r)),
          first = B.querySelector('.picks');
        if (S.genes.bodies) first.after(mine);
        else first.append(...mine.children);
      }
      TE.rarepage.ink(B);
    } else B.innerHTML = '';
    if (S.genes.ponds) {
      P.innerHTML = `<h2>Where?</h2><div class="picks wide">${X.PONDS.map(q => `<button data-p="${q.id}" aria-pressed="${choice.pond === q.id}" aria-label="${esc(q.name)}"><canvas></canvas><b>${esc(q.name)}</b><span class="stars">${starRow(q.id)}</span></button>`).join('')}</div><p class="chosen"><b>${esc(X.POND[choice.pond].name)}.</b> ${esc(X.POND[choice.pond].rule)}</p><p class="stars long">${starRow(choice.pond, true)}</p>`;
      for (const n of P.querySelectorAll('[data-p]')) {
        pondView(n.firstChild, n.dataset.p, 150, 92);
        n.onclick = () => {
          choice.pond = n.dataset.p;
          S.pond = choice.pond;
          g.recalc();
          TE.audio.sfx('plop');
          drawEgg(true);
        };
      }
    } else P.innerHTML = '';
    H.innerHTML = '';
    if (D.hatSlots) {
      H.append(el('h2', '', 'And on your head? <small>It stays on for the whole life</small>'), hatPicker(true));
    }
    rows().forEach((r, i) => {
      if (was[i] >= 0) r.scrollLeft = was[i];
      const on = r.querySelector('[aria-pressed=true]');
      if (!on) return;
      const a = r.getBoundingClientRect(),
        b = on.getBoundingClientRect();
      if (b.left < a.left || b.right > a.right) r.scrollLeft += b.left - a.left - (a.width - b.width) / 2;
    });
  }

  /* ---------- hats, warts, you ---------- */
  const HAT_FROM = {};
  for (const q of X.PONDS)
    q.stars.forEach(s => {
      if (s.hat) HAT_FROM[s.hat] = `${q.name}, ${dist(s.m)}`;
    });
  function hatPicker(small) {
    const box = el('div', 'hats');
    for (const h of X.HATS) {
      const own = S.hats[h.id],
        on = S.worn.includes(h.id);
      if (small && !own) continue;
      const kept = own && !S.flags.egg, // it is on for life, or it is not
        n = el(
          'button',
          'hat' + (on ? ' on' : '') + (own ? '' : ' no') + (kept ? ' kept' : ''),
          `<canvas></canvas><b>${own ? esc(h.name) : 'Not yet'}</b><small>${esc(own ? h.does : h.from || HAT_FROM[h.id] || '')}</small>${own && !small ? `<em>${esc(h.joke)}</em>` : ''}`
        );
      n.setAttribute('aria-pressed', on);
      n.dataset.h = h.id;
      paint(n.firstChild, 64, 54, c => {
        const f = TE.toads.HATS[h.id];
        if (!f) return;
        if (h.id === 'bowl') {
          c.translate(32, 18.5);
          c.scale(0.46, 0.46);
        } else {
          c.translate(32, 48);
          c.scale(0.72, 0.72);
        }
        f(c, 0.5);
      });
      if (!own) shadow(n.firstChild);
      n.onclick = () => {
        if (!own || !g.wear(h.id, !on)) {
          TE.audio.sfx('no');
          const t = n.querySelector('small'); // said on the hat itself: on a busy evening the voice would come to it far too late
          if (kept && !n.told) {
            const was = t.textContent;
            t.textContent = on ? 'It stays on. Hats are for life.' : 'Hats are for life. You can wear it in the next one.';
            n.told = setTimeout(() => ((t.textContent = was), (n.told = 0)), 2600);
          }
          return;
        }
        TE.audio.sfx('plop', { size: 0.7 });
        sig.you = '';
        sig.egg = '';
        S.flags.egg ? drawEgg(true) : drawYou(true);
      };
      box.append(n);
    }
    return box;
  }
  function buildYou() {
    const p = el('div', 'panel');
    p.id = 'p-you';
    p.innerHTML = `<div class="me"><canvas id="me"></canvas><div><input id="myName" maxlength="24" aria-label="Your name" placeholder="A toad" autocomplete="off" spellcheck="false"><p id="myBody"></p><p id="myPond"></p></div></div><div id="myBlood"></div><div id="myMeals"></div><div id="hatBox"></div><h2>Warts <small id="wartN"></small></h2><div class="warts" id="warts"></div><p class="chosen" id="wartSay"></p>`;
    const i = p.querySelector('input');
    i.oninput = () => {
      S.name = i.value;
      TE.rarepage.fits(i);
    };
    let was = '';
    i.onfocus = () => (was = S.name);
    i.onchange = () => {
      if (TE.main.named(i.value)) i.value = S.name = was;
      was = S.name;
    };
    return p;
  }
  /* What you have eaten out of the sky, and what it does for good: one leaf for each, and after them whoever is next, as a dark shape. Its name is only
     said while it hangs up there, and about anybody after that nothing is said at all. */
  const TIMES = ['', '', 'twice over', 'three times over', 'four times over', 'five times over'],
    over = n => (n > 1 ? `, ${TIMES[n] || fmt(n) + ' times over'}` : '');
  const times = v => '×' + (v < 100 ? +v.toFixed(2) : fmt(v));
  function mealsBox(box) {
    const list = X.MEALS.filter(q => S.meals[q.id]);
    if (!list.length) return box.replaceChildren();
    const out = list.map(q => {
      const n = el(
        'article',
        'leaf small meal',
        `<canvas></canvas><div><h3>${esc(q.name)}</h3><p class="tag">${esc(q.tag[0].toUpperCase() + q.tag.slice(1))}${over(S.meals[q.id])}</p><p>${esc(q.does)}</p>${
          q.id === 'moon' && S.moons
            ? `<p class="soft">You have also put it back and eaten it again${S.moons > 1 ? ` ${fmt(S.moons)} times` : ''}. That was still possible then. Each time counts 50% more flies: ${times(Math.pow(1.5, S.moons))}.</p>`
            : ''
        }</div>`
      );
      moonFace(n.firstChild, q.id, 84, 66, 27);
      return n;
    });
    if (g.upNext()) {
      const q = g.meal(),
        n = el('article', 'leaf small meal blank next', `<canvas></canvas><div><h3>${q ? esc(q.name) : 'Not yet'}</h3><p class="way"></p></div>`);
      moonFace(n.firstChild, q ? q.id : 'moon', 84, 66, 27);
      shadow(n.firstChild);
      out.push(n);
    }
    box.replaceChildren(el('h2', '', 'In your stomach <small>and it stays there, in every life</small>'), ...out);
    nextMeal();
  }
  // How far there is still to go. This changes all the time, and the rest does not.
  function nextMeal() {
    const p = $('#myMeals .next .way');
    if (!p) return;
    const q = g.meal(),
      ready = g.isReady();
    set(
      p,
      !q
        ? S.course && g.dark()
          ? 'There is nobody left up there. A hundred golden toads would like to become one.'
          : 'There is nobody up there at the moment.'
        : ready
          ? 'It can be eaten now.'
          : D.reach < g.moonM()
            ? `${dist(g.moonM())} away. Your tongue is ${dist(D.reach)} long.${round('It')}`
            : `You can reach it. It takes ${say(g.moonW() - S.run.made)} more flies to pull it out${g.coming() ? ', and fewer every minute' : ''}.`
    );
  }
  function youPage(force) {
    const me = g.rares.of(S.me), // or somebody there is only one of
      key = [D.warts, S.worn, D.hatSlots, Object.keys(S.hats).length, S.body, S.pond, S.life.eclipses, S.me, me && me.m + !!S.name].join('|'),
      up = [S.life.eclipses, S.moons, S.galaxy, (g.meal() || {}).id, S.flags.adrift].join();
    if (up !== sig.meals || force) {
      sig.meals = up;
      mealsBox($('#myMeals'));
    } else nextMeal();
    if (key !== sig.you || force) {
      sig.you = key;
      if (document.activeElement !== $('#myName')) $('#myName').value = S.name;
      $('#myName').placeholder = me ? me.m : 'A toad';
      $('#p-you .me').classList.toggle('one', !!me); // their names are long ones
      // its name is where yours would be, so it is only said again if you have one yourself
      $('#myBody').innerHTML = `${me && S.name ? `<b>${esc(me.m)}.</b> ` : ''}<b>${esc(me ? TE.rarepage.short(me) : S.body === 'you' ? 'A toad.' : X.BODY[S.body].name + '.')}</b> ${esc(X.BODY[S.body].rule)}`;
      $('#myBlood').innerHTML = me ? TE.rarepage.told(me) : '';
      TE.rarepage.ink($('#myBlood'));
      $('#myPond').innerHTML = `<b>${esc(X.POND[S.pond].name)}.</b> ${esc(X.POND[S.pond].rule)}`;
      const box = $('#hatBox');
      box.innerHTML = '';
      if (D.hatSlots || Object.keys(S.hats).length)
        box.append(
          el(
            'h2',
            '',
            `Hats <small>${D.hatSlots ? 'room for ' + ['none', 'one', 'two', 'three', 'four'][D.hatSlots] + '. Chosen in the egg, worn for life' : Object.keys(S.hats).every(h => X.HAT[h] && X.HAT[h].free) ? 'this one needs no room' : S.hats.propeller ? 'no room for them yet. The beanie needs none' : 'you have nowhere to put them yet'}</small>`
          ),
          hatPicker()
        );
      set($('#wartN'), D.warts ? `${D.warts} of ${X.ACH.length}, all flies +${D.warts}%` : 'none yet. You will be told.');
      const W = $('#warts');
      W.replaceChildren(
        ...X.ACH.map(a => {
          const on = S.ach[a.id],
            how = a.after && !S.ach[a.after] ? 'It does not say what for' : a.how, // that would be telling
            n = el('button', on ? 'on' : '', '<canvas></canvas>');
          icon(n.firstChild, 34, I().UI && I().UI.wart ? c => I().UI.wart(c, on) : null);
          n.setAttribute('aria-label', on ? a.name : how);
          n.onclick = () => {
            $('#wartSay').innerHTML = on ? `<b>${esc(a.name)}.</b> ${esc(a.how)}. <em>${esc(a.joke)}</em>` : `<b>Not yet.</b> ${esc(how)}.`;
          };
          return n;
        })
      );
    }
    const cv = $('#me'),
      w = Math.min(230, cv.parentNode.clientWidth * 0.42),
      low = Math.max(26, w * 0.2), // so much of the pad is below the middle of it
      h = Math.round(150 + low) + S.worn.length * 16,
      t = performance.now() / 1000;
    paint(cv, Math.round(w), h, c => {
      TE.backdrop.pad(c, w / 2, h - low, w * 0.46, null, { notch: -0.5 });
      const id = TE.variants.me() || S.body,
        f = TE.rarepage.frame(id), // both hands and both feet have to be in the picture
        cape = TE.names.caped(S.name),
        size = Math.min(104 * (FIT[kindOf(id)] || 1) * (id === 'you' ? 1 : 0.95) * TE.paperToads.room(id), Math.min((w / f.w) * 100, TE.paperToads.widest(kindOf(id), w, true)) / (cape ? TE.cape.broader(id) : 1)),
        pose = {
          look: { x: Math.sin(t * 0.7) * 0.5, y: -0.2 },
          blink: Math.sin(t * 1.3) > 0.985 ? 1 : 0,
          squash: Math.sin(t * 1.9) * 0.05,
          hats: S.worn,
          holds: TE.names.holds(S.name),
          cape,
          warts: D.warts,
          t,
          whole: true
        };
      TE.answers.portrait(c, cv, id, w / 2, h - Math.max(low - 2, (f.foot * size) / 100 + 2), size, pose); // it minds being poked, too
    });
    TE.rarepage.fits($('#myName')); // now that it is clear how much room there is next to it
  }

  /* ---------- the field guide ---------- */
  const PAGES = [
    ['toads', 'Toads'],
    ['odd', 'Odd flies'],
    ['pairs', 'Two at once'],
    ['rares', 'Rares'],
    ['giants', 'Giga frogs'],
    ['up', 'The way up'],
    ['cards', 'Postcards'],
    ['callers', 'Callers'],
    ['who', 'Who catches what'],
    ['sums', 'Numbers']
  ];
  function buildGuide() {
    const p = el('div', 'panel');
    p.id = 'p-guide';
    p.innerHTML = `<div class="chips" id="chips">${PAGES.map(q => `<button data-g="${q[0]}">${q[1]}</button>`).join('')}</div><div id="leaf"></div>`;
    p.querySelector('#chips').onclick = e => {
      const b = e.target.closest('button');
      if (b) {
        page = b.dataset.g;
        sig.guide = '';
        drawGuide(true);
        p.scrollTop = 0;
      }
    };
    return p;
  }
  function drawGuide(force) {
    const key =
      page +
      [
        Object.keys(S.met).length,
        g.kinds(),
        Object.keys(S.marks).length,
        S.cards.length,
        S.golden > 0 || S.gild.lv > 0,
        D.share,
        TE.guests ? TE.guests.key() : '',
        TE.pairs ? TE.pairs.key() : '',
        TE.album.key(),
        TE.letters ? TE.letters.key() : ''
      ].join();
    $('#chips [data-g=callers]').hidden = !(TE.guests && TE.guests.any());
    $('#chips [data-g=pairs]').hidden = !(TE.pairs && TE.pairs.any());
    $('#chips [data-g=rares]').hidden = !TE.album.any();
    $('#chips [data-g=giants]').hidden = !TE.album.huge();
    $('#chips [data-g=who]').hidden = !(D.income > 0);
    if (page === 'who' && !force && $('#leaf .tally')) return TE.why.live();
    if (page !== 'sums' && key === sig.guide && !force) return;
    sig.guide = key;
    const C = $('#chips');
    for (const b of C.children) {
      b.setAttribute('aria-pressed', b.dataset.g === page);
      const x = b.offsetLeft - C.offsetLeft - C.scrollLeft; // on a phone they do not all fit
      if (b.dataset.g === page && (x < 0 || x + b.offsetWidth > C.clientWidth)) C.scrollLeft += x - (C.clientWidth - b.offsetWidth) / 2;
    }
    const L = $('#leaf');
    if (page === 'sums' && L.firstChild && L.firstChild.tagName === 'DL' && !force) {
      sums(L.firstChild);
      return;
    }
    L.innerHTML = '';
    if (page === 'toads') {
      const part = D.share === X.SHARE ? 'a hundredth' : +(D.share * 100).toFixed(1) + '%';
      if (D.share) L.append(el('p', 'soft', `Every catch of yours also brings ${part} of what the pond makes in a second.`));
      if (S.life.kings || S.run.king)
        L.append(el('p', 'soft', `Late in every life the frogs want a king, and from the second life on, if there is time, a queen as well. If the two are of the same kind: all flies +${Math.round((X.COUPLE - 1) * 100)}%.`));
      for (const q of ALL) {
        const met = S.met[q.id],
          n = el(
            'article',
            'leaf' + (met ? '' : ' blank'),
            `<canvas></canvas><div><h3>${met ? esc(q.name) : 'Not met yet'}</h3>${met ? `<i>${esc(q.latin)}</i><p class="rule">${esc(ruleOf(q.id))}</p><p>${esc(q.fact)}</p><p class="soft">${esc(q.more)}</p>` : ''}</div>`
          );
        face(n.firstChild, q.id, 96, 84);
        if (!met) shadow(n.firstChild);
        L.append(n);
      }
      L.append(goldLeaf());
    } else if (page === 'odd') {
      L.append(el('p', 'soft', 'Nearly all of these are real names. Two words, and it is a true fly. One word, and it is an impostor.'));
      for (const q of X.SPECIALS) {
        const k = S.book[q.id],
          n = el(
            'article',
            'leaf small' + (k ? '' : ' blank'),
            `<canvas></canvas><div><h3>${k ? esc(q.name) + ` <small>${fmt(k)} caught</small>` : 'Not caught yet'}</h3>${k ? `<p>${esc(q.text)}</p><p class="soft">${esc(q.joke)}</p>` : ''}</div>`
          );
        odd(n.firstChild, 64, q.id);
        if (!k) shadow(n.firstChild);
        L.append(n);
      }
    } else if (page === 'pairs') {
      TE.pairs.page(L);
    } else if (page === 'rares' || page === 'giants') {
      TE.album[page](L);
    } else if (page === 'up') {
      const list = X.MARKS.concat(S.life.eclipses ? X.FAR.concat(X.BEYOND) : []),
        past = list.filter(m => S.marks[m.id]);
      L.append(
        el(
          'p',
          'soft',
          past.length ? 'What you have licked so far, and what is left there. The plaques are all true.' : 'You have not licked anything yet.'
        )
      );
      for (const m of past.reverse()) {
        const n = el(
          'article',
          'leaf small',
          `<canvas></canvas><div><h3>${esc(m.name)} <small>${dist(m.m)}</small></h3>${m.does ? `<p>${esc(m.does)}</p>` : ''}${m.plaque ? `<p class="plaque">${esc(m.plaque)}</p>` : ''}</div>`
        );
        mark(n.firstChild, 64, m.id);
        L.append(n);
      }
    } else if (page === 'cards') {
      if (!S.cards.length) L.append(el('p', 'soft', 'Nobody has written to you. You are a toad.'));
      else if (S.flags.flyEaten && !S.hats.fly) L.append(el('p', 'soft', 'Nobody has written for a while.'));
      for (const id of S.cards.slice().reverse()) {
        L.append(postcard(id));
        const u = TE.letters && TE.letters.under(id);
        if (u) L.append(u);
      }
    } else if (page === 'who') {
      TE.why.page(L);
    } else if (page === 'callers') {
      TE.guests.page(L);
    } else {
      const d = el('dl', 'sums');
      L.append(d);
      sums(d);
    }
  }
  // The last page about toads. It is blank until the first Moon has been eaten. What they do and what a hundred of them can do is in the shop.
  function goldLeaf() {
    const has = S.golden > 0 || S.gild.lv > 0,
      n = el('article', 'leaf gold' + (has ? '' : ' blank'), '<canvas></canvas><div><h3></h3></div>'),
      at = n.lastChild;
    if (!has) {
      paint(n.firstChild, 96, 84, () => {});
      at.append(el('p', 'soft', 'This page has been left blank.'));
      return n;
    }
    face(n.firstChild, 'golden', 96, 84);
    at.firstChild.textContent = 'Golden toad';
    at.append(
      el('i', '', 'Incilius periglenes'),
      el('p', 'rule', `All flies ${gilt(1)} for each of them, for good, in every life.`),
      el('p', '', 'In 1987 somebody counted about fifteen hundred of them, in a cloud forest in Costa Rica. On 15 May 1989 there was one, by himself. Nobody has seen one since.'),
      el('p', 'soft', 'They come with whatever you eat out of the sky. You will find them in the shop, above the other toads.')
    );
    return n;
  }
  function postcard(card) {
    const id = TE.letters ? TE.letters.place(card) : card,
      q = TE.text.CARDS.find(c => c.at === id),
      n = el(
        'article',
        'card',
        `<canvas></canvas><div><p>Dear ${esc(S.name || 'toad')},</p><p>${esc((TE.letters && TE.letters.text(card)) || (q ? q.text : ''))}</p><p>The fly</p></div>`
      );
    paint(n.firstChild, 150, 128, c => {
      const s = c.createLinearGradient(0, 0, 0, 128),
        sp = ['jump', 'space', 'station', 'moonwide', 'earth', 'geo', 'half', 'moon'].includes(id);
      s.addColorStop(0, sp ? '#14323f' : '#7cc6cb');
      s.addColorStop(1, sp ? '#2d6a72' : '#f6e8b8');
      c.fillStyle = s;
      c.fillRect(0, 0, 150, 128);
      TE.paperPage.sky(c, 150, 128, sp);
      if (TE.props && TE.props.MARKS[id]) TE.props.drawMark(c, id, 72, 70, 92, 0.3);
      if (id === 'nose') {
        if (!TE.paperToads.card(c, TE.variants.me() || S.body, 78, 73, S.worn)) drawToad(c, TE.variants.me() || S.body, 75, 176, 150 * (FIT[S.body] || 1), { look: { x: 0, y: 0.5 }, hats: S.worn }, 2);
        TE.scene.drawBent(c, 78, 73, 30, 0.2, 0, true);
      } else TE.scene.drawBent(c, 92, 28, 28, 0.2, 0.1, true); // on a phone there is only room for the middle of the picture
    });
    return n;
  }
  function sums(d) {
    const L = S.life,
      rows = [
        ['Flies eaten in this life', fmt(S.run.made)],
        ['Flies ever eaten', fmt(L.made)],
        ['Caught by your own tongue', fmt(L.caught)],
        ['While they were sitting still', fmt(L.settled)],
        ['Longest tongue', dist(Math.max(L.best, D.reach))],
        ['Longest streak', fmt(L.bestStreak)],
        ['Best second', fmt(L.peak)],
        ['Lives', fmt(L.metas + 1)],
        ['Quickest life', L.fastest ? span(L.fastest) : 'none finished'],
        ['This life so far', span(S.run.secs)],
        ['Spawn ever laid', fmt(S.laid)],
        ['Odd flies', fmt(L.specials)],
        ['Off the wall', fmt(L.wall)],
        ['Big Croaks', fmt(L.croaks)],
        ['Climbed out of her back', fmt(L.births)],
        ...[
          ['Boxes opened', L.boxes],
          ['Eggs of rares hatched', L.hatched],
          ['Rares let go', L.freed],
          ['Giga frogs', L.gigas],
          ['Abilities used', L.casts]
        ]
          .filter(r => r[1])
          .map(r => [r[0], fmt(r[1])]),
        ['Toads petted', fmt(L.pets)],
        [L.eclipses ? 'Tries at whatever was up there' : 'Tries at the Moon', fmt(L.moonTaps)],
        ...(L.eclipses ? [['Large things eaten', fmt(L.eclipses)]] : []),
        ['Time spent here', span(L.secs)],
        ['Time spent elsewhere', span(L.away)]
      ]; // Where the multiplier comes from, for those who like to know.
    // What was eaten out of the sky is among the things that count for all flies, but it has a line of its own. The old Moons are another: those that were put back.
    const eaten = X.MEALS.reduce((n, q) => n * q.fx.filter(f => f[0] === 'all').reduce((m, f) => m * f[2], 1) ** (S.meals[q.id] || 0), 1),
      again = Math.pow(1.5, S.moons);
    const by = times,
      why = [
        ['Stretches', D.stretchBonus],
        ['Landmarks passed in this life', D.markBonus],
        ['Spawn', D.spawnBonus],
        ['Warts', D.wartBonus],
        ['Axolotls', D.axoBonus],
        [S.gild.lv ? (S.golden ? 'Golden toads, and the giga golden frog' : 'The giga golden frog') : 'Golden toads', D.goldenBonus],
        ['What is in your stomach', (eaten * D.moonBonus) / again],
        ['The Moons you ate when she could still be put back', again],
        [`Touching ${(g.meal() || X.MEALS[0]).the}`, D.touching ? 3 : 1],
        ['Everything else', D.x('all') / eaten]
      ]
        .filter(r => r[1] > 1.004 || r[1] < 0.996)
        .map(r => [r[0], by(r[1])]);
    // Whoever is in charge does not make all flies worth more, but only their own kind.
    const R = g.rares,
      low = id => X.TOAD[id].many.replace(/^(?!Surinam)./, c => c.toLowerCase()),
      led = R.led().flatMap(r => {
        const k = R.leads(r) * D.x('lead.power');
        return [[r.k, k], ...(r.w ? [[r.w, 1 + (k - 1) / 2]] : [])].map(([id, k]) => [`${esc(r.m)} is in charge of the ${low(id)}`, by(k)]);
      }),
      giga = D.perSecAll > 0 ? X.TOADS.reduce((n, q) => n + D.toad[q.id].giga, 0) / D.perSecAll : 0;
    if (R.active().length) led.push(['With everybody in charge the pond makes', muchMore(TE.album.worth())]);
    if (giga > 0) led.push(['What the giga frogs catch', Math.max(1, Math.round(giga * 100)) + '% of the pond']);
    const now = [
      [
        D.night ? 'It is night, so toads catch' : 'It is day, so your own catches are worth',
        '+' + (D.night ? Math.round(25 * D.x('night.power')) : 25) + '%'
      ]
    ];
    if (D.raining) now.push(['It is raining, so toads catch', '+' + Math.round(50 * D.x('rain.power')) + '%']);
    // What is bought by itself, and where to stop it. While you are saving up for something, nothing is.
    const buys = [['toads', 'toads'], ['stretch', 'stretches'], ['up', 'improvements']].filter(q => D.add('auto.' + q[0]) > 0);
    if (buys.length) {
      const on = buys.filter(q => (g.buying ? g.buying(q[0]) : S.auto[q[0]] !== 0)).map(q => q[1]);
      const where = `(the switch is ${g.buying ? 'at the top of the shop' : 'in the settings'})`;
      now.push([`Bought by itself${S.save && on.length ? ', once you have what you are saving up for' : ' ' + where}`, on.join(', ') || 'nothing']);
    }
    const put = l => l.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join(''),
      h =
        put(rows) +
        (why.length ? '<dt class="head">What makes all flies worth more</dt><dd class="head"></dd>' + put(why) : '') +
        (led.length ? '<dt class="head">What the rares and the giga frogs do</dt><dd class="head"></dd>' + put(led) : '') +
        '<dt class="head">Just now</dt><dd class="head"></dd>' +
        put(now);
    if (d._h !== h) {
      d._h = h;
      d.innerHTML = h;
    }
  }

  /* ---------- the climb, up the side of the pond ---------- */
  function drawClimb() {
    if (TE.moments.still > 0) return; // your tongue is on it
    const C = $('#climb'),
      on = !!(S.flags.bent || S.life.metas) && !S.flags.egg;
    flag(C, 'on', on);
    if (TE.scene.lane !== on) {
      TE.scene.lane = on;
      TE.scene.resize();
    }
    if (!on) return;
    const end = farthest(), // the one that hangs up there is where the ladder ends for now, as long as one cannot get past it
      L = g.ladder.filter(m => m.m < end),
      i = S.run.marks,
      list = [];
    if (i > 0 && L[i - 1]) list.push([L[i - 1], 0.86]);
    const slots = C.clientHeight < 190 ? [0.3] : C.clientHeight < 330 ? [0.3, 0.1] : [0.36, 0.22, 0.1];
    slots.forEach((y, k) => {
      if (L[i + k]) list.push([L[i + k], y]);
    });
    const sits = L[i] && !L[i].fly ? L[i + 1] : L[i], // it waits on the next one, but not on your own face, and not before it has got there
      key = list.map(q => q[0].id).join() + C.clientHeight + !!TE.chase.now;
    if (key !== sig.climb) {
      if (sig.climb) name();
      sig.climb = key;
      const old = {};
      for (const n of [...C.querySelectorAll('.stop')]) old[n.dataset.id] = n;
      const keep = new Set();
      if (!C.firstChild) {
        C.append(el('span', 'rope'), el('span', 'lickup'));
      }
      list.forEach(([m, y], k) => {
        let n = old[m.id];
        if (!n) {
          n = el('span', 'stop', '<canvas></canvas><b></b>');
          n.dataset.id = m.id;
          n.style.top = '-12%';
          mark(n.firstChild, 34, m.id);
          C.append(n);
          n.offsetTop;
        }
        keep.add(m.id);
        n.style.top = y * 100 + '%';
        const next = m === L[i];
        n.className = 'stop' + (next ? ' next' : '');
        n.lastChild.textContent = next ? `${m.name}, ${dist(m.m)}` : '';
        mark(n.firstChild, 34, m.id);
        if (m === sits && !S.life.eclipses && !TE.chase.now) {
          const fly = cv => TE.scene.drawBent(cv.getContext('2d'), 25, 9, 19, 0.1, 0.2, true);
          fly(n.firstChild);
          n.firstChild.post = fly;
        }
      });
      for (const id in old)
        if (!keep.has(id)) {
          const n = old[id];
          n.style.top = '112%';
          setTimeout(() => n.remove(), 700);
        }
    }
    const nx = L[i] ? L[i].m : end < Infinity ? end : D.reach,
      pv = i > 0 && L[i - 1] ? L[i - 1].m : X.STRETCH.start * 0.9,
      k = nx > pv ? clamp(Math.log(D.reach / pv) / Math.log(nx / pv), 0, 1) : 1,
      from = i > 0 ? 0.86 : 1,
      to = L[i] ? slots[0] : 0.06;
    C.tall = (1 - (from + (to - from) * k)) * 100;
    if (!TE.moments.up) prop(C.querySelector('.lickup'), '--h', C.tall.toFixed(1) + '%'); // or else your tongue takes it up
  }

  // On a wide screen the name of what is next is put away again after a moment: it lies across the best part of the sky.
  let named = 0;
  function name(secs = 4) {
    const C = $('#climb');
    C.classList.add('tell');
    clearTimeout(named);
    named = setTimeout(() => C.classList.remove('tell'), secs * 1000);
  }

  /* ---------- over the water ---------- */
  // What the one up there is up to, and what comes of it (data.js, ACTS and, for whoever comes after the Moon, MEALS).
  const actName = id => {
    const q = g.meal(),
      moon = !q || q.id === 'moon',
      of = X.ACT[id].fx.reduce((o, [k, op, v]) => ({ ...o, [k]: op === 'x' ? v : 0 }), {});
    if (id === 'off') return `${moon ? 'Dark Moon' : q.name + ' with the light off'}: toads +${Math.round((of.pond - 1) * 100)}%`;
    if (id === 'lamp') return `${moon ? 'Lamp Moon' : q.name + ' as a lamp'}: all flies ×${fmt(of.all)}`;
    if (id === 'back') return `${moon ? 'Moon' : q.name} turned away: Croak ${fmt(of['croak.speed'])}× as often`;
    return moon ? 'The Moon' : q.name;
  };
  let buffKey = '',
    measured = 0, // when to look again at how much sky the counter takes up
    slips = null; // and those below it

  // The count. It runs to where it is going instead of jumping there, and drains when you pay. Small numbers are exact, because
  // you are counting along. What is still in your mouth, or still on its way here, has been counted but is not shown yet.
  const RUN = 13,
    DRAIN = 9;
  let shown = 0,
    rate = 0, // the line under it
    pace = RUN,
    mouth = 0, // caught by hand, not swallowed
    mouthT = 0,
    jolt = 0, // how far out of shape it is
    joltV = 0,
    gold = 0,
    half = false,
    loose = true; // it has changed its length, see fit()
  const road = new Set(); // big sums on their way, see travel()
  function roll(dt) {
    if ((TE.finale && TE.finale.on) || !g) return;
    if (mouth && (mouthT += dt) > 0.7) mouth = 0; // whatever has become of that tongue
    let wait = mouth + (TE.scene.due || 0); // due: what the Croak has won, and is still telling everybody about (powers.js)
    for (const q of road) {
      if ((q.t -= dt) < 0) arrive(q, q.n);
      else wait += q.n;
    }
    // What is still on its way holds the count back, but nothing ever takes it down except paying for something.
    const to = Math.max(Math.min(shown, S.flies), S.flies - wait),
      gap = to - shown;
    if (Math.abs(gap) < 0.6 || S.flies < 100 || Math.abs(gap) < to * 1e-9) shown = to;
    else shown += gap * (1 - Math.exp(-dt * (gap < 0 ? DRAIN : pace)));
    pace += (RUN - pace) * Math.min(1, dt * 0.6);
    const more = D.income - rate;
    if (S.flags.egg) rate = 0; // an egg has nothing a second, and that from the first second, whatever your rares would do for you
    else if (Math.abs(more) < Math.max(0.04, D.income * 0.004)) rate = D.income;
    else rate += more * (1 - Math.exp(-dt * 6));
    flag($('#rate'), 'up', more > D.income * 0.02);
    if (jolt || joltV) {
      for (let i = 0, h = Math.min(dt, 0.05) / 3; i < 3; i++) {
        joltV -= (jolt * 1900 + joltV * 46) * h;
        jolt += joltV * h;
      }
      if (Math.abs(jolt) < 0.004 && Math.abs(joltV) < 0.4) jolt = joltV = 0;
      $('#count').style.transform = jolt ? `scale(${(1 + jolt * 0.09).toFixed(3)},${(1 + jolt * 0.13).toFixed(3)})` : '';
    }
    if (gold > 0 && (gold -= dt) <= 0) flag($('#count'), 'rich', false);
    if (TE.scene.slow && (half = !half)) return;
    number();
  }
  // Something has just been counted. k: how hard, 1 for a fly you have swallowed yourself. It tops the jolt up and never adds to it.
  function bump(k = 0.45) {
    if (!still()) joltV = Math.max(joltV, 81 * k * (1 - 0.6 * clamp(jolt / k, 0, 1)));
  }
  const form = t => t.replace(/\d/g, '0');
  function number() {
    const n = Math.floor(shown + 1e-6),
      w = words(n, true),
      N = $('#flies'),
      was = N._t || '';
    if (was !== w[0]) {
      if (form(was) !== form(w[0])) {
        N.innerHTML = [...w[0]].map(c => (c >= '0' && c <= '9' ? `<i>${c}</i>` : `<u>${c}</u>`)).join('');
        loose = true;
      } else
        for (let i = 0; i < was.length; i++)
          if (was[i] !== w[0][i]) N.childNodes[i].firstChild.data = w[0][i];
      N._t = w[0];
    }
    const u = (w[1] ? w[1] + ' ' : '') + (n === 1 ? 'fly' : 'flies');
    if ($('#unit')._t !== u) {
      loose = true;
      set($('#unit'), u);
      TE.paperPage.unit($('#unit'), u);
    }
    if (loose) fit();
    const r = rank(n);
    if (r > (S.life.word || 0)) newWord(r);
    // from the first toad on it is always there. An egg, or somebody at the start of another life, has 0 a second
    set($('#rate'), (D.income >= 0.05 || S.life.metas > 0) && S.life.caught > 5 ? `${fmt(rate)} a second` : '');
  }
  // On a narrow phone the long ones have to breathe in, so as not to end up behind the buttons.
  function fit() {
    loose = false;
    measured = 0;
    const C = $('#count'),
      a = $('#flies'),
      z = $('#unit');
    prop(C, '--fit', 1);
    const room = $('#corner').getBoundingClientRect().left - $('#hud').getBoundingClientRect().left - 10,
      long = z.offsetLeft + z.offsetWidth - a.offsetLeft;
    if (room > 60 && long > room) prop(C, '--fit', Math.max(0.6, room / long).toFixed(3));
  }
  // The first time ever that there is a new word for it, it rolls into place, and you look up.
  function newWord(r) {
    S.life.word = r;
    const V = TE.scene,
      a = $('#flies').getBoundingClientRect(),
      z = V.cv.getBoundingClientRect();
    V.hero.awe = { x: a.left - z.left + a.width / 2, y: a.top - z.top + a.height / 2, from: V.t, until: V.t + 1.9 };
    if (!still()) V.hero.sqv = -6;
    shine(1.9);
    TE.audio.sfx('arrive');
    if (still()) return;
    const cells = [...$('#flies').children],
      go = (n, i) =>
        n.animate([{ transform: 'none' }, { transform: 'translateY(-.34em) scale(1.12)' }, { transform: 'none' }], {
          duration: 340,
          delay: i * 42,
          easing: 'cubic-bezier(.3,1.3,.5,1)'
        }); // each of them hops, and can be read all the time
    cells.reverse().forEach((n, i) => go(n, i + (r > 2 ? 3 : 0)));
    if (r > 2) go($('#unit'), 0);
  }
  function shine(secs) {
    gold = Math.max(gold, secs);
    flag($('#count'), 'rich', true);
  }

  // Something large has been won. It was paid at once, as everything is, but it says so where it happened, and the count does not
  // know about it until it has travelled there. n: how many (already paid). x, y: where, in the pond's own pixels.
  // o: size and col of the number, wait: how long it hangs there first (seconds), up: how far it drifts meanwhile (a share of U),
  // text: if it should say something other than +n, bare: if you have shown the number yourself and only want the flies.
  const travel = (n, x, y, o) => owe(n)(x, y, o);
  // The same, for something that is paid now and only said later. The count starts waiting now, or it would run on ahead and have to
  // come all the way back. You are given the way to say it: x, y and o as above, or nothing at all if there is nothing to be said.
  function owe(n) {
    const q = { n, all: n, t: 6 }; // it always gets there in the end
    if (n > 0) road.add(q);
    return (x, y, o = {}) => {
      if (!road.has(q)) return;
      const many = Math.min(n, clamp(Math.round(4 + 2.6 * Math.log2(1 + n / Math.max(1, g.seconds(4)))), 5, 16)), // one fly is one fly
        land = (k, first) => arrive(q, k, first);
      if (x === undefined || !TE.moments.stream(x, y, many, { text: '+' + fmt(n), ...o, sum: n, land })) road.delete(q);
    };
  }
  const LARGE = 6; // how many seconds of the pond's own work something has to be worth before anything turns gold
  // k: how much of it has got here. The number itself comes first, and weighs more than all the flies behind it.
  function arrive(q, k, first) {
    pace = Math.min(pace, q.pace || 6);
    const plain = q.all < g.seconds(LARGE);
    bump(!first ? 0.4 : plain ? 1.2 : 1.7);
    if (!plain) shine(0.7);
    q.n -= k;
    if (q.n < 0.5 + (q.all || 0) * 1e-6 || q.t < 0) road.delete(q);
  }
  function drawHud() {
    if (tick > measured) {
      measured = tick + 40;
      const r = document.createRange();
      r.selectNodeContents($('#count'));
      const a = r.getBoundingClientRect(),
        z = $('#pond').getBoundingClientRect(),
        low = $('#rate').textContent ? $('#rate').getBoundingClientRect().bottom : a.bottom;
      TE.scene.hudW = Math.min(a.right - z.left, z.width * 0.8);
      TE.scene.hudH = low - z.top;
      const l = TE.paperPage.on ? [...$('#buffs').children].map(n => n.getBoundingClientRect()) : [];
      slips = l.length ? { w: Math.max(...l.map(r => r.right)) - z.left, h: Math.max(...l.map(r => r.bottom)) - z.top } : null;
      const f = TE.paperPage.on && $('#climb .far'),
        t = f && f.getBoundingClientRect();
      TE.scene.tag = t && t.width && getComputedStyle(f).visibility === 'visible' ? [t.left - z.left, t.top - z.top, t.right - z.left, t.bottom - z.top] : null;
    }
    const said = TE.scene.telling - TE.scene.t; // an act has just said what it was worth, and that is to be read first (paper-page.js)
    flag($('#pond'), 'telling', said > 0 && said < 3);
    TE.scene.slips = innerWidth < 980 && /\b(acting|telling|croaking|reaching)\b/.test($('#pond').className) ? null : slips; // on a narrow pond they step aside (style.css)
    flag($('#pond'), 'handful', !!TE.scene.carry || TE.scene.says.length > 0);
    const list = Object.keys(S.buffs)
      .map(b => ({ id: b, q: X.BUFF[b], left: S.buffs[b] }))
      .filter(b => b.q && !(b.q.by === 'ability' && TE.acts.speaking())); // the ability says so itself, while it goes on
    if (D.raining) list.push({ id: 'rain', q: { name: `${S.pond === 'frozen' ? 'Snow' : 'Rain'}: toads +${Math.round(50 * D.x('rain.power'))}%`, fly: '' }, left: D.x('always.rain') > 1 ? 0 : S.rain.left });
    // It is the largest thing that happens in a first life, and it ends. Where it never ends there is nothing to count.
    if (D.night && D.total > 0 && D.x('always.night') === 1)
      list.push({
        id: 'night',
        q: { name: `Night: toads +${Math.round(25 * D.x('night.power'))}%${S.toads.redeye && innerWidth >= 640 ? `, tree frogs ×${+(3 * D.x('redeye.night')).toFixed(1)}` : ''}`, fly: '' },
        left: (0.96 - S.time) * X.DAY * D.x('night.len')
      });
    if (S.act.left > 0) list.push({ id: 'act', q: { name: X.ACT[S.act.id] ? actName(S.act.id) : 'The Moon', fly: '' }, left: S.act.left });
    const k = list.map(b => b.id).join();
    if (k !== buffKey) {
      buffKey = k;
      measured = 0;
      // whoever was here already stays: their words have been read, and have folded themselves away (style.css)
      const old = {};
      for (const n of $('#buffs').children) old[n.dataset.b] = n;
      $('#buffs').replaceChildren(
        ...list.map(b => {
          if (old[b.id]) return old[b.id];
          const n = el('li', '', `${b.q.fly ? '<canvas></canvas>' : ''}<span>${b.q.fly ? esc(b.q.name) : esc(b.q.name).replace(/:.*/, '<span>$&</span>')}</span> <b></b>`);
          n.dataset.b = b.id;
          n._since = tick;
          if (b.q.fly) odd(n.firstChild, 28, b.q.fly);
          return n;
        })
      );
    }
    list.forEach((b, i) => {
      const n = $('#buffs').children[i];
      set(n.lastChild, b.left > 0 && b.left < 1e4 ? Math.ceil(b.left) + ' s' : '');
      flag(n, 'read', tick - n._since > 38);
    });
    flag($('#btnStretch'), 'on', !!(S.flags.bent || S.life.metas) && !S.flags.egg && !S.flags.adrift && D.reach < farthest());
    const cb = $('#btnCroak'),
      on = D.canCroak && !S.flags.egg;
    flag(cb, 'on', on);
    if (on) {
      const r = S.croak > 0 ? 1 - S.croak / D.croakCool : 1,
        q = Math.round(r * 40);
      if (cb._q !== q || (r === 1 && tick % 4 === 0)) {
        cb._q = q;
        // the same hand paints all of them (strip.js)
        paint(cb.firstChild, 72, 72, c => {
          if (TE.paperPage.croak(c, r, S.body)) return;
          c.translate(36, 36);
          TE.strip.dial(c, 34, { k: r, art: c => I().UI.croak(c, r === 1 ? 0.82 + Math.sin(performance.now() / 260) * 0.18 : r * 0.5, 0) });
        });
      }
    }
  }

  // In ancient Egypt the sign for a hundred thousand was one tadpole.
  function tadpole() {
    const n = $('#count'),
      cv = el('canvas', 'tad'),
      room = $('#corner').getBoundingClientRect().left - n.getBoundingClientRect().right - 16,
      k = Math.min(1, n.offsetHeight / 46, Math.max(0.4, room / 64)); // as large as there is room for
    n.append(cv);
    paint(cv, Math.round(64 * k), Math.round(46 * k), c => {
      c.scale(k, k);
      c.translate(24, 23);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(6, 2);
      c.quadraticCurveTo(22, -12, 36, 4);
      c.lineWidth = 9;
      c.strokeStyle = '#33401a';
      c.stroke();
      c.lineWidth = 5;
      c.strokeStyle = '#93a544';
      c.stroke();
      c.beginPath();
      c.ellipse(0, 1, 18, 14, 0, 0, 7);
      c.fillStyle = '#93a544';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = '#33401a';
      c.stroke();
      for (const y of [-6, 5]) {
        c.beginPath();
        c.arc(-8, y, 3, 0, 7);
        c.fillStyle = '#33401a';
        c.fill();
      }
    });
    setTimeout(() => cv.remove(), 6500);
  }

  /* ---------- tabs ---------- */
  const TABS = [
    ['pond', 'Pond', () => true],
    ['rares', 'Rares', () => TE.rarepage.when()],
    ['genes', 'Genes', () => S.life.metas > 0 || S.run.made >= X.META_AT * 0.04],
    ['you', 'You', () => D.warts > 0 || S.life.metas > 0],
    ['guide', 'Guide', () => g.kinds() > 0 || S.life.metas > 0 || Object.keys(S.marks).length > 0]
  ];
  function tabs() {
    const vis = TABS.filter(t => t[2]()),
      key = vis.map(t => t[0]).join();
    if (key !== sig.tabs) {
      const had = sig.tabs;
      sig.tabs = key;
      const T = $('#tabs');
      T.replaceChildren(
        ...vis.map(t => {
          const n = el('button', had && !had.includes(t[0]) ? 'new' : '', t[1]);
          n.dataset.tab = t[0];
          n.setAttribute('role', 'tab');
          n.setAttribute('aria-selected', tab === t[0]);
          return n;
        })
      );
      T.classList.toggle('one', vis.length < 2);
      sig.fit = '';
    }
    flag($('#tabs [data-tab=pond]'), 'new', (TE.court.waiting() && (tab !== 'pond' || TE.court.unseen())) || (tab !== 'pond' && goldNews()));
    const b = $('#tabs [data-tab=genes]'),
      r = $('#tabs [data-tab=rares]');
    if (b) {
      if (!b.lastElementChild) b.append(el('i'));
      set(b.lastElementChild, D.canMeta ? '+' + fmt(D.spawnNow) : S.life.metas ? '' : Math.floor(g.ripe() * 100) + '%'); // how far the first life has come
    }
    if (r) flag(r, 'new', tab !== 'rares' && TE.rarepage.news());
    fitTabs(key, b ? b.textContent : '');
    if (b)
      flag(
        b,
        'new',
        tab !== 'genes' &&
          (S.life.metas === 0
            ? D.canMeta
            : D.spawnNow >= S.laid * 0.5 || X.GENES.some(q => (S.genes[q.id] || 0) < (q.max || 1) && g.geneOpen(q) && S.spawn >= g.geneCost(q)))
      );
  }
  // All of them have to be on it, however narrow the bank is: they move up first, and then they get smaller (rares.css). The number on one of
  // them keeps growing, and for that nobody has to move back again first.
  function fitTabs(key, text) {
    if (key + text.length === sig.fit && text === sig.fitted) return;
    const T = $('#tabs');
    let i = key + text.length === sig.fit ? +T.dataset.fit : 0;
    sig.fit = key + text.length;
    sig.fitted = text;
    for (; i < 4; i++) {
      T.dataset.fit = i;
      if (T.scrollWidth <= T.clientWidth) break;
    }
  }
  let fresh = '';
  // Something new in the Guide: a dot on the tab, and it opens at that page.
  function news(p) {
    const b = $('#tabs [data-tab=guide]');
    if (!b || tab === 'guide') return;
    fresh = p;
    b.classList.add('new');
  }
  function show(id) {
    const gold = id === 'pond' && tab !== id && goldNews(); // and the shop opens at the golden toads, if that is what the dot was about
    tab = id;
    if (id === 'guide' && fresh) {
      page = fresh;
      fresh = '';
    }
    for (const p of $('#panels').children) p.hidden = p.id !== 'p-' + id;
    for (const b of $('#tabs').children) {
      b.setAttribute('aria-selected', b.dataset.tab === id);
      if (b.dataset.tab === id) (b.classList.remove('new'), (b._new = false));
    }
    sig.genes = sig.you = sig.guide = '';
    $('#bank').dataset.tab = id;
    if (id === 'rares') TE.rarepage.turn(); // it opens where the news is, like the Guide
    refresh(true);
    if (gold && $('#toads .goldrow')) $('#toads .goldrow').parentNode.scrollIntoView({ block: 'center' });
  }
  const DRAW = {
    pond: drawShop,
    rares: force => TE.rarepage.draw(force),
    genes: drawGenes,
    you: drawYou,
    guide: force => keep($('#p-guide'), () => drawGuide(force)),
    egg: () => {
      drawEgg();
      drawGenes();
    }
  };
  function refresh(force) {
    const alone = document.documentElement.classList.contains('reading'); // the Guide, opened on the title
    if (!g || ($('#game').dataset.stage !== '2' && !alone)) return;
    if (!S.flags.egg && !alone) {
      tabs();
      drawStretch();
    }
    DRAW[tab](force);
  }

  /* ---------- buying: tap for one, hold for more ---------- */
  let allIdeas = false,
    gap = 0, // how long the rest of the list waits before it closes up
    sliding = 0; // until when it is doing so
  const still = () => TE.scene.calm || !document.body.animate;
  // Whatever is left in a list closes up instead of jumping. change: what is about to happen to it.
  function slide(list, change, wait = 0) {
    const was = still() ? [] : list.map(n => [n, n.getBoundingClientRect()]);
    change();
    for (const [n] of was) if (n._slide) n._slide.cancel();
    for (const [n, a] of was) {
      const b = n.getBoundingClientRect(),
        x = a.left - b.left,
        y = a.top - b.top;
      if (!a.width || !b.width || Math.abs(x) + Math.abs(y) < 1) continue;
      n._slide = n.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], {
        duration: 170,
        delay: wait,
        fill: 'backwards',
        easing: 'cubic-bezier(.25,.9,.35,1)'
      });
      sliding = performance.now() + wait + 170;
    }
  }
  // While it does, a press is meant for whatever is on its way to that place, so nobody has to wait for a list.
  function aimed(e) {
    const n = e.target.closest('.buy'),
      box = $('#ideas');
    if (!e.detail || performance.now() > sliding || !box.contains(e.target)) return n;
    const r = box.getBoundingClientRect(),
      x = e.clientX - r.left + box.scrollLeft,
      y = e.clientY - r.top + box.scrollTop;
    for (const q of box.children)
      if (q.dataset.id && x >= q.offsetLeft && x < q.offsetLeft + q.offsetWidth && y >= q.offsetTop && y < q.offsetTop + q.offsetHeight) return q.firstChild;
    return n;
  }
  // What an improvement does is not always all there to be read. On a phone there is room for two lines of it, beside the pond for one, and
  // with a mouse it is on a flap (style.css, .line). It opens when you press it and cannot pay for it, or press it for a little longer, or
  // point at it. It lies on top of whatever is underneath, and nothing moves.
  let opened = null;
  const flap = n => getComputedStyle(n.querySelector('.what')).position === 'absolute',
    cut = n => flap(n) || [n.querySelector('b'), n.querySelector('.what small')].some(t => t.scrollHeight > t.clientHeight + 8); // by a line. The letters alone stand out by a few pixels
  function unfold(n) {
    if (!n || n === opened || !n.matches('.idea') || !cut(n)) return;
    fold();
    const box = $('#ideas'),
      o = n.parentNode,
      h = o.offsetHeight;
    opened = n;
    o.style.height = h + 'px';
    o.classList.add('open');
    box.classList.add('grown');
    box.style.setProperty('--open', Math.max(0, n.offsetHeight - h) + 'px');
  }
  function fold() {
    if (!opened) return;
    const o = opened.parentNode;
    opened = null;
    $('#ideas').classList.remove('grown');
    o.classList.remove('open');
    o.style.height = '';
  }
  // A card that has been bought stays for a moment after the list has forgotten it, so that something can be taken off it.
  function ghost(n) {
    const box = $('#ideas'),
      c = el('div', 'idea can going' + ['taken', 'line'].map(k => (n.classList.contains(k) ? ' ' + k : '')).join(''), n.innerHTML),
      a = n.getBoundingClientRect(),
      b = box.getBoundingClientRect(),
      from = n.querySelector('canvas'),
      to = c.querySelector('canvas');
    to.width = from.width;
    to.height = from.height;
    to.getContext('2d').drawImage(from, 0, 0);
    c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, {
      left: a.left - b.left + box.scrollLeft + 'px',
      top: a.top - b.top + box.scrollTop + 'px',
      width: a.width + 'px',
      height: a.height + 'px'
    });
    box.style.minHeight = a.height + 'px';
    box.append(c);
    return c;
  }
  // hit: something has just been taken off it, so it gives first. A number: how quickly it goes.
  function leave(c, hit) {
    const box = $('#ideas'),
      off = () => {
        c.remove();
        if (!box.querySelector('.going')) box.style.minHeight = '';
      };
    if (!c.animate || !c.isConnected) return off();
    const here = { opacity: 1, transform: 'none' },
      out = { opacity: 0, transform: still() ? 'none' : 'scale(.96,.7)' };
    c.animate(hit === true ? [here, { ...FLAT, offset: 0.14 }, { ...here, offset: 0.36 }, out] : [here, out], {
      duration: hit === true ? 300 : hit || 140,
      fill: 'both'
    }).onfinish = off;
  }
  const FLAT = { transform: 'scale(1.03,.86)' },
    flat = n => still() || n.animate([{ transform: 'none' }, FLAT, { transform: 'none' }], { duration: 110, easing: 'ease-out' });
  const under = () => $('#autoBar').offsetHeight; // how much of the top of the shop lies under the bar
  // Where a picture will be once everything has stopped moving, or nothing if it is out of sight.
  function sight(pic) {
    const box = $('#ideas'),
      b = box.getBoundingClientRect(),
      P = $('#panels').getBoundingClientRect();
    let x = b.left - box.scrollLeft + pic.offsetWidth / 2,
      y = b.top - box.scrollTop + pic.offsetHeight / 2;
    for (let n = pic; n && n !== box; n = n.offsetParent) {
      x += n.offsetLeft; // by way of its card, if the card is on the move
      y += n.offsetTop;
    }
    return pic.offsetWidth && x > Math.max(P.left, b.left) && x < Math.min(P.right, b.right) && y > P.top + under() + 8 && y < P.bottom - 8 ? { x, y } : null;
  }

  // An improvement to you is food: your tongue comes out of the pond and takes the picture off its card. One to somebody else goes to
  // them by itself. Either way it is yours from the moment you press.
  const mine = u => u.who === 'you' || u.who === 'croak',
    // Is this the very first thing you have ever eaten off a card?
    firstBite = list => !S.life.metas && list.some(mine) && X.UPGRADES.filter(u => S.up[u.id] && mine(u)).length === list.filter(mine).length;
  function serve(n, u) {
    const at = sight(n.querySelector('canvas')),
      c = ghost(n),
      pic = c.querySelector('canvas');
    gap = 30;
    if (still() || !at) {
      leave(c);
      return answer([u], still()); // in Calm he has eaten it all the same, only nobody has seen how
    }
    if (mine(u)) {
      const place = {
        ...at,
        art: pic,
        size: pic.offsetWidth,
        hit() {
          pic.style.visibility = 'hidden';
          TE.audio.sfx('bite', { i: 3 });
          leave(c, true);
        }
      };
      if (TE.page.lick(place, { home: () => answer([u], true), first: firstBite([u]) && TE.text.SAY.reflex })) {
        gap = 150;
        return;
      }
    }
    pic.style.visibility = 'hidden';
    send(pic, at, u);
    leave(c, true);
  }
  // It has got there, and whoever it was for can feel it. Several at once all answer together. eaten: with your tongue, just now.
  function answer(list, eaten) {
    const V = TE.scene;
    if (S.flags.egg || V.only) return;
    TE.audio.sfx('upgrade');
    if (firstBite(list)) voice(TE.text.SAY.reflex, { p: eaten ? 5 : 2, cue: eaten, tag: 'neck', keep: 1 });
    const who = {};
    for (const u of list) {
      const id = mine(u) ? 'you' : u.who,
        k = (u.fx || []).find(f => f[1] === 'x' && f[2] > 1 && (f[0] === 'toad.' + id || (id === 'you' && (f[0] === 'click' || f[0] === 'hand'))));
      who[id] = (who[id] || 1) * (k ? k[2] : 1);
    }
    for (const id in who) {
      const everybody = V.toads.filter(q => (id === 'pond' ? !who[q.id] : q.id === id) && !q.dropY && !q.up),
        on = id === 'you' ? [V.hero] : everybody.sort((a, b) => a.x - b.x);
      if (!on.length) continue;
      on.forEach((q, i) =>
        V.after((id === 'you' ? 0.2 : 0) + i * 0.04, () => {
          if (still()) return (q.happy = 0.5);
          q.sqv += 8;
          V.hop(q, 0.75);
        })
      );
      if (who[id] > 1) {
        const x = on.reduce((a, q) => a + V.where(q).x, 0) / on.length,
          y = Math.min(...on.map(q => whereOn(q, 'top', V.where(q), 5).y));
        V.pop(x, y, '×' + +who[id].toFixed(1), { size: V.U * 0.055, col: '#ffe27a', life: 1.3 });
      }
    }
  }

  // All of them: one lick, all the way down the list, cheapest first, and a very large mouthful.
  let sweep = null;
  function affordable() {
    let left = S.flies;
    const list = [];
    for (const u of g.upgradesOpen().sort((a, b) => a.cost - b.cost)) {
      if ((left -= g.upCost(u)) < 0) break;
      list.push(u);
    }
    return list;
  }
  function takeAll() {
    if (sweep || S.flags.egg) return;
    touched = -1e9;
    refresh();
    const list = affordable();
    if (!list.length) return;
    sweep = { got: [], each: Math.ceil(list.length / 24), turn: false };
    const first = !still() && plate(list[0]);
    if (first && TE.page.lick(first, { home: full })) return;
    rest();
    full();
  }
  // The next card, as somewhere for a tongue to go.
  function plate(u) {
    const n = $('#ideas').querySelector(`.idea[data-id="${u.id}"]`),
      pic = n && n.querySelector('canvas'),
      at = pic && sight(pic);
    return at && { ...at, art: pic, size: pic.offsetWidth, quick: Math.max(0.036, 0.078 - sweep.got.length * 0.003), hit: cut => bite(u, cut) };
  }
  function eat(u) {
    if (!g.buyUp(u.id)) return;
    sweep.got.push(u);
    const n = $('#ideas').querySelector(`.idea[data-id="${u.id}"]`);
    if (!n) return;
    n.classList.add('taken');
    flat(n);
  }
  function rest() {
    for (let i = 0, list; i < 200 && (list = affordable()).length; i++) for (const u of list) eat(u);
  }
  function bite(u, cut) {
    if (cut) return rest();
    eat(u);
    const k = sweep.got.length - 1;
    TE.audio.sfx('bite', { i: k < 12 ? k : 10 + (k % 2) });
    for (let i = 1; i < sweep.each; i++) {
      const v = affordable()[0]; // a very long list goes down several at a time
      if (v) eat(v);
    }
    const next = affordable()[0];
    if (next) return plate(next) || clear(next);
    TE.scene.after(0.05, () => sweep && clear());
  }
  // The empty plates go, and the next ones come up.
  function clear(next) {
    for (const n of $('#ideas').querySelectorAll('.taken:not(.going)')) leave(ghost(n), 90);
    sweep.turn = true;
    gap = 20;
    refresh(true);
    sweep.turn = false;
    if (!next) return;
    const p = plate(next);
    if (!p) return rest();
    p.quick = 0.16;
    return p;
  }
  function full(eaten) {
    const got = sweep.got;
    if ($('#ideas').querySelector('.taken:not(.going)')) clear();
    sweep = null;
    refresh(true);
    if (got.length) answer(got, eaten);
  }
  // What was for somebody else leaves the shop by itself.
  function send(src, at, u) {
    const V = TE.scene,
      z = V.cv.getBoundingClientRect(),
      size = src.offsetWidth,
      list = V.toads.filter(q => (u.who === 'pond' || q.id === u.who) && !q.dropY),
      q = TE.deliveries.gate(u) || (list.length ? list[Math.floor(Math.random() * list.length)] : V.hero), // gate: where a cow or a lamp belongs
      x = z.left + q.x - at.x,
      y = z.top + whereOn(q, 'face', q, -5).y - at.y;
    if (z.bottom < 20 || document.querySelectorAll('.sent').length > 7) return answer([u]);
    const c = el('canvas', 'sent');
    c.width = src.width;
    c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    Object.assign(c.style, { left: at.x - size / 2 + 'px', top: at.y - size / 2 + 'px', width: size + 'px', height: size + 'px' });
    document.body.append(c);
    const up = Math.min(y - 40, -size * 1.2);
    c.animate(
      [
        { transform: 'translate(0,0) scale(1)', easing: 'cubic-bezier(.2,.7,.4,1)' },
        { transform: `translate(${x * 0.5}px,${up}px) scale(1.25) rotate(${x > 0 ? 14 : -14}deg)`, offset: 0.55, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: `translate(${x}px,${y}px) scale(.55)` }
      ],
      { duration: 430 }
    ).onfinish = () => {
      c.remove();
      if (S.flags.egg) return;
      V.smack(q.x, whereOn(q, 'face', q, -10).y, q.size * 0.34, true);
      TE.audio.sfx('plop', { size: 0.6 });
      answer([u]);
    };
  }
  function cheer(n) {
    const t = performance.now();
    if (still() || t - (n._cheer || 0) < 90) return;
    n._cheer = t;
    const c = n.querySelector('canvas'),
      k = n.querySelector('.n'),
      p = n.querySelector('.price');
    if (c) c.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.12,.8)' }, { transform: 'translateY(-9px) scale(.92,1.12)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    if (k) k.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.55)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' });
    if (p) p.animate([{ transform: 'scale(.93)' }, { transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
  }
  // lot: as many as it takes until all of them are twice as good
  function purchase(n, lot) {
    const b = n.dataset.buy,
      id = n.dataset.id;
    let ok = false;
    touched = b === 'toad' ? performance.now() : -1e9;
    if (b === 'toad') pressed = n.parentNode;
    if (b === 'stretch') {
      ok = g.buyStretch();
      const t = $('#climb .next b');
      if (t) {
        t.style.animation = 'none';
        t.offsetWidth;
        t.style.animation = '';
      }
    } else if (b === 'up') {
      if (sweep) return true; // they are all being taken as it is
      ok = g.buyUp(id);
      if (ok) serve(n, X.UP[id]);
    } else if (b === 'toad') {
      if (performance.now() < sliding && performance.now() - boughtUp < 400) return true; // a second tap on an improvement is not an order for a toad
      ok = g.buyToad(id, lot ? g.toTwice(id) : howMany(id));
    }
    if (ok) {
      if (b === 'up') boughtUp = performance.now();
      else cheer(n);
      refresh();
      gap = 0;
    }
    return ok;
  }
  // You cannot, and it says how long. The count shakes its head as well, because that is where the trouble is.
  function refuse(n) {
    TE.audio.sfx('no');
    n.classList.remove('shake');
    n.offsetWidth;
    n.classList.add('shake');
    if (!still()) $('#count').animate({ translate: ['0', '-5px', '4px', '-2px', '0'] }, { duration: 230 });
    n._asked = performance.now();
    unfold(n);
    if (n.id === 'btnStretch') drawStretch();
  }
  // What you have been saving up for has come, just as if you had pressed the button.
  function saved(q) {
    got = { q, until: performance.now() + 3600 };
    if (q.unseen) return;
    const n = [...document.querySelectorAll(`.buy[data-buy="${q.k}"]${q.id && `[data-id="${q.id}"]`}`)].find(n => n.offsetParent);
    if (q.k !== 'up') n && cheer(n);
    else if (n && !sweep) serve(n, X.UP[q.id]);
    else answer([X.UP[q.id]]);
    refresh();
    gap = 0;
  }
  let touched = -1e9,
    pressed = null, // whoever that was
    fewer = 0, // improvements, to make room for whoever wants to be king
    owed = 0, // how far the shop has been moved from under you, to keep the same toad under your thumb
    boughtUp = -1e9;
  const thumb = () => performance.now() - touched < 4000 || (matchMedia('(hover: hover)').matches && $('#toads').matches(':hover')); // is it still there?
  // And when your thumb has gone, it goes back to where it was. Otherwise it walks off down the page, one newcomer at a time.
  function giveBack() {
    const P = $('#p-pond');
    if (!owed || P.hidden || thumb()) return;
    P.scrollBy({ top: -owed, behavior: still() ? 'auto' : 'smooth' });
    owed = 0;
  }
  const line = e => !!e.target.closest('.until.now'); // it says how many, what they bring and what they cost, so that is what you get if you press there
  function buying(host) {
    host.addEventListener(
      'pointerdown',
      e => {
        if (!e.target.closest('#toads')) return;
        touched = performance.now();
        pressed = e.target.closest('.offer');
      },
      true
    );
    let t = 0,
      held = false,
      x = 0,
      y = 0;
    const stop = () => {
      clearTimeout(t);
      t = 0;
    };
    host.addEventListener('pointerdown', e => {
      const n = e.target.closest('.buy'),
        lot = line(e);
      held = false;
      if (!n || e.button > 0) return;
      x = e.clientX;
      y = e.clientY;
      stop();
      let gap = 130;
      const go = () => {
        held = true;
        if (!purchase(n, lot) || lot) return stop();
        gap = Math.max(45, gap * 0.93);
        t = setTimeout(go, gap);
      };
      if (n.dataset.buy !== 'up') t = setTimeout(go, 420);
      else if (e.pointerType !== 'mouse' && n !== opened && cut(n))
        t = setTimeout(() => {
          held = true;
          unfold(n);
        }, 420);
    });
    host.addEventListener('pointermove', e => {
      if (t && Math.hypot(e.clientX - x, e.clientY - y) > 12) stop();
    });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) host.addEventListener(k, stop);
    host.addEventListener('contextmenu', e => {
      if (e.target.closest('.buy')) e.preventDefault();
    });
    host.addEventListener('click', e => {
      const p = e.target.closest('.saveup');
      if (p) {
        if (!e.detail || performance.now() - p._since > 450) pin(p); // if it has only just come, that was meant for the price
        return;
      }
      const n = aimed(e);
      if (!n) return;
      if (held) held = false;
      else if (!purchase(n, line(e))) refuse(n);
      if (e.detail) n.blur();
    }); // so that the space bar goes back to catching flies
  }

  /* ---------- dialogs ---------- */
  function dialog(html, cls = '') {
    const d = el('dialog', 'sheet ' + cls, html + '<button class="x" aria-label="Close">×</button>');
    document.body.append(d);
    d.querySelector('.x').onclick = () => d.close();
    let out = false;
    d.onpointerdown = e => {
      const r = d.getBoundingClientRect();
      out = e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
    };
    d.onclick = e => {
      if (e.target === d && out) d.close();
    };
    d.onclose = () => d.remove();
    d.showModal();
    return d;
  }
  function sheet(text, yes, fn, no = 'Not now') {
    const d = dialog(`${text}<p class="ask"><button class="quiet" data-no>${no}</button><button class="big" data-yes>${yes}</button></p>`);
    d.querySelector('[data-no]').onclick = () => d.close();
    d.querySelector('[data-yes]').onclick = () => {
      d.close();
      fn();
    };
    return d;
  }

  function sayAway(r) {
    const h = r.secs / 3600,
      who =
        h > 60
          ? 'Nobody made a fuss. Somebody made a card.'
          : h > 20
            ? 'Gerald has been telling people you were coming.'
            : h > 6
              ? 'Gerald stayed up.'
              : h > 1
                ? 'Gerald kept your place.'
                : 'Gerald did not notice.';
    const n = el(
      'div',
      'back',
      `<b>You were gone ${esc(span(r.secs))}.</b> ${TE.scene.words === 2 ? '' : who}<span>The pond caught <b>${say(r.flies)}</b> flies${r.secs > r.counted + 60 ? ` in the first ${span(r.counted)}. Then everybody had a lie down` : ''}.${r.spent > r.flies * 0.1 ? (r.more ? ` They have spent ${say(r.spent)} of it in the shop.` : ' They have spent all of it in the shop.') : ''}${r.born > 5 ? ` ${fmt(r.born)} people climbed out of the Surinam toad.` : ''}${r.eaten ? ` The king ate ${fmt(r.eaten)}.` : ''}${D.canMeta && D.spawnNow >= S.laid * 0.5 ? ` There are ${fmt(D.spawnNow)} spawn in you.` : ''}${r.note ? ' ' + esc(r.note) : ''}</span>`
    );
    (innerWidth < 640 ? $('#game') : $('#pond')).append(n); // on a small phone it is taller than the pond
    n.setAttribute('role', 'status');
    const more = r.more === undefined ? r.flies : r.more; // some of it has been spent: they go shopping without you
    if (more) road.add({ n: more, t: 0.8, pace: 2 }); // and then it is all counted in, while you look
    // It is only words: whatever is behind it can be caught through it. And once you are at work again it goes.
    if (welcome) welcome.off();
    const w = (welcome = {
      n,
      at: performance.now(),
      off() {
        if (welcome === w) welcome = null;
        n.classList.add('off');
        setTimeout(() => n.remove(), 500);
      }
    });
    setTimeout(() => welcome === w && w.off(), 9000);
  }
  let welcome = null;
  // Is it up? Or, with a place in the pond: is it up, and lying over that?
  TE.scene.welcome = (x, y) => {
    if (!welcome || !welcome.n.isConnected) return false;
    if (x === undefined) return true;
    const a = welcome.n.getBoundingClientRect(),
      z = TE.scene.cv.getBoundingClientRect();
    return x + z.left > a.left && x + z.left < a.right && y + z.top > a.top && y + z.top < a.bottom;
  };
  const atWork = () => welcome && performance.now() - welcome.at > 2600 && welcome.off();

  /* ---------- start ---------- */
  function init(game) {
    g = game;
    setTimeout(fetchPaper, 300);
    S = g.state;
    D = g.derived;
    const rares = TE.rarepage.build();
    rares.id = 'p-rares';
    $('#panels').append(buildPond(), rares, buildGenes(), buildYou(), buildGuide(), buildEgg());
    shown = S.flies;
    rate = D.income;
    S.life.word = Math.max(S.life.word || 0, rank(S.flies)); // the words you know already
    g.on('catch', r => {
      mouth += r.n;
      mouthT = 0;
      atWork();
    })
      .on('croak', p => p.auto || atWork())
      .on('cast', t => t.auto || atWork())
      .on('swallow', () => {
        if (mouth) bump(1);
        mouth = 0;
      })
      .on('stretch', p => (p.auto ? twitch('stretch') : name()))
      .on('toad', p => p.auto && twitch('toads'))
      .on('upgrade', (u, auto) => auto && twitch('up'))
      .on('gilded', () => refresh(true))
      .on('saved', saved);
    $('#pond').addEventListener('pointermove', e => {
      const a = e.pointerType === 'mouse' && $('#climb.on:not(.tell)');
      if (a && e.clientX > a.getBoundingClientRect().left - 8) name(1.6);
    });
    $('#btnStretch').insertAdjacentHTML('afterend', SAVE('stretch', ''));
    buying($('#panels'));
    buying($('#pond'));
    $('#tabs').onclick = e => {
      const b = e.target.closest('button');
      if (b) {
        const again = b.dataset.tab === tab;
        TE.audio.sfx('tick');
        show(b.dataset.tab);
        if (!again) return;
        owed = 0;
        $('#p-' + tab).scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }); // you are here already, so it is the top you want
      }
    };
    $('#many').onclick = e => {
      const b = e.target.closest('button');
      if (b) {
        many = +b.dataset.n;
        for (const n of $('#many').children) n.setAttribute('aria-pressed', n === b);
        refresh();
      }
    };
    $('#many').children[0].setAttribute('aria-pressed', true);
    const card = e => e.target.closest('.idea.buy');
    $('#ideas').addEventListener('pointerover', e => {
      const n = e.pointerType === 'mouse' && card(e);
      if (n && !flap(n)) unfold(n); // a flap sees to itself
    });
    $('#ideas').addEventListener('pointerleave', e => e.pointerType === 'mouse' && fold());
    $('#ideas').addEventListener('focusin', e => e.target.matches(':focus-visible') && unfold(card(e)));
    for (const go of ['pointerdown', 'focusin']) addEventListener(go, e => opened && !opened.contains(e.target) && fold(), true); // you are somewhere else
    for (const how of ['wheel', 'touchmove']) $('#p-pond').addEventListener(how, () => (owed = 0), { passive: true }); // you have been somewhere yourself
    $('#ideaMore').onclick = () => {
      allIdeas = !allIdeas;
      refresh(true);
    };
    $('#btnAll').onclick = takeAll;
    show('pond');
    new ResizeObserver(() => {
      sig.genes = sig.climb = sig.fit = '';
      loose = true;
    }).observe($('#bank'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => (sig.fit = '')); // the letters are not as wide as they were
  }
  // Something you can afford is often scrolled out of sight, or cut through by the edge. Say so there.
  function edges() {
    const P = $('#p-pond');
    if (!$('#edgeUp'))
      for (const [id, s] of [
        ['edgeUp', -1],
        ['edgeDown', 1]
      ]) {
        const n = el('button', 'edge');
        n.id = id;
        n.hidden = n._gone = true;
        n.onclick = () => P.scrollBy({ top: s * P.clientHeight * 0.8, behavior: 'smooth' });
        $('#panels').append(n);
      }
    const up = { n: 0, best: 0, ups: 0 },
      down = { ...up };
    let here = 0; // as long as there is something in sight that can be bought, nobody needs to be sent anywhere
    // not while your tongue is still pulling it in: then all of it is further down (page.js)
    if (!P.hidden && !TE.page.fetching()) {
      const r = P.getBoundingClientRect();
      for (const n of P.querySelectorAll('.buy.can, .choose')) {
        const buy = n.querySelector('.price'), // or else it is a king, and nobody is told to go back and look at him, but he counts
          k = n.dataset.buy,
          // a few more, and all of them are twice as good: that is a line of its own, and it may be out of sight when the price is not
          deal = k === 'toad' && innerWidth >= 640 && (worths['all ' + n.dataset.id] || {}).v >= 0.08 && n.querySelector('.until.now'),
          q = (deal || buy || n).getBoundingClientRect(),
          side = q.left > r.right || q.right < r.left,
          far = q.bottom < r.top + under() + 10 ? up : q.bottom > r.bottom + 6 ? down : null;
        if (!q.width) continue;
        if (!far) here += side ? 0 : 1;
        else if (buy) {
          if (!side) far.n++;
          // Somebody you have none of is worth going for even if there is a cheap toad in sight. So are improvements and the next stretch, if
          // they have gone out at the top. Unless somebody is seeing to those
          if (!(k === 'toad' ? deal || !n.matches('.known') : far === up) || (g.buying(k === 'toad' ? 'toads' : k) && !S.save)) continue;
          far.best++;
          if (k === 'up') far.ups++;
        }
      }
    }
    for (const [id, q, where] of [
      ['#edgeUp', up, 'above'],
      ['#edgeDown', down, 'below']
    ]) {
      const n = $(id),
        some = q.best || (here ? 0 : q.n);
      // When it goes it is only out of sight at first. Your thumb may be on its way to it already, and did not mean whoever is underneath
      flag(n, 'off', !some);
      n.hidden = !some && (n._gone || P.hidden);
      n._gone = !some;
      if (some) set(n, q.best && q.best === q.ups ? `${some} improvement${some > 1 ? 's' : ''} ${where}` : `You can afford ${some} ${where}`);
    }
  }
  // If one of them stumbles, whoever comes after it still has a turn. The shop is the last of them, and must not stand still for anybody.
  const each = (...all) => {
    for (const fn of all)
      try {
        fn();
      } catch (e) {
        TE.scene.oops(e);
      }
  };
  function update(dt) {
    const reading = !!document.querySelector('dialog[open]');
    if (reading) {
      g.waitStreak();
      for (const q of talk) q.at += dt * 1000; // and he keeps his remarks until you can see him
    }
    if (tick % 4 === 0) each(edges, giveBack);
    if (!reading) each(() => speak(dt));
    tick++;
    each(drawHud, TE.strip.draw, drawClimb, refresh);
  }
  TE.ui = {
    roll,
    climb: drawClimb,
    strip: h => prop($('#climb .lickup'), '--h', h.toFixed(1) + '%'), // your tongue is holding the other end of it
    bump,
    travel,
    owe,
    tadpole,
    init,
    update,
    voice,
    spoke: () => spokeAt,
    telling: text => !mute() && (talk.some(q => q.full === text) || (!!saying && saying.full === text && talkMin > 0)), // is there still something of this that nobody can have read yet?
    news,
    roomy: () => matchMedia('(min-width: 640px) and (max-width: 979px) and (min-height: 431px), (min-width: 980px) and (min-height: 1000px)').matches, // as in style.css, .idea em
    show,
    refresh,
    flip,
    goal,
    openEgg,
    closeEgg,
    dialog,
    sheet,
    sayAway,
    postcard,
    el,
    esc,
    paint,
    payment,
    refuse,
    face,
    odd,
    icon,
    mark,
    moonFace,
    LARGE,
    set,
    stage: n => {
      const e = $('#game');
      if (+e.dataset.stage < n) {
        e.dataset.stage = n;
        if (n === 2) {
          sig = {};
          refresh(true);
          setTimeout(() => refresh(true), 750);
        }
      }
    },
    get tab() {
      return tab;
    },
    reading: () => talkMin > 0 || halfway() || soon(), // what he has said has only just been said
    hold,
    showing: () => (talkMin > 0 && !!saying && firm(saying)) || halfway() || soon(), // and nobody should cut it short, so whatever is new waits
    // it is about something on the screen, and not about this
    pointing: but => (talkMin > 0 && !!saying && !!saying.cue && saying.full !== but) || talk.some(q => q.cue && q.full !== but),
    quiet: secs => {
      talkT = Math.max(talkT, secs); // he has finished, and for so long he does not begin
      $('#voice').classList.add('off');
    },
    hush: () => {
      talk = [];
      talkT = 0;
      talkP = 0;
      talkMin = 0;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
