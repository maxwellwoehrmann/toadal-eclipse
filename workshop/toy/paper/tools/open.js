// opens the page's code in a browser with its inside laid bare: const { run } = require('./open.js')
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const PAGE = process.env.PAGE || 'page';
exports.R = R; exports.PAGE = PAGE;
exports.code = () => fs.readFileSync(path.join(R, PAGE, 'paper.js'), 'utf8').replace('/* TEST */', 'window.IN = { SHEETS, cut, lay, toad, tongue, clamp, lerp, smooth, HOME, measure, blind, level, YOU, D, pond }; try { window.IN2 = eval("({ " + (window.WANT || "") + " })"); } catch (e) { window.IN2e = e.message; }\n/* TEST */');
exports.open = async (o = {}) => { const b = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--no-proxy-server', '--disable-component-update', '--disable-background-networking'] }), x = await b.newContext({ viewport: o.view || { width: 800, height: 600 }, deviceScaleFactor: o.dpr || 1 }), p = await x.newPage(); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n').slice(0, 5).join(' | '))); p.on('console', m => console.log(m.text()));
  await p.setContent('<!doctype html><style>body{margin:0}canvas{display:block}</style><body></body>'); if (o.want) await p.evaluate(w => { window.WANT = w; }, o.want);
  await p.addScriptTag({ content: exports.code() + '\n//# sourceURL=paper.js' });
  const pics = {}; for (const f of fs.readdirSync(path.join(R, PAGE, 'sheets'))) if (f.endsWith('.webp')) pics[f.replace('.webp', '')] = 'data:image/webp;base64,' + fs.readFileSync(path.join(R, PAGE, 'sheets', f)).toString('base64');
  await p.evaluate(async pics => { window.PIC = {}; for (const n in pics) { const i = new Image(); i.src = pics[n]; await i.decode(); PIC[n] = i; } window.fill = w => { for (const n in PIC) { const [g, s] = n.split('-'); (w.pics[s] ||= {})[g] = PIC[n]; } }; }, pics);
  return { b, p }; };
exports.save = (file, url) => fs.writeFileSync(path.join(R, file), Buffer.from(url.split(',')[1], 'base64'));
