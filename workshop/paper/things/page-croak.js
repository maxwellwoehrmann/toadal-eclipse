/* PAGE-CROAK: the button of the Big Croak. In the place of icon.ui.croak (icons-2.js), whose pale throat lay right under the mouth and was a grin with teeth at 60 px.
   72 by 72, (0, 0) in the middle; the disc it lies in is the page's own (js/paper-page.js), 28 to every side. full: 0 .. 3 (just croaked .. full of it).
   The throat hangs BEHIND his jaw: a balloon, narrow where it begins and widest half way down. It is olive and darker than his skin, so nobody takes it for the inside of a mouth. */
(function (root) {
'use strict';
const I = require('./icons-0.js'), KIT = root.KIT, SAC = '#a09a40', JAW = '#8aa03a';
const button = (h, o) => {
  const k = (o.full || 0) / 3, full = k >= 1, a = [12, 13, 17, 20.6][o.full || 0], b = [1.7, 4.6, 8, 11.2][o.full || 0], y = 4.4, up = 7 + 3.4 * k, n = a * 0.66; // half its width, half its height, where it begins, and how far his face goes up
  const p = h.piece([[-n, y - 9], [n, y - 9], [n + 0.6, y - 0.6], [a * 0.96, y + b * 0.52], [a, y + b * 1.02], [a * 0.74, y + b * 1.6], [a * 0.2, y + b * 1.9], [-a * 0.34, y + b * 1.86], [-a * 0.8, y + b * 1.5], [-a, y + b * 0.94], [-a * 0.94, y + b * 0.46], [-n - 0.4, y - 0.8]], SAC, { v: 0.12, lift: 2.2, turn: 14, soft: 0.42 });
  h.on(p, () => { h.flat([[-40, y - 6], [-a * 0.7, y + b * 0.3], [-a * 0.5, y + b * 1], [a * 0.2, y + b * 1.42], [40, y + b * 1.24], [40, 60], [-40, 60]], SAC, { v: -0.38 }); });
  // his lower jaw goes on for a little below his lip, and it hangs at the corners
  h.piece([[-19.6, -up + 3], [19.6, -up + 3.4], [19.8, 0.8], [17, 3.6], [9, 4.6], [-8, 4.8], [-17, 4], [-19.8, 1]], JAW, { v: -0.08, lift: 1.8 });
  I.head(h, 0, -up, 44, { eyes: full ? 'up' : 'bored', shut: k < 0.2 });
};
KIT.thing('page.croak', { box: [-36, -36, 36, 36], seed: 7, frames: [{ full: 0 }, { full: 1 }, { full: 2 }, { full: 3 }] }, button);
})(typeof self !== 'undefined' ? self : globalThis);
