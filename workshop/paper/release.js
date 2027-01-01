/* The game as it leaves claude.ai: for a site of its own, a games portal, or a desktop wrapper.
     node workshop/paper/release.js <online folder> <folder>        (the online folder comes from online.js)
   Nothing is fetched from anybody else: the letters come along (Baloo 2, SIL Open Font License). Comments and blanks go out of the scripts, names stay.
   All paths are relative, so it runs in any folder and in a frame. SITE=https://.. puts that address into the tags for shared links.
   Needs esbuild and @fontsource-variable/baloo-2 (workshop/package.json). */
'use strict';
const fs = require('fs'), path = require('path');
const [from, to] = process.argv.slice(2).map(p => path.resolve(p));
if (!to || from === to) { console.log('node workshop/paper/release.js <online folder> <folder>'); process.exit(1); }
const esbuild = require('esbuild'), font = path.dirname(require.resolve('@fontsource-variable/baloo-2/package.json'));
const SAYS = 'You are a toad. There is a fly. An idle game about a bored toad whose tongue grows until it reaches the Moon.';
fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join(to, d))) {
  const p = path.join(to, d, f);
  fs.writeFileSync(p, esbuild.transformSync(fs.readFileSync(p, 'utf8'), { loader: d, minifyWhitespace: true, charset: 'utf8', legalComments: 'none', logLevel: 'error' }).code);
}
fs.mkdirSync(path.join(to, 'fonts'));
let face = '';
for (const [set, range] of [['latin-ext', 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20C0,U+2C60-2C7F,U+A720-A7FF'], ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD']]) {
  fs.copyFileSync(path.join(font, 'files', `baloo-2-${set}-wght-normal.woff2`), path.join(to, 'fonts', `baloo-2-${set}.woff2`));
  face += `@font-face{font-family:'Baloo 2';font-weight:400 800;font-display:swap;src:url(../fonts/baloo-2-${set}.woff2) format('woff2');unicode-range:${range}}\n`;
}
fs.copyFileSync(path.join(font, 'LICENSE'), path.join(to, 'fonts', 'OFL.txt'));
fs.writeFileSync(path.join(to, 'css', 'fonts.css'), face);
const art = path.join(__dirname, '..', 'release'), site = (process.env.SITE || '').replace(/\/$/, '');
for (const f of ['icon.png', 'card.jpg']) fs.copyFileSync(path.join(art, f), path.join(to, f));
let html = fs.readFileSync(path.join(to, 'index.html'), 'utf8');
const swap = (what, by) => { if (!what.test(html)) { console.log('index.html has changed, not found: ' + what); process.exit(1); } html = html.replace(what, by); };
swap(/<meta name="claude:search"[^>]*>\n/, `<meta name="description" content="${SAYS}">\n<meta name="theme-color" content="#1c3a4a">\n<link rel="icon" href="icon.png">\n<meta property="og:title" content="Toadal Eclipse">\n<meta property="og:description" content="${SAYS}">\n<meta property="og:type" content="website">\n${site ? `<meta property="og:url" content="${site}/">\n<meta property="og:image" content="${site}/card.jpg">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}`);
swap(/(<link rel="preconnect"[^>]*>\n)+/, '');
swap(/<link id="letters"[^>]*>/, '<link id="letters" rel="stylesheet" href="css/fonts.css">');
fs.writeFileSync(path.join(to, 'index.html'), html);
let n = 0, size = 0;
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; size += fs.statSync(p).size; if (/\.(html|css|js)$/.test(p) && /fonts\.g(oogleapis|static)/.test(fs.readFileSync(p, 'utf8'))) { console.log('still asks Google: ' + p); process.exitCode = 1; } } } })(to);
console.log(`${n} files, ${(size / 1e6).toFixed(1)} MB`);
