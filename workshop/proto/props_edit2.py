P='/home/user/toadal-eclipse/js/props.js'
s=open(P).read()
def sub(old,new,n=1):
    global s
    assert s.count(old)==n,(s.count(old),old[:80])
    s=s.replace(old,new)
sub("[[-4, 18.2], [-11, 11], [-17.6, -1], [-8.4, 7], [0, 17.4]]","[[-4, 18], [-11, 11], [-17.6, -1], [-8.4, 7], [0, 17.2]]")
sub("[[-.6, 18], [5, 7], [16, -3], [12, 8], [5, 17.6]]","[[-.6, 17.6], [5, 7], [16, -3], [12, 8], [5, 17.2]]")
sub("c.rotate(Math.sin(t * 1.5) * .06); c.translate(0, 14);","c.rotate(Math.sin(t * 1.5) * .04); c.translate(0, 14);")
sub("sprawl(c, 8.8, 10.4, .68,","sprawl(c, 8.8, 10, .68,")
sub("c.save(); c.translate(-9, 0); c.rotate(-.06);","c.save(); c.translate(-9.8, 0); c.rotate(-.06);")
sub("sprawl(c, 10, 1.4, .9,","sprawl(c, 9.4, 1.4, .9,")
sub("c.scale(.875, .875);","c.scale(.85, .85);")
sub("    moonwide(c) {                                                       // you have been measuring; you did not mean to\n      cut(","    moonwide(c) {                                                       // you have been measuring; you did not mean to\n      c.scale(.97, .97); cut(")
sub("arms = arm(3.9, 14.2, 1, t * .15);","arms = arm(3.9, 13.8, 1, t * .15);"); sub("arm(1.6, 14.2, .92, t * .15)","arm(1.6, 13.8, .92, t * .15)")
sub("'fly', 8.6, -8.4, 19.6,","'fly', 8.4, -8.2, 19.4,")
sub("cut(c, round(d * 5.2, 16.2, 4.8, 2.7),","cut(c, round(d * 5.2, 15.9, 4.8, 2.7),")
open(P,'w').write(s)
