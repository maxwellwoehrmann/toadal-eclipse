/* The song of the pond, worked out somewhere quiet, through the same mixer the game uses.
     node workshop/kit/song.js <folder> prove                      a fingerprint of the song in eight ponds and moods. The same before and after: nobody has touched it
     node workshop/kit/song.js <folder> <out.wav> [bars] [pond] [night 0|1] [heat 0..3] [saucy 0|1] [crowd: few|some|all]
   Randomness always falls the same way here. */
require('./awake');
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const [, , dir, out, bars = 16, pond = 'garden', night = 0, heat = 0, saucy = 0, crowd = 'some'] = process.argv;
const CROWD = {
  few: { common: 3 },
  some: { common: 30, peeper: 20, bullfrog: 12, redeye: 9, wood: 4 },
  all: { common: 120, peeper: 90, bullfrog: 60, redeye: 55, dart: 40, surinam: 30, wood: 30, cane: 9, spadefoot: 9, glass: 25, flying: 9, purple: 5, goliath: 5, clawed: 4, golden: 1 }
};
const RUN = async o => {
  let sd = 7;
  Math.random = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
  const A = TE.audio,
    beat = 60 / A.PLACES[o.pond].beat / 4,
    R = o.rate,
    c = new OfflineAudioContext(2, Math.ceil(R * (o.bars * 16 * beat + 2.5)), R);
  const was = { on: A.on, light: A.light };
  A.light = false;
  Object.assign(A.state, { counts: o.crowd, night: o.night, rain: o.rain || 0, hush: 0, still: 0, heat: o.heat, egg: 0, leaving: 0, bare: 0, pond: o.pond, saucy: !!o.saucy });
  A.place(o.pond);
  A._build(c);
  A.onCroak = A.onStamp = A.onHop = null;
  if (o.saucy) TE.saucy.now(); // every sample at once
  for (let i = 0; i < o.bars * 16; i++) A._step(i, 0.1 + i * beat);
  const b = await c.startRendering(),
    n = b.length,
    x = new Int16Array(n * 2),
    L = b.getChannelData(0),
    r = b.getChannelData(1);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(r[i]));
    x[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767;
    x[2 * i + 1] = Math.max(-1, Math.min(1, r[i])) * 32767;
  }
  const text = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  Object.assign(A, was);
  return { peak, wav: text(new Uint8Array(x.buffer)) };
};
(async () => {
  const b = await chromium.launch(),
    p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(dir) + '/index.html');
  await p.waitForFunction(() => window.TE && TE.audio && TE.audio._step && TE.game);
  await p.waitForTimeout(1200);
  // nobody else may play into it, or ask for a random number
  await p.evaluate(() => { TE.audio.listen = null; window.requestAnimationFrame = () => 0; for (let i = 1; i < 20000; i++) clearInterval(i), clearTimeout(i); });
  await p.waitForTimeout(100);
  if (out === 'prove') {
    // Not what it sounds like, which is never twice the same to the last digit, but everything it asks of the sound card: each note, each curve, each wire.
    await p.evaluate(() => {
      const ids = new WeakMap();
      let n = 0;
      const id = o => (typeof o === 'object' && o ? (ids.has(o) || ids.set(o, ++n), '#' + ids.get(o)) : String(o));
      window.__log = [];
      const spy = (proto, names) => names.forEach(k => { const f = proto[k]; proto[k] = function (...a) { __log.push(k + id(this) + ' ' + a.map(id).join()); return f.apply(this, a); }; });
      const sets = (proto, k) => { const d = Object.getOwnPropertyDescriptor(proto, k); Object.defineProperty(proto, k, { ...d, set(v) { __log.push(k + id(this) + '=' + id(v)); d.set.call(this, v); } }); };
      spy(AudioParam.prototype, ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues', 'setValueCurveAtTime']);
      spy(AudioNode.prototype, ['connect', 'disconnect']);
      spy(AudioScheduledSourceNode.prototype, ['stop']), spy(OscillatorNode.prototype, ['start']), spy(AudioBufferSourceNode.prototype, ['start']);
      sets(AudioParam.prototype, 'value'), sets(OscillatorNode.prototype, 'type'), sets(BiquadFilterNode.prototype, 'type'), sets(AudioBufferSourceNode.prototype, 'buffer');
      OfflineAudioContext.prototype.startRendering = async () => null;
    });
    const list = [['garden', 0, 0, 'few'], ['garden', 1, 0, 'some'], ['garden', 0, 3, 'all'], ['drain', 1, 0, 'all'], ['desert', 0, 2, 'some'], ['frozen', 1, 0, 'all'], ['tarn', 0, 1, 'some'], ['forest', 1, 3, 'all']];
    for (const [pond, night, heat, who] of list) {
      const log = await p.evaluate(async ([o, run]) => { __log.length = 0; try { await eval('(' + run + ')')(o); } catch (e) { if (!/null/.test(e.message)) throw e; } return __log.join('\n'); }, [{ bars: 34, pond, night, heat, crowd: CROWD[who], rate: 22050, prove: 1, rain: heat === 2 ? 1 : 0 }, RUN.toString()]);
      console.log(pond.padEnd(7), night, heat, who.padEnd(5), String(log.split('\n').length).padStart(6), 'instructions', crypto.createHash('sha256').update(log).digest('hex').slice(0, 24));
    }
  } else {
    const r = await p.evaluate(RUN, { bars: +bars, pond, night: +night, heat: +heat, saucy: +saucy, crowd: CROWD[crowd], rate: 44100 }),
      d = Buffer.from(r.wav, 'base64'),
      h = Buffer.alloc(44);
    h.write('RIFF', 0), h.writeUInt32LE(36 + d.length, 4), h.write('WAVEfmt ', 8), h.writeUInt32LE(16, 16), h.writeUInt16LE(1, 20), h.writeUInt16LE(2, 22);
    h.writeUInt32LE(44100, 24), h.writeUInt32LE(176400, 28), h.writeUInt16LE(4, 32), h.writeUInt16LE(16, 34), h.write('data', 36), h.writeUInt32LE(d.length, 40);
    fs.writeFileSync(out, Buffer.concat([h, d]));
    console.log(out, 'peak', r.peak.toFixed(2));
  }
  await b.close();
})();
