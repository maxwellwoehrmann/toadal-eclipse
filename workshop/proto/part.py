import urllib.parse,subprocess,sys
part=sys.stdin.read()
h=sys.argv[2] if len(sys.argv)>2 else '700'
bg=sys.argv[3] if len(sys.argv)>3 else '#bcd7c0'
subprocess.run(['node','shot.js','http://localhost:8123/proto/ponds-b-parts.html?h='+h+'&bg='+urllib.parse.quote(bg)+'&part='+urllib.parse.quote(part),'../shots/'+(sys.argv[1] if len(sys.argv)>1 else 'pb_parts')+'.png','1200',h])
