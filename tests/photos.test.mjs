import {photos} from '../worker/photos.mjs';
import {workspace} from '../worker/storage.mjs';
import {accountTag} from '../worker/account.mjs';
import {browser} from './browser.mjs';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const webp=(size,seed)=>{const b=Buffer.alloc(size,seed);b.write('RIFF',0,'latin1');b.write('WEBP',8,'latin1');return b};
const dataUrl=b=>'data:image/webp;base64,'+b.toString('base64');
const hash=b=>createHash('sha256').update(b).digest('hex');
const old=2*86400000;
// One fake server per test, running the real API code. Pages of two exercise the R2 list cursor.
async function server(user='one'){
 const sqlite=new DatabaseSync(':memory:'),objects=new Map(),log=[];
 for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+name,'utf8'));
 const db={prepare(sql){const st=sqlite.prepare(sql);return {bind:(...args)=>({first:()=>st.get(...args),run:()=>({meta:st.run(...args)})})}}};
 const bucket={
 put:async(k,v)=>{objects.set(k,{body:v,uploaded:new Date()})},
 get:async k=>objects.get(k)??null,
 delete:async keys=>{for(const k of [].concat(keys))objects.delete(k)},
 list:async({prefix,cursor})=>{const all=[...objects].filter(([k])=>k.startsWith(prefix)).sort().map(([key,o])=>({key,uploaded:o.uploaded})),at=Number(cursor||0),truncated=at+2<all.length;return {objects:all.slice(at,at+2),truncated,...truncated&&{cursor:String(at+2)}}}
 };
 const s={objects,log,bucket,sqlite,
 call:async(path,{method='GET',body,headers={},who=user,on=s.bucket}={})=>{
 log.push(method+' '+path);
 const req=new Request('https://example.org'+path,{method,body,headers:{'x-launchpress':'1','x-launchpress-account':await accountTag(who),'content-type':'application/json','sec-fetch-site':'same-origin','oai-authenticated-user-id':who,...body&&{'content-length':String(body.length)},...headers}});
 return path.startsWith('/api/photos')?photos(req,on):workspace(req,db,on)
 },
 put:(b,opts)=>s.call('/api/photos?id='+hash(b),{method:'PUT',body:b,...opts}),
 save:(revision,projects,opts)=>s.call('/api/workspace',{method:'PUT',body:JSON.stringify({revision,data:{active:0,projects:projects.map(p=>({brand:'B',item:'I',...p}))}}),...opts}),
 age:()=>{for(const o of objects.values())o.uploaded=new Date(Date.now()-old)},
 row:()=>sqlite.prepare('SELECT payload,revision FROM workspace WHERE owner=?').get(user),
 page:async(options={})=>browser(null,{account:await accountTag(user),send:(url,{method,headers,body})=>s.call(url,{method,headers:Object.fromEntries(new Headers(headers)),body}),...options})};
 return s
}
const addPhotos=(b,...urls)=>{for(const [i,k] of ['picture','pictureB','pictureC'].entries())b.el[k].value=urls[i]||'';b.el.media.value='custom';b.run('render()')};
const save=async b=>{await b.el.cloudButton.onclick();await b.el.uploadCloud.onclick();assert.match(b.el.cloudInfo.textContent,/^Saved/)};

test('photo API checks the request, the bytes and the owner',async()=>{
 const s=await server(),a=webp(100,1),id=hash(a);
 assert.equal((await s.put(a,{headers:{'oai-authenticated-user-id':''}})).status,401);
 assert.equal((await s.put(a,{headers:{'x-launchpress':'0'}})).status,403);
 assert.equal((await s.put(a,{headers:{'sec-fetch-site':'cross-site'}})).status,403);
 assert.equal((await s.put(a,{headers:{'x-launchpress-account':await accountTag('two')}})).status,412);
 assert.equal((await s.call('/api/photos?id=../x',{method:'PUT',body:a})).status,400);
 assert.equal((await s.call('/api/photos?id='+hash(webp(100,2)),{method:'PUT',body:a})).status,400,'name must match the content');
 assert.equal((await s.put(Buffer.from('<script>not a photo'))).status,400);
 assert.equal((await s.put(webp(500001,1))).status,413);
 assert.equal((await s.put(a,{on:null})).status,503);
 assert.equal(s.objects.size,0);
 assert.equal((await s.put(a)).status,201);
 const got=await s.call('/api/photos?id='+id);
 assert.equal(got.headers.get('content-type'),'image/webp');assert.deepEqual(Buffer.from(await got.arrayBuffer()),a);
 assert.equal((await s.call('/api/photos?id='+id,{who:'two'})).status,404);
 assert.equal((await s.call('/api/photos?id='+id,{method:'DELETE'})).status,405);
});
test('a save must point at stored photos that belong to the owner',async()=>{
 const s=await server(),a=webp(100,1),picture='cloud:'+hash(a);
 await s.put(a,{who:'two'});
 assert.equal((await s.save(0,[{picture}])).status,422);
 assert.equal((await s.save(0,[{picture:'cloud:nope'}])).status,400);
 assert.equal((await s.save(0,[{picture}],{on:null})).status,503);
 assert.equal(s.row(),undefined);
 await s.put(a);assert.equal((await s.save(0,[{picture}])).status,200);
 const down={...s.bucket,list:async()=>{throw Error('down')}};
 assert.equal((await s.save(1,[{}],{on:down})).status,200,'a workspace without photos does not need R2');
});
test('cleanup removes only old unused photos of the same owner, and only after a successful save',async()=>{
 const s=await server(),pics=[1,2,3,4,5].map(n=>webp(100,n)),ref=b=>'cloud:'+hash(b);
 for(const p of pics)await s.put(p);
 await s.put(pics[0],{who:'two'});
 assert.equal((await s.save(0,[{picture:ref(pics[0]),pictureB:ref(pics[1]),pictureC:ref(pics[4])}])).status,200);
 assert.equal(s.objects.size,6,'fresh photos may belong to a save in progress');
 s.age();
 assert.equal((await s.save(0,[{}])).status,409);assert.equal(s.objects.size,6,'a rejected save removes nothing');
 assert.equal((await s.save(1,[{picture:ref(pics[4])}])).status,200);
 assert.deepEqual([...s.objects.keys()].sort(),['photos/'+await accountTag('one')+'/'+hash(pics[4]),'photos/'+await accountTag('two')+'/'+hash(pics[0])].sort());
 const drop=(revision,on)=>s.call('/api/workspace',{method:'DELETE',body:JSON.stringify({revision}),on});
 assert.equal((await drop(1)).status,409);assert.equal(s.objects.size,2);
 const stuck={...s.bucket,delete:async()=>{throw Error('down')}};
 assert.equal((await (await drop(2,stuck)).json()).photosLeft,true);
 await s.put(pics[1]);await s.save(3,[{}]);
 assert.equal((await (await drop(4)).json()).photosLeft,false);
 assert.deepEqual([...s.objects.keys()],['photos/'+await accountTag('two')+'/'+hash(pics[0])]);
});
test('several projects with large photos save, load on another device and back up whole',async()=>{
 const s=await server(),b=await s.page(),urls=[1,2,3,4,5,6].map(n=>dataUrl(webp(450000,n)));
 addPhotos(b,...urls.slice(0,3));b.run("addProject({...blank(),brand:'Second',item:'Kit'})");addPhotos(b,...urls.slice(3));
 assert.ok(b.localStorage[b.run("store('press2')")].length>3000000);
 await save(b);
 assert.ok(s.row().payload.length<10000);assert.ok(!s.row().payload.includes('data:image'));assert.equal(s.objects.size,6);
 assert.ok(!JSON.stringify(b.run('projects')).includes('cloud:'),'the browser copy keeps its photos');
 const c=await s.page();await c.el.cloudButton.onclick();await c.el.readCloud.onclick();
 assert.match(c.el.cloudInfo.textContent,/^Loaded/);
 assert.deepEqual(JSON.parse(JSON.stringify(c.run('projects.flatMap(p=>photoKeys.map(k=>p[k]).filter(Boolean))'))),urls);
 assert.ok(c.run('page(projects[active])').includes(urls[3]));
 c.run('download=(name,text)=>{saved=text};var saved');c.el.backup.onclick();
 const backup=c.run('saved');assert.ok(backup.includes(urls[5])&&!backup.includes('cloud:'));
 await c.el.restore.onchange({target:{files:[{size:1,text:async()=>backup}]}});
 assert.equal(c.run('projects.length'),4);assert.equal(c.run('projects[3].pictureC'),urls[5]);
 s.log.length=0;await save(c);
 assert.ok(!s.log.some(l=>l.startsWith('PUT /api/photos')),'photos already in the cloud copy are not sent again');
});
test('old cloud copies with photos in the JSON load, then move on the next save',async()=>{
 const s=await server(),b=await s.page(),url=dataUrl(webp(1000,7));
 addPhotos(b,url);
 await s.save(0,JSON.parse(JSON.stringify(b.run('projects'))));
 assert.ok(s.row().payload.includes(url));
 const c=await s.page();await c.el.cloudButton.onclick();await c.el.readCloud.onclick();
 assert.equal(c.el.picture.value,url);
 await save(c);
 assert.ok(!s.row().payload.includes(url));assert.equal(s.objects.size,1);
});
test('photo data that is not a real WebP stays in the JSON',async()=>{
 const s=await server(),b=await s.page();
 addPhotos(b,'data:image/webp;base64,abcd','data:image/webp;base64,a=b');await save(b);
 const p=JSON.parse(s.row().payload).projects[0];
 assert.equal(p.picture,'data:image/webp;base64,abcd');assert.equal(p.pictureB,'data:image/webp;base64,a=b');assert.equal(s.objects.size,0);
});
test('a lost photo is sent again on save and can be skipped on load',async()=>{
 const s=await server(),b=await s.page(),url=dataUrl(webp(1000,8));
 addPhotos(b,url);await save(b);
 s.objects.clear();await save(b);assert.equal(s.objects.size,1);
 s.objects.clear();
 const c=await s.page();await c.el.cloudButton.onclick();
 const before=JSON.stringify(c.run('projects'));
 c.run("var ask=confirm,asked=0;confirm=()=>++asked<2");await c.el.readCloud.onclick();
 assert.equal(JSON.stringify(c.run('projects')),before);assert.equal(c.el.dismissCloud.disabled,false);
 c.run('confirm=ask');await c.el.readCloud.onclick();
 assert.match(c.el.cloudInfo.textContent,/^Loaded/);assert.equal(c.el.picture.value,'');
});
test('a failed photo upload or download changes nothing',async()=>{
 const s=await server(),b=await s.page(),url=dataUrl(webp(1000,9)),up=s.bucket;
 addPhotos(b,url);
 s.bucket={...up,put:async()=>{throw Error('down')}};
 await b.el.cloudButton.onclick();await b.el.uploadCloud.onclick();
 assert.match(b.el.cloudInfo.textContent,/unavailable/);assert.equal(s.row(),undefined);
 s.bucket=up;await save(b);
 const c=await s.page();await c.el.cloudButton.onclick();
 s.bucket={...up,get:async()=>{throw Error('down')}};
 const before=JSON.stringify({...c.localStorage});await c.el.readCloud.onclick();
 assert.match(c.el.cloudInfo.textContent,/unavailable/);assert.equal(JSON.stringify({...c.localStorage}),before);
 assert.equal(c.el.dismissCloud.disabled,false);
});
test('a cloud copy too big for browser storage leaves projects and recovery copy alone',async()=>{
 const s=await server(),b=await s.page();addPhotos(b,dataUrl(webp(3000,10)));await save(b);
 const c=await s.page(),key=c.run("store('pressRecovery')"),write=c.localStorage.setItem;
 c.localStorage[key]='earlier';
 const before=c.localStorage[c.run("store('press2')")];
 c.localStorage.setItem=(k,v)=>{if(v.includes('base64'))throw Error('quota');write(k,v)};
 await c.el.cloudButton.onclick();await c.el.readCloud.onclick();
 assert.match(c.el.cloudInfo.textContent,/Not enough browser storage/);
 assert.equal(c.localStorage[key],'earlier');assert.equal(c.localStorage[c.run("store('press2')")],before);
});
test('backups cannot carry cloud references',async()=>{
 const b=browser();
 assert.throws(()=>b.run("parseProjects({projects:[{...fields(),picture:'cloud:"+'a'.repeat(64)+"'}]})"),/Invalid photo/);
});
const jpeg=n=>{const b=Buffer.alloc(100,n);b.write('\xff\xd8\xff\xe0',0,'latin1');return b},png=n=>{const b=Buffer.alloc(100,n);b.write('\x89PNG\r\n\x1a\n',0,'latin1');return b};
test('JPEG and PNG from Safari are stored with their own type, anything else is refused',async()=>{
 const s=await server();
 for(const [b,type] of [[jpeg(1),'image/jpeg'],[png(1),'image/png']]){assert.equal((await s.put(b)).status,201);assert.equal((await s.call('/api/photos?id='+hash(b))).headers.get('content-type'),type)}
 for(const bad of ['GIF89a not allowed here','<svg xmlns="http://www.w3.org/2000/svg"/>'])assert.equal((await s.put(Buffer.from(bad))).status,400)
});
test('a logo counts as a used picture: it must exist, and cleanup leaves it alone',async()=>{
 const s=await server(),logo=png(2),spare=png(3),logoImage='cloud:'+hash(logo);
 assert.equal((await s.save(0,[{logoImage}])).status,422);
 await s.put(logo);await s.put(spare);s.age();
 assert.equal((await s.save(0,[{logoImage}])).status,200);
 assert.deepEqual([...s.objects.keys()].map(k=>k.split('/').pop()),[hash(logo)])
});
test('the worker counts every picture field the browser knows',async()=>{
 const {photoRefs}=await import('../worker/photos.mjs'),keys=JSON.parse(browser().run('JSON.stringify(imageKeys)')),ids=keys.map((_,i)=>String(i%10).repeat(63)+'abcdefghijklmnop'[i%6]);
 assert.deepEqual([...photoRefs({projects:[Object.fromEntries(keys.map((k,i)=>[k,'cloud:'+ids[i]]))]})].sort(),[...new Set(ids)].sort());assert.equal(new Set(ids).size,keys.length)
});
test('product photos reach another device with their names, and older copies load without them',async()=>{
 const s=await server(),url=b=>'data:image/jpeg;base64,'+b.toString('base64'),b=await s.page(),a=url(jpeg(6)),c=url(jpeg(7));
 b.el.others.value='Bowls: 30\nPlates: 18';b.el.shotA.value=a;b.el.shotC.value=c;b.el.shotNames.value='Bowls\n-\nPlates';b.run('render()');await save(b);assert.ok(!s.row().payload.includes('data:image'));
 const two=await s.page();await two.el.cloudButton.onclick();await two.el.readCloud.onclick();assert.match(two.el.cloudInfo.textContent,/^Loaded/);
 assert.deepEqual(JSON.parse(two.run("JSON.stringify(['Bowls','plates','Mugs'].map(n=>shotOf(projects[0],n)))")),[a,c,'']);
 const old=JSON.parse(two.run('JSON.stringify(projects[0])'));for(const k of Object.keys(old))if(k.startsWith('shot'))delete old[k];
 assert.equal(two.run('shotOf(parseProjects({projects:['+JSON.stringify(old)+']})[0],"Bowls")'),'');
 for(const bad of [{shotA:'https://example.org/x.png'},{shotB:'cloud:'+'a'.repeat(64)},{shotNames:5}])assert.throws(()=>two.run('parseProjects({projects:[{...projects[0],...'+JSON.stringify(bad)+'}]})'),JSON.stringify(bad))
});
test('a logo and Safari photos reach another device unchanged, and never as references in backups',async()=>{
 const s=await server(),url=(type,b)=>'data:image/'+type+';base64,'+b.toString('base64'),b=await s.page(),photo=url('jpeg',jpeg(4)),logo=url('png',png(5));
 addPhotos(b,photo);b.el.logoImage.value=logo;b.el.logoTone.value='#112233';b.run('render()');await save(b);
 assert.ok(!s.row().payload.includes('data:image'));
 const two=await s.page();await two.el.cloudButton.onclick();await two.el.readCloud.onclick();assert.match(two.el.cloudInfo.textContent,/^Loaded/);
 const [p]=JSON.parse(two.run('JSON.stringify(projects)'));assert.equal(p.picture,photo);assert.equal(p.logoImage,logo);assert.equal(p.logoTone,'#112233')
});
