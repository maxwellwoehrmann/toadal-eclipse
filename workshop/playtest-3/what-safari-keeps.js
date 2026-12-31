// Which kinds of storage of a frame of another site outlive the browser, in WebKitGTK? localhost holds a frame of 127.0.0.1 (both count as secure). node wkall.js <itp>
const http=require('http'),fs=require('fs'),{spawn}=require('child_process');const itp=process.argv[2]!=='0',WORK=__dirname+'/wkall'+(itp?1:0);fs.rmSync(WORK,{recursive:true,force:true});fs.mkdirSync(WORK);const sleep=t=>new Promise(r=>setTimeout(r,t));let run=0;
const probe=`<script>(async()=>{const o={secure:isSecureContext},T=async(k,f)=>{try{o[k]=await f()}catch(e){o[k]='!'+e.name+' '+e.message.slice(0,60)}};
await T('local',()=>{const v=localStorage.getItem('m');localStorage.setItem('m','kept');return v});
await T('cookie',()=>{const v=document.cookie;document.cookie='m=kept; Max-Age=600000; Path=/; SameSite=None; Secure; Partitioned';return v+' then '+document.cookie});
await T('idb',()=>new Promise((ok,no)=>{const r=indexedDB.open('m',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('s','readwrite'),s=t.objectStore('s'),g=s.get('m');g.onsuccess=()=>{s.put('kept','m')};t.oncomplete=()=>ok(g.result||null)}}));
await T('cache',async()=>{const c=await caches.open('m'),v=await c.match('/m');await c.put('/m',new Response('kept'));return v?await v.text():null});
await T('opfs',async()=>{const d=await navigator.storage.getDirectory();let v=null;try{await d.getFileHandle('m');v='kept'}catch(e){v=e.name}await d.getFileHandle('m',{create:true});return v});
await T('persisted',()=>navigator.storage.persisted());
fetch('/log?'+encodeURIComponent((parent===self?'top  ':'frame')+' '+JSON.stringify(o)))})()</script>`;
const s=http.createServer((q,r)=>{const u=new URL(q.url,'http://'+q.headers.host);if(u.pathname==='/log'){console.log('run',run,decodeURIComponent(u.search.slice(1)));r.writeHead(204);return r.end()}r.writeHead(200,{'content-type':'text/html'});r.end(u.hostname==='localhost'?probe+`<iframe src="http://127.0.0.1:${s.address().port}/" sandbox="allow-scripts allow-same-origin"></iframe>`:probe)});
s.listen(0,async()=>{const n=1100+process.pid%90,X=spawn('Xvfb',[':'+n,'-screen','0','800x600x24'],{stdio:'ignore'});await sleep(900);const env={...process.env,DISPLAY:':'+n,LIBGL_ALWAYS_SOFTWARE:'1',XDG_DATA_HOME:WORK+'/data',XDG_CACHE_HOME:WORK+'/cache',XDG_CONFIG_HOME:WORK+'/config',HOME:WORK};for(const k of ['HTTP_PROXY','HTTPS_PROXY','http_proxy','https_proxy'])delete env[k];
for(run=1;run<=2;run++){const B=spawn('/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',[...(itp?['--enable-itp']:[]),'http://localhost:'+s.address().port+'/'],{env,stdio:'ignore'});await sleep(10000);B.kill('SIGTERM');await sleep(2500)}
X.kill();s.close();process.exit()});
