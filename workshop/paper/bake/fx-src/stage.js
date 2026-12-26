/* A STAGE for the proofs of parcel fx: the approved pond taken apart, so that what flies can be painted between its layers, in exactly the order that how.order in things/fx.data.json asks for. Everything that flies comes from the
   pressed sheet (out/fx-*.webp) and from FXPLAY, as in the game. No browser is needed */
const path = require('path'), fs = require('fs'), P = path.join(__dirname, '../../'), start = require(P + 'kit/host.js'), N = start.N, CODE = path.join(P, '../art/paper/code/'), R = globalThis;
const label = (g, x, y, t, px = 13, col = '#efdfae') => { g.fillStyle = col; g.font = px + 'px "DejaVu Sans", Arial, sans-serif'; g.fillText(t, x, y); };
async function open() { const { KIT } = await start([]); R.PICS = R.PICS || {}; if (!R.SCENE) require(CODE + 'scene.js'); const table = JSON.parse(fs.readFileSync(P + 'out/fx.json')), sheets = {}; for (const d of table.densities) sheets[d] = await N.loadImage(P + 'out/' + table.sheets[d].file);
  const K = R.PAPERKIT, S = R.SCENE, sheet = (w, h) => { const c = N.createCanvas(Math.round(w), Math.round(h)); return [c, c.getContext('2d')]; };
  /* one look at the pond: S px of the picture for one css px, U how wide the pond is in css px, [x, y, w, h] which piece of it, in css px. view(..).layer(fn) paints fn(hand) on a sheet of its own, the hand in the 840 units of the approved scene */
  const view = ({ U, box: [x, y, w, h], S: z, light = 'evening' }) => { const k = U / 840, W = w * z, H = h * z; const V = { U, k, W, H, light,
      to: g => { g.scale(z, z); g.translate(-x, -y); }, // css px of the pond
      layer: fn => { const [c, g] = sheet(W, H); V.to(g); g.scale(k, k); R.POND.use(light); const q = new K.Hand(g, new K.Light(R.LIGHTS[light]), { seed: 3 }); fn(q, g); return c; } }; return V; };
  // the place with all leaves on the water, and the animals without him: two layers, for the rings lie on the water, but in front of nobody
  const water = (V, but = []) => V.layer(h => { S.place(h, V.light); const p = R.POND; for (const [n, , , , a] of S.SEATS) { if (but.includes(n)) continue; if (n === 'you') { p.pad(h, 418, 716, 218, 56, { cut: 118, ribs: 13, deep: 2, rim: 5 }); h.flat([[204, 704], [238, 734], [296, 752], [370, 758], [442, 752], [566, 728], [600, 706], [560, 690], [260, 690]], '#06151b', { a: 0.4, tk: 0 }); } else if (a.pad) p.pad(h, ...a.pad); } });
  const others = (V, but = ['you']) => V.layer(h => { for (const [n, x, y, k, a] of S.SEATS) { if (but.includes(n)) continue; if (a.floor !== 0) h.flat(K.ell(x - 5 - k * 6, y + 1 + k * 3, k * (a.floor || 84), k * (a.floor || 84) * 0.13, 0, 16), '#06151b', { a: 0.34, tk: 0 }); R.FAMILY[n](h.at(x, y, k, a.rot || 0, { seed: Math.round(x * 3 + y), far: a.far || 0, gloom: (a.gloom || 0) * (h.light.gloom === undefined ? 1 : h.light.gloom) }), a.stem ? { stem: () => R.POND.bulrush(h, ...a.stem, { k: 1.1, bend: 0, w: 1.3 }) } : {}); } });
  const him = (V, o) => V.layer(h => R.YOU.draw(h.at(...S.YOU, 0, { seed: 21 }), o)), UNDER = ['back', 'belly', 'arms', 'jaw', 'shade', 'head', 'eyes', 'slit'];
  // his tongue and his lower lip once more, in front of its root. path in his units; fly: (h) => .. paints what it holds, in his units
  const tongue = (V, o, fly) => V.layer((h, g) => { const y = h.at(...S.YOU, 0, { seed: 21 }), out = { ...R.YOU.draw(y, { open: 1, part: ['nobody'] }) }; R.TONGUE.draw(y, { rim: out.rim, ...o }); if (fly) fly(y); const [x, v] = o.path[0]; h.on(h.path([[x - 40, v - 24], [x + 40, v - 24], [x + 40, v + 40], [x - 40, v + 40]].map(p => y.T(p))), () => R.YOU.draw(h.at(...S.YOU, 0, { seed: 21 }), { open: 1, part: ['lip'] })); });
  const spot = (V, x, y) => { const [X, Y, k] = S.YOU; return [(X + x * k) * V.k, (Y + y * k) * V.k]; }; // a place in his units, in css px of the pond
  const play = (V, o = {}) => R.FXPLAY({ sheet: sheets[2], table, density: 2, U: V.U, hour: V.light, ...o });
  // chance that is the same every time
  const dice = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { KIT, K, SCENE: S, table, sheets, sheet, view, water, others, him, tongue, spot, play, dice, UNDER, scale: R.LIGHTS }; }
// the proof goes into proof/ as a jpg, as all of them
const save = (c, name) => { const f = P + 'proof/' + name + '.jpg'; fs.writeFileSync(f, c.toBuffer('image/jpeg', 90)); console.log(f, c.width + ' x ' + c.height, Math.round(fs.statSync(f).size / 1024) + ' KB'); };
module.exports = { start, N, P, open, label, save };
