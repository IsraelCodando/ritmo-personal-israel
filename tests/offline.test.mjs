import test from 'node:test';import assert from 'node:assert/strict';import {readFile,access,readdir} from 'node:fs/promises';import vm from 'node:vm';
test('Service Worker precache inclui todos os recursos essenciais, inclusive ícones',async()=>{const code=await readFile(new URL('../sw.js',import.meta.url),'utf8');let events={},cached=[];const cache={addAll:async list=>{cached=[...list]},match:async req=>cached.includes(typeof req==='string'?req:'')?{ok:true,offline:true}:undefined};let context={self:{location:new URL('https://ritmo.test/sw.js'),addEventListener:(kind,fn)=>events[kind]=fn,clients:{claim:async()=>{}}},caches:{open:async()=>cache,keys:async()=>[]},URL,Response,fetch:async()=>{throw Error('offline')}};vm.runInNewContext(code,context);let pending;events.install({waitUntil:p=>pending=p});await pending;for(const file of cached)if(file!=='./')await access(new URL('../'+file.replace('./',''),import.meta.url));assert.ok(cached.includes('./src/app.js'));assert.ok(cached.includes('./src/storage.js'));for(const f of await readdir(new URL('../src/',import.meta.url)))assert.ok(cached.includes('./src/'+f),f);events.fetch({request:{method:'GET',url:'https://ritmo.test/',mode:'navigate'},respondWith:p=>pending=p});assert.equal((await pending).offline,true)});


import {execFileSync} from 'node:child_process';
import {APP_VERSION} from '../src/data.js';
test('build usa diretório de release por conteúdo e instala todos os recursos versionados',async()=>{
 execFileSync(process.execPath,['scripts/build.mjs'],{stdio:'pipe'});
 const pkg=JSON.parse(await readFile('package.json','utf8')),release=JSON.parse(await readFile('dist/release.json','utf8'));
 assert.equal(release.version,pkg.version);assert.equal(APP_VERSION,pkg.version);assert.match(release.assets,/^src-1\.8\.0-[a-f0-9]{12}$/);
 const html=await readFile('dist/index.html','utf8');assert.ok(html.includes('./'+release.assets+'/app.js'));assert.ok(html.includes('./'+release.assets+'/style.css'));assert.ok(!html.includes('./src/app.js'));
 const code=await readFile('dist/sw.js','utf8');assert.match(code,/ritmo-release-src-/);
 const events={},cached=[];const cache={addAll:async list=>cached.push(...list),match:async req=>cached.includes(typeof req==='string'?req:'')?{ok:true,offline:true}:undefined};
 vm.runInNewContext(code,{self:{location:new URL('https://ritmo.test/sw.js'),addEventListener:(kind,fn)=>events[kind]=fn,clients:{claim:async()=>{}}},caches:{open:async()=>cache,keys:async()=>[]},URL,Response,fetch:async()=>{throw Error('offline')}});
 let pending;events.install({waitUntil:p=>pending=p});await pending;
 for(const file of cached)if(file!=='./')await access('dist/'+file.replace('./',''));
 assert.ok(cached.includes('./'+release.assets+'/app.js'));assert.ok(cached.includes('./'+release.assets+'/views.js'));assert.ok(cached.includes('./'+release.assets+'/storage.js'));
 events.fetch({request:{method:'GET',url:'https://ritmo.test/',mode:'navigate'},respondWith:p=>pending=p});assert.equal((await pending).offline,true);
 const conf=JSON.parse(await readFile('vercel.json','utf8'));assert.equal(conf.outputDirectory,'dist');for(const path of ['/','/sw.js','/release.json'])assert.ok(conf.headers.find(x=>x.source===path)?.headers.some(h=>h.key==='Cache-Control'&&h.value.includes('no-store')));
});
test('service worker anterior não substitui o módulo versionado por arquivo antigo',async()=>{
 const oldWorker=await readFile('sw.js','utf8'),release=JSON.parse(await readFile('dist/release.json','utf8')),events={};let requested=[];
 const oldPath='https://ritmo.test/src/views.js',currentPath='https://ritmo.test/'+release.assets+'/views.js';
 const cache={match:async req=>req.url===oldPath?{ok:true,name:'old'}:undefined,put:async()=>{throw Error('não deveria gravar fora do release antigo')}};
 vm.runInNewContext(oldWorker,{self:{location:new URL('https://ritmo.test/sw.js'),addEventListener:(kind,fn)=>events[kind]=fn},caches:{open:async()=>cache},URL,Response,fetch:async req=>{requested.push(req.url);return {ok:true,name:'new'}}});
 let pending;events.fetch({request:{method:'GET',url:oldPath,mode:'cors'},respondWith:p=>pending=p});assert.equal((await pending).name,'old');
 events.fetch({request:{method:'GET',url:currentPath,mode:'cors'},respondWith:p=>pending=p});assert.equal((await pending).name,'new');assert.deepEqual(requested,[currentPath]);
});
