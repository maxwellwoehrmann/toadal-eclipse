// every function of the game that paints something, and whether any list speaks of it
const fs = require('fs'), J = '/tmp/claude-0/s/994539699558/scratchpad/wt-first/js/', P = '/tmp/claude-0/s/994539699558/scratchpad/paper/';
const where = []; for (const f of ['animals', 'flies', 'garden', 'ponds', 'things', 'page']) { const d = JSON.parse(fs.readFileSync(P + 'list-' + f + '.json')); for (const t of d.things) where.push(t.where + ' ' + t.what); where.push(...d.contracts, ...d.traps); }
const all = where.join('\n');
const OPS = /\.(fill|stroke|fillRect|strokeRect|drawImage|fillText|strokeText|clearRect)\(|\b(drawToad|drawFly|oval|line|smooth|cut|rod|dot|poly|box|disc)\(c/g;
for (const f of fs.readdirSync(J)) { const t = fs.readFileSync(J + f, 'utf8'), L = t.split('\n'); const starts = [];
  L.forEach((l, i) => { const m = l.match(/^ {2,4}(?:async )?function (\w+)\(/) || l.match(/^ {2,6}(?:const |let )?(\w+) = (?:function )?\(?[\w, {}=.\[\]]*\)? ?=> ?[\({\w]/) || l.match(/^ {2,6}(\w+)\((?:c|k|g|q)[\w, ={}.]*\) \{/) || l.match(/^ {2,4}([\w.]+) = (?:function)? ?\(?[\w, ={}]*\)? (?:=> )?\{/); if (m) starts.push([i, m[1]]); });
  starts.forEach(([i, n], k) => { const e = k + 1 < starts.length ? starts[k + 1][0] : L.length, body = L.slice(i, e).join('\n'), ops = (body.match(OPS) || []).length; if (ops < 1) return; const last = n.split('.').pop(); const seen = new RegExp('\\b' + last + '\\b').test(all); if (!seen) console.log(f.padEnd(18), String(i + 1).padStart(5), n.padEnd(22), ops, 'ops', L[i].trim().slice(0, 100)); }); }
