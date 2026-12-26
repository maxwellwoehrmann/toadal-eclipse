# prints the playtest reports that are in. python3 report.py [role] [part]
import json,sys
D='/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows/wf_49b10578-a54/journal.jsonl'
lab={}; out={}
for l in open(D):
    r=json.loads(l)
    if r['type']=='started': lab[r['key']]=r['label']
    elif r['type']!='launched':
        v=r.get('result'); 
        if isinstance(v,str):
            try: v=json.loads(v)
            except Exception: pass
        out[lab.get(r.get('key'))]=v
if len(sys.argv)<2: print({k:(len(json.dumps(v)) if v else v) for k,v in out.items()}); sys.exit()
v=out[sys.argv[1]]
print('VERDICT',v['verdict']); print('\nGRADES'); 
for g in sorted(v['grades'],key=lambda g:g['score']): print(' ',g['score'],g['moment'],'--',g['why'][:330])
print('\nKEEP',*v['keep'],sep='\n  - ')
for i,u in enumerate(v['upgrades']): print(f"\n=== {i+1}. {u['title']} [{u['makes_it']}] impact {u['impact']} ~{u['lines']} lines\nWHY {u['why']}\nDESIGN {u['design']}\nWHERE {u['where']}\nCOST {u['cost']}\nRISK {u['risk']}")
