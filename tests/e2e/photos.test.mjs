import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {accessible,fits,make,visit} from './helpers.mjs';
const teacher='I teach guitar, half-hour lessons for $40, called Riverside Guitar Studio.';
const files=['guitar','guitars','spotlight','cuff','brush','loaf','hat','tree','mug'].map(n=>({name:n+'.webp',mimeType:'image/webp',buffer:readFileSync('public/launch/'+n+'.webp')}));
const bad=[{name:'notes.gif',mimeType:'image/gif',buffer:Buffer.from('GIF89a')},{name:'broken.jpg',mimeType:'image/jpeg',buffer:Buffer.from('not a picture')},{name:'huge.png',mimeType:'image/png',buffer:Buffer.alloc(12000001)}];
const count=page=>page.evaluate(()=>galleryOf(fields()).length),photos=page=>page.evaluate(()=>galleryOf(fields()));
const ready=(page,n)=>page.waitForFunction(n=>newPhotos.length===n&&!$('wGo').disabled,n),holds=(page,n)=>page.waitForFunction(n=>galleryOf(fields()).length===n,n);
const start=async(page,n)=>{await page.fill('#wIdea',teacher);await page.setInputFiles('#wPhotos',files.slice(0,n));await ready(page,n);return make(page,teacher)};

test('a guitar teacher adds four photos at once, sees them, and none is lost on the way',async t=>{
 for(const [width,height] of [[1360,850],[390,844]]){
 const page=await visit(t,{width,height});assert.match(await page.textContent('#wPhotoRoom'),/Up to eight photos\. JPG, PNG or WebP, up to 12 MB each/);
 await page.fill('#wIdea',teacher);await page.setInputFiles('#wPhotos',files.slice(0,4));await ready(page,4);assert.equal(await page.locator('#wGallery img').count(),4);
 assert.match(await page.textContent('#wPhotoRoom'),/4 photos added\. Room for 4 more/);await accessible(page,'photos beside the sentence');await fits(page);
 // To the looks and back again, then on.
 await page.click('#wGo');await page.locator('#wLooks button').first().waitFor();assert.deepEqual(await page.locator('#wFix input').evaluateAll(all=>all.map(x=>x.value)),['Riverside Guitar Studio','Half-hour guitar lessons','40']);await accessible(page,'the correction form');
 await page.click('#wBack');assert.equal(await page.locator('#wGallery img').count(),4);await page.click('#wGo');
 await page.fill('#wName','Riverside Guitar');await page.fill('#wPrice','-40');await page.getByText('Enter a price such as 24').first().waitFor();await page.locator('#wLooks button').first().click();assert.equal(await page.isVisible('#welcome'),true,'no page with a price below zero');
 await page.fill('#wPrice','45');await page.frameLocator('#wLooks iframe >> nth=0').getByText('$45').first().waitFor();await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});
 assert.equal(await count(page),4);assert.deepEqual(await page.evaluate(()=>[fields().brand,fields().price]),['Riverside Guitar','45'])
 }
});
test('photos and the sentence outlast a reload and a visit to another view before a page is made',async t=>{
 const page=await visit(t);await page.fill('#wIdea',teacher);await page.setInputFiles('#wPhotos',files.slice(0,3));await ready(page,3);await page.getByRole('button',{name:'Use photo 2 as cover'}).click();await ready(page,3);
 await page.waitForFunction(()=>{const kept=JSON.parse(sessionStorage.getItem(sentenceKey())||'null');return kept?.photos.length===3&&kept.cover===kept.photos[1]});
 await page.reload();await ready(page,3);assert.equal(await page.inputValue('#wIdea'),teacher);await page.getByRole('button',{name:'Photo 2 is the cover'}).waitFor();
 await page.click('#wGo');await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>photoSource(fields())===fields().pictureB),true);
 await page.click('#homeEditor');assert.equal(await page.inputValue('#wIdea'),'','a page was made from it')
});
test('files that cannot be used are named, and nobody goes on thinking they were added',async t=>{
 const page=await visit(t);await page.fill('#wIdea',teacher);await page.setInputFiles('#wPhotos',[files[0],...bad,files[1]]);await ready(page,2);
 const said=await page.textContent('#wPhotoError');for(const x of ['notes.gif','broken.jpg','huge.png','larger than 12 MB','damaged','not a JPG'])assert.ok(said.includes(x),x);
 assert.equal(await page.textContent('#wGo'),'Go on with 2 photos');await page.click('#wGo');await page.getByText('Your page uses 2 photos.').waitFor();await page.click('#wBack');
 // Only bad files: still two, and it says so.
 await page.setInputFiles('#wPhotos',bad.slice(0,1));await page.getByText('Not added. “notes.gif”').waitFor();assert.equal(await page.locator('#wGallery img').count(),2);
 const none=await visit(t);await none.fill('#wIdea',teacher);await none.setInputFiles('#wPhotos',bad[0]);await none.getByText('Not added.').waitFor();assert.equal(await none.textContent('#wGo'),'Go on without photos')
});
test('more photos never remove the ones already there, up to eight',async t=>{
 const page=await visit(t),frame=await start(page,3);await page.click('.ptabs [data-panel=pictures]');const first=await photos(page);
 await page.setInputFiles('#uploadPhoto',files[3]);await holds(page,4);assert.deepEqual((await photos(page)).slice(0,3),first,'the first three stay as they were');
 await page.setInputFiles('#uploadPhoto',files.slice(4));await holds(page,8);assert.match(await page.textContent('#photoError'),/4 photos added, 1 photo not\. “mug\.webp” did not fit/);
 assert.equal(await page.isDisabled('#uploadPhoto'),true);assert.match(await page.textContent('#photoRoom'),/All eight places are used/);assert.deepEqual((await photos(page)).slice(0,3),first);
 await page.waitForFunction(()=>page(fields()).split('data:image/').length>8);await accessible(page,'eight photos');
 await page.getByRole('button',{name:'Remove photo 8'}).click();await holds(page,7);assert.equal(await page.isDisabled('#uploadPhoto'),false);await page.click('#undo');await holds(page,8);
 await frame.locator('img').first().waitFor()
});
test('the cover, order, replacement and removal reach every look, the ads and the promo, and last',async t=>{
 const page=await visit(t);await start(page,4);await page.click('.ptabs [data-panel=pictures]');const [a,bb,c,d]=await photos(page);
 await page.getByRole('button',{name:'Use photo 3 as cover'}).click();await page.waitForFunction(()=>fields().cover==='2');
 for(const look of await page.evaluate(()=>Object.keys(designs)))assert.equal(await page.evaluate(([look,src])=>{const x={...fields(),template:look};return adModel(x,0).images[0]===src&&page(x).includes(src)&&reelModel(x,0,'Reveal').images[0]===src},[look,c]),true,look);
 await page.getByRole('button',{name:'Move photo 3 earlier'}).click();await page.waitForFunction(()=>fields().cover==='1');assert.deepEqual(await photos(page),[a,c,bb,d]);assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Move photo 2 earlier','the keyboard stays with the photo');
 const chooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Replace photo 1'}).click();await (await chooser).setFiles(files[7]);await page.waitForFunction(x=>galleryOf(fields())[0]!==x,a);let now=await photos(page);assert.deepEqual(now.slice(1),[c,bb,d]);
 const wrong=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Replace photo 1'}).click();await (await wrong).setFiles(bad[1]);await page.getByText('Your photos are unchanged.').waitFor();assert.deepEqual(await photos(page),now);
 await page.getByRole('button',{name:'Remove photo 3'}).click();await holds(page,3);now=await photos(page);assert.deepEqual(now.slice(1),[c,d]);
 // Another look, the first page and back, a reload, and a second project.
 await page.click('.ptabs [data-panel=design]');await page.locator('.looks button').nth(3).click();assert.deepEqual(await photos(page),now);await page.click('#homeEditor');await page.click('#carryOn');assert.deepEqual(await photos(page),now);
 await page.waitForFunction(()=>$('save').textContent==='Saved');await page.reload();await page.waitForFunction(()=>!document.body.classList.contains('loading'));await holds(page,3);assert.deepEqual(await photos(page),now);assert.equal(await page.evaluate(()=>coverOf(fields())),c);
 await page.click('#more summary');await page.click('#add');await make(page,'I sell mugs for $24 called Kiln');assert.equal(await count(page),0);await page.selectOption('#project','0');await holds(page,3);assert.deepEqual(await photos(page),now);
 // The downloaded page holds the photos themselves and nothing that points into this browser.
 await page.click('#download');const got=page.waitForEvent('download');await page.click('#kitPage');const html=readFileSync(await (await got).path(),'utf8');for(const src of now)assert.ok(html.includes(src));assert.ok(!html.includes(bb),'the removed photo is gone');assert.doesNotMatch(html,/local:[0-9a-f-]{20}|cloud:[0-9a-f]{20}|Chat with our assistant/)
});
test('the guide keeps every photo too, counts the cover as the product’s photo, and lends no candles to a teacher',async t=>{
 const page=await visit(t);await start(page,2);await page.evaluate(()=>resumeLaunch(2));await page.locator('#lHero .photoBoard').waitFor();const first=await photos(page);
 await page.setInputFiles('#lUpload',files.slice(2,4));await holds(page,4);assert.deepEqual((await photos(page)).slice(0,2),first);await accessible(page,'photos in the guide');
 assert.deepEqual(await page.locator('#lHero [data-photo]').evaluateAll(all=>all.map(x=>x.dataset.photo).filter(x=>['jar','evening','table','pillars','beeswax','tealights'].includes(x))),[]);
 assert.equal(await page.evaluate(()=>readiness(fields()).next.some(x=>x.id==='products.photos')),false);
 await page.click('#coachLaunch');await page.fill('#coachForm input,#coachForm textarea','Which products need photographs?');await page.keyboard.press('Enter');const answer=page.locator('.coMsg').last();await answer.getByText('photo').first().waitFor();assert.doesNotMatch(await answer.innerText(),/no photo yet|needs? a photo/i);
 // Taking the photos away shows at once.
 await page.evaluate(()=>writeGallery([],''));await page.waitForFunction(()=>readiness(fields()).next.some(x=>x.id==='products.photos'));await page.waitForFunction(()=>/photo/i.test([...document.querySelectorAll('.coMsg')].at(-1).innerText))
});
test('a price that is no price is said at once and never leaves the editor',async t=>{
 const page=await visit(t);await make(page,'I sell handmade boots for $180 called Northline. Email hi@north.example');await page.click('.ptabs [data-panel=words]');
 for(const v of ['-25','1e3','5.555','1000000']){
 await page.fill('#price',v);await page.locator('#priceNote:not(:empty)').waitFor();assert.equal(await page.getAttribute('#price','aria-invalid'),'true');
 assert.doesNotMatch(await page.evaluate(()=>page(fields())+JSON.stringify(weekPlan(fields()))),/-\$?25|\$-25/);
 await page.click('#download');assert.deepEqual(await page.locator('#kitAll,#kitPage').evaluateAll(all=>all.map(x=>x.disabled)),[true,true],v+' cannot be downloaded');await page.evaluate(()=>$('kit').close());await page.click('.ptabs [data-panel=words]')
 }
 await page.fill('#price','0');await page.locator('#priceNote:empty').waitFor({state:'attached'});assert.match(await page.evaluate(()=>page(fields())),/\$0/);
 await page.fill('#price','24');await page.fill('#sale','30');await page.locator('#saleNote.bad').waitFor();await page.fill('#sale','18');await page.waitForFunction(()=>onSale(fields()));
 await page.fill('#others','Bowls: -30');await page.getByText('needs a price of 0 or more').first().waitFor()
});
// Four numbered pictures, each in its own color, so a test can tell which one is drawn: 1 red, 2 blue, 3 green, 4 purple.
const numbered=['1.jpg','2.png','3.webp','4.jpg'].map(x=>'tests/fixtures/photos/lesson-'+x);
const seenIn=`async src=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(i,0,0,8,8);const [r,g,b]=x.getImageData(0,0,1,1).data;return r>150&&g<90&&b<90?1:b>150&&r<80?2:g>95&&r<100&&b<100?3:r>80&&b>120&&g<70?4:0}`;
const numbers=page=>page.evaluate(`Promise.all(galleryOf(fields()).map(${seenIn}))`);
const drawnOn=async(page,html)=>{const alone=await page.context().newPage();await alone.setContent(html);const seen=await alone.evaluate(`Promise.all([...document.querySelectorAll('main img')].map(i=>(${seenIn})(i.src)))`);await alone.close();return seen};
test('four numbered photos stay the seller’s own from the sentence to the backup and back',async t=>{
 const page=await visit(t),text='I teach 30-minute guitar lessons for $40 per session, called QA Guitar Studio';await page.fill('#wIdea',text);await page.setInputFiles('#wPhotos',numbered);await ready(page,4);await page.locator('#wGallery img').nth(3).waitFor();await make(page,text);
 const mine=async(list,why)=>assert.deepEqual(await numbers(page),list,why);await mine([1,2,3,4],'as chosen');
 for(const look of await page.evaluate(()=>Object.keys(designs))){await page.evaluate(k=>setField('template',k),look);await mine([1,2,3,4],look);const seen=await drawnOn(page,await page.evaluate(()=>page(fields())));assert.equal(seen[0],1,look+' leads with the cover');for(const n of [2,3,4])assert.ok(seen.includes(n),look+' shows '+n);assert.ok(!seen.includes(0),look+' shows nothing but these')}
 // Colors, type and brand.
 await page.evaluate(()=>{setField('accent','#0a6e55');setField('brand','QA Studio');setField('headline','Play this week')});await page.click('.ptabs [data-panel=design]');await page.locator('#schemes button').nth(1).click();await mine([1,2,3,4],'new colors');
 // Guide, a photo of its own for another lesson, editor.
 await page.evaluate(()=>setField('others','Group lessons: 25 per person'));await page.evaluate(()=>resumeLaunch(3));await page.getByRole('button',{name:'Edit Group lessons'}).click();await page.setInputFiles('#pUpload',numbered[3]);await page.waitForFunction(()=>productForm.draft.photo);await page.click('[data-product=save]');await page.waitForFunction(()=>products(fields())[1].photo);
 assert.equal(await page.evaluate(`(${seenIn})(products(fields())[1].photo)`),4);await page.click('#lExit');await mine([1,2,3,4],'after the guide');
 // Another cover, then the ads and the promo use it.
 await page.click('.ptabs [data-panel=pictures]');await page.getByRole('button',{name:'Use photo 2 as cover'}).click();await page.waitForFunction(()=>fields().cover==='1');for(const what of ['adModel(fields(),0).images[0]','reelModel(fields(),0,"Reveal").images[0]'])assert.equal(await page.evaluate(`(${seenIn})(${what})`),2,what);assert.deepEqual(await page.evaluate(`Promise.all(reelModel(fields(),0,'Photos').images.slice(0,4).map(${seenIn}))`),[2,1,3,4]);
 // Reloaded, closed and opened again, another project and back.
 await page.waitForFunction(()=>$('save').textContent==='Saved');await page.reload();await page.waitForFunction(()=>!document.body.classList.contains('loading'));await holds(page,4);await mine([1,2,3,4],'after a reload');
 const again=await page.context().newPage();await page.close();await again.goto('/');await again.click('#carryOn');await holds(again,4);assert.deepEqual(await numbers(again),[1,2,3,4]);assert.equal(await again.evaluate(()=>fields().cover),'1');
 await again.click('#more summary');await again.click('#add');await make(again,'I sell mugs for $24 called Kiln');assert.equal(await count(again),0);await again.selectOption('#project','0');await holds(again,4);
 // The backup holds the pictures themselves. Read back somewhere else it adds, and replaces nothing.
 await again.click('#more summary');const [file]=await Promise.all([again.waitForEvent('download'),again.click('#backup')]),saved=readFileSync(await file.path());assert.doesNotMatch(String(saved),/"(?:local|cloud):/);
 const other=await visit(t);await make(other,'I sell mugs for $24 called Other');await other.setInputFiles('#restore',{name:'backup.json',mimeType:'application/json',buffer:saved});await other.getByText('2 imported').waitFor();assert.deepEqual(await other.evaluate(()=>projects.map(p=>p.brand)),['Other','QA Studio','Kiln']);await holds(other,4);assert.deepEqual(await numbers(other),[1,2,3,4]);assert.deepEqual((await drawnOn(other,await other.evaluate(()=>page(fields()))))[0],2)
});
