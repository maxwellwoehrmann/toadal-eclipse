import re,sys
p='/home/user/toadal-eclipse/js/data.js'; s=open(p).read()
b=float(sys.argv[1]) if len(sys.argv)>1 else .4
def toad(i,cost,rate):
    global s
    pat=r"(\{ id: '%s', name: .*?cost: )[^,]+(, grow: [^,]+, rate: )[^,]+,"%i
    assert re.search(pat,s),i
    s=re.sub(pat,lambda m:m.group(1)+cost+m.group(2)+rate+',',s,count=1)
for i,c,cs in [('cane',1.2e8,'120 * M'),('spadefoot',3e9,'3 * B'),('glass',2e11,'200 * B'),('flying',5e13,'50 * T'),('purple',1e16,'10 * Qa'),('goliath',5e18,'5 * Qi'),('clawed',3e21,'3 * Sx')]:
    r=2700*(c/9e6)**b; toad(i,cs,('%.2g'%r).replace('e+0','e').replace('e+','e'))
s=re.sub(r"(id: 'axolotl', name: .*?cost: )[^,]+, grow: [^,]+,",r"\g<1>5 * M, grow: 10,",s)
s=s.replace("Each one makes all flies 25% better.","Each one makes all flies 20% better.")
open(p,'w').write(s)
c='/home/user/toadal-eclipse/js/core.js'; t=open(c).read()
t=t.replace("Math.pow(1 + .25 * x('axolotl.power'), S.axo)","Math.pow(1 + .2 * x('axolotl.power'), S.axo)"); open(c,'w').write(t)
