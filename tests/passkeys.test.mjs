// The passkey sign-in for a site of your own, against real SQL and a passkey made here with Web Crypto.
import {guard} from '../worker/passkeys.mjs';
import {workspace} from '../worker/storage.mjs';
import {files} from '../worker/files.mjs';
import {photos} from '../worker/photos.mjs';
import {createHash} from 'node:crypto';
import {accountTag} from '../worker/account.mjs';
import {softKey} from './softkey.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const ORIGIN='https://shop.example';
function site(more={}){
 const sqlite=new DatabaseSync(':memory:');for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+f,'utf8'));
 const DB={prepare(sql){const st=sqlite.prepare(sql),make=args=>({first:async()=>st.get(...args)??null,all:async()=>({results:st.all(...args)}),run:async()=>({meta:st.run(...args)}),now:()=>/^SELECT/.test(sql)?{results:st.all(...args)}:{meta:st.run(...args)}});return {...make([]),bind:(...args)=>make(args)}},
 async batch(list){sqlite.exec('BEGIN');try{const out=list.map(s=>s.now());sqlite.exec('COMMIT');return out}catch(e){sqlite.exec('ROLLBACK');throw e}}};
 const objects=new Map(),BUCKET={objects,put:async(k,v)=>objects.set(k,v),delete:async k=>[k].flat().forEach(x=>objects.delete(x)),list:async({prefix})=>({objects:[...objects.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key,uploaded:0,size:objects.get(key).byteLength}))})};
 const env={DB,BUCKET,ORIGIN,...more},seen=[];
 const app=async(request,env)=>{seen.push(request);const path=new URL(request.url).pathname;if(path==='/api/products')return files(request,env);if(path==='/api/photos')return photos(request,env.BUCKET,env);return path==='/api/workspace'?workspace(request,env.DB,env.BUCKET):new Response('<meta name=signin content="">',{headers:{'Content-Type':'text/html','Content-Security-Policy':"default-src 'none'"}})};
 return {sqlite,env,seen,objects,fetch:(path,init={})=>guard(new Request(ORIGIN+path,init),env,app)}
}
// One browser: it keeps its cookie and, like the real page, sends the tag of the account it was loaded for.
function person(s){
 const me={cookie:'',owner:'',async call(action,more={},extra={}){
 const body=JSON.stringify({do:action,...more}),res=await s.fetch('/api/account',{method:'POST',body,headers:{'content-type':'application/json','content-length':String(body.length),'x-launchpress':'1','sec-fetch-site':'same-origin',origin:ORIGIN,cookie:me.cookie,'x-launchpress-account':await accountTag(me.owner),...extra}});
 const set=res.headers.get('set-cookie');if(set){assert.match(set,/^__Host-launchpress=[\w-]*; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/);me.cookie=set.split(';')[0]}
 return {status:res.status,...await res.json()}
 },
 async make(key,kind='create',change={}){const {challenge,user}=await me.call('start',{kind});const r=await me.call(kind,{...await key.create({challenge,user,origin:ORIGIN}),...change});if(kind==='create'&&r.status===201)me.owner=s.sqlite.prepare('SELECT id FROM accounts ORDER BY rowid DESC').get().id;return r},
 async enter(key,change={},options={}){const {challenge}=await me.call('start',{kind:'enter'}),r=await me.call('enter',{...await key.get({challenge,origin:ORIGIN,...options}),...change});if(r.status===200)me.owner=s.sqlite.prepare('SELECT owner FROM passkeys WHERE id=?').get(key.id).owner;return r},
 save:async data=>s.fetch('/api/workspace',{method:data?'PUT':'GET',body:data&&JSON.stringify(data),headers:{'content-type':'application/json','x-launchpress':'1','x-launchpress-account':await accountTag(me.owner),cookie:me.cookie}})};
 return me
}
const age=(s,ms)=>s.sqlite.exec('UPDATE sessions SET created=created-'+ms+', expires=expires-'+ms);
const data={active:0,projects:[{brand:'Slow Kiln',item:'Mugs'}]};

test('a visitor cannot claim to be someone by sending the owner header',async()=>{
 const s=site(),ana=person(s);assert.equal((await ana.make(await softKey())).status,201);assert.equal((await ana.save({revision:0,data})).status,200);
 const headers={'oai-authenticated-user-id':ana.owner,'OAI-Authenticated-User-Email':'x@y.example','x-launchpress':'1','x-launchpress-account':await accountTag(ana.owner)};
 assert.equal((await s.fetch('/api/workspace',{headers})).status,401);assert.ok(s.seen.every(r=>![...r.headers.keys()].some(k=>k.startsWith('oai-')&&k!=='oai-authenticated-user-id')));
 await s.fetch('/',{headers});assert.equal(s.seen.at(-1).headers.get('oai-authenticated-user-id'),null);
 // With a session of your own the header still says who you are, not who you claim to be.
 const bo=person(s);await bo.make(await softKey());assert.equal((await s.fetch('/api/workspace',{headers:{...headers,cookie:bo.cookie}})).status,412);assert.equal(s.seen.at(-1).headers.get('oai-authenticated-user-id'),bo.owner);assert.equal(s.seen.at(-1).headers.get('cookie'),null)
});
for(const alg of [-7,-257])test('create an account, sign in elsewhere and find the same work, with '+(alg===-7?'ES256':'RS256'),async()=>{
 const s=site(),key=await softKey(alg),one=person(s),made=await one.make(key);
 assert.equal(made.codes.length,8);assert.ok(made.codes.every(c=>/^([A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}$/.test(c)));assert.equal((await one.save({revision:0,data})).status,200);
 const two=person(s);assert.equal((await two.enter(key)).status,200);assert.deepEqual((await (await two.save()).json()).data,data);
 const other=person(s);await other.make(await softKey());assert.equal((await (await other.save()).json()).revision,0);
 // Neither sessions nor codes can be read out of the database.
 const all=JSON.stringify(['sessions','codes'].map(t=>s.sqlite.prepare('SELECT * FROM '+t).all()));assert.ok(!all.includes(one.cookie.split('=')[1])&&!made.codes.some(c=>all.includes(c)||all.includes(c.replaceAll('-',''))))
});
test('a passkey answer counts once, for this site, with the person checked',async()=>{
 const s=site(),key=await softKey(),ana=person(s);await ana.make(key);const bo=person(s);
 const {challenge}=await bo.call('start',{kind:'enter'}),answer=await key.get({challenge,origin:ORIGIN});assert.equal((await bo.call('enter',answer)).status,200);assert.equal((await person(s).call('enter',answer)).status,400,'replayed');
 for(const [label,options] of [['another site',{origin:'https://sh0p.example'}],['another site id',{host:'other.example'}],['nobody checked',{flags:1}],['made up challenge',{challenge:'A'.repeat(43)}],['inside a frame',{client:{crossOrigin:true}}],['the wrong purpose',{client:{type:'webauthn.create'}}]])assert.equal((await person(s).enter(key,{},options)).status,400,label);
 const thief=await softKey();thief.id=key.id;assert.equal((await person(s).enter(thief)).status,403,'another key with the same name');assert.equal((await person(s).enter(await softKey())).status,404);
 const first=await bo.call('start',{kind:'enter'});assert.equal((await bo.call('create',await key.create({challenge:first.challenge,user:'AAAA',origin:ORIGIN}))).status,400,'a sign-in challenge cannot make an account');
 const late=await bo.call('start',{kind:'enter'});s.sqlite.exec('UPDATE challenges SET expires=1');assert.equal((await bo.call('enter',await key.get({challenge:late.challenge,origin:ORIGIN}))).status,400,'too late')
});
test('a copied passkey is noticed, and synced ones that never count still work',async()=>{
 const s=site(),key=await softKey(),ana=person(s);key.counter=5;await ana.make(key);key.counter=9;assert.equal((await person(s).enter(key)).status,200);key.counter=9;assert.equal((await person(s).enter(key)).status,403);key.counter=0;assert.equal((await person(s).enter(key)).status,403);
 const synced=await softKey();await person(s).make(synced);for(let i=0;i<2;i++)assert.equal((await person(s).enter(synced)).status,200)
});
test('a backup code works once, and new codes replace the old',async()=>{
 const s=site(),ana=person(s),{codes}=await ana.make(await softKey()),lost=person(s);
 assert.equal((await lost.call('code',{code:codes[0].toLowerCase().replaceAll('-',' ')})).status,200);assert.equal((await person(s).call('code',{code:codes[0]})).status,403);assert.equal((await person(s).call('code',{})).status,403);
 lost.owner=ana.owner;assert.equal((await lost.call('me')).codes,7);const fresh=await softKey();assert.equal((await lost.make(fresh,'add')).status,201);assert.equal((await person(s).enter(fresh)).status,200);
 const next=await lost.call('codes');assert.equal((await person(s).call('code',{code:codes[1]})).status,403);assert.equal((await person(s).call('code',{code:next.codes[1]})).status,200)
});
test('risky changes need a recent sign-in, and stay inside the account',async()=>{
 const s=site(),key=await softKey(),ana=person(s);await ana.make(key);const bo=person(s),his=await softKey();await bo.make(his);
 assert.equal((await ana.call('remove',{id:key.id})).status,400,'the last passkey stays');const spare=await softKey();await ana.make(spare,'add');
 assert.equal((await ana.call('remove',{id:his.id})).status,400);assert.equal((await person(s).enter(his)).status,200);
 // A challenge made for one account cannot add a passkey to another.
 const {challenge}=await ana.call('start',{kind:'add'}),extra=await softKey();assert.equal((await bo.call('add',await extra.create({challenge,user:'AAAA',origin:ORIGIN}))).status,403);assert.equal((await person(s).enter(extra)).status,404);
 age(s,11*60000);for(const [action,more] of [['start',{kind:'add'}],['remove',{id:spare.id}],['codes'],['erase']])assert.equal((await ana.call(action,more)).code,'again',action);assert.equal((await ana.call('me')).passkeys.length,2);
 assert.deepEqual([(await ana.enter(key)).same,(await ana.call('remove',{id:spare.id})).status],[true,200]);assert.equal((await person(s).enter(spare)).status,404)
});
test('sessions end: by signing out, everywhere at once, and after thirty days',async()=>{
 const s=site(),key=await softKey(),a=person(s),b=person(s),c=person(s);await a.make(key);await b.enter(key);await c.enter(key);const old=a.cookie;
 assert.equal((await a.call('leave')).status,200);a.cookie=old;assert.equal((await a.save()).status,401);assert.equal((await b.save()).status,200);
 await b.call('leave',{everywhere:true});assert.equal((await c.save()).status,401);
 await c.enter(key);age(s,16*86400000);const page=await s.fetch('/',{headers:{cookie:c.cookie}});assert.match(page.headers.get('set-cookie'),/Max-Age=2592000/);age(s,29*86400000);assert.equal((await c.save()).status,200);age(s,2*86400000);assert.equal((await c.save()).status,401)
});
test('deleting an account removes everything of that account and nothing else',async()=>{
 const s=site(),ana=person(s),bo=person(s);await ana.make(await softKey());await bo.make(await softKey());
 for(const p of [ana,bo]){await p.save({revision:0,data});s.sqlite.prepare("INSERT INTO products VALUES (?,?,'a.pdf','A',1,'x')").run('file-'+p.owner,p.owner);s.objects.set('file-'+p.owner,1);s.objects.set('photos/'+await accountTag(p.owner)+'/x',1)}
 const keep=s.env.BUCKET.delete;s.env.BUCKET.delete=async()=>{throw Error('down')};assert.equal((await ana.call('erase')).status,503);assert.equal((await ana.save()).status,200,'still there after a failure');s.env.BUCKET.delete=keep;
 assert.equal((await ana.call('erase')).status,200);for(const t of ['accounts','passkeys','sessions','codes','workspace','products'])assert.deepEqual(s.sqlite.prepare('SELECT DISTINCT '+(t==='accounts'?'id':'owner')+' AS o FROM '+t).all().map(r=>r.o),[bo.owner],t);
 assert.equal(s.objects.size,2);assert.equal((await bo.save()).status,200)
});
test('the account route refuses other sites, other pages and odd requests',async()=>{
 const s=site({LIMIT:{limit:async({key})=>({success:key!=='9.9.9.9'})}}),ana=person(s);await ana.make(await softKey());const status=async(extra,action='me')=>(await ana.call(action,{kind:'enter'},extra)).status;
 assert.deepEqual([await status({}),await status({'sec-fetch-site':'cross-site'}),await status({'x-launchpress':'0'}),await status({origin:'https://evil.example'}),await status({'content-type':'text/plain'}),await status({'content-length':'90000'}),await status({'x-launchpress-account':'other'}),await status({cookie:''}),await status({'cf-connecting-ip':'9.9.9.9'},'start'),await status({},'nonsense')],[200,403,403,403,415,413,412,401,429,400]);
 assert.equal((await s.fetch('/api/account')).status,405)
});
test('one address only, nothing without setup, and the page knows it has passkeys',async()=>{
 const s=site(),app=()=>assert.fail('must not be reached'),go=(url,env,init)=>guard(new Request(url,init),env,app);
 for(const env of [{},{...s.env,ORIGIN:undefined},{...s.env,ORIGIN:'http://shop.example'},{...s.env,DB:undefined}])assert.equal((await go(ORIGIN+'/',env)).status,503);
 const moved=await go('https://launchpress.example.workers.dev/',s.env);assert.deepEqual([moved.status,moved.headers.get('location')],[308,ORIGIN+'/']);assert.equal((await go('https://other.example/api/workspace',s.env)).status,421);
 const page=await s.fetch('/');assert.equal(await page.text(),'<meta name=signin content=passkey>');assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.ok(page.headers.get('strict-transport-security'));assert.ok(readFileSync('frontend/index.html','utf8').includes('<meta name=signin content="">'))
});
test('each account has its own room for files, even when uploads arrive together',async()=>{
 const s=site({FILE_MB:'1'}),ana=person(s),bo=person(s);await ana.make(await softKey());await bo.make(await softKey());
 const send=async(me,method='POST',id='')=>s.fetch('/api/products'+id,{method,...method==='POST'&&{body:new Uint8Array(400000)},headers:{'x-launchpress':'1','x-launchpress-account':await accountTag(me.owner),cookie:me.cookie,'content-length':'400000','x-filename':'a.pdf','x-offer':'Guide'}});
 assert.deepEqual((await Promise.all([1,2,3,4].map(()=>send(ana)))).map(r=>r.status).sort(),[201,201,507,507]);assert.equal(s.objects.size,2,'refused files are not kept');assert.equal((await send(bo)).status,201);
 const list=await send(ana,'GET');assert.equal(list.headers.get('x-room'),'1000000');await send(ana,'DELETE','?id='+(await list.json())[0].id);assert.equal((await send(ana)).status,201)
});
test('each account has its own room for photos, and a stored photo can be sent again',async()=>{
 const s=site({PHOTO_MB:'1'}),ana=person(s);await ana.make(await softKey());
 const send=async seed=>{const b=Buffer.alloc(400000,seed);b.write('RIFF',0,'latin1');b.write('WEBP',8,'latin1');return (await s.fetch('/api/photos?id='+createHash('sha256').update(b).digest('hex'),{method:'PUT',body:b,headers:{'x-launchpress':'1','x-launchpress-account':await accountTag(ana.owner),cookie:ana.cookie,'content-length':'400000'}})).status};
 assert.deepEqual([await send(1),await send(2),await send(3),await send(1)],[201,201,507,201])
});
test('sign-ups stop at the limit, leave nothing behind, and members still get in',async()=>{
 const s=site({ACCOUNTS:'1'}),key=await softKey(),ana=person(s),late=person(s),extra=await softKey(),{challenge,user}=await late.call('start',{kind:'create'});
 assert.equal((await ana.make(key)).status,201);assert.equal((await late.call('create',await extra.create({challenge,user,origin:ORIGIN}))).status,403);assert.equal((await late.call('start',{kind:'create'})).status,403);
 for(const [t,n] of [['accounts',1],['passkeys',1],['codes',8],['sessions',1]])assert.equal(s.sqlite.prepare('SELECT COUNT(*) AS n FROM '+t).get().n,n,t);assert.equal((await person(s).enter(key)).status,200);
 // Closed means closed, and a setting that makes no sense never means no limit.
 assert.equal((await person(site({ACCOUNTS:'0'})).call('start',{kind:'create'})).status,403);
 for(const v of [undefined,'','lots','-5']){const odd=site({ACCOUNTS:v,FILE_MB:v});let seen;await guard(new Request(ORIGIN+'/'),odd.env,async(r,env)=>{seen=env;return new Response('')});assert.deepEqual([seen.ACCOUNTS,seen.FILE_MB],[100,250],String(v))}
});
