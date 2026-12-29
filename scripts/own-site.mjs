// Builds the app for a site of your own on Cloudflare, with the passkey sign-in in front. See DEPLOYMENT.md.
// It only writes dist/own. Nothing is created or put online until you run the Cloudflare commands yourself.
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {build} from 'vite';
const front=new URL('../frontend/',import.meta.url),read=name=>readFileSync(new URL(name,front),'utf8');
// What Cloudflare gives for free. A demonstration stays well below it, so it can be left alone.
export const free={fileStorageMB:10000,databaseMB:500,r2Writes:1000000,r2Reads:10000000};
const demoSizes={accounts:200,fileMB:20,photoMB:10,uploadMB:8,workspaceKB:500},siteSizes={accounts:100,fileMB:250,photoMB:100,uploadMB:8,workspaceKB:1500};
// How often things may happen. The worker has the same numbers built in, so these only need a place in own-site.json to change them.
const pace={joinPlace:'JOIN_PLACE',joinDay:'JOIN_DAY',dayWrites:'DAY_WRITES',dayReads:'DAY_READS',monthWrites:'MONTH_WRITES',monthReads:'MONTH_READS'};
export const workersDev=address=>/^[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(address);
// Fills in the defaults, or says in plain words what is wrong.
export function readSettings(given){
 const s={...given},no=text=>{throw Error(text)},address=String(s.address||s.domain||'').trim().toLowerCase();
 if(!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(address))no('Put your address in own-site.json, such as launchpress.your-name.workers.dev, without https:// or a slash.');
 if(address.endsWith('.workers.dev')&&!workersDev(address))no('A free address has two names before .workers.dev: launchpress.your-name.workers.dev.');
 const name=s.name||(workersDev(address)?address.split('.')[0]:'launchpress');
 if(!/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(name))no('The name in own-site.json can have small letters, numbers and hyphens.');
 if(workersDev(address)&&name!==address.split('.')[0])no('On workers.dev the address starts with the name. Use "name": "'+address.split('.')[0]+'", or change the address.');
 if(!/^[0-9a-f-]{36}$/i.test(s.database||''))no('Paste the database id from Cloudflare into own-site.json. It looks like 1a2b3c4d-0000-0000-0000-1a2b3c4d5e6f.');
 // Left empty on purpose, the site has no photo or file storage and needs no card at Cloudflare.
 const bucket=s.bucket??'launchpress';if(bucket&&!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket))no('The bucket name in own-site.json can have small letters, numbers and hyphens.');
 if(/pdl_/.test(JSON.stringify(s)))no('Take the Paddle API key out of own-site.json. It is a secret and has its own command. See docs/BILLING.md.');
 const pay=s.billing;if(pay&&(!/^pri_\w+$/.test(pay.price||'')||!/^test_\w+$/.test(pay.token||'')))no('Billing works with Paddle test accounts only. It needs a price that starts with pri_ and a client-side token that starts with test_. See docs/BILLING.md.');
 const demo=s.demo??workersDev(address),sizes=Object.fromEntries(Object.entries(demo?demoSizes:siteSizes).map(([k,n])=>[k,s[k]??n]));
 for(const [k,n] of Object.entries(sizes))if(!Number.isSafeInteger(n)||n<(k==='accounts'?0:1))no('"'+k+'" in own-site.json must be a whole number.');
 const rates=Object.fromEntries(Object.keys(pace).filter(k=>s[k]!==undefined).map(k=>[k,s[k]]));
 for(const [k,n] of Object.entries(rates))if(!Number.isSafeInteger(n)||n<1)no('"'+k+'" in own-site.json must be a whole number above 0.');
 if(demo&&(rates.monthWrites>free.r2Writes*.8||rates.monthReads>free.r2Reads*.8))no('Cloudflare gives 1 million writes and 10 million reads of files a month for free. Keep monthWrites at 800000 and monthReads at 8000000 or less.');
 if(sizes.uploadMB>8)no('"uploadMB" can be 8 at most.');
 if(sizes.workspaceKB>1500)no('"workspaceKB" can be 1500 at most.');
 const files=bucket?sizes.accounts*(sizes.fileMB+sizes.photoMB):0,data=sizes.accounts*sizes.workspaceKB/1000;
 if(demo&&files>free.fileStorageMB*.8)no('With these limits, full accounts could hold '+files/1000+' GB. Cloudflare gives 10 GB for free and charges for more. Lower accounts, fileMB or photoMB to 8 GB or less.');
 if(demo&&data>free.databaseMB*.8)no('With these limits, full accounts could hold '+data+' MB of pages. A free database holds 500 MB. Lower accounts or workspaceKB to 400 MB or less.');
 return {name,address,database:s.database,bucket,demo,...sizes,...rates,...(pay?{billing:{...pay,open:pay.open??demo}}:{}),most:{files,data}}
}
// Scripts and styles get their content in their name, so browsers keep them for good and still see every update.
// Pictures and pages of the example shops, by the names the first page uses for them.
const example=/(showcase|launch)\/([\w-]+\.(?:webp|html|json))/g;
export function makeAssets(){
 const files=new Map(),put=(name,text)=>{const [stem,end]=name.split('.'),file=stem+'.'+createHash('sha256').update(text).digest('hex').slice(0,12)+'.'+end;files.set(file,text);return '/'+file};
 const html=read('index.html').replace('href="sales.css"',()=>'href="'+put('sales.css',read('sales.css'))+'"').replace(/<script src="([\w-]+\.js)">/g,(_,name)=>'<script src="'+put(name,read(name))+'">').replace('data-samples="photos.js"',()=>'data-samples="'+put('photos.js',read('photos.js'))+'"').replace(/data-helper="([^"]+)"/,(_,all)=>'data-helper="'+all.split(' ').map(n=>put(n,read(n))).join(' ')+'"').replace(example,(_,folder,name)=>put(name,readFileSync(new URL('../public/'+folder+'/'+name,import.meta.url))));
 files.set('_headers','/*\n  Cache-Control: public, max-age=31536000, immutable\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Strict-Transport-Security: max-age=31536000\n  Cross-Origin-Resource-Policy: same-origin\n'+[...files.keys()].filter(f=>f.endsWith('.html')).map(f=>'/'+f+'\n  Content-Security-Policy: sandbox allow-scripts; frame-ancestors \'self\'\n').join(''));
 return {html,files}
}
export async function ownSite(settings,out='dist/own'){
 const s={name:'launchpress',bucket:'launchpress',database:'00000000-0000-4000-8000-000000000000',...siteSizes,...settings},root=resolve(out),{html,files}=makeAssets();
 await build({configFile:false,logLevel:'warn',publicDir:false,plugins:[{name:'own-page',enforce:'pre',load:id=>id.endsWith('/index.html?raw')?'export default '+JSON.stringify(html):null}],build:{outDir:root,emptyOutDir:true,target:'es2022',minify:false,lib:{entry:fileURLToPath(new URL('../worker/own.ts',import.meta.url)),formats:['es'],fileName:()=>'index.js'}}});
 mkdirSync(join(root,'assets'),{recursive:true});for(const [file,text] of files)writeFileSync(join(root,'assets',file),text);
 const near=path=>relative(root,path).replaceAll('\\','/');
 const config={$schema:near(resolve('node_modules/wrangler/config-schema.json')),name:s.name,main:'index.js',no_bundle:true,compatibility_date:'2026-05-15',workers_dev:Boolean(s.address&&workersDev(s.address)),preview_urls:false,
 assets:{directory:'assets',html_handling:'none',not_found_handling:'none'},
 ...(s.address&&!workersDev(s.address)?{routes:[{pattern:s.address,custom_domain:true}]}:{}),
 vars:{...(s.address?{ORIGIN:'https://'+s.address}:{}),ACCOUNTS:String(s.accounts),FILE_MB:String(s.fileMB),PHOTO_MB:String(s.photoMB),WORKSPACE_KB:String(s.workspaceKB),UPLOAD_MB:String(s.uploadMB),...Object.fromEntries(Object.entries(pace).filter(([k])=>s[k]!==undefined).map(([k,v])=>[v,String(s[k])])),...(s.demo?{TIDY:'1'}:{}),...(s.bucket?{}:{NO_FILES:'1'}),...(s.billing?{PADDLE_PRICE:s.billing.price,PADDLE_TOKEN:s.billing.token,...(s.billing.open?{PLAN_OPEN:'1'}:{})}:{})},
 d1_databases:[{binding:'DB',database_name:s.name,database_id:s.database,migrations_dir:near(fileURLToPath(new URL('../drizzle',import.meta.url)))}],
 ...(s.bucket?{r2_buckets:[{binding:'BUCKET',bucket_name:s.bucket}]}:{}),
 // Tries to sign in, by place, and everything else, by account. Both are per minute.
 ratelimits:[{name:'LIMIT',namespace_id:'1001',simple:{limit:30,period:60}},{name:'WORK',namespace_id:'1002',simple:{limit:200,period:60}}],
 triggers:{crons:s.demo?['17 * * * *']:['17 3 * * *']},observability:{enabled:true}};
 const file=join(root,'wrangler.json');writeFileSync(file,JSON.stringify(config,null,1));return file
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
 if(!existsSync('own-site.json'))throw Error('Copy own-site.example.json to own-site.json and fill in your address and database id. See DEPLOYMENT.md.');
 let given;try{given=JSON.parse(readFileSync('own-site.json','utf8').replace(/^\ufeff/,''))}catch{throw Error('own-site.json is not valid JSON. Check for a missing comma or quote.')}
 const s=readSettings(given);await ownSite(s);
 console.log('Built for https://'+s.address+' in dist/own. Nothing is online yet.\nWith every account full it holds '+(s.bucket?s.most.files/1000+' GB of photos and files, and ':'')+s.most.data+' MB of pages.'+(s.bucket?'':' Photo and file storage is off.')+'\nNext: npm run own:migrate, then npm run own:deploy. See DEPLOYMENT.md.')
 }catch(e){console.error(e.message);process.exit(1)}
}
