/* BARE: a thing without the shadow it throws on the ground, for whatever turns, flies or is shown as a black shape.
     require('/tmp/claude-0/s/994539699558/scratchpad/plan-work/bare.js');  KIT.bare('caller.duck.bare', 'caller.duck')      in your own file in paper/things/
   It paints the thing on a sheet of its own and cuts away what lies outside its pieces (the shadows between its pieces stay). The cut edge that catches the light lies a hair outside the outline, so the mask is moved a little towards the lamp as well. */
(function (root) {
'use strict';
root.KIT.bare = (id, from, more = {}) => { const T = root.KIT.of(from), { boxes, file, ...rest } = T;
  return root.KIT.thing(id, { ...rest, ...more }, (h, o) => { if (h.mono) return T.draw(h, o); const c = h.c, S = c.getTransform(), W = c.canvas.width, H = c.canvas.height;
    const layer = mono => { const q = root.PAPERKIT.Sheets.canvas(W, H), g = q.getContext('2d'), k = Object.create(h); g.setTransform(S); k.c = g; if (mono) k.mono = '#000000'; const meta = T.draw(k, o); return [q, meta]; };
    const [a, meta] = layer(false), [m] = layer(true), mask = root.PAPERKIT.Sheets.canvas(W, H), z = mask.getContext('2d'), e = 0.7 * S.a * (h.thick || 1); z.drawImage(m, 0, 0); z.drawImage(m, e, -e);
    const g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(a, 0, 0); c.restore(); return meta; }); };
})(globalThis);
