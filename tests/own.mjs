// A site of your own for tests: the real sign-in and storage on real SQL, and people who use it.
import {guard} from '../worker/passkeys.mjs';
import {workspace} from '../worker/storage.mjs';
import {files} from '../worker/files.mjs';
import {photos} from '../worker/photos.mjs';
import {accountTag} from '../worker/account.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
export const ORIGIN='https://shop.example';
export function site(more={}){
 const sqlite=new DatabaseSync(':memory:');for(const f of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+f,'utf8'));
 const DB={prepare(sql){const st=sqlite.prepare(sql),make=args=>({first:async()=>st.get(...args)??null,all:async()=>({results:st.all(...args)}),run:async()=>({meta:st.run(...args)}),now:()=>/^SELECT/.test(sql)?{results:st.all(...args)}:{meta:st.run(...args)}});return {...make([]),bind:(...args)=>make(args)}},
 async batch(list){sqlite.exec('BEGIN');try{const out=list.map(s=>s.now());sqlite.exec('COMMIT');return out}catch(e){sqlite.exec('ROLLBACK');throw e}}};
 const objects=new Map(),BUCKET={objects,put:async(k,v)=>objects.set(k,v),delete:async k=>[k].flat().forEach(x=>objects.delete(x)),list:async({prefix})=>({objects:[...objects.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key,uploaded:0,size:objects.get(key).byteLength}))})};
 const env={DB,BUCKET,ORIGIN,...more},seen=[];
 const app=async(request,env)=>{seen.push(request);const path=new URL(request.url).pathname;if(path==='/api/products')return files(request,env);if(path==='/api/photos')return photos(request,env.BUCKET,env);return path==='/api/workspace'?workspace(request,env.DB,env.BUCKET,env):new Response(env.HTML||'<meta name=signin content="">',{headers:{'Content-Type':'text/html','Content-Security-Policy':"default-src 'none'"}})};
 return {sqlite,env,seen,objects,fetch:(path,init={})=>guard(new Request(ORIGIN+path,init),env,app)}
}
// One browser: it keeps its cookie and, like the real page, sends the tag of the account it was loaded for.
export function person(s){
 const me={cookie:'',owner:'',async call(action,more={},extra={}){
 const body=JSON.stringify({do:action,...more}),res=await s.fetch('/api/account',{method:'POST',body,headers:{'content-type':'application/json','content-length':String(body.length),'x-launchpress':'1','sec-fetch-site':'same-origin',origin:ORIGIN,cookie:me.cookie,'x-launchpress-account':await accountTag(me.owner),...extra}});
 const set=res.headers.get('set-cookie');if(set){assert.match(set,/^__Host-launchpress=[\w-]*; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/);me.cookie=set.split(';')[0]}
 return {status:res.status,...await res.json()}
 },
 async make(key,kind='create',change={}){const {challenge,user}=await me.call('start',{kind});const r=await me.call(kind,{...await key.create({challenge,user,origin:ORIGIN}),...change});if(kind==='create'&&r.status===201)me.owner=s.sqlite.prepare('SELECT id FROM accounts ORDER BY rowid DESC').get().id;return r},
 async enter(key,change={},options={}){const {challenge}=await me.call('start',{kind:'enter'}),r=await me.call('enter',{...await key.get({challenge,origin:ORIGIN,...options}),...change});if(r.status===200)me.owner=s.sqlite.prepare('SELECT owner FROM passkeys WHERE id=?').get(key.id).owner;return r},
 save:async data=>s.fetch('/api/workspace',{method:data?'PUT':'GET',body:data&&JSON.stringify(data),headers:{'content-type':'application/json',...data&&{'content-length':String(Buffer.byteLength(JSON.stringify(data)))},'x-launchpress':'1','x-launchpress-account':await accountTag(me.owner),cookie:me.cookie}})};
 return me
}
