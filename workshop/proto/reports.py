import json,glob,os,time,sys
B='/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows/wf_918dfef8-27c'
want=sys.argv[1:]
for l in open(B+'/journal.jsonl'):
    try: d=json.loads(l)
    except: continue
    if d.get('type')!='result': continue
    r=d.get('result'); 
    if isinstance(r,str):
        try: r=json.loads(r)
        except: pass
    print('#### ',d.get('agentId'), list(r.keys()) if isinstance(r,dict) else type(r))
    if isinstance(r,dict):
        for i,f in enumerate(r.get('findings',[])): print(f"\n{i+1}. [{f['severity']}] {f['title']}\n   WHAT {f['what'][:900]}\n   EVID {f['evidence'][:500]}\n   WHERE {f.get('where','')[:200]}\n   FIX {f['fix'][:700]}")
        print('\nBEST',*r.get('best',[]),sep='\n - '); print('\nCUT',*r.get('cut',[]),sep='\n - '); print('\nVERDICT',r.get('verdict')); print('\nNOT TESTED',*r.get('not_tested',[]),sep='\n - ')
