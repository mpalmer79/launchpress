import {accountTag,Refused} from './account.mjs';
import {checkout,hasBilling,hasPlan,planCall,stopPlans} from './billing.mjs';
import {mayJoin,metered,place} from './limits.mjs';
import {listPhotos,removePhotos} from './photos.mjs';
// Sign-in for a site of your own: passkeys, backup codes and sessions, all in D1. No password, email or name is kept.
// worker/own.ts puts this in front of the app. The app itself still reads one owner header, which only guard() may set.
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200,cookie)=>Response.json(body,{status,headers:{...headers,...(cookie?{'Set-Cookie':cookie}:{})}});
const day=86400000,sessionDays=30,recent=600000,challengeLife=300000,codeCount=8;
const cookieName='__Host-launchpress',ownerHeader='oai-authenticated-user-id';
const bytes=text=>new TextEncoder().encode(text);
const encode=data=>btoa(String.fromCharCode(...new Uint8Array(data))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
function decode(text,most=2000){
 if(typeof text!=='string'||!/^[\w-]+$/.test(text)||text.length>most)throw new Refused(400);
 try{return Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))}catch{throw new Refused(400)}
}
const random=size=>encode(crypto.getRandomValues(new Uint8Array(size)));
const sha=async data=>new Uint8Array(await crypto.subtle.digest('SHA-256',data));
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
// How much one account can keep, how many accounts there can be, how many can join in a day from one place and in all, and how often
// photos and files can be written and read: by one account in a day, and by everyone in a month. own-site.json can change these.
const limits={FILE_MB:250,PHOTO_MB:100,UPLOAD_MB:8,WORKSPACE_KB:1500,ACCOUNTS:100,JOIN_PLACE:5,JOIN_DAY:50,DAY_WRITES:600,DAY_READS:1500,MONTH_WRITES:300000,MONTH_READS:600000};
const cookie=(value,age)=>cookieName+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Lax';

// Only a hash of the session is stored, so a leaked database cannot be used to sign in.
async function openSession(db,owner){
 const token=random(32),now=Date.now();
 await db.batch([db.prepare('DELETE FROM sessions WHERE expires<?').bind(now),db.prepare('INSERT INTO sessions(id,owner,created,expires) VALUES (?,?,?,?)').bind(encode(await sha(bytes(token))),owner,now,now+sessionDays*day)]);
 return cookie(token,sessionDays*86400)
}
async function readSession(request,db){
 const token=(request.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 if(!token||!/^[\w-]{43}$/.test(token))return null;
 const id=encode(await sha(bytes(token))),row=await db.prepare('SELECT owner,created,expires FROM sessions WHERE id=? AND expires>?').bind(id,Date.now()).first();
 return row?{...row,id,token}:null
}
// A challenge works once, for one purpose, for five minutes.
async function newChallenge(db,kind,owner=''){
 const id=random(32),now=Date.now();
 await db.batch([db.prepare('DELETE FROM challenges WHERE expires<?').bind(now),db.prepare('INSERT INTO challenges(id,kind,owner,expires) VALUES (?,?,?,?)').bind(id,kind,owner,now+challengeLife)]);
 return id
}
// What the browser says it signed: the right purpose, this site, and a challenge from here that nobody has used.
async function readClient(db,origin,raw,type,kind){
 let client;try{client=JSON.parse(new TextDecoder().decode(raw))}catch{throw new Refused(400)}
 if(client?.type!==type||client.origin!==origin||client.crossOrigin===true||typeof client.challenge!=='string')throw new Refused(400);
 const row=await db.prepare('DELETE FROM challenges WHERE id=? AND kind=? AND expires>? RETURNING owner').bind(client.challenge,kind,Date.now()).first();
 if(!row)throw new Refused(400,'That took too long. Try again.');
 return row.owner
}
async function readAuthenticator(data,origin){
 if(data.length<37||!same(data.subarray(0,32),await sha(bytes(new URL(origin).hostname))))throw new Refused(400);
 // The person was there (1) and proved it with a fingerprint, face or PIN (4).
 if((data[32]&5)!==5)throw new Refused(400);
 return {flags:data[32],counter:new DataView(data.buffer,data.byteOffset+33,4).getUint32(0)}
}
const importKey=(alg,key)=>crypto.subtle.importKey('spki',key,alg===-7?{name:'ECDSA',namedCurve:'P-256'}:{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
// Passkeys write an ES256 signature as two DER numbers. Web Crypto wants them as 32 bytes each.
function plainSignature(der){
 const out=new Uint8Array(64);let at=2;if(der[0]!==48||der[1]!==der.length-2)throw new Refused(400);
 for(const end of [32,64]){
 const size=der[at+1];if(der[at]!==2||!size||at+2+size>der.length)throw new Refused(400);
 let part=der.subarray(at+2,at+2+size);while(part.length>1&&!part[0])part=part.subarray(1);
 if(part.length>32)throw new Refused(400);out.set(part,end-part.length);at+=2+size
 }
 if(at!==der.length)throw new Refused(400);return out
}
// A new passkey is not vouched for by its maker, so its public key is taken as sent. It can only ever open the account it was made for.
async function newPasskey(db,origin,body,kind){
 const owner=await readClient(db,origin,decode(body.client,4000),'webauthn.create',kind),data=decode(body.data,4000),{flags,counter}=await readAuthenticator(data,origin),id=decode(body.id),key=decode(body.key),alg=body.alg;
 if(!(flags&64)||data.length<55||![-7,-257].includes(alg))throw new Refused(400);
 const size=data[53]<<8|data[54];if(!size||size>1023||!same(data.subarray(55,55+size),id))throw new Refused(400);
 await importKey(alg,key).catch(()=>{throw new Refused(400)});
 const now=Date.now();return {owner,row:db.prepare('INSERT INTO passkeys(id,owner,key,alg,counter,created,used) VALUES (?,?,?,?,?,?,?)').bind(body.id,owner,body.key,alg,counter,now,now)}
}
async function checkPasskey(db,origin,body){
 const raw=decode(body.client,4000);await readClient(db,origin,raw,'webauthn.get','enter');
 const data=decode(body.data,4000),{counter}=await readAuthenticator(data,origin),signature=decode(body.signature);decode(body.id);
 const row=await db.prepare('SELECT owner,key,alg,counter FROM passkeys WHERE id=?').bind(body.id).first();
 if(!row)throw new Refused(404,'This passkey does not belong to an account here. It may have been removed.');
 const hash=await sha(raw),signed=new Uint8Array(data.length+32);signed.set(data);signed.set(hash,data.length);
 const es=row.alg===-7,ok=await crypto.subtle.verify(es?{name:'ECDSA',hash:'SHA-256'}:'RSASSA-PKCS1-v1_5',await importKey(row.alg,decode(row.key)),es?plainSignature(signature):signature,signed);
 // A counter that does not go up means the passkey was copied. Synced passkeys always send zero.
 if(!ok||(counter||row.counter)&&counter<=row.counter)throw new Refused(403,'This passkey could not be checked.');
 await db.prepare('UPDATE passkeys SET counter=?, used=? WHERE id=?').bind(counter,Date.now(),body.id).run();
 return row.owner
}
// Sixteen letters and numbers, without the ones that look alike. Far too many to guess.
const letters='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode(){let out='';while(out.length<16)for(const v of crypto.getRandomValues(new Uint8Array(32)))if(v<248&&out.length<16)out+=letters[v%31];return out.match(/.{4}/g).join('-')}
const codeId=async code=>encode(await sha(bytes(String(code).toUpperCase().replace(/[^A-Z0-9]/g,''))));
async function freshCodes(db,owner){
 const list=Array.from({length:codeCount},newCode),ids=await Promise.all(list.map(codeId));
 return {list,rows:[db.prepare('DELETE FROM codes WHERE owner=?').bind(owner),...ids.map(id=>db.prepare('INSERT INTO codes(id,owner) VALUES (?,?)').bind(id,owner))]}
}
const wipe=(db,owner,tables)=>tables.map(t=>db.prepare('DELETE FROM '+t+' WHERE '+(t==='accounts'?'id':'owner')+'=?').bind(owner));

async function account(request,env,origin,session){
 const db=env.DB,from=request.headers.get('origin');
 if(request.method!=='POST')return reply({},405);
 if(request.headers.get('X-Launchpress')!=='1'||!['same-origin',null].includes(request.headers.get('sec-fetch-site'))||from&&from!==origin)return reply({},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({},415);
 if(!(Number(request.headers.get('content-length'))<=20000))return reply({},413);
 const body=await request.json().catch(()=>null),action=body?.do;if(!body||typeof action!=='string')return reply({},400);
 const site={name:'Launchpress',id:new URL(origin).hostname};
 // Open to anyone.
 if(['start','create','enter','code','price'].includes(action)&&env.LIMIT&&!(await env.LIMIT.limit({key:place(request.headers.get('cf-connecting-ip'))})).success)throw new Refused(429,'Too many tries. Wait a minute, then try again.');
 if(action==='price')return reply(await planCall(action,env));
 if(action==='start'&&body.kind==='enter')return reply({challenge:await newChallenge(db,'enter'),site});
 const full=async()=>{if((await db.prepare('SELECT COUNT(*) AS n FROM accounts').bind().first()).n>=env.ACCOUNTS)throw new Refused(403,'New accounts are closed right now.')};
 if(action==='start'&&body.kind==='create'){await full();const owner='lp_'+random(18);return reply({challenge:await newChallenge(db,'create',owner),site,user:encode(bytes(owner)),known:[]})}
 if(action==='create'){
 const {owner,row}=await newPasskey(db,origin,body,'create'),codes=await freshCodes(db,owner);await mayJoin(env,request.headers.get('cf-connecting-ip'));
 // Past the limit the id is empty, which the table refuses, and then none of the batch is written.
 try{await db.batch([db.prepare('INSERT INTO accounts(id,created) SELECT CASE WHEN (SELECT COUNT(*) FROM accounts)<? THEN ? END,?').bind(env.ACCOUNTS,owner,Date.now()),row,...codes.rows])}catch(e){await full();throw e}
 return reply({codes:codes.list},201,await openSession(db,owner))
 }
 if(action==='enter'){
 const owner=await checkPasskey(db,origin,body);
 if(session)await db.prepare('DELETE FROM sessions WHERE id=?').bind(session.id).run();
 return reply({same:session?.owner===owner},200,await openSession(db,owner))
 }
 if(action==='code'){
 // Taking the row and signing in is one step, so a code cannot be used twice.
 const row=await db.prepare('DELETE FROM codes WHERE id=? RETURNING owner').bind(await codeId(body.code)).first();
 if(!row)throw new Refused(403,'That code is not right, or it was used before.');
 return reply({},200,await openSession(db,row.owner))
 }
 // Only for the person signed in, from a page that belongs to the same account.
 if(!session)throw new Refused(401,'Sign in first.');
 const owner=session.owner;
 if(request.headers.get('X-Launchpress-Account')!==await accountTag(owner))throw new Refused(412,'Account changed. Reload the page.');
 if(action==='me'){
 const [keys,left]=await db.batch([db.prepare('SELECT id,created,used FROM passkeys WHERE owner=? ORDER BY created').bind(owner),db.prepare('SELECT COUNT(*) AS n FROM codes WHERE owner=?').bind(owner)]);
 return reply({passkeys:keys.results,codes:left.results[0].n})
 }
 if(action==='leave'){await db.prepare('DELETE FROM sessions WHERE '+(body.everywhere?'owner=?':'id=?')).bind(body.everywhere?owner:session.id).run();return reply({},200,cookie('',0))}
 if(['plan','buy','manage'].includes(action))return reply(await planCall(action,env,owner));
 // Changes that could lock someone out need a sign-in from the last ten minutes.
 if(Date.now()-session.created>recent)throw new Refused(403,'Confirm that it is you first.','again');
 if(action==='start'&&body.kind==='add'){
 const known=(await db.prepare('SELECT id FROM passkeys WHERE owner=?').bind(owner).all()).results.map(r=>r.id);
 if(known.length>=20)throw new Refused(400,'Remove a passkey you no longer use first.');
 return reply({challenge:await newChallenge(db,'add',owner),site,user:encode(bytes(owner)),known})
 }
 if(action==='add'){const made=await newPasskey(db,origin,body,'add');if(made.owner!==owner)throw new Refused(403);await made.row.run();return reply({},201)}
 if(action==='remove'){
 // The last one stays, so nobody is left with only codes.
 const gone=await db.prepare('DELETE FROM passkeys WHERE id=? AND owner=? AND (SELECT COUNT(*) FROM passkeys WHERE owner=?)>1').bind(String(body.id),owner,owner).run();
 if(gone.meta.changes!==1)throw new Refused(400,'Add another passkey before you remove this one.');
 return reply({})
 }
 if(action==='codes'){const codes=await freshCodes(db,owner);await db.batch(codes.rows);return reply({codes:codes.list})}
 if(action==='erase'){
 await erase(env,owner);
 return reply({},200,cookie('',0))
 }
 return reply({},400)
}
// Adding to the cloud needs the plan where there is one. Reading and deleting never do, so nobody is locked out of their own work.
const paidCalls=['PUT /api/workspace','PUT /api/photos','POST /api/products'];
// Everything of one account, for good. A paid plan stops first, then files go. If that fails the account is still there.
async function erase(env,owner){
 // Without file storage there can be no files. NO_FILES says that is on purpose, and not a missing setting.
 if(!env.BUCKET&&!env.NO_FILES)throw new Refused(503);
 await stopPlans(env,owner);
 if(env.BUCKET){
 const files=(await env.DB.prepare('SELECT id FROM products WHERE owner=?').bind(owner).all()).results.map(r=>r.id);
 for(let i=0;i<files.length;i+=1000)await env.BUCKET.delete(files.slice(i,i+1000));
 await removePhotos(env.BUCKET,await listPhotos(env.BUCKET,owner))
 }
 // Owner names are random and never given out twice, so no stale device can match the workspace row later.
 await env.DB.batch([...wipe(env.DB,owner,['checkouts','plans','products','workspace','codes','challenges','passkeys','sessions','accounts']),env.DB.prepare("DELETE FROM usage WHERE id LIKE '%:'||?||':%'").bind(await accountTag(owner))])
}
// A demonstration makes room for new visitors: accounts nobody opened for thirty days go, and after seven days those that never saved
// anything, so nobody can keep the site full with empty ones. A few at a time, because a free worker
// may only ask the database fifty things in one go. The random order keeps one that fails from blocking the rest.
export async function tidy(env){
 const db=env.DB,now=Date.now(),old=now-sessionDays*day,week=now-7*day;let gone=0;
 await db.batch(['usage','sessions','challenges'].map(t=>db.prepare('DELETE FROM '+t+' WHERE '+(t==='usage'?'until':'expires')+'<?').bind(now)));
 if(env.TIDY!=='1')return gone;
 const list=(await db.prepare('SELECT id FROM accounts WHERE created<? AND NOT EXISTS (SELECT 1 FROM sessions WHERE owner=accounts.id) AND NOT EXISTS (SELECT 1 FROM passkeys WHERE owner=accounts.id AND used>=?) OR created<? AND NOT EXISTS (SELECT 1 FROM passkeys WHERE owner=accounts.id AND used>=?) AND NOT EXISTS (SELECT 1 FROM workspace WHERE owner=accounts.id) AND NOT EXISTS (SELECT 1 FROM products WHERE owner=accounts.id) ORDER BY RANDOM() LIMIT 3').bind(old,old,week,week).all()).results;
 for(const {id} of list)try{await erase(env,id);gone++}catch(e){console.error('An idle account could not be removed: '+(e.message||e.status))}
 return gone
}
// Every request to a site of your own comes through here. Whoever a visitor claims to be is thrown away first.
export async function guard(request,given,app){
 // A missing or broken limit falls back to the default, never to no limit.
 const env={...given,...Object.fromEntries(Object.entries(limits).map(([k,n])=>[k,Number.isSafeInteger(Number(given[k]))&&Number(given[k])>=(k==='ACCOUNTS'?0:1)&&given[k]!==''?Number(given[k]):n])),CHECK_FILES:true};
 let origin='';try{const url=new URL(env.ORIGIN);origin=url.protocol==='https:'||url.hostname==='localhost'?url.origin:''}catch{}
 if(!origin||!env.DB)return new Response('This site is not set up yet. See DEPLOYMENT.md.',{status:503,headers});
 const url=new URL(request.url),api=url.pathname.startsWith('/api/');
 // Passkeys belong to one address, so there is only one.
 if(url.origin!==origin)return api||!['GET','HEAD'].includes(request.method)?reply({},421):Response.redirect(origin+url.pathname,308);
 const clean=new Headers(request.headers);for(const name of [...clean.keys()])if(name.startsWith('oai-')||name==='cookie')clean.delete(name);
 const page=['/','/index.html'].includes(url.pathname),from=request.headers.get('origin');
 // The page only ever talks to its own address, and always says how much it sends.
 if(api&&request.method!=='GET'&&from&&from!==origin)return reply({},403);
 if(api&&request.body&&!/^\d+$/.test(request.headers.get('content-length')||''))return reply({},411);
 try{
 const session=api||page?await readSession(request,env.DB):null;
 if(api&&session&&env.WORK&&!(await env.WORK.limit({key:session.owner})).success)throw new Refused(429,'That was a lot at once. Wait a minute, then try again.');
 if(url.pathname==='/api/account')return await account(request,env,origin,session);
 // A demonstration can show the plan without asking anyone to take it.
 const billing=hasBilling(env),open=env.PLAN_OPEN==='1',payment=billing&&request.method==='GET'?checkout(url.pathname,env):null;if(payment)return payment;
 if(billing&&!open&&session&&paidCalls.includes(request.method+' '+url.pathname)&&!await hasPlan(env,session.owner))return reply({error:'Saving to your private account is part of the plan. Open Plan in the menu.'},402);
 if(env.NO_FILES&&!env.BUCKET&&session&&['/api/photos','/api/products'].includes(url.pathname))throw new Refused(501,'This site does not store photos and files. They stay in this browser, and pages without your own photos can be saved.');
 if(session)clean.set(ownerHeader,session.owner);
 const res=await app(new Request(request,{headers:clean}),session?{...env,BUCKET:metered(env,session.owner)}:env),out=new Headers(res.headers);
 out.set('Strict-Transport-Security','max-age=31536000');out.set('Cross-Origin-Resource-Policy','same-origin');
 if(!page||!res.ok)return new Response(res.body,{status:res.status,headers:out});
 out.set('Content-Security-Policy',(out.get('Content-Security-Policy')||"default-src 'none'")+"; frame-ancestors 'none'");out.set('X-Frame-Options','DENY');out.set('Cross-Origin-Opener-Policy','same-origin');out.set('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=(), usb=()');
 // Someone who keeps coming back stays signed in. Written at most once a day.
 if(session&&session.expires-Date.now()<(sessionDays-1)*day){await env.DB.prepare('UPDATE sessions SET expires=? WHERE id=?').bind(Date.now()+sessionDays*day,session.id).run();out.set('Set-Cookie',cookie(session.token,sessionDays*86400))}
 const html=(await res.text()).replace('<meta name=signin content="">','<meta name=signin content=passkey>').replace('<meta name=files content="">','<meta name=files content='+(env.NO_FILES&&!env.BUCKET?'off':'on')+'>').replace('<meta name=demo content="">','<meta name=demo content='+(env.TIDY==='1'?'yes':'no')+'>').replace('<span id=cloudMost>1.5 MB','<span id=cloudMost>'+(env.WORKSPACE_KB<1000?env.WORKSPACE_KB+' KB':env.WORKSPACE_KB/1000+' MB')).replace('<span id=fileMost>8 MB','<span id=fileMost>'+env.UPLOAD_MB+' MB');
 return new Response(billing?html.replace('<meta name=plan content="">','<meta name=plan content='+(open?'demo':session&&await hasPlan(env,session.owner)?'paid':'free')+'>'):html,{status:res.status,headers:out})
 }catch(e){
 if(e instanceof Refused)return reply({error:e.message||'That did not work. Try again.',...(e.code?{code:e.code}:{})},e.status);
 return api?reply({error:'Sign-in is unavailable. Try again.'},503):new Response('Launchpress is unavailable. Try again in a minute.',{status:503,headers})
 }
}
