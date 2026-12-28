// The photo studio: better light and lifting a product off its background, all on the device.
import test from 'node:test';import assert from 'node:assert/strict';
import {visit,make,accessible} from './helpers.mjs';

// A red box on a pale table with a soft shadow, or on a checked cloth.
const photo=(page,busy)=>page.evaluate(busy=>{const c=document.createElement('canvas');c.width=900;c.height=700;const x=c.getContext('2d');x.fillStyle='#d2ccc2';x.fillRect(0,0,900,700);if(busy){x.fillStyle='#4a6a55';for(let i=0;i<18;i++)for(let j=i%2;j<14;j+=2)x.fillRect(i*50,j*50,50,50)}
 x.save();x.translate(470,500);x.scale(1,.18);const g=x.createRadialGradient(0,0,0,0,0,260);g.addColorStop(0,'#00000066');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(-300,-300,600,600);x.restore();x.fillStyle='#a8421f';x.fillRect(300,200,300,300);return c.toDataURL('image/png').split(',')[1]},busy).then(s=>({name:'a.png',mimeType:'image/png',buffer:Buffer.from(s,'base64')}));

test('a new seller can lift the product in all six looks before picking one',async t=>{
 const page=await visit(t),looks=()=>page.evaluate(()=>[...document.querySelectorAll('#wLooks iframe')].filter(f=>f.contentDocument.querySelector('.hero img.cut')).length);
 await page.fill('#wIdea','Clay boxes for £24 called Slow Kiln');await page.setInputFiles('#wPhotos',await photo(page));await page.getByText('1 photo added').waitFor();await page.click('#wGo');
 await page.getByLabel('Lift my product off').waitFor();assert.equal(await looks(),0,'the photo is shown as it is first');await accessible(page,'looks with a lift');
 await page.getByLabel('Lift my product off').check();await page.waitForFunction(()=>[...document.querySelectorAll('#wLooks iframe')].every(f=>f.contentDocument.querySelector('.hero img.cut')));
 await page.getByLabel('Lift my product off').uncheck();await page.waitForFunction(()=>![...document.querySelectorAll('#wLooks iframe')].some(f=>f.contentDocument.querySelector('img.cut')));
 await page.getByLabel('Lift my product off').check();await page.click('#wLooks button >> nth=1');await page.waitForFunction(()=>$('welcome').hidden);assert.equal(await page.inputValue('#cutouts'),'picture');
 // A photo that cannot be cut cleanly gets no offer.
 const other=await visit(t);await other.fill('#wIdea','Clay boxes for £24');await other.setInputFiles('#wPhotos',await photo(other,true));await other.getByText('1 photo added').waitFor();await other.click('#wGo');await other.locator('#wLooks button').first().waitFor();assert.equal(await other.isVisible('#wLiftBox'),false)
});
test('a product is lifted off a plain background and stands on the shop color, and undo brings the photo back',async t=>{
 const page=await visit(t);await make(page);await page.getByRole('button',{name:'Photos',exact:true}).first().click();assert.equal(await page.isVisible('#photoStudio'),false,'nothing to improve yet');
 await page.setInputFiles('#uploadPhoto',await photo(page));await page.locator('#photoLift').waitFor();const before=await page.inputValue('#picture');await accessible(page,'photo studio');
 await page.click('#photoLight');await page.getByText('Light and color improved').waitFor();assert.notEqual(await page.inputValue('#picture'),before);await page.click('#undo');await page.waitForFunction(v=>$('picture').value===v,before);
 // The button is gone by the time the message shows, not a frame later.
 await page.evaluate(()=>new MutationObserver(()=>{if($('status').textContent.startsWith('Your product now'))window.goneInTime??=$('photoLift').hidden}).observe($('status'),{childList:true,characterData:true,subtree:true}));
 await page.click('#photoLift');await page.getByText('Your product now stands on').waitFor();assert.equal(await page.evaluate(()=>window.goneInTime),true);assert.equal(await page.isVisible('#photoLift'),false);
 assert.deepEqual(await page.evaluate(async()=>{const img=await loadPicture($('picture').value),c=document.createElement('canvas');c.width=c.height=100;const x=c.getContext('2d');x.drawImage(img,0,0,100,100);return [[3,3],[50,50]].map(([a,b])=>x.getImageData(a,b,1,1).data[3])}),[0,255]);
 assert.match(await page.evaluate(()=>page(fields())),/<img class=cut/);
 await page.click('#undo');await page.waitForFunction(v=>$('picture').value===v&&!$('cutouts').value,before);
 await page.getByRole('button',{name:'Remove photo 1'}).click();await page.setInputFiles('#uploadPhoto',await photo(page,true));await page.waitForFunction(v=>$('picture').value&&$('picture').value!==v,before);const busy=await page.inputValue('#picture');await page.click('#photoLift');await page.getByText('The background is not plain enough').waitFor();assert.equal(await page.inputValue('#picture'),busy)
});
