# compares what list_files says with a folder: python3 hashes.py listing.json folder
import json,sys,hashlib,os
L=json.load(open(sys.argv[1]))['files']; F=sys.argv[2]; bad=0; seen=set()
for f in L:
    p=os.path.join(F,f['path']); seen.add(f['path'])
    if not os.path.exists(p): print('only in the live one:',f['path']); bad+=1; continue
    h=hashlib.sha256(open(p,'rb').read()).hexdigest()
    if h!=f.get('sha256'): print('different:',f['path']); bad+=1
for d,_,fs in os.walk(F):
    for x in fs:
        r=os.path.relpath(os.path.join(d,x),F)
        if r.startswith('tools') or r=='README.md': continue
        if r not in seen: print('not in the live one:',r); bad+=1
print(len(L),'files compared,',bad,'differences')
