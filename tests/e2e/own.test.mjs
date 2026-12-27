// A whole visit to a site of your own, as it goes online: static files, account, cloud copy, private files, and what others cannot see.
import test from 'node:test';import assert from 'node:assert/strict';
import {fits,make,visit} from './helpers.mjs';import {device} from './device.mjs';import {visit as stranger} from '../../scripts/launch.mjs';
const url=process.env.E2E_OWN_URL;
const join=async page=>{await page.click('#more summary');await page.click('#accountButton');await page.click('#passNew');await page.check('#codeKept');await Promise.all([page.waitForEvent('load'),page.click('#codeDone')])};
const cloud=async page=>{await page.click('#more summary');await page.click('#cloudButton')};
for(const [size,width,height] of [['desktop',1360,850],['phone',390,844]])test('a visitor makes a shop, saves everything and finds it on another device: '+size,async t=>{
 const prepare=device(),page=await visit(t,{url,width,height,prepare,allow:/415/});
 const photo=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,99,99);return c.toDataURL('image/png')});
 await page.setInputFiles('#wPhotos',{name:'a.png',mimeType:'image/png',buffer:Buffer.from(photo.split(',')[1],'base64')});await page.getByText('1 photo added').waitFor();
 const frame=await make(page,'Handmade mugs for £24 called Slow Kiln. Email hello@kiln.example');await frame.locator('h1').waitFor();await fits(page);
 for(const tab of ['board','ads','motion','plan','manage']){await page.click('#'+tab);await fits(page)}
 await page.click('#download');const [kit]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.click('#kitAll')]);assert.match(kit.suggestedFilename(),/\.zip$/);await page.click('#closeKit');
 await join(page);await page.click('#adoptLegacy');await page.waitForFunction(()=>$('brand').value==='Slow Kiln');
 await page.click('#manage');await page.click('#newOrder');await page.fill('#buyer','Rae Moss');await page.fill('#address','rae@example.org');await page.fill('#reference','A1');await page.click('#commitOrder');await page.waitForFunction(()=>projects[active].sales?.length===1);
 await cloud(page);await page.locator('#uploadCloud:enabled').click();await page.getByText('Saved. Cloud version 1').waitFor();await page.click('#dismissCloud');
 // A private file: the wrong kind is explained, the right one is kept and comes back whole.
 await page.locator('#filesButton').evaluate(b=>b.click());const send=async body=>{await page.setInputFiles('#filePick',{name:'guide.pdf',mimeType:'application/pdf',buffer:Buffer.from(body)});await page.click('#fileSend')};
 await send('not a pdf');await page.getByText('not what its name says').waitFor();await send('%PDF-1.7 my guide');await page.getByText('of 20 MB used').waitFor();
 const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#fileList button').first().click()]);let back='';for await(const part of await file.createReadStream())back+=part;assert.equal(back,'%PDF-1.7 my guide');await page.click('#exitVault');
 const two=await visit(t,{url,width,height,prepare});two.on('dialog',d=>d.accept());await two.click('#wSignIn');await Promise.all([two.waitForEvent('load'),two.click('#passIn')]);await two.locator('#readCloud:enabled').click();await two.getByText('Loaded. Cloud version 1').waitFor();
 assert.equal(await two.inputValue('#brand'),'Slow Kiln');assert.ok(await two.evaluate(()=>projects[active].sales.length===1&&/^data:image/.test(projects[active].picture)));
 // Somebody else signs up and finds nothing.
 const other=await visit(t,{url,width,height,prepare:device()});await other.click('#skipWelcome');await join(other);await other.locator('#skipWelcome').click({timeout:2000}).catch(()=>{});await cloud(other);await other.getByText('No cloud copy yet').waitFor();await other.click('#dismissCloud');await other.locator('#filesButton').evaluate(b=>b.click());await other.getByText('No files yet').waitFor();
 // The account window says how long a demonstration keeps things.
 await other.click('#exitVault');await other.click('#more summary');await other.click('#accountButton');assert.ok(await other.isVisible('#accountDemo'));await fits(other)
},{timeout:180000});
test('scripts are kept by the browser, the page never is, and neither gives anything away',async t=>{
 const page=await visit(t,{url}),get=path=>page.request.get(url+path,{maxRedirects:0}),src=await page.locator('script[src]').first().getAttribute('src'),js=await get(src),html=await get('/');
 assert.equal(js.status(),200);assert.match(js.headers()['cache-control'],/max-age=31536000, immutable/);assert.equal(js.headers()['x-content-type-options'],'nosniff');assert.match(js.headers()['content-type'],/javascript/);
 assert.match(html.headers()['cache-control'],/no-store/);assert.match(html.headers()['content-security-policy'],/frame-ancestors 'none'/);assert.equal(html.headers()['x-frame-options'],'DENY');
 for(const path of ['/wrangler.json','/index.js','/_headers','/.env','/own-site.json','/drizzle/0000_true_skaar.sql','/signin-with-chatgpt'])assert.equal((await get(path)).status(),404,path);
 // Claiming to be someone opens nothing.
 for(const path of ['/api/workspace','/api/products','/api/photos?id='+'0'.repeat(64)])assert.equal((await page.request.get(url+path,{headers:{'x-launchpress':'1','oai-authenticated-user-id':'someone'}})).status(),401,path)
});
test('a demonstration shows the plan and asks nobody to take it',async t=>{
 const page=await visit(t,{url:process.env.E2E_PAID_URL,prepare:async p=>p.route(/\/$/,async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text()).replace('name=plan content=free','name=plan content=demo')})})});
 await make(page);await page.click('#download');const [file]=await Promise.all([page.waitForEvent('download'),page.click('#kitPage')]);assert.equal(file.suggestedFilename(),'index.html');await page.click('#closeKit');
 await page.click('#more summary');await page.click('#planButton');await page.getByText('everything is already open to you').waitFor();assert.ok(await page.isVisible('.planTest'))
});
test('the production settings work without R2: pages are saved, photos and files stay here and say so',async t=>{
 const page=await visit(t,{url:process.env.E2E_BARE_URL,width:390,height:844,prepare:device(),allow:/501|404/});page.on('dialog',d=>d.accept());await make(page,'Handmade mugs for £24 called Slow Kiln');await join(page);await page.click('#adoptLegacy');await page.waitForFunction(()=>$('brand').value==='Slow Kiln');
 await cloud(page);await page.locator('#uploadCloud:enabled').click();await page.getByText('Saved. Cloud version 1').waitFor();await page.locator('#readCloud:enabled').click();await page.getByText('Loaded. Cloud version 1').waitFor();await page.click('#dismissCloud');
 await page.locator('#filesButton').evaluate(b=>b.click());await page.locator('#fileStatus').getByText('does not store photos and files').waitFor();await page.click('#exitVault');
 const photo=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,99,99);return c.toDataURL('image/png')});await page.setInputFiles('#uploadPhoto',{name:'a.png',mimeType:'image/png',buffer:Buffer.from(photo.split(',')[1],'base64')});await page.waitForFunction(()=>/^data:image/.test(projects[active].picture||''));await page.waitForFunction(()=>$('saveState')?.textContent!=='Saving'&&revision===localStorage.getItem(store('press2')));
 await cloud(page);await page.locator('#uploadCloud:enabled').click();await page.locator('#cloudBox').getByText('does not store photos and files').waitFor();await page.click('#dismissCloud');assert.ok(await page.evaluate(()=>/^data:image/.test(projects[active].picture)));
 await page.click('#more summary');await page.click('#accountButton');await Promise.all([page.waitForEvent('load'),page.click('#eraseAccount')]);assert.equal(await page.evaluate(()=>document.querySelector('meta[name=account]').content),'')
});
test('the check after a deployment accepts the finished site, and not the OpenAI Sites one',async()=>{
 // WebKit's server has a test certificate that only the browser is told to accept. A plain visit must refuse it.
 const site=process.env.E2E_BARE_URL;if(site.startsWith('https:'))return assert.rejects(stranger(site,site));
 assert.equal(await stranger(site,site),'');assert.match(await stranger(process.env.E2E_URL,process.env.E2E_URL),/not the standalone one/)
});
