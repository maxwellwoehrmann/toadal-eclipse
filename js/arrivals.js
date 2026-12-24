/* Toadal Eclipse: the arrivals.
   Everybody who comes to live here turns up like themselves. The small ones fall out of the sky, the large ones fall harder, and
   the ones who live in the water or the mud were in it all along. So with the cows and the kings. And at the bottom of the file:
   what they get up to when nothing is happening.
   All of it is only for show. The rules have already happened, nothing is saved, and any of it can be dropped half way. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { oval, line, smooth, mix, alpha, TAU } = TE.draw,
    { LOOKS, HATS, HAT_TALL, drawToad } = TE.toads,
    { drawFly } = TE.flies;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1), // from 0 to 1 between two moments
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes a little too far, and comes back
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a))), // up and down again between two moments
    ring = (t, size, fast, fade) => (t < 0 ? 0 : size * Math.exp(-fade * t) * Math.cos(fast * t)); // something that has just been hit
  const G = () => TE.game,
    S = () => TE.game.state;
  const NO_PAD = { surinam: 1, spadefoot: 1, goliath: 1, axolotl: 1, purple: 1 },
    HEAVY = { bullfrog: 1, cane: 1, goliath: 1.9 };
  // Nobody turns up in the middle of these.
  const shut = () => V.only || V.egg || V.leaving || (TE.finale && TE.finale.on);
  const panOf = q => (q.x / V.W) * 1.4 - 0.7;

  /* ---------- sounds of their own ---------- */
  const { tone, hiss, rattle, hz, degree, VOICES } = A.kit;
  Object.assign(A.SFX, {
    // Another one, and another one: each a step further up the scale, until there is a pause.
    onemore(d, t, o) {
      const big = o.size > 1.25 ? 0 : o.size < 0.75 ? 9 : 5,
        f = hz(degree(big + (o.i || 0), A.state.night > 0.5) + 12),
        v = o.i > 8 ? 0.72 : 1;
      tone(
        d,
        t,
        'sine',
        [
          [0, f * 0.5],
          [0.045, f],
          [0.12, f * 1.02]
        ],
        [
          [0.008, 0.24 * v],
          [0.05, 0.2 * v],
          [0.14, 0]
        ]
      );
      hiss(d, t, 0.07, 0.05 * v, 1500, 600, 0.8);
    },
    // Somebody who has never been told to put anything down gently. k: 1 a bullfrog, 2 a goliath
    thud(d, t, o) {
      const k = o.k || 1;
      tone(
        d,
        t,
        'sine',
        [
          [0, 96 / Math.sqrt(k)],
          [0.05 * k, 62 / Math.sqrt(k)],
          [0.16 * k, 42 / Math.sqrt(k)]
        ],
        [
          [0.004, 0.5 + 0.12 * k],
          [0.06 * k, 0.4],
          [0.19 * k, 0]
        ]
      );
      hiss(d, t, 0.1 * k, 0.32, 420, 120, 0.6, 'lowpass');
      hiss(d, t + 0.03, 0.28 * k, 0.11 * k, 1900, 420, 0.7);
    },
    // The ground, when it has something to say.
    rumble(d, t, o) {
      const s = o.secs || 1;
      hiss(d, t, s, 0.5, 70, 130, 0.7, 'lowpass');
      tone(
        d,
        t,
        'sine',
        [
          [0, 34],
          [s, 47]
        ],
        [
          [s * 0.7, 0.34],
          [s, 0]
        ]
      );
    },
    blub(d, t, o) {
      const f = (o.f || 260) * (0.9 + Math.random() * 0.2);
      tone(
        d,
        t,
        'sine',
        [
          [0, f],
          [0.05, f * 2.1]
        ],
        [
          [0.006, 0.12],
          [0.06, 0]
        ]
      );
    },
    // A block of ice, put down on a leaf.
    clunk(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 880],
          [0.05, 640]
        ],
        [
          [0.002, 0.22],
          [0.07, 0]
        ]
      );
      tone(
        d,
        t,
        'sine',
        [
          [0, 210],
          [0.08, 150]
        ],
        [
          [0.003, 0.3],
          [0.12, 0]
        ]
      );
      for (let i = 0; i < 4; i++)
        tone(d, t + 0.03 + i * 0.035, 'sine', [[0, 2100 + Math.random() * 1700]], [
          [0.002, 0.04],
          [0.07, 0]
        ]);
    },
    // One toe.
    tap(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 1500],
          [0.018, 950]
        ],
        [
          [0.001, 0.16],
          [0.03, 0]
        ]
      );
    },
    clack(d, t, o) {
      const f = o.f || 420;
      tone(
        d,
        t,
        'triangle',
        [
          [0, f],
          [0.03, f * 0.72]
        ],
        [
          [0.002, 0.2],
          [0.06, 0]
        ]
      );
    },
    // Two eyes, both at once, and wide.
    open(d, t) {
      tone(
        d,
        t,
        'triangle',
        [
          [0, 480],
          [0.09, 1250],
          [0.16, 1180]
        ],
        [
          [0.008, 0.12],
          [0.1, 0.08],
          [0.24, 0]
        ]
      );
    },
    peep(d, t) {
      VOICES.peeper(d, t, 4, 2.4);
      VOICES.peeper(d, t + 0.13, 9, 2.6);
    },
    // Cows. n is which: they are not all the same size.
    low(d, t, o) {
      const f = 98 * [1, 1.13, 1.32, 1.42, 1.3][(o.n || 0) % 5],
        s = o.n ? 0.8 : 1.05;
      rattle(d, t, f, {
        dur: s,
        rate: 120,
        from: 0.82,
        to: 0.78,
        level: (o.v || 1) * (o.n ? 0.62 : 0.85),
        floor: 0.8,
        mouth: [
          [260 * (f / 98), 2, 1],
          [620 * (f / 98), 4, 0.5],
          [1400, 6, 0.12]
        ]
      });
    },
    bell(d, t) {
      for (const [f, l] of [
        [560, 0.05],
        [836, 0.035]
      ])
        tone(d, t, 'triangle', [[0, f * (0.99 + Math.random() * 0.02)]], [
          [0.002, l],
          [0.16, 0]
        ]);
    },
    // A very small coronation.
    crowned(d, t) {
      [0, 7, 12, 16].forEach((s, i) =>
        tone(d, t + (i ? 0.1 + i * 0.012 : 0), 'triangle', [[0, hz(s + 24)]], [
          [0.02, i ? 0.075 : 0.12],
          [0.7, 0]
        ])
      );
      tone(d, t, 'sine', [[0, 2093]], [
        [0.002, 0.06],
        [0.3, 0]
      ]);
    },
    wing(d, t) {
      hiss(d, t, 0.13, 0.13, 700, 260, 0.9);
    },
    // Somebody has found the switch.
    switched(d, t) {
      for (const at of [0, 0.12, 0.3])
        tone(d, t + at, 'square', [[0, 1400]], [
          [0.001, 0.035],
          [0.012, 0]
        ]);
      for (const [s, l] of [
        [36, 0.06],
        [43, 0.045],
        [52, 0.03]
      ])
        tone(d, t + 0.3, 'sine', [[0, hz(s)]], [
          [0.05, l],
          [1.1, 0]
        ]);
    },
    // Everybody, slightly off the ground.
    hum(d, t) {
      tone(
        d,
        t,
        'sine',
        [
          [0, 110],
          [1.2, 165],
          [3.4, 165],
          [4.2, 104]
        ],
        [
          [0.6, 0.12],
          [3.4, 0.12],
          [4.3, 0]
        ]
      );
      tone(
        d,
        t,
        'triangle',
        [
          [0, 220],
          [1.2, 331],
          [3.4, 331],
          [4.2, 207]
        ],
        [
          [0.6, 0.03],
          [3.4, 0.03],
          [4.3, 0]
        ]
      );
    }
  });

  /* ---------- what a landing does to everybody else ---------- */
  // Lily pads give. Each is a small spring, up and down and from side to side, and is forgotten once it is still again.
  const afloat = new Set();
  function padOf(q) {
    afloat.add(q);
    return q.pad || (q.pad = { y: 0, vy: 0, a: 0, va: 0, k: 1 });
  }
  function push(q, down, turn = 0) {
    if (V.calm) return;
    const p = padOf(q);
    p.vy = Math.min(p.vy + down * V.U, V.U * 0.45);
    p.va = clamp(p.va + turn, -1.6, 1.6);
  }
  function stepPads(dt) {
    V.padK = S().up.pads ? BIGGER : 1;
    for (const q of afloat) {
      const p = q.pad;
      p.vy += (-p.y * 240 - p.vy * 12) * dt;
      p.y += p.vy * dt;
      p.va += (-p.a * 95 - p.va * 4.6) * dt;
      p.a += p.va * dt;
      if (p.grow) {
        // it is only just coming up, or it has just been made larger
        p.t += dt;
        p.k = lerp(p.grow, 1, p.t < 0 ? 0 : p.t < 0.32 ? past(p.t / 0.32) : 1);
        if (p.t >= 0.32) p.grow = 0;
      }
      const still = p.k === 1 && Math.abs(p.y) < 0.2 && Math.abs(p.vy) < 2 && Math.abs(p.a) < 0.004 && Math.abs(p.va) < 0.04;
      q.y = V.waterY(q.v) + (still ? 0 : p.y);
      if (still) {
        q.pad = null;
        afloat.delete(q);
      }
    }
  }
  const BIGGER = 1.08; // lily pads, once they are the bigger sort
  // It goes out from there in a ring: the near ones are lifted first, and higher.
  function shock(q, k, far = 0.26, speed = 1.9) {
    if (V.calm) return;
    for (const o of [V.hero, ...V.toads]) {
      const d = Math.hypot(o.x - q.x, (o.y - q.y) * 1.6) / V.U;
      if (o === q || d > far || o.dropY || o.up || o.hidden || o.away) continue;
      const p = k * (1 - (0.65 * d) / far);
      V.after(0.03 + d / speed, () => {
        V.hop(o, p);
        push(o, 0.1 * p, (o.x < q.x ? -1 : 1) * p * 0.7);
      });
    }
  }
  const watch = (q, x, y, secs) => {
    q.aimAt = { x, y, t: V.t + secs };
    q.thinkIn = 0;
  };
  const face = q => [q.x, q.y - q.size * 0.7];
  function stare(x, y, secs, share = 1) {
    for (const o of [V.hero, ...V.toads]) if (Math.random() < share) watch(o, x, y, secs);
  }
  const flinch = (q, r, how = 6) => {
    for (const o of [V.hero, ...V.toads])
      if (o !== q && Math.hypot(o.x - q.x, o.y - q.y) < r * V.U) {
        o.happy = Math.max(o.happy || 0, 0.35);
        if (!V.calm) o.sqv += how;
      }
  };

  // Bubbles: up through the water, a moment on top of it, and gone.
  const bubbles = [];
  function bubble(x, y, r, wait = 0) {
    if (bubbles.length < 24) bubbles.push({ x: x + rnd(-1, 1) * r * 3, y, r: r * rnd(0.6, 1.2), t: -wait, life: rnd(0.45, 0.7) });
  }
  function stepBubbles(dt) {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i],
        was = b.t;
      b.t += dt;
      if (was < 0 && b.t >= 0 && Math.random() < 0.6) A.sfx('blub', { pan: (b.x / V.W) * 1.4 - 0.7 });
      if (b.t < b.life) continue;
      V.ripple(b.x, b.y, b.r * 2.4);
      bubbles.splice(i, 1);
    }
  }
  function drawBubbles(c) {
    for (const b of bubbles) {
      if (b.t < 0) continue;
      const k = b.t / b.life,
        r = b.r * (0.5 + 0.5 * k),
        y = b.y - V.U * 0.02 * k;
      oval(c, b.x, y, r, r);
      c.fillStyle = 'rgba(214,246,238,.28)';
      c.fill();
      c.lineWidth = Math.max(1, r * 0.2);
      c.strokeStyle = 'rgba(236,255,250,.85)';
      c.stroke();
      oval(c, b.x + r * 0.35, y - r * 0.35, r * 0.24, r * 0.2);
      c.fillStyle = '#fff';
      c.fill();
    }
  }
  // Things on their way to the far bank are as far away as it is, so they get its air (see farBank in scene.js).
  let hazy = null;
  function distant(c, x, y, r, fn) {
    const d = V.dpr,
      n = Math.ceil(r * 2 * d);
    if (!hazy) hazy = document.createElement('canvas');
    if (hazy.width < n) hazy.width = hazy.height = n;
    const k = hazy.getContext('2d');
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-over';
    k.clearRect(0, 0, hazy.width, hazy.height);
    k.setTransform(d, 0, 0, d, (r - x) * d, (r - y) * d);
    fn(k);
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-atop';
    k.fillStyle = alpha(...TE.light.bank);
    k.fillRect(0, 0, n, n);
    c.drawImage(hazy, 0, 0, n, n, x - r, y - r, r * 2, r * 2);
  }

  /* ---------- how each of them arrives ---------- */
  // A plan: at is what happens when, in seconds. For those who fall it is counted from the landing, for the others from the start.
  // hello: when the narrator says who it is, and named: when you are told what they are called, if that is later. start, step, pose, under (on the water) and over (in front of everybody) do the rest.
  const shows = [];
  const showing = q => q.show;
  // Above the picture until it is their turn.
  function hold(q) {
    q.dropY = -q.y - q.size * 2;
    q.vy = 0;
  }
  const PLANS = {
    common: { end: 0.9, at: [[0.45, (e, q) => watch(q, ...face(V.hero), 0.9)]] },
    // It is the size of a paper clip, and it is very loud.
    peeper: {
      end: 1.3,
      hello: 0.3,
      at: [
        [
          0.2,
          (e, q) => {
            const m = V.mouthOf(q);
            q.puffTo = 1.15;
            q.puffT = 0.36;
            if (!e.first) return A.sfx('voice', { id: 'peeper', up: 1, i: q.i, pan: panOf(q) });
            A.sfx('peep', { pan: panOf(q) });
            for (let i = 0; i < 3; i++) V.waves.push({ x: m.x, y: m.y, t: -i * 0.1, s: 0.42 });
            flinch(q, 0.45);
          }
        ]
      ]
    },
    // She keeps them shut until she has everybody's attention.
    redeye: {
      end: 1.7,
      hello: 0.62,
      at: [
        [
          0.62,
          (e, q) => {
            const m = V.mouthOf(q);
            A.sfx('open', { pan: panOf(q) });
            q.sqv = -7;
            watch(q, ...face(V.hero), 1.2);
            if (!e.first) return;
            V.smack(m.x, m.y - q.size * 0.24, q.size * 0.5);
            V.hero.sqv -= 9;
            watch(V.hero, ...face(q), 1);
            shock(q, 0.5, 0.2);
          }
        ]
      ],
      pose(e, q, P) {
        P.blink = e.t < 0.62 ? 1 : 0;
        if (e.t > 0.62) P.squash -= 0.35 * (1 - ramp(e.t, 0.8, 1.6));
      }
    },
    // Very calm. Lands as if it had been there all along, and taps one toe.
    dart: {
      end: 1.4,
      flat: 0.7,
      at: [0.4, 0.55, 0.7].map(s => [
        s,
        (e, q) => {
          e.tap = e.t;
          A.sfx('tap', { pan: panOf(q) });
        }
      ]),
      pose(e, q, P) {
        P.blink = 0;
        P.look = { x: 0, y: 0 };
      },
      over(c, e, q) {
        const k = e.tap === undefined ? 1 : (e.t - e.tap) / 0.12;
        if (k >= 1) return;
        const z = q.size,
          x = q.x + z * 0.52,
          y = q.y - z * 0.02;
        for (const a of [-1.9, -1.1, -0.3])
          line(
            c,
            [
              [x + Math.cos(a) * z * (0.1 + 0.1 * k), y + Math.sin(a) * z * (0.1 + 0.1 * k)],
              [x + Math.cos(a) * z * (0.2 + 0.16 * k), y + Math.sin(a) * z * (0.2 + 0.16 * k)]
            ],
            Math.max(1.2, z * 0.05 * (1 - k)),
            '#fff6d6'
          );
      }
    },
    // A block of ice with somebody in it. It does not bounce.
    wood: {
      end: 1.5,
      solid: 1,
      land(e, q) {
        A.sfx('clunk', { pan: panOf(q) });
        V.burst(q.x, q.y - q.size * 0.4, 9, ['#eafaff', '#bfe6f2', '#ffffff'], 0.9, 1.2);
        push(q, 0.16, 0.9);
      },
      step(e, q) {
        q.lean = V.calm ? 0 : ring(e.t, 0.2, 15, 3.6) * Math.min(1, e.t * 14);
      },
      done(e, q) {
        q.lean = 0;
      }
    },
    // First there is a splash, and nobody. Then there is what it had for lunch. Then there is the rest of it.
    glass: {
      end: 1.6,
      hello: 0.5,
      pose(e, q, P) {
        P.fade = e.falling ? 0.1 : 0.1 + 0.9 * soft(ramp(e.t, 0.55, 1.35));
      },
      over(c, e, q) {
        const a = e.falling ? 1 : 1 - ramp(e.t, 1.05, 1.5);
        if (a <= 0) return;
        const k = q.size / 100,
          y = q.y + q.dropY - q.hop;
        c.globalAlpha = a;
        drawFly(c, 'fly', q.x + 2 * k, y - 22 * k, q.size * 0.42, 1, 0.25, 0.1);
        c.globalAlpha = 1;
      }
    },
    // He looks at you as if deciding something. You look somewhere else.
    bullfrog: {
      end: 3,
      hello: 0.4,
      at: [
        [0.12, (e, q) => watch(V.hero, ...face(q), 1.3)],
        [0.3, (e, q) => watch(q, ...face(V.hero), 2.4)],
        [
          1.5,
          (e, q) => {
            if (!e.first) return;
            const d = q.x > V.hero.x ? -1 : 1;
            watch(V.hero, V.hero.x + d * V.U, V.hero.y - V.U * 0.7, 1.1);
            V.hero.blinkT = 0.16;
          }
        ]
      ],
      pose(e, q, P) {
        if (e.t > 0.3) P.blink = 0;
      }
    },
    // You only bought the one.
    cane: {
      end: 1.9,
      hello: 0.7,
      at: [
        [0.55, (e, q) => e.first && drop('cane', 1, q)],
        [0.95, (e, q) => e.first && drop('cane', 1, q)]
      ]
    },
    /* The goliath. The first time, it has been there for a while, and you had taken it for something else. */
    goliath: {
      end: 2.2,
      hello: 0.35,
      hill: 1.75,
      start(e, q) {
        if (!e.first) return;
        e.rising = true;
        q.hidden = true;
        A.sfx('rumble', { secs: 1.3, pan: panOf(q) });
      },
      before(e, q, dt) {
        const t = (e.up = (e.up || 0) + dt);
        hold(q);
        if (!V.calm && t < 1) V.shake = Math.max(V.shake, 0.32 * ramp(t, 0, 0.7));
        if (Math.random() < dt * 5) stare(q.x, q.y - q.size * 0.6, 0.7, 0.4);
        if (t < 1 && Math.random() < dt * 9) V.ripple(q.x + rnd(-0.7, 0.7) * q.size, q.y, q.size * 0.5);
        if (t < this.hill) return;
        // and up
        e.rising = false;
        q.hidden = false;
        q.dropY = -1;
        q.vy = -V.H * 1.55;
        V.burst(q.x, q.y - q.size * 0.7, 18, ['#7fae52', '#5f8f3c', '#a8d977', '#fff6d6'], 1.2, 1.3);
        A.sfx('wing', { pan: panOf(q) });
      },
      land(e, q) {
        A.sfx('thud', { k: 2.4, pan: panOf(q) });
        if (!V.calm) {
          V.shake = 1;
          V.stop = 0.05;
        }
        for (let i = 0; i < 3; i++) V.rings.push({ x: q.x, y: q.y, t: -i * 0.13, r: q.size * (1.1 + i * 0.7) });
        crown(q.x, q.y, q.size * 0.75, 30, 1.55);
        shock(q, 1.25, 2.8, 2.3);
        for (const f of V.flies)
          if (V.plain(f) && !f.still) {
            const d = Math.hypot(f.x - q.x, f.y - q.y) / V.U;
            if (d < 0.8) {
              f.vx += (Math.sign(f.x - q.x) || 1) * (0.8 - d) * V.U;
              f.vy -= (0.9 - d) * V.U * 0.7;
            }
          }
        if (e.first && V.cowAt.length) V.after(1, () => A.sfx('low', { v: 0.5, pan: -0.3 }));
      },
      under(c, e, q, t) {
        if (e.rising) hill(c, q, e.up);
      }
    },
    // A dark shape under the water, some bubbles, and then she is lying on it as if she had been left there.
    surinam: {
      end: 2.3,
      hello: 0.95,
      start(e, q) {
        q.hidden = true;
        e.side = q.x < V.W / 2 ? 1 : -1;
        for (let i = 0; i < 5; i++) bubble(q.x + rnd(-0.2, 0.2) * q.size, q.y, q.size * 0.05, 0.3 + i * 0.13);
      },
      at: [
        [
          0.85,
          (e, q) => {
            q.hidden = false;
            V.ripple(q.x, q.y, q.size * 0.55);
            V.ripple(q.x, q.y, q.size * 0.4);
            A.sfx('plop', { size: 1.5, pan: panOf(q) });
          }
        ],
        [1.75, (e, q) => e.first && V.birth()]
      ],
      pose(e, q, P) {
        P.fade = ramp(e.t, 0.85, 1.08);
        P.squash += ring(e.t - 0.95, 0.8, 15, 5);
      },
      under(c, e, q, t) {
        const a = 0.5 * ramp(t, 0, 0.45) * (1 - ramp(t, 0.95, 1.2));
        if (a > 0) shadow(c, q, q.x + e.side * V.U * 0.2 * (1 - eOut(ramp(t, 0, 0.9))), q.y + q.size * 0.1 * (1 - ramp(t, 0.8, 1)), a);
      }
    },
    // It smiles at you. You smile back. Neither of you mentions it.
    axolotl: {
      end: 2.9,
      hello: 1,
      start(e, q) {
        e.from = V.W + q.size * 0.8 - q.x;
        q.away = { x: q.x + e.from, y: q.y, size: q.size, v: q.v };
      },
      at: [
        [
          0.95,
          (e, q) => {
            q.away = null;
            V.splash(q.x, q.y, q.size * 0.7);
            A.sfx('plop', { size: 0.9, pan: panOf(q) });
            q.sqv = 9;
          }
        ],
        [1.15, (e, q) => watch(q, ...face(V.hero), 1.3)],
        [
          1.45,
          (e, q) => {
            watch(V.hero, ...face(q), 0.9);
            if (e.first) V.hero.happy = 0.75;
          }
        ],
        [2.45, (e, q) => watch(q, q.x + V.U, q.y - V.U, 0.8)],
        [2.5, (e, q) => e.first && watch(V.hero, V.hero.x - V.U, V.hero.y - V.U, 0.8)]
      ],
      step(e, q, t, dt) {
        if (!q.away) return;
        const k = eOut(ramp(t, 0, 0.95));
        q.away.x = q.x + e.from * (1 - k);
        q.away.y = q.y + Math.sin(t * 13) * V.U * 0.005;
        if ((e.wake = (e.wake || 0) - dt) < 0) {
          e.wake = 0.075;
          V.ripple(q.away.x + q.size * 0.4, q.y, q.size * 0.3);
        }
      },
      pose(e, q, P) {
        if (q.away) P.lean = -0.24 * (1 - ramp(e.t, 0.5, 0.95)) + Math.sin(e.t * 13) * 0.09;
      }
    },
    // Down past the Moon, slowly, and on to the edge of your own lily pad. She takes off the helmet, looks around, puts it back on,
    // and goes to where she lives. The next ones already know the way.
    clawed: {
      end: 4.7,
      hello: 2.2,
      named: 1.3,
      floats: 1,
      start(e, q) {
        e.t = e.first ? 0 : 0.6;
        q.away = { x: V.W / 2, y: -q.size, size: q.size, v: e.first ? V.hero.v + 0.01 : q.v };
      },
      at: [
        [
          1.9,
          (e, q) => {
            A.sfx('clack', { f: 300, pan: panOf(q) });
            q.sqv = 6;
            if (e.first) {
              push(V.hero, 0.1, -0.4);
              watch(V.hero, q.away.x, q.away.y - q.size * 0.6, 1.9);
              return;
            }
            q.away = null;
            q.tips = V.t + 0.3;
            V.ripple(q.x, q.y, q.size * 0.6);
            push(q, 0.14, 0.5);
          }
        ],
        [2.35, e => e.first && A.sfx('clack', { f: 620 })],
        [
          3.35,
          (e, q) => {
            if (!e.first) return;
            A.sfx('clack', { f: 430 });
            q.sqv = 5;
            q.blinkT = 0.16;
          }
        ],
        [3.7, e => e.first && push(V.hero, 0.08, -0.4)],
        [
          4.2,
          (e, q) => {
            if (!e.first) return;
            q.away = null;
            q.sqv = 9;
            V.splash(q.x, q.y, q.size);
            A.sfx('plop', { size: 1, pan: panOf(q) });
            push(q, 0.2, 0.6);
          }
        ]
      ],
      step(e, q, t) {
        if (!q.away) return;
        const h = V.hero,
          [x, y, z] = e.first ? [h.x - h.size * 0.82, h.y + h.size * 0.03, 1.22] : [q.x, q.y, 1],
          k = e.first ? ramp(t, 0, 1.9) : ramp(t, 0.6, 1.9),
          w = Math.pow(1 - k, 1.5),
          j = ramp(t, 3.7, 4.2);
        q.away.x = lerp(x, q.x, j) + (V.W * 0.62 - x) * w * 0.8 + Math.sin(t * 3.4) * V.U * 0.05 * w;
        q.away.y = lerp(-q.size * 0.5, lerp(y, q.y, j), k * (1.3 - 0.3 * k)) - Math.sin(j * Math.PI) * V.U * 0.16;
        q.away.size = q.size * lerp(z, 1, j);
      },
      pose(e, q, P) {
        const t = e.t;
        if (q.away && t < 1.9) {
          P.lean = Math.cos(t * 3.4) * 0.17 * (1 - ramp(t, 1.4, 1.9));
          P.squash = -0.25;
          P.look = { x: 0, y: 0.6 };
        } else if (e.first && t < 3.7) {
          P.helm = 52 * (past(ramp(t, 2.35, 2.6)) * (t < 3.15 ? 1 : 1 - soft(ramp(t, 3.15, 3.35))));
          if (t > 2.5 && t < 3.15) P.look = { x: t < 2.82 ? -0.9 : 0.9, y: -0.1 };
        } else if (q.away) P.squash = -0.7;
      }
    },
    // The mud swells. One eye. The other eye. That will do for this year.
    spadefoot: {
      end: 2.7,
      hello: 0.8,
      start(e, q) {
        q.heap = 0;
        q.rise = -1;
        for (let i = 0; i < 3; i++) bubble(q.x, q.y, q.size * 0.05, 0.1 + i * 0.16);
      },
      at: [
        [
          0.5,
          (e, q) => {
            A.sfx('blub', { f: 130, pan: panOf(q) });
            V.ripple(q.x, q.y, q.size * 0.8);
          }
        ],
        [1.05, (e, q) => A.sfx('clack', { f: 700, pan: panOf(q) })],
        [
          1.45,
          (e, q) => {
            A.sfx('clack', { f: 820, pan: panOf(q) });
            watch(q, ...face(V.hero), 0.9);
          }
        ],
        [2.25, (e, q) => A.sfx('clack', { f: 260, pan: panOf(q) })]
      ],
      step(e, q, t) {
        const top = G().derived.thunder ? 1 : 0;
        q.heap = past(ramp(t, 0, 0.5));
        e.dome = bump(t, 0.4, 0.95);
        q.rise = lerp(-1, top, soft(ramp(t, 0.7, 0.95)));
      },
      pose(e, q, P) {
        const l = 1 - ramp(e.t, 1.05, 1.12),
          r = 1 - ramp(e.t, 1.45, 1.52),
          s = ramp(e.t, 2.25, 2.37);
        P.wink = [Math.max(l, s), Math.max(r, s)];
      }
    },
    // The mud heaves, twice. A nose comes out of it, meets your eye, and goes back in.
    purple: {
      end: 3.1,
      hello: 2.5,
      start(e, q) {
        q.heap = 0;
        q.rise = -1;
      },
      at: [
        [0.5, (e, q) => A.sfx('blub', { f: 110, pan: panOf(q) })],
        [
          0.95,
          (e, q) => {
            A.sfx('blub', { f: 90, pan: panOf(q) });
            push(V.hero, 0.08, 0.3);
            stare(q.x, q.y, 1.6, 0.5);
          }
        ],
        [
          1.35,
          (e, q) => {
            A.sfx('plop', { size: 0.8, pan: panOf(q) });
            V.burst(q.x, q.y - q.size * 0.2, 7, ['#4b3a2a', '#6a5340'], 0.7, 1.1);
          }
        ],
        [
          2.4,
          (e, q) => {
            A.sfx('blub', { f: 170, pan: panOf(q) });
            V.ripple(q.x, q.y, q.size * 0.7);
          }
        ]
      ],
      step(e, q, t) {
        const night = G().derived.toad.purple.total > 0;
        q.heap = past(ramp(t, 0, 0.45));
        e.dome = 0.8 * bump(t, 0.4, 0.85) + 1.15 * bump(t, 0.85, 1.4);
        q.rise = lerp(lerp(-1, 0.62, past(ramp(t, 1.3, 1.55))), night ? 1 : 0, soft(ramp(t, 2.36, 2.5)));
      },
      pose(e, q, P) {
        const t = e.t;
        P.squash += 0.3 * (bump(t, 1.6, 1.72) + bump(t, 1.78, 1.9)); // sniff, sniff
        P.look = t < 2 ? { x: -0.7, y: -0.2 } : { x: 0.8, y: -0.1 };
      }
    }
  };
  // A toad seen through the water, or through what you took it for.
  const flatArt = new Map();
  function flat(id, px, col) {
    const base = TE.toads.bodySprite(id, px),
      key = id + base.width + col;
    let s = flatArt.get(key);
    if (s) return s;
    if (flatArt.size > 8) flatArt.clear();
    s = document.createElement('canvas');
    s.width = base.width;
    s.height = base.height;
    const k = s.getContext('2d');
    k.drawImage(base, 0, 0);
    k.globalCompositeOperation = 'source-in';
    k.fillStyle = col;
    k.fillRect(0, 0, s.width, s.height);
    flatArt.set(key, s);
    return s;
  }
  function shadow(c, q, x, y, a, z = 0.95) {
    const k = (q.size / 100) * z;
    c.globalAlpha = a;
    c.drawImage(flat(q.id, q.size * V.dpr, '#06282d'), x - 110 * k, y - 125 * k * 0.8, 220 * k, 170 * k * 0.8);
    c.globalAlpha = 1;
  }
  function hill(c, q, t) {
    const L = V.bg.light(),
      k = q.size / 100,
      up = eOut(ramp(t, 0, 1.05)),
      col = mix(mix(L.mid, L.near, 0.45), '#6f9a4a', 0.35),
      shake = V.calm || t > 1.05 ? 0 : Math.sin(t * 60) * 1.2,
      crouch = 1 - 0.16 * soft(ramp(t, 1.55, 1.75));
    c.save();
    c.beginPath();
    c.rect(q.x - q.size * 2, q.y - q.size * 2.5, q.size * 4, q.size * 2.5);
    c.clip();
    c.translate(q.x + shake, q.y + (1 - up) * q.size * 1.05);
    c.scale(k * 1.04, k * 1.04 * crouch);
    c.drawImage(flat('goliath', q.size * V.dpr, col), -110, -125, 220, 170);
    // there is grass on it, and a daisy
    for (let i = 0; i < 9; i++) {
      const x = -52 + i * 13,
        y = -89 + Math.abs(x) * 0.33;
      TE.backdrop.blade(c, x, y + 5, 11 + ((i * 7) % 5) * 2.4, ((i * 5) % 7) - 3, Math.sin(t * 3 + i) * 1.5, 5, i % 2 ? L.near : col);
    }
    c.restore();
    // and then it opens its eyes
    const E = TE.light.look('goliath', TE.light.zone(q)).eye,
      wide = ramp(t, 1.12, 1.2) * (1 - bump(t, 1.38, 1.5));
    if (wide > 0.02)
      for (const d of [-1, 1]) {
        const x = q.x + d * E.x * k * 1.04,
          y = q.y + E.y * k * 1.04 * crouch;
        oval(c, x, y, E.r * k * 1.05, E.r * k * 1.05 * wide);
        c.fillStyle = E.iris;
        c.fill();
        oval(c, x + clamp((V.hero.x - x) / V.U, -1, 1) * E.r * k * 0.4, y, E.r * k * 0.55, E.r * k * 0.36 * wide);
        c.fillStyle = '#17120e';
        c.fill();
      }
  }
  // A swelling in the mud.
  function dome(c, q, b) {
    const z = q.size,
      swell = (x, k, h) => {
        c.beginPath();
        smooth(c, [
          [q.x + x - 0.7 * z * k, q.y],
          [q.x + x - 0.4 * z * k, q.y - 0.09 * z * h],
          [q.x + x - 0.2 * z * k, q.y - 0.36 * z * h],
          [q.x + x, q.y - 0.46 * z * h],
          [q.x + x + 0.2 * z * k, q.y - 0.36 * z * h],
          [q.x + x + 0.4 * z * k, q.y - 0.09 * z * h],
          [q.x + x + 0.7 * z * k, q.y],
          [q.x + x, q.y + 0.13 * z]
        ]);
        c.fill();
      };
    c.fillStyle = TE.light.col('#4b3a2a', 'front');
    swell(0, 1, b);
    c.fillStyle = TE.light.col('#6a5340', 'front');
    swell(z * 0.07, 0.62, b * 0.8);
  }
  // The water gets out of the way: a ring of drops, up and outwards, from the edge of whatever has just come down.
  function crown(x, y, r, n, k = 1) {
    for (let i = 0; i < (V.calm ? n / 3 : n) && V.bits.length < 260; i++) {
      const a = (TAU * (i + Math.random())) / n;
      V.bits.push({
        x: x + Math.cos(a) * r,
        y: y + Math.sin(a) * r * 0.32,
        vx: Math.cos(a) * V.U * rnd(0.08, 0.24) * k,
        vy: -V.U * rnd(0.24, 0.5) * k * (1 - 0.3 * Math.sin(a)),
        t: 0,
        life: rnd(0.5, 0.85),
        s: V.U * rnd(0.005, 0.01) * Math.sqrt(k),
        col: pick(['#e8fbf2', '#e8fbf2', '#bfe9dc']),
        spin: rnd(-4, 4)
      });
    }
  }

  // Somebody has taken a seat that was not there a moment ago.
  let fresh = [];
  function sit(q) {
    fresh.push(q);
    if (shut() || S().run.secs < 0.5) return; // on the first morning they are simply there, as they have always been
    // in Calm there is no falling and no swimming: they come out of the evening
    const plan = V.calm ? QUIETLY : PLANS[q.id] || PLANS.common;
    if (V.calm || plan.floats) q.dropY = 0;
    const e = { q, id: q.id, t: 0, wait: 0, plan, first: false, falling: !!q.dropY || !!plan.hill };
    if (!NO_PAD[q.id]) padOf(q).k = 0;
    q.show = e;
    q.hidden = true;
    shows.push(e);
  }
  const QUIETLY = {
    end: 0.7,
    hello: 0.3,
    at: [
      [
        0.02,
        (e, q) => {
          V.ripple(q.x, q.y, q.size * 0.5);
          A.sfx('plop', { size: LOOKS[q.id].scale, pan: panOf(q) });
        }
      ]
    ],
    pose(e, q, P) {
      P.fade = soft(ramp(e.t, 0, 0.6));
    }
  };
  // The scene has put them down on the pad. This is how it feels.
  function landed(e, q) {
    const k = HEAVY[q.id] || 0,
      P = e.plan;
    e.falling = false;
    e.t = 0;
    e.flat = P.solid ? 0 : P.flat || (k ? 2.1 : 1.55);
    if (P.land) P.land(e, q);
    else push(q, k ? 0.42 : 0.2, rnd(0.3, 0.7) * (Math.random() < 0.5 ? -1 : 1));
    if (q.id === 'goliath') return;
    if (k) {
      A.sfx('thud', { k, pan: panOf(q) });
      if (!V.calm) V.shake = Math.max(V.shake, 0.3);
      V.rings.push({ x: q.x, y: q.y, t: -0.05, r: q.size * 0.9 }, { x: q.x, y: q.y, t: -0.2, r: q.size * 1.2 });
      crown(q.x, q.y, q.size * 0.9, 18);
      shock(q, 0.95, 0.5);
    } else shock(q, 0.55);
    for (const o of V.toads) if (o !== q && Math.hypot(o.x - q.x, o.y - q.y) < V.U * 0.3) watch(o, ...face(q), 0.9);
  }
  function finish(e) {
    const q = e.q;
    if (e.plan.done) e.plan.done(e, q);
    q.show = q.away = null;
    q.hidden = false;
    q.heap = q.rise = undefined;
    e.over = true;
  }
  function stepShows(dt) {
    if (!shows.length) return;
    const gone = shut();
    for (const e of shows) {
      const q = e.q,
        P = e.plan;
      if (gone || !V.toads.includes(q)) {
        finish(e);
        continue;
      }
      if (e.wait > 0) {
        e.wait -= dt;
        if (e.falling) hold(q);
        if (e.wait > 0) continue;
        if (e.falling && !HEAVY[q.id]) q.dropY = -V.H * 0.35 - q.y * 0.4;
      }
      if (!e.on) {
        // it is their turn
        e.on = true;
        q.hidden = false;
        const p = q.pad;
        if (p) Object.assign(p, { grow: 0.001, t: 0 });
        if (e.falling && HEAVY[q.id]) {
          q.dropY = -q.y - q.size * 1.3;
          q.vy = V.H * 1.1;
        }
        if (P.start) P.start(e, q);
      }
      if (e.rising) {
        P.before(e, q, dt);
        continue;
      }
      if (e.falling) {
        if (q.dropY) continue;
        landed(e, q);
      }
      const was = e.t;
      e.t += dt;
      for (const [s, fn] of P.at || []) if (was < s && e.t >= s) fn(e, q);
      if (P.step) P.step(e, q, e.t, dt);
      if (e.t >= P.end) finish(e);
    }
    for (let i = shows.length - 1; i >= 0; i--) if (shows[i].over) shows.splice(i, 1);
  }
  // How long from the click to the moment when the narrator should say who it is.
  function until(e) {
    const P = e.plan,
      late = P.hello === undefined ? 0.35 : P.hello;
    if (!e.falling) return e.wait + late;
    return e.wait + (e.first && P.hill ? P.hill + 0.62 : HEAVY[e.id] ? 0.33 : 0.49) + late;
  }

  /* ---------- a toad is a toad ---------- */
  function pose(q, P) {
    const e = q.show,
      p = q.pad;
    if (p && p.a) P.lean = (P.lean || 0) + p.a * 1.3;
    if (e) {
      if (e.falling && q.dropY && !e.plan.solid) {
        const v = clamp(q.vy / (V.H * 1.7), -0.6, 1);
        P.squash = -1.15 * Math.abs(v);
        P.dangle = 1;
        P.open = HEAVY[q.id] ? 0 : 0.5 * v;
        P.look = { x: 0, y: v > 0 ? 0.7 : -0.6 };
      } else if (e.flat && e.t < 0.5) P.squash = ring(e.t, e.flat, 23, 8) + q.breath;
      if (e.plan.pose) e.plan.pose(e, q, P);
    } else if (q.id === 'spadefoot' && !q.hero && !(V.mudK > 0.3)) P.blink = 1; // it is asleep
    if (q.mood) mooded(q, P);
  }

  /* ---------- the ones there is no room for ---------- */
  // The pads are full, so they land on somebody, apologise, and get into the water.
  const drops = [],
    FALL = 0.26,
    SIT = 0.1,
    LEAP = 0.34,
    MANY = 9;
  function drop(id, n = 1, onto) {
    const list = onto ? [onto] : V.toads.filter(q => q.id === id && !q.dropY && !q.up && !q.on && !q.home && !q.show);
    if (!list.length) return;
    const room = Math.min(V.calm ? 1 : 6, MANY - drops.length) - drops.filter(p => p.id === id).length;
    for (let i = 0; i < Math.min(n, room); i++) {
      const q = list[Math.floor(Math.random() * list.length)];
      drops.push({ id, q, t: -i * rnd(0.06, 0.1), d: Math.random() < 0.5 ? -1 : 1, size: q.size * 0.84 });
    }
  }
  function stepDrops(dt) {
    for (const p of drops) {
      const was = p.t,
        end = FALL + SIT + LEAP;
      p.t += dt;
      if (was < FALL && p.t >= FALL) {
        p.q.sqv += 11;
        push(p.q, 0.14, p.d * -0.5);
        V.smack(p.q.x, p.q.y - p.q.size * 0.86, p.q.size * 0.2);
      }
      if (was < end && p.t >= end) {
        p.done = true;
        V.ripple(p.q.x + p.d * p.q.size * 1.05, p.q.y + p.q.size * 0.1, p.q.size * 0.4);
        V.burst(p.q.x + p.d * p.q.size * 1.05, p.q.y + p.q.size * 0.1, 3, ['#e8fbf2', '#bfe9dc'], 0.6, 0.9);
      }
    }
    for (let i = drops.length - 1; i >= 0; i--) if (drops[i].done || shut()) drops.splice(i, 1);
  }
  function drawDrops(c) {
    for (const p of drops) {
      if (p.t < 0) continue;
      const q = p.q,
        top = q.y - q.size * (0.8 - Math.max(0, q.sq) * 0.16);
      let x = q.x,
        y = top,
        sq = 0,
        s = 1;
      if (p.t < FALL) {
        const k = p.t / FALL;
        y = lerp(-q.size * 0.4, top, k * k);
        sq = -1;
      } else if (p.t < FALL + SIT) sq = 1.3 * Math.sin(((p.t - FALL) / SIT) * Math.PI);
      else {
        const k = (p.t - FALL - SIT) / LEAP;
        x = q.x + p.d * q.size * 1.05 * k;
        y = lerp(top, q.y + q.size * 0.12, k * k) - Math.sin(k * Math.PI) * q.size * 0.45;
        s = 1 - 0.25 * k;
        sq = -0.5;
      }
      drawToad(c, p.id, x, y, p.size * s, { squash: sq, open: p.t < FALL ? 0.7 : 0, look: { x: p.d * 0.6, y: 0.3 }, dangle: p.t < FALL ? 1 : 0, t: V.t }, V.dpr, TE.light.zone(q), V.sideOf(q));
    }
  }
  // Those who do not fall out of the sky have their own way of saying that there is one more of them.
  let nodded = {};
  const NOD = {
    surinam(q) {
      for (let i = 0; i < 3; i++) bubble(q.x, q.y + q.size * 0.1, q.size * 0.05, i * 0.09);
      q.sqv += 6;
    },
    axolotl: q => leap(q, 0.8),
    goliath(q) {
      q.sqv = 12;
      A.sfx('thud', { k: 1, pan: panOf(q) });
      V.ripple(q.x, q.y, q.size);
      shock(q, 0.45, 0.4);
    },
    spadefoot: q => heave(q),
    purple: q => heave(q),
    clawed: q => ghosts.push({ q, t: 0 })
  };
  function nod(id) {
    const list = V.toads.filter(q => q.id === id && !q.show && !q.up && !q.away);
    if (id === 'flying') return glide();
    if (!list.length || !NOD[id] || V.t - (nodded[id] || -9) < 0.17) return;
    nodded[id] = V.t;
    const q = pick(list);
    if (V.calm) V.ripple(q.x, q.y, q.size * 0.5);
    else NOD[id](q);
  }
  // Up out of the water and back into it. V.hop is for people with somewhere to stand.
  function leap(q, k) {
    if (q.hop || V.calm) return;
    q.hopv = V.U * 0.62 * k;
    q.sqv = -5;
    V.after(0.37 * k, () => V.splash(q.x, q.y, q.size * 0.6));
  }
  const heaving = [];
  const heave = (q, k = 1) => heaving.push({ q, t: 0, k });
  // She has been cloned. The copy comes down, and is not quite in focus, and then there is only her.
  const ghosts = [];
  function drawGhosts(c, dt) {
    for (const g of ghosts) {
      const q = g.q,
        k = ramp(g.t, 0, 0.55);
      c.globalAlpha = 0.5 * (1 - k * 0.6);
      for (const d of [-1, 1])
        drawToad(c, q.id, q.x + d * q.size * (0.05 + 0.4 * (1 - k)), q.y - V.U * 0.16 * (1 - k * k), q.size, { look: { x: 0, y: 0.4 }, squash: -0.3 }, V.dpr, TE.light.zone(q), V.sideOf(q));
      c.globalAlpha = 1;
    }
  }

  /* ---------- the flying frog ---------- */
  // They have no seat. They come over, and that is them.
  function glide() {
    if (V.gliders.length > (V.calm ? 1 : 4) || V.t - (nodded.flying || -9) < 0.22) return;
    nodded.flying = V.t;
    const d = Math.random() < 0.5 ? 1 : -1;
    V.gliders.push({ id: 'flying', d, t: 0, y0: rnd(0.02, 0.2), size: V.U * rnd(0.085, 0.105), life: rnd(2.6, 3.4), aim: { x: 0, y: 0 }, look: { x: 0, y: 0 }, open: 0 });
  }
  // The first one arrives from above, with a slap. It is your head that is slapped.
  let flyer = null;
  const crownOf = q => {
    let tall = 0;
    for (const h of q.hats) tall += HAT_TALL[h] || 24;
    let y = q.y - q.size * (0.84 + tall / 100),
      r = q,
      n = 0;
    while ((r = V.toads.find(o => o.on === r)) && n++ < 9) y -= r.size * 0.8;
    return [q.x, y];
  };
  const DOWN = 1.15,
    OFF = 2.35,
    AWAY = 1.5;
  function stepFlyer(dt) {
    const f = flyer;
    if (!f) return;
    if (shut()) return void (flyer = null);
    const was = f.t;
    f.t += dt;
    V.gliders.length = 0; // one at a time
    if (was < DOWN && f.t >= DOWN) {
      const [x, y] = crownOf(V.hero);
      A.sfx('slap');
      if (!V.calm) {
        V.stop = 0.05;
        V.hero.sqv = 17;
        push(V.hero, 0.3, 0.5);
      }
      V.hero.happy = 0.55;
      V.smack(x, y - f.size * 0.1, f.size * 0.5, true);
      shock(V.hero, 0.5, 0.4);
    }
    if (was < DOWN + 0.45 && f.t >= DOWN + 0.45) stare(...crownOf(V.hero), 1, 0.8);
    if (was < OFF && f.t >= OFF) {
      A.sfx('unstick');
      if (!V.calm) V.hero.sqv = -9;
    }
    if (f.t > OFF + AWAY) flyer = null;
  }
  function drawFlyer(c, W, H, U) {
    const f = flyer;
    if (!f) return;
    const [x, y] = crownOf(V.hero),
      t = f.t;
    let px = x,
      py = y,
      z = f.size,
      P = { look: { x: -0.5, y: 0.4 }, t };
    if (t < DOWN) {
      const k = Math.pow(t / DOWN, 1.25),
        u = 1 - k,
        sx = W * 0.98,
        sy = -H * 0.16,
        cx = lerp(W, x, 0.45),
        cy = y - H * 0.08;
      px = u * u * sx + 2 * u * k * cx + k * k * x;
      py = u * u * sy + 2 * u * k * cy + k * k * y;
      P.lean = -0.45 * u;
      P.open = 0.5 * ramp(k, 0.6, 0.9);
      P.squash = -0.2;
      z *= 0.7 + 0.3 * k;
    } else if (t < OFF) {
      const s = t - DOWN;
      P.squash = s < 0.12 ? 2 : ring(s - 0.12, 1.2, 20, 6);
      P.look = { x: s < 0.75 ? -0.8 : 0.9, y: 0.1 };
      P.blink = s < 0.3 ? 1 : 0;
      py += z * 0.06;
    } else {
      const k = (t - OFF) / AWAY,
        e = k * k * 0.5 + k * 0.5;
      px = lerp(x, -W * 0.14, e);
      py = y - Math.sin(Math.min(1, k * 1.25) * Math.PI) * H * 0.2 + k * H * 0.02;
      P.lean = -0.4 * Math.min(1, k * 4);
      P.squash = k < 0.12 ? -1.1 : -0.2;
      P.look = { x: -0.8, y: 0.1 };
    }
    drawToad(c, 'flying', px, py, z, P, V.dpr, 'hero', px < V.moon.x * W ? 1 : -1);
  }

  /* ---------- somebody has bought some ---------- */
  // One number for each kind, that adds itself up for as long as you go on.
  const tallies = [],
    LINGER = 0.9;
  let lately = { id: '', k: 1 }; // what was bought last, and how many times over that doubled them
  function over(id) {
    // some kinds sit on both sides of you: then it is over the ones by the first of them
    const all = V.toads.filter(q => q.id === id),
      list = all.filter(q => Math.abs(q.u - all.find(q => q.i === 0).u) < 0.3),
      U = V.U;
    if (!list.length) return [V.W * 0.54, Math.max(V.H * 0.26, V.hudH + U * 0.12)];
    let x = 0,
      y = 1e9;
    for (const q of list) {
      x += q.x / list.length;
      y = Math.min(y, V.waterY(q.v) - q.size * (NO_PAD[id] && id !== 'goliath' && id !== 'axolotl' ? 0.6 : 0.95));
    }
    // clear of the counter, and of the two buttons at the bottom
    for (const n of [document.querySelector('#btnCroak'), document.querySelector('#btnStretch')]) {
      const r = n && n.getBoundingClientRect();
      if (!r || !r.width) continue;
      const b = V.cv.getBoundingClientRect();
      if (x > r.left - b.left - U * 0.05 && x < r.right - b.left + U * 0.05) y = Math.min(y, r.top - b.top - U * 0.02);
    }
    return [x, y];
  }
  function tally(id, n) {
    let w = tallies.find(w => w.id === id);
    if (!w) {
      w = { id, n: 0, times: 0, run: 0, t: 9, at: over(id) };
      tallies.push(w);
    }
    w.run = w.t > 0.6 ? 0 : w.run + 1; // after a pause the scale starts again
    if (w.t > LINGER) w.times = w.n = 0;
    w.n += n;
    w.times += n > 9 ? 4 : 1;
    w.t = 0;
    const q = V.toads.find(q => q.id === id);
    A.sfx('onemore', { i: Math.min(11, w.run), size: LOOKS[id].scale, pan: q ? panOf(q) : 0 });
  }
  function bought(p) {
    lately = { id: p.id, k: doublings(p.before, p.before + p.n) };
    const seats = fresh.filter(q => q.id === p.id),
      shown = seats.filter(q => q.show);
    fresh = [];
    if (p.first) for (const q of shown) if (q === shown[0]) q.show.first = true;
    if (shut()) return;
    shown.forEach((q, i) => (q.show.wait = i * 0.16)); // one at a time, please
    if (p.auto && !p.first) {
      const list = V.toads.filter(q => q.id === p.id && !q.show);
      if (list.length && Math.random() < 0.3) V.hop(pick(list), 0.6);
      return;
    }
    const more = p.n - seats.length;
    if (p.id === 'flying' && p.first) flyer = { t: 0, size: V.U * 0.15 };
    else if (more > 0) {
      if (NOD[p.id] || p.id === 'flying') nod(p.id);
      else drop(p.id, more);
    }
    if (p.n > 1 || !seats.length) tally(p.id, p.n);
    if (p.first) {
      const wait = p.id === 'flying' ? DOWN + 0.2 : shown[0] ? until(shown[0].show) : 0.2;
      V.after(wait, () => TE.main.voice(X.TOAD[p.id].hello, { p: 3 }));
    }
    if (shown[0] && (p.n === 1 || p.first)) meet(shown[0]); // a crowd introduces itself
  }
  // The first time you ever see somebody, you are told what they are called. Not at the very beginning: there is enough to look at.
  const tags = [],
    TALL = { surinam: 0.7, axolotl: 1.08, clawed: 1.1, goliath: 1.02 };
  function meet(q) {
    const F = S().flags,
      k = 'n_' + q.id;
    if ((F[k] || 0) > q.i) return;
    F[k] = q.i + 1;
    if (G().derived.total > 3) V.after(until(q.show) - (q.show.first ? 0.1 : 0) + ((q.show.first && q.show.plan.named) || 0), () => V.toads.includes(q) && tags.push({ q, t: 0 }));
  }

  /* ---------- twice as much ---------- */
  // Ten of a kind, or twenty-five, and from now on they all catch twice as much. So they do it twice, all together.
  // Tells you by how much, all told.
  const signs = [];
  let nextAt = 0;
  // How many times twice: buying a great many at once can go past more than one of those numbers.
  const doublings = (a, b) => {
    let k = X.MILESTONES.filter(m => m > a && m <= b).length;
    for (let m = 400; m <= b; m += 100) if (m > a) k++;
    return k;
  };
  function double(id) {
    const list = V.toads.filter(q => q.id === id && !q.up && !q.home).sort((a, b) => a.x - b.x),
      by = Math.pow(2, lately.id === id ? Math.max(1, lately.k) : 1),
      word = '×' + TE.fmt(by),
      wait = Math.max(0, nextAt - V.t, V.big);
    if (shut() || (!list.length && id !== 'flying')) return by;
    // Two are waiting already, and that is enough: the rest only say it.
    if (wait > 1.5) {
      signs.push({ id, word, t: -0.05, small: 1, at: over(id) });
      if (!V.calm) for (const q of list) V.after(rnd(0, 0.2), () => V.hop(q, 0.7));
      return by;
    }
    nextAt = V.t + wait + 1.05;
    V.after(wait, () => {
      if (shut()) return;
      A.sfx('double');
      signs.push({ id, word, t: -0.26, at: over(id) });
      for (let r = 0; r < (V.calm ? 1 : 2); r++) {
        list.forEach((q, i) =>
          V.after(r * 0.42 + i * 0.035, () => {
            if (V.calm) return;
            q.sqv = -8;
            q.puffTo = 0.8;
            q.puffT = 0.15;
            A.sfx('voice', { id, up: r, i, pan: panOf(q) });
          })
        );
        V.after(0.26 + r * 0.42, () => {
          for (const q of list) if (!q.dropY && !q.show) (FLOURISH[id] || V.strike)(q, r);
        });
      }
      if (id === 'flying') for (let i = 0; i < 3; i++) V.gliders.push({ id, d: -1, t: -0.05 * i, y0: 0.05 + i * 0.05, size: V.U * 0.1, life: 2.3, aim: { x: 0, y: 0 }, look: { x: 0, y: 0 }, open: 0 });
    });
    return by;
  }
  // Not everybody has a tongue to do it with.
  const FLOURISH = {
    surinam: q => leap(q, 1),
    axolotl: q => leap(q, 1),
    clawed(q) {
      V.hop(q, 1);
      q.tips = V.t; // she lifts it to you
    },
    purple: (q, r) => {
      if (!r) V.purpleUp = Math.max(V.purpleUp, 1.5);
      q.sqv = -8;
    },
    // Woken for this. It had better be worth it.
    spadefoot(q, r) {
      if (!r) q.woken = V.t;
      V.strike(q);
    },
    goliath(q) {
      V.strike(q);
      V.ripple(q.x, q.y, q.size);
      shock(q, 0.5, 0.45);
    }
  };
  function stepWoken() {
    for (const q of V.toads) {
      if (q.woken === undefined) continue;
      const t = V.t - q.woken;
      q.rise = Math.max(V.mudK || 0, soft(ramp(t, 0, 0.14)) * (1 - soft(ramp(t, 1.1, 1.4))));
      if (t > 1.4 || t < 0) q.woken = q.rise = undefined;
    }
  }

  /* ---------- the writing in the air ---------- */
  function write(c, W, H, U) {
    // The big ones have their place. The small ones make room for them, and for each other.
    signs.sort((a, b) => (a.small || 0) - (b.small || 0));
    const taken = [],
      place = (x, y, w, h, pushy) => {
        x = clamp(x, w / 2 + 8, W - w / 2 - (V.lane ? 48 : 12));
        y = Math.max(y, V.hudH + h);
        if (x + w / 2 > W - 120) y = Math.max(y, 60 + h);
        if (!pushy)
          for (let i = 0; i < 5; i++) {
            const b = taken.find(b => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - y) < (b.h + h) * 0.5);
            if (!b) break;
            y = b.y + (b.y > H * 0.3 ? -1 : 1) * (b.h + h) * 0.52;
          }
        taken.push({ x, y, w, h });
        return [x, y];
      };
    for (const s of signs) {
      if (s.t < 0) continue;
      const z = U * (s.small ? 0.056 : 0.088),
        t = s.t,
        // it lands, it is said again, and it goes
        k = V.calm ? 1 : t < 0.11 ? lerp(1.7, 1, eOut(t / 0.11)) : 1 + 0.3 * (s.small ? 0 : Math.max(0, 1 - Math.abs(t - 0.44) / 0.09)),
        a = Math.min(1, t / (V.calm ? 0.2 : 0.05)) * (1 - ramp(t, 1.25, 1.5)),
        [x, y] = place(s.at[0], s.at[1] - z * 0.5, z * 0.75 * s.word.length, z, !s.small);
      c.globalAlpha = a;
      V.text(c, x, y + z * 0.3 * (k - 1), s.word, z * k, '#ffe27a');
      if (!s.rung && !V.calm) {
        s.rung = true;
        if (!s.small) V.smack(x, y - z * 0.34, z * 0.62, true);
      }
    }
    for (const w of tallies) {
      const grow = Math.min(1, w.times / 12),
        z = U * lerp(0.042, 0.062, grow),
        k = V.calm ? 1 : 1 + 0.32 * Math.max(0, 1 - w.t / 0.13),
        text = '+' + TE.fmt(w.n),
        [x, y] = place(w.at[0], w.at[1] - U * 0.012, z * 0.56 * text.length, z);
      c.globalAlpha = 1 - ramp(w.t, LINGER - 0.25, LINGER);
      V.text(c, x, y, text, z * k, '#d6f7c0');
    }
    for (const g of tags) {
      const q = g.q,
        p = V.where(q),
        z = Math.max(12, U * 0.034),
        [x, y] = place(p.x, p.y - q.size * (TALL[q.id] || 1.13) - U * 0.01 * eOut(ramp(g.t, 0, 0.3)), z * 0.55 * q.name.length, z);
      c.globalAlpha = Math.min(1, g.t / 0.12) * (1 - ramp(g.t, 1.15, 1.45));
      V.text(c, x, y, q.name, z, '#fff6d6', 0.24, 700);
    }
    c.globalAlpha = 1;
  }
  function stepWriting(dt) {
    for (const [list, end] of [
      [signs, 1.5],
      [tallies, LINGER],
      [tags, 1.45]
    ])
      for (let i = list.length - 1; i >= 0; i--) if ((list[i].t += dt) > end) list.splice(i, 1);
  }

  /* ---------- things that are bought, and stand there ---------- */
  // Each is on its way for a moment. t is how long since you paid; before 0 its picture is still crossing the page.
  const LEAD = -0.36,
    due = {};
  const HERD = [
    [0.245, 0.15],
    [0.7, 0.13],
    [0.36, 0.11],
    [0.56, 0.1],
    [0.05, 0.11]
  ];
  // Cows walk. They come from the side they are facing away from, at the speed of somebody who has not been told why.
  const walkers = [];
  function walk(i, wait) {
    const [u, z] = HERD[i],
      x = u * V.W,
      size = z * V.U,
      from = i % 2 ? V.W - x + size * 0.95 : -x - size * 0.95;
    walkers[i] = { i, t: LEAD - wait, from, size, need: Math.max(1.2, Math.abs(from) / (V.U * 0.26)), x: from, y: 0, walk: 0, gone: true };
  }
  function stepWalkers(dt) {
    for (const w of walkers) {
      if (!w) continue;
      w.t += dt;
      const k = ramp(w.t, 0, w.need),
        was = w.x,
        [u, z] = HERD[w.i];
      w.x = w.from * Math.pow(1 - k, 1.25);
      w.gone = w.t <= 0;
      w.walk = Math.abs(w.from - w.x) / (w.size * 0.078);
      if (k >= 1) w.walk = undefined;
      w.y = w.walk === undefined || V.calm ? 0 : -Math.abs(Math.sin(w.walk)) * w.size * 0.025;
      V.busyBank = V.t + 0.1;
      if (w.gone) continue;
      const x = u * V.W + w.x,
        y = V.hz * V.H - w.size * 0.7;
      // she came with flies
      if (!w.swarm) {
        w.swarm = [];
        for (let j = 0; j < (w.i < 2 ? 5 : 2); j++) {
          const f = V.newFly('fly', { x: x + rnd(-0.6, 0.6) * w.size, y: y - rnd(0, 0.6) * w.size });
          V.flies.push(f);
          w.swarm.push(f);
        }
      }
      if (k < 1)
        w.swarm.forEach((f, j) => {
          if (f.dead || f.held) return;
          f.perch = null;
          f.wait = 0;
          f.wx = x + (w.from < 0 ? 0.5 : -0.5) * w.size + Math.cos(w.t * 3 + j * 1.3) * w.size * 0.7;
          f.wy = y - w.size * (0.35 + 0.3 * Math.sin(w.t * 2.3 + j * 2));
          f.x += (w.x - was) * 0.8;
        });
      if (Math.random() < dt * 7) {
        const o = pick([V.hero, ...V.toads]);
        watch(o, x, y, 0.8);
      }
      const step = w.walk === undefined ? w.step : Math.floor(w.walk / Math.PI);
      if (step !== w.step) {
        w.step = step;
        if (step % 2) A.sfx('bell', { pan: (x / V.W) * 1.4 - 0.7 });
      }
      if (k >= 1 && w.t > w.need + 0.35 && !w.said) {
        w.said = true;
        moo(w.i);
        if (w.i === 1) V.after(0.95, () => moo(0));
        if (w.last) for (let j = 0; j < 5; j++) V.after(0.7 + j * 0.2, () => moo([3, 0, 4, 1, 2][j]));
      }
      if (w.t > w.need + 0.5) walkers[w.i] = null;
    }
  }
  function moo(i) {
    if (shut()) return;
    const x = HERD[i][0] * V.W;
    A.sfx('low', { n: i, pan: (x / V.W) * 1.4 - 0.7 });
    V.say({ x, y: V.hz * V.H, size: HERD[i][1] * V.U, dropY: 0, hop: 0 }, 'moo', i ? '' : 'The cow', 1.3);
  }

  // King Log. It takes him some time to get to the middle. Then somebody drops a crown on him, and everybody bows.
  const LOG = { x: 0.47, near: 2.5, crown: 2.95, end: 4.2 };
  function stepLog(dt) {
    const L = due.log;
    if (!L) return;
    const was = L.t;
    L.t += dt;
    const t = L.t,
      k = ramp(t, 0, LOG.near),
      from = -V.W * LOG.x - V.U * 0.2;
    L.gone = t <= 0;
    L.x = from * Math.pow(1 - k, 1.8) + (t > LOG.near ? ring(t - LOG.near, V.U * 0.01, 7, 2.4) - V.U * 0.01 * Math.exp(-6 * (t - LOG.near)) : 0);
    L.y = 0;
    L.bare = t < LOG.crown + 0.3;
    V.busyBank = V.t + 0.1;
    if (L.gone) return;
    const x = V.W * LOG.x + L.x,
      y = V.waterY(0);
    if (k < 1 && (L.wake = (L.wake || 0) - dt) < 0) {
      L.wake = 0.12;
      V.ripple(x + V.U * 0.15, y + V.U * 0.01, V.U * 0.05);
      A.sfx('lap', { pan: (x / V.W) * 1.4 - 0.7 });
    }
    if (Math.random() < dt * 9 && t < LOG.crown) stare(x, y - V.U * 0.06, 0.7, 0.25);
    if (was < LOG.near && t >= LOG.near) {
      A.sfx('clack', { f: 180 });
      for (const q of V.toads) if (q.v < 0.05) push(q, 0.1, 0.4);
    }
    if (was < LOG.crown && t >= LOG.crown) stare(x + V.U * 0.02, y - V.U * 0.3, 0.32);
    if (was < LOG.crown + 0.3 && t >= LOG.crown + 0.3) {
      A.sfx('crowned');
      stare(x, y - V.U * 0.1, 1.2);
      V.smack(x + V.U * 0.028, y - V.U * 0.13, V.U * 0.03, true);
    }
    // everybody bows, more or less together
    if (was < LOG.crown + 0.62 && t >= LOG.crown + 0.62 && !V.calm)
      for (const q of [V.hero, ...V.toads])
        V.after(rnd(0, 0.12), () => {
          q.bow = V.t;
        });
    if (t > LOG.end) due.log = null;
  }
  function drawCrown(c, W, H, U) {
    const L = due.log;
    if (!L || L.t < LOG.crown || L.t >= LOG.crown + 0.3) return;
    const k = (L.t - LOG.crown) / 0.3,
      s = (U * 0.2) / 100,
      x = W * LOG.x + L.x + 14 * s,
      y = V.waterY(0) - 56 * s;
    distant(c, x, lerp(-U * 0.05, y, k * k), U * 0.06, g => {
      g.translate(x, lerp(-U * 0.05, y, k * k));
      g.rotate(-0.1 + (1 - k) * 0.5);
      g.scale(s * 0.88, s * 0.88);
      HATS.crown(g);
    });
  }

  // King Stork. Down out of the evening with his legs out in front of him. Everybody makes themselves small.
  const STORK = { down: 1.45, end: 2.6 };
  function stepStork(dt) {
    const L = due.stork;
    if (!L) return;
    const was = L.t;
    L.t += dt;
    const t = L.t;
    L.gone = t < STORK.down;
    V.busyBank = V.t + 0.1;
    if (t > 0 && t < STORK.down) {
      if (Math.floor(was * 4.5) !== Math.floor(t * 4.5)) A.sfx('wing', { pan: 0.3 });
      if (Math.random() < dt * 12) stare(...storkAt(t), 0.4, 0.4);
    }
    if (was < STORK.down && t >= STORK.down) {
      const x = V.W * 0.47,
        y = V.waterY(0.2);
      V.splash(x, y, V.U * 0.12);
      A.sfx('plop', { size: 1.7 });
      A.sfx('crowned');
      stare(x + V.U * 0.06, y - V.U * 0.25, 1.4);
      for (const f of V.flies)
        if (V.plain(f) && !f.still && Math.hypot(f.x - x, f.y - y + V.U * 0.15) < V.U * 0.35) f.vx += (Math.sign(f.x - x) || 1) * V.U * 0.5;
    }
    // very well dressed. Everyone is thrilled.
    if (was < STORK.down + 0.12 && t >= STORK.down + 0.12 && !V.calm) for (const q of [V.hero, ...V.toads]) q.small = V.t + rnd(0, 0.1);
    if (was < STORK.down + 0.75 && t >= STORK.down + 0.75) {
      V.hero.gulp = 1;
      V.hero.side = 0;
      A.sfx('glp', { big: true });
    }
    if (t > STORK.end) due.stork = null;
  }
  function storkAt(t) {
    const k = ramp(t, 0, STORK.down),
      e = 1 - Math.pow(1 - k, 1.7);
    return [lerp(-V.U * 0.25, V.W * 0.47, e), lerp(V.hz * V.H - V.U * 0.12, V.waterY(0.2), k * k) - Math.sin(k * Math.PI) * V.U * 0.03];
  }
  function drawStorkComing(c, W, H, U) {
    const L = due.stork;
    if (!L || L.t <= 0) return;
    const t = L.t,
      fold = ramp(t, STORK.down, STORK.down + 0.28);
    if (fold >= 1) return;
    const z = U * 0.3,
      [x, y] = storkAt(t),
      near = ramp(t, STORK.down - 0.5, STORK.down),
      flap = V.calm ? 0.2 : Math.sin(t * lerp(8, 27, near)) * lerp(0.5, 0.75, near) - 0.15;
    distant(c, x, y - z * 0.5, z * 0.95, g => {
      const wing = (far, a) => {
        g.save();
        g.translate(x - z * 0.06, y - z * 0.56);
        g.scale(z / 100, z / 100);
        g.rotate(a);
        const s = 1 - fold * 0.75;
        g.scale(s, s);
        for (const [col, w] of [
          ['#1d2630', 5],
          [far ? '#dcd8cc' : '#fdfaf0', 0]
        ]) {
          g.beginPath();
          smooth(g, [
            [-6, 4],
            [8, -8],
            [34, -13],
            [66, -8],
            [86, 4],
            [70, 9],
            [52, 14],
            [28, 16],
            [6, 13]
          ]);
          if (w) {
            g.lineWidth = w;
            g.strokeStyle = col;
            g.stroke();
          } else {
            g.fillStyle = col;
            g.fill();
            g.save();
            g.clip();
            g.fillStyle = '#2f3742';
            g.beginPath();
            g.moveTo(8, 20);
            g.quadraticCurveTo(46, 2, 90, -16);
            g.lineTo(96, 24);
            g.closePath();
            g.fill();
            g.restore();
          }
        }
        g.restore();
      };
      if (fold > 0) return wing(false, Math.PI - 0.5 - fold * 0.35);
      wing(true, -0.35 + flap);
      TE.icons.drawStork(g, x, y, z, 0, { dry: 1 });
      wing(false, Math.PI + 0.35 - flap);
    });
  }

  // The porch light. In the garden it is on the house. Everywhere else somebody has put up a post.
  const lampAt = () => (S().pond === 'garden' ? [V.W * 0.2 - V.U * 0.083, V.hz * V.H - V.U * 0.088] : [V.W * 0.128, V.hz * V.H - V.U * 0.105]);
  let glow = null,
    lampArt = null,
    lampKey = '';
  function glowStamp() {
    if (glow) return glow;
    glow = document.createElement('canvas');
    glow.width = glow.height = 128;
    const k = glow.getContext('2d'),
      g = k.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,236,170,.95)');
    g.addColorStop(0.18, 'rgba(255,222,130,.55)');
    g.addColorStop(0.5, 'rgba(255,206,104,.18)');
    g.addColorStop(1, 'rgba(255,200,90,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, 128, 128);
    return glow;
  }
  function lampStamp(on) {
    const L = V.bg.light(),
      wood = mix(L.near, '#1d2630', 0.35),
      house = S().pond === 'garden',
      z = V.U * 0.0011,
      key = [on, house, wood, V.U, V.dpr].join();
    if (key === lampKey) return lampArt;
    lampKey = key;
    if (!lampArt) lampArt = document.createElement('canvas');
    lampArt.width = Math.ceil(60 * z * V.dpr);
    lampArt.height = Math.ceil(130 * z * V.dpr);
    const c = lampArt.getContext('2d');
    c.scale(z * V.dpr, z * V.dpr);
    c.translate(30, 20);
    if (house)
      line(
        c,
        [
          [0, -14],
          [12, -17],
          [26, -8]
        ],
        4,
        wood
      );
    else
      line(
        c,
        [
          [0, 14],
          [0, 104]
        ],
        6,
        wood
      );
    c.beginPath();
    c.moveTo(-8, -8);
    c.lineTo(8, -8);
    c.lineTo(6, 12);
    c.lineTo(-6, 12);
    c.closePath();
    c.fillStyle = on ? '#fff3b8' : mix(L.far, '#ffffff', 0.25);
    c.fill();
    c.lineWidth = 2.6;
    c.lineJoin = 'round';
    c.strokeStyle = wood;
    c.stroke();
    c.beginPath();
    c.moveTo(-11, -7);
    c.lineTo(0, -16);
    c.lineTo(11, -7);
    c.closePath();
    c.fillStyle = wood;
    c.fill();
    c.stroke();
    return lampArt;
  }
  // It takes it a moment to be sure.
  const flicker = t => (t < 0 ? 0 : t < 0.05 ? 1 : t < 0.12 ? 0 : t < 0.17 ? 0.8 : t < 0.3 ? 0 : 1 + 0.6 * Math.exp(-5 * (t - 0.3)) * Math.min(1, (t - 0.3) * 20));
  function drawLamp(c, W, H, U) {
    if (!S().up.light || V.only) return;
    const L = V.bg.light(),
      t = due.light ? due.light.t : 9,
      on = V.calm ? ramp(t, 0, 0.6) : flicker(t),
      k = on * (0.34 + 0.66 * Math.max(L.night, L.dusk * 0.85)),
      [x, y] = lampAt(),
      art = lampStamp(on > 0.5),
      z = U * 0.0011,
      r = U * 0.15 * (0.85 + 0.15 * on) * (1 + 0.02 * Math.sin(V.t * 7) * (V.calm ? 0 : 1)),
      g = glowStamp(),
      wy = V.hz * H;
    if (k > 0.02) {
      c.globalAlpha = Math.min(1, k);
      c.drawImage(g, x - r, y - r, r * 2, r * 2);
      c.globalAlpha = Math.min(1, k * 0.7);
      c.drawImage(g, x - U * 0.035 + Math.sin(V.t * 1.6) * 1.5, wy, U * 0.07, U * 0.2);
      c.globalAlpha = 1;
    }
    c.globalAlpha = ramp(t, LEAD, LEAD + 0.25);
    c.drawImage(art, x - 30 * z, y - 20 * z, 60 * z, 130 * z);
    c.globalAlpha = 1;
    // the moths. It is for them, although nobody has said so
    if (L.night + L.dusk > 0.5 && on > 0.5 && t > 1)
      for (let i = 0; i < 2; i++) {
        const a = V.t * (2.3 + i * 0.9) + i * 2.6,
          mx = x + Math.cos(a) * U * (0.026 + 0.012 * Math.sin(V.t * 1.7 + i)),
          my = y + Math.sin(a * 1.3) * U * 0.022,
          w = U * 0.0055 * (0.55 + 0.45 * Math.abs(Math.sin(V.t * 19 + i)));
        oval(c, mx, my, w, U * 0.0042, a);
        c.fillStyle = '#f4ead0';
        c.fill();
      }
  }

  // A dropped sandwich. Egg.
  const EGG = [0.33, 0.13];
  function drawSandwich(c, W, H, U) {
    const s = S().up.sandwich,
      L = due.sandwich;
    if (!s || !TE.icons.UPS || (L && L.t < 0.5)) return;
    const k = (U * 0.085) / 40,
      x = W * EGG[0],
      y = V.waterY(EGG[1]) + Math.sin(V.t * 1.3) * U * 0.002;
    c.save();
    c.beginPath();
    c.rect(x - U * 0.1, y - U * 0.1, U * 0.2, U * 0.1 + 15 * k);
    c.clip();
    oval(c, x, y + 15 * k, 22 * k, 4 * k);
    c.fillStyle = 'rgba(3,40,42,.35)';
    c.fill();
    c.translate(x, y);
    c.rotate(Math.sin(V.t * 0.9) * 0.03);
    c.scale(k, k);
    TE.icons.UPS.sandwich(c, V.t);
    c.restore();
  }
  function drawFalling(c, W, H, U) {
    const L = due.sandwich;
    if (!L || L.t < 0.12 || L.t >= 0.5) return;
    const p = (L.t - 0.12) / 0.38,
      k = (U * 0.085) / 40,
      x = W * EGG[0] + U * 0.05 * (1 - p),
      y = lerp(-U * 0.1, V.waterY(EGG[1]), p * p);
    distant(c, x, y, U * 0.07, g => {
      g.translate(x, y);
      g.rotate((1 - p) * -5);
      g.scale(k, k);
      TE.icons.UPS.sandwich(g, 0);
    });
  }

  function stepThings(dt) {
    stepWalkers(dt);
    stepLog(dt);
    stepStork(dt);
    for (const id of ['light', 'sandwich']) {
      const L = due[id];
      if (!L) continue;
      const was = L.t;
      L.t += dt;
      if (id === 'light') {
        if (was < 0 && L.t >= 0) A.sfx('switched', { pan: -0.5 });
        if (was < 0.3 && L.t >= 0.3) {
          const [x, y] = lampAt();
          // more flies about. This is where from
          for (let i = 0; i < 4; i++) V.flies.push(V.newFly('fly', { x: x + rnd(-6, 6), y: y + rnd(-6, 6), grow: 0.1 }));
          stare(x, y, 1.1, 0.7);
        }
      } else if (was < 0.5 && L.t >= 0.5) {
        const x = V.W * EGG[0],
          y = V.waterY(EGG[1]);
        V.splash(x, y + V.U * 0.03, V.U * 0.09);
        A.sfx('plop', { size: 1.3, pan: -0.3 });
        A.sfx('clack', { f: 150 });
        stare(x, y, 1.8);
        V.busyBank = V.t + 0.1;
      }
      if (L.t > 2.2) due[id] = null;
    }
    // lying in a magnet, or something like it
    const F = due.tesla;
    if (F) {
      F.t += dt;
      const all = [V.hero, ...V.toads];
      all.forEach((q, i) => {
        if (q.dropY || q.up || q.on || q.show || q.id === 'spadefoot' || q.id === 'purple') return;
        const s = F.t - (q.x / V.W) * 0.5,
          k = soft(ramp(s, 0, 0.9));
        if (s <= 0 || q.floated) return;
        if (s > 3.4) {
          q.floated = 1; // and down
          q.hopv = 0;
          V.after(0.24, () => {
            push(q, 0.2, rnd(-0.5, 0.5));
            if (i % 3 === 0) A.sfx('plop', { size: LOOKS[q.id].scale, pan: panOf(q) });
          });
          return;
        }
        q.hop = V.U * (0.075 + 0.012 * Math.sin(V.t * 1.9 + q.seed)) * k;
        q.hopv = 0;
        q.adrift = Math.sin(V.t * 1.3 + q.seed * 2) * 0.12 * k;
      });
      if (F.t > 4.6) {
        for (const q of all) q.floated = q.adrift = 0;
        due.tesla = null;
      }
    }
    if (due.pads && (due.pads.t += dt) > 1.6) due.pads = null;
  }
  const THINGS = {
    cow: () => walk(0, 0),
    cow2: () => walk(1, 0),
    cow3() {
      walk(4, 0);
      walk(2, 0.35);
      walk(3, 0.7);
      walkers[3].last = true;
    },
    log: () => (due.log = { t: LEAD, x: 0, y: 0, gone: true, bare: true }),
    stork: () => (due.stork = { t: LEAD, gone: true }),
    light: () => (due.light = { t: LEAD }),
    sandwich: () => (due.sandwich = { t: LEAD }),
    // Outwards from you, one after another.
    pads() {
      due.pads = { t: 0 };
      const list = [V.hero, ...V.toads.filter(q => !NO_PAD[q.id])];
      list.sort((a, b) => Math.hypot(a.x - V.hero.x, a.y - V.hero.y) - Math.hypot(b.x - V.hero.x, b.y - V.hero.y));
      list.forEach((q, i) => {
        const p = padOf(q),
          wait = Math.min(0.7, (Math.hypot(q.x - V.hero.x, q.y - V.hero.y) / V.U) * 0.75);
        Object.assign(p, { grow: 1 / BIGGER, t: -wait - 0.05 });
        V.after(wait + 0.05, () => {
          if (!V.calm) q.sqv += 6;
          push(q, 0.12);
          if (i < 12) A.sfx('onemore', { i, size: 1, pan: panOf(q) });
        });
      });
    },
    tesla() {
      if (V.calm) return stare(V.W * 0.5, -V.H, 2);
      due.tesla = { t: -0.1 };
      A.sfx('hum');
    }
  };
  function built(u) {
    if (shut() || !THINGS[u.id]) return;
    THINGS[u.id]();
  }
  // Where the picture of it goes when it leaves the shop: to wherever the thing itself is about to come from.
  function gate(u) {
    const at = (x, y, z) => ({ x, y, size: V.U * z, cow: 1 });
    switch (u.id) {
      case 'cow':
      case 'cow3':
        return at(6, V.hz * V.H, 0.13);
      case 'cow2':
        return at(V.W - 6, V.hz * V.H, 0.13);
      case 'log':
        return at(6, V.waterY(0.05), 0.13);
      case 'stork':
        return at(6, V.hz * V.H - V.U * 0.15, 0.13);
      case 'light':
        return at(...lampAt(), 0.05);
      case 'sandwich':
        return at(V.W * EGG[0], 10, 0.05);
    }
    return null;
  }
  // Is it still on its way? Then the narrator can wait.
  const coming = id => (id === 'cow' ? !!walkers[0] && !walkers[0].said : id === 'log' ? !!due.log && due.log.t < 0.9 : id === 'stork' ? !!due.stork && due.stork.t < STORK.down : false);
  V.join('way', (what, i) => (what === 'cow' ? walkers[i] : due[what]));

  /* ---------- when nothing is happening ---------- */
  // Somebody yawns, and somebody else catches it. One goes to sleep on the next. One goes for a fly, and there is no fly there.
  // Rare, small, without a sound, and never while there is anything better to look at.
  const LIFE = { wait: 9, bag: [], on: [] };
  const HEADS = { surinam: 1, spadefoot: 1, purple: 1, clawed: 1, axolotl: 1 }; // no neck, no mouth, or no wish to be involved
  const free = q => !q.mood && !q.show && !q.dropY && !q.up && !q.on && !q.home && !q.away && !(q.happy > 0) && !HEADS[q.id] && !V.toads.some(o => o.on === q);
  const quiet = () =>
    !shut() &&
    !shows.length &&
    !(V.big > 0) &&
    !V.belch &&
    !V.carry &&
    !V.lookAt &&
    !S().buffs.dance &&
    !(TE.moments && (TE.moments.now || TE.moments.bye || TE.moments.wipe)) &&
    !(TE.guests && TE.guests.now);
  const nearest = (q, list) => list.reduce((a, o) => (Math.hypot(o.x - q.x, o.y - q.y) < (a ? Math.hypot(a.x - q.x, a.y - q.y) : V.U * 0.42) ? o : a), null);
  const mood = (q, kind, o) => {
    q.mood = { kind, t: 0, ...o };
    LIFE.on.push(q);
    return true;
  };
  const MOODS = {
    yawn() {
      const q = pick(V.toads.filter(free));
      if (q) mood(q, 'yawn', { left: 2 + Math.floor(Math.random() * 4), had: [q] });
    },
    // One leans on another, and is gone. The other one does not move, out of politeness.
    lean() {
      const list = V.toads.filter(free),
        pairs = [];
      for (const a of list)
        for (const b of list) {
          const d = Math.abs(a.x - b.x) / a.size;
          if (a !== b && d > 0.6 && d < 1.45 && Math.abs(a.y - b.y) < a.size * 0.4 && Math.abs(a.size - b.size) < a.size * 0.4) pairs.push([a, b]);
        }
      const p = pick(pairs);
      if (!p) return false;
      const d = Math.sign(p[1].x - p[0].x);
      mood(p[0], 'lean', { d, o: p[1], secs: rnd(5, 8) });
      mood(p[1], 'leant', { d, o: p[0], secs: 0 });
    },
    // It goes across the pond like a small wind.
    blinks() {
      const back = Math.random() < 0.5;
      for (const q of [...V.toads, V.hero]) V.after((back ? 1 - q.x / V.W : q.x / V.W) * 0.8, () => !(q.mood && q.mood.kind !== 'yawn') && (q.blinkT = 0.16));
    },
    miss() {
      const flies = V.flies.filter(f => V.plain(f) && !f.still && f.grow >= 1 && !(V.ptr.in && Math.hypot(f.x - V.ptr.x, f.y - V.ptr.y) < V.U * 0.25)),
        toads = V.toads.filter(q => free(q) && q.id !== 'goliath' && q.id !== 'wood');
      for (let i = 0; i < 9 && flies.length; i++) {
        const f = pick(flies),
          q = nearest(f, toads);
        if (q) return (f.spoken = mood(q, 'miss', { f }));
      }
      return false;
    },
    nap() {
      const q = pick(V.toads.filter(free));
      if (q) mood(q, 'nap', { secs: rnd(7, 11), k: rnd(0.8, 1.2) });
    },
    // Two of them notice each other at the same moment.
    glance() {
      const q = pick(V.toads.filter(free)),
        o = q && nearest(q, V.toads.filter(o => o !== q && free(o)));
      if (!o) return false;
      watch(q, ...face(o), 1.3);
      V.after(0.35, () => watch(o, ...face(q), 1));
      V.after(1.4, () => {
        const d = q.x < o.x ? 1 : -1;
        watch(q, q.x - d * V.U, q.y - V.U * 0.3, 1.1);
        watch(o, o.x + d * V.U, o.y - V.U * 0.3, 1.1);
      });
    }
  };
  function wake(q, startled) {
    const m = q.mood;
    if (!m) return;
    q.mood = null;
    if (m.held) q.busy = 0;
    if (m.f) m.f.spoken = false;
    if (m.o && m.o.mood && m.o.mood.o === q) m.o.mood = null;
    if (!startled || V.calm) return;
    q.sqv = -8;
    q.blinkT = 0;
    // awake the whole time
    watch(q, q.x - V.U, q.y - V.U * 0.2, 0.45);
    V.after(0.45, () => watch(q, q.x + V.U, q.y - V.U * 0.2, 0.5));
  }
  function stepLife(dt) {
    const ok = quiet();
    if (LIFE.on.length) {
      for (const q of LIFE.on) {
        const m = q.mood;
        if (!m) continue;
        if (!ok || (q.hero ? q.busy > 0 || V.whip : !V.toads.includes(q)) || q.up || q.dropY || q.on || q.happy > 0) {
          wake(q);
          continue;
        }
        const was = m.t;
        m.t += dt;
        if (m.kind === 'nap' || m.kind === 'lean' || (m.kind === 'miss' && (m.t < 1.1 || m.t > 1.55))) {
          // somebody who is busy with this does not go for flies
          q.busy = 0.05;
          m.held = true;
        }
        if (m.kind === 'yawn') {
          if (was < 0.75 && m.t >= 0.75 && m.left > 0) {
            // It is catching. If you have not done anything for a while, it can get as far as you.
            const idle = S().quiet > 6 && !m.had.includes(V.hero) && !V.hero.mood,
              o = nearest(q, [...V.toads.filter(o => free(o) && !m.had.includes(o)), ...(idle ? [V.hero] : [])]);
            if (o) mood(o, 'yawn', { left: m.left - 1, had: (m.had.push(o), m.had) });
          }
          if (m.t > 1.75) wake(q);
        } else if (m.kind === 'miss') {
          const f = m.f;
          if (f.dead || f.held || f.leaving) {
            wake(q);
            continue;
          }
          if (m.t < 1.1) watch(q, f.x, f.y, 0.2);
          if (was < 1.1 && m.t >= 1.1) {
            const x = f.x - f.vx * 0.09,
              y = f.y + V.U * 0.05;
            q.busy = 0;
            V.shoot(q, { x, y, dead: true }, { w: 0.85, hold: 0.07 });
            f.vx += (Math.sign(f.vx) || 1) * V.U * 0.25;
            f.vy -= V.U * 0.18;
            const o = nearest(q, V.toads.filter(o => o !== q && free(o)));
            if (o) V.after(0.4, () => watch(o, ...face(q), 1.2));
          }
          if (was < 1.75 && m.t >= 1.75) watch(q, q.x + (Math.random() < 0.5 ? -1 : 1) * V.U, q.y - V.U * 0.5, 1); // that did not happen
          if (m.t > 2.9) wake(q);
        } else if (m.kind === 'nap') {
          const n = V.flies.find(f => !f.dead && Math.hypot(f.x - q.x, f.y - (q.y - q.size * 0.6)) < q.size * 0.6);
          if (m.t > m.secs || (n && m.t > 4)) {
            const [x, y, r] = snot(q);
            V.burst(x, y - r, 4, ['#e8fbf2', '#cfeeee'], 0.35, 0.7);
            wake(q, true);
          }
        } else if (m.kind === 'lean') {
          if (m.t > m.secs) wake(q, true);
        }
      }
      LIFE.on = LIFE.on.filter(q => q.mood);
    }
    if (!ok || LIFE.on.length || V.toads.length < 5) return;
    if ((LIFE.wait -= dt) > 0) return;
    LIFE.wait = rnd(6, 13);
    if (!LIFE.bag.length) LIFE.bag = (V.calm ? ['blinks', 'glance', 'blinks'] : ['yawn', 'lean', 'blinks', 'miss', 'nap', 'glance', 'miss', 'nap']).sort(() => Math.random() - 0.5);
    if (MOODS[LIFE.bag.pop()]() === false) LIFE.wait = 1.5;
  }
  function mooded(q, P) {
    const m = q.mood,
      t = m.t;
    if (m.kind === 'yawn') {
      const k = Math.min(soft(ramp(t, 0.1, 0.6)), 1 - soft(ramp(t, 1.1, 1.4)));
      P.open = Math.max(P.open, 0.95 * k);
      P.blink = Math.max(P.blink, ramp(t, 0.3, 0.5) * (1 - ramp(t, 1.35, 1.5)));
      P.squash -= 0.75 * k;
      P.puff *= 1 - k;
    } else if (m.kind === 'lean' || m.kind === 'nap') {
      const down = m.kind === 'lean' ? 1.2 : 1.8,
        k = ramp(t, 0, down),
        nodding = m.kind === 'nap' && t < down ? 0.3 * Math.abs(Math.sin(t * 5)) : 0;
      P.blink = Math.max(P.blink, soft(k) - nodding);
      P.open = 0;
      P.puff *= 0.4;
      P.squash = P.squash * 0.6 + 0.22 * k + Math.sin(t * 1.9) * 0.1 * k;
      if (m.kind === 'lean') P.lean = (P.lean || 0) + m.d * 0.36 * soft(ramp(t, 0.7, 2)) * (1 + 0.05 * Math.sin(t * 1.9));
    } else if (m.kind === 'leant') {
      P.lean = (P.lean || 0) + m.d * 0.1 * soft(ramp(t, 1.4, 2));
      if (t > 1.8) {
        // it can see him out of the corner of its eye
        const k = bump(t % 4.4, 1.6, 3.4);
        P.look = { x: lerp(P.look.x, -m.d, k), y: lerp(P.look.y, -0.2, k) };
      }
    } else if (m.kind === 'miss') {
      if (t < 1.1 || t > 1.6) P.open = 0;
      if (t < 1.1) P.squash += 0.5 * soft(ramp(t, 0.5, 0.95)) * (1 - ramp(t, 1.02, 1.1));
    }
  }
  // It has a bubble at its nose. It is very peaceful.
  function snot(q) {
    const t = q.mood.t - 1.9,
      L = LOOKS[q.id],
      k = q.size / 100,
      r = q.size * 0.19 * q.mood.k * ramp(t, 0, 0.9) * (0.68 + 0.32 * Math.sin(t * 1.9 - 1.2));
    return [q.x + 12 * k, q.y - q.hop + ((L.mouth || { y: -56 }).y - 9) * k, Math.max(0, r)];
  }
  function drawLife(c) {
    for (const q of LIFE.on) {
      if (!q.mood || q.mood.kind !== 'nap') continue;
      const [x, y, r] = snot(q);
      if (r < 0.8) continue;
      oval(c, x + r * 0.7, y - r * 0.75, r, r);
      c.fillStyle = 'rgba(196,234,240,.72)';
      c.fill();
      c.lineWidth = Math.max(1, r * 0.14);
      c.strokeStyle = 'rgba(28,86,88,.8)';
      c.stroke();
      oval(c, x + r * 1.05, y - r * 1.15, r * 0.26, r * 0.2, 0.6);
      c.fillStyle = '#fff';
      c.fill();
    }
  }

  /* ---------- hooks ---------- */
  let countIn = 2;
  V.join('seat', sit);
  V.join('pose', (q, P) => {
    pose(q, P);
    if (q.adrift) P.lean = (P.lean || 0) + q.adrift;
    if (due.tesla && q.hop > V.U * 0.03) P.dangle = 1;
    if (q.bow !== undefined) {
      const t = V.t - q.bow;
      P.squash += 1.5 * soft(ramp(t, 0, 0.18)) * (1 - soft(ramp(t, 0.55, 0.85)));
      P.blink = Math.max(P.blink, bump(t, 0.05, 0.8) > 0.3 ? 1 : 0);
      if (t > 0.9 || t < 0) q.bow = undefined;
    }
    if (q.small !== undefined) {
      const t = V.t - q.small;
      if (t > 1.3) q.small = undefined;
      else if (t > 0) P.squash += 1.7 * eOut(ramp(t, 0, 0.09)) * (1 - soft(ramp(t, 0.85, 1.3)));
    }
    if (q.tips !== undefined) {
      const t = V.t - q.tips;
      P.helm = 34 * bump(t, 0, 0.42);
      if (t > 0.42 || t < 0) q.tips = undefined;
    }
  });
  V.join('step', dt => {
    stepPads(dt);
    stepShows(dt);
    stepDrops(dt);
    stepBubbles(dt);
    stepFlyer(dt);
    stepWoken();
    stepThings(dt);
    stepWriting(dt);
    stepLife(dt);
    for (const list of [heaving, ghosts]) for (let i = list.length - 1; i >= 0; i--) if ((list[i].t += dt) > (list === heaving ? 0.4 : 0.55)) list.splice(i, 1);
    // cane toads turn up without being asked, and so do other people's children
    if ((countIn -= dt) < 0) {
      countIn = 1.5;
      if (!shut()) {
        V.syncToads();
        for (const q of fresh) if (q.show) q.show.wait = rnd(0, 0.4);
        fresh = [];
      }
    }
  });
  V.join('sky', drawLamp);
  V.join('bank', drawSandwich);
  V.join('water', (c, W, H, U) => {
    drawStorkComing(c, W, H, U);
    drawCrown(c, W, H, U);
    drawFalling(c, W, H, U);
    for (const e of shows) if (e.on && e.plan.under) e.plan.under(c, e, e.q, e.t);
  });
  V.join('middle', (c, W, H, U) => {
    for (const e of shows) {
      if (e.dome > 0.02) dome(c, e.q, e.dome);
      if (e.on && e.plan.over) e.plan.over(c, e, e.q, e.t);
    }
    for (const h of heaving) dome(c, h.q, 0.75 * h.k * Math.sin((h.t / 0.4) * Math.PI));
    drawGhosts(c);
    drawDrops(c);
    drawFlyer(c, W, H, U);
    drawBubbles(c);
    drawLife(c);
  });
  V.join('top', write);
  V.volley = double;
  TE.arrivals = { bought, built, gate, coming, drop, double, doublings, mood, shows, tallies, signs, LIFE, MOODS };
})(typeof window !== 'undefined' ? window : globalThis);
