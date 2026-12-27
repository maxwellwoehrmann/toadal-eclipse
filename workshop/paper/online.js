/* The paper edition as it goes online: the same game in fewer files. A page on claude.ai may hold 512 of them, and the edition has more.
     node workshop/paper/online.js <edition> <folder>
   Scripts that follow each other in index.html are joined, in the same order, into a few (js/1-pictures.js ..), and two sheets with the same dots become one.
   Prints how many files there are, and says no if the game has changed so that this would not hold any more. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [from, to] = process.argv.slice(2).map(p => path.resolve(p));
if (!to || from === to) { console.log('node workshop/paper/online.js <edition> <folder>'); process.exit(1); }
const PARTS = [['1-pictures', 'backdrop'], ['2-rules', 'core'], ['3-things', 'sounds'], ['4-pond', 'crowd'], ['5-answers', 'answers-hats'], ['6-page', 'page'], ['7-guests', 'band'], ['8-main', 'main']]; // name, and the last script in it
fs.rmSync(to, { recursive: true, force: true });
for (const d of ['css', 'js', 'sheets']) fs.mkdirSync(path.join(to, d), { recursive: true });
for (const f of fs.readdirSync(path.join(from, 'css'))) fs.copyFileSync(path.join(from, 'css', f), path.join(to, 'css', f));

let html = fs.readFileSync(path.join(from, 'index.html'), 'utf8');
const all = [...html.matchAll(/<script src="js\/([\w-]+)\.js"><\/script>\n/g)].map(m => m[1]), here = fs.readdirSync(path.join(from, 'js')).map(f => f.slice(0, -3));
if (here.some(f => !all.includes(f)) || all.length !== here.length) { console.log('js/ and index.html do not agree: ' + here.filter(f => !all.includes(f))); process.exit(1); }

// two sheets with the same dots
const seen = {}, same = {};
for (const f of fs.readdirSync(path.join(from, 'sheets')).sort()) {
  const b = fs.readFileSync(path.join(from, 'sheets', f)), h = crypto.createHash('sha256').update(b).digest('hex');
  if (seen[h]) same[f] = seen[h];
  else fs.writeFileSync(path.join(to, 'sheets', (seen[h] = f)), b);
}

let at = 0, tags = '';
for (const [name, last] of PARTS) {
  const end = all.indexOf(last) + 1;
  if (end <= at) { console.log('no ' + last + '.js after ' + all[at]); process.exit(1); }
  let text = `/* ${all.slice(at, end).map(f => f + '.js').join(', ')} */\n`;
  for (const f of all.slice(at, end)) {
    let t = fs.readFileSync(path.join(from, 'js', f + '.js'), 'utf8');
    if (f === 'sheet-table') for (const k in same) t = t.split(`"${k}"`).join(`"${same[k]}"`);
    if (/^\s*(let|const|var|class|function|'use strict'|"use strict")/m.test(t.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter(l => l.trim())[0] || '')) { console.log(f + '.js does not keep to itself'); process.exit(1); }
    text += `\n/* ---------------------------------------------------------------- ${f}.js */\n${t.trimEnd()}\n;\n`;
  }
  fs.writeFileSync(path.join(to, 'js', name + '.js'), text);
  tags += `<script src="js/${name}.js"></script>\n`;
  at = end;
}
if (at !== all.length) { console.log('left over: ' + all.slice(at)); process.exit(1); }
const first = html.indexOf('<script src="js/' + all[0]), end = html.lastIndexOf('<script src="js/');
html = html.slice(0, first) + tags + html.slice(html.indexOf('\n', end) + 1);
fs.writeFileSync(path.join(to, 'index.html'), html);
const n = ['css', 'js', 'sheets'].reduce((s, d) => s + fs.readdirSync(path.join(to, d)).length, 1);
console.log(`${n} files, 512 is the most${Object.keys(same).length ? '; the same dots: ' + Object.keys(same).join(' ') : ''}`);
process.exit(n > 512 ? 1 : 0);
