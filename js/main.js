/* Toadal Eclipse: the heartbeat. Loads and saves, runs the clock, tells the story, and introduces everybody to everybody. */
(function (root) {
  'use strict';
  const TE = root.TE,
    X = TE.data,
    { SAY, BEATS, CARDS } = TE.text,
    { fmt, dist, span } = TE,
    A = TE.audio,
    U = TE.ui,
    V = TE.scene;
  const KEY = 'toadal-eclipse',
    $ = q => document.querySelector(q),
    rnd = (a, b) => a + Math.random() * (b - a);
  let g,
    S,
    D,
    started = false,
    lastFrame = 0,
    uiT = 0,
    storyT = 0,
    saveT = 0,
    slowT = 0,
    fastT = 0,
    backs = 0,
    idleT = 0,
    startT = 0,
    cardAt = 0,
    doneAt = 0,
    quietAt = 0,
    wallFly = null,
    quietSaid = [];

  // Two tabs of the same pond would undo each other's work, so the newest one has it and the other one stops.
  const TAB = KEY + '-tab',
    me = Math.random().toString(36).slice(2);
  let mine = false;
  const taken = () => {
    const t = mine && store.get(TAB);
    return !!t && t !== me;
  };
  function claim() {
    mine = store.set(TAB, me);
    addEventListener('storage', e => {
      if (e.key === TAB && e.newValue && e.newValue !== me) lost();
    });
    // The page one comes back to with the Back button has been asleep, and nobody could tell it anything. If the pond has been open somewhere else since,
    // it has gone on there, and this one is out of date.
    addEventListener('pageshow', e => {
      if (!e.persisted || dead || !taken()) return;
      dead = true;
      location.reload();
    });
  }
  function lost() {
    if (dead) return;
    dead = true;
    const ask = () => {
      document.querySelectorAll('dialog').forEach(d => d.close());
      const d = U.sheet(
        '<h2>The pond is open somewhere else</h2><p>It is in another tab. It can only be in one place at a time.</p>',
        'Bring it here',
        () => location.reload(),
        'Leave it there'
      );
      d.addEventListener('close', () => {
        V.only = true;
        V.flies = [];
        V.draw();
        $('#game').inert = true;
        const back = () => {
          for (const k of ['pointerdown', 'keydown']) removeEventListener(k, back);
          ask();
        };
        setTimeout(() => ['pointerdown', 'keydown'].forEach(k => addEventListener(k, back)), 50);
      });
    };
    ask();
  }

  /* ---------- saving: this browser first, in two places (the second one is larder.js), then the person's own cloud row if there is one ---------- */
  const store = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
        return true;
      } catch (e) {
        return false;
      }
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {}
    }
  };
  const open = t => {
    try {
      return TE.loadText(t);
    } catch (e) {
      return null;
    }
  };
  // When a pond was written down. The older ones do not say, and there it is when you were last seen.
  const when = s => s.kept || s.last,
    later = (a, b) => (!a || !b ? a || b : when(b) > when(a) || (when(b) === when(a) && b.last > a.last) ? b : a),
    green = s => s.life.caught < 40 && !s.life.metas; // as good as new
  // Everything up to that moment has been forgotten, or somebody has put another pond in its place. If it still lies about somewhere, it is not there.
  const forgot = () => +store.get(KEY + '-forgot') || 0,
    clock = () => Math.max(Date.now(), forgot(), S ? when(S) : 0, shelf.pond ? when(shelf.pond) : 0);
  // The two places nearly always say the same. If not, the later one is right, unless that one is as good as new and the other one is not: then the browser
  // had forgotten something, and has remembered it again. And if both of them are somebody's evening, he is asked (rival).
  let rival = null;
  function pick(a, b) {
    if (!a || !b) return a || b;
    const x = later(a, b),
      y = x === a ? b : a;
    if (x.born === y.born || green(y)) return x;
    if (green(x)) return y;
    rival = y;
    return x;
  }
  function here() {
    const gone = forgot();
    for (const k of [KEY, KEY + '-b', KEY + '-c']) {
      const s = open(store.get(k));
      if (s && when(s) > gone) return s;
    }
    return null;
  }
  function read() {
    rival = null;
    return pick(here(), shelf.pond) || (TE.sheets.any ? small(store.get(SMALL)) : null);
  }

  // The larder takes a moment to answer. Until it has, nothing is put into it: what lies there may be better than what is on the screen.
  const shelf = { pond: null, told: false, dumb: false, free: false, asked: null };
  function hear(texts) {
    const gone = forgot(),
      all = texts.map(open),
      [a, b] = all.map(s => (s && when(s) > gone ? s : null));
    shelf.told = true;
    shelf.dumb = false;
    shelf.pond = later(a, b);
    TE.larder.use(shelf.pond && shelf.pond === a ? 1 : 0);
    if (all.some(s => s && when(s) <= gone)) {
      if (!shelf.pond) TE.larder.clear();
    } else if (gone && gone < Date.now()) store.del(KEY + '-forgot');
  }
  // fn is called as soon as it has answered. Nobody waits for long: a moment if there is a pond here already, and a little longer if there seems to be none.
  function ready(fn, again) {
    if (!TE.larder.here || (shelf.told && !again)) return fn();
    if (!shelf.asked || again) {
      shelf.asked = (again ? TE.larder.look() : TE.larder.first).then(hear, () => {
        shelf.dumb = true;
      });
      setTimeout(() => shelf.told || (shelf.dumb = true), 8000);
    }
    let over = false;
    const go = () => {
      if (over) return;
      over = true;
      fn();
    };
    shelf.asked.then(() => (over ? overdue() : go()));
    setTimeout(go, here() ? 300 : 1500);
  }
  // It has answered after all, and the game has long begun.
  const began = { when: 0, secs: 0 };
  function overdue() {
    if (!S || dead || shelf.free || !shelf.told) return;
    const b = shelf.pond,
      same = b && b.born === S.born;
    if (!b || (same ? when(b) <= began.when : green(b))) return unlock();
    if (same ? S.life.secs - cloud.idle - began.secs < 20 : green(S)) return adopt(b);
    if (same && !ahead(b)) return unlock();
    choose(b, 'put away in this browser', chose => chose && unlock());
  }
  // From now on both places have the same pond.
  function unlock() {
    shelf.free = true;
    if (!green(S)) write();
  }
  // The small paper game that stood at this address first kept its ponds under a name of its own, and for ever in the same evening: no rain, no odd flies, nobody at the
  // door. Whoever has nothing here yet brings that one along, once, and everything that stood still starts again.
  const SMALL = KEY + '-paper';
  function small(text) {
    try {
      const s = TE.loadText(text),
        f = TE.freshState(Date.now()); // over there nothing of this was ever due
      if (s.life.caught < 20) return null; // as good as new. The first evening is better from its beginning
      for (const k of ['rain', 'nextSpecial', 'act', 'guestIn']) s[k] = f[k];
      s.flags.small = 1;
      return s;
    } catch (e) {
      return null;
    }
  }
  // What he would have told you on the way is not told all at once now.
  function moved() {
    if (!S.flags.small) return;
    delete S.flags.small;
    for (const b of BEATS) if (b.when(S, D, g)) S.flags['b_' + b.id] = 1;
  }
  let turn = 0,
    dead = false;
  // In a frame on somebody else's page Safari only keeps this until it is closed, and so does everything else on an iPhone (larder.js).
  const lent = root.parent !== root && /^Apple/.test(root.navigator.vendor || '');
  let wrote = false;
  function write() {
    if (!S || dead) return '';
    if (taken()) return lost(), '';
    S.kept = Math.max(Date.now(), (S.kept || 0) + 1, forgot() + 1); // later than the one before, also if somebody has put the clock back
    const t = TE.saveText(S); // S.last stays when you were last seen (frame). A tab that closes after a night out of sight still owes you that night
    wrote = store.set(KEY, t);
    if (shelf.free) TE.larder.put(t);
    return t;
  }
  // Will it still be there tomorrow? 'yes', 'tab' as long as the browser is open, 'no', or '' as long as nobody knows yet.
  function lasts() {
    if (TE.larder.well || (wrote && !lent)) return 'yes';
    if (TE.larder.here && !shelf.dumb && !TE.larder.ill) return '';
    return wrote ? 'tab' : 'no';
  }
  function save() {
    const t = write();
    if (!t) return;
    const how = lasts();
    if (/tab|no/.test(how) && !cloud.doc && once('nosave'))
      voice(`This browser ${how === 'tab' ? 'only keeps the pond until it is closed' : 'will not keep the pond'}. Take a copy from Settings.`, { p: 4, need: 1 });
    if (++turn % 8 === 0) store.set(KEY + (turn % 16 ? '-b' : '-c'), t);
  }
  const cloud = {
    doc: null,
    busy: false,
    idle: 0, // what the pond did in this visit before you had seen it: that much further on it only looks
    gift: 0,
    sent: '',
    at: Date.now() - 110000,
    open: false, // the first one after forty seconds, then every two and a half minutes
    me: Math.random().toString(36).slice(2)
  };
  const parse = snap => {
    try {
      return snap.exists ? { save: TE.loadText(snap.data().text), who: snap.data().who } : null;
    } catch (e) {
      return null;
    }
  };
  const ahead = far => far.life.secs > S.life.secs - cloud.idle + 30 && (far.life.made > S.life.made - cloud.gift || far.life.metas > S.life.metas);
  // Nothing is written until the store itself has answered. A copy from the cache may be older than what another device saved.
  async function connect() {
    try {
      if (!root.claude || !root.claude.use) return;
      cloud.asked = true;
      const [db, user] = await Promise.all([root.claude.use('db'), root.claude.use('user')]),
        id = db && user && (await user.id());
      if (!id) return void (cloud.asked = false); // nobody has signed in
      const doc = db.doc('data/users/' + id + '/save');
      let off = null,
        done = false;
      off = doc.onSnapshot(
        snap => {
          if (done || (snap.metadata && (snap.metadata.fromCache || snap.metadata.hasPendingWrites))) return;
          done = true;
          if (off) off();
          cloud.doc = doc;
          const gone = +store.get(KEY + '-gone') || 0;
          if (TE.sheets.any) cloud.small = db.doc('data/users/' + id + '/paper');
          if (!gone || (!snap.exists && !cloud.small) || (snap.exists && snap.data().at > gone)) {
            store.del(KEY + '-gone');
            if (snap.exists || !cloud.small) return settle(parse(snap)); // nothing there, or another device has saved something since
            return cloud.small.get().then(
              old => {
                const s = old.exists && small(old.data().text);
                settle(s ? { save: s, who: old.data().who } : null);
              },
              () => settle(null)
            );
          }
          Promise.all([doc.delete(), cloud.small && cloud.small.delete()]).then(
            () => {
              store.del(KEY + '-gone');
              cloud.open = true;
            },
            () => {}
          );
        },
        () => {}
      );
      if (done && off) off();
    } catch (e) {}
  }
  // Two ponds, one toad. The one that is further on is never replaced without asking.
  function settle(far) {
    if (!far || !ahead(far.save)) {
      cloud.open = true;
      return;
    }
    const again = performance.getEntriesByType && (performance.getEntriesByType('navigation')[0] || {}).type === 'reload';
    // Without asking, unless this browser keeps nothing and has just been round once: it would go round for ever.
    if (green(S) && !(again && !store.set(KEY, TE.saveText(S)))) return adopt(far.save);
    if (cloud.asking) return;
    cloud.open = false;
    choose(far.save, 'from another device', chose => {
      cloud.open = cloud.stay = chose;
    });
  }
  function choose(far, where, then) {
    if (cloud.asking) return;
    cloud.asking = true;
    const one = ({ life: l }) => `${esc(span(l.secs))} of play, ${l.metas + 1} ${l.metas ? 'lives' : 'life'}, ${fmt(l.made)} flies`,
      d = U.sheet(
        `<h2>There is another pond</h2><p>It is yours, ${where}: ${one(far)}.</p><p>This one: ${one(S)}.</p><p>Only one of them can be kept.</p>`,
        'Keep that one',
        () => adopt(far, true),
        'Keep this one'
      );
    // Only the button means stay. Closing it some other way leaves both ponds alone, and it asks again next time.
    let chose = false;
    d.querySelector('[data-no]').addEventListener(
      'click',
      () => {
        chose = true;
      },
      true
    );
    d.onclick = null;
    d.addEventListener('close', () => {
      cloud.asking = false;
      then(chose);
    });
  }
  const esc = t => U.esc(t);
  async function push(quick) {
    if (!cloud.doc || !cloud.open || cloud.busy || dead) return;
    cloud.busy = true;
    try {
      if (!quick && !cloud.stay) {
        const now = parse(await cloud.doc.get());
        if (now && now.who !== cloud.me && ahead(now.save)) {
          cloud.busy = false;
          return settle(now);
        }
        if (dead) return; // forgotten in the meantime
      }
      const text = TE.saveText(S);
      if (text !== cloud.sent) {
        await cloud.doc.set({ text, secs: Math.round(S.life.secs), at: Date.now(), who: cloud.me });
        cloud.sent = text;
        cloud.stay = false;
      }
    } catch (e) {
      if (e && (e.code === 'invalid_argument' || e.code === 'revoked')) cloud.doc = null;
    }
    cloud.busy = false;
  }
  // chosen: he has said so himself. Then it is the latest one from now on, whatever else still lies about somewhere.
  function adopt(s, chosen) {
    if (chosen) {
      const t = clock();
      if (TE.larder.here) store.set(KEY + '-forgot', t);
      s.kept = t + 1;
    } else if (when(s) <= forgot()) s.kept = forgot() + 1; // it is wanted after all
    dead = true;
    if (s.set && s.set.words === undefined && S.set.words) s.set.words = S.set.words; // whoever has read it all here has read it all there
    const t = TE.saveText(s);
    if (!store.set(KEY, t)) root.name = t; // a browser that keeps nothing still keeps the name of the window
    if (!chosen || !TE.larder.here) return location.reload();
    TE.larder.put(t).then(() => location.reload());
    setTimeout(() => location.reload(), 800);
  }
  function wipe() {
    dead = true;
    for (const k of ['', '-b', '-c', '-paper']) store.del(KEY + k);
    if (!cloud.doc && cloud.asked) store.set(KEY + '-gone', Date.now()); // the account has not answered yet, so it is told next time
    const jobs = cloud.doc ? [cloud.doc.delete(), cloud.small && cloud.small.delete()] : [];
    if (TE.larder.here) {
      store.set(KEY + '-forgot', clock());
      jobs.push(TE.larder.clear());
    }
    if (jobs.length)
      Promise.all(jobs)
        .catch(() => {})
        .finally(() => location.reload());
    else location.reload();
    setTimeout(() => location.reload(), 2500);
  }

  /* ---------- the calendar: some days are not like the others ---------- */
  const today = (d = new Date()) => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const season = (d = new Date()) => {
    const k = today(d);
    return k >= '12-24' ? d.getFullYear() : k <= '01-06' ? d.getFullYear() - 1 : 0;
  }; // which year's parcel, if there is one
  let cameAt = -1e9;
  function calendar() {
    if (S.life.caught < 60 || S.life.secs < 210 || S.flags.egg) return;
    const come = !!season() && S.flags.parcel !== season();
    if (!come) {
      delete S.flags.parcelDay; // next year's has a tomorrow of its own
      delete S.flags.parcelRead;
    }
    if (come && S.flags.parcelDay === undefined) S.flags.parcelDay = S.life.days || 0; // the day it came, by the pond's own clock
    const may = come && mayOpen();
    if (may && V.parcel === 'not yet' && S.flags.parcelRead) voice('It is tomorrow.', { p: 3 });
    if (come && !V.parcel) cameAt = performance.now();
    V.parcel = may ? 'now' : come ? 'not yet' : '';
    if (performance.now() - startT < 40000 || performance.now() - cameAt < 3000) return; // first you see it. What he says lies on top of it
    const d = new Date(),
      key = d.getFullYear() + '-' + today(d);
    if (S.flags.day === key) return;
    S.flags.day = key;
    const age = Math.floor((Date.now() - S.born) / 864e5),
      t = TE.text.DAYS[today(d)] || TE.text.AGES[age];
    if (t && !(today(d) === '12-25' && S.flags.parcel === season())) voice(t, { p: 3 }); // it has been opened already
  }
  // Not until tomorrow. That is Christmas Day for you, and for a toad it is the next morning.
  const mayOpen = () => today() !== '12-24' || (S.life.days || 0) > S.flags.parcelDay;
  function openParcel() {
    if (!mayOpen()) {
      A.sfx('tick');
      S.flags.parcelRead = 1;
      V.nudged = V.t;
      return voice('There is a label on it. It says not until tomorrow.', { p: 4, cue: 1, need: 1 });
    }
    S.flags.parcel = season();
    delete S.flags.parcelDay;
    delete S.flags.parcelRead;
    V.parcel = '';
    const [bx, by] = V.parcelAt();
    const n = Math.max(25, Math.floor(g.seconds(120))),
      h = V.hero;
    g.gain(n);
    A.sfx('gold');
    V.burst(bx, by - h.size * 0.1, 26, ['#8cc466', '#e2c069', '#fff6d6', '#6fae4f'], 1.3, 1.5);
    U.travel(n, bx, by - h.size * 0.4);
    voice('It was for you. It is a fly.', { p: 5 });
    save();
  }

  /* ---------- the story ---------- */
  const voice = (t, o) => !!t && !!U.voice(t, o),
    once = id => {
      if (S.flags['b_' + id]) return false;
      S.flags['b_' + id] = 1;
      return true;
    };
  const you = () => {
    const me = g.rares.of(S.me); // one of your rares has a name, and is a frog of some kind as well
    return me ? `${me.m}, a ${TE.rarepage.kind(me)}` : S.body === 'you' ? 'a toad' : 'a ' + low(X.BODY[S.body].name);
  };
  // Every so often there are enough of one kind that they all try twice as hard.
  let prideAt = 0;
  const proud = () => TE.text.PRIDE[prideAt++ % TE.text.PRIDE.length];
  const low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1));
  function story() {
    if (S.flags.egg || TE.lives.on || (TE.finale && TE.finale.on) || (TE.guests && TE.guests.now)) return;
    const L = S.life,
      stage = L.caught >= 6 || L.metas ? 2 : L.caught >= 1 ? 1 : 0;
    if (stage > 1 && TE.page.fetching()) return; // the first shop is not simply there: your tongue is just bringing it in (page.js)
    U.stage(stage);
    calendar();
    if (L.caught === 0) {
      if (performance.now() - startT > 9000 && !S.flags.hint) {
        S.flags.hint = 1;
        voice(matchMedia('(pointer:coarse)').matches ? '(The fly. Tap the fly.)' : '(The fly. Click the fly.)', { p: 9 });
      }
      return;
    }
    for (const b of BEATS)
      if (!S.flags['b_' + b.id] && b.when(S, D, g) && !TE.deliveries.coming(b.id)) {
        S.flags['b_' + b.id] = 1;
        if (b.until && b.until(S, D)) continue;
        voice(b.say, { p: b.p || 2, keep: 1, tag: b.tag, need: b.need, until: b.until && (() => b.until(S, D)), on: b.art === 'tadpole' ? U.tadpole : null });
        break;
      }
    TE.chase.look(); // is it time for the one with the bent wing?
    if (!S.flags.gold1 && S.run.secs > 105 && L.caught >= 30) {
      S.flags.gold1 = 1;
      if (!S.specials.length) g.spawnSpecial('gold');
    }
    if (!S.flags.rain && S.run.secs > 290 && L.metas === 0) g.rain(38);
    if (L.metas && !S.run.broody && D.spawnNow >= S.laid * 0.5) {
      S.run.broody = 1;
      voice(TE.text.BROODY[(L.metas - 1) % TE.text.BROODY.length], { p: 2, keep: 1 });
    }
    // the fly writes to you from wherever it is now
    const next = g.ladder[S.run.marks];
    if (cardAt && performance.now() > cardAt && !document.querySelector('.back,.post')) {
      cardAt = 0;
      deliver();
    }
    // something on the wall
    if (!wallFly && L.caught >= 250 && L.secs > 420 && stage === 2) {
      // counted in time you have spent here, whichever life it is, and it goes on from where it was the next time you look in
      if (!S.flags.wallAt) S.flags.wallAt = L.secs + (L.wall ? rnd(300, 620) : 20);
      else if (L.secs > S.flags.wallAt && U.tab === 'pond' && !document.querySelector('dialog')) {
        S.flags.wallAt = 0;
        landOnWall();
      }
    }
    if (performance.now() > quietAt && quietAt && performance.now() - U.spoke() < 20000) quietAt = performance.now() + 8000; // it is not quiet yet
    else if (performance.now() > quietAt) {
      if (quietAt) {
        const ok = TE.text.QUIET.filter(q => !quietSaid.includes(q) && (!q[1] || q[1](S, D))),
          q = ok[Math.floor(Math.random() * ok.length)];
        if (q) {
          voice(q[0], { p: 0 });
          quietSaid.push(q);
          if (quietSaid.length > 16) quietSaid.shift();
        }
      }
      quietAt = performance.now() + rnd(95, 200) * 1000;
    }
    // nothing to do is allowed
    if (performance.now() > doneAt && S.quiet > 20 && D.income > 0) {
      doneAt = performance.now() + 30000;
      const inc = D.income,
        soon = Math.min(g.stretchCost(), ...X.TOADS.filter(q => g.toadShown(q.id)).map(q => g.toadCost(q.id)), ...g.upgradesOpen().map(g.upCost));
      if ((soon - S.flies) / inc > 540) {
        doneAt = performance.now() + 1500000;
        voice('That is everything for now. They will be here.');
      }
    }
  }
  // quietly: it counts as delivered, and whoever asked will bring it in a moment
  function deliver(quietly) {
    const at = S.flags.card;
    if (!at || S.cards.includes(at) || TE.chase.late(S, at) || !CARDS.some(c => c.at === at)) return;
    S.flags.card = 0;
    S.cards.push(at);
    if (!quietly) bring(at);
    return at;
  }
  // One letter at a time. If there is something else to look at the post is a little late, but not by more than this, and it does not come in
  // the middle of a sentence.
  function bring(at, left = 20) {
    if (V.egg || V.leaving) return U.news('cards'); // eggs do not get any post. It is in the Guide
    const full = !!document.querySelector('.post'),
      busy = V.taken() || TE.moments.next.length > 0; // or it is just about to begin
    if (!full && (left <= 0 || !(busy || U.reading()))) return arrive(at, at === CARDS[0].at);
    if (!full && !busy) U.hold(0.6);
    V.after(0.5, () => bring(at, left - (full ? 0 : 0.5)));
  }
  // first: nobody has ever written to you before, so you do not know what that is on the water, and will certainly be told.
  function arrive(at, first) {
    const n = U.el('button', 'post', '<canvas width="96" height="72"></canvas>');
    n.setAttribute('aria-label', 'A postcard');
    const f = TE.icons && TE.icons.UI && TE.icons.UI.card;
    U.icon(
      n.firstChild,
      56,
      f ||
        (c => {
          c.fillStyle = '#fffdf4';
          c.fillRect(-17, -11, 34, 22);
          c.fillStyle = '#d6305d';
          c.fillRect(8, -8, 6, 7);
        })
    );
    n.onclick = () => {
      n.remove();
      const d = U.dialog('', 'plain');
      d.prepend(U.postcard(at));
      if (TE.letters) TE.letters.reply(d, at);
    };
    $('#pond').append(n);
    setTimeout(() => {
      if (!n.isConnected) return;
      n.remove();
      U.news('cards'); // it is in the Guide now
    }, 60000);
    voice('There is a postcard for you.', { p: first ? 4 : 2, cue: first, until: () => !n.isConnected }); // unless you have it already
  }
  function landOnWall() {
    const box = $('#bank').getBoundingClientRect();
    if (box.width < 100) return;
    const n = U.el('button', 'wallfly', '<canvas></canvas>');
    n.setAttribute('aria-label', 'A fly, on the wall');
    U.odd(n.firstChild, 44, 'fly', 0.1);
    n.style.left = rnd(0.25, 0.8) * box.width + 'px';
    n.style.top = rnd(0.25, 0.7) * box.height + 'px';
    $('#bank').append(n);
    wallFly = n;
    if (once('wall')) voice(SAY.wall, { p: 3, cue: 1, now: 1, tag: 'wall' });
    const gone = setTimeout(() => {
      n.classList.add('off');
      setTimeout(() => n.remove(), 500);
      wallFly = null;
    }, 26000);
    n.onclick = () => {
      if (wallFly !== n) return;
      wallFly = null;
      clearTimeout(gone);
      const r = n.getBoundingClientRect(),
        first = once('wallGot'),
        got = () => {
          n.remove();
          if (first) voice(SAY.wallGot, { p: 3, cue: 1, now: 1, tag: 'wall' });
        },
        down = () => {
          const m = V.mouthOf(V.hero);
          A.sfx('gold');
          U.travel(g.wall(), m.x, m.y - V.hero.size * 0.6);
        };
      const hit = () => {
          got();
          A.sfx('lick', { streak: 12 });
        },
        place = { x: r.left + r.width / 2, y: r.top + r.height / 2, art: n.firstChild, size: 44, hit };
      if (TE.page.lick(place, { home: down, slow: 1.25, first: first && SAY.wallGot })) return;
      got();
      down();
    };
  }
  // The tongue leaves the pond and crosses the page: see page.js. host: something that lies on top of the page, such as a letter.
  function lickPage(x, y, hit, host) {
    if (!TE.page.lick({ x, y, hit: () => void hit() }, { host, slow: 1.25 })) hit();
  }

  /* ---------- who gets told about what ---------- */
  function wire() {
    g.on('air', () => voice('That was air.', { p: 0.9 }))
      .on('lick', p => V.autoLick(p.id, p.n))
      .on('toad', p => {
        if (p.gift && TE.prizes.gift(p)) return;
        V.syncToads();
        TE.arrivals.bought(p);
      })
      .on('passed', () => {
        voice(once('passed') ? 'This is as far as your mother got.' : 'Past your mother. She is waving.', { p: 4 });
        if (D.reach > S.life.best) voice('Nobody in the family has been here before.', { p: 3 });
      })
      .on('milestone', p => {
        const k = p.id + p.n,
          heard = S.told[k];
        S.told[k] = 1;
        if (heard && p.auto) return;
        const by = TE.arrivals.double(p.id);
        const n = low(X.TOAD[p.id].many);
        if (p.n >= 25 && !heard && by < 4)
          voice(p.id === 'surinam' ? `${fmt(p.n)} ${n}. It is best not to look at them all at once.` : `${fmt(p.n)} ${n}. ${proud()}`);
      })
      .on('saved', p => voice(`You saved up for ${p.n > 1 ? 'these' : 'this'}${p.unseen ? ' while you were out' : ''}. ${U.goal(p, 'had')}.`, { p: 3, keep: 1 }))
      .on('stretch', p => {
        V.hero.sqv = p.auto ? -3 : -7;
        if (!p.auto) TE.moments.stretch(p.n);
      })
      .on('upgrade', u => {
        // The joke is told by him where there is no room for it on the card. What it looks like is up to the shop: see serve() in ui.js
        if (!S.told[u.id] && u.id !== 'reflex1' && !U.roomy() && voice(`${u.name}. ${u.joke}`, { p: 0.5 })) S.told[u.id] = 1;
        TE.deliveries.bought(u); // and if it is something that stands in the pond, it comes there by itself
      })
      .on('gene', () => {
        V.hero.hats = S.worn;
      })
      .on('mark', p => {
        const L = g.ladder,
          nx = L[S.run.marks];
        if (!p.first) return p.auto || TE.lives.on || TE.moments.pass(p.mark); // on: you have hatched with it already behind you
        const to = nx && nx.m < g.moonM() ? nx : X.MARK.moon,
          post = !S.life.eclipses && S.flags.card !== to.id && deliver(true);
        const brow = p.mark.id === 'eyebrow';
        if (brow) TE.chase.owe(S); // after that there is the title, even if the page is closed before he has got his tongue up there
        // one thing at a time: first the lick, then what it was, then where the fly is now, and then the post, if it was still on its way
        TE.moments.reach(p.mark, cue => {
          voice(p.mark.say, { p: 4, cue, now: 1 });
          if (!brow && !S.life.eclipses) voice(to.fly, { p: 3, tag: 'fly' });
          if (post) bring(post);
        });
        if (!TE.chase.writes(S, to.id)) return;
        S.flags.card = to.id;
        cardAt = performance.now() + (to.id === 'daisy' ? rnd(30, 45) : rnd(35, 70)) * 1000;
      })
      .on('odd', p => {
        // if it has made something with the last one, that joke goes first
        const tell = () => voice(`${X.SPECIAL[p.type].name}. ${X.SPECIAL[p.type].joke}`, { p: 3 });
        if (p.isNew && p.byHand) V.after(0.05, () => V.after(TE.pairs ? TE.pairs.busy() : 0, tell));
      })
      .on('wrapped', p => {
        if (p.first) voice('This is Susan. She came with the pond. She will keep that one for you. Tap it when you want it.', { p: 4, need: 1 });
      })
      .on('croak', p => V.bigCroak(p))
      .on('thaw', p => TE.prizes.thaw(p.n))
      .on('born', () => V.birth())
      .on('rain', p => {
        V.flash = 1;
        A.sfx('thunder');
        if (p.first) voice(SAY.rain, { p: 3 });
      })
      .on('stork', id => {
        V.syncToads(true);
        TE.deliveries.thrill();
        voice(`The king has eaten one of the ${low(X.TOAD[id].many)}.${once('decisive') ? ' He is very decisive.' : ''}`);
      })
      // A hundred of them have become one, and that is hours of work: it is written down at once. What there is to be seen of it is in the pond.
      .on('gilded', () => {
        for (let i = 0; i < 9; i++) setTimeout(() => A.sfx('gilt', { deg: i, level: 0.45 + i * 0.05, pan: 0.6 - i * 0.07 }), i * 95);
        save();
      })
      .on('ach', a => {
        V.hero.warts = D.warts + 1;
        // The one for the fly on your nose comes when everybody is talking, and it is the only thing you get for it.
        if (a.id === 'e9') V.after(S.life.caught ? 0.8 : 4.4, () => voice(`You have a new wart. ${a.name}. All flies +1%.`, { p: 5 }));
        else voice(`You have a new wart. ${a.name}. All flies +1%.`, { p: D.warts > 3 || (!S.life.metas && S.flags.title !== 2) ? 0.5 : 1 }); // before the title, and after a few of them, only if nobody else is waiting to speak
        if (D.warts < 3) U.refresh();
      })
      .on('hat', h => {
        voice(h.say || (h.id === 'leaf' ? 'You have a leaf on your head. It is a hat now.' : `You have a new hat. ${h.name}.${!S.flags.egg && D.hatSlots && once('hatlife') ? ' It is for the next life.' : ''}`), { p: 3 });
      })
      .on('wear', () => {
        V.hero.hats = S.worn;
      })
      .on('wish', what => {
        if (what === 'warts') V.hero.warts = D.warts;
      })
      .on('star', p => voice(`A star, for ${p.pond.name.toLowerCase()}. ${p.pond.stars[p.i].does}.`, { p: 2 }))
      .on('parcel', openParcel)
      .on('moonTap', moonTap)
      .on('streakEnd', p => p.pay && V.burp(p.n, p.pay))
      .on('full', p => {
        // It keeps for a moment, if your tongue is somewhere else, or if you are just being told where the fly has gone. On the first evening
        // your own eyebrow comes before it, and the title.
        const early = () => !S.life.metas && S.flags.bent && (!S.marks.eyebrow || S.flags.title === 1),
          busy = left => early() || V.big > 0 || V.stage.glass() || V.stage.chase() || U.telling(SAY.daisy) || (left > 7 && V.stage.pairs()),
          go = left => {
            const wait = left > 0 && busy(left);
            if (!S.flags.b_bigburp && !(wait && early()) && !U.telling(SAY.daisy)) U.hold(0.7); // and there is something to be said about the first one
            wait ? V.after(0.25, () => go(left - 0.25)) : V.burp(p.n, 0, true);
          };
        go(12);
      })
      .on('burp', b => {
        if (!b.great) return once('burp') && voice(`You have burped. It was worth ${fmt(b.pay)} ${b.pay === 1 ? 'fly' : 'flies'}.`, { p: 2, until: () => !!S.flags.b_bigburp });
        const n = S.life.burps,
          first = once('bigburp');
        if (first) once('burp'); // the small ones need no introduction after that
        if (first) voice('That was you.', { p: 4, cue: 1, now: 1 });
        else if (n >= 3 && once('bigburp3')) voice('They stay like that for a few seconds. They are worth double.', { p: 3 });
        else if (n >= 10 && once('bigburp10')) voice('Everybody has agreed not to mention it.', { p: 3 });
        const list = V.toads.filter(q => !q.dropY && !q.up);
        if (list.length && (first || Math.random() < 0.4)) {
          const q = list[Math.floor(Math.random() * list.length)];
          setTimeout(() => V.say(q, q.id === 'peeper' ? 'mine was louder' : TE.text.BURPED[Math.floor(Math.random() * TE.text.BURPED.length)], q.name, 1.7), 500);
        }
      })
      .on('pet', (q, part) => {
        S.life.pets++;
        S.quiet = 0;
        if (q.hero && S.life.eclipses && (!part || part === 'belly')) inside();
      })
      .on('onCow', q => {
        A.sfx('moo');
        const k = V.cowAt[0];
        V.say({ x: k[0] + k[2] * 0.5, y: k[1], size: k[2] * 0.8, dropY: 0, hop: 0 }, 'moo', 'The cow');
        if (once('onCow')) voice('There is a toad on the cow. They have both decided not to make a thing of it.', { p: 3 });
      })
      .on('inWeb', () => {
        if (once('inWeb')) voice('Susan has handed it back.', { p: 3 });
      })
      .on('stacked', () => voice('You have put one on top of the other. They seem to be all right with it.', { p: 3 }))
      .on('noTongue', () => {
        if (performance.now() - idleT > 6000) {
          idleT = performance.now();
          voice(SAY.noTongue, { need: 1 });
        }
      })
      .on('act', p => {
        V.moon.act = p.act.id;
        if (p.act.id === 'rock')
          setTimeout(() => {
            V.flash = 0.6;
            V.shake = V.calm ? 0 : 1;
            V.splash(V.W * 0.62, V.waterY(0.4), V.U * 0.3);
            A.sfx('thunder');
          }, 700);
        voice(p.act.say, { p: p.first ? 3 : 0 }); // after the first time only if nobody else is speaking
      })
      .on('actEnd', () => {
        V.moon.act = '';
      })
      .on('arrives', q => {
        voice(q.come, { p: 5 });
        save();
      })
      .on('touch', q => {
        voice(q.touch, { p: 6, need: 1 });
        if (S.flags.card) {
          cardAt = 0;
          deliver();
        }
      })
      // The first time that is all he says. After that you know what it is about, and only have to be told where it is done.
      .on('ready', q => {
        voice(!S.life.eclipses ? SAY.ready : q.id === 'earth' ? SAY.readyEarth : SAY.readyNext.replace('{name}', q.name), { p: 8 });
        if (!S.life.eclipses) TE.finale && TE.finale.gather();
      });
  }
  // What he says about the Moon the nth time that you try to lick it.
  // Whoever comes after her has a few lines of its own (data.js, taps), and each of them is said once.
  const moonSays = n => (n < SAY.moon.length && !S.life.eclipses ? (n || innerWidth > 639 ? SAY.moon[n] : SAY.moonShort).replace('{reach}', dist(D.reach)) : '');
  function moonTap() {
    S.quiet = 0;
    if (TE.chase.now) return TE.chase.hurry(); // there is something in front of it
    if (g.isReady() && TE.finale) return TE.finale.play();
    if (S.course || S.life.eclipses) return lickSky();
    const n = S.life.moonTaps++,
      k = 0.3 + (0.62 * Math.log(D.reach / 0.1)) / Math.log(g.moonM() / 0.1),
      m = V.mouthOf(V.hero),
      x = m.x + (V.moon.x * V.W - m.x) * k,
      y = m.y + (V.moon.y * V.H - m.y) * k;
    if (g.canLick()) V.shoot(V.hero, { x, y, dead: true });
    A.sfx('miss');
    const up = $('#game').dataset.stage < 2 ? V.U * 0.08 : 10; // before there is a shop he speaks from just above your head, and in larger letters
    if (D.reach < g.moonM()) V.pop(x, y - up, TE.chase.short(D.reach, g.moonM()), { size: V.U * 0.036, life: 2.2, need: true });
    else voice('You are not heavy enough yet. You would go up.', { p: 4, need: 1 });
    voice(moonSays(n), { p: 3, cue: 1, now: 1 });
  }
  function lickSky() {
    const q = g.meal(),
      m = V.mouthOf(V.hero);
    if (!q) return voice(SAY.nobody, { p: 3, cue: 1, now: 1, need: 1, tag: 'sky' });
    S.life.moonTaps++;
    const ground = S.course > 0 && g.dark(), // that is what you are sitting on, and one licks it between one's feet
      far = g.moonM(),
      k = D.reach >= far ? 0.92 : 0.3 + (0.62 * Math.log(D.reach / 0.1)) / Math.log(far / 0.1),
      x = ground ? V.hero.x + V.U * 0.16 : m.x + (V.moon.x * V.W - m.x) * k,
      y = ground ? Math.min(V.H - V.U * 0.02, V.hero.y + V.U * 0.05) : m.y + (V.moon.y * V.H - m.y) * k;
    if (g.canLick()) V.shoot(V.hero, { x, y, dead: true });
    A.sfx('miss');
    V.pop(x, y - (ground ? V.U * 0.06 : 10), D.reach < far ? TE.chase.short(D.reach, far) : `${fmt(Math.max(1, g.moonW() - S.run.made))} flies short`, { size: V.U * 0.036, life: 2.2, need: true });
    const id = 'tap.' + q.id,
      n = S.told[id] || 0;
    if (!q.taps || n >= q.taps.length) return;
    inTurn(id, q.taps[n]);
  }
  // Said once each, one after the other. It only counts once he has got round to it, and whoever presses twice does not cut it short.
  let turnAt = -9;
  function inTurn(id, line) {
    if (V.t - turnAt < 4) return;
    voice(line, {
      p: 3,
      cue: 1,
      now: 1,
      on: () => {
        S.told[id] = (S.told[id] || 0) + 1;
        turnAt = V.t;
      }
    });
  }
  // You press on your stomach. It gives a little, something in there hums, and now and then there is something to be said about it.
  let hummed = -9;
  function inside() {
    V.pressed = V.t;
    if (V.t - hummed > 0.9) {
      hummed = V.t;
      A.sfx('within', { n: D.eaten });
    }
    const n = D.eaten,
      i = SAY.within.findIndex(([least], i) => n >= least && !S.told['in.' + i]);
    if (i >= 0) inTurn('in.' + i, SAY.within[i][1]);
  }
  // The box with your name in it has heard some of them before.
  const NAMED = {
    gerald: 'There is already a Gerald. He says that there is room.',
    susan: 'Susan has looked up.',
    keith: 'There is a Keith already. He rules over the flies, and does not like to talk about it.',
    fly: 'Everybody has gone very quiet.',
    moon: 'No.',
    cow: 'Moo.',
    toad: 'Yes.',
    frog: 'There has been a short silence.',
    nobody: 'Nobody has said anything.',
    prince: 'Nobody has kissed you so far. It is early.'
  };
  // Whatever it gives back: this was a wish and not a name, and you are called what you were called before.
  function named(t) {
    const w = TE.names.tried(t);
    if (w) {
      voice(w.say, { p: 4, now: 1, need: 1 });
      if (w.wish) V.hero.sqv = 9;
      return w.wish;
    }
    const k = t
        .trim()
        .toLowerCase()
        .replace(/^(a|the) /, ''),
      n = Object.values(TE.text.NAMES)
        .flat()
        .find(n => n.toLowerCase() === k);
    voice(NAMED[k] || (n && `There is already a ${n}. There is always room for another ${n}.`), { p: 4 });
  }

  // A low note, and round it as many small ones as there are large things in there, up to six
  {
    const { tone, hz, degree } = A.kit,
      night = () => A.state.night > 0.5;
    A.SFX.within = (d, t, o) => {
      const f = hz(degree(0, night()));
      tone(d, t, 'sine', [[0, f * 0.49], [0.4, f * 0.51], [1.1, f * 0.5]], [[0.1, 0.2], [0.5, 0.13], [1.2, 0]]);
      for (let i = 0; i < Math.min(6, o.n || 1); i++) tone(d, t + 0.12 + i * 0.13, 'sine', [[0, hz(degree(i, night()) + 12)]], [[0.05, 0.045], [0.55, 0]]);
    };
  }

  /* ---------- between lives ---------- */
  function askMeta() {
    g.recalc();
    if (!D.canMeta || (TE.finale && TE.finale.on)) return;
    const first = !S.life.metas;
    U.sheet(
      `<h2>${first ? 'Start again?' : 'Again?'}</h2><p>You lay <b>${fmt(D.spawnNow)} spawn</b>, and wake up as an egg.</p><p>You lose your flies, your toads, ${Object.keys(S.giga).length > D.add('giga.keep') ? (D.add('giga.keep') ? 'all but one of your giga frogs, ' : 'giga frogs included, ') : ''}your improvements${S.run.king ? `, your king${S.run.queen ? ' and queen' : ''}` : ''} and the length of your tongue. You keep your spawn and genes, ${S.rares.length ? `your rare frogs${S.eggs.length ? ' and what is in the nest' : ''}, ` : ''}${S.axo ? 'your axolotls, ' : ''}${S.golden ? 'your golden toads, ' : ''}${S.gild.lv ? 'the giga golden frog, ' : ''}${S.life.eclipses ? 'what is in your stomach and what it does for you, ' : ''}your hats and warts, everything you have licked, and anything your tongue has learned to do.${first ? ' Gerald says he will wait.' : ''}</p>`,
      first ? 'Lay the spawn' : `Lay ${fmt(D.spawnNow)} spawn`,
      meta,
      first ? 'Not yet' : 'Not yet'
    );
  }
  // The rules only change once it is dark, so nothing is lost if you walk away in the middle.
  function meta() {
    if (D.canMeta) TE.lives.farewell(D.spawnNow, becomeEgg);
  }
  function becomeEgg(inside) {
    if (!(inside === true ? g.enter() : g.metamorphose())) return;
    S.flags.egg = 1;
    for (const n of document.querySelectorAll('.wallfly,.post,.back,#climb > *')) n.remove();
    wallFly = null;
    V.moon.act = '';
    V.toads = [];
    V.flies = [];
    V.owed = {};
    V.earned = 0;
    V.enterEgg(S.body);
    U.hush();
    U.openEgg();
    if (!TE.inside.egg()) voice(S.life.metas === 1 ? 'You are an egg. There are a few thousand of you.' : 'You are an egg. There is no fly.', { p: 5, secs: 7 });
    if (S.life.metas === 1 && !S.galaxy) voice('One of you has a good feeling about this.', { p: 4 });
    save();
    push();
  }
  // And they only change again when you have landed.
  function hatch(body, pond, me) {
    if (S.flags.egg) TE.lives.hatch(() => land(body, pond, me));
  }
  function land(body, pond, me) {
    S.flags.egg = 0;
    g.hatch(body, pond, me);
    V.leaveEgg();
    V.makeHero(S.body);
    V.hero.hats = S.worn;
    V.hero.warts = D.warts;
    V.toads = [];
    U.closeEgg();
    U.hush();
    if (!TE.inside.land()) voice(`You are ${you()}. There is a fly. Gerald is here.`, { p: 5 });
    if (S.mum && !TE.inside.mum())
      voice(
        S.life.metas === 1
          ? `There is an old toad on the bank. That is your mother. She got to ${dist(S.mum.best)}. She says it was windy.`
          : `Your mother got to ${dist(S.mum.best)}. ${TE.text.BANK[(S.life.metas - 2) % TE.text.BANK.length]}`,
        { p: 4, secs: 7 }
      );
    const P = X.POND[S.pond],
      Y = X.BODY[S.body];
    if (Y.say && !S.bodies[S.body]) voice(Y.say, { p: 4 });
    if (P.say && !S.stars[P.id]) voice(P.say, { p: 4 });
    save();
  }

  /* ---------- settings ---------- */
  function options() {
    const o = S.set,
      // Only what is true, and nothing about tomorrow that nobody can know.
      where = () => {
        const how = lasts(),
          there = cloud.doc && cloud.sent;
        if (how === 'yes' && !there && (lent || g.noKeys))
          return `It is saved in this browser, unless this is a private window. ${g.noKeys ? 'Phones and tablets tidy' : 'Safari tidies'} up without asking, so take a copy now and then.`;
        if (how === 'yes') return `It is saved in this browser${there ? ' and to your account' : ''}. You can also take a copy.`;
        if (there) return 'It is saved to your account. You can also take a copy.';
        if (!how) return 'It is being put away.';
        return how === 'tab' ? 'It is only kept until this browser is closed, so take a copy.' : 'This browser will not keep it, so take a copy.';
      },
      bar = (k, t) =>
        `<label class="bar"><span>${t}</span><input type="range" min="0" max="100" value="${Math.round(A.vol[k] * 100)}" data-v="${k}" id="v-${k}"></label>`,
      still = matchMedia('(prefers-reduced-motion:reduce)').matches,
      tick = (k, t, h, on) =>
        `<label class="tick"><input type="checkbox" data-o="${k}" id="o-${k}" ${on ? 'checked disabled' : o[k] ? 'checked' : ''}><span><b>${t}</b><small>${h}</small></span></label>`,
      words = `<div class="words" role="radiogroup" aria-labelledby="wordsName" aria-describedby="wordsSay"><b id="wordsName">Words on the pond</b><small id="wordsSay">For whoever has heard it all before. Prices stay, and so does what you have to know.</small><span class="seg">${['All of them', 'Small', 'Only the useful ones']
        .map((t, i) => `<label><input type="radio" name="words" value="${i}" id="o-words${i}"${TE.wordy(o) === i ? ' checked' : ''}><span>${t}</span></label>`)
        .join('')}</span></div>`,
      buys = g.instincts(),
      rest = ['croak'].filter(k => D.add('auto.' + k)), // what does itself, but does not buy anything
      inst = [...(buys.length ? ['', ...buys] : []), ...rest],
      names = {
        '': ['Auto-buy', S.save ? `waiting until you have ${U.goal(S.save, 'a')}. The same switch is at the top of the shop` : 'all of it at once. The same switch is at the top of the shop'],
        toads: ['Buys toads', 'whenever one costs less than a fifth of your flies'],
        stretch: ['Buys stretches', 'whenever one costs less than a third'],
        up: ['Buys improvements', 'whenever one costs less than half'],
        croak: ['Croaks by itself', 'whenever it can']
      };
    write();
    const d = U.dialog(
      `<h2>Settings</h2>${bar('master', 'Everything')}${bar('sfx', 'Catching')}${bar('chorus', 'The chorus')}${bar('air', 'Weather and water')}${inst.length ? '<h3>Instincts</h3>' + inst.map(k => `<label class="tick${buys.includes(k) ? ' under' : ''}"><input type="checkbox" data-a="${k}" id="a-${k || 'all'}"><span><b>${names[k][0]}</b><small>${names[k][1]}</small></span></label>`).join('') : ''}<h3>Comfort</h3>${tick('hover', 'Sweep without holding', 'just move the pointer over the flies')}${tick('bigFlies', 'Bigger flies', 'easier to see, easier to catch')}${tick('calm', 'Calm', 'no shaking or flashing, fewer sparkles' + (still ? '. Your device already asks for this' : ''), still)}${words}<h3 class="keys">Keys</h3><p class="soft keys">${D.bar ? 'Space catches the nearest fly, and goes on catching for as long as you hold it.' : `Space catches nothing until you have bought ${X.UP.bar.name}.`} If you have no mouse, go to the pond with Tab, and Enter catches one fly at a time. C croaks. S stretches. M licks ${S.life.eclipses ? 'whatever is up there' : 'the Moon'}. W opens what Susan has wrapped, and F asks her to fetch one. A switches auto-buy on and off. B brings you a box, or opens it. E sits on an egg, or lets somebody out of it.</p><h3>Your pond, as text</h3><p class="soft" id="saveWhere">${where()}</p><p class="ask"><button class="quiet" id="bCopy">Copy my pond</button></p><textarea id="saveText" rows="3" spellcheck="false" aria-label="Save text"></textarea><p class="ask"><button class="quiet" id="bLoad">Replace this pond with the one in the box</button></p><p class="ask"><claude-share hidden><button class="quiet">Show somebody</button></claude-share><button class="quiet" id="bWipe">Forget everything</button></p>`
    );
    const box = d.querySelector('#saveText');
    box.value = TE.saveText(S);
    if (!lasts()) {
      const look = () => d.open && (lasts() ? (d.querySelector('#saveWhere').textContent = where()) : setTimeout(look, 300));
      setTimeout(look, 60);
    }
    TE.strip.settings(d); // whether abilities go off by themselves, and which keys they are on
    d.querySelectorAll('[data-v]').forEach(
      i =>
        (i.oninput = () => {
          A.vol[i.dataset.v] = i.value / 100;
          o.vol = { ...A.vol };
          A.applyVolume();
        })
    );
    d.querySelectorAll('[data-o]').forEach(
      i =>
        (i.onchange = () => {
          o[i.dataset.o] = i.checked ? 1 : 0;
          comfort();
        })
    );
    d.querySelectorAll('[name="words"]').forEach(
      i =>
        (i.onchange = () => {
          o.words = +i.value;
          comfort();
          U.refresh();
        })
    );
    // They always show what is really going on, and so does the bar in the shop, so when one of them changes they all have another look.
    const autos = d.querySelectorAll('[data-a]'),
      agree = () => autos.forEach(i => (i.checked = rest.includes(i.dataset.a) ? S.auto[i.dataset.a] !== 0 : g.buying(i.dataset.a)));
    agree();
    autos.forEach(
      i =>
        (i.onchange = () => {
          if (rest.includes(i.dataset.a)) S.auto[i.dataset.a] = i.checked ? 1 : 0;
          else g.setBuying(i.dataset.a, i.checked);
          agree();
          U.refresh();
        })
    );
    d.querySelector('#bCopy').onclick = async e => {
      box.value = TE.saveText(S);
      box.select();
      try {
        await navigator.clipboard.writeText(box.value);
        e.target.textContent = 'Copied';
      } catch (_) {
        e.target.textContent = 'Select it and copy';
      }
    };
    d.querySelector('#bLoad').onclick = e => {
      let other;
      try {
        other = TE.loadText(box.value);
      } catch (_) {
        e.target.textContent = 'That is not a toad';
        return;
      }
      d.close();
      U.sheet('<h2>Replace this pond?</h2><p>The one in the box comes here, and the one you have now is lost.</p>', 'Replace it', () => adopt(other, true), 'Keep this one');
    };
    d.querySelector('#bWipe').onclick = () => {
      d.close();
      U.sheet(
        '<h2>Forget everything?</h2><p>The pond, the genes, the hats, the postcards, Gerald. This cannot be undone.</p>',
        'Forget it all',
        wipe,
        'Keep it'
      );
    };
  }
  function comfort() {
    const o = S.set;
    V.calm = !!o.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
    document.documentElement.classList.toggle('calm', V.calm);
    V.hover = !!o.hover;
    V.bigFlies = o.bigFlies ? 1.45 : 1;
    V.words = TE.wordy(o); // how much is written (core.js). What that means for the page is in css/words.css
    document.documentElement.dataset.words = ['all', 'small', 'few'][V.words];
    if (o.vol) Object.assign(A.vol, o.vol);
    A.muted = !!o.mute;
    A.applyVolume();
    setTimeout(() => A.pause(document.hidden), 250);
    soundIcon();
  }
  function soundIcon() {
    $('#btnSound').innerHTML =
      `<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>${A.muted ? '<path d="M16 9.500l5 5m0-5l-5 5"/>' : '<path d="M15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11"/>'}</svg>`;
    $('#btnSound').setAttribute('aria-pressed', !A.muted);
    $('#btnMenu').innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }

  /* ---------- the clock ---------- */
  const safely = (fn, after) => {
    try {
      fn();
    } catch (e) {
      if (after) after();
      V.oops(e);
    }
  };
  function frame(now) {
    requestAnimationFrame(frame);
    const real = (Date.now() - S.last) / 1000,
      dt = Math.max(0, Math.min(0.1, (now - lastFrame) / 1000)); // the first one can be a moment before it all began
    lastFrame = now;
    if (document.hidden || dead) return;
    // Nothing goes on before you are awake, and whatever that comes to is added to the time you were gone.
    if (TE.title && TE.title.on) {
      safely(() => TE.title.step(dt));
      return safely(
        () => V.draw(),
        () => V.mend(V.c)
      );
    }
    const still = S.flags.egg || TE.lives.on || (TE.finale && TE.finale.on);
    if (real > 8 && (!still || S.flags.ending)) back(real); // the ending may be left open for a night as well
    else if (!still) g.tick(Math.min(real > 0 ? real : dt, 8));
    S.last = Date.now();
    // Whatever goes wrong in one of these, the others still have their turn, and your pond is still saved.
    safely(() => V.step(dt));
    safely(() => U.roll(dt));
    if (TE.guests) safely(() => TE.guests.step(dt));
    if (TE.letters) safely(() => TE.letters.step(dt));
    if (TE.sky) safely(() => TE.sky.step(dt));
    safely(
      () => V.draw(),
      () => V.mend(V.c)
    );
    if (TE.finale && TE.finale.on) safely(() => TE.finale.step(dt));
    if ((uiT += dt) > 0.12) {
      safely(() => U.update(uiT));
      uiT = 0;
    }
    if ((storyT += dt) > 0.25) {
      storyT = 0;
      safely(story);
      if (!(TE.finale && TE.finale.on)) V.moon.gone = !!S.flags.moonless;
    }
    if ((saveT += dt) > 12) {
      saveT = 0;
      save();
    }
    if (Date.now() - cloud.at > 150000) {
      push();
      cloud.at = Date.now();
    }
    // A machine that is struggling gets a slightly softer picture, and gets the sharp one back when it has recovered.
    if (dt > 0.045) {
      if ((slowT += dt) > 3 && !V.slow) {
        V.slow = true;
        slowT = fastT = 0;
        V.resize();
      }
    } else {
      slowT = Math.max(0, slowT - dt * 0.5);
      if (V.slow && backs < 2 && (fastT += dt) > 20) {
        fastT = 0;
        backs++;
        V.slow = false;
        V.resize();
      }
    }
  }
  // Coming back after some time: the pond did not stop.
  function back(secs) {
    S.last = Date.now();
    const { secs: was, made } = S.life,
      r = g.away(secs);
    cloud.idle += S.life.secs - was;
    cloud.gift += S.life.made - made;
    V.syncToads(true);
    TE.court.settle();
    V.purpleUp = r.secs > 60 && D.toad.purple.n ? 3 : 0;
    if (secs > 60 && r.flies > 0 && !S.flags.ending) {
      r.note = TE.guests ? TE.guests.left(secs) : '';
      if (S.run.court) r.note += (r.note && ' ') + TE.court.news();
      if (S.save) r.note += (r.note && ' ') + `You are still saving up for ${U.goal(S.save, 'a')}.`;
      U.sayAway(r);
      if (S.flags.card) cardAt = performance.now() + 4000;
      const h = new Date().getHours();
      if (secs > 1800 && h >= 2 && h < 5)
        voice(`It is ${h === 2 ? 'two' : h === 3 ? 'three' : 'four'} in the morning where you are. The toads have an excuse.`, { p: 2 });
      if (S.life.longest > 6 * 3600) g.giveHat('pot');
    }
  }

  // The pond that is going to be opened, only to see which pictures it needs. Nothing is changed by it.
  function peek(hot) {
    if (!TE.sheets.any) return null;
    try {
      return (hot && hot.save && TE.loadText(hot.save)) || read();
    } catch (e) {
      return null;
    }
  }

  // A copy that is loaded where nobody can see it waits, so it never takes the pond away from the one being played.
  let asleep = false;
  function start(hot) {
    if (!S && document.hidden) {
      if (asleep) return;
      asleep = true;
      const wake = () => {
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', wake);
        asleep = false;
        ready(() => start(hot), true); // it may have gone on in another tab since
      };
      document.addEventListener('visibilitychange', wake);
      return;
    }
    if (started) return;
    started = true;
    let s = null;
    try {
      if (/^TOAD1/.test(root.name)) hot = { save: root.name }; // adopt() had nowhere else to put it
      root.name = '';
    } catch (e) {}
    try {
      if (hot && hot.save) s = TE.loadText(hot.save);
      if (s && s.guestIn > 1e8 && TE.sheets.any) s = small(hot.save); // it keeps its pond in the name of the window as well
    } catch (e) {}
    s = pick(s, read()); // the page may have been put away long before you last played, in another tab
    g = TE.game = TE.createGame(s);
    S = g.state;
    D = g.derived;
    root.TE.game = g;
    began.when = when(S);
    began.secs = S.life.secs;
    moved();
    claim();
    V.init($('#scene'));
    U.init(g);
    wire();
    TE.acts.wire(g);
    TE.tales.wire(g);
    comfort();
    V.hero.hats = S.worn;
    V.hero.warts = D.warts;
    V.syncToads(true);
    V.moon.gone = !!S.flags.moonless;
    V.moon.act = S.act.left > 0 ? S.act.id : '';
    // First the title, with you asleep in it; and once you are awake it goes on from where it was. The tests have no time for that (workshop/kit/awake.js).
    const begin = caught => {
      if (S.flags.adrift) return TE.void.resume();
      startT = performance.now();
      if (caught) S.flags.nap = 1; // and there is a wart for that (text.js)
      if (S.flags.card) cardAt = startT + 20000;
      if (S.flags.egg) {
        V.enterEgg(S.body);
        U.stage(2);
        U.openEgg();
        const gap = (Date.now() - S.last) / 1000;
        if (gap > 3600) voice(`You have been an egg for ${span(gap)}. Nobody knocked.`, { p: 5 });
      } else if (S.life.caught === 0) voice(SAY.start, { p: 9, secs: 4 });
      else {
        if (S.flags.ending) U.stage(2);
        else story();
        const gap = (Date.now() - S.last) / 1000;
        if (gap > 8) back(gap);
      }
      if (S.flags.ending && TE.finale) TE.finale.resume();
    };
    if (TE.title && Object.keys(TE.title.looks).length && !root.awake && !S.flags.adrift) TE.title.open({ fresh: !S.life.caught && !S.life.metas, begin, settings: options });
    else begin();
    g.on('catch', () => {
      // The joke is on the swallow, and not before it.
      if (S.life.caught === 1)
        V.after(0.27, () => {
          U.hush();
          voice(SAY.first, { p: 9, secs: 2.8 });
        });
    }).on('crack', () => {
      if (S.flags.egg) $('#btnHatch').click();
    });
    $('#btnCroak').onclick = () => {
      A.start();
      TE.strip.croak(); // and if it cannot, it says when
    };
    $('#btnSound').onclick = () => {
      A.start();
      S.set.mute = A.muted ? 0 : 1;
      comfort();
    };
    $('#btnMenu').onclick = options;
    // Flies come right up to these two. In the middle of a run a thumb that has come down nearer to a fly than to the middle of the button was
    // after the fly.
    $('#corner').addEventListener(
      'click',
      e => {
        const b = !V.ptr.mouse && S.streak.n > 0 && e.detail && g.canLick() && e.target.closest('button');
        if (!b) return;
        const a = b.getBoundingClientRect(),
          z = V.cv.getBoundingClientRect(),
          [x, y] = [e.clientX - z.left, e.clientY - z.top],
          [f] = V.near(x, y, V.reach());
        if (!f || Math.hypot(f.x - x, f.y - y) > Math.hypot(a.left + a.width / 2 - e.clientX, a.top + a.height / 2 - e.clientY)) return;
        e.stopPropagation();
        V.snap(f);
      },
      true
    );
    // Whoever has no pointer has the keyboard, and the space bar has to be learned first (data.js, 'bar'). So as long as nothing has been
    // pressed with a pointer, Enter catches a fly when the pond has the focus. One at a time, and slower than any finger.
    let hands = false;
    addEventListener('pointerdown', () => (hands = true), true);
    const alone = e => !hands && e.target === V.cv,
      // A telephone has no keys, and is not told about them. As soon as one is pressed after all, it has.
      typed = () => {
        if (!g.noKeys) return;
        g.noKeys = false;
        document.documentElement.classList.add('typed');
        U.refresh();
      };
    g.noKeys = matchMedia('(pointer: coarse)').matches;
    addEventListener('keydown', e => {
      if (dead || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,textarea,select') || document.querySelector('dialog')) return;
      const k = e.key.toLowerCase(),
        end = TE.finale && TE.finale.on,
        can = end || S.flags.egg || D.bar; // an egg and the Moon need nothing learned
      typed();
      if (e.code === 'Space' && !e.target.matches('button')) {
        e.preventDefault();
        A.start();
        if (!e.repeat) {
          if (end) TE.finale.key();
          else if (can) V.press();
          else if (g.canLick() && once('bar'))
            voice((g.upgradesOpen().some(u => u.id === 'bar') ? SAY.barNow : SAY.bar) + (alone(e) ? ' ' + SAY.barEnter : ''), { p: 4, tag: 'bar', cue: 1, need: 1 });
        }
        V.keyHeld = !!can;
        return;
      }
      if (e.key === 'Enter' && !end && alone(e)) {
        e.preventDefault();
        A.start();
        if (!e.repeat) V.press(0.8);
        return;
      }
      if (end) {
        if (k === 'm') TE.finale.key();
        return;
      }
      if (S.flags.egg) return;
      if (k === 'c') g.croak();
      else if (k === 'a') {
        if (e.repeat) return; // held a little too long is still one press
        const on = U.flip('');
        if (on !== undefined && U.tab !== 'pond') voice(on && S.save ? `Auto-buy is on again once you have ${U.goal(S.save, 'a')}.` : `Auto-buy is ${on ? 'on' : 'off'}.`, { p: 4, tag: 'auto', cue: 1, need: 1 }); // or else you can see it
      } else if (k === 's') {
        if (S.flags.bent || S.life.metas) g.buyStretch();
      } else if (k === 'm') {
        g.emit('moonTap');
      } else if (k === 'w') {
        const w = (V.webAt || [])[0];
        if (w) V.openWeb(w);
      } else if (k === 'f' && TE.pairs) TE.pairs.ask();
      else if (k === 'b') TE.box.key();
      else if (k >= '1' && k <= '9') TE.strip.keys(k);
    });
    document.addEventListener(
      'pointerup',
      e => {
        const b = e.target.closest && e.target.closest('button');
        if (b) b.blur();
      },
      true
    );
    addEventListener('keyup', e => {
      if (e.code === 'Space') V.keyHeld = false;
    });
    addEventListener('blur', () => {
      V.keyHeld = false;
      V.letGo();
      save();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        save();
        push(cloud.sent !== '');
        A.pause(true);
      } else {
        lastFrame = performance.now();
        A.pause(false);
      }
    });
    addEventListener('pagehide', save);
    // The letters may be late: nobody looks at a white page because of them (index.html).
    const letters = () => {
      if (!document.fonts || !document.fonts.load) return;
      document.fonts.load('20px "Bagel Fat One"').catch(() => {});
      document.fonts.load('700 16px "Baloo 2"').catch(() => {});
    };
    const l = $('#letters');
    if (l && !l.sheet) l.addEventListener('load', () => ((l.media = 'all'), letters()));
    else if (l) l.media = 'all';
    letters();
    try {
      if (root.claude && root.claude.hot && root.claude.hot.snapshot) root.claude.hot.snapshot(() => (dead ? {} : { save: TE.saveText(S) }));
    } catch (e) {}
    if (shelf.told && rival && rival !== s) choose(rival, 'put away in this browser', chose => chose && unlock());
    else if (shelf.told) unlock();
    connect();
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }
  // once(id): true the first time it is asked, ever. voice(text, { p }): the narrator, if nothing more important is being said.
  TE.main = { named, you, push, askMeta, becomeEgg, hatch, save, options, lickPage, deliver, arrive, landOnWall, moonSays, voice, once, start };
  const hot = root.claude && root.claude.hot,
    // out of paper, the first sheets come first (sheets.js). If there is a pond here they are fetched while the larder is being looked into. Which ones they
    // are takes a third of a second to find out, so that is only asked again if the pond in there is another one after all. With empty hands nobody can know yet.
    soon = hot => {
      const p = peek(hot),
        on = () => {
          const q = peek(hot);
          if (p && q && p.born === q.born && when(p) === when(q)) start(hot);
          else TE.sheets.start(q, () => start(hot));
        };
      if (p) TE.sheets.start(p, () => ready(on));
      else ready(on);
    };
  if (hot && hot.ready) {
    hot.ready(soon);
    setTimeout(() => soon({}), 1500);
  } else soon((hot && hot.data) || {});
})(window);
