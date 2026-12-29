import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {accessible,fits,idea,make,visit} from './helpers.mjs';
for(const [name,width,height] of [['desktop',1360,850],['phone',390,844]])test('one sentence becomes a page, '+name,async t=>{
 const page=await visit(t,{width,height});
 await page.locator('#welcome').waitFor();await accessible(page,'first screen');await fits(page);
 await page.click('#wGo');assert.match(await page.textContent('#wError'),/Tell us what you do or sell/);
 await page.fill('#wIdea',idea);
 await page.frameLocator('#wShow iframe >> nth=0').getByText('for apartment renters').first().waitFor();
 await page.click('#wGo');assert.equal(await page.locator('#wLooks button').count(),6);await fits(page);
 for(let i=0;i<6;i++)await page.frameLocator('#wLooks iframe >> nth='+i).locator('h1').waitFor({state:'attached'});
 await accessible(page,'looks');
 await page.locator('#wLooks button').nth(2).click();
 await page.getByText('Ember & Oak is ready').waitFor();await fits(page);
 await accessible(page,'board');await page.click('#web');
 const frame=page.frameLocator('#device iframe');
 await frame.getByRole('heading',{name:'Light one and stay in.'}).waitFor();await fits(page);
 await page.reload();await frame.getByRole('heading',{name:'Light one and stay in.'}).waitFor();
 assert.equal(await page.isVisible('#welcome'),false,'the first run shows once');
 assert.equal(await page.evaluate(()=>projects.length),1,'the sample is replaced')
});
test('typing updates the preview in place, clicking the page finds the field, undo works',async t=>{
 const page=await visit(t),frame=await make(page);
 await frame.locator('h1').waitFor();
 // The browser may nudge the scroll itself when a headline wraps to another line count. Off here, so only our own patching is measured.
 const same=await page.evaluate(()=>{const d=document.querySelector('#device iframe').contentDocument;d.documentElement.dataset.mark='1';d.documentElement.style.scrollBehavior='auto';d.documentElement.style.overflowAnchor='none';d.scrollingElement.scrollTop=300;return d.scrollingElement.scrollTop});
 await page.click('.ptabs [data-panel=words]');
 await page.fill('#headline','Three scents <b>at home</b>');
 await frame.locator('h1',{hasText:'Three scents <b>at home</b>'}).waitFor();
 assert.deepEqual(await page.evaluate(()=>{const d=document.querySelector('#device iframe').contentDocument;return [d.documentElement.dataset.mark,d.scrollingElement.scrollTop]}),['1',same]);
 await page.keyboard.press('Control+z');await frame.locator('h1',{hasText:'Light one'}).waitFor();
 await page.keyboard.press('Control+Shift+z');await frame.locator('h1',{hasText:'Three scents'}).waitFor();
 // The preview allows no scripts, so Playwright cannot retry inside it. Let the entrance finish before clicking.
 await page.waitForFunction(()=>{const a=document.querySelector('#device iframe').contentDocument.querySelector('.act');return getComputedStyle(a).animationName==='none'});
 await page.click('.ptabs [data-panel=design]');await frame.locator('.price').first().click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'price');
 await page.click('.ptabs [data-panel=design]');
 for(const name of ['Atelier','Poster','Grid','Nocturne','Market','Fieldbook']){await page.click('[data-look='+name+']');await frame.locator('body.'+name).waitFor()}
 await page.click('[data-scheme=Dusk]');assert.equal(await page.inputValue('#scheme'),'Dusk');
 await page.click('[data-scheme=Custom]');assert.equal(await page.inputValue('#paper'),'#f4ebe8','custom starts from the colors in use')
});
test('the board shows the whole launch, surprise me is one undo step, and its files download',async t=>{
 const page=await visit(t);await make(page,idea,0,false);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'board','the keyboard lands in the workspace');
 await page.getByText('Ember & Oak is ready').waitFor();
 await page.frameLocator('.t-phone iframe').locator('h1').waitFor();
 await page.waitForFunction(()=>[...document.querySelectorAll('.board canvas')].every(c=>c.getContext('2d').getImageData(540,540,1,1).data[3]===255));
 const before=await page.evaluate(()=>JSON.stringify(fields()));
 await page.click('#boardShuffle');await page.waitForFunction(b=>JSON.stringify(fields())!==b,before);
 await page.click('#undo');await page.waitForFunction(b=>JSON.stringify(fields())===b,before);
 const [logo]=await Promise.all([page.waitForEvent('download'),page.click('#logoSave')]);assert.equal(logo.suggestedFilename(),'ember-oak-logo.png');
 const [board]=await Promise.all([page.waitForEvent('download'),page.click('#boardSave')]);assert.equal(board.suggestedFilename(),'ember-oak-board.png');
 await page.click('.t-promo .over');await page.locator('#recordMovie').waitFor();
 await page.click('#board');await page.click('.t-phone .over');await page.locator('#device.phone').waitFor()
});
test('a photo gives the first look its colors, and the button gives them to any look',async t=>{
 const page=await visit(t);
 const photo=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d');x.fillStyle='#e8e4dc';x.fillRect(0,0,200,200);x.fillStyle='#1f7a4d';x.fillRect(50,50,100,100);return c.toDataURL('image/png').split(',')[1]});
 await page.setInputFiles('#wPhotos',{name:'a.png',mimeType:'image/png',buffer:Buffer.from(photo,'base64')});await page.getByText('1 photo added').waitFor();
 await make(page);assert.equal(await page.inputValue('#scheme'),'Custom');
 const green=async()=>{const [r,g,b]=(await page.inputValue('#accent')).match(/[0-9a-f]{2}/g).map(x=>parseInt(x,16));return g>r&&g>b};
 assert.ok(await green());
 await page.click('[data-look=Nocturne]');assert.notEqual(await page.inputValue('#scheme'),'Custom');
 await page.click('#photoColors');await page.getByText('Colors taken from your photo').waitFor();assert.ok(await green());assert.equal(await page.inputValue('#scheme'),'Custom')
});
test('the preview runs no script, even in a frame that allows them',async t=>{
 // Each blocked script is reported in the console, which is the point here.
 const page=await visit(t,{allow:/Content.Security.Policy|content security policy|blocked|Refused/i});await make(page);
 const ran=await page.evaluate(()=>new Promise(done=>{const f=document.createElement('iframe');f.sandbox='allow-same-origin allow-scripts';f.srcdoc='<body><script>parent.hacked=1</script><img src="data:," onerror="parent.hacked=1">';f.onload=()=>setTimeout(()=>done(window.hacked),300);document.body.append(f)}));
 assert.equal(ran,undefined)
});
test('one sentence with three products lists them all, and each can have its own link',async t=>{
 const page=await visit(t);await page.fill('#wIdea','Handmade mugs for £24, bowls for £30 and plates for £18 called Slow Kiln');await page.click('#wGo');
 await page.locator('#wLooks button').first().waitFor();assert.doesNotMatch(await page.textContent('#status'),/US dollars/);
 await page.locator('#wLooks button').first().click();await page.click('#web');const frame=page.frameLocator('#stage iframe'),rows=frame.locator('.also li');
 await rows.nth(1).waitFor();assert.deepEqual(await rows.allTextContents(),['Bowls£30','Plates£18']);
 await page.click('.ptabs [data-panel=words]');await page.fill('#others','Bowls: 30 https://example.org/bowls\nPlates: 18');
 const order=frame.getByRole('link',{name:'Order Bowls'});await order.waitFor();assert.equal(await order.getAttribute('href'),'https://example.org/bowls');
 await accessible(page,'more for sale');await page.reload();await order.waitFor();
 // More than one product also brings a price list to print. Without them it is gone again.
 await page.click('#ads');const paper=page.locator('canvas[data-paper=menu]');await paper.waitFor();await page.waitForFunction(()=>document.querySelector('canvas[data-paper=menu]').width===1748);
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-print=all]')]);assert.ok((await readFile(await file.path())).toString('latin1').includes('/Count 7/'));
 await page.click('.ptabs [data-panel=words]');await page.fill('#others','');await paper.waitFor({state:'detached'})
});
test('a product photo stays with its product when lines move, change or go',async t=>{
 const page=await visit(t);await page.fill('#wIdea','Handmade mugs for £24, bowls for £30 and plates for £18 called Slow Kiln');await page.click('#wGo');
 await page.locator('#wLooks button').first().click();await page.click('#web');await page.click('.ptabs [data-panel=words]');
 const frame=page.frameLocator('#stage iframe'),pic=async color=>Buffer.from((await page.evaluate(color=>{const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,300,200);return c.toDataURL('image/png')},color)).split(',')[1],'base64');
 const add=async(name,color)=>{const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.getByRole('button',{name:'Add a photo of '+name}).click()]);await chooser.setFiles({name:'a.png',mimeType:'image/png',buffer:await pic(color)});await page.getByRole('button',{name:'Remove photo of '+name}).waitFor()};
 await add('Plates','#ff0000');await frame.locator('.also li img').waitFor();assert.equal(await frame.locator('.also .cards').count(),0);
 await add('Bowls','#0000ff');await frame.locator('.also .cards li img').nth(1).waitFor();await accessible(page,'product photos');
 // Which color each product shows on the page.
 const shows=()=>page.evaluate(async()=>{const out={},doc=new DOMParser().parseFromString(page(fields()),'text/html');for(const li of doc.querySelectorAll('.also li')){const src=li.querySelector('img')?.src;if(!src){out[li.querySelector('h3').textContent]='';continue}const i=await loadPicture(src),c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(i,0,0,1,1);const [r,,b]=x.getImageData(0,0,1,1).data;out[li.querySelector('h3').textContent]=r>b?'red':'blue'}return out});
 assert.deepEqual(await shows(),{Bowls:'blue',Plates:'red'});
 await page.fill('#others','Plates: 18\nBowls: 30');await page.waitForFunction(()=>listed[0]==='Plates');assert.deepEqual(await shows(),{Plates:'red',Bowls:'blue'});
 await page.fill('#others','Dinner plates: 20\nBowls: 30');await page.waitForFunction(()=>listed[0]==='Dinner plates');assert.deepEqual(await shows(),{'Dinner plates':'red',Bowls:'blue'});
 await page.fill('#others','Vases: 40\nDinner plates: 20\nBowls: 30');await page.waitForFunction(()=>listed.length===3);assert.deepEqual(await shows(),{Vases:'','Dinner plates':'red',Bowls:'blue'});
 await page.waitForFunction(()=>!localStorage.press2.includes('data:image')&&localStorage.press2.includes('Vases'));await page.reload();await frame.locator('.also li img').nth(1).waitFor();assert.deepEqual(await shows(),{Vases:'','Dinner plates':'red',Bowls:'blue'});
 await page.click('.ptabs [data-panel=words]');await page.getByRole('button',{name:'Remove photo of Bowls'}).click();await page.getByRole('button',{name:'Add a photo of Bowls'}).waitFor();assert.deepEqual(await shows(),{Vases:'','Dinner plates':'red',Bowls:''});
 await page.fill('#others','Bowls: 30');await page.waitForFunction(()=>listed.length===1);assert.ok(!(await page.evaluate(()=>page(fields()))).includes('loading=lazy'),'the photo of a removed product is not exported')
});
test('a page in another language works from the switch to the order email',async t=>{
 const page=await visit(t);await make(page,'Handmade mugs for \u20ac24 each called Horno Lento, bowls for \u20ac30, hola@horno.example');await page.click('#web');await page.evaluate(()=>openPanel('words'));await page.selectOption('#language','es');
 const view=page.frameLocator('#device iframe');await view.getByText('Tu pedido').waitFor();assert.equal(await view.locator('html').getAttribute('lang'),'es');
 const html=await page.evaluate(()=>window.page(fields())),shop=await page.context().newPage();await shop.setContent(html);const order=shop.locator('#order');
 await order.locator('li button').nth(1).click();await order.locator('li button').nth(3).click();assert.match(await order.locator('.sum').textContent(),/^Total sin envío: 54\s€$/);await order.locator('[data-part=name]').fill('Ana');
 const mail=new URL(await order.locator('[data-part=send]').getAttribute('href'));assert.equal(mail.searchParams.get('subject'),'Pedido para Horno Lento');assert.match(mail.searchParams.get('body'),/Me gustaría pedir:[\s\S]*Total sin envío: 54\s€[\s\S]*Nombre: Ana/);
 const read=await page.evaluate(t=>readEmail(t),mail.searchParams.get('body'));assert.deepEqual([read.total,read.name,read.items.length],['54','Ana',2]);
 await page.reload();assert.equal(await page.inputValue('#language'),'es')
});
test('a Spanish sentence makes a Spanish shop, and switching the language moves our headline but not theirs',async t=>{
 const page=await visit(t,{width:390,height:844});await fits(page);await page.fill('#wIdea','Vendo velas de soja por 24 \u20ac cada una, llamadas Casa Lumbre. Incluyen tres aromas y una caja.');await page.click('#wGo');
 await page.frameLocator('#wLooks iframe >> nth=0').getByText('Enciende una y quédate en casa.').first().waitFor({state:'attached'});await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});
 assert.equal(await page.inputValue('#language'),'es');await page.evaluate(()=>openPanel('words'));await page.selectOption('#language','fr');assert.equal(await page.inputValue('#headline'),'Allumez-en une et restez chez vous.');
 await page.fill('#headline','Mis velas');await page.selectOption('#language','de');assert.equal(await page.inputValue('#headline'),'Mis velas')
});
test('a sale shows everywhere, and a page that is already online ends it by itself',async t=>{
 const page=await visit(t);await make(page,'I make mugs and sell them for £24 each called Kiln, bowls for £30. Email hello@kiln.example');await page.evaluate(()=>openPanel('words'));
 await page.fill('#sale','30');await page.locator('#saleNote',{hasText:'lower than £24'}).waitFor();await page.fill('#sale','20');await page.fill('#saleEnds','2099-01-05');await page.locator('#saleNote',{hasText:'After 5 January the page goes back to £24 each'}).waitFor();
 await page.click('#web');await page.frameLocator('#device iframe').locator('.hero .was').first().waitFor();await accessible(page,'sale');
 const looks=await page.evaluate(()=>Object.keys(designs).map(template=>globalThis.page({...fields(),template,scheme:Object.keys(designs[template].sets)[0]})));
 for(const [when,price,total,left] of [['2099-01-05T23:59:00','£20 each','£20',true],['2099-01-06T00:00:30','£24 each','£24',false]]){
 const buyer=await page.context().browser().newContext(),shop=await buyer.newPage(),wrong=[];shop.on('pageerror',e=>wrong.push(e.message));await shop.clock.setFixedTime(new Date(when));
 for(const [i,html] of looks.entries()){await shop.goto('about:blank');await shop.setContent(html);assert.deepEqual([...new Set(await shop.locator('[data-full]').allTextContents())],[price]);assert.equal(await shop.locator('.saleBar').count()>0,left);if(!i){await shop.locator('.order li button').nth(1).click();assert.equal(await shop.textContent('[data-part=sum]'),'Total before delivery: '+total);await accessible(shop,when)}}
 assert.deepEqual(wrong,[]);await buyer.close()
 }
 await page.click('#saleOff');assert.equal(await page.inputValue('#sale'),'');await page.frameLocator('#device iframe').locator('.was').first().waitFor({state:'detached'})
});
test('buyers pick a size for each piece, and the order waits until all are picked',async t=>{
 const page=await visit(t);const frame=await make(page,'I knit scarves and sell them for £40 each called Loom. Email hello@loom.example');await page.evaluate(()=>openPanel('words'));
 await page.fill('#choices','Small, Large');await page.locator('#choicesNote',{hasText:'needs a name'}).waitFor();await page.fill('#choices','Size: Short, Long +7.50\nColor: Navy, Cream');await frame.locator('.opts li').nth(3).waitFor();await accessible(page,'choices');
 const html=await page.evaluate(()=>globalThis.page({...fields(),sale:'30',saleEnds:'2099-01-05'})),buyer=await page.context().browser().newContext({viewport:{width:390,height:800},reducedMotion:'reduce'}),shop=await buyer.newPage();
 await shop.setContent(html);await fits(shop);const add=shop.locator('.order li button').nth(1),menu=shop.locator('.picks select'),sum=async()=>shop.textContent('[data-part=sum]');
 await add.click();await add.click();assert.equal(await menu.count(),4);await menu.nth(0).selectOption({index:2});await menu.nth(1).selectOption({index:1});assert.equal(await sum(),'Total so far: £67.50','a size still open could cost more');assert.doesNotMatch(decodeURIComponent(await shop.getAttribute('[data-part=send]','href')),/Total/);
 await shop.click('[data-part=send]');assert.equal(await shop.textContent('[data-part=need]'),'Pick an option for each one first.');assert.ok(await menu.nth(2).evaluate(e=>e===document.activeElement));await accessible(shop,'missing choice');
 await menu.nth(2).selectOption({index:1});await menu.nth(3).selectOption({index:2});assert.equal(await shop.textContent('[data-part=need]'),'');
 assert.match(decodeURIComponent(await shop.getAttribute('[data-part=send]','href')).replaceAll('\r',''),/2 x Scarves, £30 each\n {2}- Long \+£7\.50, Navy\n {2}- Short, Cream\n\nTotal before delivery: £67\.50/);
 await shop.locator('.order li button').first().click();assert.equal(await menu.count(),2);assert.equal(await sum(),'Total before delivery: £37.50');
 // The day after the sale the choices are still there, at the full price.
 await shop.clock.setFixedTime(new Date('2099-01-06T09:00:00'));await shop.goto('about:blank');await shop.setContent(html);await add.click();await menu.nth(0).selectOption({index:2});assert.equal(await sum(),'Total before delivery: £47.50');await buyer.close()
});
test('sale prices and choices can be read in every color set',async t=>{
 const page=await visit(t);await make(page,'I knit scarves and sell them for £40 each called Loom, hats for £20. Email hello@loom.example');
 const all=await page.evaluate(()=>Object.entries(designs).flatMap(([template,x])=>Object.keys(x.sets).map(scheme=>[template+' '+scheme,globalThis.page({...fields(),template,scheme,sale:'30',saleEnds:'2099-01-05',choices:'Size: Short, Long +7.50\nColor: Navy, Cream'})])));assert.equal(all.length,24);
 const buyer=await page.context().browser().newContext({viewport:{width:390,height:800},reducedMotion:'reduce'});
 await Promise.all([0,1,2,3].map(async n=>{const shop=await buyer.newPage();for(const [name,html] of all.filter((_,i)=>i%4===n)){await shop.goto('about:blank');await shop.setContent(html);await shop.locator('.order li button').nth(1).click();await fits(shop);await accessible(shop,name)}}));await buyer.close()
});
test('one sentence with sizes, colors and a sale makes a page with all of them',async t=>{
 const page=await visit(t,{width:390,height:844}),frame=await make(page,'I print t-shirts in small, medium and large, in navy and cream, for $25, on sale for $20 until March 3 2099, called Inkwell. Email hello@ink.example');
 await frame.locator('.opts li').nth(4).waitFor();assert.deepEqual((await frame.locator('.opts li').allTextContents()),['Small','Medium','Large','Navy','Cream']);assert.equal(await frame.locator('.was').first().textContent(),'Normal price: $25');
 assert.deepEqual([await page.inputValue('#sale'),await page.inputValue('#saleEnds'),await page.inputValue('#price')],['20','2099-03-03','25'])
});
test('the page below the first screen is drawn, fits a phone, and can be turned off and on',async t=>{
 const page=await visit(t),frame=await make(page,'I make soy candles in amber, fig and cedar for $24 called Ember & Oak. Email hi@ember.example');
 await frame.locator('.tiles svg').nth(2).waitFor();await frame.getByRole('heading',{name:'How to order'}).waitFor();await page.click('.ptabs [data-panel=design]');await page.selectOption('#extras','None');await frame.locator('.band').waitFor({state:'detached'});assert.equal(await frame.locator('.opts li').count(),3);await page.click('#undo');await frame.locator('.band').waitFor();
 const buyer=await page.context().browser().newContext({viewport:{width:390,height:800},reducedMotion:'reduce'}),shop=await buyer.newPage();
 for(const look of ['Atelier','Poster','Grid','Nocturne','Market','Fieldbook']){await shop.setContent(await page.evaluate(look=>globalThis.page({...fields(),template:look,scheme:''}),look));await shop.locator('.peek svg').waitFor();await fits(shop);await accessible(shop,look+' with extras')}
 await buyer.close()
});
test('a shop with photos can give each scent its own, which follows a new name',async t=>{
 const page=await visit(t),frame=await make(page,'I make soy candles in amber and fig for $24 called Ember & Oak. Email hi@ember.example');
 const files=(await page.evaluate(()=>['#7a4a2a','#4a2b3c'].map(color=>{const c=document.createElement('canvas');c.width=300;c.height=400;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,300,400);return c.toDataURL('image/png').split(',')[1]}))).map((b,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(b,'base64')}));
 await page.click('.ptabs [data-panel=design]');await page.setInputFiles('#uploadPhoto',files[0]);await frame.locator('.peek.pic img').waitFor();assert.equal(await frame.locator('.tiles').count(),0);
 await page.click('.ptabs [data-panel=words]');await page.getByText('Add a photo for every scent').waitFor();
 for(const [i,name] of ['Amber','Fig'].entries()){const [pick]=await Promise.all([page.waitForEvent('filechooser'),page.getByRole('button',{name:'Add a photo of '+name}).click()]);await pick.setFiles(files[i]);await page.getByRole('button',{name:'Remove photo of '+name}).waitFor()}
 await frame.locator('.tiles img').nth(1).waitFor();const fig=await frame.locator('.tiles li',{hasText:'Fig'}).locator('img').getAttribute('src');
 await page.fill('#choices','Scent: Amber, Wild fig');await frame.locator('.tiles li',{hasText:'Wild fig'}).waitFor();assert.equal(await frame.locator('.tiles li',{hasText:'Wild fig'}).locator('img').getAttribute('src'),fig);
 // No button may touch the edge of the last section.
 assert.ok(await frame.locator('.close').evaluate(s=>s.getBoundingClientRect().bottom-s.querySelector('.buy').getBoundingClientRect().bottom)>40)
});
test('a buyer taps the scents they want and they land in the order',async t=>{
 const page=await visit(t);await make(page,'I make soy candles in amber, fig and cedar for $24 called Ember & Oak. Email hi@ember.example');
 const buyer=await page.context().browser().newContext({viewport:{width:390,height:800},reducedMotion:'reduce'}),shop=await buyer.newPage(),plain=html=>shop.setContent(html);
 await plain(await page.evaluate(()=>globalThis.page({...fields(),choices:'Size: Small, Large +5\nScent: Amber, Fig, Cedar'})));
 const fig=shop.getByRole('button',{name:'Add Fig to your order'}),send=async()=>decodeURIComponent(await shop.locator('[data-part=send]').getAttribute('href'));
 await fig.click();await fig.click();await shop.getByRole('button',{name:'Add Cedar to your order'}).click();assert.equal(await fig.locator('em').textContent(),'2');assert.equal(await shop.locator('#order output').first().textContent(),'3');
 assert.deepEqual(await shop.getByLabel(/^Scent/).evaluateAll(all=>all.map(x=>x.value)),['Fig','Fig','Cedar']);
 await shop.getByLabel('Size, Soy candles 1').selectOption('Large +$5');assert.match(await send(),/3 x Soy candles[^]*Large \+\$5, Fig/);assert.doesNotMatch(await send(),/Total/);assert.equal(await shop.textContent('[data-part=sum]'),'Total so far: $77');
 for(const n of [2,3])await shop.getByLabel('Size, Soy candles '+n).selectOption('Small');assert.match(await send(),/3 x Soy candles[^]*Large \+\$5, Fig[^]*Total before delivery: \$77/);
 // An amount added with the plus button waits for its scent, and the next tap fills it.
 await shop.getByRole('button',{name:'One more: Soy candles'}).click();await shop.getByRole('button',{name:'Add Amber to your order'}).click();assert.equal(await shop.locator('#order output').first().textContent(),'4');
 for(const look of ['Atelier','Poster','Grid','Nocturne','Market','Fieldbook'])for(const width of [390,1100]){await shop.setViewportSize({width,height:800});await plain(await page.evaluate(look=>globalThis.page({...fields(),template:look,scheme:''}),look));await shop.locator('.tiles button').first().click();await shop.locator('.both .how').waitFor();await fits(shop);await accessible(shop,look+' order at '+width)}
 await buyer.close()
});
test('the sample phones on the first screen fit and stay clear of the button above them',async t=>{
 const page=await visit(t);for(const width of [900,1100,1360,1700]){
 await page.setViewportSize({width,height:850});await page.locator('#wShow iframe').nth(2).waitFor();const [button,sentence,...cards]=await page.evaluate(()=>[$('skipWelcome'),document.querySelector('.askBox'),...document.querySelectorAll('#wShow div')].map(x=>{const {left,right,top,bottom}=x.getBoundingClientRect();return {left,right,top,bottom}}));
 for(const card of cards){assert.ok(card.right<=width,'cut off at '+width);for(const other of [button,sentence])assert.ok(card.left>=other.right||card.right<=other.left||card.top>=other.bottom||card.bottom<=other.top,'covered at '+width)}
 }
});
test('on a phone every new page shows the whole product before any scrolling',async t=>{
 const page=await visit(t),pages=await page.evaluate(()=>{const d={...defaults,...starter('I make soy candles in amber, fig and cedar for $24 called Ember & Oak. Email hi@ember.example')};return Object.keys(designs).map(template=>[template,page({...d,template,scheme:''})])});
 const phone=await (await page.context().browser().newContext({viewport:{width:390,height:700},reducedMotion:'reduce'})).newPage();t.after(()=>phone.context().close());
 for(const [name,html] of pages){await phone.setContent(html);const [product,bar]=await phone.evaluate(()=>[document.querySelector('.hero .lpObj').getBoundingClientRect().bottom,document.querySelector('.bar').getBoundingClientRect().top]);assert.ok(product<=bar,name+' hides the product: '+product+' of '+bar)}
});
test('on a phone the promo comes before its settings, plays when tapped, and Edit leaves the order button free',async t=>{
 const page=await visit(t,{width:390,height:844});await make(page,idea+' Email hi@ember.example',0,false);await page.click('#motion');await page.waitForFunction(()=>!document.querySelector('#playMovie').disabled);
 const [movie,options]=await page.evaluate(()=>[document.querySelector('.movie').getBoundingClientRect().bottom,$('promoOptions').getBoundingClientRect().top]);assert.ok(movie<=options);
 await page.click('.movie');assert.equal(await page.textContent('#playMovie'),'Pause');await page.click('.movie');assert.equal(await page.textContent('#playMovie'),'Play');
 await page.click('#web');const edit=await page.locator('#openSheet').boundingBox(),order=await page.frameLocator('#device iframe').locator('.bar .buy').boundingBox();assert.ok(edit.y+edit.height<=order.y||edit.y>=order.y+order.height);
});
test('the last section of a Grid page reaches the same right edge as the rest',async t=>{
 const page=await visit(t),html=await page.evaluate(()=>page({...defaults,...starter('Dog walking at $18 per visit called Second Lap. Includes fresh water and a photo update. Email hi@lap.example'),template:'Grid',scheme:''}));
 const shop=await page.context().newPage();await shop.setContent(html);const [button,list]=await shop.evaluate(()=>['.close .buy','.inc ul'].map(s=>document.querySelector(s).getBoundingClientRect().right));assert.ok(Math.abs(button-list)<2,button+' and '+list);
});
