// The first page is where a plain visit starts. Only the view starts over: pages, drafts and the place in the guide stay.
import test from 'node:test';
import assert from 'node:assert/strict';
import {accessible,fits,make,old,visit} from './helpers.mjs';
const at=(page,n)=>page.waitForFunction(n=>launch.dataset.step===String(n)&&!launchStarting,n),home=page=>page.locator('#launchHero').waitFor(),ready=page=>page.locator('body:not(.loading)').waitFor();
const work=page=>page.evaluate(()=>JSON.stringify([projects,active])),address=page=>page.evaluate(()=>location.hash),atHome=page=>page.evaluate(()=>viewNow()==='');
const seed={press2:JSON.stringify(old.workspace)},samples=async page=>page.waitForFunction(()=>samplesDone);
test('a first visit starts on the first page, with nothing to continue',async t=>{
 const page=await visit(t);await home(page);assert.equal(await page.locator('#carryOn').isVisible(),false);await page.locator('#startLaunch').waitFor();assert.equal(await address(page),'');
 const fresh=await page.context().browser().newPage({baseURL:page.url()});await fresh.goto('/#editor');await home(fresh);assert.equal(await address(fresh),'','an editor with nothing in it is not a place to land');await fresh.close()
});
test('someone with saved pages also starts on the first page, and goes on where the work was',async t=>{
 const page=await visit(t,{seed});await ready(page);await home(page);await page.getByRole('button',{name:'Continue My Project'}).waitFor();await page.locator('#startLaunch').waitFor();await page.locator('#heroNote').getByText('Last open: Trail Notes.').waitFor();await accessible(page,'first page for a returning visitor');
 const was=await work(page);await page.click('#carryOn');await page.locator('#welcome').waitFor({state:'hidden'});assert.equal(await page.inputValue('#brand'),'Trail Notes');assert.equal(await address(page),'#editor');assert.equal(await work(page),was);assert.equal(await page.evaluate(()=>shell.inert),false)
});
test('the plain address shows the first page again, and what was typed is still there',async t=>{
 const page=await visit(t);await make(page);await page.click('[data-panel=words]');await page.fill('#brand','Harbor Light');await page.click('#ads');
 await page.goto('/');await ready(page);await home(page);await page.locator('#heroNote').getByText('Harbor Light').waitFor();
 await page.click('#carryOn');assert.equal(await page.inputValue('#brand'),'Harbor Light');assert.equal(await page.evaluate(()=>projects.length),1)
});
test('a refresh, a reopened tab and a saved address keep the view they name',async t=>{
 const page=await visit(t);await make(page);assert.equal(await address(page),'#editor');const was=await work(page);await page.reload();await ready(page);assert.equal(await page.evaluate(()=>viewNow()),'editor');assert.equal(await work(page),was);
 const again=await page.context().newPage();await again.goto(page.url());await ready(again);await samples(again);assert.equal(await again.evaluate(()=>viewNow()),'editor');await again.close();
 await page.click('#plan');await page.click('#guideButton');await at(page,1);assert.equal(await address(page),'#launch');await page.locator('#lSteps [data-step="4"]').click();await at(page,4);await page.reload();await at(page,4);assert.equal(await address(page),'#launch')
});
test('a launch left halfway is resumed at its step from the first page',async t=>{
 const page=await visit(t);await page.click('#startLaunch');await page.click('[data-sample=craft]');await at(page,1);await page.fill('#l-brand','North Kiln');await page.locator('#lSteps [data-step="3"]').click();await at(page,3);
 await page.goto('/');await home(page);await page.getByRole('button',{name:'Resume My Launch'}).click();await at(page,3);assert.deepEqual(await page.evaluate(()=>[fields().brand,projects.length]),['North Kiln',1]);
 // Home and Save and close are different: after closing the guide there is a project to continue, not a launch to resume.
 await page.click('#homeLaunch');await page.getByRole('button',{name:'Resume My Launch'}).click();await at(page,3);await page.click('#lExit');await page.click('#homeEditor');await page.getByRole('button',{name:'Continue My Project'}).waitFor()
});
test('Home and the Back button leave work alone',async t=>{
 const page=await visit(t);await make(page);await page.click('[data-panel=words]');await page.fill('#about','Typed a moment ago');await page.click('#homeEditor');await home(page);assert.equal(await address(page),'');
 assert.ok((await page.evaluate(()=>localStorage.press2)).includes('Typed a moment ago'),'saved on the way out');await page.goBack();await page.locator('#welcome').waitFor({state:'hidden'});assert.equal(await page.inputValue('#about'),'Typed a moment ago');
 // With a window open, Back closes the window only.
 await page.click('#download');await page.locator('#kit[open]').waitFor();await page.goBack();await page.locator('#kit').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>viewNow()+location.hash),'editor#editor');
 await page.click('#undo');assert.notEqual(await page.inputValue('#about'),'Typed a moment ago','undo still works after a trip home')
});
test('a product still being typed is kept, saved or asked about, never dropped',async t=>{
 const page=await visit(t),asked=[];let answer=false;page.on('dialog',d=>{asked.push(d.message());answer?d.accept():d.dismiss()});
 await page.click('#startLaunch');await page.click('[data-sample=craft]');await at(page,1);await page.locator('#lSteps [data-step="3"]').click();await at(page,3);await page.click('[data-product=add]');await page.fill('#p-description','No name yet');
 await page.click('#homeLaunch');assert.equal(await page.inputValue('#p-description'),'No name yet');await page.goBack();await page.waitForFunction(()=>location.hash==='#launch');assert.equal(await page.inputValue('#p-description'),'No name yet');assert.equal(asked.length,2);assert.match(asked[0],/not finished/);
 await page.fill('#p-name','Tall jug');await page.fill('#p-price','44');await page.click('#homeLaunch');await home(page);assert.equal(asked.length,2);assert.ok(await page.evaluate(()=>products(projects[active]).some(p=>p.name==='Tall jug'&&p.description==='No name yet')))
});
test('a new launch from the first page leaves saved pages as they were',async t=>{
 const page=await visit(t,{seed});await ready(page);const list=()=>page.evaluate(n=>JSON.stringify(projects.slice(0,n).map(p=>[p.brand,p.item,p.price,p.sales,p.picture])),old.workspace.projects.length),was=await list();
 await page.click('#startLaunch');await page.click('[data-sample=pets]');await at(page,1);assert.equal(await list(),was);await page.click('#homeLaunch');await page.locator('#heroNote').getByText('Muddy Paws Club').waitFor();
 await page.goto('/');await ready(page);await home(page);assert.equal(await list(),was)
});
test('signing in is not lost, and pages from before signing in are still offered',async t=>{
 const page=await visit(t,{user:'home@example.org',seed});await ready(page);await home(page);await page.click('#carryOn');await page.click('#adoptLegacy');await page.waitForFunction(n=>projects.length>=n,old.workspace.projects.length);
 await page.goto('/');await ready(page);await home(page);assert.equal(await page.evaluate(()=>Boolean(account)),true);await page.getByRole('button',{name:'Continue My Project'}).click();assert.ok(await page.evaluate(()=>projects.some(p=>p.brand==='Trail Notes')))
});
test('on a phone, Home is in reach everywhere and Back returns to the first page',async t=>{
 const page=await visit(t,{width:390,height:844,seed});await ready(page);await home(page);
 const box=async id=>{const b=await page.locator(id).boundingBox();assert.ok(b.width>=44&&b.height>=44&&b.x>=0&&b.x+b.width<=390&&b.y+b.height<=844,id+' '+JSON.stringify(b))};
 await box('#carryOn');await box('#startLaunch');await fits(page);await page.tap('#carryOn');await page.locator('#welcome').waitFor({state:'hidden'});await page.getByRole('button',{name:'Home',exact:true}).waitFor();
 for(const tab of ['web','ads','motion','plan','manage']){await page.tap('#'+tab);await box('#homeEditor');await fits(page)}
 await accessible(page,'editor on a phone');await page.goBack();await home(page);assert.equal(await atHome(page),true);
 await page.tap('#startLaunch');await page.tap('[data-sample=food]');await at(page,1);for(const n of [2,3,4,5]){await page.evaluate(n=>document.querySelector('#lSteps [data-step="'+n+'"]').click(),n);await at(page,n);await box('#homeLaunch');await fits(page)}
 await accessible(page,'guide on a phone');await page.tap('#homeLaunch');await page.getByRole('button',{name:'Resume My Launch'}).waitFor()
});
test('nothing in the top bars covers anything else, at any width',async t=>{
 const page=await visit(t,{seed});await ready(page);await page.click('#carryOn');await page.evaluate(()=>{$('brand').value='A shop with quite a long name';render()});
 const clash=()=>page.evaluate(()=>{const top=launchOpen?'.lTop':'#shell',list=[...document.querySelectorAll(top+' :is(button,select,summary,.logo)')].filter(e=>e.checkVisibility()&&!e.closest('#work,.menu div')).map(e=>[e.id||e.className||e.textContent,e.getBoundingClientRect()]);return list.flatMap(([a,x],i)=>list.slice(i+1).filter(([,y])=>x.right-y.left>1&&y.right-x.left>1&&x.bottom-y.top>1&&y.bottom-x.top>1).map(([b])=>innerWidth+' '+a+' '+b))});
 const all=async()=>{const out=[];for(const width of [360,390,600,760,761,861,900,1000,1180,1181,1280,1380,1381,1440,1561,1920,1921]){await page.setViewportSize({width,height:850});out.push(...await clash())}return out};
 assert.deepEqual(await all(),[]);await page.evaluate(()=>openLaunch());await page.click('[data-sample=craft]');await at(page,1);assert.deepEqual(await all(),[])
});
