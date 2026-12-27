import {accountTag,Refused} from './account.mjs';
import {photoRefs,listPhotos,removePhotos} from './photos.mjs';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export async function workspace(request,db,bucket,env={}){
 // A site of your own can allow less, because reading a big one takes more time than a free worker gets.
 const most=Math.min(Number(env.WORKSPACE_KB)*1000||1500000,1500000),large=()=>reply({error:'Your pages take more than '+most/1000+' KB, not counting photos. Remove a page you no longer need, or keep a backup file instead.'},413);
 const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return reply({error:'Sign in to use cloud storage.'},401);
 if(!db)return reply({error:'Database unavailable.'},503);
 if(request.headers.get('X-Launchpress')!=='1'||!['same-origin','none',null].includes(request.headers.get('sec-fetch-site')))return reply({},403);
 if(request.headers.get('X-Launchpress-Account')!==await accountTag(owner))return reply({error:'Account changed. Reload the page.'},412);
 try{
  if(request.method==='GET'){
   const row=await db.prepare('SELECT revision,modified,payload FROM workspace WHERE owner=?').bind(owner).first();
   // The stored text is JSON already, so it goes out as it is.
   const res=reply({revision:0});return row?new Response('{"revision":'+row.revision+',"modified":'+JSON.stringify(row.modified)+',"data":'+row.payload+'}',{headers:res.headers}):res;
  }
  if(!['PUT','DELETE'].includes(request.method))return reply({},405);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({},415);
  if(Number(request.headers.get('content-length'))>most+50000)return large();
  const {revision,data}=await request.json().catch(()=>({}));
  if(request.method==='DELETE'){
   if(!Number.isSafeInteger(revision)||revision<1)return reply({},400);
   // Keep the revision counter so a stale device cannot match a workspace created later.
   const modified=new Date().toISOString();
   const gone=await db.prepare("UPDATE workspace SET payload='null', modified=?, revision=revision+1 WHERE owner=? AND revision=?").bind(modified,owner,revision).run();
   if(gone.meta.changes!==1)return reply({error:'A newer cloud copy exists.'},409);
   let photosLeft=false;
   if(bucket)try{await removePhotos(bucket,await listPhotos(bucket,owner))}catch{photosLeft=true}
   return reply({revision:revision+1,modified,data:null,photosLeft})
  }
  if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(data?.projects)||!data.projects.length||data.projects.length>500||!Number.isInteger(data.active)||!data.projects[data.active]||!data.projects.every(p=>typeof p?.brand==='string'&&typeof p.item==='string'&&(!p.sales||Array.isArray(p.sales))))return reply({},400);
  const payload=JSON.stringify(data),modified=new Date().toISOString();
  if(new TextEncoder().encode(payload).length>most)return large();
  const refs=photoRefs(data);
  if(!refs)return reply({},400);
  // Photos must be stored before a workspace may point at them. Workspaces without any still save if R2 is down.
  const stored=bucket?await listPhotos(bucket,owner).catch(e=>{if(e instanceof Refused&&refs.size)throw e;return null}):null;
  if(refs.size&&!stored)return reply({error:'Photo storage unavailable.'},503);
  if(refs.size){
   const ready=new Set(stored.map(o=>o.id));
   if([...refs].some(id=>!ready.has(id)))return reply({error:'A photo is missing. Upload it and save again.'},422)
  }
  const stmt=revision===0?db.prepare('INSERT OR IGNORE INTO workspace(owner,revision,modified,payload) VALUES (?,1,?,?)').bind(owner,modified,payload):
  db.prepare('UPDATE workspace SET payload=?, modified=?, revision=revision+1 WHERE owner=? AND revision=?').bind(payload,modified,owner,revision);
  const result=await stmt.run();
  if(result.meta.changes!==1)return reply({error:'A newer cloud copy exists.'},409);
  // The save already succeeded. Photos that fail to clear are retried on the next save.
  if(stored)try{await removePhotos(bucket,stored,refs)}catch{}
  return reply({revision:revision+1,modified});
 }catch(e){if(e instanceof Refused)throw e;return reply({error:'Storage unavailable.'},503)}
}
