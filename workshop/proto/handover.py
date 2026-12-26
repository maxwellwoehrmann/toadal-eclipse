# What a stopped helper had said, done and found out, short enough for whoever carries on. handover.py transcript.jsonl out.md [result chars] [max chars]
import sys, json
src, out = sys.argv[1:3]; keep = int(sys.argv[3]) if len(sys.argv) > 3 else 500; cap = int(sys.argv[4]) if len(sys.argv) > 4 else 60000
o = []; n = 0
for l in open(src):
    q = json.loads(l); m = q.get('message', {}); c = m.get('content')
    if isinstance(c, str) or c is None: continue
    for x in c:
        t = x.get('type')
        if t == 'text' and m.get('role') == 'assistant' and x['text'].strip(): o.append('**' + x['text'].strip() + '**')
        elif t == 'tool_use':
            i = x['input']; d = i.get('description') or i.get('file_path') or i.get('pattern') or ''
            cmd = i.get('command') or ''
            o.append(f'- {x["name"]}: {d}' + (f'\n  `{cmd[:220]}`' if cmd and len(cmd) < 400 else ''))
        elif t == 'tool_result':
            r = x.get('content'); r = r if isinstance(r, str) else ' '.join(y.get('text', '') for y in r or [] if y.get('type') == 'text')
            r = r.strip()
            if r: o.append('  > ' + r[-keep:].replace('\n', '\n  > '))
s = '\n'.join(o); s = s if len(s) <= cap else s[:cap // 4] + '\n\n[...]\n\n' + s[-cap * 3 // 4:]
open(out, 'w').write(s); print(out, len(s))
