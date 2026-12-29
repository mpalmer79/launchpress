// What a buyer pays and sends: the example shops, the customer preview, and the downloaded page, which must agree.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {accessible,fits,make,visit} from './helpers.mjs';
const lesson='I teach 30-minute guitar lessons for $40 per session, called QA Guitar Studio';
// A page for lessons starts without the order form. This seller has switched it on.
const studio={basket:'On',email:'qa@shop.example',choices:'Format: Online, In person +10',others:'Group lessons: 25 per person\nBeginner songbook: 15',details:'Group lessons: Four players at most.\nBeginner songbook: Twelve easy songs as a PDF.',collections:'Lessons: Group lessons\nTo keep: Beginner songbook'};
const set=(page,more)=>page.evaluate(more=>{for(const k in more)setField(k,more[k])},more);
const line=(shop,name)=>shop.locator('#order li').filter({has:shop.locator('b',{hasText:name})}).first();
// Puts one of something in the order and picks its options.
const add=async(shop,name,picks=[],nth=0)=>{const li=line(shop,name);await li.getByRole('button',{name:/One more/}).click();for(const [i,v] of picks.entries())await li.locator('.picks>div').nth(nth).locator('select').nth(i).selectOption({label:v})};
const sum=shop=>shop.locator('[data-part=sum]').innerText(),bar=shop=>shop.locator('.bar').innerText();
const draft=async shop=>{const u=new URL(await shop.locator('[data-part=send]').getAttribute('href'));return {to:decodeURIComponent(u.pathname),subject:u.searchParams.get('subject'),body:u.searchParams.get('body').replace(/\r\n/g,'\n')}};
// What "Copy the order" copies. The frame has no clipboard, so the copy is caught on its way.
const copied=async shop=>{await shop.locator('body').evaluate(()=>{window.kept='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async x=>{window.kept=x}}})});await shop.locator('[data-part=copy]').click();return (await shop.locator('body').evaluate(()=>window.kept)).replace(/\r\n/g,'\n').replace(/^To: .*\n\n/,'')};
const exported=async(page,width=1280)=>{await page.click('#download');const [file]=await Promise.all([page.waitForEvent('download'),page.click('#kitPage')]);const path=join(await mkdtemp(join(tmpdir(),'lp-try-')),'index.html');await writeFile(path,await readFile(await file.path()));await page.keyboard.press('Escape');const alone=await page.context().newPage();await alone.setViewportSize({width,height:844});await alone.goto('file://'+path);return alone};

test('orders in the three example shops have the right total, on the page, in the bar, in the email and in the copy',async t=>{
 const orders=[['Summit Supply Co.',317,[['Ridgeline 40L pack',['Forest green','Regular']],['Ridge boots',['42']]]],['Nourish Kitchen',54,[['Everyday Bowls',['PDF for phone']],['Fresh start bundle']]],['Bloom & Wick',64,[['Ivory pillar trio',['Ivory'],0],['Ivory pillar trio',['Ivory'],1]]]];
 for(const [name,total,lines] of orders){
 const page=await visit(t,{width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Explore Example: '+name}).click();await page.locator('#shopStage:not(.waiting) iframe').waitFor();
 const shop=page.frameLocator('#shopStage iframe');for(const x of lines)await add(shop,...x);
 for(const said of [await sum(shop),await bar(shop),(await draft(shop)).body,await copied(shop)])assert.match(said,new RegExp('\\$'+total+'(?!\\d|\\.\\d)'),name);assert.doesNotMatch(await sum(shop),/confirm/)
 }
});
test('amounts, options, cents and unknown prices add up, up and down',async t=>{
 const page=await visit(t);await make(page,'Handmade lamps for $19.99 called Lumen. Email hi@lumen.example');
 await set(page,{choices:'Shade: Linen, Glass +0.10',others:'Bulb: 0.10\nLamp cord: 5.05 each\nFitting: 30 per hour\nMural: ask us',basket:'On'});
 const shop=await exported(page),first=shop.locator('#order li').first();
 await first.getByRole('button',{name:/One more/}).click();assert.match(await sum(shop),/so far: \$19\.99/i);assert.doesNotMatch((await draft(shop)).body,/Total/);
 await shop.locator('[data-part=send]').click();assert.match(await shop.locator('[data-part=need]').innerText(),/Pick an option/);
 await first.locator('select').selectOption({label:'Glass +$0.10'});assert.match(await sum(shop),/\$20\.09/);
 // 0.1 added three times is 0.3, and nothing like 0.30000000000000004.
 for(let i=0;i<3;i++)await add(shop,'Bulb');assert.match(await sum(shop),/\$20\.39$/);await line(shop,'Bulb').getByRole('button',{name:/One less/}).click();assert.match(await sum(shop),/\$20\.29$/);
 await add(shop,'Lamp cord');await add(shop,'Fitting');assert.match(await sum(shop),/\$55\.34$/);assert.equal((await draft(shop)).body,await copied(shop));
 await add(shop,'Mural');assert.match(await sum(shop),/confirm the total/);assert.doesNotMatch((await draft(shop)).body,/Total/);await line(shop,'Mural').getByRole('button',{name:/One less/}).click();assert.match(await sum(shop),/\$55\.34$/)
});
test('the customer preview is the page a buyer gets: same options, totals and email, and nothing is sent',async t=>{
 for(const [width,height] of [[1360,850],[390,844]]){
 const page=await visit(t,{width,height}),left=[];await make(page,lesson);await set(page,studio);page.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&!/tryout/.test(r.url()))left.push(r.url())});page.on('popup',()=>left.push('popup'));
 await page.click('#tryPage');const tried=page.frameLocator('#tryStage iframe');await tried.locator('#order li').first().waitFor({state:'attached'});await accessible(page,'customer preview');await fits(page);
 // Details, collections, and an order with a missing option.
 await tried.getByRole('button',{name:'To keep'}).click();await tried.locator('#more .cards>li:visible').getByText('Beginner songbook').first().waitFor();assert.equal(await tried.locator('#more .cards>li:visible',{hasText:'Group lessons'}).count(),0);await tried.getByRole('button',{name:/^Everything$/}).click();
 const li=tried.locator('#order li').first();await li.getByRole('button',{name:/One more/}).click();await tried.locator('[data-part=send]').click();assert.match(await tried.locator('[data-part=need]').innerText(),/Pick an option/);assert.equal(await page.isHidden('#tryOut'),true);
 await li.locator('select').selectOption({label:'In person +$10'});await add(tried,'Group lessons');const seen=[await sum(tried),await draft(tried)];assert.match(seen[0],/\$75$/);
 await tried.locator('[data-part=send]').click();await page.locator('#tryOut').waitFor();const shown=await page.innerText('#tryOut');for(const x of ['qa@shop.example','Booking request for QA Guitar Studio','In person','$75','Nothing was sent'])assert.ok(shown.includes(x),x);await accessible(page,'the email draft');
 await page.click('#tryOutClose');await page.click('#tryAgain');await tried.locator('#order li').first().waitFor({state:'attached'});assert.doesNotMatch(await bar(tried).catch(()=>''),/\$75/,'starting over empties the order');
 // Escape inside the page closes it, and the keyboard is back where it was.
 await tried.locator('a[href],button').first().focus();await page.keyboard.press('Escape');await page.locator('#tryView').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>document.activeElement.id),'tryPage');assert.deepEqual(left,[]);
 // The downloaded page does the same.
 const real=await exported(page,width);await real.locator('#order li').first().getByRole('button',{name:/One more/}).click();await real.locator('#order li').first().locator('select').selectOption({label:'In person +$10'});await add(real,'Group lessons');assert.deepEqual([await sum(real),await draft(real)],seen);await fits(real);await real.close()
 }
});
test('a checkout link shows where it leads, and is not opened',async t=>{
 const page=await visit(t);await make(page,lesson);await set(page,{pay:'https://pay.example/guitar'});await page.click('#tryPage');const tried=page.frameLocator('#tryStage iframe');await tried.locator('a.buy').first().click();await page.locator('#tryOut').getByText('https://pay.example/guitar').waitFor();assert.match(await page.innerText('#tryOut'),/The checkout link[\s\S]*Nothing was opened or paid/);
 await page.click('#tryPhone');assert.ok(await page.locator('#tryStage iframe').evaluate(f=>f.getBoundingClientRect().width)<440);await page.click('#tryClose');
 // The guide has it too, and it needs a way to order to say it is ready.
 await set(page,{pay:'',email:''});await page.evaluate(()=>resumeLaunch(4));await page.click('#tryGuide');await page.locator('#tryNote').getByText('Buyers cannot order yet.').waitFor()
});
test('the menu, by its name and by its keys',async t=>{
 const page=await visit(t);await make(page);const menu=page.getByRole('group',{name:'Projects, cloud and files'}).first();await menu.waitFor();await page.focus('#more summary');await page.keyboard.press('Enter');
 for(const name of ['Start a launch','New page','Duplicate this page','Private cloud','Private product files','Back up everything','Import a backup','Delete this page'])await page.locator('#more').getByRole('button',{name,exact:true}).first().waitFor();
 await accessible(page,'the open menu');await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'launchButton');await page.keyboard.press('Escape');assert.deepEqual(await page.evaluate(()=>[$('more').open,document.activeElement.tagName]),[false,'SUMMARY'])
});
test('on every width nothing hangs over the side and every button on a phone fits a thumb',async t=>{
 for(const width of [360,768]){
 const page=await visit(t,{width,height:800});await make(page,lesson);await set(page,studio);
 const small=()=>page.evaluate(()=>[...document.querySelectorAll('button,select,summary')].filter(e=>e.checkVisibility()&&!e.closest('.hide,[inert]')).filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<40||r.width<32)}).map(e=>e.id||e.textContent.trim()));
 for(const id of ['board','web','ads','motion','plan','manage']){await page.click('#'+id);await page.waitForTimeout(150);await fits(page);assert.deepEqual(await small(),[],width+' '+id)}
 // The open menu stays on the screen.
 await page.click('#more summary');assert.ok(await page.evaluate(()=>{const r=document.querySelector('#more>div').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth}),'menu at '+width)
 }
});
