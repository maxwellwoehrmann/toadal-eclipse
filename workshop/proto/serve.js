// tiny static server: /js and /css from the game, everything else from here
const http=require('http'),fs=require('fs'),path=require('path');
const GAME=process.env.GAME||'/home/user/toadal-eclipse',HERE=__dirname;
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'};
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
 let f=u.startsWith('/proto/')?path.join(HERE,u.slice(7)):path.join(GAME,u==='/'?'index.html':u);
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end('no '+u);return}r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain','cache-control':'no-store'});r.end(b)})}).listen(+process.env.PORT||8123,()=>console.log('up'));
