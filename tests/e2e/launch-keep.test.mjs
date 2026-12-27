// What the launch guide must never do: lose, overwrite or leak someone's work.
import test from 'node:test';
import assert from 'node:assert/strict';
import {accessible,make,old,visit} from './helpers.mjs';
const at=(page,n)=>page.waitForFunction(n=>launch.dataset.step===String(n)&&!launchStarting,n),names=page=>page.evaluate(()=>projects.map(p=>p.brand));
const sample=async(page,key)=>{await page.click('[data-sample='+key+']');await at(page,1)};
test('several launches and older pages live side by side',async t=>{
 const page=await visit(t,{seed:{press2:JSON.stringify(old.workspace)}});await page.locator('body:not(.loading)').waitFor();const before=await page.evaluate(()=>JSON.stringify(projects.map(p=>[p.brand,p.item,p.price,p.sales,p.picture])));
 await page.click('#carryOn');await page.click('#more summary');await page.click('#launchButton');await sample(page,'pets');await page.click('#lBack');await sample(page,'food');await page.fill('#l-brand','My own table');
 await page.click('#lBack');await page.click('[data-scratch]');await at(page,1);
 // A launch nobody touched is used again instead of piling up.
 await page.click('#lBack');await page.click('[data-scratch]');await at(page,1);assert.deepEqual(await names(page),[...old.workspace.projects.map(p=>p.brand),'Muddy Paws Club','My own table','']);
 await page.click('#lBack');await page.locator('#lGoingList').getByText('My own table').click();await at(page,1);assert.equal(await page.inputValue('#l-brand'),'My own table');
 assert.equal(await page.evaluate(n=>JSON.stringify(projects.slice(0,n).map(p=>[p.brand,p.item,p.price,p.sales,p.picture])),old.workspace.projects.length),before);
 await page.click('#lExit');await page.reload();await page.locator('body:not(.loading)').waitFor();assert.equal((await names(page)).length,old.workspace.projects.length+3)
});
test('a page made from one sentence can go on in the guide, and the other way round',async t=>{
 const page=await visit(t);await make(page);await page.click('#plan');await page.locator('#guideNote').getByText('% ready').waitFor();await accessible(page,'launch tab');const was=await page.evaluate(()=>[fields().item,fields().price,fields().features]);await page.click('#guideButton');await at(page,1);
 await page.locator('#lSteps [data-step="3"]').click();await at(page,3);await page.getByRole('button',{name:/^Edit/}).click();await page.fill('#p-description','Poured on Sundays.');await page.click('[data-product=save]');assert.deepEqual(await page.evaluate(()=>[fields().item,fields().price,fields().features]),was);
 await page.click('#lExit');await page.locator('#device iframe').waitFor();await page.frameLocator('#device iframe').locator('#more').getByText('Poured on Sundays.').waitFor();
 // The editor's own fields still work, and the guide sees them.
 await page.click('[data-panel=words]');await page.fill('#others','Gift set: 45');await page.fill('#item','Big candles');await page.waitForFunction(()=>products(projects[active]).map(p=>p.name+p.description).join()==='Big candlesPoured on Sundays.,Gift set')
});
test('a changed price takes the old checkout link away',async t=>{
 const page=await visit(t);await page.click('#startLaunch');await sample(page,'craft');await page.locator('#lSteps [data-step="3"]').click();await at(page,3);const edit=page.getByRole('button',{name:'Edit Everyday mug'});
 await edit.click();await page.fill('#p-url','https://pay.example/32');await page.click('[data-product=save]');await page.waitForFunction(()=>fields().pay==='https://pay.example/32');await edit.click();await page.fill('#p-price','40');await page.click('[data-product=save]');await page.getByText('so the checkout link was removed').waitFor();assert.deepEqual(await page.evaluate(()=>[fields().price,fields().pay]),['40',''])
});
test('a failed download of sample photos is said, and the shop still opens',async t=>{
 const page=await visit(t,{allow:/Failed to load resource|ERR_FAILED/});await page.route('**/launch/{pup,spaniel}.webp',r=>r.abort());await page.click('#startLaunch');await sample(page,'pets');await page.getByText('Some sample photos could not be loaded.').waitFor();assert.equal(await page.evaluate(()=>products(fields()).length),2)
});
test('a signed-in seller keeps old pages, and sample photos come back from the cloud',async t=>{
 const sent=[],page=await visit(t,{user:'guide@example.org'});page.on('dialog',d=>d.accept());page.on('request',r=>{if(r.url().includes('/api/photos'))sent.push(r.url())});
 await page.click('#startLaunch');await sample(page,'craft');await page.click('#lExit');await page.waitForFunction(()=>!localStorage.getItem(store('press2')).includes('data:image'));
 await page.click('#more summary');await page.click('#cloudButton');await page.locator('#uploadCloud:enabled').click();await page.getByText('Saved. Cloud version 1').waitFor();assert.deepEqual(sent,[]);
 await page.locator('#readCloud:enabled').click();await page.getByText('Loaded. Cloud version 1').waitFor();assert.deepEqual(await page.evaluate(()=>products(fields()).map(p=>sampleNameOf(p.photo))),['mug','ramekins','bowls']);assert.deepEqual(await page.evaluate(()=>frames(fields()).map(sampleNameOf)),['wheel'])
});
test('the browser is asked once whether previews hear clicks, not again for the guide',async t=>{
 const page=await visit(t);const known=await page.evaluate(()=>{window.asked=0;deaf=()=>{window.asked++;return true};return needsScripts});
 // WebKit has its answer from loading the page, so there it is not asked at all.
 await make(page);await page.waitForFunction(()=>pageFrame?.live);await page.click('#plan');await page.click('#guideButton');await at(page,1);await page.waitForFunction(()=>launchFrame?.live);
 assert.deepEqual(await page.evaluate(()=>[window.asked,launchFrame.sandbox.value,pageFrame.sandbox.value]),[known?0:1,'allow-same-origin allow-scripts','allow-same-origin allow-scripts'])
});
test('a renamed product keeps its words, however fast or slow it is typed',async t=>{
 const page=await visit(t);await make(page);await page.click('[data-panel=words]');await page.evaluate(()=>{setField('item','Mug');setField('details','Mug: Round');setField('collections','Table: Mug')});
 // Both before the page is drawn again.
 await page.evaluate(()=>{for(const [k,v] of [['others','Bowl: 30'],['item','Cup']]){$(k).value=v;$(k).dispatchEvent(new Event('input',{bubbles:true}))}});assert.equal(await page.inputValue('#details'),'Cup: Round');
 // Emptied first, then typed letter by letter.
 await page.fill('#item','');await page.waitForTimeout(300);await page.locator('#item').pressSequentially('Tall jug',{delay:20});assert.deepEqual(await page.evaluate(()=>[fields().details,fields().collections]),['Tall jug: Round','Table: Tall jug']);
 await page.fill('#others','Dish: 30');await page.fill('#others','Dish: 31\nPlate: 9');assert.equal(await page.inputValue('#details'),'Tall jug: Round')
});
