// The paid plan, against real SQL and a stand-in for Paddle.
import {site,person} from './own.mjs';
import {accountTag} from '../worker/account.mjs';
import {fakePaddle} from './paddle.mjs';
import {softKey} from './softkey.mjs';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
const keys={PADDLE_PRICE:'pri_plan',PADDLE_TOKEN:'test_token',PADDLE_KEY:'pdl_sdbx_key'},hour=3600000,real=fetch;
const data={active:0,projects:[{brand:'Slow Kiln',item:'Mugs'}]};
async function shop(t,more=keys){
 const pay=fakePaddle();globalThis.fetch=async(url,{method,headers,body})=>{assert.equal(new URL(url).origin,'https://sandbox-api.paddle.com');const r=pay.answer(method,url.slice(30),headers.Authorization,body&&JSON.parse(body));return Response.json(r.body,{status:r.status})};
 const error=console.error;console.error=()=>{};t.after(()=>{globalThis.fetch=real;console.error=error});
 const s=site({HTML:'<meta name=plan content="">',...more}),ana=person(s),key=await softKey();await ana.make(key);
 const buy=async()=>(await ana.call('buy')).go.split('=')[1],save=async revision=>(await ana.save({revision,data})).status,later=ms=>s.sqlite.exec('UPDATE plans SET checked=checked-'+ms+', tried=tried-'+ms);
 return {s,pay,ana,key,buy,save,later}
}
const page=async(s,me)=>(await (await s.fetch('/',{headers:{cookie:me.cookie}})).text()).match(/name=plan content=("?\w*"?)/)[1];

test('without billing settings nothing changes',async t=>{
 const {s,ana,save,pay}=await shop(t,{});assert.equal(await save(0),200);assert.equal(await page(s,ana),'""');assert.equal((await ana.call('plan')).status,404);assert.equal((await ana.call('price')).status,404);assert.equal((await s.fetch('/checkout')).headers.get('content-security-policy').includes('paddle'),false);assert.equal(pay.calls.length,0)
});
test('the plan opens saving after a payment, and only for the one who paid',async t=>{
 const {s,pay,ana,buy,save}=await shop(t),bo=person(s);await bo.make(await softKey());
 assert.deepEqual({...await person(s).call('price')},{status:200,amount:'1200',currency:'USD',every:'month',count:1});assert.equal(await page(s,ana),'free');
 const send=async(path,method)=>(await s.fetch(path,{method,body:method==='GET'?undefined:'x',headers:{'x-launchpress':'1','x-launchpress-account':await accountTag(ana.owner),cookie:ana.cookie,'content-type':'application/json','content-length':'1'}})).status;
 assert.deepEqual([await save(0),await send('/api/photos?id=1','PUT'),await send('/api/products','POST')],[402,402,402]);assert.equal((await ana.save()).status,200);
 const id=await buy();assert.equal(await buy(),id,'the same payment page is used again, so nobody pays twice');assert.equal((await ana.call('plan')).paid,false);
 pay.paid(id,true);assert.equal((await ana.call('plan')).waiting,true);assert.equal((await ana.call('buy')).status,409);
 pay.paid(id);const plan=await ana.call('plan');assert.deepEqual([plan.paid,plan.status,plan.stopping],[true,'active',false]);assert.equal(plan.until,Date.parse('2027-02-01T12:00:00Z'));
 assert.equal(await page(s,ana),'paid');assert.equal(await save(0),200);assert.equal((await ana.call('buy')).status,409);
 assert.equal((await bo.save({revision:0,data})).status,402);assert.equal((await bo.call('manage')).status,400);assert.equal((await ana.call('manage')).go,'https://sandbox-customer-portal.paddle.com/ctm_2');
 // Paddle never hears who the account belongs to.
 assert.ok(!JSON.stringify(pay.calls).includes(ana.owner)&&!JSON.stringify(pay.calls).includes(await accountTag(ana.owner)))
});
test('a plan that ends stops saving, never loading or deleting, and can be bought again',async t=>{
 const {pay,ana,buy,save,later}=await shop(t),sub=pay.paid(await buy());await ana.call('plan');await save(0);
 pay.change(sub,{status:'past_due'});later(13*hour);assert.equal(await save(1),200,'a failed card gets time');
 pay.change(sub,{scheduled_change:{action:'cancel',effective_at:'2027-02-01T12:00:00Z'}});later(6000);assert.equal((await ana.call('plan')).stopping,true);
 pay.change(sub,{status:'canceled'});assert.equal(await save(2),200,'checked twice a day');later(13*hour);assert.equal(await save(3),402);
 assert.deepEqual((await (await ana.save()).json()).data,data);const plan=await ana.call('plan');assert.deepEqual([plan.paid,plan.had],[false,true]);
 pay.paid(await buy());assert.equal((await ana.call('plan')).paid,true);assert.equal(await save(3),200)
});
test('when Paddle is down the plan still counts, for up to thirty days, and it is not asked on every page',async t=>{
 const {s,pay,ana,buy,save,later}=await shop(t);pay.paid(await buy());await ana.call('plan');pay.down=true;later(13*hour);const before=pay.calls.length;
 assert.equal(await save(0),200);assert.equal(await page(s,ana),'paid');assert.equal(pay.calls.length,before+1);assert.equal((await ana.call('manage')).status,503);
 later(30*24*hour);assert.equal(await save(1),402);pay.down=false;later(hour);assert.equal(await save(1),200)
});
test('an older answer never replaces a newer one',async t=>{
 const {s,pay,ana,buy}=await shop(t),sub=pay.paid(await buy());pay.change(sub,{status:'canceled'});await ana.call('plan');
 pay.subscriptions.set(sub,{...pay.subscriptions.get(sub),status:'active',updated_at:'2020-01-01T00:00:00Z'});s.sqlite.exec("UPDATE plans SET status='paused',tried=0");await ana.call('plan');assert.equal(s.sqlite.prepare('SELECT status FROM plans').get().status,'paused')
});
test('deleting an account cancels its plan first, even one nobody has seen yet, or deletes nothing',async t=>{
 const {s,pay,ana,buy}=await shop(t),sub=pay.paid(await buy());pay.down=true;assert.equal((await ana.call('erase')).status,503);assert.equal((await ana.call('me')).status,200);
 pay.down=false;assert.equal((await ana.call('erase')).status,200);assert.equal(pay.subscriptions.get(sub).status,'canceled');for(const table of ['plans','checkouts','accounts'])assert.equal(s.sqlite.prepare('SELECT COUNT(*) AS n FROM '+table).get().n,0,table);
 const again=await shop(t),other=again.pay.paid(await again.buy());await again.ana.call('plan');again.pay.change(other,{status:'canceled'});assert.equal((await again.ana.call('erase')).status,200,'one that ended at Paddle already');
 const odd=await shop(t);await odd.buy();odd.pay.transactions.clear();assert.equal((await odd.ana.call('erase')).status,200,'a payment page Paddle forgot')
});
test('live keys are refused, and the payment page allows Paddle only there',async t=>{
 for(const more of [{PADDLE_KEY:'pdl_live_key'},{PADDLE_TOKEN:'live_token'},{PADDLE_KEY:undefined}]){const {s,ana,pay}=await shop(t,{...keys,...more});assert.equal((await ana.call('buy')).status,503);assert.equal(pay.calls.length,0);assert.ok(!(await (await s.fetch('/checkout')).text()).includes('paddle'))}
 const {s}=await shop(t),out=await s.fetch('/checkout?_ptxn=txn_1'),text=await out.text();assert.match(text,/content="test_token"/);assert.match(text,/No real money moves/);assert.ok(!text.includes('pdl_'));assert.match(out.headers.get('content-security-policy'),/script-src 'self' https:\/\/\*\.paddle\.com;.* img-src 'self' /);
 assert.ok(!(await s.fetch('/')).headers.get('content-security-policy').includes('paddle'));const js=await (await s.fetch('/checkout.js')).text();assert.match(js,/Environment\.set\('sandbox'\)/);new Function(js);
 assert.ok(readFileSync('frontend/index.html','utf8').includes('<meta name=plan content="">'))
});
test('the build refuses live settings and a key in the settings file',()=>{
 const dir=mkdtempSync(join(tmpdir(),'lp-own-')),run=more=>{writeFileSync(join(dir,'own-site.json'),JSON.stringify({domain:'app.shop.example',database:'0'.repeat(36),...more}));try{execFileSync(process.execPath,[resolve('scripts/own-site.mjs')],{cwd:dir,stdio:'pipe'});return ''}catch(e){return String(e.stderr)}};
 try{assert.match(run({billing:{price:'pri_a',token:'live_a'}}),/test accounts only/);assert.match(run({billing:{price:'pri_a',token:'test_a',key:'pdl_sdbx_a'}}),/Take the Paddle API key out/)}finally{rmSync(dir,{recursive:true})}
});
test('every download is either part of the plan or free on purpose',()=>{
 // A new download changes these numbers. Add its button to planButtons in billing.js, or decide that it stays free.
 const free={'cloud.js':1,'files.js':2,'passkey.js':1,'sales.js':2,'studio.js':1},paid={'board.js':2,'media.js':2,'motion.js':2,'print.js':1,'reels.js':2,'scenes.js':1,'shell.js':3,'week.js':4};
 const found=Object.fromEntries(readdirSync('frontend').filter(f=>f.endsWith('.js')&&f!=='app.js').map(f=>[f,(readFileSync('frontend/'+f,'utf8').match(/\bdownload\(/g)||[]).length]).filter(x=>x[1]));assert.deepEqual(found,{...free,...paid})
});
