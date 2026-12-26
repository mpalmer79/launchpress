import {accountTag} from './account.mjs';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const reply=(body,status=200)=>Response.json(body,{status,headers});
export async function files(request,env){
 const {DB,BUCKET}=env,room=Number(env.FILE_MB)*1000000||Infinity;
 const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return reply({error:'Sign in to access private files.'},401);
 if(request.headers.get('x-launchpress')!=='1'||!['same-origin',null].includes(request.headers.get('sec-fetch-site')))return reply({},403);
 if(request.headers.get('x-launchpress-account')!==await accountTag(owner))return reply({error:'Account changed. Reload the page.'},412);
 if(!DB||!BUCKET)return reply({error:'Private storage unavailable. Try again.'},503);
 const id=new URL(request.url).searchParams.get('id');
 try{
 if(request.method==='GET'&&!id){
 const list=await DB.prepare('SELECT id,filename,label,bytes,created FROM products WHERE owner=? ORDER BY created DESC').bind(owner).all();
 const res=reply(list.results);if(room<Infinity)res.headers.set('X-Room',String(room));return res
 }
 if(request.method==='POST'){
 const filename=decodeURIComponent(request.headers.get('x-filename')||''),label=decodeURIComponent(request.headers.get('x-offer')||'').trim();
 const size=Number(request.headers.get('content-length'));
 if(!size||size>8000000)return reply({error:'Choose a nonempty file up to 8 MB.'},413);
 if(!/^[\p{L}\p{N} _().-]{1,115}\.(pdf|zip|png|jpe?g|webp|txt|epub)$/iu.test(filename)||!label||label.length>130)return reply({error:'Check the product name and filename. Use letters, numbers, spaces, periods, underscores or hyphens.'},400);
 const full=()=>reply({error:'Your private storage is full. Remove a file you no longer need, then try again.'},507);
 if(room<Infinity&&(await DB.prepare('SELECT COALESCE(SUM(bytes),0) AS n FROM products WHERE owner=?').bind(owner).first()).n+size>room)return full();
 const key=crypto.randomUUID(),data=await request.arrayBuffer();
 if(data.byteLength!==size)return reply({},400);
 await BUCKET.put(key,data);
 try{
 // Counted again as it is written, so uploads sent at the same moment cannot pass the limit together.
 const values=[key,owner,filename,label,size,new Date().toISOString()],added=room<Infinity?await DB.prepare('INSERT INTO products(id,owner,filename,label,bytes,created) SELECT ?,?,?,?,?,? WHERE (SELECT COALESCE(SUM(bytes),0) FROM products WHERE owner=?)+?<=?').bind(...values,owner,size,room).run():await DB.prepare('INSERT INTO products(id,owner,filename,label,bytes,created) VALUES (?,?,?,?,?,?)').bind(...values).run();
 if(room<Infinity&&added.meta.changes!==1){await BUCKET.delete(key);return full()}
 }
 catch(e){await BUCKET.delete(key);throw e}
 return reply({id:key},201)
 }
 if(!id)return reply({},405);
 const row=await DB.prepare('SELECT filename FROM products WHERE id=? AND owner=?').bind(id,owner).first();
 if(!row)return reply({error:'File unavailable.'},404);
 if(request.method==='DELETE'){
 await BUCKET.delete(id);
 await DB.prepare('DELETE FROM products WHERE id=? AND owner=?').bind(id,owner).run();
 return reply({removed:true})
 }
 if(request.method!=='GET')return reply({},405);
 const obj=await BUCKET.get(id);
 if(!obj)return reply({error:'File missing.'},404);
 return new Response(obj.body,{headers:{...headers,'Content-Type':'application/octet-stream','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(row.filename)}})
 }catch{return reply({error:'Private storage unavailable. Try again.'},503)}
}
