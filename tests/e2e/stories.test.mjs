import test from 'node:test';
import assert from 'node:assert/strict';
import {fits,make,old,visit} from './helpers.mjs';
const names=['Bloom & Wick','Summit Supply Co.','Nourish Kitchen'],kept=page=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
const inside=page=>page.frameLocator('#shopStage iframe'),explore=(page,name)=>page.getByRole('button',{name:'Explore Example: '+name});
// On the site OpenAI runs, and on the build that is live.
for(const [where,url] of [['the main build',process.env.E2E_URL],['the production build',process.env.E2E_BARE_URL]])test('each example opens, takes an order and saves nothing, on '+where,async t=>{
 const calls=[],page=await visit(t,{url});page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api'))calls.push(r.url())});
 await page.getByRole('button',{name:'Explore Examples'}).click();await page.waitForFunction(()=>document.activeElement.id==='storiesTitle');const before=await kept(page);
 for(const name of names){
 await explore(page,name).click();const shop=inside(page);await page.getByRole('dialog',{name}).waitFor();await page.locator('#shopStage:not(.waiting) iframe').waitFor();await shop.getByText('Example shop.').waitFor();await shop.locator('header .brand').getByText(name).waitFor();
 // An origin of its own: the example cannot read what this visitor saved.
 const frame=await (await page.locator('#shopStage iframe').elementHandle()).contentFrame();assert.deepEqual(await frame.evaluate(()=>{try{return [origin,localStorage.length]}catch{return [origin,'closed']}}),['null','closed']);
 await shop.locator('#more .buy').nth(1).click();await shop.locator('#order [data-part=sum]').getByText('$').waitFor();
 await shop.locator('#order [data-part=send]').click();await shop.getByText('This is an example, so nothing is sent.').waitFor();
 await page.getByRole('button',{name:'Return to Launchpress'}).click();await page.waitForFunction(n=>document.activeElement.dataset.name===n&&!shopStage.firstChild,name)
 }
 assert.equal(await kept(page),before);assert.deepEqual(calls,[]);assert.equal(await page.evaluate(()=>projects.length),1)
});
test('the examples work with the keyboard: open, next, previous, phone size, Escape',async t=>{
 const page=await visit(t),title=page.locator('#shopName'),is=async name=>{await title.getByText(name,{exact:true}).waitFor();await inside(page).locator('header .brand').getByText(name).waitFor()};
 await explore(page,names[2]).focus();await page.keyboard.press('Enter');await is(names[2]);assert.equal(await page.evaluate(()=>document.activeElement.id),'shopClose');
 await page.getByRole('button',{name:'Next example: '+names[0]}).focus();await page.keyboard.press('Enter');await is(names[0]);await page.getByRole('button',{name:'Previous example: '+names[2]}).press('Enter');await is(names[2]);
 await page.locator('#shopPhone').press('Enter');assert.equal(await page.locator('#shopStage iframe').evaluate(f=>f.clientWidth),390);
 // Escape also works from inside the example, and the focus goes back to its button.
 await inside(page).locator('h1').click();await page.keyboard.press('Escape');await page.waitForFunction(()=>!shopView.open&&document.activeElement.dataset.name==='Nourish Kitchen');
 await page.keyboard.press('Enter');await is(names[2]);await page.keyboard.press('Escape');await page.waitForFunction(()=>!shopView.open);
 // Opened again before the late close event of the first one: the new example stays.
 assert.equal(await page.evaluate(async()=>{const b=document.querySelector('.explore');b.click();shopView.close();b.click();await new Promise(r=>setTimeout(r,300));return shopStage.children.length}),1)
});
test('looking at an example leaves a saved project alone, and making one like it starts from its sentence',async t=>{
 const page=await visit(t);await make(page);await page.waitForFunction(()=>localStorage.press2?.includes('Ember'));const before=await kept(page);
 await page.evaluate(()=>openWelcome());await explore(page,names[1]).click();await inside(page).getByText('Example shop.').waitFor();assert.equal(await kept(page),before);
 await page.getByRole('button',{name:'Make one like this'}).click();assert.match(await page.locator('#wIdea').inputValue(),/Ridgeline 40L/);assert.equal(await page.evaluate(()=>document.activeElement.id),'wIdea');assert.equal(await kept(page),before);
 await page.getByRole('button',{name:'Design my page'}).click();await page.getByRole('heading',{name:'Pick a look for Ridgeline 40L'}).waitFor();assert.match(await page.locator('#wLooks button').first().innerText(),/^Fieldbook\s+Like Summit Supply Co\./);assert.equal(await page.locator('#stories').isVisible(),false)
});
for(const [width,height] of [[1440,900],[1024,768],[820,1180],[390,844],[320,640]])test('the stories fit a screen '+width+' wide, with every picture loaded',async t=>{
 const page=await visit(t,{width,height});await fits(page);
 for(const img of await page.locator('#stories img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.complete&&i.naturalWidth||new Promise((ok,no)=>{i.onload=ok;i.onerror=()=>no(Error('missing '+i.src))}))}
 const out=await page.evaluate(()=>[...document.querySelectorAll('#stories h2,#stories h3,#stories p,#stories blockquote,#stories li,#stories .explore')].filter(e=>e.checkVisibility()).filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'}).map(e=>e.textContent.slice(0,40)));assert.deepEqual(out,[]);
 // Text and pictures share the width evenly on a computer, and stack on smaller screens.
 const [text,art]=await page.locator('.bloom').evaluate(s=>[...s.children].map(c=>c.getBoundingClientRect().width));assert.ok(Math.abs(text-art)<2&&(width>1000?text<width*.52:text>width*.9));
 // The button is never under a picture.
 for(const name of names){const b=explore(page,name);await b.scrollIntoViewIfNeeded();await b.click();await inside(page).getByText('Example shop.').waitFor();const f=await page.locator('#shopStage iframe').boundingBox();assert.ok(f.x>=0&&f.x+f.width<=width&&f.height>height*.6);await page.getByRole('button',{name:'Return to Launchpress'}).click()}
});
test('each shop shows its ads and plays its promo, and keeps to that when stepping on',async t=>{
 const page=await visit(t),calls=[];page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api'))calls.push(r.url())});const before=await kept(page);
 await page.getByRole('button',{name:'See the ads of Bloom & Wick'}).click();const ads=page.locator('#shopStage figure img');await ads.first().waitFor();assert.equal(await ads.count(),4);assert.equal(await page.locator('#shopSize').isVisible(),false);
 for(const img of await ads.all())await img.evaluate(i=>i.decode());
 await page.getByRole('button',{name:'Next example: '+names[1]}).click();await page.getByRole('img',{name:'Story for '+names[1]}).waitFor();
 await page.getByRole('button',{name:'Promo',exact:true}).last().click();const promo=inside(page),still=()=>promo.locator('canvas').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=997)n=(n*31+d[i])|0;return n});
 await promo.getByRole('button',{name:'Play'}).waitFor();const first=await still();await promo.getByRole('button',{name:'Play'}).click();await promo.getByRole('button',{name:'Pause'}).waitFor();
 for(let i=0;await still()===first;i++){assert.ok(i<40,'the promo moves');await page.waitForTimeout(100)}
 await page.keyboard.press('Escape');await page.waitForFunction(()=>!shopView.open&&!shopStage.firstChild&&document.activeElement.getAttribute('aria-label')==='See the ads of Bloom & Wick');
 await page.getByRole('button',{name:'Watch a promo'}).click();await page.getByRole('dialog',{name:names[1]}).waitFor();await page.getByRole('button',{name:'Storefront',exact:true}).click();await promo.getByText('Example shop.').waitFor();
 assert.equal(await kept(page),before);assert.deepEqual(calls,[])
});
test('a page like an example starts in its look and colors, and a new sentence starts fresh',async t=>{
 const page=await visit(t);await explore(page,names[2]).click();await inside(page).getByText('Example shop.').waitFor();await page.getByRole('button',{name:'Make one like this'}).click();
 // Writing your own words over it keeps the look.
 await page.locator('#wIdea').fill('I sell handmade boots for $180 called Northline.');await page.locator('#wGo').click();const first=page.locator('#wLooks button').first();assert.match(await first.innerText(),/^Market\s+Like Nourish Kitchen/);
 await page.locator('#wBack').click();await page.getByRole('button',{name:'Soy candles',exact:true}).click();await page.locator('#wGo').click();assert.match(await first.innerText(),/Suggested/);
 await page.locator('#wBack').click();await explore(page,names[2]).click();await page.getByRole('button',{name:'Make one like this'}).click();await page.locator('#wGo').click();await first.click();await page.locator('#board').waitFor();assert.deepEqual(await page.evaluate(()=>[projects[active].template,projects[active].scheme]),['Market','Mint'])
});
test('the first page ends with answers and a way back to the sentence',async t=>{
 const page=await visit(t,{width:390,height:844}),q=page.getByText('Where does my page live?');await q.click();await page.getByText('Launchpress makes the page but does not host it.').waitFor();
 await page.getByRole('button',{name:'Write your sentence'}).click();assert.deepEqual(await page.evaluate(()=>[document.activeElement.id,wIdea.getBoundingClientRect().top>0&&wGo.getBoundingClientRect().bottom<innerHeight]),['wIdea',true]);await page.locator('#wIdea').waitFor()
});
// Holds back the sample photos, and gives the page while it is still loading.
function slowPhotos(t,options={}){
 let release,page;const held=new Promise(r=>release=r),opened=new Promise(ready=>{options.prepare=async p=>{page=p;await p.route(/photos[.\w]*\.js/,async r=>{await held;await (options.fail?r.abort():r.continue())});ready()}}),done=visit(t,options);
 return opened.then(()=>({page,release,done}))
}
test('someone new sees the first page before the sample photos are in, and the editor waits for them',async t=>{
 const {page,release,done}=await slowPhotos(t);await page.getByRole('heading',{name:'From idea to launch-ready.'}).waitFor();await explore(page,names[0]).waitFor();
 await page.getByRole('button',{name:'Hiking guide',exact:true}).click();await page.locator('#wGo').click();await page.locator('#wLooks button').first().waitFor();assert.equal(await page.evaluate(()=>samplesDone),false);
 await page.locator('#wLooks button').first().click();await page.waitForTimeout(300);assert.equal(await page.locator('#welcome').isVisible(),true);
 release();await done;await page.locator('#welcome').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>frames(projects[active]).length),3);assert.ok(await page.evaluate(()=>page(fields()).includes(samplePhotos[0])))
});
test('the launch guide opens before the sample photos are in, and starts a project once they are',async t=>{
 const {page,release,done}=await slowPhotos(t);await page.locator('#startLaunch').click();await page.getByRole('heading',{name:'Let’s turn your idea into a business.'}).waitFor();await page.locator('#welcome').waitFor({state:'hidden'});
 await page.click('[data-sample=craft]');await page.getByText('Loading the photos…').waitFor();assert.equal(await page.evaluate(()=>launchStarting),true);
 release();await done;await page.waitForFunction(()=>launch.dataset.step==='1'&&!launchStarting);assert.deepEqual(await page.evaluate(()=>[shell.inert,document.querySelector('#welcome').hidden,products(fields()).length]),[true,true,3])
});
test('saved pages with sample photos wait for them, and look the same as before',async t=>{
 const seed={press2:JSON.stringify(old.workspace)},{page,release,done}=await slowPhotos(t,{seed});await page.waitForFunction(()=>typeof withSamples==='function'&&document.readyState==='interactive');await page.waitForTimeout(300);
 assert.equal(await page.evaluate(()=>$('brand').value+localStorage.press2),JSON.stringify(old.workspace),'nothing is shown or saved yet');release();await done;await page.waitForFunction(()=>$('brand').value==='Trail Notes');assert.equal(await page.evaluate(()=>frames(projects[active]).length),3)
});
test('without the sample photos the app still opens, with drawings',async t=>{
 const {page,release,done}=await slowPhotos(t,{fail:true,allow:/Failed to load resource|ERR_FAILED|photos/});release();await done;await page.getByRole('button',{name:'Hiking guide',exact:true}).click();await page.locator('#wGo').click();await page.locator('#wLooks button').first().click();await page.locator('#board').waitFor();await page.locator('#welcome').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>frames(projects[active]).length),0)
});
test('in each example a visitor sorts by collection, opens a product, steps on and adds it to the order',async t=>{
 const page=await visit(t);await page.emulateMedia({reducedMotion:'reduce'});const plan=[[names[0],'Autumn evenings',3,'Amber & Clove pillar','Seasonal, one batch a year','$34'],[names[1],'At camp',3,'Canvas bell tent','Sleeps four','$420'],[names[2],'Bundles',2,'Whole kitchen bundle','6 guides, 294 pages','$59']];
 for(const [name,group,many,item,fact,cost] of plan){
 await explore(page,name).click();await page.locator('#shopStage:not(.waiting) iframe').waitFor();const shop=inside(page),view=shop.getByRole('dialog');
 await shop.getByRole('button',{name:group,exact:true}).click();assert.equal(await shop.locator('.cards>li:visible').count(),many);assert.equal(await shop.getByRole('button',{name:group,exact:true}).getAttribute('aria-pressed'),'true');
 await shop.locator('summary[aria-label="Details: '+item+'"]').click();await view.getByRole('heading',{name:item}).waitFor();await view.getByText(fact).waitFor();await view.getByText(cost,{exact:true}).waitFor();await view.locator('[data-part=pic] img').evaluate(i=>i.decode());
 // Only the products of this collection come next, and Escape closes the product, not the shop.
 await view.getByRole('button',{name:'Next'}).click();assert.notEqual(await view.locator('h2').textContent(),item);await view.getByRole('button',{name:'Previous'}).click();await view.getByRole('heading',{name:item}).waitFor();
 await page.keyboard.press('Escape');await view.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>shopView.open),true);
 await shop.locator('summary[aria-label="Details: '+item+'"]').press('Enter');await view.getByRole('link',{name:'Add '+item+' to your order'}).click();await view.waitFor({state:'hidden'});await shop.locator('#order [data-part=sum]').getByText(cost).waitFor();
 await page.getByRole('button',{name:'Return to Launchpress'}).click();await page.waitForFunction(()=>!shopView.open)
 }
});
test('Nourish Kitchen shows pages from inside its guides',async t=>{
 const page=await visit(t,{width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await explore(page,names[2]).click();await page.locator('#shopStage:not(.waiting) iframe').waitFor();const shop=inside(page);await shop.locator('summary[aria-label="Details: Four-week meal planner"]').click();const view=shop.getByRole('dialog');await view.getByRole('heading',{name:'Four-week meal planner'}).waitFor();assert.equal(await view.evaluate(v=>v.scrollTop),0);await view.getByText('Look inside').scrollIntoViewIfNeeded();await view.getByText('Monday: sesame chicken bowl').waitFor();
 const b=await view.boundingBox();assert.ok(b.x>=0&&b.width<=390);await view.getByRole('button',{name:'Next'}).click();await page.waitForTimeout(100);assert.equal(await view.evaluate(v=>v.scrollTop),0,'a product opens at its top');await view.getByRole('button',{name:'Close'}).click();await view.waitFor({state:'hidden'})
});
for(const [where,url] of [['the main build',process.env.E2E_URL],['the production build',process.env.E2E_BARE_URL]])test('Use This Template adds a project of its own and leaves saved work alone, on '+where,async t=>{
 const page=await visit(t,{url}),calls=[];page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api'))calls.push(r.url())});await make(page);await page.waitForFunction(()=>localStorage.press2?.includes('Ember'));const mine=await page.evaluate(()=>JSON.stringify(projects[0]));
 for(const [i,name] of names.entries()){
 await page.evaluate(()=>openWelcome());await explore(page,name).click();await page.getByRole('button',{name:'Use This Template'}).click();await page.locator('#welcome').waitFor({state:'hidden'});await page.getByText('This is your own copy of '+name).waitFor();
 assert.deepEqual(await page.evaluate(()=>[projects.length,active,$('brand').value,$('email').value,hasShelf(fields())]),[i+2,i+1,name,'',true])
 }
 // Changing the copy changes neither the first project nor the next copy, and it is all still there after a reload.
 await page.evaluate(()=>setField('brand','My Kitchen'));await page.waitForFunction(()=>localStorage.press2.includes('My Kitchen'));assert.equal(await page.evaluate(()=>JSON.stringify(projects[0])),mine);await page.reload();await page.waitForFunction(()=>projects.length===4&&$('brand').value==='My Kitchen');
 assert.deepEqual(await page.evaluate(()=>projects.map(p=>[p.brand,shotKeys.filter(k=>validPhoto(p[k])).length])),[[JSON.parse(mine).brand,0],[names[0],5],[names[1],5],['My Kitchen',8]]);assert.deepEqual(calls,[])
});
test('someone new can start from a template, and a failed one says so',async t=>{
 const page=await visit(t,{allow:/Failed to load|ERR_FAILED|404/});await page.route(/bloom-and-wick[.\w]*\.json/,r=>r.abort());await explore(page,names[0]).click();await page.getByRole('button',{name:'Use This Template'}).click();await page.getByText('The copy could not be made.').waitFor();assert.equal(await page.evaluate(()=>projects.length),1);
 await page.getByRole('button',{name:'Next example: '+names[1]}).click();await page.getByRole('button',{name:'Use This Template'}).click();await page.locator('#welcome').waitFor({state:'hidden'});assert.deepEqual(await page.evaluate(()=>[projects.length,projects[0].brand]),[1,names[1]]);
 await page.locator('#download').click();await page.getByText('made-up name or story').waitFor()
});
test('the bar at the bottom follows the order, and a look at the ads or promo leaves it alone',async t=>{
 const page=await visit(t,{width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await explore(page,'Summit Supply Co.').click();await page.locator('#shopStage:not(.waiting) iframe').waitFor();
 const shop=inside(page),bar=shop.locator('.bar'),boots=shop.locator('#order li',{hasText:'Ridge boots'}),plus=boots.getByRole('button',{name:'One more'}),sizes=()=>boots.locator('select').evaluateAll(all=>all.map(x=>x.value));
 assert.match(await bar.innerText(),/\$128/);await plus.click();await plus.click();await boots.locator('select').nth(0).selectOption('42');await boots.locator('select').nth(1).selectOption('43');
 const same=async()=>{assert.match(await bar.innerText(),/Your order \(2\) \$378/);assert.doesNotMatch(await bar.innerText(),/128/);assert.match(await shop.locator('[data-part=sum]').innerText(),/\$378/);assert.deepEqual(await sizes(),['42','43'])};
 await same();await bar.getByText('See my order').click();await same();await shop.locator('header a.buy').evaluateAll(all=>all[0]?.click());await same();
 for(const kind of ['Ads','Promo']){await page.locator('#shopView').getByRole('button',{name:kind,exact:true}).click();await page.waitForTimeout(200);await page.locator('#shopView').getByRole('button',{name:'Storefront',exact:true}).click();await page.locator('#shopStage:not(.waiting) iframe:visible').waitFor();await same()}
 // The request a buyer sends says the same as the bar.
 const body=await shop.locator('body').evaluate(()=>{const a=[...document.querySelectorAll('#order a[href^="mailto:"]')].pop();return a?decodeURIComponent(a.href):''});if(body){assert.match(body,/42/);assert.match(body,/43/);assert.match(body,/378/)}
 const less=boots.getByRole('button',{name:'One less'});await less.click();await less.click();assert.match(await bar.innerText(),/\$128/);
 // Another example starts with an empty basket.
 await plus.click();await page.locator('#shopNext').click();await page.locator('#shopStage:not(.waiting) iframe').waitFor();assert.equal(await page.locator('#shopStage iframe').count(),1);assert.doesNotMatch(await inside(page).locator('.bar').innerText(),/Your order/)
});
