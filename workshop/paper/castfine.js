/* CASTFINE: castbake.js gives this to the kit for a sheet with half a dot in its density, 3.5. The kit counts its dots in whole numbers: a picture 101 px wide has no 353.5 dots, and what comes out
   is torn, eyes cut off and all, without a word of complaint. So here every side of a picture is made even, which is at most one px of nothing more. The kit itself stays as it is */
(root => {
const { KIT } = root, sprite = KIT.sprite;
KIT.sprite = (id, o = {}) => { const px = o.px || 100, k = o.k || KIT.scale(id, px), m = 10 + 6 * Math.pow(Math.max(1, px / 100), 0.6) + (o.margin || 0), b = o.box || KIT.box(id, o.arg); // k and m: as in the kit
  return sprite(id, { ...o, box: b.map((v, i) => (i < 2 ? -1 : 1) * (Math.ceil((Math.abs(i < 2 ? Math.min(v, 0) : Math.max(v, 0)) * k + m) / 2) * 2 - m - 0.01) / k) }); };
})(typeof self !== 'undefined' ? self : globalThis);
