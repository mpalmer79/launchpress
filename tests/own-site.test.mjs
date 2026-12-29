// What protects a site of your own that anyone can open: its settings, its limits, and what it does with bad requests.
import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {accountTag} from '../worker/account.mjs';import {place} from '../worker/limits.mjs';import {guard,tidy} from '../worker/passkeys.mjs';
import {free,makeAssets,ownSite,readSettings} from '../scripts/own-site.mjs';
import {ORIGIN,person,site} from './own.mjs';import {softKey} from './softkey.mjs';import {fakePaddle} from './paddle.mjs';
const id='1a2b3c4d-0000-4000-8000-1a2b3c4d5e6f',dev='launchpress.ana.workers.dev',data={active:0,projects:[{brand:'Example',item:'Guide'}]},day=86400000;
const pdf=(size=1000)=>Buffer.concat([Buffer.from('%PDF-1.7\n'),Buffer.alloc(size-9)]);
const picture=(seed,size=400000)=>{const b=Buffer.alloc(size,seed);b.write('RIFF',0,'latin1');b.write('WEBP',8,'latin1');return b};
const head=async(me,more={})=>({'x-launchpress':'1','x-launchpress-account':await accountTag(me.owner),cookie:me.cookie,...more});
const addFile=async(s,me,body,name='a.pdf',more={})=>s.fetch('/api/products',{method:'POST',body,headers:await head(me,{'content-length':String(body.length),'x-filename':encodeURIComponent(name),'x-offer':'Guide',...more})});
const addPhoto=async(s,me,body)=>s.fetch('/api/photos?id='+createHash('sha256').update(body).digest('hex'),{method:'PUT',body,headers:await head(me,{'content-length':String(body.length)})});
const joined=async s=>{const me=person(s);assert.equal((await me.make(await softKey())).status,201);return me};
const quiet=t=>{const error=console.error;console.error=()=>{};t.after(()=>{console.error=error})};

test('a free workers.dev address gets careful settings, and a domain of your own keeps its own',()=>{
 const demo=readSettings({address:dev,database:id}),own=readSettings({domain:'app.shop.example',database:id});
 assert.deepEqual([demo.name,demo.demo,demo.accounts,demo.fileMB,demo.photoMB,demo.workspaceKB],['launchpress',true,200,20,10,500]);assert.deepEqual([own.name,own.demo,own.accounts,own.fileMB],['launchpress',false,100,250]);
 assert.ok(demo.most.files<=free.fileStorageMB*.8&&demo.most.data<=free.databaseMB*.8);
 const no=(more,why)=>assert.throws(()=>readSettings({address:dev,database:id,...more}),why);
 no({address:'https://'+dev},/without https/);no({address:'ana.workers.dev'},/two names/);no({address:'a.b.c.workers.dev'},/two names/);no({name:'shop'},/starts with the name/);no({database:'paste'},/database id/);no({bucket:'Bad Name'},/bucket name/);
 no({accounts:1000},/10 GB for free/);no({accounts:500,fileMB:1,photoMB:1,workspaceKB:1000},/500 MB/);no({accounts:'many'},/whole number/);no({joinDay:0},/above 0/);no({monthWrites:900000},/1 million writes/);no({uploadMB:20},/8 at most/);
 assert.equal(readSettings({address:dev,database:id,billing:{price:'pri_a',token:'test_a'}}).billing.open,true);assert.equal(readSettings({domain:'app.shop.example',database:id,billing:{price:'pri_a',token:'test_a'}}).billing.open,false)
});
test('the build for workers.dev has the right address, no preview copies, and files Cloudflare can serve alone',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lp-own-'));
 try{
 const make=async(name,s)=>JSON.parse(readFileSync(await ownSite(readSettings({database:id,...s}),join(dir,name)),'utf8')),c=await make('dev',{address:dev,dayWrites:50}),d=await make('own',{domain:'app.shop.example',bucket:''});
 assert.deepEqual([c.workers_dev,c.preview_urls,c.routes,c.vars.ORIGIN,c.vars.TIDY,c.vars.DAY_WRITES],[true,false,undefined,'https://'+dev,'1','50']);assert.deepEqual([d.workers_dev,d.preview_urls,d.routes,d.vars.ORIGIN,d.vars.TIDY],[false,false,[{pattern:'app.shop.example',custom_domain:true}],'https://app.shop.example',undefined]);
 assert.equal(d.r2_buckets,undefined);assert.equal(d.vars.NO_FILES,'1');assert.ok(existsSync(resolve(dir,'dev',c.d1_databases[0].migrations_dir,'0004_usage_limits.sql')));assert.deepEqual(c.ratelimits.map(r=>r.name),['LIMIT','WORK']);
 // The page asks for exactly the files that are there. The pictures and fonts are not in the worker, which has to start fast.
 const {html,files}=makeAssets(),asked=[...html.matchAll(/(?:src|href|data-shop|data-promo|data-copy|data-samples|data-frame)="\/([\w.-]+)"/g)].map(m=>m[1]).concat(html.match(/data-helper="([^"]+)"/)[1].split(' ').map(f=>f.slice(1))).filter((f,i,all)=>all.indexOf(f)===i),there=readdirSync(join(dir,'dev/assets'));
 assert.deepEqual([...asked,'_headers'].sort(),[...there].sort());assert.equal(files.size,there.length);assert.ok(asked.every(f=>/\.[0-9a-f]{12}\.(js|css|webp|html|json)$/.test(f)));assert.ok(!/<script src="[^/]/.test(html));
 const js=readFileSync(join(dir,'dev/index.js'),'utf8');assert.ok(js.length<200000,String(js.length));assert.ok(js.includes(asked[0]));assert.match(files.get('_headers'),/immutable[\s\S]*nosniff/);
 assert.ok(asked.some(f=>f.startsWith('photos.')));assert.ok(![...files].some(([f,text])=>f.startsWith('media.')&&text.includes('data:image/webp;base64,U')),'the sample photos load on their own');
 // The example shops get an origin of their own, also when someone opens one directly.
 for(const f of asked.filter(f=>f.endsWith('.html')))assert.ok(files.get('_headers').includes('/'+f+"\n  Content-Security-Policy: sandbox allow-scripts; frame-ancestors 'self'\n"),f)
 }finally{rmSync(dir,{recursive:true})}
});
test('sign-in belongs to exactly the address in the settings',async()=>{
 const {address}=JSON.parse(readFileSync('own-site.example.json','utf8')),set=readSettings({address,database:id}),origin='https://launchpress.palmerai.workers.dev',s=site({ORIGIN:'https://'+set.address});assert.equal(s.env.ORIGIN,origin);assert.equal(set.name,'launchpress');
 const call=async(body,from=origin,at=origin)=>{const text=JSON.stringify(body);return guard(new Request(at+'/api/account',{method:'POST',body:text,headers:{'content-type':'application/json','content-length':String(text.length),'x-launchpress':'1',origin:from}}),s.env,()=>assert.fail('not reached'))};
 const start=async()=>(await call({do:'start',kind:'create'})).json(),key=await softKey(),first=await start();assert.deepEqual(first.site,{name:'Launchpress',id:'launchpress.palmerai.workers.dev'});
 // A passkey made at another address is refused, also at a neighbour on the same subdomain.
 for(const other of ['https://launchpress.example.workers.dev','https://shop.palmerai.workers.dev','https://palmerai.workers.dev']){const c=await start();assert.equal((await call({do:'create',...await key.create({...c,origin:other})})).status,400,other);assert.equal((await call({do:'start',kind:'create'},other)).status,403);assert.equal((await call({do:'start',kind:'create'},other,other)).status,421)}
 const made=await call({do:'create',...await key.create({challenge:first.challenge,user:first.user,origin})});assert.equal(made.status,201);assert.match(made.headers.get('set-cookie'),/^__Host-launchpress=[\w-]{43}; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/);
 const enter=await (await call({do:'start',kind:'enter'})).json();assert.equal(enter.site.id,'launchpress.palmerai.workers.dev');assert.equal((await call({do:'enter',...await key.get({challenge:enter.challenge,origin})})).status,200)
});
test('the build command says what is wrong in plain words, also when Notepad saved the file',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lp-own-')),run=text=>{if(text)writeFileSync(join(dir,'own-site.json'),text);try{return execFileSync(process.execPath,[resolve('scripts/own-site.mjs')],{cwd:dir,stdio:'pipe'}).toString()}catch(e){return String(e.stderr)}};
 try{assert.match(run(),/Copy own-site.example.json/);assert.match(run('{"address":}'),/not valid JSON/);assert.match(run('\ufeff'+JSON.stringify({address:dev,database:id})),/Nothing is online yet[\s\S]*6 GB of photos and files/);assert.match(run(readFileSync('own-site.example.json','utf8')),/database id/)}finally{rmSync(dir,{recursive:true})}
});
test('photo and file requests stop at the daily limit of one account and the monthly limit of the site',async()=>{
 const s=site({DAY_WRITES:'4'}),ana=await joined(s),bo=await joined(s),put=s.env.BUCKET.put,list=s.env.BUCKET.list;let made=0;s.env.BUCKET.put=(...x)=>{made++;return put(...x)};s.env.BUCKET.list=(...x)=>{made++;return list(...x)};
 const all=await Promise.all([1,2,3,4,5,6].map(()=>addFile(s,ana,pdf())));assert.deepEqual(all.map(r=>r.status).sort(),[201,201,201,201,429,429]);assert.match((await all.find(r=>r.status===429).json()).error,/opens again tomorrow/);assert.equal(made,4,'a refused request never reaches storage');
 assert.equal((await addFile(s,bo,pdf())).status,201);
 // Pages without photos still save, and what is there can still be removed.
 assert.equal((await ana.save({revision:0,data})).status,200);const files=await (await s.fetch('/api/products',{headers:await head(ana)})).json();assert.equal((await s.fetch('/api/products?id='+files[0].id,{method:'DELETE',headers:await head(ana)})).status,200);
 const m=site({MONTH_WRITES:'2',MONTH_READS:'1'}),cy=await joined(m),di=await joined(m);assert.deepEqual([(await addFile(m,cy,pdf())).status,(await addFile(m,di,pdf())).status,(await addFile(m,di,pdf())).status],[201,201,429]);
 m.env.BUCKET.get=async()=>({body:'x'});const mine=(await (await m.fetch('/api/products',{headers:await head(cy)})).json())[0].id,get=async()=>(await m.fetch('/api/products?id='+mine,{headers:await head(cy)})).status;assert.deepEqual([await get(),await get()],[200,429])
});
test('photos sent at the same moment cannot fill more than the room of one account',async()=>{
 const s=site({PHOTO_MB:'1'}),ana=await joined(s),put=s.env.BUCKET.put;let wait=[];
 // All of them have looked at the free room before the first is stored.
 s.env.BUCKET.put=(...x)=>new Promise(done=>{wait.push(()=>done(put(...x)));if(wait.length===6)wait.forEach(f=>f())});
 const all=await Promise.all([1,2,3,4,5,6].map(n=>addPhoto(s,ana,picture(n))));assert.ok(all.some(r=>r.status===507));assert.ok([...s.objects.values()].reduce((n,o)=>n+o.byteLength,0)<=1000000,String(s.objects.size))
});
test('new accounts are limited by place and by day, and no address is kept',async()=>{
 const s=site({JOIN_PLACE:'2',JOIN_DAY:'3'}),from=async ip=>{const me=person(s),key=await softKey(),{challenge,user}=await me.call('start',{kind:'create'},{'cf-connecting-ip':ip});return me.call('create',await key.create({challenge,user,origin:ORIGIN}),{'cf-connecting-ip':ip})};
 assert.deepEqual([(await from('2001:db8:1:2::1')).status,(await from('2001:db8:1:2:ffff::9')).status],[201,201]);const third=await from('2001:db8:1:2::3');assert.equal(third.status,429);assert.match(third.error,/from this network/);
 assert.equal((await from('203.0.113.7')).status,201);assert.match((await from('203.0.113.8')).error,/full for today/);assert.ok(!/203|2001/.test(JSON.stringify(s.sqlite.prepare("SELECT id FROM usage WHERE id LIKE 'join:%'").all().map(r=>r.id.split(':')[1]).filter(x=>x.includes('.')||x.includes(':')))));
 assert.equal(s.sqlite.prepare('SELECT COUNT(*) AS n FROM accounts').get().n,3);
 assert.deepEqual([place('2001:0db8:0001:2::1'),place('::1'),place('203.0.113.7'),place(null)],['2001:db8:1:2::/64','0:0:0:0::/64','203.0.113.7','none'])
});
test('a busy account is slowed down without touching the others',async()=>{
 const s=site(),ana=await joined(s),bo=await joined(s);s.env.WORK={limit:async({key})=>({success:key!==ana.owner})};const r=await ana.save();assert.equal(r.status,429);assert.match((await r.json()).error,/Wait a minute/);assert.equal((await bo.save()).status,200)
});
test('files must be what their name says, and odd names are refused politely',async()=>{
 const s=site({UPLOAD_MB:'1'}),ana=await joined(s),as=async(name,bytes,more)=>(await addFile(s,ana,Buffer.from(bytes,'latin1'),name,more)).status;
 assert.deepEqual([await as('a.pdf','%PDF-1.4 x'),await as('a.zip','PK\x03\x04x'),await as('a.epub','PK\x03\x04x'),await as('a.txt','hello'),await as('a.png','\x89PNG\r\n\x1a\n....'),await as('a.jpg','\xff\xd8\xff.........')],[201,201,201,201,201,201]);
 assert.deepEqual([await as('a.pdf','<script>'),await as('a.zip','MZ program'),await as('a.txt','a\0b'),await as('a.png','<svg onload=x>'),await as('a.svg','<svg>'),await as('a.html','<p>'),await as('../a.pdf','%PDF-'),await as('a.pdf','%PDF-',{'x-filename':'%E0%A4%A'})],[415,415,415,415,400,400,400,400]);
 assert.equal((await addFile(s,ana,pdf(1000001))).status,413);
 // Files come back as a download, never as a page.
 const mine=(await (await s.fetch('/api/products',{headers:await head(ana)})).json())[0].id;s.env.BUCKET.get=async()=>({body:'x'});const got=await s.fetch('/api/products?id='+mine,{headers:await head(ana)});assert.match(got.headers.get('content-disposition'),/^attachment/);assert.deepEqual([got.headers.get('content-type'),got.headers.get('x-content-type-options')],['application/octet-stream','nosniff'])
});
test('no account can read, change or remove what belongs to another, whatever it sends',async()=>{
 const s=site(),ana=await joined(s),bo=await joined(s);await ana.save({revision:0,data:{active:0,projects:[{brand:'Secret',item:'Guide'}]}});await addFile(s,ana,pdf());const photo=picture(1);await addPhoto(s,ana,photo);s.env.BUCKET.get=async k=>s.objects.has(k)?{body:s.objects.get(k)}:null;
 const file=(await (await s.fetch('/api/products',{headers:await head(ana)})).json())[0].id,path='/api/photos?id='+createHash('sha256').update(photo).digest('hex'),before=[...s.objects.keys()].sort();
 const fake={'oai-authenticated-user-id':ana.owner,'OAI-Authenticated-User-Email':'ana@shop.example'},status=async(p,method,h,body)=>(await s.fetch(p,{method,headers:h,body})).status,h=await head(bo,fake);
 assert.deepEqual([await status('/api/products?id='+file,'GET',h),await status('/api/products?id='+file,'DELETE',h),await status(path,'GET',h)],[404,404,404]);assert.deepEqual(await (await s.fetch('/api/products',{headers:h})).json(),[]);assert.equal((await (await s.fetch('/api/workspace',{headers:h})).json()).revision,0);
 // With no session, the header alone opens nothing. With the tag of someone else, nothing either.
 const out={'x-launchpress':'1','x-launchpress-account':await accountTag(ana.owner),...fake};for(const p of ['/api/workspace','/api/products',path])assert.equal(await status(p,'GET',out),401,p);assert.equal(await status('/api/workspace','GET',{...h,'x-launchpress-account':await accountTag(ana.owner)}),412);
 // Text that looks like a database command is only text.
 for(const odd of ["' OR 1=1 --","x'; DROP TABLE workspace; --"])assert.equal(await status('/api/products?id='+encodeURIComponent(odd),'GET',h),404);
 assert.deepEqual([...s.objects.keys()].sort(),before);assert.equal((await (await ana.save()).json()).data.projects[0].brand,'Secret')
});
test('other sites cannot make a signed-in browser do anything',async()=>{
 const s=site(),ana=await joined(s),body=JSON.stringify({revision:0,data}),put=async more=>(await s.fetch('/api/workspace',{method:'PUT',body,headers:{...await head(ana),'content-type':'application/json','content-length':String(body.length),...more}})).status;
 assert.deepEqual([await put({origin:'https://evil.example'}),await put({'sec-fetch-site':'cross-site'}),await put({'sec-fetch-site':'same-site'}),await put({'x-launchpress':''}),await put({'content-type':'text/plain'}),await put({'content-length':''}),await put({origin:ORIGIN,'sec-fetch-site':'same-origin'})],[403,403,403,403,415,411,200])
});
test('the page is sent with every protection a browser offers',async()=>{
 const s=site(),h=(await s.fetch('/')).headers;for(const [k,v] of [['x-frame-options',/DENY/],['cross-origin-opener-policy',/same-origin/],['cross-origin-resource-policy',/same-origin/],['permissions-policy',/camera=\(\), microphone=\(\)/],['strict-transport-security',/max-age=31536000/]])assert.match(h.get(k),v,k);
 const policy=readFileSync('worker/page.ts','utf8').match(/policy="([^"]+)"/)[1];assert.match(policy,/default-src 'none'; script-src 'self';/);assert.ok(!/unsafe-eval|https?:/.test(policy))
});
test('pages can be limited in size, and what is stored comes back exactly',async()=>{
 const s=site({WORKSPACE_KB:'2'}),ana=await joined(s),odd={active:0,projects:[{brand:'É "quoted" </script> \u2028',item:'x'}]};assert.equal((await ana.save({revision:0,data:odd})).status,200);const back=await ana.save(),full=await back.json();assert.deepEqual(full.data,odd);assert.equal(back.headers.get('content-type'),'application/json');assert.ok(Date.parse(full.modified));
 const r=await ana.save({revision:1,data:{...data,more:'x'.repeat(3000)}});assert.equal(r.status,413);assert.match((await r.json()).error,/more than 2 KB/)
});
test('a demonstration removes accounts nobody opens, and never one in use',async t=>{
 quiet(t);const s=site({TIDY:'1'}),people={};for(const n of ['fresh','empty','idle','used'])people[n]=await joined(s);
 const age=(n,days)=>{const o=people[n].owner,by=days*day;s.sqlite.prepare('UPDATE accounts SET created=created-? WHERE id=?').run(by,o);s.sqlite.prepare('UPDATE passkeys SET used=used-? WHERE owner=?').run(by,o);s.sqlite.prepare('UPDATE sessions SET expires=expires-? WHERE owner=?').run(by,o)};
 for(const n of ['idle','used']){await people[n].save({revision:0,data});await addFile(s,people[n],pdf());await addPhoto(s,people[n],picture(1))}age('empty',8);age('idle',31);age('used',31);s.sqlite.prepare('UPDATE sessions SET expires=? WHERE owner=?').run(Date.now()+day,people.used.owner);
 const ids=()=>s.sqlite.prepare('SELECT id FROM accounts').all().map(r=>r.id).sort(),keep=[people.fresh.owner,people.used.owner].sort(),remove=s.env.BUCKET.delete;
 // Where storage fails, the account stays for the next hour.
 s.env.BUCKET.delete=async()=>{throw Error('down')};await tidy(s.env);assert.ok(ids().includes(people.idle.owner));s.env.BUCKET.delete=remove;
 await tidy(s.env);assert.deepEqual(ids(),keep);assert.equal(s.objects.size,2);for(const table of ['workspace','products'])assert.deepEqual(s.sqlite.prepare('SELECT owner FROM '+table).all().map(r=>r.owner),[people.used.owner]);
 // Anywhere else nobody is ever removed.
 const own=site(),cy=await joined(own);own.sqlite.prepare('UPDATE accounts SET created=0').run();own.sqlite.prepare('UPDATE passkeys SET used=0').run();own.sqlite.prepare('DELETE FROM sessions').run();await tidy(own.env);assert.equal(own.sqlite.prepare('SELECT COUNT(*) AS n FROM accounts').get().n,1);assert.ok(cy.owner)
});
test('one round of clearing stays under the fifty database questions a free worker may ask',async()=>{
 const s=site({TIDY:'1',PADDLE_PRICE:'',PADDLE_TOKEN:''});for(let i=0;i<5;i++)await joined(s);s.sqlite.prepare('UPDATE accounts SET created=0').run();s.sqlite.prepare('UPDATE passkeys SET used=0').run();
 let asked=0;const prepare=s.env.DB.prepare.bind(s.env.DB);s.env.DB.prepare=sql=>{asked++;return prepare(sql)};assert.equal(await tidy(s.env),3);assert.ok(asked<=50,String(asked))
});
test('deleting an account also clears its counters',async()=>{
 const s=site(),ana=await joined(s),bo=await joined(s);for(const p of [ana,bo])await addFile(s,p,pdf());const tag=await accountTag(ana.owner),left=()=>s.sqlite.prepare("SELECT id FROM usage WHERE id LIKE '%:'||?||':%'").all(tag).length;assert.ok(left());assert.equal((await ana.call('erase')).status,200);assert.equal(left(),0);
 assert.ok(s.sqlite.prepare("SELECT COUNT(*) AS n FROM usage WHERE id LIKE 'r2WRITES:%'").get().n>=2)
});
test('a demonstration shows the plan but never asks for it',async t=>{
 const real=globalThis.fetch,pay=fakePaddle();quiet(t);t.after(()=>{globalThis.fetch=real});globalThis.fetch=async(url,{method,headers,body})=>{assert.equal(new URL(url).origin,'https://sandbox-api.paddle.com');const r=pay.answer(method,url.slice(30),headers.Authorization,body&&JSON.parse(body));return Response.json(r.body,{status:r.status})};
 const s=site({HTML:'<meta name=plan content="">',PADDLE_PRICE:'pri_plan',PADDLE_TOKEN:'test_token',PADDLE_KEY:'pdl_sdbx_key',PLAN_OPEN:'1'}),ana=await joined(s);assert.equal((await ana.save({revision:0,data})).status,200);assert.match(await (await s.fetch('/')).text(),/content=demo/);assert.equal((await ana.call('price')).status,200);
 // A site that asks for the plan keeps asking.
 s.env.PLAN_OPEN='0';assert.equal((await ana.save({revision:1,data})).status,402)
});
test('the page names the limits this site really has',async()=>{
 const HTML=readFileSync('frontend/index.html','utf8'),text=async more=>(await site({HTML,...more}).fetch('/')).text();
 const small=await text({WORKSPACE_KB:'500',UPLOAD_MB:'3',TIDY:'1'}),usual=await text({});assert.match(small,/id=cloudMost>500 KB<\/span>[\s\S]*id=fileMost>3 MB<|id=fileMost>3 MB<[\s\S]*id=cloudMost>500 KB</);assert.match(small,/name=demo content=yes>/);assert.match(usual,/id=cloudMost>1\.5 MB</);assert.match(usual,/id=fileMost>8 MB</);assert.match(usual,/name=demo content=no>/)
});
test('a site without file storage says so, saves pages, and can still delete accounts',async()=>{
 const s=site({BUCKET:undefined,NO_FILES:'1'}),ana=await joined(s);assert.equal((await ana.save({revision:0,data})).status,200);
 for(const r of [await addPhoto(s,ana,picture(1)),await addFile(s,ana,pdf())]){assert.equal(r.status,501);assert.match((await r.json()).error,/does not store photos and files/)}assert.equal((await ana.call('erase')).status,200);
 // Missing by mistake is different: an account that may have files is not half deleted.
 const m=site({BUCKET:undefined}),bo=await joined(m);assert.equal((await bo.call('erase')).status,503);assert.equal((await bo.save()).status,200)
});
test('no secret can end up in the files that go online',()=>{
 assert.match(readFileSync('.gitignore','utf8'),/own-site\.json/);const all=[...makeAssets().files.values()].join('');assert.ok(!/pdl_|PADDLE_KEY|CLOUDFLARE_API/.test(all))
});
