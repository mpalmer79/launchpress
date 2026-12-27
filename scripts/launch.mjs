// The checks around the production workflows in .github/workflows that the owner starts by hand.
// See docs/FIRST_DEPLOYMENT.md and docs/UPLOAD_VERSION.md. Everything here only reads, apart from one sign-in question put to the finished site.
//   repo             started by hand, on the newest commit of the protected main branch, with all six checks green
//   confirm          the words the owner typed
//   database-before  the right database, and nothing in it that is not ours
//   database-after   every migration recorded, exactly our tables, and a note of that for the deployment
//   database-proof   the migration workflow finished for this very account, database and set of migrations
//   worker-before    the right account, and no worker that would be overwritten
//   worker-after     the worker as Cloudflare now has it, and the public address
//   version-before   the right account and the site that is live there, and what visitors get now
//   version-after    the uploaded version and its commit, written down, and visitors still getting the same
import {createHash} from 'node:crypto';
import {appendFileSync,readdirSync,readFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url),no=text=>{throw Error(text)};
export const required=['browser','check','own-site','other-browsers (firefox)','other-browsers (webkit)','windows'];
const folder=fileURLToPath(new URL('drizzle/',root)),files=readdirSync(folder).filter(f=>f.endsWith('.sql')).sort();
const tablesIn=list=>list.flatMap(f=>[...readFileSync(folder+f,'utf8').matchAll(/CREATE TABLE `(\w+)`/g)].map(m=>m[1]));
const same=(a,b)=>a.length===b.length&&[...a].sort().join()===[...b].sort().join();
// What the database holds, against the migrations in this commit. Returns how many have run.
export function readDatabase(tables,done){
 const own=tables.filter(t=>!/^(_cf_|sqlite_)/.test(t)&&t!=='d1_migrations');
 if(!done.every((name,i)=>name===files[i]))no('This database has migrations that are not these: '+done.join(', ')+'. Nothing was changed.');
 if(!same(own,tablesIn(files.slice(0,done.length))))no('This database holds '+(own.join(', ')||'no tables')+', which does not fit its '+done.length+' recorded migrations. It may belong to something else. Nothing was changed.');
 return done.length
}
// Names one account, database and set of migrations, without spelling out the ids.
export const proofName=(account,database)=>{const h=createHash('sha256').update(account+' '+database);for(const f of files)h.update(f+readFileSync(folder+f,'utf8').replace(/\r\n/g,'\n'));return 'database-ready-'+h.digest('hex').slice(0,20)};
export function launch(env){
 const {origin,name,sub}=(()=>{const address=JSON.parse(readFileSync(new URL('cloudflare.production.json',root),'utf8')).address,[name,sub]=address.split('.');return {origin:'https://'+address,name,sub}})();
 const account=env.CLOUDFLARE_ACCOUNT_ID||'',database=env.D1_DATABASE_ID||'',say=text=>console.log(text);
 const ids=()=>{if(!/^[0-9a-f]{32}$/.test(account))no('The variable CLOUDFLARE_ACCOUNT_ID is missing or is not an account id.');if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(database))no('The variable D1_DATABASE_ID is missing or is not a database id.')};
 // Answers {status, result}. A refusal never shows the token, only what Cloudflare said.
 const cloudflare=async(path,body,missing)=>{ids();if(!env.CLOUDFLARE_API_TOKEN)no('The secret for this environment is empty.');
 const r=await fetch((env.CLOUDFLARE_API_BASE_URL||'https://api.cloudflare.com/client/v4')+'/accounts/'+account+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env.CLOUDFLARE_API_TOKEN,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)}),data=await r.json().catch(()=>({}));
 if(missing&&r.status===404)return null;
 if(!r.ok||data.success!==true)no('Cloudflare refused '+path.replace(database,'the database').split('?')[0]+': '+r.status+' '+(data.errors||[]).map(e=>e.code+' '+e.message).join('; '));return data.result};
 const github=async path=>{const r=await fetch((env.GITHUB_API_URL||'https://api.github.com')+'/repos/'+env.GITHUB_REPOSITORY+path,{headers:{Authorization:'Bearer '+env.GH_TOKEN,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(30000)});if(!r.ok)no('GitHub answered '+r.status+' for '+path.split('?')[0]);return r.json()};
 const look=async()=>{const d=await cloudflare('/d1/database/'+database);if(d.uuid!==database)no('Cloudflare answered with another database.');
 const ask=async sql=>(await cloudflare('/d1/database/'+database+'/query',{sql}))[0].results,tables=(await ask("SELECT name FROM sqlite_master WHERE type='table'")).map(r=>r.name),done=tables.includes('d1_migrations')?(await ask('SELECT name FROM d1_migrations ORDER BY id')).map(r=>r.name):[];
 say('Database: '+d.name+'. Migrations recorded: '+done.length+' of '+files.length+'.');return readDatabase(tables,done)};
 const judge=(b=[])=>{const find=n=>b.find(x=>x.name===n);return {ours:find('ORIGIN')?.text===origin&&(find('DB')?.id||find('DB')?.database_id)===database,storage:b.some(x=>x.type==='r2_bucket')}};
 const worker=async()=>judge((await cloudflare('/workers/scripts/'+name+'/settings')).bindings);
 const rightAccount=async()=>{const mine=await cloudflare('/workers/subdomain');if(mine.subdomain!==sub)no('This account has '+mine.subdomain+'.workers.dev, not '+sub+'.workers.dev. It is the wrong account.');say('Account: the one with '+sub+'.workers.dev.')};
 // One uploaded version, and the versions visitors get now. The newest deployment comes first.
 const version=async id=>{const v=await cloudflare('/workers/scripts/'+name+'/versions/'+id);return {...judge(v.resources?.bindings),tag:v.annotations?.['workers/tag']}};
 const live=async()=>{const d=(await cloudflare('/workers/scripts/'+name+'/deployments')).deployments?.[0];if(!d?.versions?.length)no('Cloudflare shows no deployment of '+name+', so what visitors get is unknown.');
 return {ids:d.versions.map(v=>v.version_id),text:[d.id,...d.versions.map(v=>v.version_id+'@'+v.percentage).sort()].join(' ')}};
 const output=(k,v)=>{if(env.GITHUB_OUTPUT)appendFileSync(env.GITHUB_OUTPUT,k+'='+v+'\n')},summary=text=>{if(env.GITHUB_STEP_SUMMARY)appendFileSync(env.GITHUB_STEP_SUMMARY,text+'\n\n')};
 // What is wrong with the worker as Cloudflare has it, or nothing.
 const finished=async()=>{const w=await worker(),address=await cloudflare('/workers/scripts/'+name+'/subdomain'),{schedules}=await cloudflare('/workers/scripts/'+name+'/schedules');
 return !w.ours||w.storage?'it does not have the right address, database or storage.':address.enabled!==true||address.previews_enabled!==false?'workers.dev should be on and preview addresses off.':schedules.some(s=>s.cron==='17 * * * *')?'':'the hourly job is not set.'};
 const answers=async tries=>{let last='';for(let i=0;i<tries;i++){if(i)await new Promise(r=>setTimeout(r,Number(env.PAUSE||15000)));try{last=await visit(env.SITE||origin,origin);if(!last)return ''}catch(e){last=e.cause?.code||e.message}}return last};
 return {
 async repo(){
 if(env.GITHUB_EVENT_NAME!=='workflow_dispatch')no('This only runs when the owner starts it by hand.');if(env.GITHUB_REF!=='refs/heads/main')no('This only runs on main.');
 const main=await github('/branches/main');if(main.protected!==true)no('main is not protected.');if(main.commit.sha!==env.GITHUB_SHA)no('main has moved on since this run was started. Start a new run.');
 const {check_runs}=await github('/commits/'+env.GITHUB_SHA+'/check-runs?filter=latest&per_page=100'),bad=required.filter(n=>{const runs=check_runs.filter(c=>c.name===n&&c.app?.slug==='github-actions');return !runs.length||runs.some(c=>c.conclusion!=='success')});
 if(bad.length)no('Not green on this commit: '+bad.join(', ')+'. Wait for them, or fix them first.');say('Commit '+env.GITHUB_SHA+' is the newest on main, which is protected. All six checks are green.')},
 async confirm(){if(!env.CONFIRM_WANTED||env.CONFIRM!==env.CONFIRM_WANTED)no('To go on, start a new run and type exactly: '+env.CONFIRM_WANTED);say('Confirmed by the person who started this run.')},
 async 'database-before'(){const n=await look();say(n===files.length?'Nothing is left to do.':'Still to run: '+files.slice(n).join(', '))},
 async 'database-after'(){const n=await look();if(n!==files.length)no('Only '+n+' of '+files.length+' migrations are recorded.');say('All tables are there, and nothing else.');output('proof',proofName(account,database))},
 async 'database-proof'(){ids();
 const {artifacts}=await github('/actions/artifacts?per_page=100&name='+proofName(account,database));
 for(const a of artifacts){if(a.expired||a.workflow_run?.head_branch!=='main')continue;const run=await github('/actions/runs/'+a.workflow_run.id);
 if(run.path.split('@')[0]==='.github/workflows/migrate-production.yml'&&run.event==='workflow_dispatch'&&run.head_branch==='main'&&run.conclusion==='success')return say('The database was made ready by run '+run.id+'.')}
 no('No finished run of "Migrate production database" for this account, this database and these migrations. Run that first.')},
 async 'worker-before'(){
 await rightAccount();
 if(!await cloudflare('/workers/services/'+name,null,true)){if(env.RESUME==='yes')no('There is no worker called '+name+' to finish. Choose deploy instead.');output('go','yes');return say('No worker is called '+name+', so none can be overwritten.')}
 const w=await worker();if(!w.ours)no('A worker called '+name+' is already there and is not this site. Nothing was changed.');
 if(env.RESUME!=='yes')no('This site has already been deployed. If the first deployment stopped halfway, choose finish. Later versions go through Upload production version.');
 // A site that works is never deployed over.
 const wrong=await finished()||await answers(1);if(!wrong){output('go','no');return say('The first deployment is already finished and the site works. Nothing is left to do.')}
 output('go','yes');say('Found the worker of this site from a deployment that stopped. Still to do: '+wrong)},
 async 'worker-after'(){
 const wrong=await finished();if(wrong)no('The worker is deployed, but '+wrong);say('Cloudflare has: the right address and database, no R2, no preview addresses, the hourly job.');
 const late=await answers(Number(env.TRIES||20));if(late)no('The worker is deployed, but '+origin+' does not answer as it should: '+late+'. A new address can take a few minutes. Choose finish to check again, or turn workers.dev off in its settings.');
 say('Live: '+origin+' answers, asks for a passkey, reaches its database and ignores a forged sign-in.')},
 async 'version-before'(){
 await rightAccount();if(!await cloudflare('/workers/services/'+name,null,true))no('There is no worker called '+name+'. The first deployment comes first.');
 const wrong=await finished();if(wrong)no('The worker called '+name+' is not as it should be: '+wrong+' Nothing was uploaded.');
 const now=await live();for(const id of now.ids){const v=await version(id);if(!v.ours||v.storage)no('Visitors get version '+id+', which does not have the right address, database or storage. Nothing was uploaded.')}
 output('live',now.text);say('Found the production site: the right address and database, no R2, no preview addresses, the hourly job. Visitors get '+now.ids.join(' and ')+'.')},
 async 'version-after'(){
 // Wrangler writes down what it uploaded. Without a version it can still end well, so this is what counts.
 let lines=[];try{lines=readFileSync(env.WRANGLER_OUTPUT_FILE_PATH||'','utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l))}catch{}
 const done=lines.filter(l=>l.type==='version-upload'),id=done[0]?.version_id,commit=env.GITHUB_SHA||'';
 if(done.length!==1||done[0].worker_name!==name||!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id||''))no('Wrangler did not write down one uploaded version of '+name+'. Look at its log and at the list of versions at Cloudflare.');
 // First on paper, then checked: a version that is there is recorded whatever comes next.
 say('Version '+id+' was uploaded from commit '+commit+'.');summary('## Uploaded version\n\n| | |\n|---|---|\n| Version | `'+id+'` |\n| Commit | `'+commit+'` |\n| Tag at Cloudflare | `'+commit.slice(0,12)+'` |\n| Visitors had before | `'+(env.LIVE_BEFORE||'unknown')+'` |');
 const v=await version(id);if(!v.ours||v.storage||!commit||v.tag!==commit.slice(0,12))no('Version '+id+' does not have the right commit, address, database or storage. Do not promote it.');
 const now=await live();if(!env.LIVE_BEFORE||now.text!==env.LIVE_BEFORE||now.ids.includes(id))no('What visitors get changed during this run. Look at Deployments at Cloudflare.');
 const wrong=await finished();if(wrong)no('The version is uploaded, but the worker is no longer as it should be: '+wrong);
 say('Not live. Visitors get the same as before, and the address, previews and hourly job are unchanged.');summary('**Not live.** Visitors get the same as before. If this commit brings a new file in `drizzle/`, run **Migrate production database** first. To promote the version, see `docs/UPLOAD_VERSION.md`.')}
 }
}
// What a stranger sees. Returns what is wrong, or nothing.
export async function visit(site,origin){
 const go=(path,more={})=>fetch(site+path,{redirect:'manual',signal:AbortSignal.timeout(20000),...more}),page=await go('/'),html=await page.text();
 if(page.status!==200)return 'the page answers '+page.status;if(!html.includes('<meta name=signin content=passkey>'))return 'the page is not the standalone one';if(!/frame-ancestors 'none'/.test(page.headers.get('content-security-policy')||''))return 'the security policy is missing';
 const start=await go('/api/account',{method:'POST',headers:{'Content-Type':'application/json','X-Launchpress':'1','Origin':origin,'Sec-Fetch-Site':'same-origin'},body:JSON.stringify({do:'start',kind:'enter'})});if(start.status!==200||!(await start.json()).challenge)return 'sign-in answers '+start.status;
 // The header OpenAI Sites signs people in with. Here it must count for nothing.
 const oai={'oai-authenticated-user-id':'someone','oai-authenticated-user-email':'someone@example.com'},forged=await go('/',{headers:oai}),saved=await go('/api/workspace',{headers:{...oai,'X-Launchpress':'1','Sec-Fetch-Site':'same-origin'}});if(!(await forged.text()).includes('<meta name=account content="">')||saved.status!==401)return 'a forged sign-in is believed, or answers '+saved.status;return ''
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const steps=launch(process.env),step=process.argv[2];try{if(!Object.hasOwn(steps,step))no('Choose one of: '+Object.keys(steps).join(', '));await steps[step]()}catch(e){console.error((process.env.GITHUB_ACTIONS?'::error::':'')+e.message);process.exit(1)}}
