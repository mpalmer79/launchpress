import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {make,old,visit} from './helpers.mjs';
const seed={press2:JSON.stringify(old.workspace),pressRecovery:JSON.stringify({projects:[old.workspace.projects[1]],active:0})};
const stored=page=>page.evaluate(()=>localStorage.getItem(store('press2')));
const settled=page=>page.waitForFunction(()=>!localStorage.getItem(store('press2')).includes('data:image'));
const backup=async page=>{await page.click('#more summary');const [file]=await Promise.all([page.waitForEvent('download'),page.click('#backup')]);return JSON.parse(await readFile(await file.path(),'utf8'))};
const keep=({brand,item,price,picture,pictureB,cover,sales,pay})=>({brand,item,price,picture,pictureB,cover,sales,pay});
test('1.7 pages, photos and orders move to the new photo store without loss',async t=>{
 const page=await visit(t,{seed});
 await page.locator('body:not(.loading)').waitFor();assert.equal(await page.isVisible('#carryOn'),true);
 await settled(page);
 assert.match(await stored(page),/"picture":"local:/);
 await page.waitForFunction(()=>!localStorage.pressRecovery.includes('data:image'));
 await page.reload();await page.locator('body:not(.loading)').waitFor();await page.click('#carryOn');
 const file=await backup(page);
 assert.deepEqual(file.projects.map(keep),old.workspace.projects.map(keep));assert.ok(!JSON.stringify(file).includes('local:'));
 await page.selectOption('#project','1');
 const html=await page.evaluate(()=>page(fields()));assert.ok(html.includes(old.workspace.projects[1].picture));assert.ok(!html.includes('local:'));
 const recovered=await page.evaluate(async()=>(await findPhotos(JSON.parse(localStorage.pressRecovery).projects)).list[0].picture);
 assert.equal(recovered,old.workspace.projects[1].picture)
});
test('without IndexedDB everything stays in browser storage as before',async t=>{
 const page=await visit(t,{seed:{}});
 await page.addInitScript(([k,v])=>{Object.defineProperty(window,'indexedDB',{value:undefined});localStorage.setItem(k,v)},['press2',seed.press2]);
 await page.reload();await page.locator('body:not(.loading)').waitFor();await page.click('#carryOn');
 assert.ok((await stored(page)).includes(old.workspace.projects[1].picture));assert.deepEqual((await backup(page)).projects.map(keep),old.workspace.projects.map(keep))
});
test('if photos cannot be opened, nothing is overwritten',async t=>{
 const page=await visit(t,{seed});await settled(page);const before=await stored(page);
 await page.addInitScript(()=>{IDBFactory.prototype.open=()=>{throw Error('blocked')}});
 await page.reload();await page.getByText('Your photos could not be opened').waitFor();
 await page.click('.ptabs [data-panel=words]');await page.fill('#brand','Changed');await page.waitForTimeout(200);
 assert.equal(await stored(page),before)
});
test('unused photos are cleared a day after they were last used, used ones never',async t=>{
 const page=await visit(t,{seed});await settled(page);
 const left=await page.evaluate(async()=>{
  const keys=async()=>(await photoTx('readonly',s=>s.getAllKeys())).result;
  const age=async()=>{await photoTx('readwrite',s=>{const k=s.getAllKeys(),v=s.getAll();v.onsuccess=()=>k.result.forEach((key,i)=>s.put({...v.result[i],unused:1},key))})};
  await photoTx('readwrite',s=>{for(const key of [photoRow(crypto.randomUUID()),photoRow(crypto.randomUUID()),'photo:other-account:'+crypto.randomUUID()])s.put({url:'data:image/webp;base64,AAAA',saved:1},key)});
  // Stored long ago but only just dropped from a page: undo in another tab may still need it.
  const start=(await keys()).length;await tidyPhotos();await tidyPhotos();const marked=(await keys()).length;
  await age();await tidyPhotos();const end=await keys(),used=[...localStorage.press2.matchAll(/"local:([^"]+)"/g)].map(m=>m[1]);
  return [start,marked,end.length,used.length>0&&used.every(id=>end.includes(photoRow(id)))]
 });
 assert.deepEqual(left,[5,5,3,true])
});
test('a backup far bigger than text storage imports with every photo',async t=>{
 const page=await visit(t);const photo='data:image/webp;base64,'+'A'.repeat(600000);
 const projects=Array.from({length:20},(_,i)=>({...old.workspace.projects[0],brand:'Shop '+i,media:'custom',picture:photo.slice(0,-4)+String(i).padStart(4,'0')}));
 await page.setInputFiles('#restore',{name:'big.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'launchpress2',projects}))});
 await page.getByText('20 imported').waitFor();
 assert.equal(await page.getAttribute('#save','class'),'');
 await page.reload();await page.locator('body:not(.loading)').waitFor();await page.waitForFunction(()=>projects.length>20);
 assert.ok(await page.evaluate(()=>projects.slice(-20).every((p,i)=>p.brand==='Shop '+i&&p.picture.length===600023&&p.picture.endsWith(String(i).padStart(4,'0')))))
});
test('two tabs never overwrite each other',async t=>{
 const page=await visit(t,{seed});await settled(page);const other=await page.context().newPage();await other.goto('/');await other.locator('body:not(.loading)').waitFor();await page.click('#carryOn');await other.click('#carryOn');
 await page.click('.ptabs [data-panel=words]');await page.fill('#brand','Tab one');await page.waitForFunction(()=>localStorage.press2.includes('Tab one'));
 await other.click('.ptabs [data-panel=words]');await other.fill('#brand','Tab two');await other.getByText('Another tab changed your pages').waitFor();
 assert.ok((await stored(page)).includes('Tab one'));assert.ok(!(await stored(page)).includes('Tab two'))
});
test('cloud copy moves pages, photos and orders to another device, and accounts stay apart',async t=>{
 const user='e2e-'+Date.now(),one=await visit(t,{user,allow:/404/,seed});
 await one.click('#carryOn');await one.click('#adoptLegacy');await one.waitForFunction(()=>projects.length===2);assert.equal(await one.evaluate(()=>localStorage.press2),undefined);
 await settled(one);
 await one.click('#more summary');await one.click('#cloudButton');await one.locator('#uploadCloud:enabled').click();await one.getByText('Saved. Cloud version 1').waitFor();
 const two=await visit(t,{user});await two.click('#skipWelcome');
 two.on('dialog',d=>d.accept());await two.click('#more summary');await two.click('#cloudButton');await two.locator('#readCloud:enabled').click();await two.getByText('Loaded. Cloud version 1').waitFor();await two.click('#dismissCloud');
 assert.ok(!(await stored(two)).includes('data:image'));
 assert.deepEqual((await backup(two)).projects.map(keep),old.workspace.projects.map(keep));
 const three=await visit(t,{user:user+'-other'});await three.click('#skipWelcome');await three.click('#more summary');await three.click('#cloudButton');await three.getByText('No cloud copy yet').waitFor()
});
test('photos from the first run are kept, and the page uses them',async t=>{
 const page=await visit(t),url=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=200;c.getContext('2d').fillRect(0,0,99,99);return c.toDataURL('image/png')});
 await page.setInputFiles('#wPhotos',{name:'a.png',mimeType:'image/png',buffer:Buffer.from(url.split(',')[1],'base64')});await page.getByText('1 photo added').waitFor();
 const frame=await make(page);assert.match(await frame.locator('.hero img').getAttribute('src'),/^data:image\/webp/);
 await page.reload();assert.match(await frame.locator('.hero img').getAttribute('src'),/^data:image\/webp/);assert.ok(!(await stored(page)).includes('data:image'));
 await page.setInputFiles('#restore',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});await page.getByText('Choose a valid Launchpress backup').waitFor()
});
test('orders can be recorded, edited, totalled and removed',async t=>{
 const page=await visit(t);await make(page);await page.click('#manage');await page.getByText('No orders yet').waitFor();
 const add=async(name,ref)=>{await page.click('#newOrder');await page.fill('#buyer',name);await page.fill('#address',ref+'@example.org');await page.fill('#reference',ref);await page.click('#commitOrder')};
 await add('Rae Moss','A1');await page.getByText('Rae Moss').waitFor();await add('Kim Lo','A2');
 await page.locator('[data-action=paid]').nth(1).click();await page.check('#formBody input');await page.click('#commitOrder');
 await page.waitForFunction(()=>$('collected').textContent==='$24.00'&&$('monthTotal').textContent==='$24.00');
 await page.click('#listOrders');await page.locator('[data-action=edit]').nth(1).click();
 assert.equal(await page.inputValue('#buyer'),'Rae Moss');await page.fill('#reference','A2');await page.click('#commitOrder');await page.getByText('already used').waitFor();
 await page.fill('#reference','A9');await page.fill('#amount','30.50');await page.selectOption('#orderState','Delivered');await page.click('#commitOrder');
 await page.waitForFunction(()=>$('collected').textContent==='$30.50');
 await page.reload();await page.click('#manage');const row=page.locator('.record',{hasText:'A9'});await row.waitFor();
 await row.locator('[data-action=remove]').click();await page.check('#formBody input');await page.click('#commitOrder');await row.waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>projects[active].sales.length),1);assert.ok(!(await page.evaluate(()=>page(fields()))).includes('Kim Lo'))
});
test('a price in pounds stays in pounds, and changing the currency never relabels old orders',async t=>{
 const page=await visit(t),frame=await make(page,'Handmade mugs for £24 each called Slow Kiln');
 await frame.getByText('£24 each').first().waitFor();await page.click('.ptabs [data-panel=words]');assert.equal(await page.inputValue('#currency'),'GBP');assert.doesNotMatch(await page.textContent('#status'),/US dollars/);
 const add=async ref=>{await page.click('#manage');await page.click('#newOrder');await page.fill('#buyer','Kim');await page.fill('#address','kim@example.org');await page.fill('#reference',ref);const label=await page.textContent('#formBody label:has(#amount)');await page.click('#commitOrder');await page.locator('[data-action=paid]').first().click();await page.check('#formBody input');await page.click('#commitOrder');await page.click('#listOrders');return label};
 assert.match(await add('A1'),/GBP/);await page.waitForFunction(()=>$('collected').textContent==='£24.00');
 await page.click('#web');await page.selectOption('#currency','EUR');await frame.getByText('€24 each').first().waitFor();
 assert.match(await add('A2'),/EUR/);await page.waitForFunction(()=>$('collected').textContent==='€24.00');
 assert.match(await page.textContent('#collectedNote'),/1 in another currency not counted/);
 assert.match(await page.locator('.record',{hasText:'A1'}).textContent(),/£24\.00/)
});
test('a $50 order counts once it is paid, and not after its refund, and the CSV says the same',async t=>{
 const page=await visit(t);await make(page,'I teach guitar lessons for $50 called QA Guitar Studio');await page.click('#manage');await page.click('#newOrder');await page.fill('#buyer','=Test Buyer');await page.fill('#address','buyer@example.org');await page.fill('#reference','QA-1');assert.equal(await page.inputValue('#amount'),'50');await page.click('#commitOrder');
 const paid=v=>page.waitForFunction(v=>$('collected').textContent===v,v),row=page.locator('.record',{hasText:'QA-1'});await row.waitFor();await paid('$0.00');
 await row.locator('[data-action=paid]').click();await page.check('#formBody input');await page.click('#commitOrder');await paid('$50.00');await page.click('#listOrders');
 const csv=async()=>{const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/CSV/}).click()]);return readFile(await file.path(),'utf8')},text=await csv();assert.match(text,/QA-1/);assert.match(text,/50/);assert.match(text,/"'=Test Buyer"/,'a name never runs as a formula');
 await row.locator('[data-action=refund]').click();await page.check('#formBody input');await page.click('#commitOrder');await paid('$0.00');assert.match(await csv(),/Refunded/i);
 // The buyer is in the backup, and nowhere a visitor could read.
 assert.match(JSON.stringify(await backup(page)),/Test Buyer/);assert.ok(!(await page.evaluate(()=>page(fields())+JSON.stringify(weekPlan(fields())))).includes('Test Buyer'))
});
