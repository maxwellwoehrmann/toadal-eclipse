#!/usr/bin/env python3
"""Makes a copy of the game (default: wt-first, commit 57ed0a5) in which everything loud is written with the cut letters, and page/letters.patch, the lines that had to change.
   python3 letters-tools/game.py [folder of the game] [folder to put the copy into]"""
import os, shutil, subprocess, sys
S = '/tmp/claude-0/s/994539699558/scratchpad/'; P = S + 'paper/'
src = sys.argv[1] if len(sys.argv) > 1 else S + 'wt-first'; out = sys.argv[2] if len(sys.argv) > 2 else P + 'tmp/letters/game'
for d in ('a', 'b'):
    shutil.rmtree(f'{out}/{d}', ignore_errors=True); os.makedirs(f'{out}/{d}')
    for n in ('index.html', 'css', 'js'): (shutil.copytree if os.path.isdir(f'{src}/{n}') else shutil.copy)(f'{src}/{n}', f'{out}/{d}/{n}')
b = out + '/b/'
def edit(f, *pairs):
    s = open(b + f, encoding='utf-8').read()
    for old, new in pairs:
        if s.count(old) != 1: raise SystemExit(f'{f}: {s.count(old)} times: {old[:80]!r}')
        s = s.replace(old, new)
    open(b + f, 'w', encoding='utf-8').write(s)

edit('index.html',
  ('family=Bagel+Fat+One&family=Baloo+2', 'family=Baloo+2'),
  ('<link rel="stylesheet" href="css/style.css">\n', '<link rel="stylesheet" href="css/style.css">\n<link rel="stylesheet" href="css/letters-font.css">\n<link rel="stylesheet" href="css/letters.css">\n'),
  ('<script src="js/audio.js"></script>\n', '<script src="js/letters-canvas.js"></script>\n<script src="js/audio.js"></script>\n'))

# every number and word in the air: one line instead of pop1(); what lies behind it, once a frame; and nothing gets paler
edit('js/scene.js',
  ("""      TE.light.set(B.light(), lit, S.air.rain, S.air.after);
""", """      TE.light.set(B.light(), lit, S.air.rain, S.air.after);
      TE.cut.ground = { light: B.light(), W, H, hz: S.hz * H, moon: S.moon.gone ? null : [S.moon.x * W, S.moon.y * H, S.moon.r * Math.min(W, H * 1.15)] };
"""),
  ("""        z = p.size * (k < 0.12 ? 0.6 + (k / 0.12) * 0.5 : 1.1 - Math.min(0.1, (k - 0.12) * 0.5));
      c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      pop1(c, p.x + p.dx, p.y + p.dy, p.text, z, p.col, 0.24, p.weight);
    }
    c.globalAlpha = 1;
""", """        z = p.size * TE.cut.size(k);
      TE.cut.text(c, p.x + p.dx, p.y + p.dy, p.text, z, p.col, { keep: p });
    }
"""),
  ("""if (f.ate >= 1) pop1(c, f.x,""", """if (f.ate >= 1) TE.cut.text(c, f.x,"""),
  ("""    text: pop1,
""", """    text: TE.cut.text,
"""))
s = open(b + 'js/scene.js', encoding='utf-8').read(); i = s.index('  function pop1('); j = s.index('\n  }\n', i) + 5; open(b + 'js/scene.js', 'w', encoding='utf-8').write(s[:i] + s[j:])

# the Big Croak: beside the Moon, all of one paper, first the shadows and then the letters
edit('js/powers.js',
  ("""  const FONT = '"Bagel Fat One","Baloo 2",sans-serif';
""", ""),
  ("""    return { z: clear ? beside : room(top), x: W / 2, y: Math.max(top + (clear ? beside : room(top)) * 0.8, H * 0.2) };
""", """    const z = clear ? beside : room(top),
      m = V.moon;
    return TE.cut.beside({ z, x: W / 2, y: Math.max(top + z * 0.8, H * 0.2) }, m.gone ? null : [m.x * W, m.y * H, m.r * Math.min(W, H * 1.15)]);
"""),
  ("""    const { z } = layout(),
      d = V.dpr,
      probe = V.c;
    probe.save();
    probe.font = `${z}px ${FONT}`;
    const wide = probe.measureText(parts.join('')).width;
""", """    const { z, x, y } = layout(),
      d = V.dpr,
      probe = V.c,
      many = t => TE.cut.width(probe, t, z);
    probe.save();
    const wide = many(parts.join('')),
      pale = TE.cut.pale(TE.cut.ground, x, y + (two ? z * 1.17 : 0), z, 'cream', wide);
"""),
  ("""        x0 = probe.measureText(before + (p === text ? '' : ' ')).width,
        w = probe.measureText(text).width,
""", """        x0 = many(before + (p === text ? '' : ' ')),
        w = many(text),
        again = two ? i > 1 : i === 2, // what is said a second time is cut a second time
"""),
  ("""          c.font = `${z}px ${FONT}`;
          c.lineJoin = 'round';
          c.lineWidth = z * 0.27;
          c.strokeStyle = INK;
          c.fillStyle = CREAM;
          c[edge ? 'strokeText' : 'fillText'](text, z * 0.3, z * 1.14);
""", """          TE.cut.text(c, z * 0.3, z * 1.14, again ? [...text].map(TE.cut.other).join('') : text, z, 'cream', { align: 'left', pale, only: edge ? 'shade' : 'face' });
"""),
  ("""        c.globalAlpha = fade * clamp(t0 / (V.calm ? 0.12 : 0.03), 0, 1);
""", ""),
  ("""        c.scale(s * (1 + k * 0.14), s * (1 + k * 0.14));
""", """        const all = s * (1 + k * 0.14) * (1 - (1 - fade) ** 2); // it leaves by getting smaller, for one cannot see through paper
        c.scale(all, all);
"""),
  ("""      { x, y } = layout(),
      z = one.z,
      t = C.t - OUT,""", """      { x, y, sum } = layout(),
      z = one.z,
      t = C.t - OUT,"""),
  ("""    C.sumAt = [x, y + z * 2.5, z * 1.14];""", """    C.sumAt = [x, sum, z * 1.14];"""),
  ("""    V.text(c, x, y, '+' + TE.fmt(Math.max(1, Math.floor(C.n * C.shown))), z, GOLD);""", """    V.text(c, x, y, '+' + TE.fmt(Math.max(1, Math.floor(C.n * C.shown))), z, GOLD, { pale: (C.pale = C.pale === undefined ? TE.cut.pale(TE.cut.ground, x, y, z, GOLD, z * 3.5) : C.pale) });"""))

# what slams in or flies away makes up its mind once: keep, or pale from the place where it was won
edit('js/arrivals.js',
  ("""s.word, z * k, '#ffe27a');""", """s.word, z * k, '#ffe27a', { keep: s });"""),
  ("""V.text(c, x, w.y, text, z * k, '#d6f7c0');""", """V.text(c, x, w.y, text, z * k, '#d6f7c0', { keep: w });"""))
edit('js/moments.js',
  ("""    V.text(c, x, y, s.text, s.size * z * lerp(1, 0.42, e), s.col);
""", """    if (s.pale === undefined) s.pale = TE.cut.pale(TE.cut.ground, x, y, s.size, s.col, s.size * s.text.length * 0.5);
    V.text(c, x, y, s.text, s.size * z * lerp(1, 0.42, e), s.col, { pale: s.pale });
"""))

# the title, the first time. The dot of the i is a picture (title.dot.moon)
s = open(b + 'js/chase.js', encoding='utf-8').read(); i = s.index('  // The letters of the Big Croak (powers.js): all the outlines first'); j = s.index("  let sign = { key: '', cv: null };"); open(b + 'js/chase.js', 'w', encoding='utf-8').write(s[:i] + s[j:])
edit('js/chase.js',
  ("""C.text, z * k, CREAM);""", """C.text, z * k, CREAM, { keep: C });"""),
  ("""      letters(k, text, z);
""", """      const y = top + Math.max(room, z * 1.2) / 2;
      TE.cut.title(k, 0, z * 0.36, z * em, { pale: TE.cut.pale(TE.cut.ground, side / 2, y, z, 'cream', z * em), moon: (c, x, y, r) => TE.sheets.stamp(c, 'title.dot.moon', x, y, { size: r * 2 }) });
"""))
edit('js/finale.js',
  ("""      c.textAlign = 'center';
      c.fillStyle = '#fff6d6';
      const s = Math.min(Un * 0.135, W * 0.112);
      c.font = `${s}px "Bagel Fat One","Baloo 2",sans-serif`;
      c.fillText('Toadal Eclipse', W / 2, H * 0.43 + r * 1.42 + s * 0.5);
""", """      const s = Math.min(Un * 0.135, W * 0.112),
        dot = id => (c, x, y, r) => TE.sheets.stamp(c, id, x, y, { size: r * 2 });
      TE.cut.title(c, W / 2, H * 0.43 + r * 1.42 + s * 0.5, s * 5.93, { pale: 0, moon: (...a) => (dot('title.dot.moon')(...a), dot('title.dot.eaten')(...a)) }); // somebody has eaten her
"""))

# the count: ink by day, and a fly for the dot of the i
edit('js/ui.js',
  ("""    flag($('#rate'), 'up', more > D.income * 0.02);
""", """    flag($('#rate'), 'up', more > D.income * 0.02);
    flag($('#hud'), 'ink', TE.cut.ink(TE.scene.bg.light().sky[0]));
    flag($('#btnStretch'), 'ink', TE.cut.ink(TE.scene.bg.light().water[2]));
"""),
  ("""      set($('#unit'), u);
""", """      set($('#unit'), u);
      if (n !== 1) $('#unit').innerHTML = u.replace(/i(?=es$)/, '<b class="fly">i</b>');
"""))
diff = subprocess.run(['diff', '-ru', 'a', 'b'], cwd=out, capture_output=True, text=True).stdout
for n in ('letters-font.css', 'letters.css'): shutil.copy(P + 'page/' + n, b + 'css/' + n)
shutil.copy(P + 'page/letters-canvas.js', b + 'js/letters-canvas.js')
for n in ('letters-paper.webp', 'letters-1.webp', 'letters-2.webp', 'letters.json'): os.makedirs(b + 'sheets', exist_ok=True); shutil.copy(P + 'out/' + n, b + 'sheets/' + n)
head = """The lines of the game that have to change for the cut letters. Made against commit 57ed0a5 by letters-tools/game.py and tried in the running game, on a telephone and a wide page.
Besides them: css/letters-font.css, css/letters.css and js/letters-canvas.js are copied from paper/page/; TE.cut.paper is set once to the picture sheets/letters-paper.webp;
TE.sheets.stamp stands for whatever lays a baked picture (title.dot.moon, title.dot.eaten from out/letters-*.webp).

"""
import re
diff = re.sub(r'^(---|\+\+\+) (\S+)\t.*$', r'\1 \2', diff, flags=re.M); open(P + 'page/letters.patch', 'w', encoding='utf-8').write(head + diff); print('page/letters.patch:', diff.count('\n+') - diff.count('\n+++'), 'lines in,', diff.count('\n-') - diff.count('\n---'), 'lines out')
