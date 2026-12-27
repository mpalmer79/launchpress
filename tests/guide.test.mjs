// The launch guide: its choices, the product list, the storefront it makes and the score.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {browser} from './browser.mjs';
const b=browser(),get=code=>JSON.parse(b.run('JSON.stringify('+code+')')??'null'),j=JSON.stringify;
b.run('globalThis.base=(more={})=>({...defaults,...Object.fromEntries(ids.map(k=>[k,defaults[k]??""])),term:"One time",template:"Atelier",scheme:"Linen",basket:"On",extras:"On",...more});globalThis.item=(name,more={})=>({name,price:"10",unit:"",description:"",group:"",kind:"physical",featured:false,photo:"",cut:false,url:"",included:"",choices:"",...more});globalThis.after=(d,list)=>({...d,...writeProducts(d,list)})');
const picture=n=>'data:image/png;base64,'+Buffer.from('picture '+n).toString('base64');

test('every choice in the guide leads to something that exists, and the points add up',()=>{
 const steps=get('launchSteps'),cats=get('launchCategories'),styles=get('stylePresets'),designs=get('designs'),photos=get('Object.keys(launchPhotos)');
 assert.equal(steps.length,5);assert.equal(styles.length,6);assert.equal(new Set(styles.map(s=>s.template)).size,6);
 for(const s of styles){assert.ok(designs[s.template].sets[s.scheme],s.key);assert.ok(!s.typeset||designs[s.typeset]);assert.ok(get('Boolean(voiceOf('+j(s.voice)+'))'))}
 for(const c of cats){assert.ok(styles.some(s=>s.key===c.style),c.key);assert.ok(get('sellKinds.some(k=>k[0]==='+j(c.sells)+')&&businessTypes.some(k=>k[0]==='+j(c.type)+')'),c.key);for(const n of get('launchPhotosOf(categoryOf('+j(c.key)+'))'))assert.ok(photos.includes(n)||/^p[0-8]$/.test(n),n)}
 for(const key of get('sampleShops'))assert.ok(cats.some(c=>c.key===key));
 assert.deepEqual(get('readinessPlan.map(g=>g.items.reduce((n,i)=>n+i[2],0))'),[15,20,30,20,15]);
 assert.equal(new Set(get('readinessPlan.flatMap(g=>g.items.map(i=>g.key+i[0]))')).size,26)
});
test('each sample photo is the file it says, on the shelf, small and credited',()=>{
 const list=get('launchPhotos'),html=readFileSync('frontend/index.html','utf8'),credits=readFileSync('docs/PHOTOS.md','utf8');
 assert.deepEqual(readdirSync('public/launch').sort(),Object.keys(list).map(n=>n+'.webp').sort());
 for(const [name,p] of Object.entries(list)){
 const file=readFileSync('public/launch/'+name+'.webp'),url='data:image/webp;base64,'+file.toString('base64');
 assert.ok(file.length<90000,name+' is small');assert.equal(get('markOfPhoto('+j(url)+')'),p.mark,name);assert.equal(get('sampleNameOf('+j(url)+')'),name);
 assert.ok(html.includes('data-photo='+name+' src="launch/'+name+'.webp"'),name);assert.ok(credits.includes(p.source.replace(/\/$/,'')),name+' is in docs/PHOTOS.md');assert.match(p.source,/^https:\/\/www\.flickr\.com\/photos\//);assert.ok(p.by&&p.title&&p.alt)
 }
 assert.equal(get('sampleNameOf('+j(picture(1))+')'),'');assert.equal(get('sampleNameOf("")'),'')
});
test('a page made with a sample photo names who took it, and other pages do not change',()=>{
 const url='data:image/webp;base64,'+readFileSync('public/launch/mug.webp').toString('base64');
 const html=b.run('page(base({brand:"A",item:"Mug",price:"5",media:"custom",picture:'+j(url)+'}))');assert.ok(html.includes('Matt Seppings')&&html.includes('https://creativecommons.org/licenses/by/2.0/'));
 assert.match(b.run('creditsText(base({media:"custom",picture:'+j(url)+'}))'),/"The Denby\.\.\." by Matt Seppings, https:/);
 assert.ok(!b.run('page(base({brand:"A",item:"Mug",price:"5",media:"custom",picture:'+j(picture(1))+'}))').includes('class=sources'));
 // A photo left in a place nothing shows needs no credit.
 assert.equal(b.run('creditsText(base({shotA:'+j(url)+',shotNames:""}))'),'')
});
test('products survive a round trip through the fields the editor always had',()=>{
 const list=get('(()=>{const list=[item("Mug",{price:"32",unit:"each",description:"Round & \\"warm\\"",group:"Drinks",featured:true,photo:'+j(picture(1))+',included:"Clay\\nGlaze",choices:"Color: Red, Blue"}),item("Bowl, large",{price:"28.50",kind:"physical",url:"https://pay.example/bowl",group:"Table",photo:'+j(picture(2))+'}),item("Glaze guide",{price:"",kind:"digital"}),item("Class",{price:"40",unit:"per hour",kind:"service",included:"Clay"})];const d=after(base({email:"a@b.co"}),list);globalThis.shop=d;return [list,products(d)]})()');
 for(const [i,p] of list[0].entries())for(const k in p)assert.deepEqual(list[1][i][k],p[k],p.name+' '+k);
 assert.equal(get('shop.others'),'Bowl, large: 28.50 https://pay.example/bowl\nGlaze guide\nClass: 40 per hour');assert.equal(get('shop.item+shop.price+shop.unit'),'Mug32each');assert.equal(get('shop.shotNames.split("\\n").slice(0,2)').join(),'Mug,Bowl, large');
 // Another product first: what is included goes with each of them.
 const moved=get('(()=>{const [a,...rest]=products(shop);return after(shop,[rest[2],a,...rest.slice(0,2)])})()');assert.deepEqual([moved.item,moved.features,moved.choices,moved.unit],['Class','Clay','','per hour']);
 assert.equal(get('products(after(shop,(l=>[l[3],l[0],l[1],l[2]])(products(shop))))[1].included'),'Clay\nGlaze')
});
test('a monthly price keeps its billing, and removing everything leaves a clean project',()=>{
 assert.deepEqual(get('(d=>[d.term,d.unit,products(d)[0].unit])(after(base(),[item("Books",{unit:"per month"})]))'),['Monthly','','per month']);
 assert.deepEqual(get('(d=>[d.term,products(d)[0].unit])(after(base(),[item("Books",{unit:"per year"})]))'),['Yearly','per year']);
 assert.deepEqual(get('(d=>[d.item,d.price,d.others,d.catalog+d.details+d.collections,d.features,d.shotA,products(d).length])(after(shop,[]))'),['','','','[]','','',0])
});
test('lines written by hand, notes that fit no product and photos of colors are kept',()=>{
 const d='base({item:"Mug",price:"10",others:"Bowls: €30 each\\nPlates, 18",catalog:\'[{"n":"Mug"},{"n":"Old bowl","k":"digital"}]\',details:"Mug: Round\\nBowls: Deep | 22 cm\\nVase: Tall",collections:"Table: Bowls, Plates\\nLater: Vase",choices:"Color: Red, Blue",shotNames:"Red\\nBowls",shotA:'+j(picture(1))+',shotB:'+j(picture(2))+'})';
 const list=get('products('+d+')');assert.deepEqual(list.map(p=>[p.name,p.price,p.description,p.facts,p.kind,p.group]),[['Mug','10','Round','','physical',''],['Bowls','','Deep','22 cm','digital','Table'],['Plates','18','','','physical','Table']]);assert.equal(list[1].line,'Bowls: €30 each');
 const out=get('writeProducts('+d+',products('+d+'))');assert.equal(out.others,'Bowls: €30 each\nPlates: 18');assert.equal(out.details,'Mug: Round\nBowls: Deep | 22 cm\nVase: Tall');assert.equal(out.collections,'Table: Bowls, Plates\nLater: Vase');assert.equal(out.shotNames.split('\n').slice(0,2).join(),'Red,Bowls');assert.equal(out.shotB,picture(2));assert.equal(get('photoRoom('+d+')'),7)
});
test('names, prices and links that would break the page are refused with a reason',()=>{
 const bad=(p,others=[])=>get('productIssues(base(),item("Mug",'+j(p)+'),'+j(others)+')').map(x=>x[0]);
 assert.deepEqual(bad({}),[]);assert.deepEqual(bad({name:'   '}),['name']);assert.deepEqual(bad({name:'mug '},[{name:'Mug'}]),['name']);
 for(const name of ['Mug $5','https://x.example mug','Mug: 30'])assert.deepEqual(bad({name}),['name'],name);
 for(const name of ['Bowl, large','Set of 4','Crème brûlée: small','T-shirt (blue) & hat','10 recipes','Ünïcödé 碗'])assert.deepEqual(bad({name}),[],name);
 for(const price of ['-1','1e3','abc','1.234','1000000','12,5','Infinity'])assert.deepEqual(bad({price}),['price'],price);for(const price of ['','0','0.01','999999.99',' 24 '])assert.deepEqual(bad({price}),[],price);
 assert.deepEqual(bad({url:'http://x.example'}),['url']);assert.deepEqual(bad({url:'javascript:alert(1)'}),['url']);assert.deepEqual(bad({description:'x'.repeat(241)}),['description']);
 assert.match(b.run('listIssue(Array.from({length:14},(_,i)=>item("P"+i)))'),/13 products/);assert.equal(b.run('listIssue(Array.from({length:13},(_,i)=>item("P"+i)))'),'');assert.match(b.run('listIssue(Array.from({length:12},(_,i)=>item("P".repeat(80)+i,{url:"https://x.example/"+"y".repeat(200)})))'),/too long/);
 assert.deepEqual(get('[copyName("Mug",[{name:"Mug"}]),copyName("Mug",[{name:"mug copy"}]),copyName("M".repeat(90),[]).length]'),['Mug copy','Mug copy 2',90])
});
test('the storefront shows the catalog with its groups, kinds and descriptions, safely',()=>{
 const html=b.run('page({...shop,brand:"Clay",about:"Hi"})');
 for(const part of ['class=lead>Featured','id=more','id=itemView','<div data-pick="Color">','Round &amp; &quot;warm&quot;','Digital download','data-item="Bowl, large"','https://pay.example/bowl','>Drinks</button>','href="#more">The shop','class=sm'].slice(0,-1))assert.ok(html.includes(part),part);
 assert.ok(!/data-edit|undefined|NaN/.test(html.replace(/base64,[^)"]+/g,'')));assert.ok(b.run('page({...shop,brand:"Clay"},true)').includes('data-edit="product1"'));
 const evil=b.run('page(after(base({brand:"<script>"}),[item("<img src=x onerror=1>",{description:"</p><script>x</script>",group:"\\"><b>",featured:true}),item("Two",{group:"g"}),item("Three"),item("Four")]))');assert.ok(!/<img src=x|<script>x|"><b>/.test(evil));
 // Every order button of the catalog finds its line in the order form.
 const names=[...html.matchAll(/data-item="([^"]+)"/g)].map(m=>m[1]),items=get('basketItems(shop)').map(i=>i.name);assert.deepEqual([...new Set(names)].filter(n=>n!=='Bowl, large').sort(),[...items].sort())
});
test('pages without a catalog are what they were',()=>{
 const d='base({brand:"A",item:"Mug",price:"5",email:"a@b.co",others:"Bowls: 30"})',html=b.run('page('+d+')');assert.ok(html.includes('<section class=also id=more>'));for(const part of ['.shelf','forItem','class=sources','itemView'])assert.ok(!html.includes(part),part);
 assert.equal(b.run('page({...'+d+',launchStep:"3",sells:"digital",voice:"warm",category:"food"})'),html)
});
test('typography and a second color reach the page and the ads',()=>{
 assert.deepEqual(get('(l=>[l.design.head,l.design.body,l.pop,l.name])(look(base({typeset:"Nocturne",accentB:"#123456"})))'),['Sora','Sora','#123456','Atelier']);
 assert.equal(b.run('look(base({typeset:"Atelier"})).design===designs.Atelier'),true);assert.equal(get('adModel(base({item:"Mug",typeset:"Market"}),0).head'),'Fredoka');
 const size=t=>+b.run('pageCss(look(base({template:"Poster",scheme:"Pine",typeset:"'+t+'"})))').match(/\.title\{font-size:clamp\(([\d.]+)px/)[1];assert.equal(size(''),68);assert.ok(size('Nocturne')<50,'wide letters get smaller steps')
});
test('the score counts only what is there, step by step to 100',()=>{
 const score=more=>get('readiness(base('+j(more)+'))');
 assert.equal(get('readiness(base({template:"Atelier",scheme:""})).score'),0);
 assert.equal(score({}).score,5);const one=score({brand:'Clay',bizType:'maker'});assert.equal(one.score,10);assert.equal(one.groups[0].percent,33);assert.equal(one.done.length+one.missing.length,26);
 const full='{...after(base({brand:"Clay",bizType:"maker",category:"craft",sells:"physical",who:"friends",about:"I make mugs by the window.",voice:"warm",headline:"Hello",media:"custom",picture:'+j(picture(9))+',subhead:"Mugs",callout:"Order",question:"Why?",answer:"Because.",delivery:"Post",policy:"14 days",email:"a@b.co",review:"yes",tested:"yes"}),[item("My mug",{featured:true,description:"Round",photo:'+j(picture(8))+',included:"Clay"})])}';
 const r=get('readiness('+full+')');assert.deepEqual([r.score,r.missing.map(m=>m.id)],[100,[]]);
 for(const [change,lost] of [['price:""',6],['email:"nope"',5],['headline:""',5],['answer:""',3],['tested:""',4],['features:""',4],['pay:"http://x.example"',5]])assert.equal(get('readiness({...'+full+','+change+'}).score'),100-lost,change);
 assert.deepEqual(get('readiness('+full+')'),r,'the same answer every time')
});
test('sample shops start useful but never count as the seller’s own',()=>{
 for(const key of get('launchCategories.map(c=>c.key)')){
 const r=get('(d=>({r:readiness(d),n:products(d).length,want:categoryOf(d.category).products.length,bad:products(d).flatMap((p,i,all)=>productIssues(d,p,all.filter(x=>x!==p))),html:page(d),step:furthestStep(d)}))(sampleLaunch(categoryOf('+j(key)+'),new Map()))');
 assert.equal(r.n,r.want,key);assert.deepEqual(r.bad,[],key);assert.equal(r.step,5);assert.ok(!/undefined|NaN/.test(r.html.replace(/base64,[^)"]+/g,'')));
 for(const id of ['business.name','business.story','products.own','launch.order','launch.ownPhotos'])assert.ok(r.r.missing.some(m=>m.id===id),key+' '+id);
 assert.ok(!['launch.read','launch.tested'].includes(r.r.next[0].id))
 }
});
test('steps open only when the one before has what it needs',()=>{
 assert.deepEqual(get('[furthestStep(base()),furthestStep(base({brand:"A"})),furthestStep(base({brand:"A",item:"B"})),furthestStep(base({brand:"A",item:"B",email:"x"})),furthestStep(base({brand:"A",item:"B",pay:"http://x"}))]'),[1,3,5,4,4]);
 for(const email of ['a@b','a b@c.co','@b.co'])assert.equal(get('stepIssues(4,base({email:'+j(email)+'})).length'),1,email)
});
test('older backups import, new fields are checked and a launch is never taken for an empty page',()=>{
 const p={...get('base({brand:"A"})')};for(const k of ['launchStep','sells','bizType','category','voice','typeset','accentB','catalog','sampleBusiness'])delete p[k];
 const read=more=>get('parseProjects('+j({projects:[{...p,...more}]})+')[0]');assert.equal(read({}).launchStep,'');assert.equal(read({catalog:'[{"n":"A","f":1}]',launchStep:'5',voice:'warm'}).catalog,'[{"n":"A","f":1}]');
 for(const bad of [{launchStep:'6'},{launchStep:'__proto__'},{voice:'x'},{accentB:'red'},{typeset:'Classic'},{catalog:'{'},{catalog:'{}'},{catalog:'[{"n":1}]'},{catalog:'[{"n":"A","k":"x"}]'},{catalog:'['+Array(14).fill('{"n":"A"}')+']'}])assert.throws(()=>read(bad),undefined,j(bad));
 assert.deepEqual(get('[untouched(base()),untouched(base({launchStep:"1"})),emptyLaunch({...launchBase()}),emptyLaunch({...launchBase(),voice:"warm"})]'),[true,false,true,false])
});
test('the cloud copy names sample photos instead of sending them, and gets them back',async()=>{
 const url='data:image/webp;base64,'+readFileSync('public/launch/mug.webp').toString('base64'),sent=[];const c=browser(undefined,{account:'a',send:async(u,o)=>{sent.push([o?.method,u]);if(u.startsWith('launch/'))return new Response(readFileSync('public/'+u));return new Response('{}')}});
 c.el.photoShelf={content:{querySelector:()=>({getAttribute:()=>'launch/mug.webp'})}};
 const packed=JSON.parse(await c.run('(async()=>JSON.stringify(await packPhotos({projects:[{picture:'+j(url)+',shotA:photos[2]}]},[])))()'));assert.equal(packed.projects[0].picture,'sample:mug');assert.ok(sent.every(([m,u])=>!(m==='PUT'&&u.includes('mug'))));
 const back=JSON.parse(await c.run('(async()=>JSON.stringify(await unpackPhotos({projects:[{picture:"sample:mug",pictureB:"sample:nothing"}]})))()'));assert.equal(back.data.projects[0].picture,url);assert.equal(back.missing,1)
});
test('every file of the guide is served and loaded in order',()=>{
 const html=readFileSync('frontend/index.html','utf8'),order=[...html.matchAll(/<script src="([\w-]+)\.js">/g)].map(m=>m[1]),worker=readFileSync('worker/index.ts','utf8');
 for(const n of ['presets','products','readiness','wizard','home']){assert.ok(existsSync('frontend/'+n+'.js'));assert.ok(worker.includes("'/"+n+".js'"),n)}
 for(const [a,z] of [['catalog','media'],['media','presets'],['presets','products'],['products','readiness'],['readiness','wizard'],['wizard','home'],['home','studio']])assert.ok(order.indexOf(a)<order.indexOf(z),a+' before '+z)
});
test('the guide and the editor share one product format: nothing is lost either way',()=>{
 for(const file of ['bloom-and-wick','summit-supply','nourish-kitchen']){
 const d=JSON.parse(readFileSync('public/showcase/'+file+'.json','utf8'));b.run('globalThis.shown={...blank(),...'+j(d)+'}');
 const shelf=x=>b.run('page('+x+')').match(/<section class="also shelf"[\s\S]*?<\/section>/)[0];assert.equal(shelf('after(shown,products(shown))'),shelf('shown'),file);
 assert.deepEqual(get('(d=>[d.details,d.collections,d.others])(after(shown,products(shown)))'),[d.details,d.collections,d.others],file);assert.equal(get('basketItems({...after(shown,products(shown)),email:"a@b.co"})').length,get('productNames(shown)').length,file)
 }
 // A second product keeps its choices in its line, and moves them to their own box as the main one.
 const boots=get('products((d=>{shown=d;return d})({...blank(),...'+readFileSync('public/showcase/summit-supply.json','utf8')+'}))[1]');assert.match(boots.choices,/^Size: 36, 37/);
 const first=get('(l=>after(shown,[l[1],l[0],...l.slice(2)]))(products(shown))');assert.equal(first.choices,boots.choices);assert.match(first.details,/Ridgeline 40L pack: .*\| Choose color: Rust, Forest green, Navy \| Choose back length: Short/);assert.ok(!/Ridge boots: .*Choose/.test(first.details))
});
test('choices, facts and several categories typed in the guide reach the page and the order',()=>{
 const d='after(base({brand:"Clay",email:"a@b.co"}),[item("Mug"),item("Bowl",{group:"Table, Gifts",description:"Wide | deep",facts:"22 cm\\nSample: Care / Wash by hand",choices:"Size: Small, Large +6"}),item("Bowl, large",{group:"Table"})])';
 assert.equal(get(d+'.details'),'Bowl: Wide / deep | 22 cm | Sample: Care / Wash by hand | Choose size: Small, Large +6');assert.equal(get(d+'.collections'),'Table: Bowl, Bowl, large\nGifts: Bowl');
 assert.deepEqual(get('products('+d+').map(p=>p.group)'),['','Table, Gifts','Table']);assert.deepEqual(get('basketItems('+d+')[1].picks[0].values.map(v=>v.extra)'),[0,6]);
 assert.deepEqual(get('collectionsOf({collections:"Table: Bowl, large"},["Bowl","Bowl, large"])[0].has'),[false,true],'a longer name is not also the shorter one');
 const bad=p=>get('productIssues(base(),item("Mug",'+j(p)+'))').map(x=>x[0]);assert.deepEqual(bad({choices:'Size: S, M'}),[]);assert.deepEqual(bad({choices:'S, M'}),['choices']);assert.deepEqual(bad({choices:'Size: S'}),['choices']);
 assert.match(b.run('listIssue("abcdefg".split("").map(x=>item(x,{group:x})))'),/6 categories/);assert.match(b.run('listIssue(Array.from({length:12},(_,i)=>item("P"+i,{description:"x".repeat(230),facts:"y".repeat(400)})))'),/too much written/)
});
test('a product renamed in the editor keeps its words, its category and its photo',()=>{
 const c=browser(),read=x=>JSON.parse(c.run('JSON.stringify('+x+')'));
 c.run("$('details').value='Mug: Round | 1 l\\nMug, tall: High';$('collections').value='Table: Mug, tall, Mug'");c.run("renameProduct({...fields(),item:'Mug',others:'Mug, tall: 9'},'Mug','Cup $& (big)')");
 assert.deepEqual(read("[$('details').value,$('collections').value]"),['Cup $& (big): Round | 1 l\nMug, tall: High','Table: Mug, tall, Cup $& (big)'])
});
