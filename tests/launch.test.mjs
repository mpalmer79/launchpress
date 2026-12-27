// The three production workflows: started by hand only, and stopped by anything that is not as expected.
// Cloudflare and GitHub are stand-ins here. The database is a real SQLite one, and Wrangler is the real one.
import test from 'node:test';import assert from 'node:assert/strict';
import http from 'node:http';import {spawn} from 'node:child_process';import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import {launch,proofName,readDatabase,required} from '../scripts/launch.mjs';import {production} from '../scripts/cloudflare.mjs';import {ownSite} from '../scripts/own-site.mjs';
const account='0123456789abcdef0123456789abcdef',id='1a2b3c4d-0000-4000-8000-1a2b3c4d5e6f',origin='https://launchpress.palmerai.workers.dev',sha='a'.repeat(40),token='stand-in-token-that-must-not-show';
const files=readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort(),paths=['migrate-production','deploy-production','upload-version'].map(n=>'.github/workflows/'+n+'.yml');
const run=(args,env)=>new Promise(done=>{const clean={...process.env};for(const k of Object.keys(clean))if(/^(https?|all|no)_proxy$/i.test(k)||/^(CLOUDFLARE|GITHUB_|WORKERS_CI|D1_)/.test(k))delete clean[k];const p=spawn(process.execPath,args,{env:{...clean,CI:'true',WRANGLER_SEND_METRICS:'false',...env}});let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('exit',code=>done({code,out}))});

test('no production workflow can start by itself, and all keep to the least they need',()=>{
 for(const path of paths){const y=readFileSync(path,'utf8').replace(/\r\n/g,'\n'),on=y.match(/\non:\n([\s\S]*?)\npermissions/)[1];
 assert.deepEqual(on.match(/^  \w+:/gm),['  workflow_dispatch:'],path);assert.match(y,/if: github\.event_name == 'workflow_dispatch' && github\.ref == 'refs\/heads\/main'/);assert.match(y,/default: check/);
 assert.match(y,/\npermissions: \{\}\n/);assert.doesNotMatch(y,/: write|write-all/);assert.match(y,/group: production\n  cancel-in-progress: false/);assert.match(y,/\n    timeout-minutes: (10|15|20)\n/);assert.deepEqual(y.match(/runs-on: .*/g),['runs-on: ubuntu-latest']);
 for(const [,ref] of y.matchAll(/uses: (.*)/g))assert.match(ref,/^actions\/[\w-]+@[0-9a-f]{40} # v\d/);
 // What is typed never becomes part of a command, no id is written down, and a secret reaches single steps only.
 for(const [,line] of y.matchAll(/run: (.*)/g))assert.doesNotMatch(line,/\$\{\{/);assert.doesNotMatch(y,/[0-9a-f]{8}-[0-9a-f]{4}-|(?<!@)\b[0-9a-f]{32}\b/);assert.doesNotMatch(y.split('    steps:')[0],/secrets\./);assert.doesNotMatch(y,/r2|billing/i)}
 const [migrate,deploy,upload]=paths.map(p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n'));assert.match(migrate,/environment: production-database/);assert.match(deploy,/name: production-deployment/);assert.doesNotMatch(migrate,/DEPLOY_TOKEN|own:deploy/);assert.doesNotMatch(deploy,/D1_TOKEN|own:migrate/);
 for(const [y,step] of [[migrate,'own:migrate'],[deploy,'own:deploy']]){const at=y.indexOf('npm run '+step);assert.ok(at>0);assert.match(y.slice(y.lastIndexOf('- name:',at),at),step==='own:migrate'?/if: inputs\.operation == 'migrate'/:/if: inputs\.operation != 'check' && steps\.before\.outputs\.go == 'yes'/);assert.ok(y.indexOf('launch.mjs confirm')<at&&y.indexOf('launch.mjs repo')<at)}
 // The upload has the deployment's environment and secret, but no command that could deploy, promote or migrate.
 assert.match(upload,/environment:\n      name: production-deployment\n      deployment: false\n/);assert.match(upload,/permissions:\n      contents: read\n      checks: read\n    env/);assert.deepEqual([...new Set(upload.match(/secrets\.\w+/g))],['secrets.CLOUDFLARE_DEPLOY_TOKEN']);
 assert.deepEqual([...upload.matchAll(/run: (.*)/g)].map(m=>m[1]),['node scripts/launch.mjs repo','npm ci','npm run cloudflare:build && npm run cloudflare:check','node scripts/launch.mjs version-before','npm run cloudflare:upload','node scripts/launch.mjs version-after']);
 assert.match(upload,/id: upload\n        if: inputs\.operation == 'upload'\n        run: npm run cloudflare:upload/);assert.match(upload,/WORKERS_CI: "1"\n      WORKERS_CI_BRANCH: \$\{\{ github\.ref_name \}\}\n      WORKERS_CI_COMMIT_SHA: \$\{\{ github\.sha \}\}/);
 // The names of the six required checks come from this file.
 const check=readFileSync('.github/workflows/check.yml','utf8');for(const n of required)assert.ok(check.includes(n.startsWith('other')?n.match(/\((\w+)\)/)[1]:'\n  '+n+':'),n)
 // Only a pull request's older run may be stopped. Every job has a limit, and none may fail unseen.
 assert.match(check,/group: check-\$\{\{ github\.event_name == 'pull_request' && github\.event\.pull_request\.number \|\| github\.sha \}\}\r?\n  cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/);assert.equal(check.match(/timeout-minutes:/g).length,check.match(/runs-on:/g).length);assert.doesNotMatch(check,/continue-on-error|paths-ignore|\n    if:/)
});
test('a database that is not ours, or half ours, is left alone',()=>{
 const all=files.flatMap(f=>[...readFileSync('drizzle/'+f,'utf8').matchAll(/CREATE TABLE `(\w+)`/g)].map(m=>m[1])),first=[...readFileSync('drizzle/'+files[0],'utf8').matchAll(/CREATE TABLE `(\w+)`/g)].map(m=>m[1]);
 assert.equal(files.length,5);assert.equal(readDatabase(['_cf_KV'],[]),0);assert.equal(readDatabase(['d1_migrations'],[]),0);assert.equal(readDatabase([...first,'d1_migrations'],files.slice(0,1)),1);assert.equal(readDatabase([...all,'d1_migrations','sqlite_sequence'],files),5);
 for(const [tables,done] of [[['customers'],[]],[all,[]],[all.slice(1),files],[[...all,'other'],files]])assert.throws(()=>readDatabase(tables,done),/does not fit/);assert.throws(()=>readDatabase([],['0000_other.sql']),/not these/);assert.throws(()=>readDatabase(all,[...files,'0005_later.sql']),/not these/)
});
test('only the newest green commit of a protected main goes on, and only with the right words',async t=>{
 let main={protected:true,commit:{sha}},checks=required.map(name=>({name,app:{slug:'github-actions'},conclusion:'success'}));
 const api=http.createServer((q,a)=>a.end(JSON.stringify(q.url.includes('/branches/main')?main:{check_runs:checks})));await new Promise(d=>api.listen(0,'127.0.0.1',d));t.after(()=>api.close());
 const env={GITHUB_EVENT_NAME:'workflow_dispatch',GITHUB_REF:'refs/heads/main',GITHUB_SHA:sha,GITHUB_REPOSITORY:'a/b',GITHUB_API_URL:'http://127.0.0.1:'+api.address().port,GH_TOKEN:'x'},go=more=>launch({...env,...more}).repo();await go();
 await assert.rejects(go({GITHUB_EVENT_NAME:'push'}),/by hand/);await assert.rejects(go({GITHUB_REF:'refs/heads/other'}),/only runs on main/);await assert.rejects(go({GITHUB_SHA:'b'.repeat(40)}),/moved on/);
 main={...main,protected:false};await assert.rejects(go(),/not protected/);main.protected=true;const good=checks;
 for(const bad of [good.slice(1),good.map((c,i)=>i?c:{...c,conclusion:null}),good.map((c,i)=>i?c:{...c,app:{slug:'other'}})]){checks=bad;await assert.rejects(go(),/Not green on this commit: browser/)}
 await launch({CONFIRM:'yes please',CONFIRM_WANTED:'yes please'}).confirm();for(const c of ['','Yes please'])await assert.rejects(launch({CONFIRM:c,CONFIRM_WANTED:'yes please'}).confirm(),/type exactly/)
});
// Cloudflare as far as these workflows use it.
const first='00000000-1111-4111-8111-111111111111',second='11111111-1111-4111-8111-111111111111';
async function cloudflare(t){
 const db=new DatabaseSync(':memory:'),s={db,calls:[],worker:null,versions:{},deployments:[],sub:'palmerai',refuse:null,site:{}};
 const api=http.createServer(async(q,a)=>{
 const parts=[];for await(const p of q)parts.push(p);const body=Buffer.concat(parts).toString('latin1'),path=q.url.split('?')[0].replace('/client/v4/accounts/'+account,'');
 const send=(status,result,errors=[])=>a.writeHead(status,{'content-type':'application/json'}).end(JSON.stringify({success:status===200,errors,messages:[],result}));
 s.calls.push(q.method+' '+path);if(q.headers.authorization!=='Bearer '+token||s.refuse?.(q.method,path))return send(403,null,[{code:10000,message:'Authentication error'}]);
 if(path==='/d1/database/'+id)return send(200,{uuid:id,name:'launchpress'});
 if(path==='/d1/database/'+id+'/query'){const one=q=>{const p=q.params||[];if(p.length||/^\s*(select|pragma)/i.test(q.sql))return {results:db.prepare(q.sql).all(...p),success:true,meta:{}};db.exec(q.sql);return {results:[],success:true,meta:{}}},j=JSON.parse(body);try{return send(200,(j.batch||[j]).map(one))}catch(e){return send(400,null,[{code:7500,message:e.message}])}}
 if(path==='/workers/subdomain')return send(200,{subdomain:s.sub});
 if(path==='/workers/services/launchpress')return s.worker?send(200,{id:'launchpress',default_environment:{environment:'production',script:{id:'launchpress',tag:'t',tags:null,last_deployed_from:'wrangler'}}}):send(404,null,[{code:10090,message:'This Worker does not exist on your account.'}]);
 if(path.endsWith('/assets-upload-session'))return send(200,{jwt:'x.e30=.x',buckets:[]});
 if(path==='/workers/scripts/launchpress'&&q.method==='PUT'){s.worker={bindings:JSON.parse(body.match(/name="metadata"[\s\S]*?\r\n\r\n([\s\S]*?)\r\n--/)[1]).bindings,subdomain:{enabled:false,previews_enabled:true},schedules:[]};return send(200,{id:'launchpress',tag:'t',startup_time_ms:9,deployment_id:'1'})}
 if(path.endsWith('/versions')&&q.method==='POST'){const m=JSON.parse(body.match(/name="metadata"[\s\S]*?\r\n\r\n([\s\S]*?)\r\n--/)[1]);s.worker.bindings=m.bindings;s.versions[second]={id:second,annotations:m.annotations,resources:{bindings:m.bindings.map(b=>b.type==='d1'?{...b,id:b.database_id}:b)}};return send(200,{id:second,number:2,startup_time_ms:9,metadata:{has_preview:false,created_on:new Date()},resources:{script:{etag:'e'},bindings:[]}})}
 if(path.includes('/launchpress/versions/')){const v=s.versions[path.split('/').pop()];return v?send(200,v):send(404,null,[{code:10007,message:'No such version.'}])}
 if(path==='/workers/workers/launchpress')return send(200,{id:'t',name:'launchpress',subdomain:s.worker.subdomain});
 if(path.endsWith('/settings'))return s.worker?send(200,{bindings:s.worker.bindings.map(b=>b.type==='d1'?{...b,id:b.database_id}:b)}):send(404,null,[{code:10007,message:'This Worker does not exist on your account.'}]);
 if(path.endsWith('/scripts/launchpress/subdomain')){if(q.method==='POST')s.worker.subdomain=JSON.parse(body);return send(200,s.worker.subdomain)}
 if(path.endsWith('/schedules')){if(q.method==='PUT')s.worker.schedules=JSON.parse(body);return send(200,{schedules:s.worker.schedules})}
 if(path.endsWith('/deployments'))return send(200,{deployments:s.deployments});if(/secrets$|routes$|domains/.test(path))return send(200,[]);return send(200,{})
 });
 // The finished site, as a stranger meets it.
 const site=http.createServer((q,a)=>{a.setHeader('content-security-policy',"default-src 'none'; frame-ancestors 'none'");if(q.url==='/api/account')return a.end('{"challenge":"x"}');if(q.url==='/api/workspace')return a.writeHead(s.site.forged||401).end('{}');a.writeHead(s.site.status||200).end('<meta name=signin content=passkey><meta name=account content="">')});
 for(const x of [api,site]){await new Promise(d=>x.listen(0,'127.0.0.1',d));t.after(()=>x.close())}
 s.env={CLOUDFLARE_ACCOUNT_ID:account,D1_DATABASE_ID:id,CLOUDFLARE_API_TOKEN:token,CLOUDFLARE_API_BASE_URL:'http://127.0.0.1:'+api.address().port+'/client/v4',SITE:'http://127.0.0.1:'+site.address().port,TRIES:'1',PAUSE:'0'};
 s.writes=()=>s.calls.filter(c=>!c.startsWith('GET ')&&!c.endsWith('/query'));const dir=mkdtempSync(join(tmpdir(),'lp-launch-'));t.after(()=>{db.close();rmSync(dir,{recursive:true})});s.config=await ownSite(production(JSON.parse(readFileSync('cloudflare.production.json','utf8')),{D1_DATABASE_ID:id}),dir);
 s.step=async(name,more={})=>{const out=join(dir,'output');rmSync(out,{force:true});const r=await run(['scripts/launch.mjs',name],{...s.env,GITHUB_OUTPUT:out,...more});let text='';try{text=readFileSync(out,'utf8')}catch{}assert.ok(!r.out.includes(token));return {...r,output:text}};s.wrangler=(...args)=>run(['node_modules/wrangler/bin/wrangler.js',...args,'--config',s.config],s.env);return s
}
test('the real migrations run once, are recorded, and are looked at before and after',async t=>{
 const s=await cloudflare(t),names=()=>s.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r=>r.name);
 let r=await s.step('database-before');assert.equal(r.code,0,r.out);assert.match(r.out,/0 of 5[\s\S]*0004_usage_limits/);assert.deepEqual(names(),[],'looking must not write, not even the list of migrations');
 r=await s.step('database-after');assert.equal(r.code,1);assert.equal(r.output,'');
 r=await s.wrangler('d1','migrations','apply','DB','--remote');assert.equal(r.code,0,r.out);assert.deepEqual(s.db.prepare('SELECT name FROM d1_migrations ORDER BY id').all().map(x=>x.name),files);
 r=await s.step('database-after');assert.equal(r.code,0,r.out);assert.equal(r.output,'proof='+proofName(account,id)+'\n');assert.ok(!r.output.includes(id));
 r=await s.wrangler('d1','migrations','list','DB','--remote');assert.equal(r.code,0,r.out);assert.match(r.out,/No migrations to apply/);
 r=await s.step('database-before');assert.match(r.out,/Nothing is left to do/);assert.ok(s.calls.every(c=>/ \/d1\/database\//.test(c)),[...new Set(s.calls)].join('\n'));
 s.db.exec('CREATE TABLE customers (id)');r=await s.step('database-before');assert.equal(r.code,1);assert.match(r.out,/customers/);
 r=await s.step('database-before',{CLOUDFLARE_API_TOKEN:'wrong'});assert.equal(r.code,1);assert.match(r.out,/403 10000/);r=await s.step('database-before',{D1_DATABASE_ID:''});assert.match(r.out,/D1_DATABASE_ID is missing/)
});
test('the first deployment makes one worker, and never overwrites one',async t=>{
 const s=await cloudflare(t);let r=await s.step('worker-before');assert.equal(r.code,0,r.out);assert.equal(r.output,'go=yes\n');assert.deepEqual(s.writes(),[]);
 s.sub='someone';assert.match((await s.step('worker-before')).out,/wrong account/);s.sub='palmerai';
 // A token that may not create a worker is refused before anything exists.
 s.refuse=(m,p)=>m==='PUT'&&p==='/workers/scripts/launchpress';r=await s.wrangler('deploy');assert.notEqual(r.code,0);assert.equal(s.worker,null);
 // Stopped after the upload: finish is offered, and deploy is not.
 s.refuse=(m,p)=>p.endsWith('/schedules')&&m==='PUT';r=await s.wrangler('deploy');assert.notEqual(r.code,0);s.refuse=null;assert.ok(s.worker);
 r=await s.step('worker-before');assert.equal(r.code,1);assert.match(r.out,/choose finish/);r=await s.step('worker-before',{RESUME:'yes'});assert.equal(r.code,0,r.out);assert.equal(r.output,'go=yes\n');r=await s.step('worker-after');assert.equal(r.code,1);assert.match(r.out,/hourly job/);
 s.calls=[];r=await s.wrangler('deploy');assert.equal(r.code,0,r.out);assert.ok(s.calls.every(c=>/ \/workers\//.test(c)),s.calls.join('\n'));assert.deepEqual(s.worker.subdomain,{enabled:true,previews_enabled:false});assert.ok(!s.worker.bindings.some(b=>b.type==='r2_bucket'));
 r=await s.step('worker-after');assert.equal(r.code,0,r.out);assert.match(r.out,/Live: https:\/\/launchpress\.palmerai/);
 // Once it works, nothing here deploys over it.
 r=await s.step('worker-before',{RESUME:'yes'});assert.equal(r.output,'go=no\n',r.out);assert.equal((await s.step('worker-before')).code,1);
 s.site.forged=200;assert.match((await s.step('worker-after')).out,/forged/);s.site={status:503};assert.match((await s.step('worker-after')).out,/503/);s.site={};
 s.worker.bindings.push({type:'r2_bucket',name:'BUCKET'});assert.match((await s.step('worker-after')).out,/storage/);
 s.worker.bindings=[];for(const RESUME of ['yes','no']){r=await s.step('worker-before',{RESUME});assert.equal(r.code,1);assert.match(r.out,/is not this site/)}
 // Anything but a plain "not there" stops too.
 s.worker=null;s.refuse=(m,p)=>p.includes('/services/');assert.equal((await s.step('worker-before')).code,1)
});
test('a version is uploaded to the right worker, written down, and never made live',async t=>{
 const s=await cloudflare(t),dir=mkdtempSync(join(tmpdir(),'lp-version-'));t.after(()=>rmSync(dir,{recursive:true}));const written=join(dir,'version.ndjson'),paper=join(dir,'summary.md');
 // No worker yet, so nothing to add a version to.
 let r=await s.step('version-before');assert.equal(r.code,1);assert.match(r.out,/first deployment comes first/);
 r=await s.wrangler('deploy');assert.equal(r.code,0,r.out);const right=s.worker.bindings;s.versions[first]={id:first,resources:{bindings:right}};
 r=await s.step('version-before');assert.equal(r.code,1);assert.match(r.out,/no deployment/);s.deployments=[{id:'dep-2',versions:[{version_id:first,percentage:100}]},{id:'dep-1',versions:[{version_id:second,percentage:100}]}];s.calls=[];
 r=await s.step('version-before');assert.equal(r.code,0,r.out);assert.equal(r.output,'live=dep-2 '+first+'@100\n');assert.deepEqual(s.writes(),[]);const LIVE_BEFORE=r.output.trim().slice(5);
 // Another account, another site, or settings someone changed: stopped before the upload.
 const stops=async(change,back,why)=>{change();const x=await s.step('version-before');back();assert.equal(x.code,1);assert.equal(x.output,'');assert.match(x.out,why)};
 await stops(()=>s.sub='someone',()=>s.sub='palmerai',/wrong account/);await stops(()=>s.worker.bindings=[],()=>s.worker.bindings=right,/right address, database or storage/);await stops(()=>s.worker.bindings=[...right,{type:'r2_bucket',name:'BUCKET'}],()=>s.worker.bindings=right,/storage/);
 await stops(()=>s.worker.subdomain.previews_enabled=true,()=>s.worker.subdomain.previews_enabled=false,/preview addresses off/);const jobs=s.worker.schedules;await stops(()=>s.worker.schedules=[],()=>s.worker.schedules=jobs,/hourly job/);
 await stops(()=>s.versions[first].resources.bindings=right.filter(b=>b.name!=='DB'),()=>s.versions[first].resources.bindings=right,/Visitors get version/);
 // The real Wrangler, with the arguments cloudflare:upload gives it. That command has its own test in cloudflare.test.mjs, which alone may write to dist/own.
 const settings=JSON.stringify([s.worker.subdomain,s.worker.schedules,s.deployments]);s.calls=[];r=await run(['node_modules/wrangler/bin/wrangler.js','versions','upload','--tag',sha.slice(0,12),'--message','main '+sha.slice(0,12),'--config',s.config],{...s.env,WRANGLER_OUTPUT_FILE_PATH:written});assert.equal(r.code,0,r.out);assert.ok(!r.out.includes(token));
 const after=(more={})=>{rmSync(paper,{force:true});return s.step('version-after',{WRANGLER_OUTPUT_FILE_PATH:written,GITHUB_STEP_SUMMARY:paper,GITHUB_SHA:sha,LIVE_BEFORE,...more})};
 r=await after();assert.equal(r.code,0,r.out);assert.match(r.out,new RegExp('Version '+second+' was uploaded from commit '+sha));assert.match(r.out,/Not live/);const note=readFileSync(paper,'utf8');for(const x of [second,sha,first,'Not live'])assert.ok(note.includes(x),x);assert.ok(!note.includes(id)&&!note.includes(account)&&!note.includes(token));
 assert.deepEqual(s.writes(),['POST /workers/scripts/launchpress/assets-upload-session','POST /workers/scripts/launchpress/versions']);assert.equal(JSON.stringify([s.worker.subdomain,s.worker.schedules,s.deployments]),settings);
 // A version that is there is written down even when something else is wrong, and is never called fine.
 const fails=async(more,why)=>{const x=await after(more);assert.equal(x.code,1);assert.match(x.out,why);const text=readFileSync(paper,'utf8');assert.ok(text.includes(second));assert.doesNotMatch(text,/Not live/)};
 await fails({GITHUB_SHA:'b'.repeat(40)},/Do not promote/);await fails({LIVE_BEFORE:''},/What visitors get changed/);s.deployments.unshift({id:'dep-3',versions:[{version_id:second,percentage:100}]});await fails({},/What visitors get changed/);s.deployments.shift();s.worker.schedules=[];await fails({},/hourly job/);s.worker.schedules=jobs;
 // Wrangler can end well without a version. That does not count as an upload.
 for(const text of [null,'{"type":"version-upload","worker_name":"launchpress","version_id":null}\n','{"type":"version-upload","worker_name":"other","version_id":"'+second+'"}\n']){if(text===null)rmSync(written);else writeFileSync(written,text);r=await after();assert.equal(r.code,1);assert.match(r.out,/did not write down/)}
});
test('the deployment waits for the migrations of this very database',async t=>{
 const name=proofName(account,id);let art={workflow_run:{id:7,head_branch:'main'}},job={id:7,path:'.github/workflows/migrate-production.yml',event:'workflow_dispatch',head_branch:'main',conclusion:'success'};
 const api=http.createServer((q,a)=>a.end(JSON.stringify(q.url.includes('/artifacts')?{artifacts:q.url.endsWith('name='+name)&&art?[art]:[]}:job)));await new Promise(d=>api.listen(0,'127.0.0.1',d));t.after(()=>api.close());
 const go=more=>launch({CLOUDFLARE_ACCOUNT_ID:account,D1_DATABASE_ID:id,GITHUB_REPOSITORY:'a/b',GITHUB_API_URL:'http://127.0.0.1:'+api.address().port,GH_TOKEN:'x',...more})['database-proof']();await go();
 await assert.rejects(go({D1_DATABASE_ID:id.replace('1','2')}),/Run that first/);const good=job;for(const bad of [{conclusion:'failure'},{path:'.github/workflows/check.yml'},{event:'push'}]){job={...good,...bad};await assert.rejects(go(),/Run that first/)}job=good;art={...art,expired:true};await assert.rejects(go(),/Run that first/);art=null;await assert.rejects(go(),/Run that first/)
});
