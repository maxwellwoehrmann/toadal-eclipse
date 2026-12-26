P='/home/user/toadal-eclipse/js/props.js'
s=open(P).read()
def sub(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
sub("'#7cc8ea', '#3c8fc0', 1.6, .9, -.9);","'#7cc8ea', '#3c8fc0', 1.6 * k, .9, -.9);")
sub("a = s - turn - k * wind,","a = s + turn - k * wind,")
sub("how much of them to draw, turn = how far they have gone round.","how much of them to draw, turn = how far\n  // they have gone round. The arms trail behind, as they do up there.")
sub("dot(c, -2 + Math.cos(a) * 12.9, 3 + Math.sin(a) * 12.9, 1.05, '#fffdf4'); } ink(c, all);","dot(c, -2 + Math.cos(a) * 12.9, 3 + Math.sin(a) * 12.9, 1.05, WHITE); } ink(c, all); arc(c, -2, 3, 9.8, 2.1, 2.8, 1.5, 'rgba(255,255,255,.35)');")
sub("[[-7, 0, 2.6], [1.6, 8, 2], [-6, 9, 1.4]]","[[-7, -1, 2.6], [2.6, 7.4, 2], [-2.4, 5, 1.3]]")
open(P,'w').write(s)
