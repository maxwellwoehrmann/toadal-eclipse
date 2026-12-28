/* Does everybody still have what somebody else asks them for? Every TE.somebody.something in js/ is looked up in the running game. Two branches that
   each work alone can go wrong together: one takes a list away, the other starts to use it, and it only shows when somebody presses there.
     node workshop/paper/names.js <folder> */
require('../kit/awake');
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), dir = path.resolve(process.argv[2] || '.');
(async () => { const asked = {}; for (const f of fs.readdirSync(path.join(dir, 'js'))) { const s = fs.readFileSync(path.join(dir, 'js', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''); if (f === 'sheet-table.js') continue; for (const m of s.matchAll(/\bTE\.(\w+)\.(\w+)\b(?!\s*=[^=])(\?\.|\s*&&|\s*\?[^?.]|\s*\|\|)?/g)) (asked[m[1] + '.' + m[2]] = asked[m[1] + '.' + m[2]] || new Set()).add(f + (m[3] ? ' (asks first)' : '')); }
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(dir, 'index.html')); await p.waitForFunction(() => window.TE && TE.game && TE.scene.cv); await p.waitForTimeout(1500);
  const gone = await p.evaluate(l => l.filter(k => { const [a, z] = k.split('.'); return !TE[a] || (TE[a][z] === undefined && !(z in TE[a])); }), Object.keys(asked)); await b.close();
  for (const k of gone) console.log('TE.' + k, ' in', [...asked[k]].join(', ')); console.log(Object.keys(asked).length + ' names asked for, ' + gone.length + ' not there'); })();
