/* FACES: everybody as he looks out of a small window: the rows of the shop (40 by 34 and up), the Guide, the page of the egg, the king's card.
     face.<kind>      his head, as his own parcel cuts it (<kind>.head), only larger. A thing of its own, so that nobody's <kind>.head changes its sheet
   Whoever has no head yet has no face either; the game then lays what it has (js/paper-icons.js). As soon as there is one: node bake/icons-bake.js faces */
(function (root) {
'use strict';
const fs = require('fs'), path = require('path'), KIT = root.KIT, me = KIT.busy;
for (const f of fs.readdirSync(__dirname).filter(f => /^kin-.*\.js$/.test(f)).sort()) { try { KIT.busy = f; require('./' + f); } catch (e) { /* whoever reads the folder reports it */ } } KIT.busy = me;
// the purple frog has turned half away, so his face is long and his eyes are small. He is taken from his coarser cut: eyes and knob are half as large again (and js/paper-icons.js lets the back of his head run off the card)
const FEW = { 'purple.head': { far: 1 } };
for (const id of Object.keys(KIT.THINGS)) if (/^[a-z]+\.head$/.test(id) && !/^(hud|reed)\./.test(id)) { const T = KIT.THINGS[id]; KIT.thing('face.' + id.slice(0, -5), { like: id, seed: T.seed || 21 }, (h, o) => T.draw(h, { ...T.arg, ...(FEW[id] || {}), ...o })); }
})(typeof self !== 'undefined' ? self : globalThis);
