# Toadal Eclipse: the new art engine (working name: clay)

The owner looked at three redrawn sets of flat frogs and said: "all of the art options are kind of lackluster, maybe we need to rethink the art engine." And before that: real references,
sensible proportions, a mouth from which the tongue really comes, cool and fun, everything in ONE style, nothing ridiculous, "no rush, I want quality over urgency".

So the pond is no longer drawn with flat shapes. Everything in it is **sculpted**: with formulas, in Python, from photographs, into models with a few thousand points each, and the browser draws them
**live** in 3D (WebGL 2, our own small renderer, no library), with the light of the hour. The game around it stays as it is: it still paints the pond on one 2D canvas from the back to the front, and
asks for a picture of a toad in a pose, exactly as it did before: drawToad(c, id, x, y, size, pose, ...).

## The pieces
1. **Studio** (scratchpad/studio, later studio/ in the project): clay.py (shapes, melting them together, mesh, materials, Blender stage). A sculpture is a list of lumps: ell (ellipsoid), cone (limb),
   chain (limb with joints), melted together softly (add), carved (cut), or changed by any function of space (do). Axes: x to our right, y away from us, z up, ground at z = 0; an ordinary toad is
   about 1.3 wide in the body and 1.6 high. `hero.py` is the first one (Blender: true light, slow, for judging form and for stills); `export1.py` turns the same formulas into a model for the browser.
2. **Model**: points at rest with the mouth shut (sculpted with it more than half open, so that there is an inside), normals, bone weights (skull, jaw, ...), what each point belongs to (belly, inside of the
   mouth, hands ...), how much sky it sees, and in nine numbers from which directions: so soft shadows are right in any light. 7,500 points, 15,000 triangles for the hero; 3,000 to 5,000 for others.
3. **Renderer** (studio/live/index.html is the prototype; it becomes js/clay.js): skin with warts, grain, patterns and colour forms computed from the place on the body, so rare frogs need no new models;
   wet shine; eyes with a real iris, lids that blink; a throat that fills; a tongue as a soft tube from the front of the lower jaw; light from the sky, a low Sun, the Moon behind.

## The agreement between the studio and the browser
Everything below is fixed, so that people can work on both ends at once. If something turns out to be wrong, change it here, in both places, and say so loudly in your report.

### A model file: models/<name>.js
  TE.clay.add('<name>', { ...head... }, '<base64 of the numbers>')
A plain script, loaded with a <script> tag (it must work from a folder on a disk too, so no fetch). head:
  v, t           how many points and triangles in the finest version; lod: [[firstIndex, count], ...] finest first, all sharing the same points or points appended behind (pt: points per lod)
  lo, hi         the box the points are packed into
  scale          how many model units are 100 drawing units of drawToad (the sitting animal is about 100 to 120 high there; its feet stand on y = 0)
  bones          [{ n: 'skull', p: 0, at: [x, y, z] }, ...]; bone 0 is 'root'. Frogs have: root, body, skull (turns about the hinge of the jaw), jaw, armL, foreL, handL, thighL, shankL, footL and the same with R (L is +x)
  eyes           [{ at, r, bone: 'skull', out: [x, y, z] where it looks at rest, iris: [inner, outer], pupil: 'h' | 'v' | 'round' | 'none', px: [width, height] of the pupil, top, low: lids at rest in radians, tilt }]
  mouth          { hinge: [x, y, z], open: radians the skull tips at a full strike, drop: how far the jaw falls, root: [[x, y, z] x3] the first points of the tongue inside, w: [root width, middle, end] }
  sacs           [{ at, r, bone }] throat bags that swell while it calls (one under the chin, or one at each side)
  hat            { at, bone: 'skull', tilt, k } where a hat sits and how large
  skin           { back, dark, pale, belly, hand, flank, thigh, throat, inside: '#hex' ..., wart: [amount, size], grain, wet: 0..1, rough: 0..1, glass: 0..1 (seen through) , spots ... } the ordinary look
  parts          names of the eight region numbers, in order: belly, inside, hand, flank, thigh, throat, lips, back
The numbers, little endian, one after the other:
  points: v x 36 bytes = position uint16 x 3 (0..65535 between lo and hi), uint8 sky (how much open sky it sees), uint8 thin (how much light comes through) | normal int8 x 3, 0 | light int8 x 9 (the nine
          numbers of export1.py divided by 1.25), 0, 0, 0 | bones uint8 x 3, 0 | their weights uint8 x 3 (sum 255), 0 | regions uint8 x 8
  triangles: uint16 x 3 each, all lods one after the other
The rest position is with the mouth shut, eyes and lids are not in the mesh (the renderer makes them), the inside of the mouth is.
Things that are not animals (hats, flies, pads, cows, props) use the same format with one or a few bones, no eyes unless they have some, and skin by regions or by a colour per point: if head.paint is true, the eight
region bytes are r, g, b, rough, wet, glow, 0, 0 instead.

### The renderer: js/clay.js (TE.clay)
  add(name, head, data), has(name), ok (false if there is no WebGL 2: then toads.js paints the old way)
  picture(name, o) -> { cv, x, y, w, h, k }: a finished picture of a model for drawImage: cv is a canvas (or bitmap), x y w h the part of it, k its pixels per drawing unit, and the feet stand at (ox, oy) in it.
      o: { px: pixels per drawing unit, pose, look: colours and genes, light, key } ; the same key gives the same picture without drawing again (still things); without a key it is drawn afresh.
  frame(list): everybody who moves is drawn in one go at the start of a frame into one large sheet; what is asked for during a frame is what was drawn for it (at most one frame old).
  pose (all optional): strike 0..1, aim (radians from straight up, minus is left), reach 0..1 and to: [x, y] in drawing units (where the tongue ends), open 0..1 (jaw only), puff 0..1, breath -1..1, blink 0..1 or [l, r], wide,
      look [x, z] -1..1, looks [[..],[..]], turn (head left or right), nod, lean, gulp 0..1, cheeks 0..1, full 0..5 (fatter), dangle 0..1 (carried: the legs hang), hop 0..1 (legs stretch), squash -1..1, hats [names], glow 0..1
  light: { sun: dir, sunC, rim: dir, rimC, sky, ground, wet (rain), lamp: { at, c } } made from js/light.js and js/backdrop.js for the hour, the pond and the weather; at least noon, dusk, night, dawn, rain, "the Moon is inside you"
  look: { skin overrides, genes: { c, p, a, x, e, z, s } as TE.rares.shown() gives them }: colour forms, patterns, coloured parts, warts, spines, moss, hair, horns, nose; all computed in the shader from the place on the body
### Behind the old doors
  TE.toads.drawToad(c, id, x, y, size, pose, dpr, z, side) keeps its arguments and uses the renderer when there is a model for id; LOOKS[id].eye, .mouth, .head, .torso, .hatY are set from the model so that everybody who pokes,
  feeds, carries or hats a toad still finds eyes, mouth and head where they are. TE.toads.mouthAt(id, pose) says where the tongue leaves the mouth.
