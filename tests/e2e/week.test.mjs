import test from 'node:test';
import assert from 'node:assert/strict';
import {accessible,make,visit} from './helpers.mjs';
test('adding the page address finishes the checklist step and changes the printed code',async t=>{
 const page=await visit(t);await make(page);await page.click('#plan');const step=page.locator('.task',{hasText:'The page is online'});await step.getByRole('button',{name:'Add'}).click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'site');const before=await page.evaluate(()=>JSON.stringify(copy(fields())));
 await page.fill('#site','https://ember.example/');await page.waitForFunction(()=>projects[active].site==='https://ember.example/');assert.notEqual(await page.evaluate(()=>JSON.stringify(copy(fields()))),before);
 await page.click('#ads');await page.getByText('The code opens your page.').waitFor();await accessible(page,'page address');
 await page.click('#plan');await page.locator('.task.ok',{hasText:'The page is online'}).waitFor()
});
test('the launch week shows seven pictures, remembers what is posted and downloads whole',async t=>{
 const page=await visit(t);await page.fill('#wIdea','Handmade mugs for £24, bowls for £30 and plates for £18 called Slow Kiln');await page.click('#wGo');await page.locator('#wLooks button').first().click();
 await page.click('#plan');const drawn=()=>page.waitForFunction(()=>[...document.querySelectorAll('#weekDays canvas')].filter(c=>c.drawn&&c.getContext('2d').getImageData(500,500,1,1).data[3]===255).length===7);await drawn();await accessible(page,'launch week');
 await page.fill('#week','2027-01-04');await page.locator('.day small',{hasText:'Day 1'}).filter({hasText:'Monday'}).waitFor();
 await page.locator('.day').nth(1).getByLabel('Posted').check();await page.getByText('1 of 7 posted.').waitFor();await drawn();await page.waitForFunction(()=>localStorage.press2.includes('"posted":"2"'));
 await page.reload();await page.click('#plan');await page.getByText('1 of 7 posted.').waitFor();assert.equal(await page.inputValue('#week'),'2027-01-04');
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('#weekSave')]);assert.equal(file.suggestedFilename(),'slow-kiln-launch-week.zip');
 const chunks=[];for await(const x of await file.createReadStream())chunks.push(x);const text=Buffer.concat(chunks).toString('latin1');for(const n of ['day-1-say-hello/post.png','day-7-remind-them/story.png','day-7-remind-them/words.txt','reminders.ics'])assert.ok(text.includes(n),n)
});
test('ads can be about any product, and a season dresses page, ads and the exported promo',async t=>{
 const page=await visit(t);await page.fill('#wIdea','Handmade mugs for £24, bowls for £30 and plates for £18 called Slow Kiln');await page.click('#wGo');await page.locator('#wLooks button').first().click();await page.click('#ads');
 const shot=id=>page.evaluate(id=>document.querySelector('canvas[data-scene='+id+']').toDataURL(),id),ready=id=>page.waitForFunction(id=>document.querySelector('canvas[data-scene='+id+']')?.getContext('2d').getImageData(500,500,1,1).data[3]===255,id);
 await ready('range');await ready('split');const main=await shot('split');await page.selectOption('#adPick','Bowls');await ready('split');await page.waitForFunction(was=>document.querySelector('canvas[data-scene=split]').toDataURL()!==was,main);assert.equal(await page.locator('canvas[data-scene=range]').count(),0);
 const [file]=await Promise.all([page.waitForEvent('download'),page.locator('[data-save=split]').click()]);assert.equal(file.suggestedFilename(),'slow-kiln-bowls-square-split.png');await accessible(page,'ads about a product');
 await page.selectOption('#adPick','');await ready('range');const plain=await shot('split');
 await page.click('.ptabs [data-panel=design]');await page.selectOption('#season','valentine');await page.waitForFunction(was=>{const c=document.querySelector('canvas[data-scene=split]');return c.getContext('2d').getImageData(500,500,1,1).data[3]===255&&c.toDataURL()!==was},plain);
 await page.click('#web');const frame=page.frameLocator('#stage iframe');await frame.getByText('Happy Valentine’s Day from Slow Kiln').waitFor();await accessible(page,'a season');
 // The exported promo draws the garland with nothing from outside its own file.
 const html=await page.evaluate(()=>studioMovie(adModel(fields()),fields())),alone=await page.context().browser().newContext({offline:true}),promo=await alone.newPage(),errors=[];promo.on('pageerror',e=>errors.push(e.message));await promo.setContent(html);await promo.waitForFunction(()=>document.querySelector('canvas').getContext('2d').getImageData(500,500,1,1).data[3]===255);assert.deepEqual(errors,[]);await alone.close();
 await page.selectOption('#season','');await frame.getByText('Happy Valentine’s Day').waitFor({state:'detached'})
});
test('buyers put several things in one email order, and the page still works without scripts',async t=>{
 const page=await visit(t);await page.fill('#wIdea','Handmade mugs for £24, bowls for £30 and plates for £18 called Slow Kiln');await page.click('#wGo');await page.locator('#wLooks button').first().click();await page.click('#web');
 await page.click('.ptabs [data-panel=selling]');await page.fill('#email','hi@kiln.example');await page.click('.ptabs [data-panel=words]');await page.fill('#quotes','Best mug I own. - Ana');await page.fill('#social','https://instagram.com/slowkiln');
 await page.frameLocator('#stage iframe').getByText('Kind words').waitFor();assert.equal(await page.frameLocator('#stage iframe').locator('.hero .copy').evaluate(e=>getComputedStyle(e).textDecorationLine),'none');await accessible(page,'preview with an order form');
 const html=await page.evaluate(()=>window.page(fields())),browser=page.context().browser(),open=async options=>{const c=await browser.newContext({offline:true,viewport:{width:390,height:800},...options}),p=await c.newPage();await p.setContent(html);return p};
 const shop=await open({}),errors=[];shop.on('pageerror',e=>errors.push(e.message));
 // Other sections fade in while they scroll into view. A form someone is using must not.
 assert.equal(await shop.evaluate(()=>{const f=document.querySelector('#order .form');scrollTo({top:f.getBoundingClientRect().top+scrollY-innerHeight+f.offsetHeight*.2,behavior:'instant'});return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(getComputedStyle(f).opacity))))}),'1');
 // The motion is checked. From here on it stands still: a slow machine that draws in software may never finish a frame to click in.
 await shop.emulateMedia({reducedMotion:'reduce'});await shop.getByRole('link',{name:'Add Bowls to your order'}).click();await shop.getByRole('button',{name:'One more: Bowls'}).click();await shop.getByRole('button',{name:'One more: Handmade mugs'}).click();await shop.getByRole('button',{name:'One more: Plates'}).click();await shop.getByRole('button',{name:'One less: Plates'}).click();
 await shop.getByText('Total before delivery: £84').waitFor();await shop.getByLabel('Your name').fill('Ana & Co');await shop.getByLabel('Anything we should know?').fill('Blue, please');
 const mail=new URL(await shop.getByRole('link',{name:'Email this order'}).getAttribute('href'));assert.equal(mail.pathname,'hi@kiln.example');assert.equal(mail.searchParams.get('body').replaceAll('\r',''),'Hello,\n\nI would like to order:\n1 x Handmade mugs, £24\n2 x Bowls, £30\n\nTotal before delivery: £84\n\nName: Ana & Co\nNote: Blue, please');
 // Sections that fade in with the scroll are measured as they look once in view, wherever the page happened to stop.
 await accessible(shop,'order form');assert.deepEqual(errors,[]);await shop.context().close();
 // The seller pastes that email and has the order.
 await page.click('#manage');await page.click('#newOrder');await page.fill('#pasted','From: ana@example.org\n'+mail.searchParams.get('body'));await page.getByText('Check it before you save.').waitFor();await accessible(page,'a pasted order');
 assert.deepEqual(await page.evaluate(()=>['buyer','address','product','amount'].map(k=>$(k).value)),['Ana & Co','ana@example.org','1 x Handmade mugs, 2 x Bowls','84']);
 await page.fill('#reference','INV-1');await page.click('#commitOrder');await page.getByText('1 x Handmade mugs, 2 x Bowls').waitFor();await page.click('#newOrder');assert.equal(await page.inputValue('#reference'),'INV-2');await page.click('#closeBox');
 const plain=await open({javaScriptEnabled:false});assert.equal(await plain.locator('#order').isVisible(),false);assert.match(await plain.getByRole('link',{name:'Ask about Bowls'}).getAttribute('href'),/^mailto:hi@kiln\.example/);await plain.context().close()
});
test('a paid order prints a receipt, a packing slip and a thank you card',async t=>{
 const page=await visit(t);await make(page);await page.click('#manage');await page.click('#newOrder');
 await page.fill('#buyer','Ana Ferreira');await page.fill('#address','ana@example.org');await page.fill('#reference','INV-7');await page.click('#commitOrder');assert.equal(await page.getByRole('button',{name:'Print papers'}).count(),0);
 await page.getByRole('button',{name:'Mark paid'}).click();await page.locator('#formBody input[type=checkbox]').check();await page.click('#commitOrder');
 const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Print papers'}).click()]);assert.equal(file.suggestedFilename(),'order-inv-7.pdf');
 const chunks=[];for await(const x of await file.createReadStream())chunks.push(x);const pdf=Buffer.concat(chunks).toString('latin1');assert.ok(pdf.startsWith('%PDF')&&pdf.includes('/Count 3'));await accessible(page,'orders with papers')
});
