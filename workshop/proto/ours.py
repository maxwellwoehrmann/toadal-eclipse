# Settle every clash in these files with our side of it, and say where. python3 ours.py file...
import re,sys
for p in sys.argv[1:]:
    s=open(p).read(); n=0
    def f(m):
        global n
        n+=1; line=s[:m.start()].count('\n')+1; a,b=m.group(1),m.group(2); print(f'{p}:{line} kept ours ({len(a)} chars), left out {len(b)}'); return a
    s2=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",f,s,flags=re.S); open(p,'w').write(s2)
