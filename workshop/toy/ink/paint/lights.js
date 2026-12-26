/* The light of the hour. Every drawing asks for a colour by its name; evening, day and night are three lists.
   Few pots: ink, moss, clay, gold, dusk and the one loud pink. Everything else is one of these laid over another. */
(function (root) {
  'use strict';
  const LIGHTS = {
    evening: { star: '#c9b4c6', ink: '#14252b', tree: '#14252b', leafd: '#2b4a45', words: '#f8ebc6', pink: '#ff5476', pinkd: '#c92f5c', pinkl: '#ff9aa8', wine: '#5a1732', wined: '#390e25', winel: '#8a2a47', wingd: '#d9cdbd',
      moon: '#fbefcb', moonl: '#fffbea', sea: '#c3a98a', sead: '#ab907a', seal: '#e2cda6', crater: '#c5ab8b', craterd: '#b0957d',
      bands: ['#d08a55', '#b0604c', '#8d4f66', '#654669', '#413f69'], water: ['#35365c', '#413f69', '#504c7a', '#625c8c'], bank: '#3d4a34', dusk: '#4a4872', duskd: '#2b2e4f', path: '#f0cf96', glint: '#655f8c', copper: '#d98a3c', brass: '#d9b54a', vio: '#8a7fb4', hill: '#6d4a67', hilld: '#4d3f63',
      you: '#a3b340', youl: '#b0bf4a', youh: '#c4cd62', youd: '#6c7d33', shore: '#4f4a22', pad: '#435638', padl: '#64763b', gold: '#f3c24c', golddk: '#a9742f', cream: '#f3e2b2', creamd: '#cdb681',
      // the crowd. His skin has lightness 70 and his lip 90. As seen under the veil their bellies are 52 to 54, a throat 60 ; only three small things come near him: the peeper's wedge 67, the dart frog's cap 65, the Surinam toad's jaw 69
      moss: '#71843a', mossd: '#4b5b30', mossl: '#93a451', clay: '#82573a', clayd: '#553a31', clayl: '#a0724a', throat: '#c28f3d', throatd: '#8f6230', belly: '#95846e', bellyd: '#6f6260', eyepale: '#d2c896', umber: '#38282b',
      olive: '#6d6c3a', olived: '#45462d', olivel: '#96944f', slate: '#625e74', slated: '#41405a', slatel: '#8f8a9c', brick: '#86503a', brickd: '#55342f', brickl: '#b0764f', tan: '#94805f', tand: '#6d5c4d', copper: '#dd8a35', copperd: '#7a3d23',
      straw: '#a9824e', strawl: '#cfae7a', strawd: '#7d5b3d', band: '#543b33', sac: '#b3a46c', sacl: '#d0c488', sacd: '#887b4a', iris: '#a4582c', bark: '#7d5b4c', barkd: '#553e3b', barkl: '#a07b62',
      ice: '#93afbd', icel: '#c3d6d6', azure: '#436d94', azurel: '#6c97b8', navy: '#2b4a6d', navyd: '#1f3350', leaf: '#5f8d47', leafl: '#93b45c', leafk: '#3d6140', red: '#e4452c', redd: '#a92c25', eyered: '#cc3d2a', eyeredd: '#8f2622', orange: '#c4662f', oranged: '#8d452b', brass: '#d9b54a',
      rim: '#dcc48e', gold2: '#f3dfa6', haze: '#6d4a67', sheen: '#c3cf52' },
    // noon: the Moon is a pale coin, the rings are only air. The same pots, washed thinner. What is not named here is the evening's pot with more light in it
    day: { star: '', ink: '#173036', tree: '#21463c', leafd: '#3f7a5a', words: '#173036', pink: '#ff4f70', pinkd: '#cf3159', pinkl: '#ffa3ae', wine: '#6a1f3a', wined: '#451329', wingd: '#eef1e6', moon: '#fbfaec', moonl: '#ffffff', sea: '#d3ded0', sead: '#c3d3c6', seal: '#e6ecdc',
      bands: ['#f4ecc9', '#e3e4c4', '#c2d6c9', '#9cc3cb', '#78abc4'], water: ['#3d7a94', '#4a8aa3', '#5d9cb0', '#76afbc'], bank: '#93a347', shore: '#5d5a28', dusk: '#5c93ab', duskd: '#2f6681', path: '#f4f6e4', glint: '#a5d0c9', vio: '#7fb6c4', hill: '#a3c0a8', hilld: '#82a98f',
      you: '#a9bb42', youl: '#bac94f', youh: '#d2dc74', youd: '#6b8033', pad: '#5c7f45', padl: '#86a552', gold: '#f6c94f', golddk: '#cf9a3c', cream: '#f7ecc6', creamd: '#d9c99a', rim: '#fbf4d8', gold2: '#f9ebb8', haze: '#9cc2c0', sheen: '#c9d65a', red: '#e8482d', redd: '#b03026' },
    // night: the Moon does all the work, and all colours have some of her in them
    night: { star: '#dfe6d6', ink: '#0b1720', tree: '#0b1720', leafd: '#1d3b42', words: '#f6efd2', pink: '#f04d74', pinkd: '#a82a56', pinkl: '#ff93a6', wine: '#431029', wined: '#28091c', wingd: '#cfd3d6', moon: '#f9f4dc', moonl: '#ffffff', sea: '#b9bfb2', sead: '#a2aba4', seal: '#d8dac8',
      bands: ['#8ba6ad', '#64838f', '#486677', '#345064', '#263c50'], water: ['#16283a', '#1c3145', '#243c52', '#2f4b63'], bank: '#1d3029', shore: '#2d3622', dusk: '#233a50', duskd: '#12202f', path: '#e4e3c4', glint: '#3f5a71', vio: '#6d88b4', hill: '#3d596b', hilld: '#2c465a',
      you: '#87a04e', youl: '#99b25a', youh: '#b0c480', youd: '#4e6537', pad: '#28413a', padl: '#46634a', gold: '#e8c257', golddk: '#a5803a', cream: '#ddd9b8', creamd: '#a3a68e', rim: '#c9d3bd', gold2: '#e4ddb6', haze: '#4a6272', sheen: '#b9c95a', red: '#dc4632', redd: '#96292b' }
  };
  // the crowd's pots by day and at night come out of the evening's: more light in them, or less light and more blue
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), to = v => '#' + v.map(q => Math.round(Math.max(0, Math.min(255, q))).toString(16).padStart(2, '0')).join('');
  const HOUR = { day: v => { const m = (v[0] + v[1] + v[2]) / 3; return v.map((q, i) => { const w = m + (q - m) * 1.32; return w + ([255, 246, 212][i] - w) * 0.17; }); }, night: v => v.map((q, i) => q * [0.66, 0.78, 0.92][i] + [3, 7, 14][i]) };
  for (const h of ['day', 'night']) for (const k in LIGHTS.evening) if (LIGHTS[h][k] === undefined && typeof LIGHTS.evening[k] === 'string') LIGHTS[h][k] = to(HOUR[h](hx(LIGHTS.evening[k])));
  let now = 'evening'; const L = Object.assign({}, LIGHTS.evening);
  L.use = name => { now = name; Object.assign(L, LIGHTS[name]); if (root.Ink) root.Ink.INK = L.ink; return L; };
  // a veil of dusk over everything that is not the point: t 0..1. Ink stays ink
  const KEYS = ['moss', 'mossd', 'mossl', 'clay', 'clayd', 'clayl', 'throat', 'throatd', 'belly', 'bellyd', 'eyepale', 'olive', 'olived', 'olivel', 'slate', 'slated', 'slatel', 'brick', 'brickd', 'brickl', 'tan', 'tand', 'copper', 'copperd', 'straw', 'strawl', 'strawd', 'band', 'sac', 'sacl', 'sacd', 'iris', 'bark', 'barkd', 'barkl', 'ice', 'icel', 'azure', 'azurel', 'navy', 'navyd', 'leaf', 'leafl', 'leafk', 'eyered', 'eyeredd', 'orange', 'oranged', 'brass', 'gold2', 'cream', 'creamd', 'pad', 'padl'], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); 
  const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join(''); L.mix = mix;
  L.veil = (t, over) => { const S = LIGHTS[now]; for (const k of KEYS) if (S[k]) L[k] = t ? mix(S[k], over || S.dusk, t) : S[k]; };
  L.all = LIGHTS; root.Lt = L; if (root.Ink) root.Ink.INK = L.ink;
})(typeof window === 'undefined' ? globalThis : window);
