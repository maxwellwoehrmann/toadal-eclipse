/* The paper edition: the whole game with the sheets in it.
     node workshop/paper/edition.js <folder> [game folder, default: this repository] [families ..]
   Copies index.html, css/ and js/, lets tools/sheets.js put in everything that has been baked (workshop/paper/out), and says so in <html class="paper">.
   With an empty table and without that class the same files are today's game in the old look. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..'), [to, from = root, ...families] = process.argv.slice(2);
if (!to) { console.log('node workshop/paper/edition.js <folder> [game folder] [families]'); process.exit(1); }
const out = path.resolve(to), game = path.resolve(from);
if (out === game) { console.log('not into the game itself'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
for (const d of ['css', 'js']) { fs.rmSync(path.join(out, d), { recursive: true, force: true }); fs.cpSync(path.join(game, d), path.join(out, d), { recursive: true }); }
// the tools as well: node <folder>/tools/check.js has to pass here, too
fs.cpSync(path.join(game, 'tools'), path.join(out, 'tools'), { recursive: true });
let html = fs.readFileSync(path.join(game, 'index.html'), 'utf8');
html = html.replace('<html lang="en">', '<html lang="en" class="paper">').replace('family=Bagel+Fat+One&', '').replace('An illustrated cartoon pond', 'An illustrated pond cut out of painted paper,'); // the letters are cut out as well (css/paper.css)
fs.writeFileSync(path.join(out, 'index.html'), html);
process.stdout.write(execFileSync('node', [path.join(game, 'tools', 'sheets.js'), process.env.PAPER || path.join(root, 'workshop', 'paper'), ...families, '--to', out], { encoding: 'utf8' }));
