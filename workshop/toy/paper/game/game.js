/* The game, cut from paper: the rules and the prices are the game's own (rules/, copied from js/ by make.sh, no line of them changed), the pond is the page to play with (paper.js).
   This file is what lies between the two: who is in the pond already, the shop, and what he says. Only what has been cut can be had here: six kinds, and no improvement that needs a picture
   nobody has made yet. Everything else waits, and says so. */
(async () => {
  'use strict';
  const X = TE.data,
    fmt = TE.fmt,
    $ = q => document.querySelector(q),
    KEY = 'toadal-eclipse-paper',
    SAY = TE.text.SAY,
    CUT = ['common', 'peeper', 'redeye', 'bullfrog', 'dart', 'surinam'],
    // whose place it is, and how many of the kind there have to be before somebody sits in it. The pond of a telephone has fewer places, so they count from the first one it has
    SEATS = {
      common: ['common0', 'common2', 'common3', 'common1'],
      peeper: ['peeper0', 'peeper2', 'peeper1'],
      redeye: ['redeye0', 'redeye1', 'redeye2'],
      bullfrog: ['bull0', 'bull1'],
      dart: ['dart2', 'dart0', 'dart1'],
      surinam: ['surinam0']
    },
    FROM = [1, 3, 8, 15],
    FACE = { common: 'common0', peeper: 'peeper0', redeye: 'redeye0', bullfrog: 'bull0', dart: 'dart2', surinam: 'surinam0' },
    // Improvements that do here what they say. Bounces, odd flies, the long tongue and the Big Croak have not been cut
    DOES = /^(click|reflex|hand|settled|radius|streak\.cap|share|all|pond|chorus\.power|redeye\.night|birth\.rate|toad\.(common|peeper|redeye|bullfrog|dart|surinam))$/,
    // the one rule of each, with the number it has now. Odd flies have not been cut, so nobody is promised anything for them
    RULE = {
      common: () => 'Sits. Waits. Eats. No tricks.',
      peeper: x => `Every peeper makes all the peepers ${+x('chorus.power').toFixed(1)}% better. They will not stop telling you.`,
      redeye: x => `Catches ${+(3 * x('redeye.night')).toFixed(1)}× as much at night.`,
      bullfrog: () => 'Eats anything.',
      dart: () => 'Please do not lick.',
      surinam: x => `Catches nothing. ${x('birth.rate') > 1 ? `${fmt(x('birth.rate'))} common toads a minute climb` : 'Once a minute a common toad climbs'} out of her back.`
    };

  /* ---------- the pond that was left here last time ---------- */
  const store = {
      get: k => {
        try {
          return localStorage.getItem(k);
        } catch (e) {
          return null;
        }
      },
      set: (k, v) => {
        try {
          localStorage.setItem(k, v);
        } catch (e) {} // then it lasts as long as the page, or until the account has it
      },
      del: k => {
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      }
    },
    load = text => {
      try {
        return text ? TE.loadText(text) : null;
      } catch (e) {
        return null;
      }
    };
  // On claude.ai the pond is kept with the account as well, so that it is there on the telephone too. far: what lies there. Nothing is written until it has answered
  const cloud = { me: Math.random().toString(36).slice(2), doc: null, open: false, asked: false, sent: '', far: null, then: null };
  async function connect() {
    try {
      if (!window.claude || !window.claude.use) return;
      cloud.asked = true;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]),
        id = db && user && (await user.id());
      if (!id) return void (cloud.asked = false); // nobody has signed in
      const doc = db.doc('data/users/' + id + '/paper');
      doc.onSnapshot(
        async snap => {
          if (snap.metadata && (snap.metadata.fromCache || snap.metadata.hasPendingWrites)) return;
          const d = snap.exists ? snap.data() : null,
            gone = +store.get(KEY + '-gone') || 0;
          cloud.doc = doc;
          if (d && gone && !(d.at > gone)) await doc.delete(); // it was to be forgotten before the account had answered
          store.del(KEY + '-gone');
          cloud.far = d && !(gone && !(d.at > gone)) && d.who !== cloud.me ? load(d.text) : null;
          cloud.then && cloud.then();
        },
        () => {}
      );
    } catch (e) {}
  }
  const near = load(store.get(KEY)) || load(/^TOAD1/.test(window.name) ? window.name : ''),
    further = (a, b) => a && (!b || (a.life.secs > b.life.secs + 30 && a.life.made > b.life.made));
  connect();
  // whoever has nothing here waits a moment for what the account may have
  if (!near && window.claude && window.claude.use) await Promise.race([new Promise(r => (cloud.then = r)), new Promise(r => setTimeout(r, 3500))]);
  let gone = false;
  const g = (TE.game = TE.createGame(further(cloud.far, near) ? cloud.far : near)),
    S = g.state;
  const save = () => {
    if (gone) return;
    const text = TE.saveText(S);
    store.set(KEY, text);
    window.name = text;
    return text;
  };
  let busy = false;
  async function push() {
    if (!cloud.doc || !cloud.open || busy || gone) return;
    const text = TE.saveText(S);
    if (text === cloud.sent) return;
    busy = true;
    try {
      await cloud.doc.set({ text, who: cloud.me, at: Date.now() });
      cloud.sent = text;
    } catch (e) {}
    busy = false;
  }
  // It has answered, now or later. A pond that is further on than this one is never written over without asking
  function settle() {
    const far = cloud.far,
      box = $('#late');
    cloud.open = !further(far, S);
    box.hidden = cloud.open;
    if (cloud.open) return;
    box.innerHTML = '<div class="slip"><span><p></p><button>Take that one</button><button>Keep this one</button></span></div>';
    box.querySelector('p').textContent = `You have another pond, on another device. ${fmt(far.life.made)} flies so far. This one has had ${fmt(S.life.made)}. Only one of them can be kept.`;
    const [take, keep] = box.querySelectorAll('button');
    keep.onclick = () => ((cloud.open = box.hidden = true), push());
    take.onclick = () => {
      const text = TE.saveText(far);
      gone = true;
      store.set(KEY, text);
      window.name = text;
      location.reload();
    };
  }
  // It is always this evening here: the other hours have not been hung yet. And nobody comes by whom nobody could draw
  const evening = () => {
    S.time = 0.76;
    S.rain.left = 0;
    S.rain.next = S.nextSpecial = S.guestIn = 1e9;
    S.act.next = 1e9;
    S.flags.bent = S.flags.night = 1;
  };
  evening();
  g.recalc();

  /* ---------- what he says ---------- */
  let talk = [],
    quiet = 0;
  function say(text, first) {
    if (!text || talk.includes(text) || talk.length > 3) return;
    first ? talk.unshift(text) : talk.push(text);
  }
  function speak(dt) {
    const v = $('#voice');
    if ((quiet -= dt) > 0) return;
    if (!talk.length) return v.classList.add('off');
    if (!v.classList.contains('off') && v.textContent) {
      v.classList.add('off'); // one slip goes down before the next one comes up
      quiet = 0.2;
      return;
    }
    v.textContent = talk.shift();
    v.classList.remove('off');
    quiet = Math.min(7, Math.max(2.6, v.textContent.length * 0.065));
  }

  /* ---------- the pond ---------- */
  const seated = id => {
    const L = P && P.S.L,
      there = L && L.all ? SEATS[id].filter(n => L.all.some(k => k.n === n)) : SEATS[id];
    return there.slice(0, FROM.filter(n => g.count(id) >= n).length);
  };
  const letters = (c, x, y, text, px, ink) => {
    // one dark copy to the lower left, one pale one half a dot to the upper right, and the letter (paper/page/letters-canvas.js)
    c.font = `${px}px Cut, sans-serif`;
    c.textAlign = 'center';
    const d = px * 0.035 + 0.8;
    c.fillStyle = 'rgba(6,18,24,.6)';
    c.fillText(text, x - d, y + d);
    c.fillStyle = ink === 'green' ? '#ebf1e3' : '#f8f0d9';
    c.fillText(text, x + 0.5, y - 0.5);
    c.fillStyle = ink === 'green' ? '#d3e2c2' : '#efdfae';
    c.fillText(text, x, y);
  };
  let P = null;
  const pond = {
    here: n => CUT.some(id => SEATS[id].includes(n) && seated(id).includes(n)),
    // the first evening begins with one. Later there are as many as the leaves allow, once whatever brings more flies has been bought
    many: all => (S.run.caught < 1 ? 1 : S.run.caught < 4 ? 3 : S.run.caught < 12 ? 5 : Math.round(all * Math.min(1, 0.7 + (g.derived.swarm - 10) * 0.04))),
    cow: () => !!S.up.cow,
    reach: () => Math.max(0, (g.derived.radius - 34) * 0.6),
    hud: L => {
      const r = $('#hud').getBoundingClientRect();
      return { x: Math.max(230 * L.hz, r.right + 24), y: Math.max(74 * L.hz, r.bottom + 6) };
    },
    write: letters,
    // so much is this fly worth. Whatever he has caught by himself has been counted already
    caught: f => {
      if (f.auto) return '+' + fmt(f.auto);
      const r = g.catchFly('fly', undefined, f.kind === 'rub' || f.kind === 'walk');
      beat = 1;
      return '+' + fmt(r ? r.n : 1);
    },
    moon: () => {
      const n = S.life.moonTaps++;
      say((SAY.moon[n] || SAY.moonShort).replace('{reach}', TE.dist(g.derived.reach)));
    }
  };
  let beat = 0,
    shown = S.flies,
    owed = 0;

  g.on('catch', () => {
    if (S.life.caught === 1) say(SAY.first, true);
    if (S.run.caught < 13 && P) P.S.fill();
  })
    .on('lick', q => {
      if (!P) return;
      if (q.id === 'you') return void (P.S.auto(q.n) || 0);
      const s = seated(q.id);
      if (s.length) P.S.earned(s[Math.floor(Math.random() * s.length)], '+' + fmt(q.n));
    })
    .on('toad', q => {
      if (P) P.S.join();
      if (q.first) say(X.TOAD[q.id].hello);
      if (P) P.S.sfx('croak', { id: q.id });
    })
    .on('milestone', q => say(`${fmt(q.n)} ${X.TOAD[q.id].many.toLowerCase()}. They are all twice as good.`))
    .on('upgrade', u => {
      if (u.id === 'cow' && P && P.S.cow) P.S.cow();
      say(u.joke ? `${u.name}. ${u.joke}` : u.name + '.');
      if (P) P.S.fill();
    })
    .on('mark', q => q.first && say(q.mark.say, true))
    .on('ach', a => say(`You have a new wart. ${a.name}. All flies +1%.`));

  /* ---------- the shop ---------- */
  const el = (html, cls) => {
      const n = document.createElement('div');
      n.innerHTML = html;
      const q = n.firstElementChild;
      if (cls) q.className = cls;
      return q;
    },
    set = (n, t) => {
      if (n && n.textContent !== t) n.textContent = t;
    },
    flag = (n, c, on) => n.classList.contains(c) !== !!on && n.classList.toggle(c, !!on);
  let lot = 1; // 1, 2 is as many as it takes until all of them are twice as good, 0 is as many as you can pay for
  const lots = id => (lot === 1 ? 1 : lot === 2 ? g.toTwice(id) || 1 : Math.max(1, g.toadMax(id)));
  function portrait(cv, name) {
    const s = P && P.sheets.kin,
      q = s && s.p[name];
    if (!q || cv._of === s) return;
    cv._of = s;
    const d = Math.min(3, devicePixelRatio || 1) * 1,
      w = (cv.width = Math.round(62 * d)),
      h = (cv.height = Math.round(54 * d)),
      c = cv.getContext('2d'),
      k = Math.min((w * 0.9) / q[2], (h * 0.88) / q[3]);
    c.imageSmoothingQuality = 'high';
    c.drawImage(s.cv, q[0], q[1], q[2], q[3], (w - q[2] * k) / 2, h * 0.95 - q[3] * k, q[2] * k, q[3] * k);
  }
  const slip = (name, text, pic) =>
    el(`<button class="slip${pic ? '' : ' flat'}"><span>${pic ? '<canvas></canvas>' : ''}<b class="name">${name}<i></i></b><small>${text}</small><span class="pay"><span class="price"></span><small></small></span></span></button>`);
  const wait = (n, c, can) => {
    flag(n, 'can', can);
    set(n.querySelector('.price'), fmt(c));
    const pace = g.derived.income,
      left = c - S.flies;
    set(n.querySelector('.pay small'), can ? '' : pace > 0 && left / pace < 3e6 ? TE.span(left / pace) : `${fmt(Math.ceil(left))} to go`);
    n.setAttribute('aria-disabled', !can);
  };
  // the next stretch, and what is at the end of it
  const road = $('#stretch');
  function drawStretch() {
    const on = S.run.caught >= 12 || S.run.stretch > 0;
    if (!on) return;
    if (!road.firstChild) {
      road.append(el('<h2>Your tongue</h2>'), slip('Stretch', ''));
      const n = road.lastChild;
      n.firstChild.append(el('<span class="rail"><i></i></span>'), el('<small class="to"></small>'));
      n.querySelector('.to').style.gridColumn = '1 / 4';
      n.onclick = () => bought(g.buyStretch(1));
    }
    const n = road.lastChild,
      D = g.derived,
      next = g.ladder.find(m => m.m > D.reach),
      was = g.ladder.filter(m => m.m <= D.reach).pop(),
      a = Math.log(was ? was.m : 0.1),
      far = next ? Math.max(0.02, Math.min(1, (Math.log(D.reach) - a) / (Math.log(next.m) - a))) : 1;
    set(n.querySelector('small'), `${TE.dist(D.reach)}, then ${TE.dist(D.reach * D.ratio)}`);
    n.querySelector('.rail').style.setProperty('--far', far.toFixed(3));
    set(n.querySelector('.to'), next ? next.fly || `${next.name}, at ${TE.dist(next.m)}.` : '');
    wait(n, g.stretchCost(), S.flies >= g.stretchCost());
  }
  const bought = ok => {
    if (!ok) return P && P.S.sfx('miss');
    shown = Math.min(shown, S.flies);
    draw();
  };
  // what one more, or so many more, would do for the whole pond. Worked out once a second and not more often
  const worths = {};
  function worth(id, k) {
    const q = worths[id] || (worths[id] = { at: -1e9 }),
      now = performance.now(),
      own = g.bought(id);
    if (now - q.at > 1100 || q.k !== k || q.own !== own) Object.assign(q, { at: now, k, own, v: g.wouldAdd(id, k), was: g.derived.income });
    return q;
  }
  const num = v => (v < 10 ? '' + +v.toFixed(v < 1 ? 2 : 1) : fmt(v)),
    pct = v => (v * 100 >= 10 ? fmt(Math.round(v * 100)) : +(v * 100).toFixed(1)) + '%';
  const box = { ideas: new Map(), toads: new Map() };
  function rows(id, title, list, make) {
    const b = $('#' + id),
      m = box[id];
    if (!list.length && !b.firstChild) return;
    if (!b.firstChild) b.append(title(), document.createElement('div'));
    b.hidden = !list.length;
    const want = list.map(q => {
      if (!m.has(q.id)) m.set(q.id, make(q));
      return m.get(q.id);
    });
    if (want.length !== b.lastChild.children.length || want.some((n, i) => n !== b.lastChild.children[i])) {
      const at = document.activeElement;
      b.lastChild.replaceChildren(...want);
      if (at && at.isConnected && at !== document.activeElement) at.focus({ preventScroll: true });
    }
    for (const q of [...m.keys()]) if (!list.some(o => o.id === q)) m.delete(q);
  }
  function drawIdeas() {
    const list = g
      .upgradesOpen()
      .filter(u => u.fx.length && u.fx.some(f => DOES.test(f[0])) && u.fx.every(f => DOES.test(f[0]) || f[0] === 'swarm'))
      .sort((a, b) => a.cost - b.cost)
      .slice(0, 3);
    rows(
      'ideas',
      () => el('<h2>Improvements</h2>'),
      list,
      u => {
        const n = slip(u.name, u.does);
        n.onclick = () => bought(g.buyUp(u.id));
        return n;
      }
    );
    for (const u of list) wait(box.ideas.get(u.id), g.upCost(u), S.flies >= g.upCost(u));
  }
  function drawToads() {
    const list = CUT.filter(g.toadShown).map(id => X.TOAD[id]),
      more = g.toadShown('wood');
    rows(
      'toads',
      () => {
        const h = el('<h2>Frogs <span class="seg" role="group" aria-label="How many to buy"><button data-n="1">1</button><button data-n="2">to ×2</button><button data-n="0">Max</button></span></h2>');
        h.onclick = e => {
          const b = e.target.closest('button');
          if (b) lot = +b.dataset.n;
          draw();
        };
        return h;
      },
      more ? [...list, { id: 'later' }] : list,
      q => {
        if (q.id === 'later') return el('<p class="slip flat"><span><b class="name">Wood frog</b><small>Still being cut out.</small></span></p>');
        const n = slip(q.name, '', true);
        n.onclick = () => bought(g.buyToad(q.id, lots(q.id)));
        return n;
      }
    );
    for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', +b.dataset.n === lot);
    for (const q of list) {
      const n = box.toads.get(q.id),
        k = lots(q.id),
        c = g.toadCost(q.id, k),
        d = g.derived.toad[q.id],
        own = g.count(q.id);
      set(n.querySelector('b i'), own ? fmt(own) : '');
      const w = worth(q.id, k),
        each = d && d.n ? d.each : (w.v * w.was) / k || q.rate,
        can = S.flies >= c;
      set(n.querySelector('small'), `${q.id === 'surinam' ? '' : `${num(each)} a second${own === 1 ? '' : ' each'}. `}${RULE[q.id](g.derived.x)}`);
      wait(n, c, can);
      if (can) set(n.querySelector('.pay small'), [k > 1 ? `${fmt(k)} of them` : '', w.v >= 0.001 ? `pond +${pct(w.v)}` : ''].filter(Boolean).join(', '));
      portrait(n.querySelector('canvas'), FACE[q.id]);
    }
  }
  function draw() {
    const open = S.life.caught >= 3;
    if ($('main').classList.contains('alone') === open) {
      flag($('main'), 'alone', !open);
      if (open && S.life.caught < 6) say(SAY.shop);
      dispatchEvent(new Event('resize'));
    }
    drawStretch();
    drawIdeas();
    drawToads();
    for (const b of tabs) {
      const p = $('#' + b.dataset.t);
      b.hidden = !p.firstChild || p.hidden;
      flag(b, 'on', $('#shop').dataset.tab === b.dataset.t);
      flag(b, 'can', p.querySelector('.slip.can'));
      if (b.hidden && $('#shop').dataset.tab === b.dataset.t && b.dataset.t !== 'toads') turn('toads');
    }
  }
  // on a telephone there is room for one thing at a time
  const tabs = [...document.querySelectorAll('#tabs button')],
    turn = to => {
      $('#shop').dataset.tab = to;
      $('#shop').scrollTop = 0;
    };
  turn('toads');
  for (const b of tabs) b.onclick = () => (turn(b.dataset.t), draw());

  /* ---------- the count: it runs after the truth, and never past it ---------- */
  function count(dt) {
    const v = S.flies - shown;
    shown = Math.abs(v) < 1 || v < 0 ? S.flies : shown + v * Math.min(1, dt * 9);
    const n = Math.floor(shown);
    set($('#flies'), fmt(n));
    set($('#unit'), n === 1 ? 'fly' : 'flies');
    set($('#rate'), g.derived.income > 0 ? `${num(g.derived.income)} a second` : '');
  }

  /* ---------- the clock ---------- */
  let last = performance.now(),
    ui = 0,
    kept = 0,
    saves = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)),
      real = (Date.now() - S.last) / 1000;
    last = now;
    if (document.hidden || gone) return;
    if (real > 8) back(real);
    else g.tick(real > 0 ? real : dt);
    S.last = Date.now();
    evening();
    count(dt);
    speak(dt);
    if ((ui += dt) > 0.15) {
      ui = 0;
      draw();
    }
    if ((kept += dt) > 8) {
      kept = 0;
      save();
      if (++saves % 3 === 0) push();
    }
  }
  function back(secs) {
    const r = g.away(secs);
    evening();
    if (secs > 60 && r.flies > 0) say(`You were gone for ${TE.span(secs)}. They have caught ${fmt(r.flies)} ${r.flies === 1 ? 'fly' : 'flies'}.`, true);
  }

  $('#wipe').onclick = e => {
    const b = e.currentTarget;
    if (!b._sure) {
      b._sure = true;
      b.textContent = 'All of it? Press again.';
      setTimeout(() => ((b._sure = false), (b.textContent = 'Forget everything')), 4000);
      return;
    }
    gone = true;
    store.del(KEY);
    window.name = '';
    if (cloud.asked) store.set(KEY + '-gone', '' + Date.now());
    const on = () => location.reload();
    if (!cloud.doc) return on();
    setTimeout(on, 2500);
    cloud.doc.delete().then(() => (store.del(KEY + '-gone'), on()), on);
  };
  addEventListener('keydown', e => {
    if (e.key !== ' ' || e.target.closest('button')) return;
    e.preventDefault();
    if (P && !e.repeat) P.S.nearest();
  });
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => (document.hidden ? (save(), push()) : (last = performance.now())));
  const l = $('#letters'),
    ready = () => (l.media = 'all');
  l.sheet ? ready() : l.addEventListener('load', ready);

  draw();
  const begin = () => {
    P = LOOKS.paper.start($('#scene'), 'sheets/', pond);
    if (S.life.caught === 0) say(SAY.start);
    cloud.then = settle;
    if (cloud.doc) settle();
    requestAnimationFrame(frame);
  };
  // the letters come with the page, and are waited for, but not for ever
  Promise.race([document.fonts ? document.fonts.load('30px Cut') : 0, new Promise(r => setTimeout(r, 1500))]).then(begin, begin);
  TE.paper = { g, say, get pond() { return P; } }; // prettier-ignore
})();
