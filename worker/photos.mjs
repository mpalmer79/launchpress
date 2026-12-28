import {accountTag,Refused} from './account.mjs';
// Custom storefront photos live in R2 as photos/<account tag>/<sha-256>. The workspace JSON holds only 'cloud:<sha-256>'.
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
const folder=async owner=>'photos/'+await accountTag(owner)+'/';
const day=86400000;
// The first bytes say what a picture really is. Safari sends JPEG and PNG, because it cannot make WebP.
export const imageType=text=>text.startsWith('RIFF')&&text.slice(8,12)==='WEBP'?'image/webp':text.startsWith('\xff\xd8\xff')?'image/jpeg':text.startsWith('\x89PNG\r\n\x1a\n')?'image/png':'';
const first=data=>String.fromCharCode(...new Uint8Array(data.slice(0,12)));
export async function photos(request,bucket,env={}){
 const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return reply({error:'Sign in to use cloud storage.'},401);
 if(request.headers.get('x-launchpress')!=='1'||!['same-origin',null].includes(request.headers.get('sec-fetch-site')))return reply({},403);
 if(request.headers.get('x-launchpress-account')!==await accountTag(owner))return reply({error:'Account changed. Reload the page.'},412);
 if(!bucket)return reply({error:'Photo storage unavailable.'},503);
 const id=new URL(request.url).searchParams.get('id')||'';
 if(!/^[0-9a-f]{64}$/.test(id))return reply({},400);
 try{
  const key=await folder(owner)+id;
  if(request.method==='GET'){
   const obj=await bucket.get(key);
   if(!obj)return reply({error:'Photo missing.'},404);
   const data=await new Response(obj.body).arrayBuffer();
   return new Response(data,{headers:{...headers,'Content-Type':imageType(first(data))||'image/webp'}})
  }
  if(request.method!=='PUT')return reply({},405);
  const size=Number(request.headers.get('content-length'));
  if(!size||size>500000)return reply({},413);
  const data=await request.arrayBuffer();
  if(data.byteLength!==size||!imageType(first(data)))return reply({},400);
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(hash!==id)return reply({},400);
  // Sending a stored photo again is always fine. It takes no more room, and it protects the photo from cleanup.
  const room=Number(env.PHOTO_MB)*1000000;
  const over=(list,more)=>list.reduce((n,o)=>n+o.size,0)+more>room,full=()=>reply({error:'Photo space is full.'},507),stored=room?await listPhotos(bucket,owner):[],fresh=room&&!stored.some(o=>o.id===id);
  if(fresh&&over(stored,size))return full();
  await bucket.put(key,data);
  // Counted again once it is there, so photos sent at the same moment cannot pass the limit together.
  if(fresh&&over(await listPhotos(bucket,owner),0)){await bucket.delete(key);return full()}
  return reply({id},201)
 }catch(e){if(e instanceof Refused)throw e;return reply({error:'Photo storage unavailable.'},503)}
}
// Photo references in a workspace, or null if one is malformed.
export function photoRefs(data){
 const refs=data.projects.flatMap(p=>[p.picture,p.pictureB,p.pictureC,p.pictureD,p.pictureE,p.pictureF,p.pictureG,p.pictureH,p.logoImage,p.shotA,p.shotB,p.shotC,p.shotD,p.shotE,p.shotF,p.shotG,p.shotH]).filter(v=>typeof v==='string'&&v.startsWith('cloud:'));
 return refs.every(v=>/^cloud:[0-9a-f]{64}$/.test(v))?new Set(refs.map(v=>v.slice(6))):null
}
export async function listPhotos(bucket,owner){
 const prefix=await folder(owner),found=[];
 let cursor;
 do{
  const page=await bucket.list({prefix,cursor});
  found.push(...page.objects.map(o=>({key:o.key,id:o.key.slice(prefix.length),uploaded:+o.uploaded,size:o.size||0})));
  cursor=page.truncated?page.cursor:undefined
 }while(cursor);
 return found
}
// Unused photos get a day of grace, because another device may have uploaded them for a save still in progress.
export async function removePhotos(bucket,found,keep=null){
 const keys=found.filter(o=>!keep||!keep.has(o.id)&&Date.now()-o.uploaded>day).map(o=>o.key);
 for(let i=0;i<keys.length;i+=1000)await bucket.delete(keys.slice(i,i+1000))
}
