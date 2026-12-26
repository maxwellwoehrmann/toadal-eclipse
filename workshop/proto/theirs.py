# Settle every clash in these files with the other side of it. python3 theirs.py file...
import re,sys
for p in sys.argv[1:]:
    s=open(p).read(); s2,n=re.subn(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",lambda m:m.group(2),s,flags=re.S); open(p,'w').write(s2); print(p,n,'took theirs')
