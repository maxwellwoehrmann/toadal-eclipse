import re
p='/home/user/toadal-eclipse/js/data.js'; s=open(p).read()
def toad(i,cost,rate,grow=None):
    global s
    pat=r"(\{ id: '%s', name: .*?cost: )[^,]+(, grow: )([^,]+)(, rate: )[^,]+,"%i
    assert re.search(pat,s),i
    s=re.sub(pat,lambda m:m.group(1)+cost+m.group(2)+(grow or m.group(3))+m.group(4)+rate+',',s,count=1)
toad('common','12','.2'); toad('peeper','110','1'); toad('redeye','950','5'); toad('bullfrog','8500','24'); toad('dart','75 * K','112'); toad('surinam','800 * K','0'); toad('wood','9 * M','2700')
s=s.replace("const PRICE = [14, 70, 900, 40000, 6e7, 9e10]","const PRICE = [28, 120, 1800, 80000, 1.2e8, 1.8e11]")
s=re.sub(r"META_AT: [^,]+,","META_AT: 5e6,",s); s=re.sub(r"cost: [\d.]+, grow: [\d.]+, bend: 1, bendAt: 999, bonus: .05","cost: 25, grow: 1.93, bend: 1, bendAt: 999, bonus: .05",s)
open(p,'w').write(s)
