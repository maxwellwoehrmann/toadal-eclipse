/* A kettle, to copy from.  node sheet.js kettle,cow out.png --with example.js */
(function () {
'use strict';
const { ell, band, cutout } = PAPERKIT, SILVER = '#b9c4c4', RUST = '#7f3c28', SOOT = '#26333f';
KIT.thing('kettle', { foot: [0, 0], points: { spout: [52, -44] } }, (h, o) => { // (0, 0) is where it stands, up is minus, about 100 across
  const far = h.px < 50; // smaller than 50 px: fewer pieces, thicker ones
  h.piece(cutout([[-22, -52], [-18, -78], [2, -86], [22, -78], [26, -52]], [[-11, -50], [-8, -70], [3, -75], [13, -70], [15, -50]]), SOOT, { v: 0.1, lift: 2 }); // the handle: one piece with a hole in it
  h.piece(band([[30, -18], [42, -26], [46, -40], [54, -46]], [15, 11, 8, 7], { ends: [1, 0] }), SILVER, { v: 0.25, lift: 1.6 }); // the spout: a strip along a line, with its widths
  const body = h.piece([[-38, -2], [-42, -20], [-33, -42], [-14, -53], [12, -54], [33, -43], [42, -20], [37, -1], [0, 2]], SILVER, { v: 0.05, lift: 2.6, edge: 0.8 }); // three points for a curve, a third number 1 for a corner
  h.on(body, () => { // planes: paint on the piece, the same silver. Lower left turned away, upper right turned to the light
    h.flat([[-60, -60], [-26, -50], [-29, -26], [-16, -10], [12, -6], [60, -10], [60, 20], [-60, 20]], SILVER, { v: -0.4 });
    if (!far) h.flat([[14, -70], [22, -46], [32, -24], [30, 4], [60, 4], [60, -70]], SILVER, { v: 0.45 });
    h.flat([[-60, -9], [0, -7], [60, -10], [60, 20], [-60, 20]], RUST, { v: -0.1 }); });
  h.piece([[-17, -51], [-9, -59], [8, -60], [18, -52, 1], [0, -48]], SILVER, { v: 0.3, lift: 1.6 }); h.dab(0, -62, 4.4, 4, 0, SOOT, { v: 0.2, lift: 1 }); // the lid and its knob
  if (!far) h.slit([[-25, -36], [-9, -41], [10, -41]], 1.4, { col: SOOT }); }); // one cut, where a seam is
})();
