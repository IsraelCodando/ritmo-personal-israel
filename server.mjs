import http from 'node:http';
import path from 'node:path';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),port=Number(process.env.PORT||5173),host=process.env.HOST||'127.0.0.1';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const allowed=new Set(['index.html','manifest.webmanifest','sw.js','icon.svg','icon-192.png','icon-512.png','src/app.js','src/art.js','src/moves.js','src/coach.js','src/data.js','src/domain.js','src/pages.js','src/storage.js','src/views.js','src/style.css']);
const server=http.createServer(async(req,res)=>{try{let filename=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'')||'index.html';if(!allowed.has(filename)||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end('Não encontrado')}const file=path.join(root,filename);const data=await readFile(file);const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",'Cache-Control':filename==='sw.js'?'no-cache':'no-cache'};res.writeHead(200,headers);res.end(req.method==='HEAD'?undefined:data)}catch{res.writeHead(404);res.end('Não encontrado')}});
server.listen(port,host,()=>console.log('Ritmo disponível em http://'+host+':'+port));
