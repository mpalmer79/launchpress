// The production site at Cloudflare, built from a clean checkout. See docs/WORKERS_BUILDS.md.
//   build    makes dist/own from cloudflare.production.json and checks it
//   check    checks dist/own again and shows what would be uploaded. Sends nothing.
//   upload   uploads a version. Visitors keep the one they have until the owner promotes a version.
// There is no command here that puts anything in front of visitors or touches the database.
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {ownSite,readSettings} from './own-site.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),file=join(root,'dist/own/wrangler.json'),no=text=>{throw Error(text)};
// The database id comes from the committed file, or from D1_DATABASE_ID while it is not there. It is an address, not a secret.
export function production(given,env){
 const typed=(env.D1_DATABASE_ID||'').trim();
 if(given.database&&typed&&given.database!==typed)no('D1_DATABASE_ID is not the database in cloudflare.production.json. Fix one of them.');
 const database=given.database||typed;if(!database)no('Set D1_DATABASE_ID to the id of the D1 database, or put it in cloudflare.production.json.');
 return readSettings({...given,database})
}
// What must be true of the finished build, whatever the settings say.
export function verify(c,origin){
 const say=[[c.main==='index.js'&&c.assets?.directory==='assets','the standalone worker and its files'],[c.vars?.ORIGIN===origin&&origin===`https://${c.name}.`+origin.split('.').slice(1).join('.'),'the address '+origin],
 [c.workers_dev===true&&!c.routes,'only the workers.dev address'],[c.preview_urls===false,'no preview addresses'],[c.d1_databases?.length===1&&c.d1_databases[0].binding==='DB'&&!/^0{8}-/.test(c.d1_databases[0].database_id),'one database, bound as DB'],
 [!('r2_buckets' in c)&&c.vars?.NO_FILES==='1','no R2'],[!Object.keys(c.vars||{}).some(k=>/PADDLE|KEY|TOKEN|SECRET/.test(k)),'no billing and no secrets']];
 const bad=say.filter(([ok])=>!ok).map(([,what])=>what);if(bad.length)no('This build is not fit for production. Expected: '+bad.join('; ')+'.');return say.map(([,what])=>what)
}
// Cloudflare builds main only. Anything else stops here, also when branch builds are switched on by mistake.
export function onlyMain(env){if(env.WORKERS_CI&&env.WORKERS_CI_BRANCH!=='main')no('Only main is built for production, not '+(env.WORKERS_CI_BRANCH||'an unnamed branch')+'.')}
const wrangler=(...args)=>{const r=spawnSync(process.execPath,[join(root,'node_modules/wrangler/bin/wrangler.js'),...args,'--config',file],{cwd:root,stdio:'inherit'});if(r.status!==0)no('Wrangler stopped. Nothing was put in front of visitors.')};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
 const [step]=process.argv.slice(2),given=JSON.parse(readFileSync(join(root,'cloudflare.production.json'),'utf8')),origin='https://'+given.address;if(!['build','check','upload'].includes(step))no('Choose build, check or upload.');onlyMain(process.env);
 if(step==='build')await ownSite(production(given,process.env),join(root,'dist/own'));
 if(!existsSync(file))no('Run npm run cloudflare:build first.');
 console.log('Checked: '+verify(JSON.parse(readFileSync(file,'utf8')),origin).join(', ')+'.');
 if(step==='check')wrangler('versions','upload','--dry-run');
 if(step==='upload'){const commit=(process.env.WORKERS_CI_COMMIT_SHA||'').slice(0,12);wrangler('versions','upload',...(/^[0-9a-f]{12}$/.test(commit)?['--tag',commit,'--message','main '+commit]:[]));console.log('Uploaded, not live. To make it live, see docs/WORKERS_BUILDS.md.')}
 }catch(e){console.error(e.message);process.exit(1)}
}
