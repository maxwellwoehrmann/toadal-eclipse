# tools/check.js: keep both sides of every clash, and number the sections again. Says what the other side added.
import re
p='tools/check.js'; s=open(p).read()
def f(m): a,b=m.group(1),m.group(2); print('added', b.count('\n'), 'lines:', [l for l in b.split('\n') if l.startswith('// ')][:6]); return a+b
s=re.sub(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",f,s,flags=re.S)
n=0
def g(m):
    global n; n+=1; return f"// {n}. "
s=re.sub(r"^// \d+\. ",g,s,flags=re.M); open(p,'w').write(s)
