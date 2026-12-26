import json,sys
d='/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows/wf_d01f7093-140/'
def look(p,n):
    m={}
    with open(d+p) as f:
        for line in f:
            if '"assistant"' not in line[:4000] and '"output_tokens"' not in line: continue
            try: j=json.loads(line)
            except Exception: continue
            g=j.get('message') or {}
            if g.get('role')!='assistant': continue
            i=g.get('id'); e=m.setdefault(i,{'t':0,'c':0,'k':[]}); e['t']=max(e['t'],(g.get('usage') or {}).get('output_tokens',0))
            for b in g.get('content') or []:
                if b.get('type')=='text': e['c']+=len(b['text']); e['k'].append('text %d'%len(b['text']))
                elif b.get('type')=='tool_use': s=json.dumps(b['input'],ensure_ascii=False); e['c']+=len(s); e['k'].append(b['name']+' %d'%len(s))
                elif b.get('type')=='thinking': e['k'].append('thinking %d'%len(b.get('thinking','')))
    for i,e in sorted(m.items(),key=lambda q:-q[1]['t'])[:n]: print(e['t'],'tokens,',e['c'],'signs,', round(e['c']/max(1,e['t']),2),'per token',e['k'][:6])
look('agent-a132b0401b85f1806.jsonl',7); print(); look('agent-a00a0b07ad4b750f6.jsonl',4); print(); look('agent-a5ea2827f59328a19.jsonl',3)
