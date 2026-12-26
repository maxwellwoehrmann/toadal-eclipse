#!/bin/bash
# wake me when one more builder has delivered (or after 55 minutes)
B=/root/.claude/projects/-home-user/f7fa7944-cab3-54ae-9664-12a89c61d824/subagents/workflows
f() { cat $B/wf_8a7bce2b-bfe/journal.jsonl $B/wf_9b99f855-606/journal.jsonl $B/wf_cccc9c8e-384/journal.jsonl | grep -c '"type":"result"'; }
n0=${1:-$(f)}; for i in $(seq 1 660); do [ "$(f)" -gt "$n0" ] && break; sleep 5; done
/tmp/claude-0/s/994539699558/scratchpad/proto/team.sh | head -14
