// The paid plan, on a build whose Paddle is a stand-in on this machine.
import test from 'node:test';import assert from 'node:assert/strict';
import {visit,make,accessible,fits} from './helpers.mjs';import {device} from './device.mjs';
const url=process.env.E2E_PAID_URL,desk=(path,body={})=>fetch(process.env.E2E_PADDLE+path,{method:'POST',body:JSON.stringify(body)});
// Paddle's own script never loads in tests. This one only remembers how it was started.
const script="window.Paddle={Environment:{set:e=>{window.mode=e}},Initialize:o=>{window.started=o;setTimeout(()=>o.eventCallback({name:'checkout.loaded'}))}}";
const prepare=(next=device())=>async(page,context)=>{await context.route('https://cdn.paddle.com/**',r=>r.fulfill({contentType:'text/javascript',body:script}));await next(page,context)};
const join=async page=>{await page.click('#passNew');await page.check('#codeKept');await Promise.all([page.waitForEvent('load'),page.click('#codeDone')])};

test('design is free, a download asks for the plan, and paying opens everything',async t=>{
 const page=await visit(t,{url,width:390,height:844,prepare:prepare(),allow:/402/}),downloads=[];page.on('download',d=>downloads.push(d.suggestedFilename()));
 await make(page,'Handmade mugs for £24 called Slow Kiln. Email hello@kiln.example');
 await page.click('#download');await page.click('#kitPage');await page.getByText('Your design is ready.').waitFor();await page.getByText('$12 a month').waitFor();await page.locator('#planSignIn:enabled').waitFor();assert.ok(await page.isVisible('.planTest'));await fits(page);await accessible(page,'plan, signed out');
 // Every other way to take a file asks too.
 await page.click('#closePlan');for(const [tab,list] of [['board',['#logoSave','#boardSave']],['ads',['[data-save]','[data-print]','[data-saveworld]']],['motion',['#htmlMovie']],['plan',['#weekSave','#weekCalendar','[data-saveday]']]]){
 await page.click('#'+tab);for(const what of list){await page.locator(what).first().click();await page.locator('#planBox[open]').waitFor();await page.click('#closePlan')}
 }
 // Signing in comes back to the plan by itself.
 await page.click('#more summary');await page.click('#planButton');await page.locator('#planSignIn:enabled').click();assert.ok(await page.isVisible('#accountPlan'));await join(page);
 await page.locator('#planBuy:enabled').waitFor();await page.click('#closePlan');await page.click('#adoptLegacy');await page.waitForFunction(()=>$('brand').value==='Slow Kiln');
 await page.click('#more summary');await page.click('#cloudButton');await page.locator('#uploadCloud:enabled').click();await page.getByText('Saving to your private account is part of the plan.').waitFor();
 // Going back without paying changes nothing.
 await Promise.all([page.waitForURL(/checkout\?_ptxn=txn_/),page.locator('#planBuy:enabled').click()]);const id=new URL(page.url()).searchParams.get('_ptxn');
 await page.waitForFunction(()=>window.started);assert.deepEqual(await page.evaluate(()=>[mode,started.token]),['sandbox','test_token']);await fits(page);await accessible(page,'payment page');
 await page.evaluate(()=>started.eventCallback({name:'checkout.closed'}));await page.locator('#planBuy:enabled').waitFor();await Promise.all([page.waitForURL(/checkout/),page.click('#planBuy')]);assert.equal(new URL(page.url()).searchParams.get('_ptxn'),id);
 const sub=(await (await desk('/_paid/'+id)).json()).data;await page.waitForFunction(()=>window.started);await page.evaluate(()=>started.eventCallback({name:'checkout.completed'}));
 await page.getByText('Everything is open now.').waitFor();await page.getByText('You have the plan. It renews on').waitFor();assert.equal(await page.isVisible('#planBuy'),false);await accessible(page,'plan, paid');assert.deepEqual(downloads,[]);
 await page.click('#closePlan');await page.click('#download');const [file]=await Promise.all([page.waitForEvent('download'),page.click('#kitPage')]);assert.equal(file.suggestedFilename(),'index.html');await page.click('#closeKit');
 await page.click('#more summary');await page.click('#cloudButton');await page.locator('#uploadCloud:enabled').click();await page.getByText('Saved. Cloud version 1').waitFor();await page.click('#dismissCloud');
 // It ended at Paddle. The work can still be loaded, and a backup is free.
 await desk('/_change/'+sub,{status:'canceled'});await new Promise(r=>setTimeout(r,5000));await page.click('#more summary');await page.click('#planButton');await page.getByText('Your plan has ended.').waitFor();await page.locator('#planBuy:enabled').waitFor();await page.click('#closePlan');
 // Twice this menu was open but its buttons stayed hidden here, when a script opened it 6 ms after it closed. The cause is not confirmed,
 // so this now clicks like a person does everywhere else, and a failure says what touched the menu.
 await page.evaluate(()=>{window.menu=[];const note=(...x)=>menu.push([...x,Math.round(performance.now())]);for(const type of ['mousedown','mouseup','click','keydown'])document.addEventListener(type,e=>note(type,e.target.id||e.target.tagName,e.isTrusted),true);const own=Object.getOwnPropertyDescriptor(HTMLDetailsElement.prototype,'open');Object.defineProperty($('more'),'open',{get(){return own.get.call(this)},set(v){note('set',v,Error().stack.split('\n').slice(2,5).join(' < '));own.set.call(this,v)}});new MutationObserver(()=>note('now',$('more').open)).observe($('more'),{attributes:true})});
 await page.click('#more summary');const [backup]=await Promise.all([page.waitForEvent('download'),page.click('#backup')]);assert.equal(backup.suggestedFilename(),'launchpress-projects.json');
 await page.click('#more summary');await page.click('#cloudButton').catch(async e=>{throw Error(e.message+'\nMenu: '+JSON.stringify(await page.evaluate(()=>[window.menu??'the page was reloaded',$('more').open,$('cloudButton').checkVisibility(),getComputedStyle($('cloudButton')).display])))});await page.locator('#readCloud:enabled').waitFor()
});
test('sites without billing never mention a plan',async t=>{for(const where of [undefined,process.env.E2E_OWN_URL]){const page=await visit(t,where?{url:where}:{});await page.click('#skipWelcome');await page.click('#more summary');assert.equal(await page.isVisible('#planButton'),false)}});
