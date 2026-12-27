import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {accessible,make,visit} from './helpers.mjs';
const shop={others:'Bowls: 30\nPlates: 18',details:'Mugs: Thrown by hand. | 300 ml | Dishwasher safe\nBowls: Wide and shallow. | 22 cm | Choose size: Small, Large +6 | Choose glaze: Sage, Navy | Sample: How to care / Wash by hand',collections:'Table: Bowls, Plates\nMorning: Mugs',email:'hi@kiln.example',basket:'On',entry:'On',extras:'On',item:'Mugs',price:'24',brand:'Slow Kiln'};
test('a seller types details and collections, and the editor shows them and helps',async t=>{
 const page=await visit(t);await make(page);await page.evaluate(d=>{for(const k of ['item','price','others','email'])setField(k,d[k])},shop);await page.click('#web');await page.click('[data-panel=words]');
 await page.locator('#details').fill(shop.details);await page.locator('#collections').fill('Gifts: Vases');await page.getByText('needs a name, a colon and at least one of your products').waitFor();await page.locator('#collections').fill(shop.collections);await page.getByText('Buyers can look at one collection at a time.').waitFor();
 const view=page.frameLocator('#device iframe');await view.getByRole('heading',{name:'The shop'}).waitFor();assert.equal(await view.locator('.cards>li').count(),3)
});
test('in all six designs the exported shop opens a product, adds it and fits a phone',async t=>{
 const page=await visit(t);await make(page);const dir=await mkdtemp(join(tmpdir(),'lp-shop-'));
 for(const name of await page.evaluate(()=>Object.keys(designs))){
 const html=await page.evaluate(([d,name])=>window.page?.({...defaults,...d,template:name,scheme:''})??globalThis.eval('page')({...defaults,...d,template:name,scheme:''}),[shop,name]),file=join(dir,name+'.html');await writeFile(file,html);
 for(const width of [1280,390]){
 const out=await page.context().newPage();await out.emulateMedia({reducedMotion:'reduce'});await out.setViewportSize({width,height:800});await out.goto('file://'+file);await out.getByRole('button',{name:'Table',exact:true}).click();assert.equal(await out.locator('.cards>li:visible').count(),2,name);assert.equal(await out.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior),'auto','no gliding for someone who asked for less motion');
 await out.locator('summary[aria-label="Details: Bowls"]').click();const view=out.getByRole('dialog',{name:'Bowls'});await view.getByText('Wash by hand').waitFor();assert.deepEqual(await view.evaluate(v=>[v.scrollTop,v.scrollWidth>v.clientWidth]),[0,false],name);
 // What is picked in the window arrives in the order, with its price. What is not picked is asked for.
 await view.getByRole('button',{name:'Small'}).click();await view.getByRole('button',{name:'Large +$6'}).click();assert.equal(await view.locator('[aria-pressed=true]').count(),1,name);if(width===390)await accessible(out,name+' choices');
 await view.getByRole('link',{name:'Add Bowls to your order'}).click();await view.waitFor({state:'hidden'});await out.locator('#order [data-part=sum]').getByText('$36').waitFor();assert.deepEqual(await out.locator('#order select').evaluateAll(all=>all.map(x=>x.value)),['Large +$6',''],name);
 if(name==='Atelier'){await out.getByRole('link',{name:'Email this order'}).click();await out.getByText('Pick an option for each one first.').waitFor()}
 assert.equal(await out.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' '+width);await out.close()
 }}
});
