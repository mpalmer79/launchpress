import test from 'node:test';
import assert from 'node:assert/strict';
import {accessible,make,visit} from './helpers.mjs';
// A wide black wordmark on a clear background, with empty space around it.
const wordmark=async page=>Buffer.from((await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1200;c.height=700;const x=c.getContext('2d');x.fillStyle='#101010';x.fillRect(200,300,800,120);return c.toDataURL('image/png')})).split(',')[1],'base64');
for(const [name,type,safari] of [['a browser that makes WebP','webp',false],['Safari, which cannot','png',true]])test('own logo in '+name,async t=>{
 const page=await visit(t);
 if(safari)await page.evaluate(()=>{const was=HTMLCanvasElement.prototype.toDataURL;HTMLCanvasElement.prototype.toDataURL=function(kind,q){return was.call(this,kind==='image/webp'?'image/png':kind,q)}});
 const file={name:'logo.png',mimeType:'image/png',buffer:await wordmark(page)},frame=await make(page);
 await page.setInputFiles('#uploadLogo',file);await page.getByText('Your logo is on everything now.').waitFor();
 const img=frame.locator('header .brand img.own');assert.ok((await img.getAttribute('src')).startsWith('data:image/'+type));
 assert.equal(await frame.locator('header .brand').textContent(),'','a wide logo replaces the name');assert.equal(await img.getAttribute('alt'),'Ember & Oak');
 const [w,h]=await img.evaluate(i=>[i.naturalWidth,i.naturalHeight]);assert.ok(Math.abs(w/h-800/120)<.1,'empty edges are cut away');await accessible(page,'logo');
 // Every ad picture, and the animated file, carry it too. Hiding the logo takes it out again.
 const ads=await page.evaluate(async()=>{
 const shot=async(d,scene)=>{const m=adModel(d,0),c=document.createElement('canvas');c.width=m.w;c.height=m.h;drawStudio(c,m,await readyModel(m),scene);return c.toDataURL()},on=fields(),off={...on,logo:'None'},same=[];
 for(const s of ['photo','split','headline','list','offer'])if(await shot(on,s)===await shot(off,s))same.push(s);
 return {same,file:studioMovie(adModel(on),on).includes(on.logoImage),hidden:JSON.stringify(adModel(off)).includes(on.logoImage)}
 });
 assert.deepEqual(ads,{same:[],file:true,hidden:false});
 if(safari){await page.setInputFiles('#uploadPhoto',file);await page.waitForFunction(()=>$('picture').value.startsWith('data:image/jpeg'))}
 await page.waitForFunction(()=>!localStorage.press2.includes('data:image')&&localStorage.press2.includes('local:'));await page.reload();
 assert.ok((await img.getAttribute('src')).startsWith('data:image/'+type));
 await page.click('#clearLogo');await page.waitForFunction(()=>!$('logoImage').value&&$('logo').value==='Show');
 await page.setInputFiles('#uploadLogo',{name:'x.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg/>')});await page.getByText('Choose a JPG, PNG or WebP logo').waitFor()
});
