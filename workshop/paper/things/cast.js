/* CAST: what every animal of the game delivers. You write ONE drawing and ONE table; CAST makes every picture out of them that the game wants.

     CAST.kind('wood', draw, table);                       in your own file, things/kin-....js
     ../castexample.js    a skeleton of forty lines, to copy        cast.you.js    a finished one, to read
     node castcheck.js wood out.png                        shows all of it and says what does not fit          (in paper/)
     node castwarts.js wood                                finds 68 places for warts (only who can be played)
     node castbake.js wood cane --key kin-wood-cane        writes the lists, bakes the sheets, writes the data

   UNITS: 100 = its size, (0, 0) = the ground under its middle, up is minus. Everything lies within -140 .. 140 and -130 .. 45; who is larger gives table.box and says so.

   1. THE DRAWING   draw(h, o, to) paints the front animal from the back to the front. h is the hand, already seeded.
   Before each part stands  if (to('back')) { .. }   It says whether this part is wanted now, and sets the scissors to a number that belongs to the part: so a part is cut the same, alone or with all the others,
   and what you change in the belly never changes the edge of the head. Parts, in this order; what an animal does not have is left out:
     legs           shin and foot, only if o.legs; behind everything, outside the hands, down to 75 to 90 below the ground
     toeL toeR      hind toes, only if not o.legs. As parts of their own they lift when somebody touches the foot (then the table has ankles)
     back           all that is behind the belly, folded thighs too          belly        with the throat, which is a fold and a piece of its own: a thin bow there is a second mouth, and it smiles
     arms           arm and fingers one piece. If o.legs they hang too, limp, for there is no ground to lean on. A part of its own: whatever breathes lies under them
     throat         the sac, if there is one. It lies over the arms         jaw          lower jaw, and the lip of the shut mouth
     inside         the dark bowl and the lower lip, only if the mouth is open        shade   the shadow of the upper lip on it: CAST.shade(h, outline of the hole)
     tongue         nobody cuts it: from mouth 0.4 up CAST lays it between inside and shade, flat on the floor and in the dark. That is why you give back rim and roof, and say mouth.root
     head           with nose, folds, own warts and the cut of the shut mouth           eyes    CAST.eyes(..)      lip     only if it is open: the lower lip once more, it lies over the root of the tongue
   o, always complete:
     open           0 .. 1 the jaw goes down, the head up by a tenth, the corners of the mouth stay. 0.02 and less is shut
     breath, puff   0 .. 1 the throat rises; 0 .. 1 the sac is full
     lid            [left, right] how far each eye is open: 0.95 wide with fear, 0.72 up, 0.5 half, 0.34 bored, 0.2 low, -0.08 dropping, -1 shut, -2 squeezed shut
     look           [[x, y], [x, y]] where each eye looks, -1 .. 1
     sink, full     [left, right] 0 .. 1 the eye goes into the head, 3 units down and shut, and the dome comes down with it (it swallows); 0 .. 1 the cheek is full: a ball at the corner of the mouth, not a wider face
     legs           0 it sits; 1, 2 it hangs, and legs and arms swing to the left, to the right
     tongue         0: something comes out of the mouth or goes in, and whoever paints that wants the mouth empty. Otherwise nothing does. Only for him are these two different mouths
     far            1: few pieces, thick ones: it will be 50 px wide or less
     eye, pupil     eye 0 or 1: only this one is wanted. pupil 0: without pupils, for the game moves them. CAST.eyes does both
   It gives back { rim, roof, eyes, holes }, also when only one part is wanted:
     rim, roof      lower and upper lip of the open mouth, each as points from left to right          eyes   [[x, y], [x, y]] where they are now
     holes          [points, points] the outline of the hole of each eye, nothing if it is shut. CAST.eyes gives it
   Older drawings that listen to h.shut and h.gaze: both are set as well.
   IN THE AIR (o.legs) nothing carries it, so nothing of it is level any more. It is not a rare pose: whoever is bought falls from the sky in it, and whoever is picked up hangs in it as long as the finger likes. Cut
     back and belly once more for it: a sack, narrower and a third longer, the thighs let down until the knees are 25 to 35 below the ground, and lowest of all the belly, 10 units at least and better 18 below what is
     beside it. With the sitting body between hanging arms it is a table with four legs, also in black. castcheck.js measures it. Head, throat and shoulders stay where they are.

   2. THE OPEN MOUTH, by which this whole game is judged first
     An open mouth is widest BELOW its corners, never at them. Its sides go straight down from the corners, or even outwards a little, and only then round to a flat bottom; the corners hang 5 to 9 units
     lower than the middle of the upper lip. Widest at the corners and round below, it is a slice of melon: he laughs, whatever his eyes say.
     Its bottom is a heavy lip: flat, or even a hair higher in the middle than at its two ends. As soon as it hangs like a rope it smiles.
     It is ONE dark hole. No red floor, no lighter wall, no pink, for that is the tongue of a laughing emoji. The lip is pale only under the flat bottom and has run out long before the corners (CAST.lip does that).
     A mouth opens as a flat slot, like a letter box, and only then does the jaw fall, as a broad U, not as a V. So cut each outline three times: shut, wide open, a crack open (CAST.between).
     HE has two of them. With his tongue out, or a fly going in, it is the funnel of the approved picture: there the tongue fills it, and nobody looks for a smile. Empty, the same funnel laughs. So for the croak, the
     yawn, the burp and the sneeze he has a heavy one like everybody else. You need only one: take it from castexample.js.
     Lids go with it. From 0.6 up: bored, half, low, dropping. Shut, squeezed or wide eyes over a mouth that is wide open laugh, so it yawns with 'drop', sneezes with 'tight' at 0.4, falls with 'wide' at 0.2.
     Only who is tickled may laugh: he gets the empty funnel (castpose.js: laughs). castcheck.js measures the mouth and says so when it is a smile

   3. THE TABLE
     seed           which cut of the scissors             lid     the lids at rest (0.34)             fit     how much of its nominal size it is shown at (0.72)
     big: 1         one can play as it: set L             pond: 0 it never sits in the pond: no set P             wide    css px of 100 units on a wide page, out of your parcel
     sac: 1         it has one                            sings   { eyes: 'low' }  what else it does when it sings
     eyes           [[x, y, rx, ry, tilt], [..]]          pupil   'bar' lying, 'slit' upright, 'dot', or points in radii of the eye
     mouth          { corners: [[x, y], [x, y]], root: [x, y] }   of the shut mouth. root: where the tongue starts, behind the middle of the lower lip when it is wide open
     nose           [x, y, radius]                        belly   [x, y, rx, ry]  for light, heart and Moon          hat    [x, y, turn, size]
     pad            radius of its leaf. The data also say padFull, the leaf under a full stomach; in between it grows with the stomach          water   y of the water when only forehead and eyes are out
     warts          three places [x, y, radius] on bare skin; for big ones the 68 of castwarts.js, which wants to know: skin, its paint; marks [..], the paints of patches; more in castwarts.js
     ankles         [[x, y, slide], [..]]  the pins of toeL and toeR, and how far they slide out when they turn up          last   [x, y] where the last of a fly looks out of the shut mouth
     down           ([x, y]) => [x, y]   where a place on a folded thigh is when it hangs, and nothing for places that stay. Only for the big ones, for their warts
     rests          { side: (h, o) => .., asleep: (h, o) => .. }   the drawings in which it only rests; they get the same o
     sharp: 1       a third sheet for screens on which 100 units are more than 380 dots. Only for him: he alone is that large
     far, face      (h, o, to) => ..  cuts of their own for 50 px and for the face (44 px and less); they give back rim and roof too. Without them draw is asked with far: 1, for the face only from the jaw on
     lids, faces    more than the usual ones: ['rise'], { cross: { gaze: [[1, 0], [-1, 0]] } }          farwide   px of set F (50)          box   [left, top, right, bottom] if -140 .. 50 is not enough

   4. WHAT COMES OUT   (CAST.SETS says it to programs: thing -> names of its frames, in their order)
     wood, wood.front       the whole animal, for anybody's picture:  KIT.paint(c, 'wood', x, y, px, { arg: { eyes: 'shut', gaze: [1, 0], open: 1, sink: 'left', full: 'both', legs: 1 } })
     wood.L.body            without its arms: body, air1 .. air7 (breath), sag1 .. sag5 (it gives way to the jaw); all but the first are patches
     wood.L.hung            hung: the same in the air, a whole picture, instead of body and its patches. It holds its breath there
     wood.L.arms            arms, limp0, limp1 (it hangs)          wood.L.sac   sac1 .. sac5, only if it has one
     wood.L.mouth           m1 .. m5: jaw, dark, tongue and shadow of an open mouth from which nothing comes. Something comes out or goes in: jaw1 .. jaw5, what it is, wood.L.shade s1 .. s5, and lip1 .. lip5 over its root
     wood.L.jaw .head .lip .eye0 .eye1 .legs .toeL .toeR .wart .last       the other parts, CAST.big. The eyes stand round their own middle, without pupils. castpose.js puts them together
     wood.P.rest            rest, and as patches over it shut, left, right, up          wood.P.side ..   the same for each of the resting ones
     wood.P.open            half, all, with its tongue in the dark, and lick: all, but empty, for the moment in which the tongue is out and the game paints it
     wood.P.puff            puff1, puff2, puff3       wood.P.sunk       wood.P.hang  hang1, hang2
     wood.far               rest, shut, open, hanging, up                                wood.head        rest, shut, up, open, and yours
     Every one of these pictures can be had by its name, for anybody's own picture: wood.far@hanging, wood.head@shut, wood.P.rest@left. A name that does not exist gives the first one, and nobody warns you               */
(function (root) {
'use strict';
const KIT = root.KIT, K = root.PAPERKIT, C = root.COLOURS, { ell, curve, lerp, clamp } = K, CAST = { KINDS: {}, SETS: {} };

/* ================= the pose: what the caller says, and what the drawing gets ================= */
CAST.PARTS = ['legs', 'toeL', 'toeR', 'back', 'belly', 'arms', 'throat', 'jaw', 'inside', 'shade', 'head', 'eyes', 'lip', 'tongue']; // the tongue stands last only for the sake of the scissors' numbers: it is laid after inside
CAST.LIDS = { wide: 0.95, up: 0.72, half: 0.5, rise: 0.43, bored: 0.34, low: 0.2, drop: -0.08, shut: -1, tight: -2 };
CAST.FACES = { rest: {}, shut: { eyes: 'shut' }, up: { eyes: 'up', gaze: [0, -1] }, open: { open: 1 } }; // so small the lid has to go right up, or nobody sees that it looks anywhere
const lidOf = v => (typeof v === 'string' ? CAST.LIDS[v] : v);
const pair = v => (v === 'left' ? [1, 0] : v === 'right' ? [0, 1] : v === 'both' ? [1, 1] : Array.isArray(v) ? v : [v || 0, v || 0]);
CAST.pose = (o, t) => {
  const sink = pair(o.sink), look = Array.isArray(o.gaze) ? (Array.isArray(o.gaze[0]) ? o.gaze : [o.gaze, o.gaze]) : [[0, 0], [0, 0]];
  const eyes = o.eyes === undefined ? t.lid : o.eyes, lid = (Array.isArray(eyes) ? eyes : [eyes, eyes]).map(lidOf).map((v, i) => (sink[i] > 0.5 ? Math.min(v, -1) : v)); // an eye that has gone in is shut
  return { ...o, open: o.open || 0, breath: o.breath || 0, puff: o.puff || 0, lid, look, sink, full: pair(o.full), legs: o.legs || 0, far: o.far || 0, pupil: o.pupil === undefined ? 1 : o.pupil };
};
// what belongs to the hand: seed, and what older drawings listen to
const handFor = (h, t, p) => { const H = h.at(0, 0, 1, 0, { seed: t.seed }); H.shut = p.lid[0] < -0.5 && p.lid[1] < -0.5 ? 1 : 0; if (p.look[0][0] || p.look[0][1]) H.gaze = p.look[0]; return H; };
/* the big one is ONE picture that is only shown smaller or larger, so its shadows and edges grow with it. They are those of the approved picture. All the others follow the rule of the kit */
const large = H => { H.lift = 0.672 * H.k; H.thick = 0.711 * H.k; return H; };

CAST.run = (id, h, o = {}, set = 'P') => {
  const t = CAST.KINDS[id], small = set === 'F' || set === 'H', own = set === 'F' ? t.far : set === 'H' ? t.face : null, p = CAST.pose({ ...(small ? { far: 1 } : {}), ...o }, t), H = handFor(h, t, p);
  if (set === 'H' && !own && !p.part) p.part = ['jaw', 'inside', 'shade', 'head', 'eyes', 'lip'];
  if (set === 'L') large(H);
  // what lies in the open mouth is laid by CAST itself, as soon as the drawing has done the inside and asks for what comes after it. In the small sets the mouth stays one dark hole
  let empty = !small && p.tongue !== 0 && p.open > 0.38 && t.mouth && (!p.part || p.part.includes('tongue'));
  const to = (name, n) => { if (empty && AFTER.includes(name)) { empty = false; const m = t.draw(H, p, () => false); CAST.tongue(H, m.rim, m.roof, t.mouth); }
    if (p.part && !p.part.includes(name)) return false; H.n = n === undefined ? 1000 * (CAST.PARTS.indexOf(name) + 1) : n; return true; }; // n: only for him, who was cut before there was this rule
  return (own || t.draw)(H, p, to) || {};
};
const AFTER = ['shade', 'head', 'eyes', 'lip'];

/* ================= help for the drawing: take what you can use ================= */
/* an outline that moves, cut two or three times, point for point: [shut, wide open] or [shut, wide open, a crack open]. In between the points wander. at: where on the way the crack is */
const wander = (a, b, t) => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t), ...(p[2] ? [1] : [])]);
CAST.between = (P, t, at = 0.36) => (!P[2] ? wander(P[0], P[1], t) : t < at ? wander(P[0], P[2], t / at) : wander(P[2], P[1], (t - at) / (1 - at)));

/* the eye of a toad or frog, at every lid: a hole in the head, coloured paper under it, a pupil, and the lid, which is the head's own skin.
     const holes = to('eyes') ? CAST.eyes(h, o, places, { skin: S, iris: C.copper }) : [];        places: [[x, y, rx, ry, tilt], [..]] where they are now
   q   skin  its paint      iris  (gold)      pupil  'bar' 'slit' 'dot' or points      fold  the paint of its folds (darker skin)      v  the plane of the lid (0.7)
       pouch  0: no bag under it      cut  width of the cuts (2.2)      under  (hand, rx, ry) => ..  paints more into the hole, before the pupil */
CAST.eyes = (h, o, places, q) => places.map((e, i) => (o.eye === undefined || o.eye === i ? CAST.eye(h, e, i ? -1 : 1, o.lid[i], o.look[i], { ...q, bare: !o.pupil }) : null));
CAST.eye = (h, [x, y, rx, ry, tilt = 0], in1, lid, look, q) => { // in1: which way its nose is, 1 to the right, -1 to the left
  const S = q.skin, v = q.v === undefined ? 0.7 : q.v, w = q.cut || 2.2, fold = q.fold || K.mix(S, '#12202a', 0.42), e = h.at(x, y, 1, tilt), top = -ry * lid, wide = lid > 0.8, m = p => p.map(([a, b]) => [a * rx, b * ry]);
  if (q.pouch !== 0) e.piece(m([[-1.06, 0.1], [-0.92, 0.76], [-0.42, 1.26], [0.2, 1.34], [0.78, 1.02], [1.06, 0.5], [1.08, 0.05], [0, -0.1]]), S, { v: v + 0.05, lift: 1.2, edge: 0.4 });
  const skin = () => e.flat(m([[-1, -0.7], [0, -1.1], [1, -0.7], [1.05, 0.4], [0, 0.62], [-1, 0.4]]), S, { v: v - 0.08 });
  if (lid < -1.5) { // squeezed: it does not hang, it is pressed together and falls towards the nose. Two folds of skin have nowhere else to go
    const n = p => m(p.map(([a, b]) => [a * in1, b])); skin(); e.slit(n([[-1.06, -0.14], [-0.4, 0.02], [0.3, 0.24], [1.04, 0.5]]), w * 1.45); e.slit(n([[-0.9, -0.62], [-0.2, -0.46], [0.5, -0.2], [0.96, -0.02]]), w * 0.68, { col: fold }); e.slit(n([[-0.74, 0.4], [-0.1, 0.6], [0.46, 0.8]]), w * 0.6, { col: fold }); return null; }
  if (lid < -0.5) { skin(); e.slit(m([[-1.1, 0.12], [-0.4, 0.5], [0.4, 0.5], [1.1, 0.08]]), w * 1.18); e.slit(m([[-0.7, -0.5], [0, -0.28], [0.7, -0.54]]), w * 0.59, { col: fold }); return null; } // shut: a cushion, and a line that hangs
  const hole = wide ? m([[-1.02, -0.16], [-0.9, 0.4], [-0.34, 0.94], [0.4, 0.92], [0.93, 0.36], [1.02, -0.2], [0.8, -0.76], [0.24, -lid - 0.1], [-0.34, -lid - 0.08], [-0.84, -0.7]]) // wide with fear there is no lid left, only its edge
    : [[-rx, top, 1], [-rx * 0.92, Math.max(ry * 0.36, top + 1)], [-rx * 0.34, ry * 0.94], [rx * 0.4, ry * 0.92], [rx * 0.93, Math.max(ry * 0.32, top + 1)], [rx, top, 1], [0, top + ry * 0.06]];
  e.hole(hole, z => {
    if (lid > 0.6) z.flat(ell(0, 0, rx * 1.6, ry * 1.6), q.iris || C.gold, { v: 0.25, cut: 0, seed: 33 });
    z.flat(ell(0, 0, rx * 1.1, ry * 1.1), q.iris || C.gold, { v: 0.25, cut: 0 }); if (q.under) q.under(z, rx, ry);
    if (!q.bare) { const [px, py] = CAST.pupilAt(look, lid), k = wide ? CAST.FEAR : 1, P = typeof q.pupil === 'object' ? q.pupil : CAST.PUPILS[q.pupil || 'bar']; z.flat(P.map(p => [rx * (px + p[0] * k), ry * (py + p[1] * k)]), C.black, { flat: 1, cut: 0, tk: 0, raw: 1 }); }
  }, { deep: 2 });
  if (wide) e.slit([[-rx * 1.04, -ry * 0.4], [-rx * 0.78, -ry * 0.82], [-rx * 0.28, top - ry * 0.12], [rx * 0.28, top - ry * 0.14], [rx * 0.78, -ry * 0.88], [rx * 1.04, -ry * 0.46]], w * 0.95);
  else { e.flat([[-rx * 0.9, -ry * 0.7], [-rx * 0.3, -ry * 1.3], [rx * 0.5, -ry * 1.32], [rx * 1.1, -ry * 0.76], [rx * 1.1, top], [0, top + 0.6], [-rx * (lid < 0.2 ? 1 : 0.9), top - 0.6]], S, { v });
    e.slit([[-rx * 1.16, top - 0.4], [-rx * 0.4, top + 0.6], [rx * 0.4, top + 0.6], [rx * 1.16, top - 0.4]], w); }
  const a = tilt * K.D, c = Math.cos(a), s = Math.sin(a); return curve(hole, true, 2).map(p => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]);
};
// where the pupil is, in radii of the eye, when the eye looks at [x, y]; how much smaller it is when it is wide with fear; and the pupils themselves, in radii of the eye
CAST.pupilAt = ([x, y], lid) => [clamp(x * 0.33 + 0.02, -0.33, 0.34), clamp(y < 0 ? lerp(0.04, -0.26, -y) : lerp(0.04, 0.24, y), Math.max(-0.3, 0.12 - lid), 0.3)];
CAST.FEAR = 0.76;
CAST.PUPILS = { bar: ell(0, 0, 0.6, 0.47, 0, 28), dot: ell(0, 0, 0.52, 0.52, 0, 24), slit: curve([[0, -0.82, 1], [0.2, -0.3], [0.2, 0.3], [0, 0.82, 1], [-0.2, 0.3], [-0.2, -0.3]], true, 0.08).map(p => [p[0], p[1]]) };

/* the lower lip: one pale band along a line. Shut it is a thread. Open it lies only under the flat bottom of the mouth and has run out before the sides go up: a light line that reaches the corners is a smile.
   again: the second time, over the root of the tongue. q: { min 2.1, max 3.4 } how thick when shut and when open; { ends 3.4, by 0.4 } how soon it runs out, and from which mouth on. Only his funnel has { ends: 1.5, by: 1 } */
CAST.lip = (H, line0, col, t, again, q = {}) => {
  const h = H.at(0, 0, 1, 0, { seed: 404 }), line = curve(line0, false, 0.8).map(p => [p[0], p[1]]), n = line.length - 1, thick = lerp(q.min || 2.1, q.max || 3.4, t), ends = lerp(0.7, q.ends || 3.4, clamp(t / (q.by || 0.4))), wide = u => 0.15 + thick * Math.pow(Math.sin(Math.PI * u), ends);
  const low = line.map((p, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(n, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * wide(i / n), p[1] + (b[0] - a[0]) / l * wide(i / n)]; });
  h.piece([...line, ...low.reverse()], col, { raw: 1, cut: 0, seed: 9, v: 0, lift: again ? 0 : 0.9, edge: again ? 0 : 0.4, tex: 'chalk', tk: 0.62 });
};
/* what lies in an open mouth from which nothing comes: its tongue, flat on the floor behind the lower lip, as broad as it is where it comes out, and in the dark. A tongue has the colour of a tongue only in the light:
   pink in an empty mouth is a laughing emoji, whether it stands up like a slab, lies there as a mound or as two flat lobes (all three were tried, proof/cast-8.jpg). With no eyes on it, one knows it by its crease and
   the dent in its rim. When it shoots out it comes from behind the same lip, from the same width: nothing has to be taken away first */
CAST.DARKTONGUE = ['#74293d', '#5b2230', '#4a1a28']; // the tongue in the dark, its side turned from the lamp, its crease
CAST.tongue = (h, rim, roof, { corners: [l, r], root: from }) => {
  const k = (r[0] - l[0]) / 106.6, low = Math.max(...rim.map(p => p[1])), high = 0.31 * (low - Math.min(...roof.map(p => p[1]))), H = h.at(0, 0, 1, 0, { seed: 21 }), [col, side, cut] = CAST.DARKTONGUE;
  const at = P => P.map(([x, y]) => [from[0] + 4 * k + x * k, y > 1 ? low + y * k : low - y * high]), flat = { tk: 0.4 }; // y: up to 1 in heights of the tongue above the lip, more than 1 in units below it
  H.on(H.path([...rim, ...roof.slice().reverse()].map(p => H.T(p))), () => { const P = H.piece(at([[-45, 8], [-48.6, 0.26], [-43, 0.7], [-29, 0.93], [-14, 0.97], [-6, 0.82], [2, 0.96], [18, 1], [33, 0.9], [42.6, 0.56], [44.4, 0.2], [40, 8]]), col, { lift: 1.2, edge: 0.6, ek: 0.12, turn: 9, soft: 0.4, ...flat });
    H.on(P, () => { H.flat(at([[-70, 9], [-70, 1], [-35, 1], [-31, 0.5], [-24, 0.2], [-22, 9]]), side, flat); H.slit(at([[-1, 5], [-1.6, 0.2], [-4, 0.5], [-6, 0.8]]), 2.4 * k, { col: cut }); }); });
};
// the shadow the upper lip throws on what lies in the open mouth. outline: the hole, in units: lower lip from left to right, then the upper one back
CAST.shade = (h, outline, deep = 6.6) => {
  if (h.mono) return; const c = h.c, P = outline.map(p => h.T(p)), [lx, ly] = h.light.dir, d = deep * h.k, q = new Path2D();
  c.save(); c.clip(h.path(P)); q.rect(-9999, -9999, 29999, 29999); h.path(P, -lx * d, -ly * d, q); c.fillStyle = K.css(h.light.shade, 0.5); c.fill(q, 'evenodd'); c.restore();
};
// a wart: one small round touch, a little lighter than the paper it lies on. tone: how that paper is turned to the Moon, size: large, middling, small, cut: two of each
CAST.WARTS = [4, 2.8, 1.8];
CAST.wart = (h, paint, { tone = 2, size = 1, cut = 0 }) => {
  const H = large(h.at(0, 0, 1, 0, { seed: 700 + size * 10 + cut })), r = CAST.WARTS[size], v = tone > 4 ? 0.3 : [-0.3, 0, 0.35, 0.6, 0.8][tone], P = H.dab(0, 0, r * 1.15, r, cut ? 24 : -14, paint, { v, lift: [1.5, 1.2, 0.9][size], edge: [0.7, 0.6, 0.5][size], tk: 0.2, n: 8 - size });
  if (!size) H.on(P, () => H.flat([[-r, -r * 1.6], [r * 0.1, -r * 0.5], [r * 0.7, r * 0.5], [r * 2, r], [r * 2, -r * 2]], paint, { v: v + 0.3, cut: 0, tk: 0 }));
};

/* ================= the sets: name of a frame, and what the drawing is told for it ================= */
const MOUTHS = CAST.MOUTHS = [0, 0.2, 0.4, 0.6, 0.8, 1], open = MOUTHS.slice(1), steps = (name, list, f) => Object.fromEntries(list.map((v, i) => [name + (i + 1), f(v)]));
// the steps of breath: [breath, puff]. Who has a sac needs few of them, for the sac is a part of its own; the others blow up their throat a little further in the last two
CAST.air = t => (t.sac ? [[0.5, 0], [1, 0]] : [[0.2, 0], [0.4, 0], [0.6, 0], [0.8, 0], [1, 0], [1, 0.5], [1, 1]]);
CAST.SAC = [0.2, 0.4, 0.6, 0.8, 1];
CAST.lids = t => ['wide', 'up', 'half', 'bored', 'low', 'drop', 'shut', 'tight', ...(t.lids || []).filter(n => n !== 'tight')];
const OUT = v => ({ open: v, tongue: 0 }); // the mouth for something that comes out of it, or goes in
CAST.big = t => ({
  body: { part: ['back', 'belly', ...(t.ankles ? [] : ['toeL', 'toeR'])], patch: 1, frames: { body: {}, ...steps('air', CAST.air(t), ([breath, puff]) => ({ breath, puff })), ...steps('sag', open, v => ({ open: v })) } },
  hung: { part: ['back', 'belly'], frames: { hung: { legs: 1 } } }, // another outline altogether, so it is no patch: a patch cannot take paper away
  arms: { part: ['arms'], frames: { arms: {}, limp0: { legs: 1 }, limp1: { legs: 2 } } },
  ...(t.sac ? { sac: { part: ['throat'], frames: steps('sac', CAST.SAC, puff => ({ puff, breath: 1 })) } } : {}),
  jaw: { part: ['jaw', 'inside'], frames: { jaw0: {}, ...steps('jaw', open, OUT), cheeks: { full: 'both' } } },
  mouth: { part: ['jaw', 'inside', 'tongue', 'shade'], frames: steps('m', open, v => ({ open: v })) }, // the same without anything coming out of it: jaw, dark, tongue and shadow in one
  shade: { part: ['shade'], frames: steps('s', open, OUT) },
  head: { part: ['head'], frames: { head0: {}, ...steps('head', open, v => ({ open: v })), sink1: { sink: 0.5 }, sink2: { sink: 1 }, sinkL: { sink: 'left' }, sinkR: { sink: 'right' }, cheeks: { full: 'both' } } },
  lip: { part: ['lip'], frames: steps('lip', open, OUT) },
  ...Object.fromEntries([0, 1].map(i => ['eye' + i, { part: ['eyes'], eye: i, pupil: 0, frames: Object.fromEntries(CAST.lids(t).map(n => [n, { eyes: n }])) }])),
  legs: { part: ['legs'], frames: { legs0: { legs: 1 }, legs1: { legs: 2 } } },
  ...(t.ankles ? { toeL: { part: ['toeL'], frames: { toeL: {} } }, toeR: { part: ['toeR'], frames: { toeR: {} } } } : {})
});
const PATCHES = { rest: {}, shut: { eyes: 'shut' }, left: { gaze: [-1, 0] }, right: { gaze: [1, 0] }, up: { gaze: [0, -1], eyes: 'half' } };
CAST.pond = t => ({
  rest: { patch: 1, frames: PATCHES }, open: { frames: { half: { open: 0.5 }, all: { open: 1 }, lick: { open: 1, tongue: 0 } } },
  ...(t.sac ? { puff: { frames: steps('puff', [1 / 3, 2 / 3, 1], v => ({ ...t.sings, puff: v })) } } : {}),
  sunk: { frames: { sunk: { sink: 'both' } } }, hang: { frames: { hang1: { legs: 1, eyes: 'wide' }, hang2: { legs: 2, eyes: 'wide' } } }
});
const FAR = { rest: {}, shut: { eyes: 'shut' }, open: { open: 1 }, hanging: { legs: 1, eyes: 'wide' }, up: { eyes: 'up', gaze: [0, -1] } };

/* ================= entering a kind ================= */
CAST.kind = (id, draw, table) => {
  const t = CAST.KINDS[id] = { id, draw, seed: 3, lid: 0.34, fit: 0.72, pond: 1, pupil: 'bar', wide: 100, box: [-140, -130, 140, 100], ...table }, sets = CAST.SETS[id] = {}, points = CAST.points(t);
  const enter = (name, o, f) => { if (KIT.THINGS[name] && KIT.THINGS[name].file !== KIT.busy) delete KIT.THINGS[name]; KIT.thing(name, { seed: t.seed, ...o }, f); };
  // without a name one gets the first frame, and not the animal at rest: wood.P.hang hangs
  const put = (set, name, q, o = {}, f) => { const { frames, patch, ...arg } = q; (sets[set] = sets[set] || {})[name] = Object.keys(frames); enter(name, { box: t.box, frames: Object.values(frames), coats: frames, ...(patch ? { patch } : {}), arg: { ...Object.values(frames)[0], ...arg }, ...o }, f || ((h, a) => CAST.run(id, h, a, set))); };
  // the whole animal. 'you' alone stays the one of the kit, for others have built on it: mine is you.front
  for (const n of KIT.THINGS[id] && KIT.THINGS[id].file !== KIT.busy ? [id + '.front'] : [id, id + '.front']) enter(n, { points }, (h, a) => CAST.run(id, h, a, 'P'));
  if (t.big) {
    const B = CAST.big(t); for (const n in B) { const e = n.startsWith('eye') ? t.eyes[+n[3]] : null; put('L', id + '.L.' + n, B[n], e ? { box: [-30, -30, 30, 30] } : n === 'body' ? { points } : {}, e ? (h, a) => CAST.run(id, h.at(-e[0], -e[1]), a, 'L') : null); }
    // the last of a fly, still looking out of the shut mouth: painted after the jaw and before the head. blueL, greenL: when the tongue came home from the left
    const m = t.mouth && t.mouth.corners; if (!t.last && m) t.last = [(m[0][0] + m[1][0]) / 2 + 2, (m[0][1] + m[1][1]) / 2 + 4];
    put('L', id + '.L.last', { frames: { blue: { coat: 'BLUE' }, green: { coat: 'GREEN' }, blueL: { coat: 'BLUE', left: 1 }, greenL: { coat: 'GREEN', left: 1 } } }, { box: [-60, -30, 60, 45] }, (h, a) => root.FLY.leftover(large(h.at(0, 0, 1, 0, { seed: 21, flip: a.left })), { coat: root.FLYCOAT[a.coat] }));
    if (t.skin) put('L', id + '.L.wart', { frames: Object.fromEntries(Array.from({ length: 30 + 6 * (t.marks || []).length }, (_, i) => ['w' + i, { tone: Math.floor(i / 6), size: (i % 6) >> 1, cut: i % 2 }])) }, { box: [-9, -9, 9, 9] }, (h, a) => CAST.wart(h, a.tone > 4 ? t.marks[a.tone - 5] : t.skin, a)); }
  if (t.pond) {
    const B = CAST.pond(t); for (const n in B) put('P', id + '.P.' + n, B[n], n === 'rest' ? { points } : {});
    for (const n in t.rests || {}) put('P', id + '.P.' + n, { patch: 1, frames: PATCHES }, {}, (h, a) => { const p = CAST.pose(a, t); return t.rests[n](handFor(h, t, p), p); }); }
  put('F', id + '.far', { frames: FAR }, { points });
  // the face fills its square: the box is that of the resting face, and all the others keep its size
  const faces = { ...CAST.FACES, ...t.faces }; let box = null; put('H', id + '.head', { frames: faces });
  Object.defineProperty(KIT.THINGS[id + '.head'], 'box', { enumerable: true, get: () => box || (box = CAST.measure(id, {}, 'H')) });
  return t;
};
// the places a program has to know, as the kit bakes them
CAST.points = t => Object.fromEntries(Object.entries({ eyeL: t.eyes && t.eyes[0], eyeR: t.eyes && t.eyes[1], mouthL: t.mouth && t.mouth.corners[0], mouthR: t.mouth && t.mouth.corners[1], root: t.mouth && t.mouth.root, nose: t.nose, belly: t.belly, hat: t.hat }).filter(q => q[1]).map(([n, p]) => [n, p.slice(0, 2)]));

/* ================= measuring, and what a program has to know ================= */
const black = (w, h) => { const g = K.Sheets.canvas(w, h).getContext('2d', { willReadFrequently: true }); return [g, KIT.hand(g, { mono: '#000000', px: 200 })]; };
// how far the paper reaches: [left, top, right, bottom] in units, without the shadow
CAST.measure = (id, o = {}, set = 'P') => {
  const R = 210, k = 2, w = 2 * R * k, [g, h] = black(w, w); CAST.run(id, h.at(R * k, R * k, k), o, set);
  const d = g.getImageData(0, 0, w, w).data; let a = 1e9, b = 1e9, e = -1, f = -1; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 99) { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; f = y; }
  return [a, b, e + 1, f + 1].map(v => Math.round((v / k - R) * 10) / 10);
};
// the first paper one meets from above at x: there lies a hat
CAST.topAt = (id, x) => { const [g, h] = black(8, 500); CAST.run(id, h.at(4 - x * 2, 400, 2), {}); const d = g.getImageData(4, 0, 1, 500).data; for (let y = 0; y < 500; y++) if (d[y * 4 + 3] > 99) return (y - 400) / 2; return 0; };
/* the table; what the drawing says of itself: heads (for each of the six mouths { eyes, rim, roof }), holes (for each eye { lid: points round its middle }); and what is measured: box, half (its width), low (how far the
   hands reach below 0), top [between the eyes, with the eyes], hanging, openTop. castbake.js writes it into things/<key>.data.json, castpose.js reads it */
CAST.about = id => {
  const t = CAST.KINDS[id], r = v => Math.round(v * 10) / 10, P = p => p && p.map(q => [r(q[0]), r(q[1])]), h = KIT.hand(K.Sheets.canvas(2, 2).getContext('2d'), { px: 300 }), out = {}, names = CAST.lids(t);
  for (const n of ['fit', 'lid', 'eyes', 'mouth', 'nose', 'belly', 'hat', 'pad', 'water', 'ankles', 'last']) if (t[n] !== undefined) out[n] = t[n];
  Object.assign(out, { lids: names, air: CAST.air(t), ...(t.sac ? { sac: CAST.SAC } : {}), pupil: (typeof t.pupil === 'string' ? CAST.PUPILS[t.pupil] : t.pupil).map(p => p.slice(0, 2).map(v => Math.round(v * 100) / 100)) });
  out.heads = MOUTHS.map(v => { const m = CAST.run(id, h, OUT(v)); return { eyes: P(m.eyes), ...(v ? { rim: P(m.rim), roof: P(m.roof) } : {}) }; });
  out.holes = [0, 1].map(i => Object.fromEntries(names.map(n => [n, (CAST.run(id, h, { part: ['eyes'], eye: i, pupil: 0, eyes: n }).holes || [])[i]]).filter(q => q[1]).map(([n, p]) => [n, P(p.map(q => [q[0] - t.eyes[i][0], q[1] - t.eyes[i][1]]))])));
  const b = CAST.measure(id); Object.assign(out, { box: b, half: r(Math.max(-b[0], b[2])), low: b[3], top: [r(CAST.topAt(id, (t.eyes[0][0] + t.eyes[1][0]) / 2)), b[1]], hanging: CAST.measure(id, { legs: 1 })[3], openTop: CAST.measure(id, { open: 1 })[1] });
  if (t.pad) out.padFull = Math.round(t.pad + CAST.GROW * out.half); if (t.big) out.swing = CAST.swing(id); // with a full stomach its feet stand further out, and so does the edge of its leaf
  if (t.warts) out.warts = { sizes: CAST.WARTS, places: t.warts, ...(t.big && t.warts.length > 3 ? CAST.aloft(id, t.warts) : {}) }; return out;
};
CAST.GROW = 0.16; // so much wider is a full stomach (castpose.js)
/* where the warts are while it hangs.   limp: those on an arm, for each swing: at the same height, and as far across the arm as they were.   hung: { number: [x, y] } those on the body that have gone down with a thigh
   (table.down). The others stay. null: there is no paper any more, leave it out for as long as it hangs */
CAST.aloft = (id, places) => {
  const t = CAST.KINDS[id], R = 150, k = 3, w = 2 * R * k, H = 260 * k, row = o => { const [g, h] = black(w, H); CAST.run(id, h.at(R * k, 140 * k, k), o, 'L'); return g.getImageData(0, 0, w, H).data; }, arms = [{}, { legs: 1 }, { legs: 2 }].map(o => row({ ...o, part: ['arms'] })), [back, belly] = ['back', 'belly'].map(n => row({ legs: 1, part: [n] }));
  const runs = (d, y) => { const out = [], j = Math.round((y + 140) * k); let a = -1; for (let x = 0; x <= w; x++) { const on = x < w && d[(j * w + x) * 4 + 3] > 99; if (on && a < 0) a = x; if (!on && a >= 0) { out.push([a / k - R, x / k - R]); a = -1; } } return out; };
  const paper = (d, x, y) => d[(Math.round((y + 140) * k) * w + Math.round((x + R) * k)) * 4 + 3] > 99, fits = (x, y, r) => Array.from({ length: 8 }, (_, i) => i * Math.PI / 4).every(a => paper(back, x + Math.cos(a) * r, y + Math.sin(a) * r) && !paper(belly, x + Math.cos(a) * r, y + Math.sin(a) * r));
  const hung = {}; places.forEach(([x, y, r, , on], i) => { if (on) return; const p = (t.down && t.down([x, y])) || [x, y]; if (!fits(p[0], p[1], r)) hung[i] = null; else if (p[0] !== x || p[1] !== y) hung[i] = p.map(v => Math.round(v * 10) / 10); });
  return { hung, limp: places.map(([x, y, r, , on]) => { if (on !== 2) return null; const at = runs(arms[0], y).find(q => x >= q[0] && x <= q[1]); if (!at) return null; const f = (x - at[0]) / (at[1] - at[0]), mid = (at[0] + at[1]) / 2;
    return [1, 2].map(i => { const q = runs(arms[i], y).filter(q => q[1] - q[0] > r * 2 + 2).sort((a, b) => Math.abs(a[0] + a[1] - 2 * mid) - Math.abs(b[0] + b[1] - 2 * mid))[0]; return q && Math.abs((q[0] + q[1]) / 2 - mid) < 30 ? Math.round((q[0] + f * (q[1] - q[0])) * 10) / 10 : null; }); }) };
};
/* legs and arms swing in two pictures, one for each side. swing says how far they are from each other: { legs: [y, k], arms: [y, k] }: a place v units below y is v * k from the middle, to the left in one picture and to the right in the other.
   So castpose.js can pull each picture over until they meet, and nobody sees them change */
CAST.swing = id => {
  const R = 150, k = 2, w = 2 * R * k, H = 260 * k, out = {}; for (const part of ['legs', 'arms']) { const [A, B] = [1, 2].map(legs => { const [g, h] = black(w, H); CAST.run(id, h.at(R * k, 140 * k, k), { legs, part: [part] }, 'L'); return g.getImageData(0, 0, w, H).data; }), P = [];
    for (const [a, b] of [[0, w / 2], [w / 2, w]]) for (let y = 0; y < H; y += 4) { const m = [A, B].map(d => { let s = 0, n = 0; for (let x = a; x < b; x++) if (d[(y * w + x) * 4 + 3] > 99) { s += x; n++; } return n > 6 ? s / n : null; }); if (m[0] !== null && m[1] !== null) P.push([y / k - 140, (m[1] - m[0]) / 2 / k]); }
    if (P.length < 9) continue; const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n, s = P.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / (P.reduce((a, p) => a + (p[0] - mx) ** 2, 0) || 1); if (s > 0.004) out[part] = [Math.round(mx - my / s), Math.round(s * 1000) / 1000]; }
  return out;
};
/* acts of the big ones, in numbers: how wide the mouth is, which lids go with it, how it is pressed together (squash), and for the hop [seconds, units up, squash]. castbake.js puts them into the data of the family cast */
CAST.ACTS = {
  hop: { lids: 'half', keys: [[0, 0, 0], [0.1, 8, -0.4], [0.2, 0, 0.35], [0.26, 0, 0]] }, // somebody's Big Croak has reached it. No light: it hops
  croak: { open: 1, lids: 'half' }, burp: { open: 0.6, lids: 'drop' }, yawn: { open: 1, lids: 'drop' }, falls: { open: 0.2, lids: 'wide' },
  sneeze: [{ open: 0.42, lids: 'drop', squash: -0.95 }, { open: 0.4, lids: 'tight', squash: 1.3, nod: 6 }], // 0.4, not more: pressed eyes over a mouth of 0.6 laugh. nod: the head goes 6 units down with it
  tickled: { open: [0.28, 0.56], lids: 'shut', laughs: 1 }, full: { cheeks: 1, lids: 'up' }
};
root.CAST = CAST;
})(typeof self !== 'undefined' ? self : globalThis);
