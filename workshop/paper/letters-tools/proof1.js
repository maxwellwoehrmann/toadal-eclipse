// proof 1: all signs at 10, 20, 44 and 124 px, as a telephone and a good screen show them (2 dots for a px)
(async () => { const { KIT, N, L, label, save } = await require('./proofkit.js')(), D = 2, W = 1240, H = 1500, c = N.createCanvas(W * D, H * D), g = c.getContext('2d'); g.scale(D, D); KIT.ground(g, 0, 0, W, H, 'evening'); const t = (x, y, s, z, ink, o) => L.text(g, x, y, s, z, ink, { align: 'left', ...o });
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', a = 'abcdefghijklmnopqrstuvwxyz', n = '0123456789', s = ', . : ; - \u2212 + \u00d7 / % # ? ! \u2019 ( ) &'; let y = 30;
  label(g, '10 px', 16, y); t(80, y, `${A}  ${a}  ${n}  ${s}`, 10); y += 18; t(80, y, 'B8 88B  O0 0O0  Il1 1lI  S5 55S  G6 C6  b6  q9 g9  Z2  7T   +12  +1,508  +999  +26%  \u00d71.4   what the toads catch by themselves', 10, 'palegreen'); y += 34;
  label(g, '20 px', 16, y); t(80, y, `${A}  ${n}`, 20); y += 27; t(80, y, `${a}  ${s}`, 20); y += 27; t(80, y, 'B8 88B  O0 0O0  Il1 1lI  S5 55S  G6 C6  b6  q9 g9  Z2  7T   +12  +1,508  +999  +26%  \u00d71.4', 20, 'mint'); y += 54;
  label(g, '44 px', 16, y - 6); t(80, y, A, 44); y += 54; t(80, y, a, 44); y += 54; t(80, y, `${n}  B8 O0 Il1 S5`, 44); y += 54; t(80, y, s, 44); y += 54; t(80, y, 'J\u00f6rg, Ren\u00e9e, Fran\u00e7ois, \u00c1ngel, \u00c5se, H\u00e5kon, Bj\u00f8rn', 44, 'steel'); y += 30;
  label(g, '124 px', 16, y); y += 112;
  for (const line of ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'abcdefghijklmno', 'pqrstuvwxyz&?!', '0123456789+\u2212\u00d7', "%#()/:;,.-\u2019"]) { t(30, y, line, 124); y += 140; }
  label(g, 'what people type (the curly quotes are cut too):', 16, H - 132); t(420, H - 124, '\u201cSir\u201d  \u201eHans\u201c  \u00abOui\u00bb  \u0141ukasz  Za\u017c\u00f3\u0142\u0107  \u011e\u00fcne\u015f  \u0150r\u00fclt', 30, 'mint'); t(420, H - 84, '\u0160\u00e1rka  \u0158\u00edha  \u0218tefan  \u00c6r\u00f8  \u0152uvre  \u00de\u00f3r  Stra\u00dfe', 30, 'mint');
  label(g, 'second cuts, by themselves when a letter comes twice:', 16, H - 34); t(420, H - 26, 'Wood frog  peeper  bullfrog  Butterfly  1,000,000  999.9', 30, 'gold');
  save(c, process.argv[2]); })();
