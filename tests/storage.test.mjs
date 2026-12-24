import {workspace} from '../worker/storage.mjs';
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
const call=(user,data,site='same-origin')=>workspace(new Request('https://example.org/api/workspace',{method:data?'PUT':'GET',headers:{'oai-authenticated-user-id':user,'content-type':'application/json','x-launchpress':'1','sec-fetch-site':site},body:data&&JSON.stringify(data)}),db);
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
 const send=(who,method,id='',name='guide.pdf')=>files(new Request('https://test.example/api/products?id='+id,{method,headers:{'X-Launchpress':'1','X-Offer':'Guide','X-Filename':name,'content-length':'4','oai-authenticated-user-id':who},body:method==='POST'?'data':undefined}),{DB,BUCKET});
 assert.equal((await send('','POST')).status,401);
 assert.equal((await send('a','POST','','bad.html')).status,400);
 const {id}=await (await send('a','POST')).json();assert.ok(id);
 assert.equal((await (await send('a','GET')).json())[0].label,'Guide');
 assert.equal((await send('b','GET',id)).status,404);
 assert.equal((await send('b','DELETE',id)).status,404);
 assert.equal(await (await send('a','GET',id)).text(),'data');
 assert.equal((await send('a','DELETE',id)).status,200);assert.equal(objects.size,0);
});
