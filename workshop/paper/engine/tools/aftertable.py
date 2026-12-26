# The two versions side by side, out of after-frames.json and after-probe.json.   python3 aftertable.py >> ../BASELINE.md
import json, collections
F=json.load(open('after-frames.json')); P=json.load(open('after-probe.json')); G=collections.defaultdict(list)
for r in F: G[(r['size'], r['pond'], r['name'])].append(r)
sz=lambda k:k.replace('x',' x ').replace('@',' at '); m=lambda L,f: round(sum(f(r) for r in L)/len(L),1); name={'late':'full late pond','new':'new game'}
print("""
## After the engine's first three steps: nothing may have become slower

26 December 2026, `first` (2d823ed) against `paper` (ce99a63), each window and each pond played on both in turn, twice, 40 seconds each (`after.sh`, `after-frames.json`, `after-probe.json`). No paper in the game yet. Milliseconds, the mean of the two goes.

| pond | window | middle, first / paper | 95th | 99th | over 50 ms | script only, middle | frames |
| --- | --- | --- | --- | --- | --- | --- | --- |""")
for s in dict.fromkeys(r['size'] for r in F):
    for p in dict.fromkeys(r['pond'] for r in F):
        a,b=G[(s,p,'old')],G[(s,p,'new')]
        if not a or not b: continue
        f=lambda q:f"{m(a,q)} / {m(b,q)}"
        print(f"| {name[p]} | {sz(s)} | {f(lambda r:r['full']['mid'])} | {f(lambda r:r['full']['p95'])} | {f(lambda r:r['full']['p99'])} | {f(lambda r:r['full']['over50'])} | {f(lambda r:r['js']['mid'])} | {f(lambda r:r['full']['n'])} |")
o,n=P['old'],P['new']
print("\n| what | first | paper |\n| --- | --- | --- |")
for k in o['first']: print(f"| first picture, {sz(k)} | {o['first'][k]['ms']} ms, {o['first'][k]['KB']} KB | {n['first'][k]['ms']} ms, {n['first'][k]['KB']} KB |")
for k in o['memory']:
    for w in o['memory'][k]: print(f"| memory, {w}, {sz(k)} | {o['memory'][k][w]['MB']} MB in {o['memory'][k][w]['canvases']} canvases | {n['memory'][k][w]['MB']} MB in {n['memory'][k][w]['canvases']} |")
for k in o['toad']: print(f"| one large toad, one small, {sz(k)} | {o['toad'][k]['you']} ms, {o['toad'][k]['common']} ms | {n['toad'][k]['you']} ms, {n['toad'][k]['common']} ms |")
for k in o['change']:
    for w in o['change'][k]: print(f"| longest frame, {w}, {sz(k)} | {o['change'][k][w]['longest']} ms | {n['change'][k][w]['longest']} ms |")
for k in o['touch']: print(f"| who is seen answers, water that answers, {sz(k)} | {o['touch'][k]['the one who is seen answers']} %, {o['touch'][k]['somebody answers where nobody is seen, share of the empty dots']} % | {n['touch'][k]['the one who is seen answers']} %, {n['touch'][k]['somebody answers where nobody is seen, share of the empty dots']} % |")
