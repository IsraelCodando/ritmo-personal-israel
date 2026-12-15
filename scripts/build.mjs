import {mkdir,copyFile,readdir,readFile,writeFile} from 'node:fs/promises';
const files=['index.html','manifest.webmanifest','sw.js','icon.svg','icon-192.png','icon-512.png'];
await mkdir('dist/src',{recursive:true});for(const f of files)await copyFile(f,'dist/'+f);for(const f of await readdir('src'))await copyFile('src/'+f,'dist/src/'+f);
await writeFile('dist/_headers',"/**\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'\n  Cache-Control: no-cache\n");
console.log('Build estático concluído em dist/');
