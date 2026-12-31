/* Toadal Eclipse: what stands on the water and what the page is made of, out of paper. The colours and shapes are in css/paper.css.
   First the letters (TE.cut), then speech bubbles and the strip with the holes (TE.hudpaper), and at the end whatever the old files ask for (TE.paperPage).
   Nothing in here does anything unless the page has the class paper (workshop/paper/edition.js). */

/* How a letter lies on the pond. For the engine: V.text = TE.cut.text takes the place of pop1() (js/scene.js). Same order of arguments, and it still understands the old ones: '#ffe27a' is gold,
   '#fff6d6' cream and so on, and an edge of 0 means no shadow; so the seven files that call V.text can stay as they are. No outline any more. (TE.letters is taken: that is the fly's post.)
     TE.cut.ground = { light, W, H, hz, moon: [x, y, r] }          once a frame: what the pond is made of just now. Then every line finds its own paper (see WHICH PAPER)
     TE.cut.text(c, x, y, 'toads ×2', 44, 'gold')                 middle of the line at x, its foot at y, letters 44 px (a figure is 0.8 of that high)
     TE.cut.text(c, x, y, '+38', 10, 'palegreen', { keep: p })    keep: any object that lives as long as the number does. It stays of one paper then while it rises, and does not change its mind on the way
     TE.cut.text(c, x, y, 'KEX', 84, 'cream', { pale: 0 })        pale: 0 light paper, 1 dark paper, whatever lies behind it. For everything that is painted on a canvas of its own first
   What it does: a dark copy to the lower left, from 16 px on a pale one half a px to the upper right, the letter, and from 30 px on the grain of the paper (out/letters-paper.webp, 160 dots = 80 css px). Never a stroke.
   For words that slam in, shrink or fly away: paint them ONCE at their largest size on a canvas of their own and move that. only: 'shade' or 'face' paints one half of it, for words whose parts may touch: all the shadows first, then all the letters.
   Nothing here gets paler: TE.cut.size(k) says how large a number is at k = 0 .. 1 of its life, and it leaves by getting smaller. If somebody does set globalAlpha, the line is painted aside and laid down as one flat picture, or one would see the dark copy through the letter. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    FONT = '"Bagel Fat One","Baloo 2",sans-serif';
  // the same eight papers twice: for dark ground (evening, night, deep water) and for pale ground (the sky by day, the Moon, ice, sand). [letter, its cut edge, how dark its shadow is if not .3]. Three have another one for pale ground under 17 px: a browner gold, a deeper green and blue, or the smallest cannot be read
  const INK = {
    cream: [
      ['#efdfae', '#f8f0d9'],
      ['#14313a', '#aeb7b8']
    ], // the count, your own catches, names, the title
    straw: [
      ['#d8c27c', '#eee2c4'],
      ['#1f4752', '#aebbbd']
    ], // so many a second
    gold: [
      ['#efb137', '#f8dcaa'],
      ['#b5740c', '#e6cfa4', 0.42],
      ['#a35c0c', '#d9bba8']
    ], // large, lucky, royal, a landmark
    mint: [
      ['#c0dba2', '#e2eed4'],
      ['#2c6440', '#b1c3b6']
    ], // sat still, +1, rising, a prize's second line
    orange: [
      ['#e88f45', '#f5cdaf'],
      ['#ad4619', '#ddb6a9']
    ], // while the tongue is hot
    palegreen: [
      ['#d3e2c2', '#ebf1e3'],
      ['#3f6853', '#b6c5bc'],
      ['#29513f', '#b6c5bc']
    ], // what the others catch
    steel: [
      ['#a5bdd0', '#d6dfe9'],
      ['#3b5877', '#b5bfca'],
      ['#2b4766', '#b5bfca']
    ], // the robot
    paleblue: [
      ['#b5d9e2', '#ddedf1'],
      ['#1e5f7b', '#aec1cc']
    ]
  }; // out of the ice
  const SHADE = ['rgba(6,18,24,.6)', 'rgba(16,44,54,.3)'],
    part = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))),
    lift = z => Math.min(4, 1 + z * 0.0275), // how long the shadow is, in css px: 1.3 at 10 px, 2.2 at 44, 3 at 70
    rim = z => 0.55 * part(z, 16, 32), // the pale copy: none below 16 px, there it would fill the gaps between the letters
    wide = z => 0.035 * part(z, 30, 12); // and small letters stand a little wider apart, in em. To know how long a word is, ask width()
  const OLD = {
    '#fff6d6': 'cream',
    '#fffdf0': 'cream',
    '#ffe27a': 'gold',
    '#d6f7c0': 'mint',
    '#dff2d8': 'palegreen',
    '#ffd36b': 'orange',
    '#dbe8ee': 'steel',
    '#d8f4ff': 'paleblue'
  }; // the colours the game has asked for so far
  const inkOf = (ink, n, z = 99) => {
      const l = INK[ink] || INK[OLD[ink]];
      return !l ? [ink, ink] : n && z < 17 && l[2] ? l[2] : l[n];
    },
    shadeOf = (n, q) => (n && q[2] ? `rgba(16,44,54,${q[2]})` : SHADE[n]);
  // the second cut of a letter, for figures that stand alone in a cell: the same one twice running is never the same piece of paper. other('0')
  const other = ch => (/^[a-zA-Z0-9]$/.test(ch) ? String.fromCharCode(0xe000 + ch.charCodeAt(0)) : ch);

  /* ---------- WHICH PAPER ----------
     Whoever writes does not look at the clock but at what lies behind the line: noon has a pale sky, dawn a strip of sand on the water, the frozen lake is pale at midnight.
     ground: { light, W, H, hz, moon }. light: the hour's list out of things/light.data.json as G.between() mixes it (or that of any other pond: sky, far, near, water; rings and sheets if it has them); W, H, hz in css px, hz the horizon;
     moon [x, y, r], or null when she is not there; shore, how far below the horizon the water begins (0.022 of W, there the meadow ends). behind(x, y), if the engine knows better than the tables below which sheet lies where: a paint, or a list of paints.
     A line that lies on something else, a badge, a toad: text(.., { on: '#98a942' }) */
  const lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
    at = (h, i) => parseInt(h.slice(i, i + 2), 16);
  let known = new Map();
  const bright = h => {
    let v = known.get(h);
    if (v === undefined) {
      if (known.size > 600) known = new Map();
      known.set(h, (v = /^#[0-9a-f]{6}$/i.test(h) ? 0.2126 * lin(at(h, 1)) + 0.7152 * lin(at(h, 3)) + 0.0722 * lin(at(h, 5)) : 0.5));
    }
    return v;
  };
  const apart = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
    ink = paint => bright(paint) > bright('#54888f'); // ink(paint): the count and the line under it are of ink as long as light.sky[0] says so, exactly as parcel light has it
  const mid = (a, b) =>
      '#' +
      [1, 3, 5]
        .map(i =>
          Math.round((at(a, i) + at(b, i)) / 2)
            .toString(16)
            .padStart(2, '0')
        )
        .join(''),
    lists = new WeakMap(); // a pond with three sheets of sky or water gets the two in between
  const listOf = l => {
    let q = lists.get(l);
    if (!q) {
      const s = l.sky,
        w = l.water;
      lists.set(
        l,
        (q = {
          rings: l.rings || [s[0], mid(s[0], s[1]), s[1], s[2], s[2]],
          sheets: l.sheets || [w[0], mid(w[0], w[1]), w[1], mid(w[1], w[2]), w[2]],
          far: l.mid ? [l.far, l.mid] : l.far,
          near: l.near,
          moon: l.moon || '#f3e4b2'
        })
      );
    }
    return q;
  };
  const RINGS = [
      [0.238, -0.155, 1.357, 1.31],
      [0.595, -0.369, 2.214, 2.119],
      [1, 1, 3.94, 5.12],
      [1.286, -0.69, 5.38, 5.05]
    ], // the sheets of the sky round her, the nearest first, in parts of her radius: middle, half width, half height (kit/cut/pond.js)
    EDGES = [
      [0.111, 0.089],
      [0.272, 0.217],
      [0.494, 0.267],
      [0.772, 0.167]
    ]; // where the next sheet of the water begins, in parts of the water's height: on the left, and how much lower on the right, under her
  function behind(x, y, g) {
    if (g.behind) return g.behind(x, y);
    const { W, H, hz, moon, shore = W * 0.022 } = g,
      l = listOf(g.light),
      d = y - hz;
    if (d > shore) {
      const v = d / (H - hz),
        u = x / W,
        q = part(u, 0.512, 0.869),
        dip = q * q * (3 - 2 * q) * (u > 0.905 ? 1 - (u - 0.905) * 2.1 : 1);
      return l.sheets[EDGES.filter(([a, b]) => v > a + b * dip).length];
    }
    if (d > -W * 0.04) return l.near;
    if (d > -W * 0.11) return l.far;
    if (!moon) return l.rings[0]; // far: the hills and the trees before them, both
    const i = RINGS.findIndex(([a, b, rx, ry]) => (((x - moon[0]) / moon[2] - a) / rx) ** 2 + (((y - moon[1]) / moon[2] - b) / ry) ** 2 < 1);
    return l.rings[i < 0 ? 0 : 4 - i];
  }
  // how well both papers can be read on these paints. A line is as good as its worst letter
  const worst = (paints, name, z) =>
    [0, 1].map(n => {
      const v = bright(inkOf(name, n, z)[0]);
      return paints.reduce((m, p) => Math.min(m, apart(v, bright(p))), 99);
    });
  // a light letter has a dark copy under it, and that is worth a sixth: so cream turns to ink just where the count does, and gold a little later, for on middling blue it is the light gold that shines
  const darker = ([a, b], z) => (b > a * (z < 16 ? 1 : 1.16) ? 1 : 0);
  // everything that lies behind a line from x0 to x0 + w, without the Moon
  function under(g, x0, w, y, z) {
    const l = [],
      n = Math.max(2, Math.min(9, Math.round(w / z))),
      m = g.moon;
    for (let i = 0; i < n * 2; i++) {
      const x = x0 + (w * ((i >> 1) + 0.5)) / n,
        u = y - z * (i & 1 ? 0.6 : 0.12);
      if (!m || Math.hypot(x - m[0], u - m[1]) >= m[2]) l.push(...[].concat(behind(x, u, g)));
    }
    return l;
  }
  const tiny = (g, y, z) => z < 16 && ink(listOf(g.light).rings[0]) && y < g.hz + g.H * 0.25; // the smallest by day: dark down to a quarter of the pond below the horizon
  // 1 if a line reads better from dark paper
  const ask = (g, x0, w, y, z, name) => (tiny(g, y, z) ? 1 : darker(worst(under(g, x0, w, y, z), name, z), z));
  // pale(ground, x, y, z, ink, w): the same question from outside, for what is painted on a canvas of its own: middle of the line, its foot, size, paper, how long. (Three numbers are the old rule by the clock: y, day 0 .. 1, how far down)
  const pale = (g, x, y, z = 30, name = 'cream', w = z * 2) => (typeof g === 'number' ? (x > 0.45 && g < y ? 1 : 0) : ask(g, x - w / 2, w, y, z, name));

  /* ---------- letter by letter ----------
     Where the Moon lies behind a line, nobody cuts a letter along her rim: each one is whole. More than a third of it on her: dark paper, or else what the rest of the line is of.
     And where neither paper can be read from one end to the other (out of the evening sky into the light round her) every letter looks for itself, but only if the worst of them gains by half: a patchy word is hard to read as well */
  const twins = l => {
    const q = [];
    l.forEach((ch, i) => {
      const two = other(ch);
      let a = ch;
      if (two !== ch)
        for (let d = 1; d < 4; d++) {
          const b = q[i - d];
          if (!b || b === two || /\s/.test(b)) break;
          if (b === ch) {
            a = two;
            break;
          }
        }
      q.push(a);
    });
    return q;
  }; // the font does this by itself (calt); a line that is painted in pieces has to be told
  // [sign, where it begins, how wide]. The font measures, so the letters stand where they stand in one piece
  const lay = (c, words, x0) => {
    const l = [...words],
      cuts = twins(l);
    let s = '';
    return l.map((ch, i) => {
      s += ch;
      const w = c.measureText(ch).width;
      return [cuts[i], x0 + c.measureText(s).width - w, w];
    });
  };
  // how much of a letter lies on her. All have boxes of one height, or an i would turn dark by itself among its neighbours
  const share = ([, x, w], y, z, [mx, my, r]) => {
    let n = 0;
    for (let i = 0; i < 36; i++) if (Math.hypot(x + (w * ((i % 6) + 0.5)) / 6 - mx, y - (z * 0.75 * (Math.floor(i / 6) + 0.5)) / 6 - my) < r) n++;
    return n / 36;
  };
  const near = (x0, w, y, z, [mx, my, r]) => Math.hypot(Math.max(x0 - mx, 0, mx - x0 - w), Math.max(y - z - my, 0, my - y - z * 0.3)) < r;
  // 0: light paper, 1: dark paper, or a list with a 0 or 1 for every sign
  let faint = 21; // how well light paper can be read where the last line stands
  function papers(c, x0, w, x, y, words, z, name, o) {
    faint = 21;
    if (Array.isArray(o.pale)) return o.pale;
    if (o.pale) return 1;
    if (o.on) return darker(worst([o.on], name, z), z);
    const g = o.ground || (o.lift === 0 || o.pale !== undefined || o.moon ? null : TE.cut.ground),
      moon = o.moon || (g && g.moon);
    if ((!g && !moon) || !INK[INK[name] ? name : OLD[name]]) {
      faint = 0;
      return 0;
    }
    const k = o.keep && o.keep._cut;
    if (k && k[0] === words.length && k[1] === name && Math.hypot(x - k[2], y - k[3]) < 3 * z) {
      faint = k[5];
      return k[4];
    }
    const her = moon && near(x0, w, y, z, moon),
      split = f => {
        let last = 0;
        const l = lay(c, words, x0).map(q => (last = /\s/.test(q[0]) ? last : her && share(q, y, z, moon) > 1 / 3 ? 1 : f(q)));
        return !l.includes(1) ? 0 : !l.includes(0) ? 1 : l;
      };
    let n = 0;
    if (g && o.pale === undefined && !(n = tiny(g, y, z) ? 1 : 0)) {
      const q = worst(under(g, x0, w, y, z), name, z),
        best = Math.max(...q);
      faint = q[0];
      n = darker(q, z);
      if (best < 2.2) {
        let least = 99;
        const l = split(r => {
          const v = worst([].concat(behind(r[1] + r[2] / 2, y - z * 0.3, g)), name, z),
            i = darker(v, z);
          least = Math.min(least, v[i]);
          return i;
        });
        if (Array.isArray(l) && least > best * 1.5) n = l;
      }
    }
    if (her && n === 0) n = split(() => 0);
    if (o.keep) o.keep._cut = [words.length, name, x, y, n, faint];
    return n;
  }

  let paper = null,
    aside = null; // paper: set it once, TE.cut.paper = picture
  const pattern = TE.lost.keep({}); // made once
  function text(c, x, y, words, z, name = 'cream', o = {}) {
    if (typeof o !== 'object') o = o ? {} : { lift: 0 };
    words = String(words);
    if (!(z > 3) || !words) return;
    const see = c.globalAlpha;
    if (see < 0.004) return;
    c.font = `${z}px ${FONT}`;
    c.letterSpacing = (wide(z) * z).toFixed(2) + 'px';
    const align = o.align || 'center',
      free = o.pale !== undefined && !o.moon && !Array.isArray(o.pale),
      w = free ? 0 : c.measureText(words).width,
      x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    let n = papers(c, x0, w, x, y, words, z, name, o);
    // a line among cows and toads, by day: there neither paper can be read, so it gets a strip of its own (0: if it needs one, 2: at any hour, 3: across her, unless it is day, 1: whatever it is)
    const strip =
      o.strip === 1 ||
      (o.strip === 3 && z < 110 && (faint >= 3 || Array.isArray(n))) ||
      (o.strip !== undefined && o.strip !== 3 && z < (/gold|#ffe27a/.test(name) ? 30 : o.strip === 2 ? 110 : 62) && (o.strip === 2 || n !== 0 || faint < 3));
    if (strip) n = 0;
    if (see < 0.996 && !o.only) {
      const long = c.measureText(words).width,
        l = align === 'left' ? x : align === 'right' ? x - long : x - long / 2;
      return asOne(c, l - z, y - z * 1.4, long + z * 2, z * 2.2, q =>
        text(q, x, y, words, z, name, { align, pale: n, lift: o.lift, plain: o.plain, strip: strip ? 1 : undefined })
      );
    }
    if (strip) {
      const long = w || c.measureText(words).width;
      under1(c, align === 'left' ? x : align === 'right' ? x - long : x - long / 2, y, long, z, words.length);
    }
    const rows =
      typeof n === 'number'
        ? [[words, x, n]]
        : lay(c, words, x0).reduce((l, [ch, u], i) => {
            const b = l[l.length - 1];
            if (b && b[2] === n[i]) b[0] += ch;
            else l.push([ch, u, n[i] ? 1 : 0]);
            return l;
          }, []);
    c.textAlign = typeof n === 'number' ? align : 'left';
    const l = o.lift === undefined ? lift(z) : o.lift,
      e = rim(z);
    if (l && o.only !== 'face')
      for (const [s, u, i] of rows) {
        c.fillStyle = shadeOf(i, inkOf(name, i, z));
        c.fillText(s, u - l * 0.68, y + l * 0.73);
      } // first all the shadows
    if (o.only !== 'shade') {
      if ((l || o.only) && e)
        for (const [s, u, i] of rows) {
          c.fillStyle = inkOf(name, i, z)[1];
          c.fillText(s, u + e, y - e * 1.07);
        }
      for (const [s, u, i] of rows) {
        c.fillStyle = inkOf(name, i, z)[0];
        c.fillText(s, u, y);
      }
      if (TE.cut.paper && z >= 30 && !o.plain) {
        if (paper !== TE.cut.paper) {
          paper = TE.cut.paper;
          delete pattern.p;
        }
        const p = pattern.p || (pattern.p = c.createPattern(paper, 'repeat'));
        p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, x, y]));
        const a = c.globalAlpha,
          op = c.globalCompositeOperation;
        c.globalCompositeOperation = 'overlay';
        c.globalAlpha = a * 0.6;
        c.fillStyle = p;
        for (const [s, u] of rows) c.fillText(s, u, y);
        c.globalAlpha = a;
        c.globalCompositeOperation = op;
      }
    }
    c.letterSpacing = '0px'; // what others write on this canvas is not to be spaced
  }
  // The strip under a small line: dark paper, cut by hand, its two ends never alike.
  function under1(c, x, y, w, z, n) {
    const a = z * 0.42,
      t = y - z * 0.97,
      b = y + z * 0.3,
      k = z * 0.07,
      p = [
        [x - a - k * (n % 3), t + k],
        [x + w * 0.4, t - k * 0.4],
        [x + w + a + k * (n % 2), t + k * (n % 4) * 0.5],
        [x + w + a - k * (1 + (n % 3)), b - k * 0.3],
        [x + w * 0.55, b + k * 0.5],
        [x - a + k, b - k * (n % 2)]
      ];
    for (const [dx, dy, col] of [
      [-1.1, 1.5, 'rgba(6,18,24,.45)'],
      [0.5, -0.6, '#4d7d7c'],
      [0, 0, '#17383f']
    ]) {
      c.fillStyle = col;
      c.beginPath();
      p.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u + dx, v + dy));
      c.fill();
    }
  }
  // whoever paints see-through gets ONE flat picture that is see-through: paint(q) is done aside, on a canvas of its own, for the box l, t, w, h
  function asOne(c, l, t, w, h, paint) {
    const see = c.globalAlpha,
      m = c.getTransform(),
      k = Math.hypot(m.a, m.b) || 1,
      W = Math.ceil(w * k),
      H = Math.ceil(h * k);
    if (!aside) aside = document.createElement('canvas');
    if (aside.width < W || aside.height < H) {
      aside.width = Math.max(aside.width, W);
      aside.height = Math.max(aside.height, H);
    }
    const q = aside.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.clearRect(0, 0, W + 2, H + 2);
    q.setTransform(k, 0, 0, k, -l * k, -t * k); // two dots more, or what lay there before looks in at the edge
    paint(q);
    c.letterSpacing = '0px';
    c.globalAlpha = see;
    c.drawImage(aside, 0, 0, W, H, l, t, W / k, H / k);
  }
  // how wide it will be, in css px
  const width = (c, words, z) => {
    c.font = `${z}px ${FONT}`;
    c.letterSpacing = (wide(z) * z).toFixed(2) + 'px';
    const w = c.measureText(words).width;
    c.letterSpacing = '0px';
    return w;
  };
  // how large a number is at k = 0 .. 1 of its life: it springs in, hangs, and leaves by getting smaller. Never paler: a letter one can look through is not of paper, and the dark copy would show
  const size = k => (k < 0.12 ? 0.6 + (k / 0.12) * 0.5 : k < 0.32 ? 1.1 - (k - 0.12) * 0.5 : k < 0.82 ? 1 : Math.max(0, 1 - ((k - 0.82) / 0.18) ** 2));
  /* The Big Croak lies BESIDE the Moon, whole, all of one paper; she sleeps through it. q { z, x, y } as layout() in js/powers.js finds it, moon [x, y, r] or nothing. BREKEKEKEX is LONGEST em long.
     Gives back { z, x, y, sum }: the first line at y, the second 1.17 z lower, the sum at sum */
  const LONGEST = 5.33,
    beside = ({ z, x, y }, moon) => {
      if (moon) {
        z = Math.min(z, (moon[0] - moon[2] - 14) / LONGEST);
        x = Math.min(x, moon[0] - moon[2] - 8 - (LONGEST * z) / 2);
      }
      return { z, x, y, sum: y + 2.66 * z };
    };

  /* The baked words (out/letters-1.webp, letters-2.webp) come without grain, or the press would leave stains on them. grain(sheet, 1 or 2) lays it over once, after loading, and gives back a canvas
     that is used like the sheet. ink: in another paper, e.g. grain(sheet, 2, 'gold') for the count in gold, grain(sheet, 2, 'cream', 1) for the count by day */
  function grain(sheet, density, name, onPale) {
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d'),
      all = (op, a, fill) => {
        c.globalCompositeOperation = op;
        c.globalAlpha = a;
        c.fillStyle = fill;
        c.fillRect(0, 0, cv.width, cv.height);
      };
    cv.width = sheet.width;
    cv.height = sheet.height;
    for (let i = 0; i < 7; i++) c.drawImage(sheet, 0, 0); // seven times over itself, until the shadow is as solid as the letter; or it would soak up the grey of the tile. The last line cuts it back to what it was
    if (name && (name !== 'cream' || onPale)) {
      const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
        a = hex(INK.cream[0][0]),
        b = hex(inkOf(name, onPale ? 1 : 0)[0]);
      all('multiply', 1, `rgb(${b.map((v, i) => Math.min(255, Math.round((v / a[i]) * 255))).join()})`);
    }
    if (TE.cut.paper) {
      const p = c.createPattern(TE.cut.paper, 'repeat');
      p.setTransform(new DOMMatrix([density / 2, 0, 0, density / 2, 0, 0]));
      all('overlay', 0.6, p);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(sheet, 0, 0);
    c.globalCompositeOperation = 'source-over';
    return cv;
  }

  /* The title, letter by letter, as it lies in the picture title.sign: [sign, x, y, turn, size], a figure is 100, (0, 0) the middle of its line. DOT is where the Moon sits on the i. Written by letters-tools/titlelist.js */
  const TITLE = [
      ['T', -367.5, 11.2, -5.6, 1.06],
      ['o', -312.8, 8.8, 0.6, 1],
      ['a', -249.8, 3.9, -2.5, 1],
      ['d', -189.8, 3.8, 0.7, 1],
      ['\ue061', -125.8, 0.2, 0.3, 1],
      ['l', -63.8, 0.9, -1.2, 1],
      ['E', 2, 0, 0.8, 1.06],
      ['c', 61.7, 1.9, 0.1, 1],
      ['\ue06c', 114.7, 0.4, 1.6, 1],
      ['\u0131', 148.7, 3.1, 0.1, 1],
      ['p', 181.7, 3.9, 2.8, 1],
      ['s', 246.7, 8.3, -0.5, 1],
      ['e', 302.7, 10.2, 3.2, 1]
    ],
    DOT = [166.3, -87.8],
    LONG = 741;
  // title(c, x, y, long, { ink, moon, only, pale }): long css px from end to end. moon(c, x, y, r) paints the dot: lay title.dot.moon there, and title.dot.eaten over it when she is gone. only: how many letters have landed yet
  function title(c, x, y, long, o = {}) {
    if (c.globalAlpha < 0.004) return;
    if (c.globalAlpha < 0.996) return asOne(c, x - long * 0.56, y - long * 0.2, long * 1.12, long * 0.3, q => title(q, x, y, long, o));
    const k = long / LONG,
      l = o.lift === undefined ? lift(125 * k) * 1.1 : o.lift;
    c.save();
    c.translate(x, y);
    for (const only of l ? ['shade', 'face'] : ['face'])
      TITLE.forEach(([ch, a, b, turn, s], i) => {
        if (o.only !== undefined && i >= o.only) return;
        c.save();
        c.translate(a * k, b * k);
        c.rotate((turn * Math.PI) / 180);
        text(c, 0, 0, ch, 125 * k * s, o.ink || 'cream', { align: 'left', lift: l, pale: o.pale || 0, only });
        c.restore();
      });
    if (o.moon) o.moon(c, DOT[0] * k, DOT[1] * k, 15.2 * k);
    c.restore();
  }

  // Too pale for the straw of the small line under the count (4.5 to 1), and not pale enough for ink: at dawn, when the clouds are ahead of the sky, and in the rain
  const between = paint => !ink(paint) && bright(paint) > bright('#34596a');
  TE.cut = { text, width, size, title, beside, grain, other, pale, ink, between, behind, lift, rim, wide, INK, SHADE, FONT, paper: null, ground: null };
})(typeof window !== 'undefined' ? window : globalThis);

/* Toadal Eclipse: what stands on the water and is painted, not laid by the page: speech bubbles, and the rest of the ladder up to the Moon. Cut from paper, without a single picture to load.
   Who calls it: bubble() and rope() below. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    CREAM = '#efdfae',
    EDGE = '#f8f0d9',
    INK = '#14313a',
    SOFT = '#3d5a5c',
    DARK = '#17383f',
    RIM = '#4d7d7c',
    SHADE = 'rgba(6,18,24,.45)';
  // Four ways of cutting the same bubble: how far each corner is out of place, and where along the upper and the lower edge the scissors changed their mind. In parts of the height of a letter.
  const CUTS = [
    [0.1, 0.12, 0.02, 0, 0.12, 0.04, 0.4],
    [0, 0.02, 0.12, 0.1, 0.02, 0.1, 0.64],
    [0.14, 0, 0.06, 0.14, 0.06, 0.02, 0.3],
    [0.04, 0.14, 0.1, 0.02, 0.1, 0.12, 0.56]
  ];
  const which = text => [...text].reduce((a, l) => (a * 7 + l.charCodeAt(0)) % 1009, 3) % CUTS.length;
  function trace(c, p, dx, dy) {
    c.beginPath();
    p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + dx, y + dy));
    c.closePath();
  }
  // (0, 0) is the middle of its lower edge. w, h: how large it is. z: how tall a letter is. tail: how far from the middle the tail begins; it leans towards the side it is on, and in the middle to the left.
  function shape(w, h, z, tail, n) {
    const [a, b, d, e, f, g, m] = CUTS[n],
      l = -w / 2,
      r = w / 2,
      to = tail > 0 ? 0.34 : -0.34;
    return [
      [l + a * z, -h + b * z],
      [l + w * m, -h],
      [r - d * z, -h + e * z],
      [r, -h * 0.42],
      [r - f * z, -g * z],
      [tail + z * 0.42, 0],
      [tail + to * z, z * 0.62], // the tail is one piece with the rest of it
      [tail - z * 0.42, -0.04 * z],
      [l + e * z, -f * z],
      [l, -h * 0.56]
    ];
  }
  function bubble(c, { w, h, z, tail = 0, text, name }) {
    const p = shape(w, h, z, tail, which(text));
    c.fillStyle = SHADE;
    trace(c, p, -0.11 * z, 0.16 * z);
    c.fill();
    c.fillStyle = EDGE;
    trace(c, p, 0.7, -0.7);
    c.fill();
    c.fillStyle = CREAM;
    trace(c, p, 0, 0);
    c.fill();
    c.textAlign = 'center';
    if (name) {
      c.font = `600 ${Math.max(11, z * 0.74)}px "Baloo 2",sans-serif`;
      c.fillStyle = SOFT;
      c.fillText(name, 0, -h + z * 0.98);
    }
    c.font = `700 ${z}px "Baloo 2",sans-serif`;
    c.fillStyle = INK;
    c.fillText(text, 0, -z * 0.55);
  }
  // The strip with the holes, from the top of the one beside the pond (css .rope) to the rim of the Moon: x0, y0 to x1, y1 by way of cx, cy. Three across, six apart. It is painted once and kept.
  function rope(c, x0, y0, cx, cy, x1, y1) {
    const at = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1],
      N = 200,
      p = [];
    let far = 0,
      was = at(0);
    for (let i = 0; i <= N; i++) {
      const q = at(i / N);
      far += Math.hypot(q[0] - was[0], q[1] - was[1]);
      was = q;
      p.push([...q, far]);
    }
    const a = [],
      b = [];
    for (let i = 0; i <= N; i += 6) {
      const q = p[i],
        o = p[Math.min(N, i + 3)],
        u = p[Math.max(0, i - 3)],
        l = Math.hypot(o[0] - u[0], o[1] - u[1]) || 1,
        n = [-(o[1] - u[1]) / l, (o[0] - u[0]) / l],
        k = 3.9 + Math.sin(i * 0.9) * 0.35; // nobody cuts that quite straight
      a.push([q[0] + n[0] * k, q[1] + n[1] * k]);
      b.unshift([q[0] - n[0] * k, q[1] - n[1] * k]);
    }
    const s = a.concat(b);
    c.fillStyle = 'rgba(6,18,24,.4)';
    trace(c, s, -1.6, 2);
    c.fill();
    c.fillStyle = RIM;
    trace(c, s, 0.5, -0.6);
    c.fill();
    c.fillStyle = DARK;
    trace(c, s, 0, 0);
    c.fill();
    c.fillStyle = CREAM;
    let next = 3;
    for (const q of p)
      if (q[2] >= next && far - q[2] > 2.4) {
        next += 6;
        c.beginPath();
        c.arc(q[0], q[1], 1.5, 0, 7);
        c.fill();
      }
  }
  TE.hudpaper = { bubble, rope };
})(typeof window !== 'undefined' ? window : globalThis);

/* ---------- where the old files ask ----------
   One line in each of them, wherever something is painted: "if (TE.paperPage.pad(c, ..)) return;". Every answer is no as long as the page has not got the class paper. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    doc = root.document,
    html = doc && doc.documentElement,
    on = !!(html && html.classList && html.classList.contains('paper')),
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    // The papers of the page, the same as in css/paper.css.
    CREAM = '#efdfae',
    EDGE = '#f8f0d9',
    INK = '#14313a',
    DARK = '#17383f',
    RIM = '#4d7d7c',
    GOLD = '#efb137',
    MINT = '#c0dba2',
    SHADE = 'rgba(6,18,24,.5)';

  // The light comes from the upper right. So a pale hair of the cut edge shows there, and one short hard shadow lies on the other side.
  function outline(c, p, dx = 0, dy = 0) {
    c.beginPath();
    p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + dx, y + dy));
    c.closePath();
  }
  function piece(c, p, col, edge, lift = 2, hair = 0.7) {
    if (lift) {
      c.fillStyle = SHADE;
      outline(c, p, -lift * 0.68, lift * 0.73);
      c.fill();
    }
    if (edge) {
      c.fillStyle = edge;
      outline(c, p, hair * 0.7, -hair * 0.75);
      c.fill();
    }
    c.fillStyle = col;
    outline(c, p);
    c.fill();
  }
  // A round thing, as scissors make it: short straight cuts, and none as long as the one before. The same one every time, or it would tremble.
  const OUT = [1, 0.985, 1.012, 0.99, 1.005, 0.978, 1.008, 0.995, 1.014, 0.982, 1, 1.01, 0.988, 1.004, 0.98, 1.012, 0.994],
    round = (r, k = 0, x = 0, y = 0) =>
      OUT.map((_, i) => [
        x + Math.cos(((i + OUT[(i * 5 + k) % 17] * 4) / 17) * TAU) * r * OUT[(i + k) % 17],
        y + Math.sin(((i + OUT[(i * 5 + k) % 17] * 4) / 17) * TAU) * r * OUT[(i + k) % 17]
      ]);
  // A hoop, from the top and as far round as it has got. Its ends are cut straight.
  function hoop(c, r, w, full, col) {
    c.beginPath();
    c.arc(0, 0, r, -TAU / 4, -TAU / 4 + TAU * full);
    c.arc(0, 0, r - w, -TAU / 4 + TAU * full, -TAU / 4, true);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  // Whatever counts down: a round plate with a groove along its rim, and a strip in the groove. full: 0 to 1.
  function dial(c, x, y, r, w, full, o = {}) {
    if (!on) return false;
    c.save();
    c.translate(x, y);
    if (o.behind) piece(c, round(r * 1.13, 5), o.behind, '#f8dcaa', Math.min(3, 1 + r * 0.05)); // now is the moment
    piece(c, round(r, o.cut || 0), o.pale ? CREAM : DARK, o.pale ? EDGE : RIM, Math.min(3, 1 + r * 0.05));
    hoop(c, r - w * 0.35, w, 1, o.pale ? 'rgba(20,49,58,.2)' : 'rgba(6,18,24,.5)');
    if (full > 0.004) hoop(c, r - w * 0.35, w, Math.min(1, full), o.ink || (o.pale ? '#2f7a45' : MINT));
    c.restore();
    return true;
  }

  /* ---------- letters on the pond ---------- */
  // When it rains the light goes, and the sky the count stands on is as dark as in the evening.
  let was = null;
  function soaked(l, k) {
    if (was && was.l === l && was.k === k) return was.q;
    const to = (a, b, t) =>
        '#' +
        [1, 3, 5]
          .map(i =>
            Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
              .toString(16)
              .padStart(2, '0')
          )
          .join(''),
      q = { ...l, sky: l.sky.map((v, i) => to(v, i ? '#4f7480' : '#466876', k)) };
    if (l.rings) q.rings = l.rings.map(v => to(v, '#4a6e7a', k));
    was = { l, k, q };
    return q;
  }
  // The hour on the bank (page.js), but in steps nobody can see: every one of them paints all the slips again.
  let step = '';
  function hour(much, tint) {
    if (!on) return false;
    const k = Math.round(much / 2) * 2,
      c = tint.map(v => Math.min(255, Math.round(v / 16) * 16)),
      key = k ? k + ' ' + c : '0',
      R = html.style;
    if (key === step) return true;
    step = key;
    R.setProperty('--pt', `rgb(${c})`);
    R.setProperty('--pk', k + '%');
    R.setProperty('--pkd', k / 2 + '%');
    R.setProperty('--pks', Math.min(90, k * 2) + '%');
    return true;
  }
  // Once a frame, before anything is painted: what the pond is made of just now (letters look for the paper that can be read on it).
  let dark = null,
    water = null,
    slip = null,
    snow = false;
  function ground(light, S) {
    if (!on || !light || !light.sky) return;
    const { W, H, moon } = S,
      wet = Math.round(((S.air && S.air.rain) || 0) * 4) / 4;
    if (wet) light = soaked(light, wet);
    if (TE.paperActs1.over) light = TE.paperActs1.under(light); // a giant has hung something over all of it
    TE.cut.ground = { light, W, H, hz: S.hz * H, moon: moon.gone ? null : [moon.x * W, moon.y * H, moon.r * Math.min(W, H * 1.15)] };
    const top = TE.paperActs2 ? TE.paperActs2.top(light.sky[0]) : light.sky[0], // or whatever has come over it
      a = TE.cut.ink(top),
      b = TE.cut.ink(light.water[2]),
      m = TE.cut.between(top);
    if (a !== dark) doc.getElementById('hud').classList.toggle('ink', (dark = a));
    if (m !== slip) doc.getElementById('hud').classList.toggle('slip', (slip = m));
    const f = !!TE.paperActs2 && TE.paperActs2.snowed();
    if (f !== snow) doc.getElementById('hud').classList.toggle('snow', (snow = f));
    if (b !== water) doc.getElementById('btnStretch').classList.toggle('ink', (water = b));
    const l = S.slips && W < 640 ? Math.round(S.slips.w) + '|' + Math.round(S.slips.h) : '';
    if (l !== hangs) names((hangs = l));
  }
  let names = () => {}, // the name of what is next, up the side of the pond, is as wide as there is room for beside the slips
    hangs = ''; // and that is how far they reach, on a telephone
  const low = () => TE.cut.ground && TE.cut.ground.hz - TE.cut.ground.W * 0.12; // from here down there are hills, cows and toads behind a line
  // And across you there is a cream belly in the middle of the night.
  const onYou = (x, y) => {
    const V = TE.scene,
      h = V.hero;
    return !!h && Math.abs(x - h.x) < h.size * 0.95 && y < h.y + h.size * 0.3 && y > V.topOf(h).y - h.size * 0.4; // with the first of your hats
  };
  // The Moon is cream as well, and in front of her there are dark clouds: once the sky is dark no letter of either paper can be read all the way across her.
  const onHer = p => {
    const m = TE.cut.ground && TE.cut.ground.moon,
      far = p.size * (0.3 + 0.27 * String(p.text).length);
    return !!m && Math.abs(p.x - m[0]) < m[2] + far && p.y > m[1] - m[2] - p.size * 0.4 && p.y < m[1] + m[2] + p.size * 3;
  };
  // And a giga frog has whatever colour it has, whichever paper the sky asks for.
  const onThem = p => {
    const half = String(p.text).length * p.size * 0.2;
    return !!TE.giants && [0, -half, half].some(d => TE.giants.behind(p.x + d, p.y - p.size * 0.36));
  };
  // More than a word or two, and low over the pond: there are the evening clouds, a house and a forest behind it.
  const line = (text, y) => TE.cut.ground && y > TE.cut.ground.hz - TE.cut.ground.W * 0.3 && /\S\s.{8}/.test(text);
  /* ---------- WHO MAKES WAY ----------
     Large lines (a word, what an act has been worth, a sum that waits before it goes to be counted) never lie on each other, nor under the slips with the weather, how far
     you have got, or what the narrator says, nor on how long your run is. Whoever was there first stays. Whoever comes later goes to the nearest place that is free and
     stays there for as long as it is. A sum that has left for the count goes behind all of them, and so does whatever somebody in the pond says: that waits. */
  const lines = new Map(), // whose it is -> { l, t, r, b, no: who came first, at: in which frame, going, soon: will be gone, again: writes it once more }
    frame = { t: -1, n: 0, hud: null, said: [], sign: null }, // sign: the one over a giant
    IN = 0.42, // how far a strip goes on beyond its letters
    long = new Map();
  let born = 0,
    asked = null, // whose place has just been found, and is going to be written now
    big = null; // the spawn: { x, y, z, half, t }
  const across = (c, text, z) => {
    const key = text + '|' + (z > 30 ? 30 : Math.round(z)); // below that they stand further apart
    let w = long.get(key);
    if (w === undefined) {
      if (long.size > 300) long.clear();
      long.set(key, (w = TE.cut.width(c, text, z) / z));
    }
    return (w * z) / 2;
  };
  function now() {
    const { t } = TE.scene;
    if (t === frame.t) return frame.n;
    Object.assign(frame, { t, n: frame.n + 1, hud: null, said: [] });
    for (const [k, q] of lines) if (q.at < frame.n - 1) lines.delete(k);
    return frame.n;
  }
  // On a narrow pond the slips step aside while an act goes on, and they are back as soon as it is over, which is when it has something to say. So there is room for
  // them all along. And where the narrator speaks, if he does: that is measured now and then.
  const away = { at: -9, slips: null, voice: null, knobs: [] }; // knobs: the round button and Stretch, which lie on top of whatever is written
  function measured() {
    const V = TE.scene;
    if (V.t >= away.at && V.t < away.at + 0.3) return away;
    away.at = V.t;
    away.slips = away.voice = null;
    if (!V.slips && !(V.telling > V.t)) {
      const z = V.cv.getBoundingClientRect(),
        l = [...doc.querySelectorAll('#buffs > li')].map(n => n.getBoundingClientRect()),
        { buffs } = TE.game.state,
        more = Object.keys(buffs).filter(k => buffs[k] > 0 && TE.data.BUFF[k] && TE.data.BUFF[k].by === 'ability').length; // and one for the act itself, if it leaves something behind
      if (l.length || more) away.slips = { w: Math.max(more ? 236 : 0, ...l.map(r => r.right - z.left)), h: Math.max(V.hudH + 6, ...l.map(r => r.bottom - z.top)) + more * 38 };
    }
    const n = doc.querySelector('#acting:not(.off)') || doc.querySelector('#voice:not(.off, :empty)');
    if (n) away.voice = [n.offsetLeft - n.offsetWidth / 2, n.offsetTop, n.offsetLeft + n.offsetWidth / 2, n.offsetTop + n.offsetHeight];
    away.knobs = [...doc.querySelectorAll('#btnCroak.on, #btnStretch.on')].filter(b => b.offsetWidth).map(b => [b.offsetLeft, b.offsetTop, b.offsetLeft + b.offsetWidth, b.offsetTop + b.offsetHeight]);
    return away;
  }
  // [left, top, right, bottom] of whatever is there anyway
  function hud() {
    now();
    if (frame.hud) return frame.hud;
    const V = TE.scene,
      { voice, slips } = measured(),
      w = V.slips || slips,
      d = V.disc,
      l = (frame.hud = []);
    if (w) l.push([-1e4, -1e4, w.w + 4, w.h + 3]);
    if (V.tag) l.push(V.tag);
    if (voice) l.push([voice[0], voice[1] - 2, voice[2], voice[3] + 60]);
    if (d && Math.abs(V.t - d.t) < 0.1) l.push([d.x - d.r - 3, d.y - d.r - 3, d.x + d.r + 3, d.y + d.r + 3]);
    if (big && Math.abs(V.t - big.t) < 0.1) l.push([big.x - big.half, big.y - big.z * 1.05, big.x + big.half, big.y + big.z * 0.3]);
    return l;
  }
  // Where somebody's mouth is, open or not.
  const face = (q, eyes) => {
    const m = TE.scene.mouthOf(q),
      z = q.size,
      top = eyes && TE.scene.partOf(q, 'eyes');
    return [m.x - z * 0.36, top && top.length ? Math.min(...top.map(e => e.y - e.ry)) : m.y - z * (eyes ? 0.5 : 0.12), m.x + z * 0.36, m.y + z * 0.22];
  };
  const yours = eyes => (TE.scene.hero && !TE.scene.egg ? [face(TE.scene.hero, eyes)] : []);
  // The place that is nearest to y and clear of all of them. a, b: how far it goes up and down from there. No room at all: where it is, or none.
  function nearest(list, y, l, r, a, b, top, low, none = y) {
    const not = [];
    for (const q of list) if (r > q[0] && l < q[2]) not.push([q[1] - b, q[3] + a]);
    const free = y => !not.some(([s, e]) => y > s + 0.01 && y < e - 0.01);
    if (free(y)) return y;
    let to = null;
    for (const [s, e] of not) for (const v of [s, e]) if (v >= top && v <= low && free(v) && (to === null || Math.abs(v - y) < Math.abs(to - y))) to = v;
    return to === null ? none : to;
  }
  // By how much further down (or up) somebody's line has to be than y. text, z, sign: how large it is. o: nobody but the slips and the like is asked (what you catch yourself, scene.js
  // looks after that), and it is not in anybody's way either.
  function place(c, who, x, y, text, z, sign, top, alone) {
    const at = now(),
      half = across(c, text, z) + (sign ? IN * z : 0) + 3,
      a = z * (sign ? 0.98 : 0.76),
      b = z * (sign ? 0.32 : 0.08),
      l = x - half,
      r = x + half,
      list = [...hud(), ...measured().knobs],
      own = lines.get(who),
      first = who._no === undefined;
    if (first) who._no = alone ? 0 : ++born;
    // What is caught (own) is in nobody's way. Two that make way for each other do so in every frame, and shake.
    for (const [k, q] of lines) if (k !== who && !q.own && !q.going && !q.soon && (q.no < who._no || alone) && (q.no || !who._bound)) list.push([q.l, q.t, q.r, q.b]);
    const low = TE.scene.H - b - 4;
    let d = 0;
    // nor across your eyes, or at least not your mouth, if there is anywhere else
    for (const q of who._bound ? [[]] : [yours(true), yours(), []]) if ((d = nearest([...list, ...q], y, l, r, a, b, top, low) - y)) break;
    if (alone) return (who._off = first ? d : who._off + (d - who._off) * 0.5); // scene.js moves it as well, so this is only how far it is painted from there
    if (!first && Math.abs(d) > z * 0.5 && Math.abs(x - who._x) < z * 0.5) d *= 0.5; // it goes there, it does not jump, unless it has jumped already
    who._x = x;
    lines.set(who, Object.assign(own || {}, { l, t: y + d - a, r, b: y + d + b, no: who._no, at, going: false, again: null }));
    return d;
  }
  // Whatever an act says about itself is said together, a word, a sum and a reason. How far down all of that goes, so that it is clear of the rest. up, down: how far it goes from y.
  // must: none, rather than across your eyes.
  function clear(x, y, half, a, b, must) {
    if (!on) return y;
    const at = now(),
      c = TE.scene.cv.getContext('2d'),
      there = [...lines.values()].filter(q => !q.going && !q.soon && q.at >= at - 1),
      box = q => [q.l, q.t, q.r, q.b],
      said = [],
      find = (l, q) => nearest(q ? [...l, q] : l, y, x - half, x + half, a, b, TE.scene.clear + a, (q && y < q[3] ? q[1] : TE.scene.H) - b, null), // q: your face, and further down than that there are buttons
      fresh = TE.scene.pops.filter(p => p.rank > 1 && p._no === undefined && !TE.scene.spare(p)); // whatever has been said just now, and has not been painted yet
    for (const { x, y, text, size } of fresh) {
      const z = TE.scene.small(size),
        w = across(c, String(text), z) + IN * z + 3;
      said.push([x - w, y - z * 0.98, x + w, y + z * 0.32]);
    }
    // Not across your eyes, and if that cannot be, not across your mouth. What you catch yourself makes way for it (place), so that comes last.
    const all = [...hud(), ...said, ...there.map(box)],
      large = [...hud(), ...said, ...there.filter(q => q.no).map(box)];
    const [eyes] = yours(true),
      [mouth] = yours();
    for (const [l, q] of [[all, eyes], [large, eyes], ...(must ? [] : [[large, mouth], [hud(), mouth], [all], [hud()]])]) {
      const to = find(l, q);
      if (to !== null) return to;
    }
    return must ? null : y;
  }
  // On a narrow pond the slips stay away until that has been read (ui.js brings them back): what it was worth, and why, needs their room.
  function aloud(secs) {
    const V = TE.scene;
    if (!on || innerWidth >= 980) return;
    V.telling = V.t + secs;
    V.slips = frame.hud = null;
    away.at = -9;
    doc.querySelector('#pond').classList.add('telling');
  }
  // And then they stay together, whatever your mouth does meanwhile. The sum is the last one that has been sent off, or, in Calm, that hangs there like any other number.
  const bound = (...l) => on && [...l, TE.scene.calm ? TE.scene.pops.filter(p => p.sum && !p.t).pop() : TE.moments.sums[TE.moments.sums.length - 1]].forEach(q => q && (q._bound = true));
  // Where a sign over somebody hangs, so that it is not under the slips (giants.js): y is its lower edge.
  const hang = (x, y, w, h) => (on ? nearest(hud(), y, x - w / 2, x + w / 2, h, h * 0.3, h + 4, TE.scene.H) : y);
  // And it hangs there for as long as it likes: it is taken in while there are words in that place, and is not up for any shorter for that. Says how much of it there is, 0 to 1.
  function hold(o, l, t, r, b) {
    if (!on) return 1;
    const at = now(),
      past = clamp(TE.scene.t - (o._seen === undefined ? TE.scene.t : o._seen), 0, 0.1);
    let shut = false;
    for (const q of lines.values()) shut = shut || (q.at >= at - 1 && !q.going && r > q.l && l < q.r && b > q.t && t < q.b);
    shut = shut || !!doc.querySelector('#pond.croaking');
    o._seen = TE.scene.t;
    o._out = o._out === undefined ? (shut ? 0 : 1) : clamp(o._out + (shut ? -past : past) / 0.15);
    if (o._out < 1) o.secs += past;
    if (o._out > 0) frame.sign = [l, t, r, b, at];
    return o._out;
  }
  // A number that rises. It is of one paper as long as it lives, and it leaves by getting smaller. strip: across you, across her, a whole line, and what your
  // toads catch, which is written small and was lost among the flies by day. What you catch in a hurry is one number that grows and comes along, so it is asked again.
  function pop(c, p) {
    if (!on) return false;
    const large = TE.scene.small(p.size);
    if (p._for !== p.text) {
      p._for = p.text;
      if (!p._strip) p._strip = p.prize || line(p.text, p.y) || (TE.paperActs2 && TE.paperActs2.over(p)) ? 1 : onYou(p.x, p.y) || onThem(p) ? 2 : large < 24 ? (onHer(p) ? 2 : 0) : onHer(p) ? 3 : null;
    }
    const z = large * TE.cut.size(p.t / p.life),
      strip = p.sum && TE.scene.words ? 1 : p._strip, // what an act was worth, in Calm
      sign = strip !== null;
    const alone = p.rank < 2,
      off = place(c, p, p.x + p.dx, p.y + p.dy, String(p.text), large, sign, p.top || 0, alone);
    if (!alone) p.y += off;
    word(c, p.x + p.dx, p.y + p.dy + (alone ? off : 0), p.text, z, p.col, strip === null ? { keep: p } : { keep: p, strip });
    if (p.t > p.life * 0.9 && lines.has(p)) lines.get(p).soon = true; // it is as good as gone, so nobody has to make way for it any more
    return true;
  }
  // Somebody else's number, next to yours: what an act has to say makes way for whatever is hanging there already. o: whose it is, as it remembers how far.
  // Says how high it is to be.
  function aside(o, x, y, text, z) {
    if (!on) return y;
    const V = TE.scene;
    z = V.small(z);
    o._aside = (o._aside || 0) + place(V.cv.getContext('2d'), o, x, y + (o._aside || 0), text, z, false, V.clear + z);
    asked = lines.get(o);
    return y + o._aside;
  }
  const spawn = on ? { strip: 1 } : undefined; // how much of it there is, when the evening goes dark all round it (lives.js)
  // Every other line that somebody writes on the pond (scene.js, V.text). edge 0: it lies on a badge, and there it needs neither a shadow nor a strip.
  function word(c, x, y, text, z, col, o) {
    if (typeof o !== 'object') o = o === 0 ? { lift: 0 } : {};
    text = String(text);
    if (o === spawn) big = { x, y, z, half: text.length * z * 0.27, t: TE.scene.t };
    if (o.lift === undefined && o.pale === undefined && o.strip === undefined) {
      const long = line(text, y);
      if (long || y > low()) o = { ...o, strip: long ? 1 : onYou(x, y) ? 2 : 0 };
    }
    if (c === TE.scene.cv.getContext('2d')) {
      if (!o.keep && !o.sum && o.lift !== 0 && o !== spawn) x += past(c, x, y, text, z);
      y += noted(c, x, y, text, z, col, o);
    }
    TE.cut.text(c, x, y, text, z, col, o);
    if (o.going) passes(c, x, y, text, z);
  }
  // What an act writes under itself, in its own place, goes past the badge with your run on the side where it is nearer, and not underneath.
  function past(c, x, y, text, z) {
    const { disc: d, t, W, dpr } = TE.scene;
    if (!d || Math.abs(t - d.t) > 0.1 || y - z > d.y + d.r || y + z * 0.2 < d.y - d.r) return 0;
    const m = c.getTransform(),
      half = across(c, text, z) + d.r + 5;
    if (m.a !== dpr || m.e || m.f || Math.abs(x - d.x) >= half) return 0;
    const l = d.x - half,
      r = d.x + half;
    return (x < d.x && l > half - d.r) || r + half - d.r > W ? l - x : r - x;
  }
  // Whatever is written on the pond is known to the others. By how much it goes down for that: only a sum that waits does, everybody else has been asked before, or stays.
  function noted(c, x, y, text, z, col, o) {
    const V = TE.scene,
      at = now(),
      s = o.sum,
      own = o.keep && o.keep.rank < 2 ? o.keep : null; // it goes by itself and not by what it says, or in the next frame it would run away from where it has just been
    let q = own ? null : (o.keep && lines.get(o.keep)) || asked,
      d = 0;
    asked = null;
    if (s) {
      if (o.going) return lines.delete(s), 0;
      const large = V.small(s.size);
      s.y += d = place(c, s, x, y, text, large, !!o.strip, x - across(c, text, large) < V.hudW ? V.hudH + large : large);
      q = lines.get(s);
    } else if (!q && !o.going && z >= 22 && o.lift !== 0 && o !== spawn && c.globalAlpha > 0.3) {
      const m = c.getTransform(),
        k = m.a / V.dpr,
        half = (across(c, text, z) + (o.strip === 1 ? IN * z : 0)) * k;
      if (k > 0.2) lines.set(own || '~' + text, (q = { own, l: m.e / V.dpr + x * k - half, t: m.f / V.dpr + (y - z) * k, r: m.e / V.dpr + x * k + half, b: m.f / V.dpr + (y + z * 0.3) * k, no: 0 }));
    }
    if (own && !q) lines.delete(own);
    if (q) {
      const m = c.getTransform();
      Object.assign(q, { at, going: false, again: () => (c.setTransform(m), TE.cut.text(c, x, y + d, text, z, col, o)) });
    }
    return d;
  }
  // A sum on its way to the count: what it passes is in front of it, so that is laid on top once more, just there.
  function passes(c, x, y, text, z) {
    const half = across(c, text, z) + 4,
      [l, t, r, b] = [x - half, y - z * 0.8 - 3, x + half, y + z * 0.1 + 5];
    for (const q of [...lines.values(), ...frame.said]) {
      if (q.at !== frame.n || q.going || !q.again || r < q.l || l > q.r || b < q.t || t > q.b) continue;
      c.save();
      c.beginPath();
      c.rect(l, t, r - l, b - t);
      c.clip();
      q.again();
      c.restore();
    }
  }

  /* ---------- what somebody says ---------- */
  // It hangs over his head, or as near to it as there is room between what is written up there, how long your run is, and an open mouth. If there is none he holds his
  // tongue for a while, and then he has forgotten what it was. Two of them side by side: whoever began has had his say as soon as it can have been read.
  const READ = 0.9,
    WAITS = 2.5,
    LONG = 2.2, // whoever talks for longer than that has something to ask you (bets.js), and is heard
    UP = [0, -0.25, -0.5, -0.8, -1.1, 0.2],
    OVER = [0, 0.35, -0.35, 0.7, -0.7, 1, -1];
  let gaping = []; // who has stepped out in front of everybody (acts-a.js), so that his mouth is the one to look at
  const gape = q => on && gaping.push({ q, at: now() });
  // Where there is none of it. The last one is yours, eyes and all, and that is only kept clear if it can be.
  function mouths() {
    const V = TE.scene;
    gaping = gaping.filter(g => g.at >= frame.n - 1);
    const all = new Set(gaping.map(g => g.q));
    for (const g of V.tongues) if (!g.over && !g.q.hero && g.q.size > V.U * 0.3) all.add(g.q);
    return [[...all].map(q => face(q)), V.hero ? [face(V.hero, true)] : []];
  }
  function said(c, s, w, h, z, tail, k) {
    if (!on) return false;
    const V = TE.scene,
      m = c.getTransform(),
      x = m.e / V.dpr,
      y = m.f / V.dpr,
      q = clamp(k),
      size = 0.8 + q * 0.2, // that is how large scene.js has made it already
      at = now(),
      hit = (list, dx, dy, e) => list.some(o => x + dx + w / 2 > o[0] + e && x + dx - w / 2 < o[2] - e && y + dy + z * 0.6 > o[1] + e && y + dy - h < o[3] - e),
      others = [];
    for (const o of V.says) {
      if (o === s) break;
      if (o._at) others.push([o._at[0] - o._at[2] / 2, o._at[1] - o._at[3], o._at[0] + o._at[2] / 2, o._at[1], o]);
    }
    const [open, own] = V.egg ? [[], []] : mouths(),
      hard = V.egg ? [] : [...hud(), [0, 0, V.hudW, V.hudH], ...(frame.sign && frame.sign[4] >= at - 1 ? [frame.sign] : []), ...open, ...[...lines.values()].filter(q => !q.going && !q.soon && q.at >= at - 1).map(q => [q.l, q.t, q.r, q.b])],
      free = (dx, dy) => !hit(hard, dx, dy, 2) && !hit(others, dx, dy, 8);
    let off = s._off;
    if (!off || !free(...off)) {
      if (off && s.t > 0.1 && s.dur < LONG) s.dur = Math.min(s.dur, s.t + 0.14); // something large has come up, and he can tell
      else {
        const far = w / 2 - z * 0.9;
        let best = 1e9;
        off = null;
        for (const v of UP)
          for (const u of OVER) {
            const dx = u * (u > 0 ? Math.max(0, tail + far) : Math.max(0, far - tail)),
              dy = v * h,
              cost = Math.abs(dx) * 0.7 + Math.abs(dy) * (dy > 0 ? 2 : 1) + (hit(own, dx, dy, 2) ? h * 0.8 : 0);
            if (cost >= best || (dy && y + dy - h < 4) || (dx < 0 && x + dx - w / 2 < (V.phone ? 88 : 6)) || (dx > 0 && x + dx + w / 2 > V.W - (V.lane ? 48 : 6)) || !free(dx, dy)) continue;
            best = cost;
            off = [dx, dy];
          }
        if (!off) {
          s._at = s._off = null;
          for (const [, , , , o] of others.filter(o => hit([o], 0, 0, 8))) o.dur = Math.min(o.dur, Math.max(READ, o.t) + 0.2);
          if (s._since === undefined) s._since = V.t;
          if (V.t - s._since < WAITS) s.t = 0;
          else if (s.dur >= LONG) off = [0, 0];
          else s.t = s.dur;
          if (!off) return true;
        }
      }
    }
    s._off = off;
    s._at = [x + off[0], y + off[1], w, h];
    if (q > 0.02) {
      c.globalAlpha = 1;
      c.scale(1 / size, 1 / size);
      c.translate(...off);
      c.scale(q, q);
      const m = c.getTransform(),
        again = () => (c.setTransform(m), TE.hudpaper.bubble(c, { w, h, z, tail: tail - off[0], text: s.text, name: s.name }));
      again();
      frame.said.push({ l: x + off[0] - w / 2, t: y + off[1] - h, r: x + off[0] + w / 2, b: y + off[1] + z * 0.6, at, again });
    }
    return true;
  }
  // The strip with the holes, from the top of the ladder to the rim of the Moon.
  let shutAt = 0; // in the ending everything is put away, and since when. Less than 0: since when it has been coming back
  function strip(c, x0, y0, x1, y1) {
    if (!on) return false;
    const t = shutAt ? clamp((root.performance.now() - Math.abs(shutAt)) / (shutAt > 0 ? 1400 : 500)) : 1,
      out = shutAt > 0 ? t * t : 1 - t;
    if (out === 1 && shutAt) return true;
    c.save();
    if (out && shutAt) c.translate(out * 330, out * -40); // with the ladder
    TE.hudpaper.rope(c, x0, y0, x0 + (x1 - x0) * 0.3, Math.min(y0, y1) - Math.abs(x1 - x0) * 0.2, x1, y1);
    c.restore();
    return true;
  }
  // The Moon sits on the i of the title. Later on somebody has eaten her.
  const dot = eaten => (c, x, y, r) => {
    if (TE.sheets.draw(c, 'title.dot.moon', x, y, r * 2)) return void (eaten && TE.sheets.draw(c, 'title.dot.eaten', x, y, r * 2));
    c.save();
    c.translate(x, y);
    piece(c, round(r, 3), '#f3e4b2', EDGE, 1.5);
    c.restore();
  };
  // title(c, x, y, long): in the sky of the first evening. ground: where it is going to hang, [x, y, size of a letter]. In the ending eaten is true.
  function sign(c, x, y, long, o = {}) {
    if (!on) return false;
    const pale = o.at ? TE.cut.pale(TE.cut.ground, o.at[0], o.at[1], o.at[2], 'cream', long) : 0;
    TE.cut.title(c, x, y, long, { pale, moon: dot(o.eaten) });
    return true;
  }
  // And at the very end, under the two of you.
  function ending(c, see, W, H, r, Un) {
    if (!on) return false;
    const z = Math.min(Un * 0.135, W * 0.112);
    c.globalAlpha = see;
    sign(c, W / 2, H * 0.43 + r * 1.42 + z * 0.5, z * 5.93, { eaten: true });
    c.globalAlpha = 1;
    return true;
  }

  /* ---------- the Big Croak ---------- */
  // Its button. r: 0 to 1, how far he has got his breath back.
  function croak(c, r, id) {
    if (!on) return false;
    const ready = r === 1,
      f = TE.icons && TE.icons.UI && TE.icons.UI.croak;
    c.translate(36, 36);
    piece(c, round(33, 2), ready ? CREAM : DARK, ready ? EDGE : RIM, 3, 0.9);
    c.save();
    outline(c, round(ready ? 28.5 : 27, 7));
    c.fillStyle = ready ? '#2f6a6d' : '#1f4c56';
    c.fill();
    c.clip();
    // the shadow that the rim of the hole throws in
    c.fillStyle = 'rgba(6,18,24,.4)';
    c.beginPath();
    c.rect(-40, -40, 80, 80);
    round(ready ? 28.5 : 27, 7).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x - 1.6, y + 1.9));
    c.closePath();
    c.fill('evenodd');
    const full = ready ? 0.82 + Math.sin(root.performance.now() / 260) * 0.18 : r * 0.5;
    const frame = full > 0.6 ? 3 : full > 0.34 ? 2 : full > 0.14 ? 1 : 0;
    c.save();
    c.translate(0, [7, 6, 2, 0][frame]); // with nothing in his throat he sits lower
    const drawn = TE.paperIcons.lay(c, 'page.croak', { frame });
    c.restore();
    if (!drawn && f) f(c, full, 0);
    else if (!drawn) TE.toads.drawToad(c, id, 0, 26, 44, { puff: ready ? 1 : 0 }, 2);
    c.restore();
    if (!ready) {
      hoop(c, 31.8, 4.4, 1, 'rgba(6,18,24,.45)');
      if (r > 0.005) hoop(c, 31.8, 4.4, r, MINT);
    }
    return true;
  }
  // The letters of BREKEKEKEX lie beside the Moon, and she sleeps through it.
  const beside = q => {
    if (!on) return q;
    const g = TE.cut.ground,
      o = TE.cut.beside(q, g && g.moon),
      { x, y, z } = o,
      half = TE.scene.W * 0.5 < z * 3 ? TE.scene.W * 0.5 : z * 2.7;
    if (doc.querySelector('#pond.croaking')) lines.set('~croak', { l: x - half, t: y - z * 0.8, r: x + half, b: y + z * 1.32, no: 0, at: now(), going: false, again: null }); // nobody writes across it
    return o;
  };
  // One part of it, painted once: all the shadows are laid down first, and then all the letters.
  // second: he has said it before, so it is not the same piece of paper. at: where the whole line is going to be, and how long it is.
  function part(c, text, z, edge, second, [x, y, long]) {
    if (!on) return false;
    TE.cut.text(c, z * 0.3, z * 1.14, second ? [...text].map(TE.cut.other).join('') : text, z, 'cream', {
      align: 'left',
      pale: TE.cut.pale(TE.cut.ground, x, y, z, 'cream', long),
      only: edge ? 'shade' : 'face'
    });
    return true;
  }
  // It arrives too large, and beside her there is no room for that: whatever is one paper (x: its middle, half: how far it goes to either side) stays between the two sides of the pond.
  function inside(c, x, y, half) {
    if (!on) return;
    const w = TE.scene.W / 2 - 5,
      k = Math.min(1, w / half);
    c.translate(clamp(x, 5 + half * k, 5 + w * 2 - half * k), y);
    c.scale(k, k);
    c.translate(-x, -y);
  }
  // What it is that you have licked, and how far away. It is unfolded, and at the end it is torn in two and both halves drop. t: since it came, gone: since it went.
  // Where it stands and how large it is is said in moments.js (drawGlass), and here once more, in the same words.
  const RIP = 0.3;
  function told(c, t, gone, L, top, sentence, width) {
    if (!on) return false;
    const { W, H, U } = TE.scene;
    if (t <= 0 || gone >= RIP) return true;
    let z = TE.scene.small(clamp(U * 0.056, 20, 46)),
      ty = top + z * 0.7,
      words,
      s;
    const room = W - (W > 640 ? 26 : ty + z * 1.4 > H - 100 ? 190 : 100),
      fit = () => {
        words = sentence(c, L.mark.name, z, room);
        s = Math.min(1, ...words.map(q => room / width(c, q, z)));
      },
      foot = () => top + z * 1.75 + (words.length - 1) * z * s;
    fit();
    // It must not lie across your eyes: then it goes further up, over the rim of the picture, and two lines are written smaller as well. That is asked once, or it would go up and down as you breathe.
    if (!L._up || L._up[2] !== U) {
      const h = TE.scene.hero,
        eyes = TE.toads.at(h, 'eyes', { ...TE.scene.where(h), size: h.size }),
        above = Math.min(...eyes.map(e => e.y - (e.ry || e.rx))) - 4,
        k = words.length > 1 && foot() > above ? Math.max(0.76, 18 / z) : 1;
      L._up = [k, above, U];
    }
    if (L._up[0] < 1) {
      z *= L._up[0];
      fit();
    }
    ty = top + z * 0.7 - clamp(foot() - L._up[1], 0, z * 3);
    const mid = ty + ((words.length - 1) * z * s) / 2,
      open = clamp(t / 0.13),
      write = () => {
        words.forEach((q, i) => word(c, L.x, ty + i * z * s, q, z * s, '#fff6d6', { strip: 2 })); // your tongue may be behind it
        const far = TE.scene.words ? Math.max(11, z * 0.62) : z * 0.62;
        word(c, L.x, ty + (words.length - 1) * z * s + (TE.scene.words ? far * 1.3 : z * 0.76), TE.dist(L.mark.m), far, '#fff6d6', { strip: 2 });
      };
    c.globalAlpha = 1;
    if (gone <= 0 || TE.scene.calm) {
      if (gone > 0.06) return true;
      c.translate(0, mid);
      c.scale(1, TE.scene.calm ? 1 : open < 0.7 ? 0.1 + open * 1.4 : 1.08 - (open - 0.7) * 0.27);
      c.translate(0, -mid);
      write();
      return true;
    }
    const k = gone / RIP,
      far = W + 40;
    for (const d of [-1, 1]) {
      c.save();
      // down it goes, and round, and further and further apart
      c.translate(L.x + d * z * (0.2 + 3.4 * k), mid + z * (7 * k * k - 0.9 * k));
      c.rotate(d * (0.05 + 0.75 * k * k));
      c.scale(1 - 0.5 * k * k, 1 - 0.75 * k * k);
      c.translate(-L.x, -mid);
      c.beginPath();
      c.moveTo(L.x + d * far, mid - z * 4);
      [-4, -0.9, -0.45, 0.05, 0.4, 0.95, 1.4, 4].forEach((v, i) => c.lineTo(L.x + z * (i % 2 ? 0.13 : -0.12) + z * 0.2 * v * 0.4, mid + z * v));
      c.lineTo(L.x + d * far, mid + z * 4);
      c.clip();
      write();
      c.restore();
    }
    return true;
  }
  // What flies off to the count stays of the paper it began with. sum: it waits before it goes (moments.js). going: it has gone.
  function once(o, x, y, z, col) {
    if (!on) return undefined;
    if (o._pale === undefined) o._pale = TE.cut.pale(TE.cut.ground, x, y, z, col, z * 3.5);
    const was = o._was,
      waits = o.wait !== undefined;
    o._was = [x, y];
    // a small one is lost among hats and toads, so it lies on a strip
    return { pale: o._pale, strip: waits && TE.scene.words ? 1 : undefined, sum: waits ? o : undefined, going: waits ? o.t > o.wait : !!was && Math.hypot(x - was[0], y - was[1]) > z * 0.1 };
  }
  // They leave by getting smaller.
  function leave(c, fade) {
    if (!on || fade >= 1) return;
    const k = 1 - (1 - fade) ** 2;
    c.globalAlpha = 1;
    c.scale(k, k);
  }

  /* ---------- the page ---------- */
  // The dot of the i in flies is a fly. (The word is still flies for whoever has it read out.)
  function unit(n, text) {
    if (on && /ies$/.test(text)) n.innerHTML = text.replace(/i(?=es$)/, '<b class="fly">i</b>');
  }
  // The narrator's strip is cut to his sentence. When it goes over two lines the browser would leave it as wide as there is room.
  if (on) {
    const v = doc.getElementById('voice'),
      climb = doc.getElementById('climb'),
      snug = v => {
        v.style.width = '';
        const r = doc.createRange(),
          k = root.getComputedStyle(v),
          z = parseFloat(k.fontSize) || 17;
        r.selectNodeContents(v);
        const b = r.getBoundingClientRect(),
          s = (v.offsetWidth && v.getBoundingClientRect().width / v.offsetWidth) || 1;
        if (b.height / s > z * 1.8) v.style.width = Math.ceil(b.width / s + 1 + parseFloat(k.paddingLeft) + parseFloat(k.paddingRight)) + 'px';
      };
    const voice = () => snug(v),
      both = () => (voice(), names());
    // and so is the name of what is next
    names = () => {
      const { W, slips, cv } = TE.scene;
      for (const b of climb.querySelectorAll('.next b')) {
        const r = b.parentNode.getBoundingClientRect(),
          low = hangs && slips && slips.h > (r.top + r.bottom) / 2 - cv.getBoundingClientRect().top - 34; // they come down that far
        b.style.maxWidth = (low ? Math.max(W - slips.w - 66, 84) : hangs && doc.querySelector('#buffs > li:nth-child(2)') ? 150 : W - 80) + 'px';
        snug(b);
      }
    };
    new root.MutationObserver(voice).observe(v, { childList: true });
    new root.MutationObserver(() => names()).observe(climb, { childList: true, subtree: true });
    // At the start of the ending the bank is put away. Its place in the grid gets narrower and narrower (style.css), but it is a board and stays as wide as it was.
    const game = doc.getElementById('game'),
      bank = doc.getElementById('bank');
    let away = false;
    new root.MutationObserver(() => {
      if (away === (away = game.classList.contains('hushed'))) return;
      shutAt = root.performance.now() * (away ? 1 : -1);
      const w = bank.offsetWidth,
        h = bank.offsetHeight,
        side = w < game.offsetWidth;
      for (const [k, v] of Object.entries({ w, h, x: side ? 78 : 0, y: side ? 0 : 26 }))
        away && w && h ? game.style.setProperty('--shut-' + k, v + 'px') : game.style.removeProperty('--shut-' + k);
    }).observe(game, { attributes: true, attributeFilter: ['class'] });
    root.addEventListener('resize', both);
    if (doc.fonts) doc.fonts.ready.then(both);
  }
  // Between the eggs: strands of jelly, laid flat. list: [x0, y0, x1, y1, how wide, are they yours].
  function strand(c, x0, y0, x1, y1, w, mine) {
    if (!on) return false;
    const l = Math.hypot(x1 - x0, y1 - y0) || 1,
      nx = -(y1 - y0) / l,
      ny = (x1 - x0) / l,
      n = Math.round(x0 * 7 + y1 * 3) % 5,
      // thick where it hangs on to an egg and thin half way, and not quite straight
      side = s =>
        [0, 0.2, 0.42, 0.6, 0.8, 1].map((t, i) => {
          const k = (w / 2) * (0.62 + 0.5 * Math.abs(t - 0.5) * 2 + 0.07 * Math.sin(i * 2.3 + n + s)),
            b = Math.sin(t * Math.PI) * w * 0.22 * (n > 2 ? 1 : -1);
          return [x0 + (x1 - x0) * t + nx * (k * s + b), y0 + (y1 - y0) * t + ny * (k * s + b)];
        }),
      p = side(1).concat(side(-1).reverse());
    c.fillStyle = 'rgba(4,20,22,.35)';
    outline(c, p, -1.4, 1.6);
    c.fill();
    c.fillStyle = mine ? '#7fae98' : '#2f6a66';
    outline(c, p, 0.6, -0.7);
    c.fill();
    c.fillStyle = mine ? '#5f9582' : '#27595a';
    outline(c, p);
    c.fill();
    return true;
  }
  // The sky of a postcard, in sheets: by day, or out where there is none.
  function sky(c, W, H, space) {
    if (!on) return;
    const S = space ? ['#10262e', '#16353f', '#1f4c56', '#2f6a6d'] : ['#5a938a', '#8fb79c', '#c9cf9f', '#efdfae'];
    c.fillStyle = S[0];
    c.fillRect(0, 0, W, H);
    [
      [0.3, 0.36, 0.28, 0.4],
      [0.58, 0.52, 0.62, 0.55],
      [0.8, 0.86, 0.78, 0.84]
    ].forEach((q, i) => {
      const p = [[-4, H + 4], ...q.map((y, k) => [(W * k) / 3 + (k === 3 ? 4 : k ? (i - 1) * 9 : -4), H * y]), [W + 4, H + 4]];
      c.fillStyle = 'rgba(6,18,24,.22)';
      outline(c, p, -2, -1.6);
      c.fill();
      c.fillStyle = space ? '#3d7678' : EDGE;
      outline(c, p, 0.4, -0.9);
      c.fill();
      c.fillStyle = S[i + 1];
      outline(c, p);
      c.fill();
    });
    if (!space) return;
    c.fillStyle = CREAM; // six snips
    for (const [x, y, r] of [
      [0.1, 0.14, 1.5],
      [0.27, 0.07, 1],
      [0.44, 0.2, 1.3],
      [0.7, 0.1, 1],
      [0.9, 0.24, 1.5],
      [0.18, 0.42, 1]
    ]) {
      outline(
        c,
        [
          [0, -r],
          [r, 0.2 * r],
          [-0.2 * r, r],
          [-r, -0.1 * r]
        ],
        W * x,
        H * y
      );
      c.fill();
    }
  }
  // The stamp a toad licks: thirty-two bites along its rim, and in the middle himself, by night.
  function rim(c, dx, dy) {
    const [l, t, r, b] = [4 + dx, 4 + dy, 52 + dx, 62 + dy];
    c.beginPath();
    c.moveTo(l, t);
    for (let i = 1; i < 8; i++) c.arc(l + i * 6, t, 1.9, Math.PI, 0, true);
    c.lineTo(r, t);
    for (let i = 1; i < 9; i++) c.arc(r, t + i * 6.45, 1.9, -TAU / 4, TAU / 4, true);
    c.lineTo(r, b);
    for (let i = 7; i > 0; i--) c.arc(l + i * 6, b, 1.9, 0, Math.PI, true);
    c.lineTo(l, b);
    for (let i = 8; i > 0; i--) c.arc(l, t + i * 6.45, 1.9, TAU / 4, -TAU / 4, true);
    c.closePath();
  }
  function stamp(c, id) {
    if (!on) return false;
    for (const [x, y, col] of [
      [-1.7, 1.9, SHADE],
      [0.6, -0.7, '#fffbe9'],
      [0, 0, '#efe3bd']
    ]) {
      rim(c, x, y);
      c.fillStyle = col;
      c.fill();
    }
    const window = [
      [9, 9.4],
      [28, 8.6],
      [47.3, 9.2],
      [46.7, 34],
      [47.2, 56.8],
      [26, 57.3],
      [8.8, 56.6],
      [9.4, 30]
    ];
    c.save();
    outline(c, window);
    c.clip();
    c.fillStyle = '#1f4c56';
    c.fillRect(0, 0, 60, 70);
    c.fillStyle = '#2f6a6d';
    outline(c, round(15, 4, 38, 20));
    c.fill();
    c.translate(39, 19);
    piece(c, round(7.4, 1), '#f3e4b2', EDGE, 1.4);
    c.translate(-39, -19);
    TE.toads.drawToad(c, id, 28, 60, 34 * Math.min(1.1, 1.05 / Math.sqrt(TE.toads.LOOKS[id].scale)), { look: { x: 0.4, y: -0.6 } }, 2);
    c.restore();
    c.fillStyle = CREAM;
    c.font = '400 9px "Bagel Fat One","Baloo 2",sans-serif';
    c.textAlign = 'left';
    c.fillText('1 fly', 11.5, 18.4);
    return true;
  }

  /* ---------- the font ---------- */
  // Ours, under the name of the old one, so nobody else has to know. It is put there from here and not in css/paper.css, because the old look reads that file too.
  const FONT =
    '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';
  if (on && root.FontFace && doc.fonts) {
    try {
      const f = new root.FontFace('Bagel Fat One', `url(data:font/woff2;base64,${FONT})`, { weight: '400', display: 'block' });
      doc.fonts.add(f);
      f.load().catch(() => {});
    } catch (e) {}
    // and the grain that large letters have: the same picture as on the page
    const m = /url\((.*)\)/.exec(root.getComputedStyle(html).getPropertyValue('--p-letters')),
      img = new root.Image();
    img.onload = () => (TE.cut.paper = img);
    if (m) img.src = m[1].replace(/^["']|["']$/g, '');
    root.setTimeout(() => TE.sheets.any && TE.sheets.want('letters'), 5000); // the Moon on the i of the title
  }

  TE.paperPage = {
    on,
    piece,
    round,
    dial,
    ground,
    hour,
    pop,
    word,
    bubble: said,
    rope: strip,
    title: sign,
    ending,
    croak,
    beside,
    part,
    once,
    aside,
    clear,
    bound,
    aloud,
    hang,
    hold,
    gape,
    told,
    inside,
    spawn,
    leave,
    unit,
    strand,
    sky,
    stamp
  };
})(typeof window !== 'undefined' ? window : globalThis);
