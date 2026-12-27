import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {engine,fits,make,visit} from './helpers.mjs';
const idea='I make soy candles in amber, fig and cedar for $24 called Ember & Oak. Email hi@ember.example';
test('every kind of video can be chosen, is remembered, and its animated page works alone',async t=>{
 const page=await visit(t);await make(page,idea,0,false);await page.evaluate(()=>setField('sale','18'));await page.click('#motion');
 assert.deepEqual(await page.locator('.reels button').allTextContents(),['The full promo','Product reveal','One by one','How to order','Sale price']);
 await page.click('[data-reel=Choices]');await page.waitForFunction(()=>[...document.querySelectorAll('.sceneButtons button')].map(b=>b.textContent).join()==='Amber,Fig,Cedar,Offer');await fits(page);
 // A name is text, never markup.
 await page.evaluate(()=>setField('others','<img src=x onerror=alert(1)>, $5\nWicks, $6'));await page.waitForFunction(()=>document.querySelectorAll('.sceneButtons button').length===4);assert.equal(await page.locator('.sceneButtons img').count(),0);await page.evaluate(()=>setField('others',''));
 assert.equal(await page.evaluate(()=>projects[active].reel),'Choices');
 const seen=new Set(),pages=await page.evaluate(()=>reelsFor(fields()).map(([id])=>[id,studioMovie(reelModel(fields(),0,id),fields())])),errors=[];
 for(const [id,html] of pages){
 const alone=await page.context().newPage();alone.on('pageerror',e=>errors.push(e.message));await alone.setContent(html);await alone.waitForFunction(()=>{const c=document.querySelector('canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=4004)s.add(d[i]+','+d[i+1]+','+d[i+2]);return s.size>2});
 await alone.click('button');await alone.waitForTimeout(400);seen.add(await alone.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.3)));assert.deepEqual(errors,[],id);await alone.close()
 }
 assert.equal(seen.size,5);
});
test('a day of the launch week plays in place and saves as a tall video, and a recording can be cancelled',async t=>{
 const page=await visit(t);await make(page,idea,0,false);await page.click('#plan');await page.waitForFunction(()=>document.querySelectorAll('#weekDays canvas').length===7&&[...document.querySelectorAll('#weekDays canvas')].every(c=>c.drawn));
 const look=()=>page.evaluate(()=>document.querySelector('#weekDays canvas').toDataURL('image/jpeg',.3)),still=await look();
 await page.click('[data-playday="0"]');await page.waitForFunction(was=>document.querySelector('#weekDays canvas').toDataURL('image/jpeg',.3)!==was,still);assert.equal(await page.textContent('#status'),'');
 await page.waitForFunction(was=>document.querySelector('#weekDays canvas').toDataURL('image/jpeg',.3)===was,still,{timeout:30000});
 if(!await page.evaluate(()=>canFilm())){assert.equal(engine,'webkit');assert.ok(await page.isHidden('#weekFilm'));assert.equal(await page.locator('[data-filmday]').count(),0);return}
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:40000}),page.click('[data-filmday="1"]')]);assert.match(file.suggestedFilename(),/^day-2-[a-z-]+\.(webm|mp4)$/);assert.ok(await page.isHidden('#filming'));
 const size=await page.evaluate(async text=>{const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(new Blob([Uint8Array.from(atob(text),c=>c.charCodeAt(0))]));await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no});return [v.videoWidth,v.videoHeight]},(await readFile(await file.path())).toString('base64'));assert.deepEqual(size,[1080,1920]);
 await page.click('#weekFilm');await page.waitForFunction(()=>filmStop);await page.click('#filmCancel');await page.waitForFunction(()=>document.querySelector('#status').textContent==='Recording cancelled.');assert.ok(await page.isHidden('#filming'));assert.ok(await page.isEnabled('#weekFilm'));
});
test('the board shows every kind of video in turn, and names it',async t=>{
 const page=await visit(t);await make(page,idea,0,false);await page.waitForFunction(()=>document.querySelector('#boardReel')?.textContent==='Product reveal');
 await page.evaluate(()=>{reelClock-=9500});await page.waitForFunction(()=>document.querySelector('#boardReel').textContent==='One by one');
});
test('the finished page opens with the headline and every scent, then rests, and stays still with reduced motion',async t=>{
 const page=await visit(t);await make(page,idea,0,false);const html=await page.evaluate(()=>studioPage(fields())),alone=await page.context().newPage();await alone.emulateMedia({reducedMotion:'no-preference'});await alone.setContent(html);
 const at=time=>alone.evaluate(time=>{for(const a of document.getAnimations())if(a.timeline===document.timeline){a.pause();a.currentTime=time}return [...document.querySelectorAll('.turn')].map(x=>getComputedStyle(x).opacity)},time);
 // The later one covers the one before it while that is still there.
 assert.deepEqual(await at(3000),['1','0','0']);assert.equal((await at(4600))[1],'1');assert.deepEqual(await at(9000),['0','0','0']);const headline=await page.evaluate(()=>fields().headline);assert.equal(await alone.locator('h1').textContent(),headline);assert.equal(await alone.getByRole('heading',{level:1,name:headline,exact:true}).count(),1);await fits(alone);
 await alone.emulateMedia({reducedMotion:'reduce'});assert.ok(await alone.locator('.turns').isHidden());await alone.close();
});
