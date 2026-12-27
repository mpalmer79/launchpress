import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {engine,idea,make,visit} from './helpers.mjs';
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
test('when sound cannot start, the promo still saves, silent, and says so',async t=>{
 const page=await visit(t);await page.evaluate(()=>{AudioContext.prototype.resume=()=>new Promise(()=>{});
  // A video still reading from an address when it is released can fail to load.
  window.early=0;const films=[],make=document.createElement,drop=URL.revokeObjectURL;document.createElement=function(...a){const e=make.apply(this,a);if(a[0]==='video')films.push(e);return e};URL.revokeObjectURL=u=>{if(films.some(v=>v.getAttribute('src')===u))early++;drop.call(URL,u)}});
 await make(page);await page.click('#motion');await page.selectOption('#seconds','6');
 if(engine==='webkit')return page.waitForFunction(()=>/Use animated HTML/.test(document.querySelector('#movieStatus').textContent));
 await page.waitForFunction(()=>!document.querySelector('#recordMovie').disabled);
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:25000}),page.click('#recordMovie')]);
 await page.getByText('Saved without music, because sound could not start on this device.').waitFor();
 assert.ok(!(await readFile(await file.path())).includes('A_OPUS'),'no empty sound track');assert.equal(await page.evaluate(()=>early),0,'the check lets go of the video first')
});
test('leaving the promo while its sound is still waking up causes no error',async t=>{
 const page=await visit(t);await make(page,idea,0,false);await page.click('#motion');await page.waitForFunction(()=>!document.querySelector('#playMovie').disabled);
 // Firefox does this when the sound is slow to start.
 await page.evaluate(()=>{const p=AudioContext.prototype,close=p.close;p.resume=function(){return new Promise((_,no)=>{this.refuse=no})};p.close=function(){this.refuse?.(Error('Closed before resume completed'));window.refused=true;return close.call(this)}});
 await page.click('#playMovie');await page.click('#plan');await page.waitForFunction(()=>window.refused);await page.waitForTimeout(100);
});
