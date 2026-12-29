// What an order costs: which prices can be added up, for the example shops and for every way to price something.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {browser} from './browser.mjs';
const b=browser(),q=JSON.stringify,get=code=>JSON.parse(b.run('JSON.stringify('+code+')')??'null');
const shop=(more={})=>'{...blank(),template:"Grid",brand:"QA",item:"Lamp",price:"24",unit:"each",email:"qa@shop.example",basket:"On",others:"Bulb: 6",...'+q(more)+'}';
const items=more=>get('basketItems('+shop(more)+')'),amount=more=>items(more)[0].amount;
// The list an exported page carries, as its order form reads it.
const carried=html=>{const at=html.lastIndexOf(')({"email"'),text=html.slice(at+2,html.indexOf(')</script>',at));return JSON.parse(text).items};
const price=(list,name,picks=[])=>{const x=list.find(x=>x.name===name);assert.ok(x&&x.amount!==null,name+' has an amount');return Math.round(x.amount*100)+picks.reduce((n,label)=>{const v=(x.picks||[]).flatMap(p=>p.values).find(v=>v.label===label);assert.ok(v,label);return n+Math.round(v.extra*100)},0)};

test('the example shops carry an amount for everything, so their orders add up',()=>{
 const of=f=>carried(readFileSync('public/showcase/'+f+'.html','utf8')),summit=of('summit-supply'),nourish=of('nourish-kitchen'),bloom=of('bloom-and-wick');
 for(const list of [summit,nourish,bloom])for(const x of list)assert.equal(typeof x.amount,'number',x.name);
 assert.equal(price(summit,'Ridgeline 40L pack',['Forest green','Regular'])+price(summit,'Ridge boots',['42']),31700);
 assert.equal(price(nourish,'Everyday Bowls recipe collection',['PDF for phone'])+price(nourish,nourish.find(x=>/fresh start/i.test(x.name)).name),5400);
 assert.equal(2*price(bloom,'Ivory pillar trio',['Ivory']),6400)
});
test('a price without a word about when it is paid is paid once, as an older or built-in page has it',()=>{
 for(const term of [undefined,'','One time'])assert.equal(get('basketItems((d=>{'+(term===undefined?'delete d.term':'d.term='+q(term))+';return d})('+shop()+'))[0].amount'),24,String(term));
 for(const term of ['Monthly','Yearly'])assert.equal(amount({term}),null,term)
});
test('every unit of one thing can be counted, and what depends on something else cannot',()=>{
 for(const unit of ['','each','per session','per hour','per person','per 30-minute lesson','a lesson','per bundle'])assert.equal(amount({unit}),24,unit);
 for(const unit of ['per month','a year','per quarter','and up','per hour plus travel'])assert.equal(amount({unit}),null,unit);
 assert.equal(items({others:'Group lessons: 25 per person\nCourse: 20 per month\nMural: ask us'}).map(x=>x.amount).join(),'24,25,,')
});
test('sale, decimal, zero, missing and broken prices',()=>{
 const sale=items({price:'148',sale:'128'})[0];assert.deepEqual([sale.amount,sale.price],[128,'$128 each']);
 assert.equal(amount({price:'19.99'}),19.99);assert.equal(amount({price:'0'}),0);
 for(const price of ['','-5','5.555','1e3','12abc'])assert.equal(amount({price}),null,price);
 for(const [currency,symbol] of [['GBP','£'],['EUR','€'],['USD','$']])assert.ok(items({currency})[0].price.includes(symbol),currency)
});
test('options carry what they add, also cents, and none when they add nothing',()=>{
 const [p]=items({choices:'Format: Online, In person +10\nLength: 30, 45 +7.50'})[0].picks,all=items({choices:'Format: Online, In person +10\nLength: 30, 45 +7.50'})[0].picks;
 assert.deepEqual(p.values.map(v=>v.extra),[0,10]);assert.deepEqual(all[1].values.map(v=>v.extra),[0,7.5])
});
test('ten sales at $40 with every cost leave $300',()=>{
 const r=get('economics({price:"40",term:"One time",goal:"300",fee:"5",fixed:"1",variable:"5",overhead:"20",orders:"10"})');assert.deepEqual([r.gross,r.net],[400,300])
});
test('a service is spoken of as a service, and a shop as a shop',()=>{
 const d=(kinds,more={})=>'{...blank(),...starter("I teach 30-minute guitar lessons for $40 per session, called QA Guitar Studio"),brief:"",callout:"",basket:"On",email:"qa@shop.example",...'+q(more)+'}',lesson=d();
 for(const look of get('Object.keys(designs)')){
 const html=b.run('page({...'+lesson+',template:'+q(look)+',choices:"Format: Online, In person +10",others:"Group lessons: 25 per person",details:"Group lessons: Four players at most."})');
 for(const x of ['Book a lesson','Explore our services','Session options'])assert.ok(html.includes(x),look+': '+x);
 for(const x of ['All for sale','Total before delivery','Your order<','Order by email'])assert.ok(!html.includes(x),look+': '+x)
 }
 const goods=b.run('page('+shop({details:'Bulb: Warm light.'})+')');for(const x of ['Book a','Our services','Session options'])assert.ok(!goods.includes(x),x);assert.ok(goods.includes('Your order'));
 assert.equal(get('serviceLevel('+shop()+')'),0);assert.equal(get('serviceLevel({...'+lesson+',template:""})'),0,'a Classic page keeps its words')
});
test('a product is a sample only while it is still the sample',()=>{
 const own=(n,description='')=>get('isSampleProduct('+q({name:n,description})+')'),[name,,,,,,words]=get('launchCategories.flatMap(c=>c.products)')[0];
 assert.equal(own('Beginner songbook','Twelve easy songs as a PDF.'),false);assert.equal(own(name),false);assert.equal(own(name,words),true)
});
test('the customer preview is the download plus one guard, and reads links without following them',()=>{
 const d=shop(),html=b.run('page('+d+')'),tried=b.run('tryPage('+d+')'),guard=b.run('"<script>("+tryGuard+")()</script>"');
 assert.equal(tried.replace(guard,''),html);assert.ok(!html.includes('tryout'));
 assert.deepEqual(get('tryRead("mailto:qa@shop.example?subject=Order%20for%20QA&body=1%20x%20Lamp%0D%0ATotal",new Set())'),{kind:'email',to:'qa@shop.example',subject:'Order for QA',body:'1 x Lamp\nTotal'});
 assert.deepEqual(get('tryRead("https://pay.example/a",new Set(["https://pay.example/a"]))'),{kind:'checkout',href:'https://pay.example/a',host:'pay.example'});
 assert.equal(get('tryRead("https://other.example/",new Set())').kind,'link');for(const x of ['javascript:alert(1)','nonsense','data:text/html,x'])assert.equal(get('tryRead('+q(x)+',new Set())'),null)
});
test('a songbook beside the lessons is a download, and its ad does not ask to book it',()=>{
 const d='{...blank(),...starter("I teach 30-minute guitar lessons for $40 per session, called QA Guitar Studio"),brief:"",callout:"",basket:"On",email:"qa@shop.example",template:"Market",others:"Group lessons: 25 per person\\nBeginner songbook: 15"}';
 assert.deepEqual(get('products('+d+').map(p=>p.kind)'),['service','service','digital']);assert.equal(get('serviceLevel('+d+')'),2);
 const button=i=>get('content(aboutOffer('+d+',offers('+d+')['+i+'])).cta');assert.match(button(0),/^Book/);assert.doesNotMatch(button(1),/Book/)
});
