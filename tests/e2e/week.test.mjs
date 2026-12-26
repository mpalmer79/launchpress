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
