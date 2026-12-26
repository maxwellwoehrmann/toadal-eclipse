#!/bin/bash
# where is everybody?
date -u +%H:%M:%S; uptime | sed 's/.*load/load/'
for D in wf_8a7bce2b-bfe wf_9b99f855-606 wf_cccc9c8e-384 "$@"; do B=/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows/$D; [ -f $B/journal.jsonl ] || continue; python3 - "$B" <<'PY'
import json,sys,os,time,re
B=sys.argv[1]; lab={}; done=set()
for l in open(B+'/journal.jsonl'):
    r=json.loads(l)
    if r['type']=='started': lab[r['agentId']]=r['label']
    elif r['type']=='result': done.add(r.get('agentId'))
for a,k in lab.items():
    f=f'{B}/agent-{a}.jsonl'; s=open(f).read(); n=s.count('"type":"tool_use"'); age=int(time.time()-os.path.getmtime(f))
    print(f"  {k:8} {'DONE' if a in done else 'working'}  {n} calls, last {age} s ago")
PY
done; cd /tmp/claude-0/s/994539699558/scratchpad/repo; for b in $(git branch --format='%(refname:short)' | grep -v main); do echo "  $b: $(git log --oneline main..$b | wc -l) commits, $(git diff --stat main...$b | tail -1)"; done
