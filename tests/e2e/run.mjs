// Runs the browser tests against the production build, with its own temporary database and files.
// Never touches the .wrangler/state used by `npm run dev`. Build first.
import {spawn,execFile} from 'node:child_process';
import {existsSync,mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {ownSite,readSettings} from '../../scripts/own-site.mjs';
import {production} from '../../scripts/cloudflare.mjs';
import {fakePaddle} from '../paddle.mjs';
const config='dist/server/wrangler.json',base=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js'];
if(!existsSync(config)){console.error('Run npm run build first.');process.exit(1)}
const state=mkdtempSync(join(tmpdir(),'launchpress-e2e-'));
const freePort=()=>new Promise(done=>{const s=createServer().listen(0,'127.0.0.1',()=>{const {port}=s.address();s.close(()=>done(port))})});
const servers=[];let code=1;
// Starts one build with its own empty database, and waits until it answers.
async function serve(config,name,extra=[],secure=false){
 const store=join(state,name),port=await freePort(),run=(...args)=>[...base,...args,'--config',config,'--local','--persist-to',store];
 for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())await promisify(execFile)(process.execPath,run('d1','execute','DB','--file','drizzle/'+file));
 const url=(secure?'https':'http')+'://localhost:'+port,server=spawn(process.execPath,run('dev','--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--local-protocol',secure?'https':'http',...extra.map(x=>x.replace('{url}',url))),{stdio:['ignore','pipe','pipe']});servers.push(server);
 let log='';server.stdout.on('data',d=>log+=d);server.stderr.on('data',d=>log+=d);
 const until=Date.now()+45000,up=()=>new Promise(done=>(secure?https:http).get({host:'127.0.0.1',port,headers:{host:'localhost:'+port},rejectUnauthorized:false},r=>{r.resume();done(r.statusCode===200)}).on('error',()=>done(false)));
 while(!await up()){if(Date.now()>until||server.exitCode!==null)throw Error('The server did not start.\n'+log);await new Promise(r=>setTimeout(r,200))}
 return {port,url}
}
try{
 // The site as OpenAI Sites runs it, and the build for a site of your own with its passkey sign-in.
 // WebKit keeps no secure cookies on plain http, so it gets a test certificate.
 // The third one sells a plan. Its Paddle is a stand-in on this machine, so the address is swapped in the built file. The product has no setting for that.
 const secure=process.env.E2E_BROWSER==='webkit',paddle=fakePaddle(),desk=http.createServer(async(q,a)=>{let body='';for await(const part of q)body+=part;const r=paddle.answer(q.method,q.url,q.headers.authorization,body?JSON.parse(body):undefined);a.writeHead(r.status,{'Content-Type':'application/json'}).end(JSON.stringify(r.body))});
 await new Promise(done=>desk.listen(0,'127.0.0.1',done));const deskUrl='http://127.0.0.1:'+desk.address().port;
 const sell=async()=>{const file=await ownSite({joinPlace:200,joinDay:200},join(state,'paid')),js=join(state,'paid','index.js'),code=readFileSync(js,'utf8'),swapped=code.replace('https://sandbox-api.paddle.com',deskUrl);if(swapped===code)throw Error('The Paddle address moved.');writeFileSync(js,swapped);return serve(file,'paid-data',['--var','ORIGIN:{url}','--var','PADDLE_PRICE:pri_plan','--var','PADDLE_TOKEN:test_token','--var','PADDLE_KEY:pdl_sdbx_key'],secure)};
 // The same settings as a free workers.dev address, apart from sign-ups, which here all come from one place.
 const demo=readSettings({address:'launchpress.example.workers.dev',database:'00000000-0000-4000-8000-000000000000',joinPlace:200,joinDay:200});
 // The production site as it is committed: no R2.
 const live={...production(JSON.parse(readFileSync('cloudflare.production.json','utf8')),{D1_DATABASE_ID:'1a2b3c4d-0000-4000-8000-1a2b3c4d5e6f'}),joinPlace:200,joinDay:200};
 const [bare,paid,main,own]=await Promise.all([ownSite(live,join(state,'bare')).then(file=>serve(file,'bare-data',['--var','ORIGIN:{url}'],secure)),sell(),serve(config,'sites'),ownSite(demo,join(state,'own')).then(file=>serve(file,'own-data',['--var','ORIGIN:{url}'],secure))]);
 // --own runs the same tests against the build for a site of your own.
 const args=process.argv.slice(2),onOwn=args.includes('--own'),names=args.filter(x=>x!=='--own'),files=readdirSync('tests/e2e').filter(f=>f.endsWith('.test.mjs')&&(!names.length||names.some(n=>f.includes(n)))).map(f=>'tests/e2e/'+f);
 code=await new Promise(done=>spawn(process.execPath,['--test','--test-concurrency='+(process.env.E2E_BROWSER==='webkit'?1:process.env.CI?2:4),...files],{stdio:'inherit',env:{...process.env,E2E_URL:onOwn?own.url:'http://127.0.0.1:'+main.port,E2E_OWN_URL:own.url,E2E_PAID_URL:paid.url,E2E_BARE_URL:bare.url,E2E_PADDLE:deskUrl}}).on('exit',done))
}catch(e){console.error(e.message)}
finally{await Promise.all(servers.filter(s=>s.exitCode===null).map(s=>{const gone=new Promise(r=>s.on('exit',r));s.kill();return Promise.race([gone,new Promise(r=>setTimeout(r,4000))])}));rmSync(state,{recursive:true,force:true})}
process.exit(code??1);
