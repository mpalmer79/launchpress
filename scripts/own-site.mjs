// Builds the app for a site of your own on Cloudflare, with the passkey sign-in in front. See docs/OWN_SITE.md.
// It only writes dist/own. Nothing is created or put online until you run the Cloudflare commands yourself.
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'vite';
export async function ownSite({name='launchpress',domain='',database='',bucket='launchpress',accounts=100,fileMB=250,photoMB=100,billing}={},out='dist/own'){
 await build({configFile:false,logLevel:'warn',publicDir:false,build:{outDir:out,emptyOutDir:true,target:'es2022',minify:false,lib:{entry:resolve('worker/own.ts'),formats:['es'],fileName:()=>'index.js'}}});
 const config={name,main:'index.js',no_bundle:true,compatibility_date:'2026-05-15',workers_dev:false,preview_urls:false,
 ...(domain?{routes:[{pattern:domain,custom_domain:true}],vars:{ORIGIN:'https://'+domain,ACCOUNTS:String(accounts),FILE_MB:String(fileMB),PHOTO_MB:String(photoMB),...(billing?{PADDLE_PRICE:billing.price,PADDLE_TOKEN:billing.token}:{})}}:{}),
 d1_databases:[{binding:'DB',database_name:name,database_id:database||'00000000-0000-4000-8000-000000000000',migrations_dir:resolve('drizzle')}],
 r2_buckets:[{binding:'BUCKET',bucket_name:bucket}],
 ratelimits:[{name:'LIMIT',namespace_id:'1001',simple:{limit:30,period:60}}],observability:{enabled:true}};
 writeFileSync(out+'/wrangler.json',JSON.stringify(config,null,1));return out+'/wrangler.json'
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const file='own-site.json',settings=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):null;
 if(!settings||!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(settings.domain||'')||!/^[0-9a-f-]{36}$/.test(settings.database||'')){console.error('Copy own-site.example.json to own-site.json and fill in your domain and database id. See docs/OWN_SITE.md.');process.exit(1)}
 const pay=settings.billing;
 if(pay&&(!/^pri_\w+$/.test(pay.price||'')||!/^test_\w+$/.test(pay.token||''))){console.error('Billing works with Paddle test accounts only. It needs a price that starts with pri_ and a client-side token that starts with test_. See docs/BILLING.md.');process.exit(1)}
 if(/pdl_/.test(JSON.stringify(settings))){console.error('Take the Paddle API key out of own-site.json. It is a secret and has its own command. See docs/BILLING.md.');process.exit(1)}
 console.log('Built for https://'+settings.domain+'. Next: docs/OWN_SITE.md, step 5. Config: '+await ownSite(settings))
}
