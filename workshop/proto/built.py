# python3 built.py [key]   what a builder reported
import json,sys,glob
B='/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows/'
out={}
for w in ['wf_8a7bce2b-bfe','wf_9b99f855-606','wf_cccc9c8e-384']:
    lab={}
    for l in open(B+w+'/journal.jsonl'):
        r=json.loads(l)
        if r['type']=='started': lab[r['key']]=r['label']
        elif r['type']=='result':
            v=r.get('result')
            if isinstance(v,str):
                try: v=json.loads(v)
                except Exception: pass
            out[lab.get(r['key'])]=v
if len(sys.argv)<2: print({k:(len(json.dumps(v)) if v else v) for k,v in out.items()}); sys.exit()
v=out[sys.argv[1]]
for k in ['commit','checks','built','left_out','shared_files','state_words_sounds','cost','unsure','sheets']: print(f"\n## {k}\n{v.get(k) if not isinstance(v.get(k),list) else chr(10).join(v[k])}")
