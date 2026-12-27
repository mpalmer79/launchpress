// The production build at Cloudflare: from committed files only, never the OpenAI Sites build, and never live by itself.
import test from 'node:test';import assert from 'node:assert/strict';
import http from 'node:http';import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import {onlyMain,production,verify} from '../scripts/cloudflare.mjs';import {ownSite} from '../scripts/own-site.mjs';
const given=JSON.parse(readFileSync('cloudflare.production.json','utf8')),origin='https://launchpress.palmerai.workers.dev',id='1a2b3c4d-0000-4000-8000-1a2b3c4d5e6f';
const run=(args,env={})=>new Promise(done=>{const clean={...process.env};for(const k of Object.keys(clean))if(/^(https?|all|no)_proxy$/i.test(k)||/^(CLOUDFLARE|WORKERS_CI|D1_)/.test(k))delete clean[k];const p=spawn(process.execPath,args,{env:{...clean,...env}});let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('exit',code=>done({code,out}))});

test('the committed settings make the right production site',async()=>{
 const s=production(given,{D1_DATABASE_ID:id}),dir=mkdtempSync(join(tmpdir(),'lp-cf-'));assert.deepEqual([s.address,s.name,s.bucket,s.demo,s.billing],['launchpress.palmerai.workers.dev','launchpress','',true,undefined]);
 try{
 const c=JSON.parse(readFileSync(await ownSite(s,dir),'utf8'));assert.equal(verify(c,origin).length,7);assert.equal(c.d1_databases[0].database_id,id);
 // Each promise is checked for itself.
 for(const [change,why] of [[{r2_buckets:[]},/no R2/],[{preview_urls:true},/no preview/],[{vars:{...c.vars,ORIGIN:'https://launchpress.example.workers.dev'}},/the address/],[{name:'other'},/the address/],[{d1_databases:[]},/one database/],[{d1_databases:[{binding:'DB',database_id:'00000000-0000-4000-8000-000000000000'}]},/one database/],[{main:'../server/index.js'},/standalone/],[{workers_dev:false},/only the workers.dev/],[{routes:[]},/only the workers.dev/],[{vars:{...c.vars,PADDLE_PRICE:'pri_a'}},/no billing/]])assert.throws(()=>verify({...c,...change},origin),why)
 }finally{rmSync(dir,{recursive:true})}
});
test('the database id is asked for, and never kept in the repository',()=>{
 assert.equal('database' in given,false);assert.throws(()=>production(given,{}),/Set D1_DATABASE_ID/);assert.throws(()=>production(given,{D1_DATABASE_ID:'launchpress'}));assert.throws(()=>production({...given,database:id},{D1_DATABASE_ID:id}),/out of cloudflare.production.json/);assert.equal(production(given,{D1_DATABASE_ID:' '+id+'\n'}).database,id)
});
test('at Cloudflare only main is built, and the OpenAI Sites build never',async()=>{
 onlyMain({});onlyMain({WORKERS_CI:'1',WORKERS_CI_BRANCH:'main'});for(const b of ['claude/x',undefined])assert.throws(()=>onlyMain({WORKERS_CI:'1',WORKERS_CI_BRANCH:b}),/Only main/);
 const sites=await run(['scripts/run-framework.mjs','build'],{WORKERS_CI:'1',WORKERS_CI_BRANCH:'main'});assert.equal(sites.code,1);assert.match(sites.out,/OpenAI Sites build/)
});
test('an upload makes a version and nothing else: not live, no database, no R2, and never a new worker',async t=>{
 // A stand-in for Cloudflare's API that writes down every call.
 let there=true,calls=[],meta;const api=http.createServer(async(q,a)=>{
 const parts=[];for await(const p of q)parts.push(p);const path=q.url.replace(/^\/client\/v4\/accounts\/\w+/,'').split('?')[0],body=Buffer.concat(parts).toString('latin1');calls.push(q.method+' '+path);
 const send=(status,result,errors=[])=>a.writeHead(status,{'content-type':'application/json'}).end(JSON.stringify({success:status===200,errors,messages:[],result}));
 if(path==='/workers/services/launchpress')return there?send(200,{id:'launchpress',default_environment:{environment:'production',script:{id:'launchpress',tag:'t',tags:null,last_deployed_from:'wrangler'}}}):send(404,null,[{code:10090,message:'This Worker does not exist on your account.'}]);
 if(path.endsWith('/assets-upload-session'))return send(200,{jwt:'x.e30=.x',buckets:[]});
 if(path.endsWith('/versions')&&q.method==='POST'){meta=JSON.parse(body.match(/name="metadata"[\s\S]*?\r\n\r\n([\s\S]*?)\r\n--/)[1]);return send(200,{id:'11111111-1111-4111-8111-111111111111',number:2,startup_time_ms:9,metadata:{has_preview:false,created_on:new Date()},resources:{script:{etag:'e'},bindings:[]}})}
 if(path.endsWith('/secrets'))return send(200,[]);if(path.endsWith('/settings'))return send(200,{});send(403,null,[{code:10000,message:'Authentication error'}])
 });await new Promise(done=>api.listen(0,'127.0.0.1',done));t.after(()=>api.close());
 const env={CI:'true',WORKERS_CI:'1',WORKERS_CI_BRANCH:'main',WORKERS_CI_COMMIT_SHA:'0123456789abcdef0123456789abcdef01234567',WRANGLER_SEND_METRICS:'false',CLOUDFLARE_API_TOKEN:'stand-in',CLOUDFLARE_ACCOUNT_ID:'0'.repeat(32),CLOUDFLARE_API_BASE_URL:'http://127.0.0.1:'+api.address().port+'/client/v4',D1_DATABASE_ID:id};
 const built=await run(['scripts/cloudflare.mjs','build'],env);assert.equal(built.code,0,built.out);assert.deepEqual(calls,[]);
 const notes=mkdtempSync(join(tmpdir(),'lp-cf-'));t.after(()=>rmSync(notes,{recursive:true}));const written=join(notes,'version.ndjson');
 const up=await run(['scripts/cloudflare.mjs','upload'],{...env,WRANGLER_OUTPUT_FILE_PATH:written});assert.equal(up.code,0,up.out);assert.match(up.out,/Uploaded, not live/);
 // The workflow reads the version from here.
 assert.deepEqual(readFileSync(written,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)).filter(l=>l.type==='version-upload').map(l=>[l.worker_name,l.version_id]),[['launchpress','11111111-1111-4111-8111-111111111111']]);
 assert.deepEqual(calls.filter(c=>!c.startsWith('GET ')),['POST /workers/scripts/launchpress/assets-upload-session','POST /workers/scripts/launchpress/versions'],calls.join('\n'));assert.ok(calls.every(c=>/^\w+ \/workers\/(services|scripts)\/launchpress/.test(c)),calls.join('\n'));
 assert.deepEqual([...new Set(meta.bindings.map(b=>b.type))].sort(),['d1','plain_text','ratelimit']);assert.equal(meta.bindings.find(b=>b.name==='ORIGIN').text,origin);assert.equal(meta.bindings.find(b=>b.name==='DB').database_id,id);assert.equal(meta.annotations['workers/tag'],'0123456789ab');
 // The first time there is no worker yet. That stays the owner's own step.
 there=false;calls=[];const first=await run(['scripts/cloudflare.mjs','upload'],env);assert.equal(first.code,1);assert.match(first.out,/does not yet exist/);assert.ok(calls.every(c=>c.startsWith('GET ')),calls.join('\n'));
 // Without the account id Wrangler has to look it up, which a token for Workers Scripts alone may not do.
 there=true;calls=[];assert.equal((await run(['scripts/cloudflare.mjs','upload'],{...env,CLOUDFLARE_ACCOUNT_ID:''})).code,1);assert.ok(calls.every(c=>c.startsWith('GET ')),calls.join('\n'));
 // A branch build stops before it reaches Cloudflare.
 calls=[];assert.equal((await run(['scripts/cloudflare.mjs','upload'],{...env,WORKERS_CI_BRANCH:'feature'})).code,1);assert.deepEqual(calls,[])
});
