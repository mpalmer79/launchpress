import {Refused} from './account.mjs';
// The paid plan on a site of your own, through Paddle. Off until own-site.json has a price. OpenAI Sites never uses this.
// Test mode only: the address below is Paddle's sandbox, and live keys are refused. No real money can move.
const paddleApi='https://sandbox-api.paddle.com',hour=3600000,day=24*hour;
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
export const hasBilling=env=>Boolean(env.PADDLE_PRICE);
const ready=env=>/^pri_\w+$/.test(env.PADDLE_PRICE||'')&&/^test_\w+$/.test(env.PADDLE_TOKEN||'')&&/^pdl_sdbx_\w+$/.test(env.PADDLE_KEY||'');
async function paddle(env,path,body){
 if(!/^pdl_sdbx_\w+$/.test(env.PADDLE_KEY||''))throw new Refused(503,'Payments are not set up yet.');
 let res;try{res=await fetch(paddleApi+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+env.PADDLE_KEY,'Paddle-Version':'1',...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body),redirect:'manual',signal:AbortSignal.timeout(6000)})}catch{throw new Refused(503,'The payment service did not answer. Try again in a minute.')}
 if(!res.ok){console.error('Paddle answered '+res.status+' for '+path.split('/')[1]);throw new Refused(503,'The payment service did not answer. Try again in a minute.',res.status===404?'unknown':'')}
 return (await res.json()).data
}
// Someone whose card failed keeps the plan while Paddle tries again. Paused and canceled ones do not.
const good=status=>['active','trialing','past_due'].includes(status);
const time=text=>Date.parse(text||'')||0;
// Answers can arrive out of order, so an older one never replaces a newer one.
const keep=(db,owner,s)=>db.prepare('INSERT INTO plans(id,owner,customer,status,until,stopping,changed,checked,tried) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET customer=excluded.customer,status=excluded.status,until=excluded.until,stopping=excluded.stopping,changed=excluded.changed,checked=excluded.checked WHERE plans.owner=excluded.owner AND excluded.changed>=plans.changed').bind(s.id,owner,s.customer_id,s.status,time(s.current_billing_period?.ends_at),s.scheduled_change?.action==='cancel'?1:0,time(s.updated_at),Date.now(),Date.now()).run();
const refresh=async(env,owner,id)=>keep(env.DB,owner,await paddle(env,'/subscriptions/'+id));
const plansOf=async(env,owner)=>(await env.DB.prepare('SELECT id,customer,status,until,stopping,checked,tried FROM plans WHERE owner=? ORDER BY changed DESC').bind(owner).all()).results;
// Asks Paddle again twice a day. If Paddle is down the last answer counts, for up to thirty days.
async function current(env,owner,fresh=false){
 const now=Date.now(),due=(await plansOf(env,owner)).filter(p=>p.status!=='canceled'&&(fresh?p.tried<now-5000:p.checked<now-12*hour&&p.tried<now-hour/6));
 for(const p of due){
 // Only one request at a time asks, so a slow Paddle does not slow every page.
 const mine=await env.DB.prepare('UPDATE plans SET tried=? WHERE id=? AND tried=?').bind(now,p.id,p.tried).run();
 if(mine.meta.changes===1)try{await refresh(env,owner,p.id)}catch{}
 }
 const list=await plansOf(env,owner);return {list,best:list.find(p=>good(p.status)&&p.checked>now-30*day)}
}
export const hasPlan=async(env,owner)=>Boolean((await current(env,owner)).best);
// Looks at payment pages this account opened. One that was paid becomes a plan. Returns one that can still be paid.
async function settle(env,owner){
 const db=env.DB,rows=(await db.prepare('SELECT id,created FROM checkouts WHERE owner=? ORDER BY created DESC').bind(owner).all()).results,gone=id=>db.prepare('DELETE FROM checkouts WHERE id=?').bind(id).run();let open='',waiting=false;
 for(const {id,created} of rows){
 let t;try{t=await paddle(env,'/transactions/'+id)}catch(e){if(e.code!=='unknown')throw e;await gone(id);continue}
 if(t.subscription_id){await refresh(env,owner,t.subscription_id);await gone(id)}
 else if(['paid','completed'].includes(t.status))waiting=true;
 else if(t.status==='canceled'||created<Date.now()-7*day)await gone(id);
 else if(!open&&created>Date.now()-day)open=id
 }
 return {open,waiting}
}
const prices=new Map();
async function price(env){
 if(!ready(env))throw new Refused(503,'Payments are not set up yet.');
 const known=prices.get(env.PADDLE_PRICE);if(known?.until>Date.now())return known.value;
 const p=await paddle(env,'/prices/'+env.PADDLE_PRICE);if(p.status!=='active'||!p.billing_cycle)throw new Refused(503,'Payments are not set up yet.');
 const value={amount:p.unit_price.amount,currency:p.unit_price.currency_code,every:p.billing_cycle.interval,count:p.billing_cycle.frequency};
 prices.set(env.PADDLE_PRICE,{value,until:Date.now()+hour});return value
}
// Called by the account route, which has checked who is asking and from where. Anyone may see the price.
export async function planCall(action,env,owner){
 if(!hasBilling(env))throw new Refused(404);
 if(action==='price')return price(env);
 if(env.LIMIT&&!(await env.LIMIT.limit({key:'plan:'+owner})).success)throw new Refused(429,'Too many tries. Wait a minute, then try again.');
 if(action==='manage'){
 const {list,best}=await current(env,owner),p=best||list[0];if(!p)throw new Refused(400,'You have no plan yet.');
 return {go:(await paddle(env,'/customers/'+p.customer+'/portal-sessions',{subscription_ids:[p.id]})).urls.general.overview}
 }
 const {open,waiting}=await settle(env,owner),{list,best}=await current(env,owner,true);
 if(action==='plan')return {paid:Boolean(best),waiting,had:list.length>0,...(best?{status:best.status,until:best.until,stopping:Boolean(best.stopping)}:{})};
 if(best)throw new Refused(409,'You already have the plan.');
 if(waiting)throw new Refused(409,'Your payment is being confirmed. Check again in a minute.');
 await price(env);let id=open;
 // Paddle gets no name, email or account number from here. The buyer types what it needs on its own page.
 if(!id){id=(await paddle(env,'/transactions',{items:[{price_id:env.PADDLE_PRICE,quantity:1}]})).id;await env.DB.prepare('INSERT INTO checkouts(id,owner,created) VALUES (?,?,?)').bind(id,owner,Date.now()).run()}
 return {go:'/checkout?_ptxn='+encodeURIComponent(id)}
}
// Before an account is deleted, so nobody keeps paying for one that is gone. If this fails the account stays.
export async function stopPlans(env,owner){
 const db=env.DB;if((await db.prepare('SELECT id FROM checkouts WHERE owner=?').bind(owner).all()).results.length)await settle(env,owner);
 for(const p of await plansOf(env,owner))if(p.status!=='canceled'){
 try{await keep(db,owner,await paddle(env,'/subscriptions/'+p.id+'/cancel',{effective_from:'immediately'}))}
 catch(e){const now=await paddle(env,'/subscriptions/'+p.id);if(now.status!=='canceled')throw e;await keep(db,owner,now)}
 }
}
// The payment page. Paddle's script runs here and nowhere else, so the editor stays free of outside code.
const checkoutScript=`const say=t=>{document.getElementById('note').textContent=t},token=document.querySelector('meta[name=token]').content;let paid=false;
if(!new URLSearchParams(location.search).has('_ptxn'))location.replace('/#plan');
else if(!window.Paddle)say('The payment page could not load. A blocker may have stopped it. Nothing was paid.');
else{Paddle.Environment.set('sandbox');Paddle.Initialize({token,eventCallback:e=>{
 if(e.name==='checkout.loaded')say('');
 if(e.name==='checkout.completed'){paid=true;say('Thank you. Taking you back…');setTimeout(()=>location.replace('/#paid'),1500)}
 if(e.name==='checkout.closed'&&!paid)location.replace('/#plan');
 if(e.name==='checkout.error')say('The payment page had a problem. Go back and try again.')
}})}`;
export function checkout(path,env){
 if(!ready(env))return null;
 if(path==='/checkout.js')return new Response(checkoutScript,{headers:{...headers,'Content-Type':'text/javascript; charset=utf-8'}});
 if(path!=='/checkout')return null;
 return new Response('<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=token content="'+env.PADDLE_TOKEN+'"><title>Payment, Launchpress</title><style>body{font:16px/1.5 system-ui,sans-serif;margin:0;padding:48px 20px;text-align:center;color:#17152b;background:#f3f1f8}a{color:#4a2bc4}b{display:inline-block;padding:6px 14px;border-radius:99px;background:#fff0c9;color:#5a3d00}</style></head><body><main><h1>Launchpress plan</h1><b>Test mode. No real money moves.</b><p id=note role=status>Opening the payment page…</p><p><a href="/#plan">Go back without paying</a></p></main><script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script><script src="/checkout.js"></script></body></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'strict-origin-when-cross-origin','Strict-Transport-Security':'max-age=31536000',
 'Content-Security-Policy':"default-src 'none'; script-src 'self' https://*.paddle.com; style-src 'unsafe-inline' https://*.paddle.com; img-src 'self' data: https://*.paddle.com; font-src https://*.paddle.com; connect-src https://*.paddle.com; frame-src https://*.paddle.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}})
}
