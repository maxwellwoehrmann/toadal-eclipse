import re
p='/home/user/toadal-eclipse/js/data.js'; s=open(p).read()
b=.263; gc=1.47; up=1.57
nice=lambda v:('%.2g'%v).replace('e+0','e').replace('e+','e')
def round2(v):
    import math
    if v<20: return int(round(v))
    m=10**(int(math.floor(math.log10(v)))-1); return int(round(v/m)*m)
for i,c in [('cane',1.2e8),('spadefoot',3e9),('glass',2e11),('flying',5e13),('purple',1e16),('goliath',5e18),('clawed',3e21)]:
    r=2700*(c/9e6)**b; s,n=re.subn(r"(\{ id: '%s', name: .*?rate: )[^,]+,"%i,lambda m:m.group(1)+nice(r)+',',s,count=1); assert n==1
s=re.sub(r"META_AT: [^,]+, SPAWN: \{[^}]+\}, SPAWN_EACH: [^,]+, MARK_BONUS: [^,]+,","META_AT: 8e8, SPAWN: { k: 9, pow: .18 }, SPAWN_EACH: .016, MARK_BONUS: 1.175,",s)
s=re.sub(r"cost: 25, grow: 1.93, bend: 1, bendAt: 999, bonus: .04","cost: 25, grow: 1.925, bonus: .032",s)
s=re.sub(r"(id: 'axolotl'.*?grow: )\d+, bonus: [.\d]+",r"\g<1>10, bonus: .135",s)
s=s.replace("Each one makes all flies 20% better.","Each one makes all flies 13% better.")
# gene prices
a=s.index("  X.GENES = ["); e=s.index("  /* ---------- bodies"); G=s[a:e]
G=re.sub(r"(cost: )(\d+)(, )",lambda m:m.group(1)+str(int(m.group(2)) if int(m.group(2))<=3 else round2(int(m.group(2))*gc))+m.group(3),G); s=s[:a]+G+s[e:]
# late upgrades cost a bit more
s=s.replace("function line(id, list) { const c = X.TOADS.find(t => t.id === id).cost;","function line(id, list) { const i = X.TOADS.findIndex(t => t.id === id), c = X.TOADS[i].cost * (i > 6 ? 1.57 : 1);")
open(p,'w').write(s)
c='/home/user/toadal-eclipse/js/core.js'; t=open(c).read()
t=t.replace(" * Math.pow(X.STRETCH.bend, Math.max(0, k - X.STRETCH.bendAt))",""); open(c,'w').write(t)
u='/home/user/toadal-eclipse/js/ui.js'; t=open(u).read()
t=t.replace("c.scale(size / 44, size / 44); fn && fn(c, .6); });","c.scale(size / 44, size / 44); try { fn && fn(c, .6); } catch (e) { } });"); open(u,'w').write(t)
