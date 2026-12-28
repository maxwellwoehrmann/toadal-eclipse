/* Toadal Eclipse: writing back.
   The fly sends postcards. You may answer. If you do, there is an answer to that, but it has to come by post, so it may be there in the morning.
   Nobody minds if you never write at all. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { oval, TAU } = TE.draw,
    X = TE.data;

  // say: what you write. back: what comes. when: if it only makes sense sometimes. to: only in reply to that card, and there is no answer.
  const LINES = [
    {
      id: 'wing',
      say: 'I am sorry about the wing.',
      back: 'It is all right about the wing. It goes round a bit, but it goes. Nobody has ever written to say sorry before.',
      when: S => S.cards.includes('jump')
    },
    { id: 'see', say: 'What can you see?', back: 'You asked what I can see. Nearly all the way round. It is mostly where I have just been.' },
    { id: 'eat', say: 'Are you eating properly?', back: 'You asked if I am eating properly. You are a fine one to ask.' },
    {
      id: 'name',
      say: 'Do you have a name?',
      back: 'Nobody has ever asked me that. I thought about it for two days, which is quite a lot of me. No. But thank you.'
    },
    { id: 'gerald', say: 'Gerald says hello.', back: 'Is Gerald the one who looks at the reed? I have sat on that reed. It is a good reed.' },
    {
      id: 'looking',
      say: 'What are you looking for?',
      back: 'You asked what I am looking for. Somewhere to sit. It would have to be somewhere that nobody minds.'
    },
    {
      id: 'rain',
      say: 'It is raining here.',
      back: 'I am glad that it is raining. From up here it is only something the clouds are doing to somebody else.'
    },
    { id: 'quiet', say: 'It is quiet without you.', back: 'You said that it is quiet. I can hear your toads from here.' },
    { id: 'gnome', say: 'The gnome says hello.', back: 'Tell the gnome that I said nothing back. He will like that.', when: S => S.marks.gnome },
    { id: 'why', say: 'Why did you come to the pond?', back: 'You asked why I came. It was the porch light. Everybody says that. But it was.' },
    { id: 'longer', say: 'My tongue is longer now.', back: 'I know that it is longer. It went past me on Tuesday.' },
    { id: 'sleep', say: 'Where do you sleep?', back: 'Upside down, holding on. You should try it. You would fall in.' },
    { id: 'hat', say: 'I have a hat now.', back: 'I saw the hat. I could see it from here. It suits you, from above.', when: S => S.worn.length > 0 },
    { id: 'safe', say: 'Come back. Nobody will eat you.', back: 'You say that nobody will eat me. I notice that you have crossed something out.' },
    { id: 'told', say: 'I have not told anybody that I am writing to you.', back: 'I have not told anybody either. I do not know anybody.' },
    { id: 'coming', say: 'Stay there. I am coming.', to: 'moon', sent: ['It is on its way. So are you.'] },
    { id: 'know', say: 'I know that you are there.', to: 'nose', sent: ['It does not have far to go.', 'It has not moved.'] }
  ];
  // After the ending, if you left it where it was.
  TE.text.CARDS.push({
    at: 'nose',
    text: 'I am on your nose. I know that you cannot see me. It is nice here. You have a great many toads. None of them has said anything, so I do not think that they can see me either.'
  });
  const LINE = Object.fromEntries(LINES.map(q => [q.id, q])),
    clock = S => S.life.secs + S.life.away,
    last = S => S.cards[S.cards.length - 1];
  let wait = 3;

  function choices(S) {
    const at = last(S),
      used = Object.values(S.wrote);
    if (!at || S.wrote[at] || S.post) return [];
    const own = LINES.filter(q => q.to === at);
    return own.length ? own : LINES.filter(q => !q.to && !used.includes(q.id) && (!q.when || q.when(S))).slice(0, 3);
  }
  // Is there anything in the post?
  function step(dt) {
    if ((wait -= dt) > 0) return;
    wait = 1;
    const S = TE.game.state,
      now = clock(S);
    if (S.flags.egg || TE.finale.on || document.querySelector('.post,.back,dialog') || (TE.guests && TE.guests.now)) return;
    if (S.post && now >= S.post.at) {
      const id = 're:' + S.post.id;
      S.post = null;
      S.cards.push(id);
      TE.main.arrive(id);
    } else if (S.hats.fly && S.life.eclipses && !S.cards.includes('nose')) {
      if (!S.flags.nose) S.flags.nose = now + 200;
      else if (now > S.flags.nose) {
        S.cards.push('nose');
        TE.main.arrive('nose');
      }
    }
  }
  const text = id => (id.slice(0, 3) === 're:' ? LINE[id.slice(3)] && LINE[id.slice(3)].back : null);
  // Where it was when it wrote that: the picture on an answer is the last place it told you about.
  const place = id => {
    if (id.slice(0, 3) !== 're:') return id;
    const C = TE.game.state.cards;
    for (let i = C.indexOf(id); i >= 0; i--) if (C[i].slice(0, 3) !== 're:') return C[i];
    return 'gnome';
  };

  /* ---------- your side of it ---------- */
  const from = S => TE.ui.esc(S.name || (S.body === 'you' ? 'A toad' : X.BODY[S.body].name));
  function mine(id) {
    const S = TE.game.state,
      q = LINE[S.wrote[id]];
    return q ? TE.ui.el('article', 'card mine', `<div><p>Dear fly,</p><p>${TE.ui.esc(q.say)}</p><p>${from(S)}</p></div>`) : null;
  }
  function stamp(cv) {
    TE.ui.paint(cv, 56, 66, c => {
      const S = TE.game.state;
      if (TE.paperPage.stamp(c, S.body)) return;
      c.fillStyle = '#fffdf4';
      c.fillRect(4, 4, 48, 58);
      for (let i = 0; i <= 8; i++)
        for (const [x, y] of [
          [4 + i * 6, 4],
          [4 + i * 6, 62],
          [4, 5 + i * 7],
          [52, 5 + i * 7]
        ]) {
          c.globalCompositeOperation = 'destination-out';
          oval(c, x, y, 2, 2);
          c.fill();
        }
      c.globalCompositeOperation = 'source-over';
      c.save();
      c.beginPath();
      c.rect(9, 9, 38, 48);
      c.clip();
      c.fillStyle = '#7cc6cb';
      c.fillRect(0, 0, 60, 70);
      oval(c, 39, 19, 7, 7);
      c.fillStyle = '#fff7d8';
      c.fill();
      TE.toads.drawToad(c, TE.variants.me() || S.body, 28, 60, 34 * Math.min(1.1, 1.05 / Math.sqrt(TE.toads.LOOKS[S.body].scale)), { look: { x: 0.4, y: -0.6 } }, 2);
      c.fillStyle = '#0d3a35';
      c.font = '400 9px "Bagel Fat One","Baloo 2",sans-serif';
      c.fillText('1 fly', 11, 18);
      c.restore();
    });
  }
  // Under the card you are reading: three things you could say, a leaf to say it on, and a stamp. There is only one way for a toad to stick down a stamp.
  function reply(d, at) {
    const S = TE.game.state,
      L = choices(S),
      { el, esc } = TE.ui;
    if (!L.length || at !== last(S)) return;
    const box = el('div', 'write', `<b>Write back</b>${L.map(q => `<button data-r="${q.id}">${esc(q.say)}</button>`).join('')}`);
    d.append(box);
    box.onclick = e => {
      const b = e.target.closest('[data-r]');
      if (!b) return;
      const q = LINE[b.dataset.r];
      TE.audio.sfx('tick');
      box.innerHTML = `<article class="card mine"><div><p>Dear fly,</p><p>${esc(q.say)}</p><p>${from(S)}</p></div></article><button class="stamp" aria-label="Lick the stamp"><canvas></canvas></button>`;
      const s = box.querySelector('.stamp'),
        send = () => {
          if (S.wrote[at]) return;
          S.wrote[at] = q.id;
          if (!q.to) S.post = { id: q.id, at: clock(S) + (Object.keys(S.wrote).length < 2 ? 150 : 900 + Math.random() * 900) };
          TE.main.save();
        };
      stamp(s.firstChild);
      s.focus({ preventScroll: true });
      // What you have written goes off, even if you shut the card and never lick the stamp. Somebody will have done it for you.
      d.addEventListener('close', () => {
        send();
        for (const t of q.sent || []) TE.main.voice(t, { p: 4 });
        if (!q.sent && !S.flags.b_wrote) {
          S.flags.b_wrote = 1;
          TE.main.voice('You have never written to anybody before.', { p: 4 });
        }
      });
      s.onclick = () => {
        s.onclick = null;
        const r = s.getBoundingClientRect(),
          hit = () => {
            send();
            s.classList.add('stuck');
            setTimeout(() => {
              TE.audio.sfx('plop', { size: 0.6 });
              box.classList.add('sent');
            }, 520);
            setTimeout(() => d.close(), 1250);
          };
        if (TE.game.canLick()) TE.main.lickPage(r.left + r.width / 2, r.top + r.height / 2, hit, d);
        else {
          TE.audio.sfx('plop');
          TE.main.voice('You have no tongue. You dipped it in the pond.', { p: 5, need: 1 });
          hit();
        }
      };
    };
  }
  // In the field guide: under each card, what you said, and under the newest one a way to say something.
  function under(id) {
    const m = mine(id),
      S = TE.game.state;
    if (m) return m;
    if (id !== last(S) || !choices(S).length) return null;
    const b = TE.ui.el('button', 'quiet', 'Write back');
    b.onclick = () => {
      const d = TE.ui.dialog('', 'plain');
      d.prepend(TE.ui.postcard(id));
      reply(d, id);
      d.addEventListener('close', () => TE.ui.refresh(true));
    };
    return b;
  }

  TE.letters = {
    step,
    reply,
    under,
    text,
    place,
    choices,
    LINES,
    asked: id => Object.values(TE.game.state.wrote).includes(id),
    key: () => Object.keys(TE.game.state.wrote).length + (TE.game.state.post ? 'p' : '')
  };
})(typeof window !== 'undefined' ? window : globalThis);
