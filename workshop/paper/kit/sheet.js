/* SHEET: how does it look?
     node sheet.js cow,house,fly.arms@green out.png          every thing at 34, 68 and 200 px, on the pond by evening, in daylight, and on the paper of the shop
     node sheet.js 'fly.*' out.png --with my.js              names with a star; --with loads more files (things/*.js are loaded anyway)
     --sizes 34,68,200   --on evening,day,lamp,night,black (black: only its shape)   --rows 6 (things on one page; more of them go to out-2.png ..)   --dpr 2 (as a telephone shows it)   --check (what the rules can count)
   On the paper of the shop the small ones are shown twice: bare, and above that on their card (the thing 'card'), as they lie in the shop.
   One px of the picture is one css px, so what one sees is what somebody with an ordinary screen sees. Always put two approved things beside your own */
const start = require('./host'), fs = require('fs'), t0 = Date.now();
const args = process.argv.slice(2), opt = {}, free = []; for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : 1; else free.push(args[i]); }
(async () => {
  const { KIT } = await start(opt.with ? String(opt.with).split(',') : []), N = start.N, out = free.length > 1 && /\.(png|webp|jpg)$/.test(free[free.length - 1]) ? free.pop() : 'sheet.png';
  const ids = start.names(KIT, free.join(',')), sizes = String(opt.sizes || '34,68,200').split(',').map(Number), on = String(opt.on || 'evening,day,lamp').split(','), rows = +(opt.rows || 6), dpr = +(opt.dpr || 1), big = Math.max(...sizes), gap = 20;
  if (!ids.length) { console.log('nothing by that name. There is: ' + Object.keys(KIT.THINGS).join(' ')); process.exit(1); }
  const cw = sizes.reduce((a, s) => a + s * 1.06 + gap, gap), ch = big * 1.1 + 2 * gap, bar = 20, pages = Math.ceil(ids.length / rows), files = [];
  for (let p = 0; p < pages; p++) { const list = ids.slice(p * rows, (p + 1) * rows), c = N.createCanvas(Math.ceil(on.length * cw * dpr), Math.ceil(list.length * (ch + bar) * dpr)), g = c.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#0c181b'; g.fillRect(0, 0, 9999, 99999);
    list.forEach((id, j) => { const y = j * (ch + bar); g.fillStyle = '#efdfae'; g.font = '13px "DejaVu Sans", "Liberation Sans", Arial, sans-serif'; g.fillText(id, 8, y + 14);
      on.forEach((light, i) => { const x = i * cw; KIT.ground(g, x, y + bar, cw, ch, light); let u = x + gap;
        for (const s of sizes) { try { const q = KIT.sprite(id, { px: s, dpr, light }), b = KIT.box(id), w = (b[2] - b[0]) * q.k / dpr, h = (b[3] - b[1]) * q.k / dpr, ox = u + (s - w) / 2 - b[0] * q.k / dpr, oy = y + bar + gap + big - h - (big - h) * (s === big ? 0.5 : 0.12) - b[1] * q.k / dpr; g.drawImage(q.canvas, Math.round(ox * dpr - q.ax) / dpr, Math.round(oy * dpr - q.ay) / dpr, q.w / dpr, q.h / dpr);
            if (light === 'lamp' && s < 90) { const v = y + bar + gap, C = KIT.sprite('card@' + (1 + (j + sizes.indexOf(s)) % 4), { px: s * 1.28, dpr, light: 'lamp' }), E = KIT.sprite(id, { px: s, dpr, light: 'evening' }), m = [u + s / 2, v + s * 0.62]; g.drawImage(C.canvas, Math.round(m[0] * dpr - C.ax) / dpr, Math.round(m[1] * dpr - C.ay) / dpr, C.w / dpr, C.h / dpr); g.drawImage(E.canvas, Math.round((m[0] - (b[0] + b[2]) / 2 * E.k / dpr) * dpr - E.ax) / dpr, Math.round((m[1] - (b[1] + b[3]) / 2 * E.k / dpr) * dpr - E.ay) / dpr, E.w / dpr, E.h / dpr); } }
          catch (e) { if (!i && s === sizes[0]) console.log('! ' + id + ': ' + e.message.split('\n')[0] + ' ' + ((e.stack || '').split('\n')[1] || '').trim()); } u += s * 1.06 + gap; } }); });
    const f = p ? out.replace(/(\.\w+)$/, '-' + (p + 1) + '$1') : out; start.png(c, f); files.push(f); }
  if (opt.check) for (const id of ids) console.log(start.check(KIT, id));
  console.log(ids.length + ' things, ' + files.join(' ') + ', ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
})().catch(e => { console.log('FAIL', e.stack.split('\n').slice(0, 4).join('\n')); process.exit(1); });
