import test from 'node:test';
import assert from 'node:assert/strict';
import {accessible,fits,idea,make,visit} from './helpers.mjs';
for(const [name,width,height] of [['desktop',1360,850],['phone',390,844]])test('one sentence becomes a page, '+name,async t=>{
 const page=await visit(t,{width,height});
 await page.locator('#welcome').waitFor();await accessible(page,'first screen');await fits(page);
 await page.click('#wGo');assert.match(await page.textContent('#wError'),/Tell us what you sell/);
 await page.fill('#wIdea',idea);
 await page.frameLocator('#wShow iframe >> nth=0').getByText('for apartment renters').first().waitFor();
 await page.click('#wGo');assert.equal(await page.locator('#wLooks button').count(),6);await fits(page);
 for(let i=0;i<6;i++)await page.frameLocator('#wLooks iframe >> nth='+i).locator('h1').waitFor({state:'attached'});
 await accessible(page,'looks');
 await page.locator('#wLooks button').nth(2).click();
 const frame=page.frameLocator('#device iframe');
 await frame.getByRole('heading',{name:'Light one and stay in.'}).waitFor();await fits(page);
 await page.reload();await frame.getByRole('heading',{name:'Light one and stay in.'}).waitFor();
 assert.equal(await page.isVisible('#welcome'),false,'the first run shows once');
 assert.equal(await page.evaluate(()=>projects.length),1,'the sample is replaced')
});
test('typing updates the preview in place, clicking the page finds the field, undo works',async t=>{
 const page=await visit(t),frame=await make(page);
 await frame.locator('h1').waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'web','the keyboard lands in the workspace');
 // The browser may nudge the scroll itself when a headline wraps to another line count. Off here, so only our own patching is measured.
 const same=await page.evaluate(()=>{const d=document.querySelector('#device iframe').contentDocument;d.documentElement.dataset.mark='1';d.documentElement.style.scrollBehavior='auto';d.documentElement.style.overflowAnchor='none';d.scrollingElement.scrollTop=300;return d.scrollingElement.scrollTop});
 await page.click('.ptabs [data-panel=words]');
 await page.fill('#headline','Three scents <b>at home</b>');
 await frame.locator('h1',{hasText:'Three scents <b>at home</b>'}).waitFor();
 assert.deepEqual(await page.evaluate(()=>{const d=document.querySelector('#device iframe').contentDocument;return [d.documentElement.dataset.mark,d.scrollingElement.scrollTop]}),['1',same]);
 await page.keyboard.press('Control+z');await frame.locator('h1',{hasText:'Light one'}).waitFor();
 await page.keyboard.press('Control+Shift+z');await frame.locator('h1',{hasText:'Three scents'}).waitFor();
 await page.click('.ptabs [data-panel=design]');await frame.locator('.price').first().click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'price');
 await page.click('.ptabs [data-panel=design]');
 for(const name of ['Atelier','Poster','Grid','Nocturne','Market','Fieldbook']){await page.click('[data-look='+name+']');await frame.locator('body.'+name).waitFor()}
 await page.click('[data-scheme=Dusk]');assert.equal(await page.inputValue('#scheme'),'Dusk');
 await page.click('[data-scheme=Custom]');assert.equal(await page.inputValue('#paper'),'#f4ebe8','custom starts from the colors in use')
});
