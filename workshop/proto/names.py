# Every sound: is it made twice, is it asked for and not there, is it there and never asked for?
import re,glob
def names(txt):
    out=[]
    for m in re.finditer(r"Object\.assign\((?:A\.SFX|TE\.audio\.SFX|SFX), \{", txt):
        i=m.end(); d=1; j=i
        while d and j<len(txt):
            d+= {'{':1,'[':1,'(':1,'}':-1,']':-1,')':-1}.get(txt[j],0); j+=1
        depth=0
        for ln in txt[i:j-1].split('\n'):
            if depth==0:
                mm=re.match(r"\s*([a-zA-Z_]\w*)\s*(\(|:)",ln)
                if mm: out.append(mm.group(1))
            depth+=sum({'{':1,'[':1,'(':1,'}':-1,']':-1,')':-1}.get(c,0) for c in ln)
    return out
files={f:open(f).read() for f in glob.glob('js/*.js')}
defs={}
for f,t in files.items():
    for n in names(t): defs.setdefault(n,[]).append(f)
print('twice:',{n:f for n,f in defs.items() if len(f)>1})
used={}
for f,t in files.items():
    for m in re.finditer(r"(?:sfx|say|noise|sound|play)\(([^\n]*)",t):
        for n in re.findall(r"'([a-z][a-zA-Z0-9]*)'",m.group(1)): used.setdefault(n,set()).add(f)
direct={f:set(re.findall(r"(?:SFX|A\.SFX)\.([a-z]\w*)\(",t)) for f,t in files.items()}
asked=set()
for f,t in files.items():
    for m in re.finditer(r"(?:\bA\.sfx|TE\.audio\.sfx|\bsfx)\('([a-zA-Z0-9]+)'",t): asked.add((m.group(1),f))
print('asked for, not there:',sorted((n,f) for n,f in asked if n not in defs))
print('there, never asked for:',sorted(n for n in defs if n not in used and not any(n in d for d in direct.values())))
