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
 assert.equal(names.filter(n=>/^ads\/.*\.png$/.test(n)).length,16);for(const n of ['index.html','words.txt','promo.html','board.png','logo/logo.png','logo/mark.svg'])assert.ok(names.includes(n),n)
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
 assert.match(video.suggestedFilename(),/^promo-story\.(webm|mp4)$/)
});
