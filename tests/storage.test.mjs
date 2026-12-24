import {workspace} from '../worker/storage.mjs';
import {accountTag} from '../worker/account.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const sqlite=new DatabaseSync(':memory:');
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+name,'utf8'));
const db={prepare(sql){
 const statement=sqlite.prepare(sql);
 return {bind(...args){return {first:()=>statement.get(...args),run:()=>({meta:statement.run(...args)})}}}
}};
const call=async(user,data,site='same-origin',{method=data?'PUT':'GET',tag}={})=>workspace(new Request('https://example.org/api/workspace',{method,headers:{'x-launchpress-account':tag??await accountTag(user),'oai-authenticated-user-id':user,'content-type':'application/json','x-launchpress':'1','sec-fetch-site':site},body:data&&JSON.stringify(data)}),db);
const data={active:0,projects:[{brand:'Example',item:'Guide',sales:[{state:'Paid',cents:1200}]}]};
test('reject unverified requests',async()=>{
 assert.equal((await call('')).status,401);
 assert.equal((await call('one',{revision:0,data},'cross-site')).status,403);
 assert.equal((await call('one',{revision:0,data:{projects:[]}})).status,400);
});
test('read after save, reject stale copies, isolate owners',async()=>{
 assert.equal((await (await call('one',{revision:0,data})).json()).revision,1);
 assert.deepEqual((await (await call('one')).json()).data,data);
 assert.equal((await call('one',{revision:0,data})).status,409);
 assert.equal((await (await call('two')).json()).revision,0);
 assert.equal((await call('two',{revision:1,data})).status,409);
 assert.equal((await (await call('one',{revision:1,data})).json()).revision,2);
 assert.equal((await call('one',{revision:1,data})).status,409);
});
test('reject oversized payloads',async()=>{
 assert.equal((await call('one',{revision:2,data:{...data,other:'x'.repeat(1500000)}})).status,413);
});
import {files} from '../worker/files.mjs';
test('private upload, file ownership, download and removal',async()=>{
 const objects=new Map(),BUCKET={put:(k,v)=>objects.set(k,v),get:k=>({body:objects.get(k)}),delete:k=>objects.delete(k)};
 const DB={prepare(sql){let st=sqlite.prepare(sql);return {bind(...args){return {first:()=>st.get(...args),all:()=>({results:st.all(...args)}),run:()=>st.run(...args)}}}}};
 const send=async(who,method,id='',name='guide.pdf',tag)=>files(new Request('https://test.example/api/products?id='+id,{method,headers:{'X-Launchpress':'1','X-Launchpress-Account':tag??await accountTag(who),'X-Offer':'Guide','X-Filename':name,'content-length':'4','oai-authenticated-user-id':who},body:method==='POST'?'data':undefined}),{DB,BUCKET});
 assert.equal((await send('','POST')).status,401);
 assert.equal((await send('a','POST','','bad.html')).status,400);
 assert.equal((await send('a','POST','','guide.pdf',await accountTag('b'))).status,412);
 const {id}=await (await send('a','POST')).json();assert.ok(id);
 assert.equal((await (await send('a','GET')).json())[0].label,'Guide');
 assert.equal((await send('b','GET',id)).status,404);
 assert.equal((await send('b','DELETE',id)).status,404);
 assert.equal(await (await send('a','GET',id)).text(),'data');
 assert.equal((await send('a','DELETE',id)).status,200);assert.equal(objects.size,0);
});
test('reject a page that belongs to another account',async()=>{
 const tag=await accountTag('one');
 assert.equal((await call('two',{revision:0,data},'same-origin',{tag})).status,412);
 assert.equal((await call('two',null,'same-origin',{tag})).status,412);
 assert.equal((await (await call('two')).json()).revision,0);
});
test('delete keeps the revision counter so stale devices cannot overwrite',async()=>{
 await call('three',{revision:0,data});
 const remove=revision=>call('three',{revision},'same-origin',{method:'DELETE'});
 assert.equal((await remove(9)).status,409);
 assert.equal((await (await remove(1)).json()).revision,2);
 const after=await (await call('three')).json();
 assert.equal(after.data,null);assert.equal(after.revision,2);
 assert.equal((await call('three',{revision:1,data})).status,409);
 assert.equal((await call('three',{revision:0,data})).status,409);
 assert.equal((await (await call('three',{revision:2,data})).json()).revision,3);
});
