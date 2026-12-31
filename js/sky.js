/* Toadal Eclipse: the real one.
   The first time you play, the Moon is full, because you have only just met. From the next visit on it is tonight's Moon, the same way round as yours.
   At 43 British ponds, over four years, most toads and frogs walked in close to the full Moon, on warm wet nights. So these do as well. (A long Swiss count did
   not find it, so it stays a remark and not a plaque.) Eclipse times are from NASA's tables. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { drawToad } = TE.toads,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    DEG = Math.PI / 180;
  // When the shadow of the Earth is in the middle of it. Total ones only.
  const RED = [
    [2028, 12, 31, 16, 52],
    [2029, 6, 26, 3, 22],
    [2029, 12, 20, 22, 42],
    [2032, 4, 25, 15, 13],
    [2032, 10, 18, 19, 2],
    [2033, 4, 14, 19, 12],
    [2033, 10, 8, 10, 55],
    [2036, 2, 11, 22, 11],
    [2036, 8, 7, 2, 51]
  ].map(q => Date.UTC(q[0], q[1] - 1, q[2], q[3], q[4]));
  // How far round it is, 0 new, 180 full, and how much of it is lit. Good to about an hour (Meeus, chapter 48).
  function phase(ms = Date.now()) {
    const T = (ms / 86400000 - 10957.5) / 36525,
      at = (a, b) => ((((a + b * T) % 360) + 360) % 360) * DEG,
      s = Math.sin,
      D = at(297.8501921, 445267.1114034),
      M = at(357.5291092, 35999.0502909),
      N = at(134.9633964, 477198.8675055);
    const e = (((D / DEG + 6.289 * s(N) - 2.1 * s(M) + 1.274 * s(2 * D - N) + 0.658 * s(2 * D) + 0.214 * s(2 * N) + 0.11 * s(D)) % 360) + 360) % 360;
    return {
      e,
      lit: (1 - Math.cos(e * DEG)) / 2,
      red: RED.some(t => Math.abs(ms - t) < 1.05e7),
      month: Math.round((ms - Date.UTC(2000, 0, 21, 4, 40)) / 2551442877)
    };
  }
  // South of the middle it is the other way up. A clock that is wound forward in January is a southern clock.
  const south = (() => {
    const y = new Date().getFullYear(),
      a = new Date(y, 0, 1).getTimezoneOffset(),
      b = new Date(y, 6, 1).getTimezoneOffset();
    let z = '';
    try {
      z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (e) {}
    return (
      a < b ||
      /^(Australia|Antarctica)|Johannesburg|Harare|Maputo|Lusaka|Windhoek|Gaborone|Antananarivo|Mauritius|Sao_Paulo|Buenos_Aires|Argentina|Montevideo|Santiago|Asuncion|La_Paz|Lima|Auckland|Fiji|Noumea|Jakarta/.test(
        z
      )
    );
  })();
  let art = {},
    artOf = null;
  TE.lost.on(() => ((art = {}), (wait = 0)));
  function paint(p) {
    const e = Math.round(p.e / 2) * 2,
      key = e + (p.red ? 'r' : ''),
      full = TE.backdrop.moonSprite();
    if (artOf !== full) [art, artOf] = [{}, full]; // somebody has put another one back
    if (art[key]) return art[key];
    const z = full.width,
      cv = document.createElement('canvas'),
      c = cv.getContext('2d'),
      R = z * 0.47,
      k = Math.cos(e * DEG),
      side = (e < 180 ? 1 : -1) * (south ? -1 : 1);
    cv.width = cv.height = z;
    c.drawImage(full, 0, 0);
    c.translate(z / 2, z / 2);
    if (p.red) {
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = 'rgba(150,44,20,.68)';
      c.fillRect(-z, -z, z * 2, z * 2);
    } else if (p.lit < 0.985) {
      c.rotate(0.32 * side);
      c.scale(side, 1);
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = 'rgba(0,0,0,.36)';
      for (let i = 0; i < 4; i++) {
        const q = clamp(k + (i - 1.5) * 0.035, -1, 1);
        c.beginPath();
        c.arc(0, 0, R * 1.04, -Math.PI / 2, Math.PI / 2, true);
        c.ellipse(0, 0, Math.abs(q) * R * 1.04, R * 1.04, 0, Math.PI / 2, -Math.PI / 2, q > 0);
        c.fill();
      }
    }
    return (art[key] = cv);
  }

  let wait = 1,
    met = null,
    gone = 0,
    walk = null,
    here = 0;
  const once = id => {
      const S = TE.game.state;
      return S.flags[id] ? false : (S.flags[id] = 1);
    },
    say = (t, p = 2) => TE.ui.voice(t, { p });
  function step(dt) {
    const S = TE.game.state,
      V = TE.scene,
      M = V.moon,
      busy = TE.finale && TE.finale.on;
    if (met === null) {
      met = S.life.secs > 240;
      gone = S.life.away;
    }
    here += dt;
    M.full = clamp((M.full || 0) + (busy || M.act === 'lamp' ? dt * 0.5 : -dt * 0.5), 0, 1);
    if (walk && (walk.t += dt) > 17) walk = null; // it fills up while you look at it, for the ending
    if ((wait -= dt) > 0) return;
    wait = 2;
    if (S.life.away - gone > 3600) met = true;
    if (!S.flags.sky && met && S.flags.night && S.life.caught > 100) S.flags.sky = 1;
    const hers = TE.planets.up() === 'moon';
    if (!hers) (M.art = M.how = null), (M.lit = 1); // whoever comes after her is always all there
    if (!S.flags.sky) return;
    const p = F.now || phase();
    if (hers) {
      M.art = paint(p);
      M.how = { e: p.e, red: p.red, side: (p.e < 180 ? 1 : -1) * (south ? -1 : 1) };
      M.lit = p.red ? 0.4 : 0.2 + 0.8 * p.lit;
    }
    if (busy || S.flags.egg || here < 25 || document.querySelector('dialog') || (TE.guests && TE.guests.now)) return;
    if (S.course) {
      // you have eaten yours
      if (p.lit > 0.4 && once('b_outside')) say('There is still one outside. You can leave that one.');
      return;
    }
    if (!hers) return;
    if (p.red) {
      if (S.flags.red !== p.month) {
        S.flags.red = p.month;
        say('The Moon has gone dark red. It was not you.', 4);
      }
      return;
    }
    if (once('b_sky')) return say("That is tonight's Moon. You can check.", 4);
    if (p.lit < 0.025 && once('b_dark')) say('There is no Moon tonight. It was not you.', 4);
    if (p.lit > 0.975 && S.flags.full !== p.month && TE.game.derived.night && S.toads.common) {
      S.flags.full = p.month;
      S.free.common = (S.free.common || 0) + 12;
      TE.game.touch();
      walk = { t: 0 };
      say(
        once('b_full')
          ? 'It is a full Moon, a real one. They have all come at once. They do that.'
          : 'It is a full Moon again. They have all come at once.',
        4
      );
    }
  }
  // A dozen of them, along the far bank, in no hurry.
  function draw(c, W, H, U) {
    if (!walk) return;
    for (let i = 0; i < 12; i++) {
      const k = walk.t / 15 - ((i * 0.618) % 1) * 0.3,
        x = W * (-0.08 + k * 1.25),
        z = U * (0.045 + ((i * 0.37) % 1) * 0.018);
      if (x < -z || x > W + z) continue;
      const h = Math.max(0, Math.sin(walk.t * 5.4 + i * 1.9));
      drawToad(
        c,
        'common',
        x,
        V0(H) + (i % 3) * U * 0.012 - h * z * 0.55,
        z,
        { look: { x: 0.7, y: -0.3 }, squash: h > 0.1 ? -0.2 : 0.2, part: ['walkers', (i % 2) * 2 + (h > 0.1 ? 1 : 0)] },
        TE.scene.dpr,
        'far',
        x < TE.scene.moon.x * W ? 1 : -1
      );
    }
  }
  const V0 = H => TE.scene.hz * H + H * 0.004;

  const F = (TE.sky = {
    phase,
    paint,
    step,
    draw,
    south,
    now: null,
    walk: () => {
      walk = { t: 0 };
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
