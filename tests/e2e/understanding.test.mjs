// What a customer goes through with a sentence that is not one product: the check before the designs, the six designs, and
// the photos on every step until the downloaded file. The words come from the engine; tests/understanding.test.mjs covers many more.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {accessible,fits,visit} from './helpers.mjs';
const failed='Birth Assistant, Doula and Pampered CHef COnsultant',wrong=/hungry|chopstick|Orders opening soon|Includes doula/i;
const files=['guitar','brush','loaf','mug'].map(n=>({name:n+'.webp',mimeType:'image/webp',buffer:readFileSync('public/launch/'+n+'.webp')}));
const photos=page=>page.evaluate(()=>galleryOf(fields()));
const looks=page=>page.locator('#wLooks iframe').evaluateAll(all=>all.map(f=>f.srcdoc));

test('several kinds of work are checked first, and all six designs show them with the photos',async t=>{
 for(const [width,height] of [[1360,850],[390,844]]){
 const page=await visit(t,{width,height});await page.fill('#wIdea',failed);await page.setInputFiles('#wPhotos',files);await page.waitForFunction(()=>newPhotos.length===4&&!$('wGo').disabled);const mine=await page.evaluate(()=>[...newPhotos]);
 await page.click('#wGo');await page.locator('#askNowTitle').waitFor();await accessible(page,'the check before the designs');await fits(page);
 assert.deepEqual(await page.locator('[data-act]').evaluateAll(all=>all.map(x=>x.value)),['Birth support','Doula support','Pampered Chef products']);assert.equal(await page.inputValue('#askName'),'');
 assert.match(await page.locator('#askForm blockquote').innerText(),/Pampered CHef COnsultant/);assert.equal(await page.locator('[name=askPlan]').count(),3);
 await page.click('#askDone');await page.locator('#wLooks iframe').nth(5).waitFor({state:'attached'});await fits(page);
 for(const html of await looks(page)){assert.doesNotMatch(html,wrong);for(const x of ['Birth support','Doula support','Pampered Chef'])assert.ok(html.includes(x),x);for(const src of mine)assert.ok(html.includes(src),'every photo is on every design')}
 await page.locator('#wLooks button').nth(1).click();await page.locator('#welcome').waitFor({state:'hidden'});assert.deepEqual(await photos(page),mine);
 assert.equal(await page.evaluate(()=>fields().idea),failed);assert.equal(await page.evaluate(()=>fields().brand),'')
 }
});
test('photos and words last through designs, guide, home, reload, a second project and the download',async t=>{
 const page=await visit(t);await page.fill('#wIdea',failed);await page.setInputFiles('#wPhotos',files);await page.waitForFunction(()=>newPhotos.length===4&&!$('wGo').disabled);
 await page.click('#wGo');await page.fill('#askName','Rowan Ellis');await page.click('#askDone');await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});await page.click('#web');
 const mine=await photos(page),names=()=>page.evaluate(()=>products(fields()).map(p=>p.name)),was=await names();assert.equal(mine.length,4);assert.equal(was.length,3);
 const whole=async place=>{assert.deepEqual(await photos(page),mine,place);assert.deepEqual(await names(),was,place)};
 await page.click('.ptabs [data-panel=design]');for(let i=0;i<6;i++){await page.locator('.looks button').nth(i).click();await whole('design '+i);const html=await page.evaluate(()=>page(fields()));for(const src of mine)assert.ok(html.includes(src));assert.doesNotMatch(html,wrong)}
 for(let i=1;i<=5;i++){await page.evaluate(i=>resumeLaunch(i),i);await whole('guide step '+i);await fits(page)}
 await page.click('#lExit');await page.click('#homeEditor');await page.click('#carryOn');await whole('back from Home');
 await page.waitForFunction(()=>$('save').textContent==='Saved');await page.reload();await page.waitForFunction(()=>!document.body.classList.contains('loading')&&galleryOf(fields()).length===4);await whole('after a reload');
 await page.evaluate(()=>closeWelcome());await page.click('#more summary');await page.click('#add');await page.fill('#wIdea','I repair bicycles in Leeds');await page.click('#wGo');await page.locator('#wLooks button:visible, #askDone:visible').first().waitFor();if(await page.isVisible('#askDone'))await page.click('#askDone');await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});
 assert.equal((await photos(page)).length,0);await page.selectOption('#project','0');await page.waitForFunction(()=>galleryOf(fields()).length===4);await whole('after another project');
 await page.click('#download');const got=page.waitForEvent('download');await page.click('#kitPage');const html=readFileSync(await (await got).path(),'utf8');for(const src of mine)assert.ok(html.includes(src));for(const x of ['Rowan Ellis',...was])assert.ok(html.includes(x));assert.doesNotMatch(html,/local:|data-edit/)
});
test('a website for each kind of work gives separate projects, each with the photos and only its own work',async t=>{
 const page=await visit(t);await page.fill('#wIdea',failed);await page.setInputFiles('#wPhotos',files.slice(0,2));await page.waitForFunction(()=>newPhotos.length===2&&!$('wGo').disabled);await page.click('#wGo');
 await page.locator('.pickOne',{hasText:'A website for each'}).click();await page.click('#askDone');await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});
 const made=await page.evaluate(()=>projects.map(p=>({all:products({...blank(),...p}).map(x=>x.name).join(),n:galleryOf({...blank(),...p}).length})));assert.equal(made.length,2);assert.deepEqual(made.map(m=>m.n),[2,2]);assert.match(made[0].all,/Birth support,Doula support/);assert.doesNotMatch(made[0].all,/Pampered/);assert.match(made[1].all,/^Pampered Chef/)
});
test('the check can be corrected, refuses an empty list, and opens again later without touching the seller’s own words',async t=>{
 const page=await visit(t);await page.fill('#wIdea',failed);await page.click('#wGo');for(let i=0;i<3;i++)await page.locator('[data-drop]').first().click();
 await page.click('#askDone');await page.getByText('Name at least one thing you do or sell.').waitFor();
 await page.click('[data-addact]');await page.locator('[data-act="0"]').fill('Beehive relocation');await page.click('#askDone');for(const html of await looks(page)){assert.ok(html.includes('Beehive relocation'));assert.doesNotMatch(html,/Doula|Pampered/)}
 await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});await page.click('#web');
 await page.click('.ptabs [data-panel=words]');await page.fill('#headline','Bees moved, gently.');await page.locator('#headline').blur();
 await page.evaluate(()=>openBrief());await page.locator('#briefBox').waitFor();await accessible(page,'the check for a project');await page.locator('#briefBox [data-act="0"]').fill('Beehive relocation and care');await page.click('#briefSave');
 assert.deepEqual(await page.evaluate(()=>[fields().headline,products(fields())[0].name]),['Bees moved, gently.','Beehive relocation and care']);
 await page.click('#undo');await page.waitForFunction(()=>products(fields())[0].name==='Beehive relocation')
});
test('a sentence that is clear goes straight to the designs, with the price and unit it had',async t=>{
 const page=await visit(t);await page.fill('#wIdea','I teach guitar lessons for $40 per half-hour session');await page.click('#wGo');await page.locator('#wLooks button').first().waitFor();assert.equal(await page.isVisible('#stepAsk'),false);
 for(const html of await looks(page)){assert.match(html,/\$40/);assert.match(html,/guitar lessons/i);assert.doesNotMatch(html,/add to|free shipping|Orders opening/i)}
});
