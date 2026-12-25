/* Toadal Eclipse: the propeller beanie.
   It goes round with the flies that come in: lazily for the first few, faster with every power of ten, and when a great many come at
   once it gets carried away, and you with it, by the width of a finger. It changes no number and takes up no room. It always sits on
   top of whatever else you are wearing, or it could not turn. The cap is painted once and kept, like every other hat; only the two blades
   are painted in every frame, by drawToad, after everything else. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    { HATS, HAT_TALL } = TE.toads,
    { oval, smooth, TAU } = TE.draw,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* ---------- how fast it goes ---------- */
  // a: how far round it is, in turns. v: turns a second. kick: what a finger has given it. up: how far you are off your pad, in your own size.
  const P = { a: 0.1, v: 0.3, kick: 0, up: 0 };
  let eaten = -1, // flies there have ever been, a moment ago
    now = 0, // flies a second, this very moment
    usual = 0; // and over the last ten seconds or so
  const pace = n => 0.25 + 0.42 * Math.log10(1 + n);
  const on = () => !!V.hero && !!V.hero.hats && V.hero.hats.includes('propeller');
  function step(dt) {
    const g = TE.game;
    if (!g || !(dt > 0)) return;
    const made = g.state.life.made,
      came = eaten < 0 ? 0 : Math.max(0, made - eaten) / dt;
    eaten = made;
    now += (came - now) * Math.min(1, dt / 0.35);
    usual += (came - usual) * Math.min(1, dt / 9);
    P.kick *= Math.exp(-dt * 1.5);
    const rush = clamp(Math.log2((1 + now) / (1 + usual)), 0, 4), // twice as many as usual is 1, sixteen times is 4
      want = V.calm ? Math.min(0.9, pace(usual)) : clamp(pace(now) + 1.3 * rush, 0.25, 10) + P.kick;
    P.v += (want - P.v) * Math.min(1, dt / (want > P.v ? 0.22 : 1.1)); // it takes its time to slow down
    P.a = (P.a + P.v * dt) % 1;
    const lift = on() && !V.calm && !g.state.flags.egg ? clamp((P.v - pace(usual) - 1.7) / 2.2, 0, 1) * 0.085 : 0;
    P.up += (lift - P.up) * Math.min(1, dt / (lift > P.up ? 0.22 : 0.7)); // up at once, and down like a leaf
    const q = V.hero;
    if (P.up > 0.003 && q && !q.away && !q.up && q !== V.carry) {
      const h = P.up * q.size * (1 + 0.14 * Math.sin(V.t * 9));
      if (q.hop < h) {
        q.hop = h;
        q.hopv = 0;
      }
    }
  }
  V.join('step', step);

  /* ---------- what it looks like ---------- */
  const INK = '#2c2229',
    CLOTH = ['#2f8d84', '#f3b83f', '#c8523c', '#fbeecb'],
    SEAM = [-32, -17, 2, 19, 32],
    HIGH = -38, // where the propeller is
    LONG = 31;
  const cap = c => {
    c.moveTo(-30, 1);
    c.bezierCurveTo(-32, -15, -17, -27, 0, -27);
    c.bezierCurveTo(17, -27, 32, -15, 30, 1);
    c.quadraticCurveTo(0, 17, -30, 1); // it hangs down a little between the eyes
    c.closePath();
  };
  // One blade, seen from a little above. turn: 0 is to the right, a quarter of a turn is towards us.
  function blade(c, L, turn, col, dark) {
    const x = Math.cos(turn * TAU) * LONG,
      s = Math.sin(turn * TAU),
      y = s * 7.4,
      w = 4.8 * Math.abs(s), // from the front one sees how wide it is, from the side only how thick
      h = 3.5;
    c.beginPath();
    smooth(c, [[x * 0.08 - w * 0.4, y * 0.08], [x * 0.46 - w, y * 0.46 - h], [x * 0.9 - w * 0.9, y * 0.9 - h * 0.85], [x * 1.02, y * 1.02], [x * 0.9 + w * 0.9, y * 0.9 + h * 0.7], [x * 0.46 + w, y * 0.46 + h * 0.55]], true);
    c.fillStyle = L(s < 0 ? dark : col);
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = L(INK);
    c.stroke();
  }
  // o says how much of it: CAP the cap alone, P the turning blades alone, ALL both of them, turning. Without it, it is a picture on a card,
  // and keeps still.
  const CAP = {},
    ALL = {};
  function draw(c, t, o, L = h => h) {
    c.save();
    c.lineJoin = c.lineCap = 'round';
    if (o !== P) cloth(c, L);
    if (o !== CAP) blades(c, L, o === P || o === ALL);
    c.restore();
  }
  function cloth(c, L) {
    c.beginPath();
    cap(c);
    c.save();
    c.clip();
    CLOTH.forEach((col, i) => {
      const seam = x => c.quadraticCurveTo(x * 1.02, -19, x, 14);
      c.beginPath();
      c.moveTo(0, -30);
      seam(SEAM[i]);
      c.lineTo(SEAM[i + 1], 14);
      c.quadraticCurveTo(SEAM[i + 1] * 1.02, -19, 0, -30);
      c.closePath();
      c.fillStyle = L(col);
      c.fill();
    });
    c.beginPath(); // the side the light does not come from
    c.moveTo(14, -30);
    c.quadraticCurveTo(26, -14, 17, 14);
    c.lineTo(40, 14);
    c.lineTo(40, -30);
    c.closePath();
    c.fillStyle = 'rgba(44,34,41,.17)';
    c.fill();
    c.strokeStyle = 'rgba(44,34,41,.5)';
    c.lineWidth = 1.5;
    for (const x of SEAM.slice(1, 4)) {
      c.beginPath();
      c.moveTo(0, -30);
      c.quadraticCurveTo(x * 1.02, -19, x, 14);
      c.stroke();
    }
    c.beginPath(); // a band round the bottom
    c.moveTo(-31, -1.8);
    c.quadraticCurveTo(0, 14, 31, -1.8);
    c.lineWidth = 5.4;
    c.strokeStyle = L('#a5402f');
    c.stroke();
    c.restore();
    c.beginPath();
    cap(c);
    c.lineWidth = 3;
    c.strokeStyle = L(INK);
    c.stroke();
    oval(c, 0, -27.5, 5, 3); // the button
    c.fillStyle = L('#f7cb55');
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = L(INK);
    c.stroke();
  }
  // The pin and the two blades: whichever points away from us goes behind the pin.
  function blades(c, L, live) {
    const spin = live ? P.a : 0.055,
      blur = live ? clamp((P.v - 2.8) / 3.4, 0, 1) : 0,
      two = [[spin, '#dc5f43', '#a5402f'], [(spin + 0.5) % 1, '#f7cb55', '#c9962c']].sort((a, b) => Math.sin(a[0] * TAU) - Math.sin(b[0] * TAU)),
      go = q => {
        c.globalAlpha = 1 - 0.7 * blur;
        blade(c, L, ...q);
        c.globalAlpha = 1;
      };
    c.save();
    c.translate(0, HIGH);
    if (blur > 0) {
      oval(c, 0, 0, LONG, 7.8); // too fast to see: one ring, with a lighter edge
      c.fillStyle = L('#f3cf8d');
      c.globalAlpha = 0.42 * blur;
      c.fill();
      c.globalAlpha = 0.75 * blur;
      c.lineWidth = 1.8;
      c.strokeStyle = L('#fff3d2');
      c.stroke();
      c.globalAlpha = 1;
    }
    go(two[0]);
    c.beginPath();
    c.moveTo(0, 10);
    c.lineTo(0, 0);
    c.lineWidth = 6;
    c.strokeStyle = L(INK);
    c.stroke();
    c.lineWidth = 2.4;
    c.strokeStyle = L('#a9bac0');
    c.stroke();
    go(two[1]);
    oval(c, 0, -0.6, 4.2, 3.4);
    c.fillStyle = L('#fbeecb');
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = L(INK);
    c.stroke();
    c.restore();
  }
  HATS.propeller = draw;
  HAT_TALL.propeller = 47;

  TE.propeller = { P, CAP, ALL, step, on, kick: n => (P.kick = Math.min(9, P.kick + n)), speed: () => P.v };
})(typeof window !== 'undefined' ? window : globalThis);
