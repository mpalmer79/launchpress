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
 assert.equal(names.filter(n=>/^ads\/.*\.png$/.test(n)).length,16);for(const n of ['index.html','words.txt','promo.html','board.png','print.pdf','scenes/street.png','scenes/stall.png','scenes/parcel.png','logo/logo.png','logo/mark.svg'])assert.ok(names.includes(n),n)
});
test('ads and promo draw, and the promo records',async t=>{
 const page=await visit(t);await make(page);await page.click('#ads');
 const inked=sel=>page.waitForFunction(sel=>[...document.querySelectorAll(sel)].every(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,seen=new Set();for(let i=0;i<d.length;i+=4004)seen.add(d[i]+','+d[i+1]+','+d[i+2]);return seen.size>2}),sel);
 await inked('.adGrid canvas');await page.click('[data-format="2"]');await inked('.adGrid canvas');
 await page.click('#motion');await page.selectOption('#seconds','6');await inked('#screen');
 if(engine==='webkit'&&await page.isDisabled('#recordMovie')){
  // Linux WebKit cannot record. The seller must be told, and the animated page must still save.
  assert.match(await page.textContent('#movieStatus'),/Use animated HTML/);
  const [html]=await Promise.all([page.waitForEvent('download'),page.click('#htmlMovie')]);assert.equal(html.suggestedFilename(),'promo-story.html');return
 }
 const [video]=await Promise.all([page.waitForEvent('download',{timeout:25000}).catch(async e=>{throw Error(e.message+' Status: '+await page.textContent('#movieStatus'))}),page.click('#recordMovie')]);
 assert.match(video.suggestedFilename(),/^promo-story\.(webm|mp4)$/);
 // Listen to the file: it must hold sound, about as long as the promo.
 const heard=bytes=>page.evaluate(async text=>{const raw=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),a=new AudioContext();try{const s=await a.decodeAudioData(raw.buffer),x=s.getChannelData(0);let e=0;for(const v of x)e+=v*v;return {seconds:s.duration,level:Math.sqrt(e/x.length)}}catch{return null}finally{a.close()}},bytes.toString('base64'));
 const sound=await heard(await readFile(await video.path()));assert.ok(sound?.level>.02&&sound.seconds>4.5&&sound.seconds<8,JSON.stringify(sound));
 await page.selectOption('#music','None');await page.waitForFunction(()=>/with no sound/.test(document.querySelector('#movieStatus').textContent));
 const [quiet]=await Promise.all([page.waitForEvent('download',{timeout:25000}),page.click('#recordMovie')]);assert.equal(await heard(await readFile(await quiet.path())),null)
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
  const text=(await readFile(await file.path())).toString('latin1');assert.ok(text.startsWith('%PDF'));assert.ok(text.includes('/Count '+pages+'/'))
 }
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
test('the saved animated promo plays its music once, in step, and pauses with the picture',async t=>{
 const page=await visit(t);await make(page);await page.click('#motion');await page.waitForFunction(()=>!document.querySelector('#playMovie').disabled);
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('#htmlMovie')]);
 const path=join(await mkdtemp(join(tmpdir(),'lp-promo-')),'promo.html');await writeFile(path,await readFile(await file.path()));
 const alone=await page.context().newPage();
 await alone.addInitScript(()=>{window.log=[];const p=AudioBufferSourceNode.prototype;for(const k of ['start','stop']){const was=p[k];p[k]=function(...a){log.push(k+(k==='start'?Math.round(a[1]):''));return was.apply(this,a)}}});
 await alone.goto('file://'+path);await alone.waitForFunction(()=>document.querySelector('canvas').getContext('2d').getImageData(540,900,1,1).data[3]===255);
 assert.deepEqual(await alone.evaluate(()=>log),[],'nothing sounds before a click');
 await alone.click('button');await alone.waitForTimeout(700);assert.deepEqual(await alone.evaluate(()=>log),['start0']);
 await alone.click('button');assert.deepEqual(await alone.evaluate(()=>log),['start0','stop'])
});
