import re,sys
p='/home/user/toadal-eclipse/js/data.js'; s=open(p).read()
E=float(sys.argv[1]) if len(sys.argv)>1 else .7
cost=dict(common=10,peeper=75,redeye=550,bullfrog=4000,dart=30000,surinam=220000,wood=1.8e6,spadefoot=6e7,glass=1e10,flying=1e13,goliath=1e17,clawed=1e21)
for k,c in cost.items():
    r=0 if k=='surinam' else .35*(c/10)**E
    r=float('%.2g'%r)
    f=lambda v:('%g'%v).replace('e+','e')
    s=re.sub(r"(\{ id: '%s', name: .*?cost: )[^,]+(, grow: )[^,]+(, rate: )[^,]+,"%k, lambda m:m.group(1)+f(c)+m.group(2)+'1.15'+m.group(3)+f(r)+',', s, count=1)
s=re.sub(r"META_AT: [^,]+, SPAWN: \{[^}]+\}, SPAWN_EACH: [^,]+, MARK_BONUS: [^,]+,","META_AT: 2e6, SPAWN: { k: 5, pow: .25 }, SPAWN_EACH: .02, MARK_BONUS: 1.25,",s)
s=re.sub(r"STRETCH: \{[^}]+\}","STRETCH: { start: .1, ratio: 1.25, cost: 25, grow: 2, bend: 1, bendAt: 999, bonus: .05 }",s)
open(p,'w').write(s)
