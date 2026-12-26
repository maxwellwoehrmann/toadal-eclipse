// node tools/stills.js out.png [k] [mode]      the tongue at rest in many directions. mode: fly, or how far the bare end hangs behind
const O = require('./open.js'); (async () => { const [, , out = 'look/stills.png', k = 1, mode = 'fly', set] = process.argv; const { b, p } = await O.open();
  const url = await p.evaluate(([k, mode, set]) => { const { toad, tongue, cut, SHEETS, lay } = IN, u = 1.265, dpr = 2, cw = 360, ch = 470;
    const T = set ? JSON.parse(set) : [[30, -255], [-40, -250], [110, -300], [-120, -280], [150, -200], [-150, -190], [130, -110], [-135, -100], [120, -30], [-115, -10], [20, 20], [0, -160]], cols = 6, rows = Math.ceil(T.length / cols), cv = document.createElement('canvas'); cv.width = cols * cw * dpr; cv.height = rows * ch * dpr; const c = cv.getContext('2d'); c.fillStyle = '#28606a'; c.fillRect(0, 0, cv.width, cv.height);
    const you = cut('you', PIC['you-small'], 'small', 1), fl = cut('flies', PIC['flies-small'], 'small', 1); you.u = u * 2; const him = toad(you);
    T.forEach(([tx, ty], i) => { const x = Math.round((i % cols + .5) * cw), y = Math.floor(i / cols) * ch + ch - 62, pose = { open: 1, look: { x: 0, y: 0 } }; c.save(); c.beginPath(); c.rect((i % cols) * cw * dpr, Math.floor(i / cols) * ch * dpr, cw * dpr - 6, ch * dpr - 6); c.clip(); c.scale(dpr, dpr);
      him.draw(c, x, y, u * 100, pose);
      const path = tongue.path({ x, y }, { x: x + tx * u, y: y + ty * u }, u * 100, { fly: 74 });
      const fly = (c, X, Y, z, a, f) => { c.save(); c.translate(X, Y); c.rotate(a); c.scale(f * z / 2, z / 2); lay(c, fl, 'caughtB', 0, 0); c.restore(); };
      tongue.draw(c, path, k, { rim: SHEETS.about.head5.rim, lip: (a, b) => him.lip(c, x, y, u * 100, pose, a, b), ...(mode === 'fly' ? { fly } : { lag: +mode }) });
      c.restore(); c.fillStyle = '#fff'; c.font = '20px Arial'; c.fillText(path.way + ' ' + tx + ',' + ty, (i % cols) * cw * dpr + 12, Math.floor(i / cols) * ch * dpr + 26); });
    return cv.toDataURL('image/png'); }, [+k, mode, set]);
  O.save(out, url); await b.close(); })();
