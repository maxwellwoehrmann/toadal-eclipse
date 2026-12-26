/* FX, how they are thrown. The movements of the old game (scene.js, water.js, answers.js) with the new stamps: which picture belongs to which moment, and nothing is ever turned or faded. The proof pictures are
   painted with this, from the pressed sheet, and the game can take over what it likes. Needs a canvas, the sheet with its table (out/fx.json), and fx-2.js for the lines.
     const X = FXPLAY({ sheet, table, density, U, hour, random, page })      U the width of the pond in css px; page 1: this one works on the pale page, not in the pond
     X.hit(x, y, r, gold)   X.smack(x, y, r, big, back)   X.burst(x, y, n, ['gold', 'cream'], sp, sz, { r })   X.drops(x, y, n, {..})   X.caught(x, y, pad)   X.ripple(x, y, r)   X.splash(x, y, size)   X.crown(x, y, r, landing)
     X.puff(x, y, {..})   X.burp(x, y, k, n)   X.steam(x, y, k)   X.spit(x, y, k)   X.sneeze(x, y)   X.spray(x, y)   X.dust(x, y, n, k)   X.smoke(x, y)   X.blow(x, y, h, side)   X.bubbles(x, y, n, px)   X.pop(x, y, px)   X.fountain(x, y, h)   X.note(x, y, z, gold)   X.crowned(x, y, w)   X.shine(x, y, w)   X.glint(x, y, size)   X.leaf(x, y, land, dx)
   and in every picture, in this order (the same as how.order in fx.data.json):
     X.step(dt)
     1. X.water(c)    what lies on the water: rings, shadows of drops, the floating leaf
     2. X.behind(c)   BEHIND EVERYBODY, before the first animal and not just before him: the nine strokes of your own star, the two drops of a catch, the snippets of an odd one, a coronation, a knock on a head
     3. [ all the animals, he among them ]
     4. X.hits(c)     your own star, its three pictures and nothing else
     5. [ your tongue and what it holds ]
     6. X.air(c)      everything else
   (who does not call X.behind or X.hits gets it in X.air; that is right on the page, where there is nobody to be behind, and wrong in the pond)                                                                 */
(function (root) {
'use strict';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, L = root.FXLINES, SHADE = 'rgba(6,18,24,.34)';
// light on the water by the hour, and the paints of a crown as the same hours show them: [paint, its cut edge]. A ring that belongs to a crown, to drops or to the jet is of their paper (wet), not of the light's
const LIGHT = { evening: '#b5d6b4', day: '#f4efd8', night: '#93b19c', dawn: '#d3dfb4' };
const CROWN = { evening: { back: ['#508983', '#a1c5b1'], floor: ['#487f7a'], front: ['#c7e9c4', '#fffff0'], shade: ['#639a91'] }, day: { back: ['#508982', '#a5caba'], floor: ['#4a837e'], front: ['#bfdfbc', '#fcffef'], shade: ['#66958d'] },
  night: { back: ['#447571', '#93b6a7'], floor: ['#3d6b68'], front: ['#a6c3a5', '#defbd6'], shade: ['#53827b'] }, dawn: { back: ['#508983', '#a5c9b7'], floor: ['#4a827d'], front: ['#c1e1be', '#feffee'], shade: ['#65968d'] } };
for (const T of [LIGHT, CROWN]) { T.dusk = T.evening; T.noon = T.day; } // what the game calls them
root.FXPLAY = ({ sheet, table, density = 1, U = 1000, hour = 'evening', random = Math.random, calm = false, page = false }) => {
  const S = { rings: [], smacks: [], bits: [], drops: [], crowns: [], puffs: [], notes: [], glints: [], leaves: [], jets: [], smoke: [], bubbles: [], seeds: [], t: 0 }, rnd = (a, b) => a + (b - a) * random(), any = l => l[Math.floor(random() * l.length)], WET = CROWN[hour].front[0];
  // one stamp: name, which picture, where, and how large its longer side is to be on the screen
  const put = (c, name, f, x, y, px) => { const T = table.things[name], [sx, sy, w, h, ax, ay] = T.at[density][f], k = px / T.px / density; c.drawImage(sheet, sx, sy, w, h, x - ax * k, y - ay * k, w * k, h * k); };
  const line = (c, pieces, col, dx = -0.7, dy = 0.9) => { c.fillStyle = SHADE; c.fill(L.path(pieces, dx, dy)); c.fillStyle = col; c.fill(L.path(pieces)); };
  const X = { S, put, line, WET,
    hit(x, y, r, gold) { S.smacks.push({ x, y, r, gold, kind: gold ? 'gold' : 'star', t: 0, a: rnd(-20, 20), cut: Math.floor(random() * 3) }); },
    // back 1: behind whoever it happens to (X.behind). A crown that lands: the ring lies behind the crown and behind his head, or he has gold through both eyes
    smack(x, y, r, big, back = 0, only = '') { if (S.smacks.length < 16) S.smacks.push({ x, y, r, gold: big, kind: big ? 'big' : 'smack', t: 0, a: rnd(-16, 16), cut: Math.floor(random() * 9), back, only }); },
    /* something strikes somebody's head, or something happens to him: he is licked by a cow, somebody lands on him, his own tongue comes back into his eye, his kind doubles. (x, y) where, size how many px are 100 of his
       units. The strokes come out from BEHIND everybody, so they have to be large enough to be seen on both sides of him: 0.46 of his size at a head, 0.3 the gold ones (they fly further), 0.5 the gold ones round all of
       him. In front of him, as the old game threw them, they were splinters in his eyes, hooks at the corners of his mouth and a second sun on his forehead. lands 1: only the strokes that go out sideways, between the one
       below and the one above; the upright ones, left and right of a small head, were the ears of a hare                                                                                                              */
    knock(x, y, size, { big = 0, lands = 0, whole = 0 } = {}) { X.smack(x, y, size * (whole ? 0.5 : big ? 0.3 : 0.46), big, 1, lands ? 'level' : ''); if (big) S.smacks[S.smacks.length - 1].t = 0.044; }, // the gold ones without the first of their six steps: there they stood on the head like a crown
    // somebody is crowned: (x, y) the middle of the crown's foot, w how wide it is. Then X.shine 0.4 s later
    crowned(x, y, w, n = 26) { X.smack(x, y - 0.3 * w, 0.88 * w, true, 1, 'upper'); // only the upper half of the ring: the level ones beside his head were ears
      X.burst(x, y - 0.3 * w, n, ['gold', 'gold', 'cream'], 0.62, 0.62, { r: 0.62 * w, from: 190, arc: 160, back: 1 }); },
    // snippets. r: they come off a rim that far out, never out of the middle: (x, y) is somebody's face as a rule. from, arc: into which directions (degrees, 0 right, 90 down), all round if it is not said. back 1: they
    // fall behind him (X.behind), as the strokes of the star do that they come from: your own catch, a coronation
    burst(x, y, n, of, sp = 1, sz = 1, { r = 0, from = 0, arc = 360, back = 0 } = {}) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n && S.bits.length < 260; i++) { const a = (from + (i + random()) / n * arc) / 180 * Math.PI, v = U * rnd(0.08, 0.4) * sp, q = r * rnd(0.8, 1.05); S.bits.push({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, vx: Math.cos(a) * v, vy: Math.sin(a) * v - U * 0.1, t: 0, life: rnd(0.45, 0.9), px: U * rnd(0.012, 0.0285) * sz, of: of[i % of.length], shape: random() < 0.5 ? 0 : 8, at: random() * 8, spin: rnd(6, 13) * (random() < 0.5 ? -1 : 1), back }); } },
    // drops that are thrown up and fall back: (x, y) is the water under them, z how high they are. back 1: they fall behind him (X.behind). rim 1: they come off a rim, and those from its far side fly behind whoever stands in it
    drops(x, y, n, { r = 0, up = [0.34, 0.52], out = [0.1, 0.19], s = [0.0064, 0.0112], z = 0, from = 0, arc = TAU, wait = 0, back = 0, rim = 0 } = {}) { for (let i = 0; i < n && S.drops.length < 64; i++) { const a = from + (i + rnd(0, 0.7)) / n * arc, v = U * rnd(...out); S.drops.push({ t: -wait * random(), x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.32, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.32, vz: U * rnd(...up), px: U * rnd(...s), back: back || (rim && Math.sin(a) < 0 ? 1 : 0) }); } },
    // the two drops of an ordinary catch. (x, y) the fly, pad the y of his leaf. The water they fall into lies 0.17 U further back, so they go down behind his head: in front of it he was in tears after every meal.
    // A fly that sits lower than that (on the edge of his leaf) has its water just under it, 0.03 U: they always leave from the fly, and they always have somewhere to fall
    caught(x, y, pad) { const w = Math.max(pad - 0.17 * U, y + 0.03 * U); X.drops(x, w, 2, { z: w - y, up: [0.12, 0.24], out: [0.12, 0.22], s: [0.012, 0.02], from: 3.3, arc: 5.6, back: 1 }); },
    ripple(x, y, r, t = 0, wet = 0) { if (S.rings.length < 40) S.rings.push({ x, y, r, t, cut: Math.floor(random() * 2), life: 1.1, wet }); }, crown(x, y, r, landing) { if (S.crowns.length < 8) { S.crowns.push({ x, y, r, t: 0, life: landing ? L.CROWN.falling : L.CROWN.life, landing }); return S.crowns[S.crowns.length - 1]; } },
    // somebody falls in, size: how wide he is. Gives back the crown: with .hold = 1 X.air leaves it alone, and whoever paints him says X.wall(c, crown, 'back'), then he, then X.wall(c, crown, 'front')
    splash(x, y, size) { X.ripple(x, y, size * 0.5, 0, 1); X.ripple(x, y, size * 0.42, -0.12, 1); X.drops(x, y, 11, { r: size * 0.42, z: size * 0.3, up: [0.3, 0.5], out: [0.08, 0.17], s: [0.008, 0.018], wait: 0.1, rim: 1 }); return X.crown(x, y, size * 0.34, 1); },
    /* a puff. of: its paper. r, life, vy as before. brow: it comes out of a mouth, and until all of it is above this line it is small (o.small px) and whole and goes straight up, between his eyes. Only then it opens and
       takes its own way: side px a second */
    puff(x, y, o) { S.puffs.push({ x, y, vx: 0, vy: -0.1 * U, r: 0.02 * U, t: 0, life: 1, of: 'mint', cut: random() < 0.5 ? 0 : 3, side: 0, ...o }); },
    // out of his mouth, (x, y) its middle, k px for one of his units (his size / 100). Five at the most, one after another
    burp(x, y, k, n = 5, o = {}) { const m = random() < 0.5 ? -1 : 1, first = random() < 0.5 ? 1 : 0; for (let i = 0; i < Math.min(5, n); i++) X.puff(x + m * [1, -6, 5, -3, 4][i] * k, y, { vy: -[0.42, 0.4, 0.41, 0.385, 0.375][i] * U, side: m * [0.02, -0.09, 0.1, -0.05, 0.07][i] * U, r: [0.028, 0.024, 0.034, 0.027, 0.022][i] * U, t: -0.09 * i, life: 1.3, brow: y - 62 * k, small: 20 * k, cut: (i + first) % 2 ? 3 : 0, ...o }); }, // by turns the one cut and the other, or chance deals the same five times. Which one begins, and which side is which, is chance: no two burps in a row are the same film
    // the hot tongue has gone out. The same way up, then the air takes them all to one side, the first one furthest. Four, 0.11 s apart: five, all equally far to the side, were a stack of slivers in the end, a small fir tree
    steam(x, y, k) { X.burp(x, y, k, 4, { of: 'cream' }); const m = random() < 0.5 ? -1 : 1; S.puffs.slice(-4).forEach((p, i) => { p.t = -0.11 * i; p.side = m * [0.2, 0.16, 0.12, 0.08][i] * U; p.r = [0.021, 0.018, 0.024, 0.017][i] * U; p.life = 1.1; }); },
    // he has spat somebody out: one white puff, the same way up as a burp. (Torn in front of the lips it is a moustache, and so is every other cloud that stays there)
    spit(x, y, k) { X.burp(x, y, k, 1, { of: 'white', r: 0.022 * U, life: 0.95 }); },
    // the sneeze: (x, y) the middle of the open mouth, corner how far from there its corners are, px (cast table, mouth.corners). Eight drops, four past each corner, 0.006 to 0.041 U outside it, sideways and gone from
    // his face in a tenth of a second. Inside the corner they were small teeth, in a row across the mouth large ones, higher than the mouth they are tears, and there is no cloud
    sneeze(x, y, corner = 0.124 * U) { for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, down = rnd(0.05, 0.17) * U; S.drops.push({ t: 0, x: x + d * (corner + rnd(0.006, 0.041) * U), y: y + rnd(-0.02, 0.02) * U + down, z: down, vx: d * rnd(0.42, 0.9) * U, vy: 0, vz: rnd(-0.02, 0.16) * U, px: rnd(0.0083, 0.0128) * U }); } },
    /* somebody heavy has come down on his leaf, or he has hatched: n drops, half to each side, from beside his cheeks outwards; those from the far side fall behind him, and nothing is in front of him: there they hung
       under his jaw like a necklace. size: how many px are 100 of his units, k how hard, s how wide a drop is, of U                                                                                                 */
    landed(x, y, size, n = 18, { k = 1, s = [0.0085, 0.0155] } = {}) { for (let i = 0; i < n && S.drops.length < 64; i++) { const d = i % 2 ? 1 : -1, a = rnd(-50, 50) * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); S.drops.push({ t: 0, x: x + d * c * 0.98 * size, y: y + q * 0.3 * size, z: rnd(0, 0.1) * size, vx: d * c * U * rnd(0.1, 0.28) * k, vy: q * U * 0.05 * k, vz: U * rnd(0.26, 0.52) * k, px: U * rnd(...s) * Math.sqrt(k), back: q < 0 ? 1 : 0 }); } },
    // his face is wet (the cow has licked it): n drops off the rim of his jaw. (x, y) the ground under his middle, size how many px are 100 of his units. Never from higher than his mouth: there one drop is a tear.
    // One after another, never two neighbours: all at once they were a necklace
    wet(x, y, size, n = 6) { for (let i = 0; i < n; i++) { const u = (i + rnd(0.1, 0.9)) / n * 2 - 1; S.drops.push({ t: -0.06 * ((i * 4 + 1) % 7) - 0.03 * random(), x: x + u * 0.5 * size, y: y + rnd(0, 0.07) * size, z: (0.43 + 0.12 * u * u) * size, vx: u * rnd(0.02, 0.09) * U, vy: 0, vz: rnd(-0.02, 0.06) * U, px: rnd(0.0075, 0.0125) * U }); } },
    // somebody large coughs: a cloud that is not in front of a face
    spray(x, y, n = 9) { for (let i = 0; i < n; i++) X.puff(x + rnd(-0.03, 0.03) * U, y, { of: 'white', vx: rnd(-0.22, 0.22) * U, vy: -rnd(0.04, 0.2) * U, r: rnd(0.009, 0.018) * U, t: -0.008 * i, life: rnd(0.6, 1) }); },
    dust(x, y, n, k = 1) { for (let i = 0; i < (calm ? 1 : n); i++) X.puff(x + rnd(-0.012, 0.012) * U, y - 2, { of: 'sand', vx: rnd(-0.07, 0.07) * U * k, vy: -rnd(0.01, 0.06) * U * k, r: rnd(0.008, 0.014) * U * k, t: -0.02 * i, life: rnd(0.45, 0.8) }); },
    // the chimney: n rings, 0.3 s apart, (x, y) its mouth. Leave them the sky: they climb 0.096 U
    smoke(x, y, n = 3) { for (let i = 0; i < n; i++) S.smoke.push({ x, y, t: -0.3 * i }); },
    // the bulrush has burst: (x, y) the middle of its brown head, h how long the head is, side 1 or -1 where the wind goes. Four white puffs, fourteen seeds
    blow(x, y, h, side = 1) { for (let i = 0; i < (calm ? 1 : 4); i++) X.puff(x, y + (i / 3 - 0.5) * 0.7 * h, { of: 'white', vx: rnd(-0.05, 0.05) * U, vy: -rnd(0.01, 0.06) * U, r: rnd(0.012, 0.02) * U, t: -0.02 * i, life: rnd(0.5, 0.8), cut: i % 2 ? 3 : 0 }); for (let i = 0; i < (calm ? 5 : 14); i++) { const a = random() * TAU, v = U * rnd(0.1, 0.36); S.seeds.push({ x: x + rnd(-0.008, 0.008) * U, y: y + rnd(-0.5, 0.5) * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05 * U, wx: side * rnd(0.03, 0.1) * U, wy: -rnd(0.02, 0.07) * U, t: 0, a: rnd(0, TAU), life: rnd(3.2, 4.4) }); } },
    // n bubbles where something has gone down, px how wide the largest is
    bubbles(x, y, n, px, wait = 0.16) { for (let i = 0; i < n; i++) S.bubbles.push({ x: x + (i % 2 ? 1 : -1) * rnd(0.35, 1.3) * px, y: y + rnd(-0.3, 0.3) * px, px: px * rnd(0.6, 1), t: -wait * i, life: rnd(0.45, 0.7) }); },
    // the bubble at somebody's nose has burst, px how wide it was
    pop(x, y, px) { S.bubbles.push({ x, y, px, t: 9, life: 9, last: 9.08 }); X.drops(x, y + 0.06 * U, 4, { z: 0.06 * U, r: px * 0.4, up: [0.02, 0.16], out: [0.05, 0.12], s: [0.005, 0.008], from: 0.5 }); },
    note(x, y, z, gold) { S.notes.push({ x, y, z, gold, t: 0, d: random() < 0.5 ? -1 : 1 }); },
    // light on something: px how long. Under 5 px it is dirt
    glint(x, y, px) { if (px >= 5) S.glints.push({ x, y, px, t: 0 }); },
    // on a crown that is w px wide with its balls, (x, y) the middle of its foot. All three pictures in the same place, on the plane that looks at the Moon, wholly on the gold: over the edge it was a feather. turn: how far the crown leans,
    // degrees, clockwise. Its place turns with the crown, the glint itself never does
    shine(x, y, w, turn = 0) { const a = turn * Math.PI / 180; X.glint(x + w * (0.3 * Math.cos(a) + 0.2 * Math.sin(a)), y + w * (0.3 * Math.sin(a) - 0.2 * Math.cos(a)), 0.235 * w); },
    // the jet: h how high it is now, px. The nearest of the three heights, stretched a little, leaning now here and now there. X.jet is only the stamp; alone it is a palm tree. X.fountain throws its rings and drops as well: call it in every picture as long as somebody keeps at it
    jet(c, x, y, h, t) { const i = h < 46 / 170 * U * 0.17 ? 0 : h < 81 / 170 * U * 0.17 ? 1 : 2, T = table.things['drop.jet']; put(c, 'drop.jet', i * 2 + (Math.sin(t * 11) > 0 ? 0 : 1), x, y, h / [30, 62, 100][i] * T.px / T.unit); },
    fountain(x, y, h) { let j = S.jets[0]; if (!j) { j = { t: 0, next: 0, turn: 0 }; S.jets.push(j); } j.x = x; j.y = y; j.h = h; j.seen = S.t; },
    leaf(x, y, land, dx) { S.leaves.push({ x0: x, y0: y, x, y, land, dx, t: 0 }); },
    step(dt) { S.t += dt; for (const k of ['rings', 'smacks', 'bits', 'drops', 'crowns', 'puffs', 'notes', 'glints', 'leaves', 'jets', 'smoke', 'bubbles', 'seeds']) for (const q of S[k]) q.t += dt;
      for (const b of S.bits) { b.vy += U * 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      for (const p of S.puffs) if (p.t > 0) { if (p.brow !== undefined && !p.free) { p.vx = 0; if (p.y < p.brow - 0.2 * X.wide(p)) { p.free = p.t; p.vx = p.side; } } p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= 1 - dt * 1.4; }
      for (const d of S.drops) if (d.t > 0) { d.x += d.vx * dt; d.y += d.vy * dt; d.vz -= U * 1.9 * dt; d.z += d.vz * dt; if (d.z < 0) { d.dead = 1; if (S.rings.length < 60) S.rings.push({ x: d.x, y: d.y, r: U * 0.012, t: 0, cut: Math.floor(random() * 2), life: 0.5, wet: 1 }); } }
      for (const j of S.jets) if ((j.next -= dt) < 0 && j.h > 0.02 * U) { j.next = 0.17; j.turn++; X.ripple(j.x, j.y, clamp(j.h * 0.17, 0.014 * U, 0.03 * U), 0, 1); X.drops(j.x, j.y, 2, { r: j.h * 0.12, z: j.h * 0.62, up: [0.02, 0.12], out: [0.05, 0.11], from: j.turn * 2.1 }); } S.jets = S.jets.filter(j => S.t - j.seen < 0.05);
      for (const f of S.leaves) { const k = f.t / 1.9, w = k * 10; if (k < 1) { f.y = lerp(f.y0, f.land, k + 0.045 * Math.sin(k * 12.6) * (1 - k)); f.x = f.x0 + Math.sin(w) * U * 0.03 * (1 - k * k) + f.dx * k; } else if (!f.down) { f.down = 1; X.ripple(f.x, f.land, U * 0.03); } else f.x += U * 0.006 * dt * Math.sign(f.dx || 1); }
      for (const r of S.smoke) if (r.t > 0) { r.y -= U * (0.1 - 0.045 * r.t) * dt; r.x += U * 0.014 * dt; } S.smoke = S.smoke.filter(r => r.t < 1.4);
      for (const b of S.bubbles) { if (b.t > 0 && b.t < b.life) b.y -= U * 0.036 * dt; else if (b.t >= b.life && !b.last) { b.last = b.life + 0.08; X.ripple(b.x, b.y, U * 0.012, 0, 1); S.rings[S.rings.length - 1].life = 0.5; } } S.bubbles = S.bubbles.filter(b => !b.last || b.t < b.last);
      for (const s of S.seeds) { const k = Math.min(1, dt * 3); s.vx += (s.wx + Math.sin(s.t * 2.2 + s.a) * U * 0.035 - s.vx) * k; s.vy += (s.wy + Math.cos(s.t * 1.7 + s.a) * U * 0.012 - s.vy) * k; s.x += s.vx * dt; s.y += s.vy * dt; } S.seeds = S.seeds.filter(s => s.t < s.life);
      S.rings = S.rings.filter(r => r.t < r.life); S.smacks = S.smacks.filter(s => s.t < X.lasts(s)); S.bits = S.bits.filter(b => b.t < b.life); S.drops = S.drops.filter(d => !d.dead); S.crowns = S.crowns.filter(q => q.t < q.life); S.puffs = S.puffs.filter(p => p.t < p.life); S.notes = S.notes.filter(n => n.t < 1.25); S.glints = S.glints.filter(g => g.t < 0.6); S.leaves = S.leaves.filter(f => f.t < 6); },
    lasts: s => (/star|gold/.test(s.kind) && !calm ? 0.055 : 0) + L.STROKES[s.kind].life,
    // how old a puff is, 0 to 1 from the moment it may open, and how wide
    aged: p => (p.brow !== undefined && !p.free ? 0 : (p.t - (p.free || 0)) / (p.life - (p.free || 0))), wide(p) { const d = p.r * 2 * (0.7 + X.aged(p) * 1.5); return p.brow === undefined ? d : p.free ? lerp(Math.min(d, p.small || d), d, clamp((p.t - p.free) / 0.12)) : Math.min(d, p.small || d); },
    ring(c, x, y, r, age, cut, flat, col = LIGHT[hour]) { const q = L.ringPath(r, age, cut, flat); for (const [dx, dy, paint] of r > 14 ? [[-0.7, 0.9, SHADE], [0, 0, col]] : [[0, 0, col]]) { c.save(); c.translate(x + dx, y + dy); c.scale(q.k, q.k); c.fillStyle = paint; c.fill(q.path); c.restore(); } },
    // the crown, from its outlines: part 'back', 'front', or both. q: { x, y, r, t, life, landing }
    wall(c, q, part) { const p = q.t / q.life, step = p < 0.26 ? 0 : p < 0.68 ? 1 : 2, P = L.crownPath(step, q.landing ? 9 : 7), w = q.r * (q.landing ? 4.4 : 5), k = w / 100, C = CROWN[hour], e = clamp(w * 0.005, 0.45, 1.3); c.save(); c.translate(q.x, q.y); c.scale(k, k);
      const lay = n => { if (!P[n]) return; const [col, edge] = C[n]; if (edge) { c.save(); c.translate(0.68 * e / k, -0.73 * e / k); c.fillStyle = edge; c.fill(P[n]); c.restore(); } c.fillStyle = col; c.fill(P[n]); };
      if (part !== 'front') { lay('back'); lay('floor'); } if (part !== 'back') { lay('front'); c.clip(P.front); lay('shade'); } c.restore(); },
    drop(c, d) { const v = d.vz / U, f = v > 0.26 ? 0 : v > 0.08 ? 1 : v > -0.08 ? 2 : v > -0.26 ? 3 : 4; put(c, 'drop.water', f, d.x, d.y - d.z, d.px * 1.76); },
    water(c) { for (const r of S.rings) if (r.t > 0) { const k = r.t / r.life; X.ring(c, r.x, r.y, r.r * (0.5 + k * 1.5), k, r.cut, undefined, r.wet ? WET : LIGHT[hour]); }
      if (S.drops.length < 26) for (const d of S.drops) if (d.t > 0) put(c, 'drop.shadow', 0, d.x, d.y, d.px * 1.4); for (const f of S.leaves) if (f.down) { const t = f.t - 1.9; put(c, 'leaf.afloat', t > 3.7 ? 3 : t > 3.2 ? 2 : Math.floor(t * 1.8) % 2, f.x, f.land, U * 0.049); } },
    // a snippet does not turn, it shows the next of its eight pictures; at the end it stays edge on, and is gone
    scraps(c, back) { for (const b of S.bits) { if (!!back !== !!(b.back && S.backAt === S.t)) continue; const last = b.life - b.t < 0.07, i = last ? 2 : ((Math.floor(b.at + b.t * b.spin) % 8) + 8) % 8; put(c, 'bit.' + b.of, b.shape + i, b.x, b.y, b.px); } },
    behind(c) { S.backAt = S.t; X.own(c, 'back'); X.scraps(c, 1); for (const d of S.drops) if (d.back && d.t > 0) X.drop(c, d); },
    // stars and strokes. which 'own': your own star, for its three pictures; 'back': behind everybody, and there go its nine strokes as well; 'rest': all the others. (With the strokes in front of him, a fly off his own
    // head put tusks into his open mouth and a splinter across his eye.) On the page nobody calls X.behind, and star and strokes stay together
    own(c, which) { for (const s of S.smacks) { const his = /star|gold/.test(s.kind), star = his && !calm ? 0.055 : 0, first = his && s.t < star; if (which !== (first ? 'own' : (his || s.back) && S.backAt === S.t ? 'back' : his ? 'own' : 'rest')) continue; if (first) { const f = Math.min(2, Math.floor(s.t / star * 3)); put(c, s.gold ? 'star.gold' : page ? 'star.page' : 'star.hit', (f + s.cut) % 3, s.x, s.y, s.r * 2.37 * [0.78, 0.9, 1][f]); continue; }
        const p = L.strokes(s.x, s.y, s.r, s.kind, (s.t - star) / L.STROKES[s.kind].life, s.a, s.cut).filter(([[u, v]]) => !s.only || (s.only === 'upper' ? v < s.y - 0.14 * s.r : Math.abs(v - s.y) < Math.abs(u - s.x))), e = clamp(s.r * 0.045, 0.8, 2.6); c.fillStyle = 'rgba(6,18,24,.5)'; c.fill(L.path(p, -e, e * 1.07)); const [lit, col] = s.gold ? ['#ffd46a', '#f6bb45'] : page ? ['#5f9a98', '#2f6971'] : ['#fff8d9', '#f7e7b7']; c.fillStyle = lit; c.fill(L.path(p, 0.55, -0.6)); c.fillStyle = col; c.fill(L.path(p)); } },
    hits(c) { S.hitsAt = S.t; X.own(c, 'own'); },
    air(c) { for (const q of S.crowns) if (!q.hold) X.wall(c, q); for (const j of S.jets) if (j.h > 2) X.jet(c, j.x, j.y, j.h, j.t);
      for (const d of S.drops) if ((!d.back || S.backAt !== S.t) && d.t > 0) X.drop(c, d);
      for (const p of S.puffs) if (p.t > 0) { const k = X.aged(p), f = k < 0.24 ? 0 : k < 0.62 ? 1 : 2, w = X.wide(p), tiny = !f && w < 48 && table.things['puff.' + p.of + '.small']; put(c, 'puff.' + p.of + (tiny ? '.small' : ''), tiny ? p.cut / 3 : p.cut + f, p.x, p.y, w); }
      if (S.hitsAt !== S.t) X.own(c, 'own'); X.own(c, 'rest');
      X.scraps(c, 0);
      for (const f of S.leaves) if (!f.down) put(c, 'leaf.falling', Math.floor(f.t / 1.9 * 20) % 8, f.x, f.y, U * 0.049);
      for (const n of S.notes) { const k = n.t / 1.25, sway = Math.sin(n.t * 5) * n.d, f = k > 0.92 ? 4 : k > 0.8 ? 3 : sway < -0.35 ? 0 : sway > 0.35 ? 2 : 1; put(c, n.gold ? 'note.gold' : 'note', f, n.x + sway * U * 0.006, n.y - U * 0.085 * (1 - (1 - k) ** 2), n.z * 2.35 * (k < 0.1 ? 0.5 + k * 5 : 1)); }
      for (const r of S.smoke) if (r.t > 0) { const k = r.t / 1.4, f = k < 0.3 ? 0 : k < 0.62 ? 1 : k < 0.86 ? 2 : 3; put(c, 'house.smoke', f, r.x, r.y, 2 * U * lerp(0.009, 0.026, Math.sqrt(k)) / [0.66, 0.86, 0.95, 1][f]); }
      for (const b of S.bubbles) if (b.t > 0) { const k = b.t / b.life, f = k >= 1 ? 3 : k < 0.35 ? 0 : k < 0.7 ? 1 : 2; put(c, 'water.bubble', f, b.x, b.y, b.px); }
      for (const s of S.seeds) { const q = Math.sin(s.t * 1.6 + s.a), end = clamp((s.life - s.t) / 0.5, 0.35, 1); put(c, 'seed.fluff', q < -0.35 ? 0 : q > 0.35 ? 2 : 1, s.x, s.y, 0.0135 * U * end); }
      for (const g of S.glints) put(c, 'spark', g.t < 0.14 ? 0 : g.t < 0.42 ? 1 : 2, g.x, g.y, g.px); } };
  return X; };
Object.assign(root.FXPLAY, { LIGHT, CROWN });
})(typeof self !== 'undefined' ? self : globalThis);
