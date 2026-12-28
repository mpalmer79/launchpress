// The Launch Assistant in a real browser: where it opens, what it changes, where it leads, and what it leaves alone.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {accessible,fits,old,visit} from './helpers.mjs';
const shop=(name,more={})=>({template:'Atelier',scheme:'Linen',...JSON.parse(readFileSync('public/showcase/'+name+'.json','utf8')),email:'hello@example.com',...more});
const seed=(...projects)=>({press2:JSON.stringify({projects,sales:projects.map(()=>[])})});
const coach='#coach',ask=async(page,q)=>{const n=await page.locator('.coMsg').count();await page.fill('#coachAsk',q);await page.click('#coachForm button');await page.locator('.coMsg').nth(n).waitFor();return page.locator('.coMsg').nth(n)};
const at=page=>page.evaluate(()=>({view:viewNow(),tab,step:launchOpen?+fields().launchStep:0,focus:document.activeElement?.id}));

test('the assistant greets someone new, answers, and calls nobody',async t=>{
 const page=await visit(t),calls=[];await page.waitForLoadState('networkidle');
 page.on('request',r=>{if(!r.url().startsWith('data:')&&!/\/(launch|showcase)\//.test(r.url()))calls.push(r.url())});
 await page.click('#coachOpen');await page.locator('.coKinds button').first().waitFor();assert.match(await page.locator(coach).innerText(),/no project yet[\s\S]*not a generative AI/);
 await accessible(page,'assistant with no project');
 let a=await ask(page,'How does Launchpress work?');assert.match(await a.innerText(),/does not host/);
 a=await ask(page,'<img src=x onerror=alert(1)> what is the weather?');assert.match(await a.innerText(),/I do not have an answer for that/);assert.equal(await page.locator('#coachTalk img[src=x]').count(),0);assert.match(await a.locator('.coQ').innerText(),/<img src=x/);
 a=await ask(page,'Review my storefront');assert.match(await a.innerText(),/needs a project/);
 await page.locator('.coKinds button').first().click();assert.match(await page.locator('.coMsg').last().innerText(),/Open a sample/);
 assert.deepEqual(calls,[]);await fits(page);
 await page.keyboard.press('Escape');await page.locator(coach).waitFor({state:'hidden'});assert.equal((await at(page)).focus,'coachOpen');
 await page.click('#coachBand');await page.locator('.coMsg').last().getByRole('button',{name:'Start from scratch'}).click();assert.equal((await at(page)).view,'launch')
});
test('one question gets three answers from the example shops, and adds nothing to your projects',async t=>{
 const page=await visit(t),said=[],had=await page.evaluate(()=>JSON.stringify(projects));
 for(let i=0;i<3;i++){await page.locator('[data-coachshop]').nth(i).click();await page.locator('.coQ').waitFor();said.push(await page.locator('.coMsg').last().innerText());assert.match(await page.locator('#coachAbout').innerText(),/^Fictional example/);assert.equal(await page.locator('#coachTalk [data-review]').count(),0);await page.click('#coachClose')}
 assert.equal(new Set(said).size,3);assert.match(said[0],/pour/);assert.match(said[1],/packing list/);assert.match(said[2],/recipe/);
 await page.evaluate(()=>shopButtons()[0].click());await page.click('#coachOpen');await page.locator('#coachState').waitFor();
 assert.doesNotMatch(await page.locator('#coachTalk').innerText(),/no way to order|Yours now/);
 const a=await ask(page,'Suggest a tagline');assert.equal(await a.locator('[data-review]').count(),0);await accessible(page,'assistant beside an example');
 // Next to the bars of the window, never over them.
 for(const id of ['#shopClose','#shopCopy','#shopNext'])if(await page.locator(id).count())await page.click(id,{trial:true});
 await page.locator('#shopNext').click();await page.waitForFunction(()=>/Summit/.test(document.querySelector('#coachAbout').textContent));assert.doesNotMatch(await page.locator('#coachTalk').innerText(),/Bloom/);
 assert.equal(await page.evaluate(()=>JSON.stringify(projects)),had);
 await page.keyboard.press('Escape');await page.locator(coach).waitFor({state:'hidden'});assert.ok(await page.locator('#shopView').isVisible());
 await page.click('#coachOpen');await ask(page,'review my catalog');await page.locator('#coachTalk').getByRole('button',{name:'Use This Template'}).click();await page.locator('#shopView').waitFor({state:'hidden'});await page.waitForFunction(()=>viewNow()==='editor')
});
test('a suggestion changes the page only after a yes, and Undo takes it back',async t=>{
 const page=await visit(t,{seed:seed(shop('bloom-and-wick'))});await page.click('#carryOn');await page.waitForFunction(()=>viewNow()!=='');if((await at(page)).view==='launch')await page.click('#lExit');
 await page.click('#web');await page.click('#coachOpen');
 const was=await page.evaluate(()=>fields().headline),a=await ask(page,'Suggest a tagline');
 await a.locator('[data-option]').nth(1).click();await a.locator('textarea').fill('Candles for the slow hour');await a.locator('[data-review]').click();
 assert.equal(await page.evaluate(()=>fields().headline),was);assert.match(await a.locator('.coAsk').innerText(),new RegExp('Candles for the slow hour[\\s\\S]*'+was));await accessible(page,'a change to confirm');
 await a.locator('[data-no]').click();assert.equal(await page.evaluate(()=>fields().headline),was);
 await a.locator('[data-review]').click();await a.locator('[data-yes]').click();assert.equal(await page.evaluate(()=>fields().headline),'Candles for the slow hour');await page.frameLocator('#device iframe').getByText('Candles for the slow').first().waitFor();
 await a.locator('[data-undo]').click();assert.equal(await page.evaluate(()=>fields().headline),was);
 // Brackets are for the seller to fill in.
 const s=await ask(page,'Help improve my business description');await s.locator('textarea').fill('I pour candles. [How it started.]');await s.locator('[data-review]').click();await s.locator('[data-yes]').click();assert.match(await s.locator('.coErr').innerText(),/brackets/);
 // Colors are a change like any other.
 const c=await ask(page,'Recommend a color palette');await c.locator('[data-review]').first().click();const scheme=await page.evaluate(()=>fields().scheme);await c.locator('[data-yes]').click();assert.notEqual(await page.evaluate(()=>fields().scheme),scheme);
 // A second yes elsewhere: Undo here must not take back somebody's later work.
 await page.evaluate(()=>{$('brand').value='Changed Later';$('brand').dispatchEvent(new Event('input',{bubbles:true}));$('brand').dispatchEvent(new Event('change',{bubbles:true}))});await page.waitForFunction(()=>projects[active].brand==='Changed Later'||fields().brand==='Changed Later');
 await page.waitForFunction(()=>/Changed Later/.test(document.querySelector('#coachAbout').textContent))
});
test('a product description is applied to that product only, and the advice moves on',async t=>{
 const d=shop('summit-supply');d.details=d.details.split('\n').map(l=>/^Ridge boots/.test(l)?'':l).join('\n');
 const page=await visit(t,{seed:seed(d)});await page.click('#coachOpen');
 let a=await ask(page,'Which products are missing descriptions?');assert.match(await a.innerText(),/One product has no description/);assert.ok(await a.locator('.coGoods .thumb').count());
 const others=await page.evaluate(()=>products(projects[0]).filter(p=>p.name!=='Ridge boots').map(p=>p.description).join()),score=await page.evaluate(()=>readiness({...blank(),...projects[0]}).score);
 await a.locator('textarea').fill('High boots for wet, stony paths.');await a.locator('[data-review]').click();await a.locator('[data-yes]').click();
 await page.waitForFunction(()=>products(fields()).find(p=>p.name==='Ridge boots').description==='High boots for wet, stony paths.');assert.equal(await page.evaluate(()=>products(fields()).filter(p=>p.name!=='Ridge boots').map(p=>p.description).join()),others);
 const now=await page.evaluate(()=>readiness(fields()).score);assert.ok(now>score);await page.waitForFunction(n=>document.querySelector('#coachState strong').textContent===n+'%',now);
 a=await ask(page,'Which products are missing descriptions?');assert.match(await a.innerText(),/All six products have a description/)
});
test('the score, list and next step follow the project, and actions open the right place',async t=>{
 const page=await visit(t,{seed:seed(shop('bloom-and-wick',{delivery:'',policy:'',email:''}))});await page.click('#coachOpen');
 let a=await ask(page,'Create my launch checklist');await a.locator('details').evaluateAll(all=>{for(const d of all)d.open=true});
 assert.equal(await a.locator('.coTodo li').count(),26);assert.equal(await page.locator('#coachState strong').innerText(),await page.evaluate(()=>readiness({...blank(),...projects[0]}).score+'%'));
 // Straight to a field, with the caret in it. The panel stays beside it.
 await a.getByRole('button',{name:'Complete delivery information'}).click();await page.waitForFunction(()=>document.activeElement?.id==='delivery');assert.equal((await at(page)).step||4,4);
 await page.keyboard.type('Posted within three days.');await page.waitForFunction(()=>[...document.querySelectorAll('#coach .coTodo li.ok b')].some(b=>/How buyers receive it/.test(b.textContent)));
 for(const [q,button,check] of [['Which products need photographs?',/Add a product photo/,()=>launchOpen&&+fields().launchStep===3],['Review my catalog',/Open product catalog/,()=>launchOpen&&+fields().launchStep===3],['Review my brand',/Review brand settings/,()=>launchOpen&&+fields().launchStep===2],['Is my call to action clear?',/Add a way to order/,()=>/email$/.test(document.activeElement?.id)],['Write a social media post',/See the matching ads/,()=>!launchOpen&&tab==='ads'],['How does Launchpress work?',/Resume My Launch/,()=>launchOpen],['Review my storefront',/Preview storefront/,()=>!launchOpen&&tab==='web']]){
 a=await ask(page,q);await a.getByRole('button',{name:button}).first().click();await page.waitForFunction(check,null,{timeout:5000}).catch(()=>assert.fail(q+' led to '+page.url()))
 }
 a=await ask(page,'How do I export my launch kit?');await a.getByRole('button',{name:'Export launch kit'}).click();await page.locator('#kit').waitFor()
});
test('each project has its own talk, and it is gone after a reload',async t=>{
 const page=await visit(t,{seed:seed(shop('bloom-and-wick'),shop('nourish-kitchen'))});await page.evaluate(()=>{openProject(0);closeWelcome()});await page.click('#coachOpen');
 await ask(page,'Review my catalog');assert.match(await page.locator('#coachTalk').innerText(),/candle/i);
 await page.selectOption('#project','1');await page.waitForFunction(()=>/Nourish/.test(document.querySelector('#coachAbout').textContent));
 assert.equal(await page.locator('.coMsg').count(),1);assert.doesNotMatch(await page.locator(coach).innerText(),/Bloom|candle/i);
 assert.doesNotMatch(await page.evaluate(()=>JSON.stringify({...localStorage})),/Review my catalog/);
 await page.reload();await page.waitForFunction(()=>samplesDone);assert.ok(!await page.locator(coach).isVisible());assert.equal(await page.locator('.coMsg').count(),0)
});
test('beside the guide it covers no button, and a phone gets the whole screen and the way back',async t=>{
 for(const width of [1100,1360,1680]){
 const page=await visit(t,{width,seed:seed(shop('bloom-and-wick'))});await page.waitForFunction(()=>samplesDone);await page.evaluate(()=>resumeLaunch(3));await page.click('#coachOpen');await page.locator(coach).waitFor();
 for(const id of ['#lExit','#lNext','#lBack','.lSteps button:last-child'])if(await page.locator(id).count()&&await page.locator(id).first().isVisible())await page.locator(id).first().click({trial:true});
 for(const b of await page.locator('#lForm button:visible').all())await b.click({trial:true});await fits(page);
 await page.click('#lExit');await page.click('#coachClose');await page.click('#coachOpen');for(const b of ['#download','#web','#ads','#more summary','#undo'])if(await page.locator(b).isEnabled())await page.locator(b).click({trial:true});await fits(page);
 const gap=await page.evaluate(()=>{const r=id=>document.querySelector(id).getBoundingClientRect(),last=[...document.querySelectorAll('#tabs button')].at(-1).getBoundingClientRect();return Math.min(r('#save').width?r('#save').left:1e4,r('#more').left)-last.right});assert.ok(gap>=0,width+': the tabs leave room, '+gap)
 }
 const page=await visit(t,{width:390,height:844,seed:seed(shop('bloom-and-wick',{callout:''}))});await page.waitForFunction(()=>samplesDone);await page.evaluate(()=>closeWelcome());await page.click('#web');await page.click('#coachOpen');await page.waitForFunction(()=>$('coach').getAnimations().every(a=>a.playState==='finished'));
 const box=await page.locator(coach).boundingBox();assert.deepEqual([box.x,box.y,box.width,box.height],[0,0,390,844]);assert.equal(await page.evaluate(()=>$('shell').inert),true);await accessible(page,'assistant on a phone');await fits(page);
 for(const q of ['Review my catalog','Recommend a color palette','Am I ready to launch?','Build a seven-day marketing plan','Suggest a launch campaign','What can you help with?']){await ask(page,q);assert.ok(await page.evaluate(()=>$('coachTalk').scrollWidth<=$('coachTalk').clientWidth),q)}
 await accessible(page,'answers on a phone');for(const b of await page.locator('#coach button:visible').all()){const r=await b.boundingBox();assert.ok(r.height>=24,'big enough to press')}
 await page.goBack();await page.locator(coach).waitFor({state:'hidden'});assert.equal((await at(page)).view,'editor');assert.equal(await page.evaluate(()=>$('shell').inert),false);
 await page.click('#coachOpen');const a=await ask(page,'Is my call to action clear?');await a.getByRole('button',{name:'Set the order button'}).or(a.getByRole('button',{name:/Write a closing line/})).first().click();await page.locator(coach).waitFor({state:'hidden'});assert.match((await at(page)).focus,/callout|closing/)
});
test('a page in the earlier design is read, and keeps its exact look',async t=>{
 const page=await visit(t,{seed:{press2:JSON.stringify(old.workspace)}});await page.waitForFunction(()=>samplesDone);await page.evaluate(()=>closeWelcome());
 const was=await page.evaluate(()=>page(fields()));await page.click('#coachOpen');for(const q of ['Review my brand','Recommend a color palette','Organize my product collections','Which product should I feature?','Am I ready to launch?'])await ask(page,q);assert.equal(await page.evaluate(()=>page(fields())),was)
});

// The one button that opens it. "Where" is what a view leaves in that corner.
const clear=page=>page.evaluate(()=>{
 const b=$('coachOpen'),r=b.getBoundingClientRect(),off=[...document.querySelectorAll('#topbar *,#tabs *,#openSheet,.lTop *,#lFoot *,.shopBar *,.shopFoot *,#device iframe,#lDevice iframe,#shopStage iframe')].filter(el=>el.checkVisibility()&&!b.contains(el)).filter(el=>{const q=el.getBoundingClientRect(),view=el.closest('#welcome,#launch,#shell,#shopView'),open=$('shopView').open?$('shopView'):!$('welcome').hidden?$('welcome'):launchOpen?$('launch'):$('shell');return view===open&&q.width&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top});
 return {all:[...document.querySelectorAll('button')].filter(x=>x.checkVisibility()&&/Chat with our assistant|^Assistant$|Ask about this shop/.test(x.textContent.trim())).length,text:b.innerText.trim(),icon:Boolean(b.querySelector('svg').getBoundingClientRect().width),right:innerWidth-r.right,bottom:innerHeight-r.bottom,width:r.width,height:r.height,lines:b.querySelector('span').getClientRects().length,over:off.filter(el=>el.closest('#lView')||!document.body.classList.contains('peeking')).map(el=>el.id||el.className||el.tagName),wide:document.documentElement.scrollWidth-innerWidth,top:document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')?.id,foot:($('shopView').open?document.querySelector('.shopFoot'):!$('welcome').hidden?null:document.body.classList.contains('peeking')?null:launchOpen?$('lFoot'):innerWidth<=860?$('tabs'):null)?.offsetHeight||0}
});
test('one button opens it from every view, in the same corner, and covers no control',async t=>{
 await Promise.all([[320,640],[390,844],[768,1024],[1024,768],[1440,900]].map(async([width,height])=>{
 const page=await visit(t,{width,height,seed:seed(shop('bloom-and-wick'))}),phone=width<=860,sizes=new Set();await page.waitForFunction(()=>samplesDone);
 const check=async where=>{await page.waitForFunction(()=>$('coachOpen').checkVisibility());await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const at=await clear(page),say=width+' '+where+' '+JSON.stringify(at);
 assert.equal(at.all,1,say);assert.equal(at.text,'Chat with our assistant',say);assert.ok(at.icon&&at.lines===1&&at.height>=44&&at.wide<=0,say);assert.deepEqual(at.over,[],say);assert.equal(at.top,'coachOpen',say);
 assert.equal(Math.round(at.right),width<=360?8:phone?12:20,say);assert.equal(Math.round(at.bottom-at.foot),phone?12:16,say);if(await page.evaluate(()=>viewNow()==='editor')&&await page.locator('#openSheet').isVisible()){const e=await page.locator('#openSheet').boundingBox(),b=await page.locator('#coachOpen').boundingBox();assert.ok(Math.abs(e.y-b.y)<=1&&b.x-e.x-e.width>=8,say+' beside Edit')}sizes.add(Math.round(at.width)+' '+Math.round(at.height))};
 // The end of what scrolls can be moved clear of the button.
 const end=async(where,box,last)=>{await page.evaluate(box=>{const el=document.querySelector(box);el.scrollTop=el.scrollHeight},box);const gap=await page.evaluate(last=>$('coachOpen').getBoundingClientRect().top-Math.max(...[...document.querySelectorAll(last)].filter(x=>x.checkVisibility()).map(x=>x.getBoundingClientRect().bottom)),last);assert.ok(gap>=0,width+' the end of '+where+': '+gap)};
 await check('home');for(let i=0;i<3;i++){await page.evaluate(i=>shopButtons()[i].click(),i);for(const kind of ['page','ads','promo']){await page.click('#shopKind [data-show='+kind+']');await check('example '+kind)}await page.click('#shopClose');await check('home again')}
 await page.evaluate(()=>openLaunch());await check('start');
 for(const n of [1,2,3,4,5]){await page.evaluate(n=>resumeLaunch(n),n);await check('step '+n);if(phone){await end('step '+n,'#lForm','#lForm button,#lForm input,#lForm textarea');await page.click('#lPeek');await check('preview');await page.click('#lUnpeek')}}
 await page.click('#lExit');for(const tab of ['board','web','ads','motion','plan','manage']){await page.click('#'+tab);await check(tab);if(tab!=='web')await end(tab,'#view','#view button,#view input,#view select')}
 if(!phone){await page.click('#motion');await page.locator('.movieTools .primary').click({trial:true})}
 assert.equal(sizes.size,1,width+': one size everywhere '+[...sizes]);
 // Out of the way of the panel and of windows, and back afterwards.
 await page.click('#coachOpen');await page.locator(coach).waitFor();assert.ok(!await page.locator('#coachOpen').isVisible());await page.keyboard.press('Escape');await page.locator(coach).waitFor({state:'hidden'});assert.equal((await at(page)).focus,'coachOpen');
 await page.click('#download');await page.locator('#kit').waitFor();assert.ok(!await page.locator('#coachOpen').isVisible());await page.click('#closeKit');await check('after a window');
 if(phone){await page.click('#web');await page.click('#openSheet');assert.ok(!await page.locator('#coachOpen').isVisible());await page.click('#closeSheet');await check('after the sheet')}
 await page.evaluate(()=>{$('filming').hidden=false});assert.ok(!await page.locator('#coachOpen').isVisible());await page.evaluate(()=>{$('filming').hidden=true});
 // Keyboard only, with a focus ring.
 await page.evaluate(()=>{document.activeElement.blur();$('coachOpen').previousElementSibling.focus?.()});for(let i=0;i<150&&(await at(page)).focus!=='coachOpen';i++)await page.keyboard.press('Tab');assert.equal((await at(page)).focus,'coachOpen');assert.notEqual(await page.evaluate(()=>getComputedStyle($('coachOpen')).outlineStyle),'none');
 await page.keyboard.press('Enter');await page.locator(coach).waitFor();await page.click('#coachClose');await page.locator(coach).waitFor({state:'hidden'});await accessible(page,'the button at '+width)
 }))
});
test('the button in an example asks about that example, and no exported page has it',async t=>{
 const page=await visit(t,{seed:seed(shop('bloom-and-wick'))});await page.waitForFunction(()=>samplesDone);
 await page.evaluate(()=>shopButtons()[1].click());await page.click('#coachOpen');await page.waitForFunction(()=>/^Fictional example/.test($('coachAbout').textContent));await page.keyboard.press('Escape');await page.locator(coach).waitFor({state:'hidden'});assert.equal((await at(page)).focus,'coachOpen');
 await page.click('#shopClose');await page.waitForFunction(()=>$('coachOpen').parentNode===document.body);await page.click('#coachOpen');await page.waitForFunction(()=>/^Looking at Bloom/.test($('coachAbout').textContent));
 assert.doesNotMatch(await page.evaluate(()=>page(fields())),/coachOpen|Chat with our assistant|Launch Assistant/)
});
