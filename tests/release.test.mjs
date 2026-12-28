import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {browser} from './browser.mjs';
const b=browser(null),get=code=>JSON.parse(b.run('JSON.stringify('+code+')')??'null'),shot=n=>'data:image/webp;base64,'+Buffer.from('photo number '+n).toString('base64'),q=JSON.stringify;
const teacher='I teach guitar, half-hour lessons for $40, called Riverside Guitar Studio.',eight=[1,2,3,4,5,6,7,8].map(shot);
const made=(text,more={})=>'({...blank(),...starter('+q(text)+'),...'+q(more)+'})';
const gallery=(list,cover=0)=>get('galleryFields(blank(),'+q(list)+','+q(list[cover]||'')+')');

test('the worker keeps the same list of picture fields as the page, or cleanup would delete photos in use',()=>{
 const line=readFileSync('worker/photos.mjs','utf8').match(/\[p\.picture,[^\]]+\]/)[0];
 assert.deepEqual(line.match(/p\.(\w+)/g).map(x=>x.slice(2)),get('imageKeys'));assert.equal(get('photoKeys').length,8);
 assert.deepEqual(get('photoKeys.filter(k=>defaults[k]!=="")'),[],'older backups get empty places')
});
test('a gallery holds eight photos in order, and its cover moves with the photo',()=>{
 const g=gallery(eight,5);assert.equal(g.cover,'5');assert.equal(g.pictureH,eight[7]);
 const d='({...blank(),...'+q(g)+'})';assert.equal(get('frames('+d+').length'),8);assert.equal(get('photoSource('+d+')'),eight[5]);assert.equal(get('coverOf('+d+')'),eight[5]);
 assert.equal(get('parseProjects({format:"launchpress2",projects:[{...blank(),...'+q(g)+'}]})[0].cover'),'5','a saved cover past the third is kept');
 // Taking one away leaves no hole, and a photo lifted off its background stays marked in its new place.
 const cut=get('galleryFields({...'+d+',cutouts:"pictureC,shotB"},'+q(eight.slice(1))+','+q(eight[5])+')');
 assert.equal(cut.pictureH,'');assert.equal(cut.cover,'4');assert.equal(cut.cutouts,'shotB,pictureB')
});
test('eight photos and the chosen cover reach every page design, the ads and the photo video',()=>{
 const p=made(teacher,gallery(eight,6));
 for(const look of get('Object.keys(designs)')){const html=b.run('page({...'+p+',template:'+q(look)+'})');for(const src of eight)assert.ok(html.includes(src),look+' shows every photo');assert.ok(html.indexOf(eight[6])<html.indexOf(eight[0]),look+' leads with the cover')}
 const classic=b.run('page({...'+p+',template:""})');for(const src of eight)assert.ok(classic.includes(src));
 assert.equal(get('adModel('+p+',0).images[0]'),eight[6]);assert.equal(get('reelModel('+p+',0,"Photos").images[0]'),eight[6]);
 assert.ok(!q(get('adModel(aboutOffer('+made(teacher,{...gallery(eight),others:'Amp hire: 9',shotB:shot(9),shotNames:'\nAmp hire'})+',offers('+made(teacher,{others:'Amp hire: 9'})+')[0]),0).images')).includes(eight[7]),'an ad about another product does not borrow the gallery')
});
test('files that cannot be used are named with the reason, and nothing already there is touched',async()=>{
 const file=(name,type='image/jpeg',size=10)=>({name,type,size,lastModified:1});
 b.run('compressPhoto=async f=>{if(f.name==="broken.jpg")throw Error("open");return "data:image/webp;base64,"+btoa(f.name)}');
 const take=async(files,have)=>JSON.parse(JSON.stringify(await b.run('takePhotos')(files,have)));
 const got=await take([file('a.jpg'),file('b.gif','image/gif'),file('huge.jpg','image/jpeg',12000001),file('broken.jpg'),file('a.jpg'),file('c.jpg')],eight.slice(0,3));
 assert.equal(got.added.length,2);assert.deepEqual(got.refused.map(r=>r.name),['b.gif','huge.jpg','broken.jpg','a.jpg']);
 assert.deepEqual(got.refused.map(r=>r.why),get('["type","size","open","same"].map(x=>photoWhy[x])'));
 const more=await take([file('d.jpg'),file('e.jpg'),file('f.jpg')],eight.slice(0,6));assert.equal(more.added.length,2);assert.match(b.run('refusedText')(more),/2 photos added, 1 photo not\. “f\.jpg” did not fit/);
 assert.match(b.run('roomText')(0),/Up to eight photos\. JPG, PNG or WebP, up to 12 MB each/);assert.match(b.run('roomText')(3),/3 photos added\. Room for 5 more/);assert.match(b.run('roomText')(8),/All eight places are used/)
});
test('the cover photo is the photo of the main product, for the score and for the assistant',()=>{
 const p=made(teacher,gallery(eight.slice(0,4))),missing=d=>get('readiness('+d+').next.map(x=>x.id)');
 assert.ok(!missing(p).includes('products.photos'));assert.ok(missing(made(teacher)).includes('products.photos'),'a drawing is not a photo');
 for(const ask of ['unpictured','catalog','product','gaps'])assert.doesNotMatch(q(get('adviceAnswers.'+ask+'({...adviceContext('+p+'),asked:{product:0}})')),/no photo|needs? a photo|a photo of its own/i,ask);
 // A product with a photo of its own keeps it, and one without is still reported.
 const two=made(teacher,{...gallery(eight.slice(0,2)),others:'Amp hire: 9\nSheet music: 5',shotA:shot(9),shotNames:'Amp hire'});
 assert.ok(missing(two).includes('products.photos'));assert.deepEqual(get('adviceContext('+two+').dark.map(p=>p.name)'),['Sheet music']);
 assert.equal(get('pictureOf('+two+',products('+two+')[1])'),shot(9));assert.equal(get('products('+two+')[0].photo'),'','the cover is lent, never written into the product')
});
test('one price rule: empty and zero are fine, everything else that is no price is refused and never shown',()=>{
 for(const v of ['0','24','24.5','999999.99','.5'])assert.ok(get('goodPrice('+q(v)+')'),v);
 for(const v of ['-1','-0.01','1e3','NaN','Infinity','-Infinity','12a','5.555','1000000','--5','1,000']){
 const p=made('I sell mugs for $24 called Kiln',{price:v});assert.ok(get('priceFault('+p+')'),v);assert.equal(get('cost('+p+')'),'Price on request',v);
 const out=b.run('page('+p+')')+q(get('weekPlan('+p+')'))+q(get('adModel('+p+',0)'));assert.ok(!out.includes('-$')&&!out.includes('NaN')&&!out.includes('Infinity')&&!/\$-/.test(out),v);
 assert.ok(get('productIssues({name:"Mug",price:'+q(v)+',url:"",description:"",group:"",facts:"",choices:""},[],-1).some(x=>x[0]==="price")'),v+' in the guide')
 }
 assert.equal(get('priceFault('+made('I sell mugs called Kiln')+')'),false,'no price means on request');assert.equal(get('cost('+made('x',{price:'0'})+')'),'$0')
});
test('a sale price must be a price above zero and below the normal one',()=>{
 const sale=(price,s)=>get('(d=>[saleFault(d),onSale(d)])('+made('I sell mugs for $24 called Kiln',{price,sale:s})+')');
 assert.deepEqual(sale('24','18'),[false,true]);assert.deepEqual(sale('24',''),[false,false]);
 for(const [p,s] of [['24','-5'],['24','0'],['24','24'],['24','30'],['24','1e1'],['24','NaN'],['','5'],['-24','5']])assert.deepEqual(sale(p,s),[true,false],p+' / '+s)
});
test('prices typed among other products, choices and in the sentence follow the same rule',()=>{
 const p=o=>made('I sell mugs for $24 called Kiln',o);
 for(const line of ['Bowls: -$30','Bowls: -30','Bowls: $-30','Bowls: 9999999']){assert.ok(get('othersFault('+p({others:line})+')'),line);const [o]=get('offers('+p({others:line})+')');assert.equal(o.name,'Bowls',line);assert.ok(!/\d/.test(o.price||''),line+' shows no amount')}
 for(const line of ['Bowls: 30','Bowls - 30','Set of 3 - 40','Gift card','Mug: $24 https://pay.example/a-1'])assert.equal(get('othersFault('+p({others:line})+')'),'',line);
 assert.ok(get('choicesFault('+p({choices:'Size: S, L +-5'})+')'));assert.equal(get('choicesFault('+p({choices:'Size: S, L +5'})+')'),'');
 for(const text of ['I sell mugs for -$25 called Kiln','I sell mugs for $-25 called Kiln'])assert.equal(get('starter('+q(text)+').price'),'',text);
 assert.equal(get('starter("I sell mugs - $25 each, called Kiln").price'),'25','a dash is not a minus');
 assert.equal(get('othersFault('+p({template:'',others:'Bowls: -30'})+')'),'','Classic has no such field, so nothing there can stop a download')
});
test('a page with a price that breaks the rule cannot be downloaded',()=>{
 const first=o=>get('missing('+made('I sell mugs for $24 called Kiln',{email:'a@b.example',...o})+').map(x=>x[1]||x)[0]??""');
 assert.equal(first({price:'-24'}),'price');assert.equal(first({sale:'30'}),'sale');assert.equal(first({others:'Bowls: -30'}),'others');assert.equal(first({choices:'Size: L +-5'}),'choices');assert.ok(!['price','sale','others','choices'].includes(first({price:'0'})))
});
test('a guitar teacher gets a service business, not candles, stalls and parcels',()=>{
 const d=get('starter('+q(teacher)+')');assert.deepEqual([d.brand,d.item,d.price,d.unit,d.sells,d.category],['Riverside Guitar Studio','Half-hour guitar lessons','40','per session','services','lessons']);
 const p=made(teacher);assert.deepEqual(get('scenesFor('+p+').map(s=>s[0])'),['street','board']);assert.deepEqual(get('scenesFor('+made('I sell mugs for $24')+').map(s=>s[0])'),['street','stall','parcel']);
 const lent=get('suggested({...blank(),item:"Guitar lessons"})');assert.ok(lent.includes('guitar'));for(const candle of ['jar','evening','pillars','beeswax','tealights'])assert.ok(!lent.includes(candle)&&!get('suggested(blank())').includes(candle));
 assert.ok(get('weekPlan('+p+')').every(x=>!/parcel|shipp|arrives/i.test(x.name+x.text)));
 assert.equal(get('starter("I sell stoneware mugs for $24").sells??""'),'','goods are left for the seller to say')
});
test('a business name said outright is taken as it is',()=>{
 for(const [text,name] of [['My business is Riverside Guitar Studio. I teach guitar for $40.','Riverside Guitar Studio'],['Business name: Kiln & Co. I sell mugs for $24.','Kiln & Co'],['I sell mugs for $24 under the name Slow Kiln.','Slow Kiln'],['My shop is called "The Quiet Room" and I sell candles for $12.','The Quiet Room'],['I bake sourdough for $9, trading as Loaf & Found.','Loaf & Found']])assert.equal(get('starter('+q(text)+').brand'),name,text)
});
test('the monthly summary says it counts paid orders, and how many are not in it',()=>{
 const html=readFileSync('frontend/index.html','utf8');assert.match(html,/Paid this month/);assert.match(html,/Paid orders, all time/);
 const at=new Date().toISOString(),o=(state,cents)=>({state,cents,at,currency:'USD',project:'x'});
 b.run('paintOverview('+q([o('Paid',4000),o('New',9900),o('New',100)])+')');assert.equal(b.el.monthTotal.textContent,'$40.00');assert.match(b.el.monthNote.textContent,/1 paid order\. 2 unpaid not counted/)
});
test('the assistant is not part of any page a seller downloads',()=>{
 for(const look of get('["",...Object.keys(designs)]'))assert.doesNotMatch(b.run('page({...'+made(teacher)+',template:'+q(look)+'})'),/Chat with our assistant|i-coach|data-coach/)
});
