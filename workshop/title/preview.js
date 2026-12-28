/* The game with some of the other menus for the title in it, to look at and to choose from. The lily pads have been chosen (28 December) and are in the game itself:
   js/title-pads.js. Nothing of this here goes into the edition that is played.
     node workshop/title/preview.js <folder> [name ..]      with no names: all of them
   Each menu has a folder of its own here: look.js (TE.title.looks.<name>), and if it needs them look.css, and out/ with sheets of its own (made with bake.js).
   index.html?look=<name> opens that one, and with more than one there is a small row of numbers at the top to go from one to the next (switch.js). */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..'), [to, ...some] = process.argv.slice(2);
if (!to) { console.log('node workshop/title/preview.js <folder> [name ..]'); process.exit(1); }
const out = path.resolve(to), paper = out + '-paper', names = (some.length ? some : ['mirage', 'tongue', 'moon', 'threads']).filter(n => fs.existsSync(path.join(__dirname, n, 'look.js')));
fs.rmSync(paper, { recursive: true, force: true });
const from = path.join(root, 'workshop', 'paper');
fs.mkdirSync(paper, { recursive: true });
for (const f of fs.readdirSync(from)) if (f !== 'out') fs.symlinkSync(path.join(from, f), path.join(paper, f)); // only what has been baked is a copy, because more is put into it
fs.cpSync(path.join(from, 'out'), path.join(paper, 'out'), { recursive: true });
for (const n of names) { const d = path.join(__dirname, n, 'out'); if (fs.existsSync(d)) fs.cpSync(d, path.join(paper, 'out'), { recursive: true }); }
process.stdout.write(execFileSync('node', [path.join(root, 'workshop', 'paper', 'edition.js'), out], { env: { ...process.env, PAPER: paper }, encoding: 'utf8' }));
// A trial has a place of its own for what it keeps, and does not ask for anybody's account.
const main = path.join(out, 'js', 'main.js'), text = fs.readFileSync(main, 'utf8'),
  mine = text.replace("const KEY = 'toadal-eclipse'", "const KEY = 'toadal-trial'").replace('if (!root.claude || !root.claude.use) return;', 'return;');
if (mine.length !== text.length - 2 - 'if (!root.claude || !root.claude.use) '.length) throw new Error('main.js keeps its ponds in another way now');
fs.writeFileSync(main, mine);
let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8'), js = '', css = '';
for (const n of names) {
  fs.copyFileSync(path.join(__dirname, n, 'look.js'), path.join(out, 'js', 'title-' + n + '.js'));
  js += `\n<script src="js/title-${n}.js"></script>`;
  if (fs.existsSync(path.join(__dirname, n, 'look.css'))) { fs.copyFileSync(path.join(__dirname, n, 'look.css'), path.join(out, 'css', 'title-' + n + '.css')); css += `\n<link rel="stylesheet" href="css/title-${n}.css">`; }
}
const played = fs.readFileSync(path.join(root, 'workshop', 'kit', 'saves', 'late.save'), 'utf8').trim();
fs.writeFileSync(path.join(out, 'js', 'title-switch.js'), `window.TE.trial = { save: ${JSON.stringify(played)} };\n` + fs.readFileSync(path.join(__dirname, 'switch.js'), 'utf8'));
html = html.replace('<link rel="stylesheet" href="css/title.css">', '$&' + css).replace('<script src="js/title-pads.js"></script>', '$&' + js + '\n<script src="js/title-switch.js"></script>');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.rmSync(paper, { recursive: true, force: true });
console.log(names.join(', ') + ' in ' + out);
