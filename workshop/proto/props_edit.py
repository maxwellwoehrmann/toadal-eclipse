import re
P='/home/user/toadal-eclipse/js/props.js'
s=open(P).read()
def sub(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
# sitter: constant outline, bigger eyes
sub("""    for (const o of [1.5, 0]) {
      const f = o ? INK : col; for (const d of [-1, 1]) { dot(c, d * 4.8, -2.2, 2.6 + o, f, 2.1 + o); dot(c, d * 3, -8, 2.2 + o, f); }""","""    for (const o of [1.5 / k, 0]) {
      const f = o ? INK : col; for (const d of [-1, 1]) { dot(c, d * 4.8, -2.2, 2.6 + o, f, 2.1 + o); dot(c, d * 3.1, -8, 2.4 + o, f); }""")
sub("for (const d of [-1, 1]) { dot(c, d * 3, -8.2, 1.7, INK); dot(c, d * 3, -8, 1.2, GOLD); dot(c, d * 3, -8.3, .9, INK, .7); }","for (const d of [-1, 1]) { dot(c, d * 3.1, -8.1, 1.9, INK); dot(c, d * 3.1, -8, 1.45, GOLD); dot(c, d * 3.1, -8.3, .95, INK, .7); }")
# sideways
sub("""    for (const o of [1.4, 0]) {
      const f = o ? INK : col; dot(c, -3.4""","""    for (const o of [1.4 / k, 0]) {
      const f = o ? INK : col; dot(c, -3.4""")
sub("dot(c, 1.8, -10.4, 2.6 + o, f);\n","dot(c, 1.8, -10.4, 2.7 + o, f);\n")
sub("dot(c, 2.2, -10.7, 2, INK); dot(c, 2.3, -10.5, 1.45, GOLD); dot(c, 2.7, -10.6, .85, INK); c.restore();","dot(c, 2.1, -10.7, 2.2, INK); dot(c, 2.2, -10.5, 1.7, GOLD); dot(c, 2.6, -10.7, 1, INK); c.restore();")
# round
a=s.index("    round(c) {"); b=s.index("    half(c) {")
s=s[:a]+"""    round(c) {                                                          // the back of your own head, the long way round
      const Y = 6.4, globe = round(0, Y, 8.6), loop = []; for (let i = 0; i <= 16; i++) { const a = -1.08 + i * (Math.PI + 2.3) / 16; loop.push([Math.cos(a) * 12.8, 2 + Math.sin(a) * 15]); }
      cut(c, globe, '#4fa8e0', '#2f74ad', 0); inside(c, globe, () => { for (const p of [[[-7, -8], [0, -8], [-1, -3], [-4, .6], [-8, -3]], [[2.6, -3], [7.6, -5], [10, 2], [5, 6.6], [2.4, 2.6]], [[-6, 4], [-3, 4.4], [-3, 8], [-6, 8]]]) fill(c, curve(p.map(q => [q[0], q[1] + Y])), '#6db54c'); }); ink(c, globe);
      sideways(c, 0, -2.4, 1.18, YOU); rod(c, loop, 2.3, TONGUE);
    },
"""+s[b:]
# andes
a=s.index("    andes(c, t) {"); b=s.index("    plane(c, t) {")
s=s[:a]+"""    andes(c, t) {
      const back = edges([[2, 18.4], [11.8, 2.6], [18.6, 18.4]]), peak = edges([[-18.6, 18.4], [-6, -4], [1.8, -4], [13.6, 18.4]]);
      cut(c, back, '#a3b2c4', '#7c8ca0', 0); fill(c, edges([[11.8, 2.6], [15.2, 10.6], [12.6, 8.6], [10.4, 11.4], [7.4, 9.6]]), WHITE); ink(c, back);
      fill(c, peak, '#8b9bb0'); fill(c, edges([[-18.6, 18.4], [-6, -4], [-2.4, -4], [-4.4, 4], [-1, 9], [-5, 13.6], [-2, 18.4]]), '#5f7086');
      fill(c, edges([[-6, -4], [1.8, -4], [6.8, 6], [4, 4.2], [1.8, 8], [-1.6, 3.8], [-4.8, 8.2], [-7.8, 4.4], [-11.6, 6]]), WHITE); fill(c, edges([[-6, -4], [-2.4, -4], [-3.6, 6.4], [-4.8, 8.2], [-7.8, 4.4], [-11.6, 6]]), '#c4d3e2');
      ink(c, peak); sitter(c, -2.1, -3.2 + (Math.sin(t * .8) > .97 ? .8 : 0), 1.36, '#b08850', '#f6ebc6');
    },
"""+s[b:]
# eiffel
a=s.index("    eiffel(c, t) {"); b=s.index("    cloud(c, t) {")
s=s[:a]+"""    eiffel(c, t) {                                                      // a keyring
      const metal = '#f0c056', dark = '#bf8a30', bar = (x, y, w, h) => cut(c, box(x, y, w, h, 1), metal, dark, 1.6, 1, -.8);
      c.translate(0, -14); c.rotate(Math.sin(t * 1.5) * .06); c.translate(0, 14); ink(c, round(0, -14, 3.9), 3.9); ink(c, round(0, -14, 3.9), 1.7, '#dbe5e8');
      cut(c, c => { c.moveTo(-1.5, -10); c.quadraticCurveTo(-2.6, 7, -13.4, 18.4); c.lineTo(-6.4, 18.4); c.quadraticCurveTo(-5.4, 12, 0, 12); c.quadraticCurveTo(5.4, 12, 6.4, 18.4); c.lineTo(13.4, 18.4); c.quadraticCurveTo(2.6, 7, 1.5, -10); c.closePath(); }, metal, dark, 2, 1, -.6);
      for (const d of [-1, 1]) { line(c, [[d * 2, 1.6], [d * -2.8, 6]], .9, dark); line(c, [[d * 6.6, 11.4], [d * 8.6, 16.4]], .9, dark); } bar(-8.4, 6.8, 16.8, 2.9); bar(-4.8, -1.8, 9.6, 2.7); bar(-2.8, -10.4, 5.6, 2.6);
    },
"""+s[b:]
# redwood cone
sub("cone = curve([[10.4, 11], [13, 13], [13.2, 16.2], [10.6, 18.4], [8, 16.2], [8, 13]]);","cone = curve([[11.8, 9.6], [15.2, 12.2], [15.4, 15.8], [12, 18.4], [8.6, 15.8], [8.6, 12.2]]);")
sub("for (const k of [-4, -1, 2, 5]) { line(c, [[6, 13 + k], [16, 18 + k]], .8, '#6b4226'); line(c, [[16, 13 + k], [6, 18 + k]], .8, '#6b4226'); }","for (const k of [-5.6, -2, 1.6, 5.2]) { line(c, [[7, 11.4 + k], [17, 17 + k]], .9, '#6b4226'); line(c, [[17, 11.4 + k], [7, 17 + k]], .9, '#6b4226'); }")
# cloud spacing
sub("[[-11.6, .37], [-3.8, .74]]","[[-12, .37], [-4.6, .74]]"); sub("sprawl(c, 8.4, 10.4, .68,","sprawl(c, 8.8, 10.4, .68,")
# station inside the box
sub("c.rotate(-.3); c.scale(.9, .9);","c.rotate(-.3); c.scale(.875, .875);")
# edge fly
sub("TE.flies.drawFly(c, 'fly', 9, -8.6, 20, t, .6, t ? undefined : .3);","TE.flies.drawFly(c, 'fly', 8.6, -8.4, 19.6, t, .6, t ? undefined : .3);")
# proxima highlight
sub("shine(c, 3.6, -5.4, 1.3, 2, .4, .55);","shine(c, 2, -8.6, 1, 2.1, -.12, .5);")
# torch end
sub("c.lineTo(18.6, -8.2); c.quadraticCurveTo(21, 0, 18.6, 8.2);","c.lineTo(18.2, -8); c.quadraticCurveTo(20.6, 0, 18.2, 8);")
open(P,'w').write(s)
