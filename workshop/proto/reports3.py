import json,sys,time
B='/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows/'+(sys.argv[2] if len(sys.argv)>2 else 'wf_e00612b0-bd4')
rs=[]
for l in open(B+'/journal.jsonl'):
    d=json.loads(l)
    if d.get('type')=='result': rs.append(d['result'])
print(time.strftime('%H:%M:%S',time.gmtime()),len(rs),'reports')
want=sys.argv[1] if len(sys.argv)>1 else ''
for k,r in enumerate(rs):
    if want and str(k)!=want: print(k,r['findings'][0]['title'][:90] if r['findings'] else 'nothing'); continue
    print('\n###',k)
    for i,f in enumerate(r['findings']): print(f"\n{i+1}. [{f['severity']}] {f['title']}\n  WHAT {f['what']}\n  EVID {f['evidence'][:300]}\n  WHERE {f['where']}\n  FIX {f['fix']}")
    print('\nFINE',*[x[:300] for x in r['checked_and_fine']],sep='\n - '); print('\nVERDICT',r['verdict']); print('\nNOT',*[x[:200] for x in r['not_tested']],sep='\n - ')
