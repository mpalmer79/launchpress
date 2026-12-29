// A talk with the Launch Assistant in a real browser: follow-ups, sums, starting again, two projects, and what happens before a change.
import test from 'node:test';
import assert from 'node:assert/strict';
import {accessible,fits,make,visit} from './helpers.mjs';
const ask=async(page,q)=>{const n=await page.locator('.coMsg').count();await page.fill('#coachAsk',q);await page.keyboard.press('Enter');await page.locator('.coMsg').nth(n).waitFor();return page.locator('.coMsg').nth(n)};
const guitar='I teach guitar lessons for $40 per half-hour session called Riverside Guitar';

test('the conversation follows drafts and sums, on a computer and on a phone, and calls nobody',async t=>{
 for(const [width,height,button] of [[1360,850,'#coachEditor'],[390,844,'#coachPocket']]){
 const page=await visit(t,{width,height});await make(page,guitar);await page.click(button);await page.locator('.coStarts button').nth(7).waitFor();const calls=[];page.on('request',r=>{if(!/^data:|^blob:|\/(launch|showcase)\//.test(r.url()))calls.push(r.url())});
 assert.equal(await page.locator('.coStarts button').count(),8);await page.getByRole('button',{name:'Pricing and calculations'}).click();assert.equal(await page.getByRole('button',{name:'Pricing and calculations'}).getAttribute('aria-expanded'),'true');await accessible(page,'topics to start from');
 let a=await ask(page,'Write a headline and short introduction for parents of children who have never played guitar.');const first=await a.locator('textarea').first().inputValue();assert.ok(first.length>8);assert.ok(await a.locator('textarea').count()>=2);
 a=await ask(page,'Make that headline more welcoming to children who have never played an instrument.');assert.notEqual(await a.locator('textarea').first().inputValue(),first);
 a=await ask(page,'I charge $40 per 30-minute lesson. What should a four-lesson package cost with a 10% discount?');assert.match(await a.innerText(),/\$144/);await accessible(page,'a sum');await fits(page);
 a=await ask(page,'What about 15%?');assert.match(await a.innerText(),/\$136/);
 a=await ask(page,'Can I keep the four photos I uploaded when I change my website template?');assert.match(await a.innerText(),/stay/i);
 a=await ask(page,'A friend is a doula and also sells kitchenware as a consultant. One website or two?');assert.doesNotMatch(await a.innerText(),/guitar|Riverside/i);
 assert.ok(await page.evaluate(()=>$('coachTalk').scrollWidth<=$('coachTalk').clientWidth));
 // The answer is in view and the field to write in is not covered.
 const seen=await page.evaluate(()=>{const f=$('coachForm').getBoundingClientRect(),q=[...document.querySelectorAll('.coQ')].at(-1).getBoundingClientRect();return f.bottom<=innerHeight+1&&q.top>=0&&q.top<f.top});assert.ok(seen);
 await page.click('#coachNew');await page.waitForFunction(()=>document.querySelectorAll('.coMsg').length===1);a=await ask(page,'Make it shorter');assert.doesNotMatch(await a.innerText(),/\$1[34]\d|guitar who/);assert.deepEqual(calls,[])
 }
});
test('nothing changes before a yes: the old words are shown, the new ones can be edited, copied or undone',async t=>{
 const page=await visit(t);await make(page,guitar);await page.click('#coachEditor');const was=await page.evaluate(()=>JSON.stringify(fields())),old=JSON.parse(was).headline;
 const a=await ask(page,'Write a headline for adults who always wanted to play');assert.equal(await page.evaluate(()=>JSON.stringify(fields())),was);
 assert.ok(await a.locator('[data-copydraft]').count());await a.locator('textarea').first().fill('Pick it up this year.');assert.equal(await page.evaluate(()=>JSON.stringify(fields())),was);
 await a.locator('[data-review]').first().click();const card=await a.locator('.coAsk').innerText();assert.ok(card.includes(old)&&card.includes('Pick it up this year.'));assert.equal(await page.evaluate(()=>JSON.stringify(fields())),was);
 await a.locator('[data-yes]').click();assert.equal(await page.evaluate(()=>fields().headline),'Pick it up this year.');await page.frameLocator('#device iframe').getByText('Pick it up').first().waitFor();
 await a.locator('[data-undo]').click();assert.equal(await page.evaluate(()=>fields().headline),old)
});
test('two projects never share a talk',async t=>{
 const page=await visit(t);await make(page,guitar);await page.click('#coachEditor');await ask(page,'Write a headline for parents of beginners');await page.click('#coachClose');
 await page.click('#more summary');await page.click('#add');await page.fill('#wIdea','I sell handmade soy candles for $24 called Ember');await page.click('#wGo');await page.locator('#wLooks button').first().click();await page.locator('#welcome').waitFor({state:'hidden'});await page.click('#web');
 await page.click('#coachEditor');const a=await ask(page,'Make it shorter');assert.doesNotMatch(await a.innerText(),/guitar|parents|Riverside/i);const b=await ask(page,'Write a headline');assert.doesNotMatch(await b.innerText(),/guitar|lesson/i)
});
test('when its larger part cannot load, the assistant still opens and answers',async t=>{
 const page=await visit(t,{allow:/Failed to load|ERR_FAILED|NetworkError/,prepare:page=>page.route(/\/talk[.-][^/]*js/,r=>r.abort())});await make(page,guitar);await page.click('#coachEditor');const a=await ask(page,'Am I ready to launch?');assert.match(await a.innerText(),/%|launch/)
});
