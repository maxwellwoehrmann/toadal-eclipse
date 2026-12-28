/* Toadal Eclipse: the callers.
   Leave the pond alone for a minute and somebody comes down to the water. Move, and they go. Nothing is won or lost by it. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { fox, heron, duck, hedgehog, legs, wet, dot, print, portrait } = TE.callers,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t);

  /* ---------- who ---------- */
  // say: as they come. done: as they go. again: the second time, and after that nobody mentions it. own: instead of done, if you are the one who has got it.
  const garden = ['garden'],
    PJ = { kind: 'slipper', shoe: '#a8433c', trim: '#e8c25a', cloth: '#dfe8f2', stripe: '#7f9cc4', coat: '#7a3b52', hem: '#54263a', cord: '#e8c25a' };
  const WHO = [
    {
      id: 'duck',
      name: 'A duck, and four small ducks',
      way: 'ducks',
      when: 'day',
      at: ['garden', 'golf', 'moat'],
      long: 22,
      hush: 0.4,
      mark: 'web',
      say: 'Somebody is coming through, with four small ones.',
      done: 'The last one looked back.',
      again: 'The same ducks. The last one is a bit bigger. He still looked back.',
      text: 'The duck at the end of the row often sleeps with one eye open. The ones in the middle mostly shut both.'
    },
    {
      id: 'hedgehog',
      name: 'A hedgehog',
      way: 'pins',
      when: 'night',
      at: ['garden', 'moat', 'golf'],
      long: 24,
      hush: 0.5,
      mark: 'hands',
      say: 'Something is swimming. It is mostly pins.',
      done: 'It had a rest on the edge of your lily pad, and went on.',
      again: 'It has brought its chin again.',
      text: 'Hedgehogs swim quite well. It is the getting out they cannot always do. If you ever have a pond, leave somebody a plank.'
    },
    {
      id: 'slippers',
      name: 'Slippers',
      way: 'legs',
      when: 'night',
      at: garden,
      long: 20,
      look: PJ,
      say: 'Somebody from the house has come out in his slippers.',
      done: 'He looked at the Moon for a while. So did you. Nobody said anything.',
      gone: 'He looked at where the Moon used to be. Then he looked at you, for quite a long time.',
      again: 'He has brought a biscuit. He had it himself.',
      text: 'It was him who left the porch light on. He does it for the moths. He has never told anybody.'
    },
    {
      id: 'oneboot',
      name: 'One boot',
      way: 'legs',
      when: 'day',
      at: garden,
      long: 20,
      hat: 'boot',
      look: {
        kind: 'boot',
        other: 'sock',
        shoe: '#37804f',
        trim: '#ecd49c',
        sole: '#5fb073',
        tag: 'R',
        cloth: '#4f7fb5',
        shorts: 1,
        bare: 1,
        wide: 29,
        leg: 15
      },
      say: 'Somebody is here about a boot.',
      own: 'She was looking for the other one. Everybody looked at you. You looked at a cloud.',
      done: 'She was looking for the other one. Nobody had seen it.',
      again: 'She has said goodbye to each of you. It took a while.',
      text: 'One boot, one sock. The sock has given up.'
    },
    {
      id: 'fox',
      name: 'A fox',
      way: 'fox',
      when: 'night',
      at: ['garden', 'drain', 'golf', 'moat', 'frozen'],
      long: 18,
      hush: 1,
      mark: 'paw',
      say: 'Everybody has stopped talking.',
      done: 'She looked at you the way you look at flies.',
      again: 'She nodded this time. You did not.',
      text: 'When a fox jumps on a mouse it cannot see, it likes to jump north-east, and that is mostly when it gets the mouse. It is not known why. You have worked out which way you are facing.'
    },
    {
      id: 'heron',
      name: 'A heron',
      way: 'heron',
      when: 'day',
      at: ['garden', 'golf', 'moat', 'forest', 'tarn'],
      long: 22,
      hush: 1,
      mark: 'toes',
      say: 'Everybody has agreed to be a rock.',
      done: 'She has gone. It is not known who won.',
      again: 'This time it was a draw.',
      text: 'Some herons will drop a fly on the water and wait to see who comes up for it. Do not come up for it.'
    },
    {
      id: 'golfer',
      name: 'Golf shoes',
      way: 'legs',
      at: ['golf'],
      long: 20,
      hat: 'golf',
      look: { kind: 'brogue', shoe: '#6b3f2a', trim: '#fbf3e0', cloth: '#c9a765', check: '#a8854a', sock: '#e9dcc0', dark: '#b5473f', plus: 1 },
      say: 'Somebody is here about a ball.',
      own: 'You kept your head very level.',
      done: 'He has hit another one. That is in the pond as well.',
      again: 'He says it is the wind.',
      text: 'Four over par, and one under water.'
    },
    {
      id: 'cones',
      name: 'Work boots',
      way: 'legs',
      at: ['drain'],
      long: 20,
      hat: 'cone',
      look: { kind: 'work', shoe: '#8a5a34', trim: '#f2d27a', cloth: '#f27b2c', band: 1 },
      say: 'Somebody is here about a cone.',
      own: 'He counted them twice. Then he looked at you, and put down that they were all there.',
      done: 'He counted them twice. There is one missing. He has written it down.',
      again: 'He has come to see how the cone is getting on.',
      text: 'Nobody has ever asked him what the cones are for. He is hoping that it will not be today.'
    },
    {
      id: 'cowboy',
      name: 'Cowboy boots',
      way: 'legs',
      at: ['desert'],
      long: 20,
      hat: 'cowboy',
      look: { kind: 'cowboy', shoe: '#a4643a', trim: '#f0d9a8', cloth: '#5a7ba8' },
      say: 'Somebody is here about a hat.',
      own: 'He tipped the one he did not have to the one you did.',
      done: 'Ten gallons, he said. He did not say of what.',
      again: 'He said howdy. You said ribbit. It is the same thing.',
      text: 'The horse is round the back. They are not speaking.'
    },
    {
      id: 'satin',
      name: 'Satin shoes',
      way: 'legs',
      at: ['moat'],
      long: 20,
      hat: 'crown',
      look: { kind: 'satin', gown: 1, shoe: '#f3c6dd', trim: '#ffd45e', cloth: '#c98bc0', dark: '#a868a4' },
      say: 'Somebody is here about a crown.',
      own: 'She asked if you were him. You said ribbit. It was the right answer.',
      done: 'She kissed a different one. He is still a frog. They are both being polite about it.',
      again: 'She has brought him back.',
      text: 'In the old version she throws him at the wall. She says that she slipped.'
    },
    {
      id: 'explorer',
      name: 'Walking boots',
      way: 'legs',
      at: ['forest'],
      long: 20,
      look: { kind: 'work', shoe: '#5d6d52', trim: '#d8c9a0', cloth: '#c9b98a', shorts: 1, bare: 1, wide: 30 },
      say: 'Somebody is here to discover you.',
      done: 'He has named you after himself. You had a name already.',
      again: 'He has discovered you again.',
      text: 'He has discovered eleven things this week. They all knew.'
    },
    {
      id: 'climber',
      name: 'Big boots',
      way: 'legs',
      at: ['tarn'],
      long: 20,
      look: { kind: 'work', shoe: '#7a4a3a', trim: '#e6564a', cloth: '#3f6b5c', sock: '#d8504a', leg: 18 },
      say: 'Somebody has climbed all the way up here to be alone.',
      done: S => `There are ${TE.fmt(TE.game.derived.total)} of you.`,
      again: 'He has brought a friend, to be alone with. She is in the car.',
      text: 'He said it was just him and the mountain. The mountain did not say anything, and neither did you.'
    },
    {
      id: 'felt',
      name: 'Felt boots',
      way: 'legs',
      at: ['frozen'],
      long: 20,
      look: { kind: 'boot', shoe: '#6d7683', trim: '#d9dee4', cloth: '#4a5a72', leg: 21, wide: 36 },
      say: 'Somebody is here about the fish.',
      done: 'He made a hole and looked down it. You were behind him.',
      again: 'He has brought two chairs. The other one is for the fish.',
      text: 'There are no fish. He knows. It is not about the fish.'
    }
  ];

  /* ---------- coming and going ---------- */
  const F = (TE.guests = { WHO, now: null, step, back, among, front, left, page, call }),
    $ = q => document.querySelector(q),
    ramp = (t, a, b) => soft(clamp((t - a) / (b - a), 0, 1)),
    many = o => {
      let n = 0;
      for (const k in o) n++;
      return n;
    };
  let g,
    S,
    D,
    V,
    fear = 0,
    last = '',
    listening = false;
  const say = (t, p = 3, secs, need) => TE.ui.voice(typeof t === 'function' ? t(S) : t, { p, secs, need }),
    once = k => (S.flags[k] ? false : (S.flags[k] = 1));
  const here = w => (!w.at || w.at.includes(S.pond)) && (!w.when || (w.when === 'night') === !!D.night),
    busy = () => S.flags.egg || TE.lives.on || (TE.finale && TE.finale.on) || V.carry || document.querySelector('dialog') || S.life.caught < 60;
  // Somebody new if there is anybody new, in the order above. Never the same one twice running, if that can be helped.
  function pick() {
    const L = WHO.filter(here),
      fresh = L.filter(w => !S.guests[w.id]),
      old = L.filter(w => w.id !== last);
    return fresh.length && (!many(S.guests) || Math.random() < 0.85) ? fresh[0] : old.length ? old[Math.floor(Math.random() * old.length)] : L[0];
  }
  function call(id) {
    const w = id ? WHO.find(w => w.id === id) : pick();
    if (!w) {
      S.guestIn = 60;
      return;
    }
    last = w.id;
    fear = 0;
    F.now = { w, t: 0, seen: !!S.guests[w.id], said: 0, foot: 0, x: 0 };
    TE.paperGuests.expect(w.id);
    $('#game').classList.add('shy');
    TE.ui.hush();
  }
  function end(how) {
    const n = F.now,
      w = n.w;
    F.now = null;
    $('#game').classList.remove('shy');
    if (!(TE.finale && TE.finale.on) && !(TE.lives && TE.lives.on)) V.lookAt = null;
    for (const q of V.toads)
      if (q.pushed) {
        q.x = q.u * (V.W - (V.lane ? 40 : 0));
        q.pushed = 0;
      }
    if (how === 'well') {
      const k = (S.guests[w.id] = (S.guests[w.id] || 0) + 1);
      S.guestIn = 150 + Math.random() * 130;
      if (k === 1) {
        TE.ui.news('callers');
      }
      TE.game.emit('guest', w.id);
    } else S.guestIn = 45;
  }
  function parting(n) {
    const w = n.w,
      k = S.guests[w.id] || 0;
    if (n.over) return;
    n.over = 1;
    if (k === 0) say(w.gone && S.flags.moonless ? w.gone : (w.hat && S.hats[w.hat] && w.own) || w.done, 4);
    else if (k === 1) say(w.again, 3);
  }
  function scare() {
    const n = F.now;
    if (!n || n.fled) return;
    if (n.t < 1.6) return end('early');
    n.fled = n.t;
    TE.audio.sfx('plop', { size: 1.4 });
    if ((S.flags.g_saw = (S.flags.g_saw || 0) + 1) < 3) {
      TE.ui.hush();
      say(n.w.way === 'legs' ? 'They saw you move. They have gone to tell somebody.' : 'It saw you move.', 4);
    }
  }
  function listen() {
    const P = $('#pond');
    let x = 0,
      y = 0,
      t = 0;
    listening = true;
    P.addEventListener('pointerdown', () => scare(), true);
    P.addEventListener(
      'pointermove',
      e => {
        const now = performance.now(),
          d = now - t < 200 ? Math.hypot(e.clientX - x, e.clientY - y) / V.U : 0;
        x = e.clientX;
        y = e.clientY;
        t = now;
        if (F.now) fear += d;
      },
      true
    );
  }
  function step(dt) {
    if (g !== TE.game) {
      g = TE.game;
      S = g.state;
      D = g.derived;
      V = TE.scene;
      V.stage.guests = () => !!F.now;
    }
    if (!listening) listen();
    const n = F.now,
      A = TE.audio.state;
    if (!n) {
      if (A.hush && !(TE.finale && TE.finale.on)) A.hush = Math.max(0, A.hush - dt * 0.6);
      if (S.quiet > 40 && !busy() && (S.guestIn -= dt) <= 0 && !V.taken('guests')) call();
      return;
    }
    if (busy() && !(n.fled && V.carry)) return end('early'); // whoever is leaving already goes on leaving
    if (S.quiet < 0.3 && !n.fled) scare();
    if (!F.now) return;
    const w = n.w;
    fear = Math.max(0, fear - dt * 0.28);
    if (fear > 0.8) scare();
    if (!F.now) return;
    n.wary = fear > 0.16 && !n.fled;
    if (!n.wary) n.t += dt;
    n.f = n.fled ? n.t - n.fled : 0;
    A.hush = Math.min(w.hush || 0.6, (A.hush || 0) + dt * 0.7);
    if ((w.hush || 0) >= 1) V.lickBank = 0;
    const t = n.t;
    if (t > 0.8 && n.said < 1) {
      n.said = 1;
      if (once('g_still')) say('Do not move.', 6, 3, 1);
    }
    if (t > (S.flags['g_' + w.id] ? 1e9 : 2.6) && n.said < 2) {
      n.said = 2;
      S.flags['g_' + w.id] = 1;
      say(w.say, 5);
    }
    if (n.f > 2.2) return end('fled');
    if (t > w.long - 3.4 && !n.fled) parting(n);
    if (t > w.long) return end('well');
    WAYS[w.way].step(n, dt, t);
  }
  const eyes = (x, y) => {
    V.lookAt = { x, y };
  };

  /* ---------- how each of them does it ---------- */
  // back: on the far bank. mid: across the water, as near as v says. front: large, and right in front of us.
  const LANE = 0.95; // how near the open water is that lies between your lily pad and the axolotls
  const WAYS = {
    fox: {
      step(n, dt, t) {
        const f = n.f;
        n.in = ramp(t, 1.8, 3.6) * (1 - ramp(t, 15.4, 17.6)) * (1 - ramp(f, 0, 0.7));
        n.dip = n.wary || f ? Math.max(0, (n.dip || 0) - dt * 6) : ramp(t, 5.2, 6) - ramp(t, 8.8, 9.3) + ramp(t, 10.6, 11.4) - ramp(t, 13.8, 14.4);
        if (n.in > 0.4) eyes(n.x, n.y);
        if (n.dip > 0.92 && Math.floor(t * 2.86) !== n.foot) {
          n.foot = Math.floor(t * 2.86);
          TE.audio.sfx('lap', { pan: 0.4 });
        }
      },
      front(c, W, H, U, n, t) {
        const k = U * 0.003,
          px = W + U * (0.136 + (1 - n.in) * 0.62),
          py = H * 0.95 - 69 * k, // she drinks from the open water in front, and not from your lily pad
          a = n.dip * -0.38,
          ex = px - 135 * k,
          ey = py - 13 * k;
        n.x = ex;
        n.y = ey;
        if (TE.paperGuests.fox(c, U, n, t, px, py, k)) return;
        if (n.in < 0.01) return;
        const q = V.ptr,
          near = n.wary || n.f;
        c.save();
        c.translate(px, py);
        c.scale(k, k);
        c.rotate(a + Math.sin(t * 1.1) * 0.012);
        c.translate(-120, -10);
        fox(c, t, {
          dip: n.dip,
          look: near ? clamp((q.x - ex) / (U * 0.12), -1, 1) : n.dip > 0.5 ? -0.8 : t < 4.8 || t > 13.8 ? 0.2 : Math.sin(t * 0.7),
          blink: !near && t % 3.3 < 0.13,
          ear: n.wary ? 0.9 + Math.sin(t * 30) * 0.1 : t % 4.1 < 0.2 ? 0.8 : 0,
          lap: n.dip > 0.92 ? 1 : 0
        });
        c.restore();
        if (n.dip > 0.8 && S.pond !== 'frozen') wet(c, px - 186 * k * Math.cos(a), py + 72 * k, U * 0.05, t);
      }
    },
    heron: {
      step(n, dt, t) {
        n.in = ramp(t, 1.8, 5) * (1 - ramp(t, 18.6, 21.6)) * (1 - ramp(n.f, 0, 1));
        n.stoop = n.wary || n.f ? Math.max(0, (n.stoop || 0) - dt * 3) : ramp(t, 8.4, 10.4) - ramp(t, 15, 16.4);
        if (n.in > 0.3) {
          for (const q of V.toads) q.happy = Math.max(q.happy || 0, 0.12);
          eyes(n.x, n.y);
        }
        const s = Math.floor(t * 1.25);
        if (t < 5 && t > 2 && s !== n.foot) {
          n.foot = s;
          TE.audio.sfx('plop', { size: 1.6, pan: 0.7 });
          V.ripple(n.fx, n.fy, V.U * 0.07);
        }
      },
      front(c, W, H, U, n, t) {
        const k = U * 0.0026,
          x = W - U * 0.115 + (1 - n.in) * U * 0.62,
          y = H * 0.99, // nearer than the axolotls
          near = n.wary || n.f,
          hx = x + lerp(-46, -92, n.stoop || 0) * k,
          hy = y + lerp(-236, -150, n.stoop || 0) * k;
        n.x = hx;
        n.y = hy;
        n.fx = x;
        n.fy = y;
        if (TE.paperGuests.heron(c, W, U, n, t, x, y, k)) return;
        if (n.in < 0.01) return;
        for (const d of [0, 27]) wet(c, x + d * k, y - (d ? 4 : 0) * k, U * 0.035, t + d);
        c.save();
        c.translate(x, y);
        c.scale(k, k);
        heron(c, t, {
          stoop: n.stoop || 0,
          look: near ? clamp((V.ptr.x - hx) / (U * 0.12), -1, 1) : Math.sin(t * 0.9) * 0.5,
          blink: !near && t % 5.1 < 0.12
        });
        c.restore();
      }
    },
    ducks: {
      step(n, dt, t) {
        const W = V.W,
          U = V.U,
          v = t < 1.6 ? 0 : ((W + U * 1.05) / 15.5) * (n.fled ? 4 : n.wary ? 0.15 : 1) * dt,
          stop = V.hero.x + U * 0.03; // right in front of you
        if (n.at === undefined) {
          n.at = W + U * 0.12;
          n.last = W + U * 0.72;
          n.wait = 0;
        }
        n.at -= v;
        n.halt = n.last <= stop && n.wait < 3.1 && !n.fled;
        if (n.halt) {
          if (!n.wait) TE.audio.sfx('ribbit', { id: 'wood' });
          n.wait += dt;
        } else n.last = Math.max(n.at + U * 0.6, n.last - v * (n.wait ? 2.4 : 1));
        eyes(n.wait ? n.last : n.at, V.waterY(LANE) - U * 0.05);
      },
      // On the open water in front of your lily pad, and behind whoever sits nearer than that.
      v: () => LANE,
      mid(c, W, H, U, n, t) {
        if (n.at === undefined) return; // they have not set out yet
        const k = U * 0.0019,
          y = V.waterY(LANE);
        for (let i = 4; i >= 0; i--) {
          const x = i === 4 ? n.last : n.at + (i ? U * (0.1 + i * 0.125) : 0);
          if (x < -U * 0.2 || x > W + U * 0.2) continue;
          if (TE.paperGuests.duck(c, x, y + (i % 2) * U * 0.006, n, t, i, k)) continue;
          c.save();
          c.translate(x, y + (i % 2) * U * 0.006);
          c.scale(k, k);
          duck(c, t * (n.fled ? 3 : i === 4 && n.wait > 3 ? 2 : 1) + i, { small: i ? 1 : 0, back: i === 4 && n.halt ? 1 : 0 });
          c.restore();
        }
      }
    },
    pins: {
      step(n, dt, t) {
        if (n.fx > 0) eyes(n.fx, n.fy);
      },
      v: n => V.depthOf(n.y || V.waterY(LANE)),
      mid(c, W, H, U, n, t) {
        // it comes along the open water in front, and puts its chin on the nearest part of the edge
        const h = V.hero,
          k = U * 0.0023,
          edge = h.x - V.leafOf(h).rx + h.size * 0.44 - 34 * k,
          y0 = h.y + h.size * 0.36,
          lane = V.waterY(LANE),
          a = ramp(t, 1.6, 7.6),
          b = ramp(t, 15.4, 23.4);
        let x = lerp(-U * 0.16, edge, a),
          y = lerp(lane, y0, soft(ramp(a, 0.72, 1)));
        if (b > 0) {
          x = lerp(edge, W + U * 0.2, b);
          y = lerp(y0, lane, soft(ramp(b, 0, 0.12)));
        }
        if (n.f) {
          x -= n.f * U * 0.5;
        }
        n.y = y;
        const rest = a > 0.97 && b === 0 && !n.f;
        n.fx = x;
        n.fy = y - U * 0.03;
        if (TE.paperGuests.hedgehog(c, x, y, n, t, rest, rest ? !n.wary && t % 4 < 2.4 && t > 9.4 : t % 3.7 < 0.12, k)) return;
        c.save();
        c.translate(x, y);
        c.scale(n.f ? -k : k, k);
        hedgehog(c, t, { rest: rest ? 1 : 0, blink: rest ? !n.wary && t % 4 < 2.4 && t > 9.4 : t % 3.7 < 0.12 });
        c.restore();
      }
    },
    legs: {
      step(n, dt, t) {
        const f = n.f,
          walk = (t < 5.4 && t > 1.8) || t > 15.8 || f > 0,
          s = Math.floor((t - 1.8) / 0.72);
        n.in = ramp(t, 1.8, 5.4) * (1 - ramp(t, 15.8, 19.6)) * (1 - ramp(f, 0, 1.5));
        n.up = walk && n.in > 0.01 ? (s % 2 ? 1 : -1) : 0;
        if (walk && n.in > 0.03 && s !== n.foot) {
          n.foot = s;
          TE.audio.sfx('plop', { size: 3, pan: -0.4 });
          if (!V.calm) {
            V.shake = Math.max(V.shake, 0.28);
            for (const q of V.toads) q.sqv += 2.4;
          }
        }
        for (const q of V.toads)
          if (!q.on && !q.up && q.v < 0.12) {
            const x0 = q.u * (V.W - (V.lane ? 40 : 0)),
              d = x0 - V.W * 0.345,
              k = clamp(1 - Math.abs(d) / (V.W * 0.16), 0, 1);
            q.pushed = 1;
            q.x = x0 + (d < 0 ? -1 : 1) * k * V.W * 0.13 * n.in;
          }
        if (n.in > 0.5) eyes(V.W * 0.345, -V.H * 0.3);
      },
      back(c, W, H, U, n, t) {
        if (TE.paperGuests.legs(c, W, H, U, n, t)) return;
        if (!(n.in > 0.005)) return;
        const k = U * 0.00168;
        c.save();
        c.translate(lerp(-U * 0.24, W * 0.345, n.in), V.hz * H + H * 0.014);
        c.scale(k, k);
        if (n.up) c.translate(0, -3);
        dot(c, 0, 4, 78, 9, 'rgba(4,34,40,.28)');
        legs(c, t, { ...n.w.look, up: n.up });
        c.restore();
      }
    }
  };
  const paintBy = pass => (c, W, H, U) => {
    const n = F.now;
    if (!n || !WAYS[n.w.way][pass]) return;
    TE.callers.dusk = (Math.round((V.bg.light().night || 0) * 8) / 8) * (n.w.way === 'pins' ? 0.14 : 0.3);
    WAYS[n.w.way][pass](c, W, H, U, n, n.t);
    TE.callers.dusk = 0;
  };
  function back(...a) {
    paintBy('back')(...a);
  }
  // Whoever comes across the water is in among the toads, and is painted in their turn.
  function among() {
    const n = F.now,
      w = n && WAYS[n.w.way];
    return w && w.mid ? [{ v: w.v(n), draw: paintBy('mid') }] : [];
  }
  function front(...a) {
    paintBy('front')(...a);
  }

  /* ---------- what they leave ---------- */
  // While you were out. One set of prints at a time, and only from somebody you have not met.
  function left(secs) {
    if (secs < 1200) return '';
    S = TE.game.state;
    const w = WHO.find(w => w.at.includes(S.pond) && !S.guests[w.id] && !S.prints[w.id]);
    if (!w) return '';
    S.prints[w.id] = S.pond;
    TE.ui.news('callers');
    return 'Somebody has been. The prints are in the Guide, under Callers.';
  }
  F.any = () => many(TE.game.state.guests) + many(TE.game.state.prints) > 0;
  F.key = () => JSON.stringify([TE.game.state.guests, TE.game.state.prints]);
  function page(L) {
    const { el, esc, paint } = TE.ui,
      s = TE.game.state;
    L.append(el('p', 'soft', 'If you sit still for long enough, somebody comes. From down here, people are mostly legs.'));
    for (const w of WHO) {
      const k = s.guests[w.id];
      if (!k && !s.prints[w.id]) continue;
      const n = el(
        'article',
        'leaf small',
        `<canvas></canvas><div><h3>${k ? esc(w.name) + (k > 1 ? ` <small>${k} times</small>` : '') : 'Somebody'}</h3><p>${k ? esc(w.text) : `Prints, by ${esc((TE.data.POND[s.prints[w.id]] || TE.data.POND[w.at[0]]).name.toLowerCase())}. Whoever it was comes ${w.when === 'night' ? 'at night' : w.when === 'day' ? 'in the day' : 'when they like'}. You would have to sit very still.`}</p></div>`
      );
      paint(n.firstChild, 64, 64, c => (k ? portrait(c, w) : print(c, w)));
      L.append(n);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
