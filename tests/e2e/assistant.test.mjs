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
 page.on('request',r=>{if(!r.url().startsWith('data:')&&!/\/(launch|showcase)\/|\/(sums|handbook|compose|talk)(-\w+)?\.js$/.test(r.url()))calls.push(r.url())});
 await page.click('#coachHome');await page.locator('.coKinds button').first().waitFor();assert.match(await page.locator(coach).innerText(),/no project yet[\s\S]*not a generative AI/);
 await accessible(page,'assistant with no project');
 let a=await ask(page,'How does Launchpress work?');assert.match(await a.innerText(),/does not host/);
 a=await ask(page,'<img src=x onerror=alert(1)> what is the weather?');assert.match(await a.innerText(),/outside what I know/);assert.equal(await page.locator('#coachTalk img[src=x]').count(),0);assert.match(await a.locator('.coQ').innerText(),/<img src=x/);
 a=await ask(page,'Review my storefront');assert.match(await a.innerText(),/needs a project/);
 await page.locator('.coKinds button').first().click();assert.match(await page.locator('.coMsg').last().innerText(),/Open a sample/);
 assert.deepEqual(calls,[]);await fits(page);
 await page.keyboard.press('Escape');await page.locator(coach).waitFor({state:'hidden'});assert.equal((await at(page)).focus,'coachHome');
 await page.click('#coachBand');await page.locator('.coMsg').last().getByRole('button',{name:'Start from scratch'}).click();assert.equal((await at(page)).view,'launch')
});
test('one question gets three answers from the example shops, and adds nothing to your projects',async t=>{
 const page=await visit(t),said=[],had=await page.evaluate(()=>JSON.stringify(projects));
 for(let i=0;i<3;i++){await page.locator('[data-coachshop]').nth(i).click();await page.locator('.coQ').waitFor();said.push(await page.locator('.coMsg').last().innerText());assert.match(await page.locator('#coachAbout').innerText(),/^Fictional example/);assert.equal(await page.locator('#coachTalk [data-review]').count(),0);await page.click('#coachClose')}
 assert.equal(new Set(said).size,3);assert.match(said[0],/pour/);assert.match(said[1],/packing list/);assert.match(said[2],/recipe/);
 await page.evaluate(()=>shopButtons()[0].click());await page.click('#shopAsk');await page.locator('#coachState').waitFor();
 assert.doesNotMatch(await page.locator('#coachTalk').innerText(),/no way to order|Yours now/);
 const a=await ask(page,'Suggest a tagline');assert.equal(await a.locator('[data-review]').count(),0);await accessible(page,'assistant beside an example');
 // Next to the bars of the window, never over them.
 for(const id of ['#shopClose','#shopCopy','#shopNext'])if(await page.locator(id).count())await page.click(id,{trial:true});
 await page.locator('#shopNext').click();await page.waitForFunction(()=>/Summit/.test(document.querySelector('#coachAbout').textContent));assert.doesNotMatch(await page.locator('#coachTalk').innerText(),/Bloom/);
 assert.equal(await page.evaluate(()=>JSON.stringify(projects)),had);
 await page.keyboard.press('Escape');await page.locator(coach).waitFor({state:'hidden'});assert.ok(await page.locator('#shopView').isVisible());
 await page.click('#shopAsk');await ask(page,'review my catalog');await page.locator('#coachTalk').getByRole('button',{name:'Use This Template'}).click();await page.locator('#shopView').waitFor({state:'hidden'});await page.waitForFunction(()=>viewNow()==='editor')
});
test('a suggestion changes the page only after a yes, and Undo takes it back',async t=>{
 const page=await visit(t,{seed:seed(shop('bloom-and-wick'))});await page.click('#carryOn');await page.waitForFunction(()=>viewNow()!=='');if((await at(page)).view==='launch')await page.click('#lExit');
 await page.click('#web');await page.click('#coachEditor');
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
 const page=await visit(t,{seed:seed(d)});await page.click('#coachHome');
 let a=await ask(page,'Which products are missing descriptions?');assert.match(await a.innerText(),/One product has no description/);assert.ok(await a.locator('.coGoods .thumb').count());
 const others=await page.evaluate(()=>products(projects[0]).filter(p=>p.name!=='Ridge boots').map(p=>p.description).join()),score=await page.evaluate(()=>readiness({...blank(),...projects[0]}).score);
 await a.locator('textarea').fill('High boots for wet, stony paths.');await a.locator('[data-review]').click();await a.locator('[data-yes]').click();
 await page.waitForFunction(()=>products(fields()).find(p=>p.name==='Ridge boots').description==='High boots for wet, stony paths.');assert.equal(await page.evaluate(()=>products(fields()).filter(p=>p.name!=='Ridge boots').map(p=>p.description).join()),others);
 const now=await page.evaluate(()=>readiness(fields()).score);assert.ok(now>score);await page.waitForFunction(n=>document.querySelector('#coachState strong').textContent===n+'%',now);
 a=await ask(page,'Which products are missing descriptions?');assert.match(await a.innerText(),/All six products have a description/)
});
test('the score, list and next step follow the project, and actions open the right place',async t=>{
 const page=await visit(t,{seed:seed(shop('bloom-and-wick',{delivery:'',policy:'',email:'',shotA:''}))});await page.click('#coachHome');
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
 const page=await visit(t,{seed:seed(shop('bloom-and-wick'),shop('nourish-kitchen'))});await page.evaluate(()=>{openProject(0);closeWelcome()});await page.click('#coachEditor');
 await ask(page,'Review my catalog');assert.match(await page.locator('#coachTalk').innerText(),/candle/i);
 await page.selectOption('#project','1');await page.waitForFunction(()=>/Nourish/.test(document.querySelector('#coachAbout').textContent));
 assert.equal(await page.locator('.coMsg').count(),1);assert.doesNotMatch(await page.locator(coach).innerText(),/Bloom|candle/i);
 assert.doesNotMatch(await page.evaluate(()=>JSON.stringify({...localStorage})),/Review my catalog/);
 await page.reload();await page.waitForFunction(()=>samplesDone);assert.ok(!await page.locator(coach).isVisible());assert.equal(await page.locator('.coMsg').count(),0)
});
test('beside the guide it covers no button, and a phone gets the whole screen and the way back',async t=>{
 for(const width of [1100,1360,1680]){
 const page=await visit(t,{width,seed:seed(shop('bloom-and-wick'))});await page.waitForFunction(()=>samplesDone);await page.evaluate(()=>resumeLaunch(3));await page.click('#coachLaunch');await page.locator(coach).waitFor();
 for(const id of ['#lExit','#lNext','#lBack','#coachLaunch','.lSteps button:last-child'])if(await page.locator(id).count()&&await page.locator(id).first().isVisible())await page.locator(id).first().click({trial:true});
 for(const b of await page.locator('#lForm button:visible').all())await b.click({trial:true});await fits(page);
 await page.click('#lExit');await page.click('#coachClose');await page.click('#coachEditor');for(const b of ['#download','#web','#ads','#more summary','#undo'])if(await page.locator(b).isEnabled())await page.locator(b).click({trial:true});await fits(page);
 const gap=await page.evaluate(()=>{const r=id=>document.querySelector(id).getBoundingClientRect(),last=[...document.querySelectorAll('#tabs button')].at(-1).getBoundingClientRect();return Math.min(r('#save').width?r('#save').left:1e4,r('#more').left)-last.right});assert.ok(gap>=0,width+': the tabs leave room, '+gap)
 }
 const page=await visit(t,{width:390,height:844,seed:seed(shop('bloom-and-wick',{callout:''}))});await page.waitForFunction(()=>samplesDone);await page.evaluate(()=>closeWelcome());await page.click('#web');await page.click('#coachPocket');await page.waitForFunction(()=>$('coach').getAnimations().every(a=>a.playState==='finished'));
 const box=await page.locator(coach).boundingBox();assert.deepEqual([box.x,box.y,box.width,box.height],[0,0,390,844]);assert.equal(await page.evaluate(()=>$('shell').inert),true);await accessible(page,'assistant on a phone');await fits(page);
 for(const q of ['Review my catalog','Recommend a color palette','Am I ready to launch?','Build a seven-day marketing plan','Suggest a launch campaign','What can you help with?']){await ask(page,q);assert.ok(await page.evaluate(()=>$('coachTalk').scrollWidth<=$('coachTalk').clientWidth),q)}
 await accessible(page,'answers on a phone');for(const b of await page.locator('#coach button:visible').all()){const r=await b.boundingBox();assert.ok(r.height>=24,'big enough to press')}
 await page.goBack();await page.locator(coach).waitFor({state:'hidden'});assert.equal((await at(page)).view,'editor');assert.equal(await page.evaluate(()=>$('shell').inert),false);
 await page.click('#coachPocket');const a=await ask(page,'Is my call to action clear?');await a.getByRole('button',{name:'Set the order button'}).or(a.getByRole('button',{name:/Write a closing line/})).first().click();await page.locator(coach).waitFor({state:'hidden'});assert.match((await at(page)).focus,/callout|closing/)
});
test('the button says what it does and covers nothing, on any screen',async t=>{
 const page=await visit(t);await page.waitForFunction(()=>samplesDone);
 // Both sides of every width where the bars change.
 const sizes=[[320,568],[390,844],[560,900],[561,900],[860,1000],[861,700],[981,700],[1100,800],[1270,720],[1271,720],[1381,768],[1501,900],[1561,900],[1721,900],[1921,1000]];
 const look=async(place,wide,small=wide)=>{for(const [width,height] of sizes){
 await page.setViewportSize({width,height});const id=width>860?wide:small;
 const found=await page.evaluate(id=>{
 // Only the part that shows counts: a page scrolled behind the edge of its box is under nothing.
 const box=e=>{let {left,right,top,bottom}=e.getBoundingClientRect();if(getComputedStyle(e).position!=='fixed')for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement)if(getComputedStyle(p).overflowY!=='visible'){const r=p.getBoundingClientRect(),y=r.top+p.clientTop,x=r.left+p.clientLeft;top=Math.max(top,y);bottom=Math.min(bottom,y+p.clientHeight);left=Math.max(left,x);right=Math.min(right,x+p.clientWidth)}return {left,right,top,bottom}};
 const meet=(x,y)=>{const a=box(x),b=box(y);return Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1};
 const b=$(id),r=b.getBoundingClientRect(),label=b.querySelector('span').getBoundingClientRect(),open=$('shopView').open?$('shopView'):launchOpen?$('launch'):!$('welcome').hidden?$('welcome'):$('shell'),bar=b.closest('.wtop,.lTop,.shopBar,#topbar');
 const seen=(from,q)=>[...from.querySelectorAll(q)].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>2),row=bar?[...seen(bar,'button,select,summary'),...(bar.id==='topbar'?seen($('tabs'),'button'):[])]:[];
 // Under a bar that stays in place the page may pass. Everything else has to keep clear.
 const others=(bar?.matches('.wtop')?seen(bar,'button'):seen(open,'button,a,select,input,textarea,summary,h1,h2,iframe')).filter(e=>e!==b&&!e.contains(b));
 return {text:b.innerText.trim(),shown:label.width>100&&label.height<30,inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,tall:r.height>=44,round:parseFloat(getComputedStyle(b).borderTopLeftRadius)>=r.height/2,icon:b.querySelector('.ic use').getAttribute('href'),covers:others.filter(e=>meet(e,b)).map(e=>e.id||e.className||e.tagName),crossed:row.flatMap((x,i)=>row.slice(i+1).filter(y=>meet(x,y)).map(y=>x.id+' and '+y.id))}},id);
 assert.deepEqual(found,{text:'Chat with our assistant',shown:true,inside:true,tall:true,round:true,icon:'#i-coach',covers:[],crossed:[]},width+' '+place);await page.click('#'+id,{trial:true});await fits(page)
 }};
 await look('first page','coachHome');
 // On phones it has a strip of its own under the page, so nothing passes below it.
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>$('coachHome').getBoundingClientRect().top>=$('welcome').clientHeight));
 await page.evaluate(()=>shopButtons()[0].click());await look('example','shopAsk');await page.click('#shopCopy');await page.waitForFunction(()=>viewNow()==='editor');
 await page.evaluate(()=>resumeLaunch(3));await look('guide','coachLaunch');await page.click('#lExit');
 for(const tab of ['web','board','ads','motion','plan','manage']){await page.click('#'+tab);await look(tab,'coachEditor','coachPocket')}
 // The menu opens over the second row of tabs, and Edit still opens its sheet.
 for(const width of [861,1270,1271]){await page.setViewportSize({width,height:800});await page.click('#more summary');for(const b of ['#launchButton','#cloudButton','#removeProject'])await page.click(b,{trial:true});await page.click('#more summary')}
 await page.setViewportSize({width:390,height:844});await page.click('#web');await page.click('#openSheet');assert.ok(!await page.locator('#coachPocket').isVisible());await page.click('#closeSheet');await page.click('#coachPocket');await page.locator(coach).waitFor()
});
test('a page in the earlier design is read, and keeps its exact look',async t=>{
 const page=await visit(t,{seed:{press2:JSON.stringify(old.workspace)}});await page.waitForFunction(()=>samplesDone);await page.evaluate(()=>closeWelcome());
 const was=await page.evaluate(()=>page(fields()));await page.click('#coachEditor');for(const q of ['Review my brand','Recommend a color palette','Organize my product collections','Which product should I feature?','Am I ready to launch?'])await ask(page,q);assert.equal(await page.evaluate(()=>page(fields())),was)
});
