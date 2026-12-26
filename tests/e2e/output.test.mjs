import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {accessible,engine,make,visit} from './helpers.mjs';
test('downloads: the page works offline alone, and the kit holds everything',async t=>{
 const page=await visit(t);await make(page);
 await page.click('.ptabs [data-panel=selling]');await page.fill('#pay','http://example.org');await page.click('#download');
 assert.equal(await page.isDisabled('#kitAll'),true);await page.click('#kitIssues [data-go=pay]');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'pay');await page.fill('#pay','https://example.org/pay');
 await page.click('#download');
 const save=async id=>{const [file]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.click(id)]);return [file.suggestedFilename(),await readFile(await file.path())]};
 const [name,html]=await save('#kitPage');assert.equal(name,'index.html');
 const path=join(await mkdtemp(join(tmpdir(),'lp-page-')),'index.html');await writeFile(path,html);
 const context=await page.context().browser().newContext({...(engine==='webkit'?{}:{offline:true}),reducedMotion:'reduce',viewport:{width:390,height:844}}),alone=await context.newPage(),asked=[];
 // Playwright's WebKit cannot open a local file while offline. The list of requests below proves the same thing.
 alone.on('request',r=>{if(!/^(file|data):/.test(r.url()))asked.push(r.url())});
 await alone.goto('file://'+path);await alone.evaluate(()=>document.fonts.ready);
 assert.ok(await alone.evaluate(()=>document.fonts.check('40px "Instrument Serif"')));
 assert.equal(await alone.locator('a.buy').first().getAttribute('href'),'https://example.org/pay');assert.deepEqual(asked,[]);
 await accessible(alone,'exported page');await context.close();
 const [kit,zip]=await save('#kitAll');assert.equal(kit,'ember-oak-launch-kit.zip');
 const names=[];let at=zip.readUInt32LE(zip.length-6);
 for(let i=0;i<zip.readUInt16LE(zip.length-12);i++){const n=zip.readUInt16LE(at+28);names.push(zip.subarray(at+46,at+46+n).toString());at+=46+n}
 assert.equal(names.filter(n=>/^ads\/.*\.png$/.test(n)).length,16);for(const n of ['index.html','words.txt','promo.html','preview.png','board.png','print.pdf','print-shop.pdf','scenes/street.png','scenes/stall.png','scenes/parcel.png','logo/logo.png','logo/mark.svg'])assert.ok(names.includes(n),n)
});
test('the board leads to things to print, and they save as PDF with a code only when there is a link',async t=>{
 const page=await visit(t);await make(page,undefined,undefined,false);
 await page.click('.t-card .over');await page.waitForFunction(()=>document.querySelectorAll('canvas[data-paper]').length===6&&document.querySelector('canvas[data-paper=sticker]').width===600);
 // A code is the only pure black and white part of the price sign.
 const code=()=>page.evaluate(()=>{const c=document.querySelector('canvas[data-paper=sign]'),d=c.getContext('2d').getImageData(1700,900,600,700).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]===0)n++;return n});
 assert.equal(await code(),0);assert.match(await page.textContent('#printBox'),/Add a checkout link or email/);
 await page.click('.ptabs [data-panel=selling]');await page.fill('#pay','https://example.org/pay');
 await page.waitForFunction(()=>/opens your checkout page/.test(document.querySelector('#printBox').textContent));
 await page.waitForFunction(()=>{const d=document.querySelector('canvas[data-paper=sign]').getContext('2d').getImageData(1700,900,600,700).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]===0)n++;return n>10000});
 await accessible(page,'print');
 for(const [id,name,pages] of [['card','ember-oak-card.pdf',1],['all','ember-oak-print.pdf',6]]){
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-print='+id+']')]);assert.equal(file.suggestedFilename(),name);
  const text=(await readFile(await file.path())).toString('latin1');assert.ok(text.startsWith('%PDF'));assert.ok(text.includes('/Count '+pages+'/'));assert.ok(!text.includes('TrimBox'))
 }
 await page.check('#forShop');const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-print=card]')]);assert.equal(file.suggestedFilename(),'ember-oak-card-shop.pdf');
 assert.match((await readFile(await file.path())).toString('latin1'),/MediaBox\[0 0 270\.24 162\.24\]\/BleedBox\[0 0 270\.24 162\.24\]\/TrimBox\[9\.12 9\.12 261\.12 153\.12\]/);
 // Every piece keeps its middle exactly and has color right up to the new edge.
 const bad=await page.evaluate(async()=>{
 const d=fields(),draw=await printTools(d),bad=[];
 for(const [id,,,w,h] of prints){
 const c=document.createElement('canvas');draw(c,id);const o=withBleed(c,id,d),x=o.getContext('2d'),mid=(k,l,t)=>k.getContext('2d').getImageData(l,t,w>>1,h>>1).data.join();
 if(o.width!==w+76||o.height!==h+76||mid(c,w>>2,h>>2)!==mid(o,(w>>2)+38,(h>>2)+38))bad.push(id+' size');
 const all=x.getImageData(0,0,o.width,o.height).data;for(let i=3;i<all.length;i+=4)if(all[i]!==255){bad.push(id+' empty');break}
 const at=(X,Y)=>[...x.getImageData(X,Y,1,1).data].join(),y=h>>1;if(id!=='sticker'&&(at(37,y)!==at(38,y)||at(w+38,y)!==at(w+37,y)))bad.push(id+' seam');
 
 if(id!=='sticker'){const below=[...x.getImageData(0,h+38,w+76,38).data],edge=[...x.getImageData(0,h+37,w+76,1).data];if(below.some((v,i)=>v!==edge[i%edge.length]))bad.push(id+' repeats something near its edge')}
 if(id==='sticker'&&at(0,0)!==at(40+w/2|0,45))bad.push('sticker corner')
 }
 return bad
 });
 assert.deepEqual(bad,[]);
});
test('scenes show on the board, follow the design and save as pictures',async t=>{
 const page=await visit(t);await make(page,undefined,undefined,false);
 // The cloth on the stall has the shop's color.
 const read=()=>page.evaluate(()=>{const c=document.querySelector('canvas[data-world=stall]');return c?.width===1600?[...c.getContext('2d').getImageData(200,1100,1,1).data].join():''});
 await page.waitForFunction(()=>document.querySelector('canvas[data-world=stall]')?.width===1600&&document.querySelector('canvas[data-world=stall]').getContext('2d').getImageData(200,1100,1,1).data[3]===255);
 const before=await read();await page.locator('.looks button',{hasText:'Nocturne'}).click();
 await page.waitForFunction(old=>{const c=document.querySelector('canvas[data-world=stall]');return c?.width===1600&&[...c.getContext('2d').getImageData(200,1100,1,1).data].join()!==old},before);
 await page.locator('.t-world .over').first().click();await page.waitForFunction(()=>document.querySelectorAll('canvas[data-world]').length===3);await accessible(page,'scenes');
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('[data-saveworld=parcel]')]);assert.equal(file.suggestedFilename(),'ember-oak-parcel.png');
 const png=await readFile(await file.path());assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1600,1200])
});
