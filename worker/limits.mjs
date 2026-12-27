import {accountTag,Refused} from './account.mjs';
// Counters in D1 that keep a site of your own inside Cloudflare's free allowances. OpenAI Sites does not use them.
// Each one is raised and checked in a single statement, so requests that arrive together cannot slip past.
const day=86400000,iso=()=>new Date().toISOString();
export async function spend(db,id,most,life=2*day){
 if(most<1)return false;
 return Boolean(await db.prepare('INSERT INTO usage(id,n,until) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET n=usage.n+1 WHERE usage.n<? RETURNING n').bind(id,Date.now()+life,most).first())
}
// R2 is the one service here that can cost money, so every paid kind of call is counted before it is made. Deleting is free there.
export function metered(env,owner){
 const {DB,BUCKET}=env;if(!BUCKET)return BUCKET;
 const count=async kind=>{
 const tag=await accountTag(owner);
 if(!await spend(DB,'r2'+kind+':'+tag+':'+iso().slice(0,10),env['DAY_'+kind]))throw new Refused(429,'You reached today’s limit for photos and files. It opens again tomorrow. Your pages are still in this browser.');
 if(!await spend(DB,'r2'+kind+':'+iso().slice(0,7),env['MONTH_'+kind],40*day))throw new Refused(429,'This site has used its storage requests for this month. Your pages are still in this browser, and downloads still work.')
 };
 return {put:async(...x)=>{await count('WRITES');return BUCKET.put(...x)},list:async(...x)=>{await count('WRITES');return BUCKET.list(...x)},get:async(...x)=>{await count('READS');return BUCKET.get(...x)},delete:(...x)=>BUCKET.delete(...x)}
}
// Someone with IPv6 owns a whole block of addresses, so the block counts as one place.
export function place(ip){
 if(!ip?.includes(':'))return ip||'none';
 const [head,tail='']=ip.toLowerCase().split('::'),a=head.split(':').filter(Boolean),b=tail.split(':').filter(Boolean);
 return [...a,...Array(Math.max(0,8-a.length-b.length)).fill('0'),...b].slice(0,4).map(x=>x.replace(/^0+(?=.)/,'')).join(':')+'::/64'
}
// New accounts are counted by place and for the whole site, each day. The address itself is never kept, only a hash that changes daily.
export async function mayJoin(env,ip){
 const today=iso().slice(0,10),hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(env.ORIGIN+today+place(ip)));
 const id=[...new Uint8Array(hash).slice(0,12)].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(!await spend(env.DB,'join:'+id+':'+today,env.JOIN_PLACE))throw new Refused(429,'Too many new accounts from this network today. Try again tomorrow. You can keep designing without one.');
 if(!await spend(env.DB,'join:'+today,env.JOIN_DAY))throw new Refused(429,'New accounts are full for today. Try again tomorrow. You can keep designing without one.')
}
