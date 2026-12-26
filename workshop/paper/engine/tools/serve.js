// A small server for one folder, for these measurements only.  node serve.js port folder
// Everything is sent without the cache, or the second look at a page would be faster than the first.
const http = require('http'), fs = require('fs'), path = require('path');
const [, , port, root] = process.argv;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u.endsWith('/') ? u + 'index.html' : u);
  fs.readFile(f, (e, b) => {
    if (e) { r.writeHead(404); return r.end('no ' + u); }
    r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' });
    r.end(b);
  });
}).listen(+port, () => console.log('up', port, root));
