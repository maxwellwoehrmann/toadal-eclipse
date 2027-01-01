/* Footage for trailers and ads: the real game, one picture at a time, so that it is smooth on any machine.
     node workshop/release/trailer.js <release folder> <out.mp4> <1280x720 | 720x1280> [scene,scene,..]
   The page's clock is moved by hand, 1/30 s a picture. No sound: the song is recorded from a running game. Nothing of the ending is in it. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const [, , dir, out, size = '1280x720', only = ''] = process.argv, [w, h] = size.split('x').map(Number), FPS = 30;
const SCENES = { // the pond, how long, what it says, what is pressed
  fly: { save: '', secs: 4, say: 'You are a toad. There is a fly.', every: 1.1 },
  shop: { save: 'early10', secs: 4, say: 'Catch it. Buy toads.', every: 0.45, hour: 0.3 },
  pond: { save: 'mid8a', secs: 4.5, say: 'They catch more flies.', every: 0.3, hour: 0.55 },
  giants: { save: 'g-the-giants', secs: 4.5, say: 'It gets out of hand.', every: 0.2, hour: 0.77 },
  moon: { save: 'late', secs: 4, say: 'There is also the Moon.', every: 0.25, hour: 0.85 },
};
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(dir, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url)] || 'text/html' }); r.end(b); }));
srv.listen(0, async () => {
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), list = only ? only.split(',') : Object.keys(SCENES), todo = list.slice();
  const one = async () => { for (let id; (id = todo.shift()); ) {
    const s = SCENES[id], x = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < h, isMobile: w < h }), p = await x.newPage();
    p.on('pageerror', e => console.log(id, 'ERR', e.message));
    const save = s.save && fs.readFileSync(path.join(__dirname, '../kit/saves', s.save + '.save'), 'utf8').trim();
    await p.addInitScript(v => { window.awake = true; if (v) localStorage.setItem('toadal-eclipse', v); }, save);
    await p.clock.install(); await p.goto(url);
    for (let i = 0; i < 100 && !(await p.evaluate(() => !!(window.TE && TE.game && TE.scene && TE.scene.cv))); i++) await new Promise(f => setTimeout(f, 100));
    await new Promise(f => setTimeout(f, 5000)); // the sheets
    await p.evaluate(hour => { if (hour !== undefined) TE.game.state.time = hour; document.querySelectorAll('.back,.post').forEach(n => n.remove()); document.querySelectorAll('dialog[open]').forEach(d => d.close()); }, s.hour);
    await p.addStyleTag({ content: `.back,.post,#voice{display:none!important}#ad{position:fixed;left:50%;bottom:${w < h ? 5 : 6}%;transform:translateX(-50%) rotate(-1deg);background:#123a40;color:#f6e7bf;font:800 ${w < h ? 40 : 46}px/1.15 'Baloo 2';padding:.3em .7em;z-index:99999;text-align:center;width:max-content;max-width:88%;box-shadow:0 4px 0 #0008}` });
    await p.evaluate(t => { const n = document.createElement('div'); n.id = 'ad'; n.textContent = t; document.body.append(n); }, s.say);
    await p.clock.pauseAt(new Date(Date.now() + 2000));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', `${out}.${id}.mp4`]), done = new Promise(f => ff.on('close', f));
    let next = 0.4;
    for (let i = 0; i < s.secs * FPS; i++) {
      if (i / FPS >= next) { next += s.every; await p.evaluate(() => { const V = TE.scene, f = V.flies.filter(f => !f.dead && !f.held && !f.leaving && f.grow > 0.6 && f.y > 30); if (f.length) V.snap(f[Math.floor(f.length / 2)]); }); }
      await p.clock.runFor(1000 / FPS);
      const pic = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(pic)) await new Promise(f => ff.stdin.once('drain', f));
    }
    ff.stdin.end(); await done; await x.close(); console.log(id, 'done');
  } };
  await Promise.all([one(), one(), one()]);
  const end = path.join(__dirname, w < h ? 'cover-story.jpg' : 'cover-landscape.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-t', '2.5', '-i', end, '-r', String(FPS), '-vf', `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', `${out}.end.mp4`]);
  const parts = [...list, 'end'].map(id => `${out}.${id}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...parts.flatMap(f => ['-i', f]), '-filter_complex', parts.map((_, i) => `[${i}:v]setsar=1[v${i}]`).join(';') + ';' + parts.map((_, i) => `[v${i}]`).join('') + `concat=n=${parts.length}:v=1[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  parts.forEach(f => fs.unlinkSync(f)); await b.close(); srv.close();
});
