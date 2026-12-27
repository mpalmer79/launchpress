// The launch guide from the first page to the download, the way a visitor uses it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {accessible,fits,visit} from './helpers.mjs';
const at=(page,n)=>page.waitForFunction(n=>launch.dataset.step===String(n)&&!launchStarting,n),next=async(page,n)=>{await page.click('#lNext');await at(page,n)};
const shop=page=>page.frameLocator('#lDevice iframe'),score=page=>page.evaluate(()=>readiness(fields()).score);
const png=(page,color)=>page.evaluate(color=>{const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,300,200);return c.toDataURL('image/png').split(',')[1]},color).then(s=>({name:'a.png',mimeType:'image/png',buffer:Buffer.from(s,'base64')}));
const scratch=async page=>{await page.click('#startLaunch');await page.click('[data-scratch]');await at(page,1)};
test('a visitor without an account goes from an idea to a finished shop in five steps',async t=>{
 const calls=[],page=await visit(t);page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api'))calls.push(r.url())});
 await page.getByRole('heading',{name:'From idea to launch-ready.'}).waitFor();await page.getByRole('button',{name:'Start My Launch'}).first().click();
 await page.getByRole('heading',{name:'Let’s turn your idea into a business.'}).waitFor();await page.click('[data-scratch]');await at(page,1);
 // Something real to look at before a word is typed, marked as borrowed.
 await shop(page).locator('#more .cards img').first().waitFor();await page.getByText('Sample products and words, until you add yours.').waitFor();
 await page.click('#lNext');await page.getByText('Give your business a name.').waitFor();await at(page,1);assert.equal(await page.evaluate(()=>document.activeElement.id),'l-brand');
 await page.fill('#l-brand','Kiln & Co');await page.click('[data-value=craft]');await page.click('[data-set=sells][data-value=physical]');await page.fill('#l-who','slow mornings');await page.fill('#l-about','I throw mugs in a shed behind the house.');await page.click('[data-value=maker]');
 await shop(page).locator('header .brand').getByText('Kiln & Co').waitFor();await next(page,2);
 // Branding shows in the preview.
 await page.click('[data-style=luxury]');await shop(page).locator('body.Nocturne').waitFor();await page.click('[data-style=playful]');await shop(page).locator('body.Market').waitFor();
 await page.click('[data-type=Atelier]');await page.waitForFunction(()=>getComputedStyle(launchFrame.contentDocument.querySelector('h1')).fontFamily.includes('Instrument Serif'));
 for(const [id,color] of [['lPrimary','#0f5a8c'],['lSecond','#ffcc00']])await page.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},color);
 await page.waitForFunction(()=>getComputedStyle(launchFrame.contentDocument.querySelector('.badge')).backgroundColor==='rgb(15, 90, 140)');assert.equal(await page.evaluate(()=>look(fields()).pop),'#ffcc00');
 await page.click('[data-value=warm]');await page.locator('[data-for=headline]').first().click();await page.fill('#l-headline','Mugs for slow mornings');await shop(page).getByRole('heading',{name:'Mugs for slow mornings'}).waitFor();
 await page.setInputFiles('#lUpload',await png(page,'#446688'));await page.waitForFunction(()=>fields().media==='custom'&&!sampleNameOf(fields().picture));await next(page,3);
 // Products: add, refuse what cannot work, edit, copy, feature, remove.
 await page.click('#lNext');await page.getByText('Add one product first.').waitFor();await page.click('[data-product=add]');await page.click('[data-product=save]');await page.getByText('Give the product a name.').waitFor();
 await page.fill('#p-name','Morning mug');await page.fill('#p-price','abc');await page.click('[data-product=save]');await page.getByText('Enter a price such as 24').waitFor();await page.fill('#p-price','32');await page.selectOption('#p-unit','each');await page.fill('#p-description','Fits your whole hand.');
 await shop(page).locator('#more').getByText('Morning mug').first().waitFor();await page.setInputFiles('#pUpload',await png(page,'#884422'));await page.waitForFunction(()=>productForm.draft.photo);await page.fill('#p-included','Stoneware\nGlaze');await page.click('[data-product=save]');
 await page.click('[data-product=add]');await page.fill('#p-name','morning MUG');await page.click('[data-product=save]');await page.getByText('already have a product with this name').waitFor();await page.fill('#p-name','Glaze guide');await page.fill('#p-price','9');await page.fill('#p-description','A short guide.');await page.click('[data-kind=digital]');await page.setInputFiles('#pUpload',await png(page,'#228844'));await page.waitForFunction(()=>productForm.draft.photo);await page.click('[data-product=save]');
 await shop(page).locator('#more .kind').getByText('Digital download').first().waitFor();
 await page.getByRole('button',{name:'Duplicate Glaze guide'}).click();assert.deepEqual(await page.evaluate(()=>products(fields()).map(p=>p.name)),['Morning mug','Glaze guide','Glaze guide copy']);
 await page.getByRole('button',{name:'Remove Glaze guide copy'}).click();await page.waitForFunction(()=>products(fields()).length===2);await page.click('#lUndo');await page.waitForFunction(()=>products(fields()).length===3);await page.getByRole('button',{name:'Remove Glaze guide copy'}).click();
 await page.getByRole('button',{name:'Edit Glaze guide'}).click();await page.fill('#p-price','11');await page.click('[data-product=save]');await shop(page).locator('#more').getByText('$11').first().waitFor();await next(page,4);
 // The storefront.
 await page.fill('#l-email','nope');await page.click('#lNext');await page.getByText('such as hello@example.com').waitFor();await page.fill('#l-email','hi@kiln.example');await page.fill('#l-subhead','Thrown and glazed by hand.');await page.locator('[data-for=callout]').first().click();await page.locator('[data-for=delivery]').first().click();await page.locator('[data-for=policy]').first().click();await page.fill('#l-question','Dishwasher?');await page.fill('#l-answer','Yes.');
 await shop(page).getByText('Dishwasher?').waitFor();await page.click('#lPhone');await page.waitForFunction(()=>launchFrame.clientWidth===390);await page.click('#lWide');await page.waitForFunction(()=>launchFrame.clientWidth===1280);
 // A click on words in the page goes to where they are changed.
 await page.waitForTimeout(500);await shop(page).locator('.hero .sub').click();await page.waitForFunction(()=>document.activeElement.id==='l-subhead');await next(page,5);
 assert.equal(await score(page),93);await page.getByText('93%').first().waitFor();await page.locator('[data-confirm=review]').check();assert.equal(await score(page),96);
 // What is exported is the shop that was built, without editor marks.
 await page.click('[data-take=download]');const [file]=await Promise.all([page.waitForEvent('download'),page.click('#kitPage')]);const html=await readFile(await file.path(),'utf8');
 for(const part of ['Kiln &amp; Co','Mugs for slow mornings','Morning mug','Glaze guide','Digital download','hi@kiln.example','Dishwasher?'])assert.ok(html.includes(part),part);assert.ok(!/data-edit|local:|class=sources/.test(html));
 await page.click('#closeKit');await page.locator('[data-confirm=tested]').check();assert.equal(await score(page),100);await page.getByText('Everything on the list is done.').waitFor();
 // Changing a word asks for another look.
 await page.locator('#lSteps [data-step="2"]').click();await at(page,2);await page.fill('#l-headline','Mugs');assert.equal(await score(page),93);assert.deepEqual(calls,[]);
 const out=await page.context().newPage();const bad=[];out.on('pageerror',e=>bad.push(e.message));await out.setContent(html);await out.locator('#more .buy').first().click();await out.locator('#order [data-part=sum]').getByText('$32').waitFor();assert.deepEqual(bad,[])
});
test('back, forward, reload and closing keep the step and every answer',async t=>{
 const page=await visit(t);await scratch(page);await page.fill('#l-brand','Still here');await page.click('[data-value=plants]');await next(page,2);await page.fill('#l-headline','Green');await page.click('[data-style=bold]');await page.click('#lBack');await at(page,1);assert.equal(await page.inputValue('#l-brand'),'Still here');await next(page,2);assert.equal(await page.inputValue('#l-headline'),'Green');
 await next(page,3);await page.click('[data-product=samples]');await page.waitForFunction(()=>products(fields()).length===3);
 await page.reload();await at(page,3);assert.equal(await page.locator('.goodsList li').count(),3);await page.click('#lBack');await at(page,2);assert.equal(await page.getAttribute('[data-style=bold]','aria-pressed'),'true');
 // Leaving a step with a product open keeps the product.
 await next(page,3);await page.click('[data-product=add]');await page.fill('#p-name','Fern');await next(page,4);await page.waitForFunction(()=>products(fields()).length===4);
 await page.click('#lExit');await page.locator('#launch').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>[tab,shell.inert].join()),'web,false');await page.reload();assert.equal(await page.isVisible('#launch'),false);
 await page.click('#plan');await page.click('#guideButton');await at(page,4)
});
test('the photos of a sample shop are credited, and changing them is counted',async t=>{
 const page=await visit(t);await page.click('#startLaunch');await page.click('[data-sample=craft]');await at(page,1);await page.waitForFunction(()=>launchFrame.contentDocument.querySelector('.sources')?.textContent.includes('Matt Seppings'));
 await page.locator('#lSteps [data-step="5"]').click();await at(page,5);assert.equal(await page.evaluate(()=>readiness(fields()).groups.map(g=>g.percent).join()),'60,100,86,55,0');
 // The first thing to do leads to its field, and doing it raises the score.
 const before=await score(page);await page.locator('.nextList button').first().click();await at(page,4);await page.waitForFunction(()=>document.activeElement.id==='l-email');await page.keyboard.type('hi@clay.example');assert.equal(await score(page),before+5);
 await page.locator('#lSteps [data-step="3"]').click();await at(page,3);await page.getByRole('button',{name:'Make Ramekins, set of four the main product'}).click();await page.waitForFunction(()=>fields().item==='Ramekins, set of four'&&fields().features==='');await page.click('#lUndo');await page.waitForFunction(()=>fields().item==='Everyday mug'&&fields().features.includes('Stoneware'))
});
for(const [width,height] of [[1360,850],[820,1180],[390,844],[320,640]])test('every step fits and is accessible at '+width+' pixels',async t=>{
 const page=await visit(t,{width,height});await fits(page);await accessible(page,'first page');await page.click('#startLaunch');await fits(page);await accessible(page,'start');await page.click('[data-sample=lessons]');await at(page,1);
 for(const n of [1,2,3,4,5]){
 if(n>1)await next(page,n);await fits(page);assert.ok(await page.evaluate(()=>lForm.scrollWidth<=lForm.clientWidth+1&&lFoot.scrollWidth<=lFoot.clientWidth),'step '+n+' is not cut off');await accessible(page,'step '+n);
 if(n===3){await page.click('[data-product=add]');await fits(page);await accessible(page,'product form');await page.click('[data-product=cancel]')}
 }
 if(width<861){await page.click('#lPeek');await page.locator('#lDevice iframe').waitFor();await fits(page);assert.ok(await page.evaluate(()=>launchFrame.contentDocument.documentElement.scrollWidth<=launchFrame.contentWindow.innerWidth));await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.id),'lPeek')}
});
test('choices, facts and two categories typed in the guide work for a buyer, and the editor shows them',async t=>{
 const page=await visit(t);await scratch(page);await page.fill('#l-brand','Slow Kiln');await next(page,2);await next(page,3);
 for(const [name,price] of [['Mug','24'],['Bowl','30']]){await page.click('[data-product=add]');await page.fill('#p-name',name);await page.fill('#p-price',price);if(name==='Mug')await page.click('[data-product=save]')}
 await page.fill('#p-group','Table, Gifts');await page.locator('.goodForm .lMore summary').click();await page.fill('#p-choices','Small, Large');await page.click('[data-product=save]');await page.getByText('Write up to three lines such as Size: Small, Large.').waitFor();
 await page.fill('#p-choices','Size: Small, Large +6');await page.fill('#p-facts','22 cm across');await page.click('[data-product=save]');await shop(page).getByRole('button',{name:'Gifts'}).waitFor();
 await shop(page).getByText('Featured',{exact:true}).waitFor();
 // A click on a card in the preview opens that product.
 await shop(page).locator('.cards h3').getByText('Mug').click();await page.waitForFunction(()=>productForm?.at===0);await page.click('[data-product=cancel]');await next(page,4);await page.fill('#l-email','hi@kiln.example');
 const html=await page.evaluate(()=>globalThis.page(fields())),out=await page.context().newPage();await out.emulateMedia({reducedMotion:'reduce'});await out.setContent(html);
 await out.getByRole('button',{name:'Gifts',exact:true}).click();assert.equal(await out.locator('.cards>li:visible').count(),1);await out.locator('summary[aria-label="Details: Bowl"]').click();await out.getByRole('button',{name:'Large +$6'}).click();await out.locator('#itemView .buy').click();await out.locator('#order [data-part=sum]').getByText('$36').waitFor();await out.close();
 await page.click('#lExit');await page.click('[data-panel=words]');assert.deepEqual(await page.evaluate(()=>[fields().details,fields().collections]),['Bowl: | 22 cm across | Choose size: Small, Large +6','Table: Bowl\nGifts: Bowl'])
});
