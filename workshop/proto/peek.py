import sys, json, os, glob
d = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 6
f = max(glob.glob(d + '/agent-*.jsonl'), key=os.path.getmtime)
print(os.path.basename(f), sum(1 for _ in open(f)), 'lines')
for l in open(f).readlines()[-n:]:
    q = json.loads(l); m = q.get('message', {}); c = m.get('content')
    if isinstance(c, str): print(m.get('role'), c[:300]); continue
    for x in c or []:
        t = x.get('type')
        if t == 'text': print(m.get('role'), 'TEXT', x['text'][:700])
        elif t == 'tool_use': print('TOOL', json.dumps(x['input'], ensure_ascii=False)[:700])
        elif t == 'tool_result': print('RESULT', str(x.get('content'))[:400])
