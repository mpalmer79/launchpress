import {accountTag} from './account.mjs';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export async function workspace(request,db){
 const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return reply({error:'Sign in to use cloud storage.'},401);
 if(!db)return reply({error:'Database unavailable.'},503);
 if(request.headers.get('X-Launchpress')!=='1'||!['same-origin','none',null].includes(request.headers.get('sec-fetch-site')))return reply({},403);
 if(request.headers.get('X-Launchpress-Account')!==await accountTag(owner))return reply({error:'Account changed. Reload the page.'},412);
 try{
  if(request.method==='GET'){
   const row=await db.prepare('SELECT revision,modified,payload FROM workspace WHERE owner=?').bind(owner).first();
   return reply(row?{revision:row.revision,modified:row.modified,data:JSON.parse(row.payload)}:{revision:0});
  }
  if(!['PUT','DELETE'].includes(request.method))return reply({},405);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({},415);
  if(Number(request.headers.get('content-length'))>1550000)return reply({},413);
  const {revision,data}=await request.json().catch(()=>({}));
  if(request.method==='DELETE'){
   if(!Number.isSafeInteger(revision)||revision<1)return reply({},400);
   // Keep the revision counter so a stale device cannot match a workspace created later.
   const modified=new Date().toISOString();
   const gone=await db.prepare("UPDATE workspace SET payload='null', modified=?, revision=revision+1 WHERE owner=? AND revision=?").bind(modified,owner,revision).run();
   return gone.meta.changes===1?reply({revision:revision+1,modified,data:null}):reply({error:'A newer cloud copy exists.'},409)
  }
  if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(data?.projects)||!data.projects.length||data.projects.length>500||!Number.isInteger(data.active)||!data.projects[data.active]||!data.projects.every(p=>typeof p?.brand==='string'&&typeof p.item==='string'&&(!p.sales||Array.isArray(p.sales))))return reply({},400);
  const payload=JSON.stringify(data),modified=new Date().toISOString();
  if(new TextEncoder().encode(payload).length>1500000)return reply({},413);
  const stmt=revision===0?db.prepare('INSERT OR IGNORE INTO workspace(owner,revision,modified,payload) VALUES (?,1,?,?)').bind(owner,modified,payload):
  db.prepare('UPDATE workspace SET payload=?, modified=?, revision=revision+1 WHERE owner=? AND revision=?').bind(payload,modified,owner,revision);
  const result=await stmt.run();
  return result.meta.changes===1?reply({revision:revision+1,modified}):reply({error:'A newer cloud copy exists.'},409);
 }catch{return reply({error:'Storage unavailable.'},503)}
}
