import json,sys
f,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
d=json.load(open(f'/tmp/claude-0/s/994539699558/scratchpad/paper/list-{f}.json'))
if a<0:
    print('--- CONTRACTS')
    for i,c in enumerate(d['contracts']): print(i,'.',c)
    print('--- TRAPS')
    for i,c in enumerate(d['traps']): print(i,'.',c)
else:
    for x in d['things'][a:b]:
        print('##',x['id'],'|',x.get('made'),'|',x.get('how'),'|',x.get('seen'))
        print('  ',x.get('what'))
        print('   @',x.get('where'),' [',x.get('size'),'] ~',x.get('moves'))
