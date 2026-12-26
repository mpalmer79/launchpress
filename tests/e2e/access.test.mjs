import test from 'node:test';
import {accessible,fits,make,visit} from './helpers.mjs';
test('the whole workspace is accessible and fits',async t=>{
 await Promise.all([[1360,850],[390,844]].map(async([width,height])=>{
  const page=await visit(t,{width,height});await make(page);
  await page.waitForFunction(()=>!$('status').textContent||($('status').textContent=''));
  for(const panel of ['design','words','pictures','selling']){await page.evaluate(p=>openPanel(p),panel);await page.waitForTimeout(300);await accessible(page,panel+' '+width)}
  await page.evaluate(()=>document.body.classList.remove('sheet'));
  for(const id of ['board','ads','motion','plan','manage']){await page.click('#'+id);await page.waitForTimeout(400);await accessible(page,id+' '+width);await fits(page)}
  await page.click('#newOrder');await accessible(page,'order form '+width);await page.click('#closeBox');
  await page.click('#download');await accessible(page,'download '+width)
 }))
});
