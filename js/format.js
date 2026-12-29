/* Toadal Eclipse: turning numbers into words. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const SHORT = ['', 'K', 'M', 'bn', 'T', 'Qa', 'Qi', 'Sx', 'Sp', '\u202foc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg', 'Uvg', 'Dvg', 'Tvg'];
  const LONG = [
    '',
    'thousand',
    'million',
    'billion',
    'trillion',
    'quadrillion',
    'quintillion',
    'sextillion',
    'septillion',
    'octillion',
    'nonillion',
    'decillion',
    'undecillion',
    'duodecillion',
    'tredecillion',
    'quattuordecillion',
    'quindecillion',
    'sexdecillion',
    'septendecillion',
    'octodecillion',
    'novemdecillion',
    'vigintillion',
    'unvigintillion',
    'duovigintillion',
    'trevigintillion'
  ];
  // Whoever goes on eating after the Moon gets further than that. From here on they are put together: one, two, three and so on, and then how many tens.
  for (let n = LONG.length - 1; n < 100; n++) {
    const u = n % 10,
      t = Math.floor(n / 10) - 2;
    LONG.push(['', 'un', 'duo', 'tre', 'quattuor', 'quin', 'sex', 'septen', 'octo', 'novem'][u] + ['vigint', 'trigint', 'quadragint', 'quinquagint', 'sexagint', 'septuagint', 'octogint', 'nonagint'][t] + 'illion');
    const w = ['', 'u', 'd', 't', 'qa', 'qi', 'sx', 'sp', 'o', 'n'][u] + ['vg', 'tg', 'qg', 'ig', 'xg', 'pg', 'og', 'ng'][t];
    SHORT.push((u === 8 ? '\u202f' : '') + (u === 8 ? w : w[0].toUpperCase() + w.slice(1)));
  }
  const cut = v => (v >= 100 ? Math.floor(v).toString() : v >= 10 ? (Math.floor(v * 10) / 10).toString() : (Math.floor(v * 100) / 100).toString());
  function split(n) {
    let i = Math.floor(Math.log10(n) / 3 + 1e-12);
    let v = n / Math.pow(1000, i);
    if (v >= 999.999999) {
      v /= 1000;
      i++;
    }
    return [v, i];
  }
  // 950, 12,400, 3.21M. A capital B looks like an 8 in this lettering, and Oc like a nought, so those two are written small.
  function fmt(n) {
    if (!isFinite(n)) return 'every fly';
    if (n < 0) return '-' + fmt(-n);
    if (n < 10 && n % 1) return (Math.floor(n * 10) / 10).toString();
    if (n < 100000) return Math.floor(n).toLocaleString('en-US');
    const [v, i] = split(n);
    return i < SHORT.length ? cut(v) + SHORT[i] : n.toExponential(2).replace('e+', 'e');
  }
  // [ '3.21', 'million' ]. every: for the big counter, which shows every figure up to a billion and three decimals after that,
  // so that one ordinary fly can be seen to change it. It never says more than there is.
  function words(n, every) {
    if (n < (every ? 1e9 : 1e6)) return [Math.floor(n).toLocaleString('en-US'), ''];
    const [v, i] = split(n),
      down = q => (Math.floor(q * 1000 + 1e-7) / 1000).toFixed(3);
    if (i < LONG.length) return [every ? down(v) : v >= 100 ? v.toFixed(1) : v.toFixed(2), LONG[i]];
    const e = Math.floor(Math.log10(n) + 1e-12);
    return [every ? down(n / Math.pow(10, e)) + 'e' + e : n.toExponential(2).replace('e+', 'e'), ''];
  }
  // How far up the words a number has got: 2 for a million, 3 for a billion, and so on.
  const rank = n => (n < 1e6 ? 0 : split(n)[1]);
  function dist(m) {
    if (m < 1) return Math.round(m * 100) + ' cm';
    if (m < 10) return Math.round(m * 10) / 10 + ' m';
    if (m < 1000) return Math.round(m) + ' m';
    if (m < 1e4) return Math.round(m / 100) / 10 + ' km';
    const km = m / 1000;
    if (km < 1e6) return Math.round(km).toLocaleString('en-US') + ' km';
    if (km < 9.4607e11) {
      const [v, i] = split(km);
      return +v.toPrecision(3) + ' ' + LONG[i] + ' km';
    }
    const ly = km / 9.4607e12,
      n = ly < 100 ? Math.round(ly * 10) / 10 : fmt(ly);
    return n + (n === 1 ? ' light-year' : ' light-years');
  }
  function span(s) {
    s = Math.max(0, Math.round(s));
    if (s < 60) return s + ' s';
    s = Math.round(s / 60) * 60; // or an hour has sixty minutes in it
    if (s < 3600) return Math.round(s / 60) + ' min';
    const h = Math.floor(s / 3600),
      m = Math.round((s % 3600) / 60);
    if (h < 48) return h + ' h' + (m && h < 10 ? ' ' + m + ' min' : '');
    if (s < 86400 * 400) return Math.round(s / 86400) + ' days';
    return Math.round(s / 31557600).toLocaleString('en-US') + ' years';
  }
  // What it says under a price you cannot pay yet. For as long as you can count along, that is how many flies are missing, and after
  // that how long it will take. n: how many are missing, pond: what the pond makes in a second, all: that and your own tongue.
  function missing(n, pond, all) {
    if (pond < 3 && n <= 30) return Math.max(1, Math.ceil(n)) + (n > 1 ? ' more flies' : ' more fly');
    const s = n / Math.max(1e-9, all);
    return s > 86400 * 30 ? 'a while yet' : 'in ' + span(Math.max(1, s));
  }
  Object.assign(TE, { fmt, words, rank, dist, span, missing });
})(typeof window !== 'undefined' ? window : globalThis);
