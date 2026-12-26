// Runs the browser tests against the production build, with its own temporary database and files.
// Never touches the .wrangler/state used by `npm run dev`. Build first.
import {spawn,execFile} from 'node:child_process';
import {existsSync,mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
const config='dist/server/wrangler.json',base=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js'];
if(!existsSync(config)){console.error('Run npm run build first.');process.exit(1)}
const state=mkdtempSync(join(tmpdir(),'launchpress-e2e-'));
const port=await new Promise(done=>{const s=createServer().listen(0,'127.0.0.1',()=>{const {port}=s.address();s.close(()=>done(port))})});
let server,code=1;
try{
 for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())await promisify(execFile)(process.execPath,[...base,'d1','execute','DB','--local','--config',config,'--persist-to',state,'--file','drizzle/'+file]);
 server=spawn(process.execPath,[...base,'dev','--config',config,'--local','--persist-to',state,'--ip','127.0.0.1','--port',String(port),'--inspector-port','0'],{stdio:['ignore','pipe','pipe']});
 let log='';server.stdout.on('data',d=>log+=d);server.stderr.on('data',d=>log+=d);
 const url='http://127.0.0.1:'+port,until=Date.now()+45000;
 while(!await fetch(url).then(r=>r.ok,()=>false)){if(Date.now()>until||server.exitCode!==null)throw Error('The server did not start.\n'+log);await new Promise(r=>setTimeout(r,200))}
 const names=process.argv.slice(2),files=readdirSync('tests/e2e').filter(f=>f.endsWith('.test.mjs')&&(!names.length||names.some(n=>f.includes(n)))).map(f=>'tests/e2e/'+f);
 code=await new Promise(done=>spawn(process.execPath,['--test','--test-concurrency='+(process.env.E2E_BROWSER==='webkit'?1:process.env.CI?2:4),...files],{stdio:'inherit',env:{...process.env,E2E_URL:url}}).on('exit',done))
}catch(e){console.error(e.message)}
finally{if(server&&server.exitCode===null){const gone=new Promise(r=>server.on('exit',r));server.kill();await Promise.race([gone,new Promise(r=>setTimeout(r,4000))])}rmSync(state,{recursive:true,force:true})}
process.exit(code??1);
