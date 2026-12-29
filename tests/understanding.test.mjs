// What Launchpress makes of a description, judged by what a customer would see. Three parts: the 24 situations it was built
// for, others written later without looking at the rules, and things that must hold for every description there is.
import test from 'node:test';
import assert from 'node:assert/strict';
import {browser} from './browser.mjs';
const b=browser(),run=code=>JSON.parse(b.run('JSON.stringify('+code+')'));
// The page as the first of six designs, with every design's text beside it.
const read=(text,patch={})=>run(`(()=>{
 const t=${JSON.stringify(text)},r=readNow(t),d={...briefProject(t,r),...${JSON.stringify(patch)}},words=h=>h.replace(/<style[\\s\\S]*?<\\/style>|<script[\\s\\S]*?<\\/script>/g,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\\s+/g,' ');
 const looks=Object.keys(designs).map(k=>({...d,template:k})),html=looks.map(x=>page(x));
 return {acts:r.acts.map(a=>a.name),types:r.acts.map(a=>['physical','digital'].includes(a.type)?'product':'service'),kind:r.kind,action:r.action,ask:Boolean(needsAsking(t)),plain:plainShop(r,parse(t)),name:r.name,person:r.person,area:r.area,who:r.who,email:r.email,phone:r.phone,item:d.item,brand:d.brand,price:d.price,unit:d.unit,idea:d.idea,art:r.acts.map(actArt).join(),looks:looks.map((x,i)=>words(html[i])),title:html[0].match(/<h1[^>]*>([\\s\\S]*?)<\\/h1>/)[1].replace(/<[^>]+>/g,''),buttons:[...new Set(html.flatMap(h=>[...h.matchAll(/<a class="?buy[^>]*>([^<]*)/g)].map(m=>m[1])))],phoneFits:html.every(h=>/@media\\(max-width/.test(h))}
})()`);
// Things nobody said, which no page may claim.
const invented=/\b(certified|licensed|insured|award|trusted by|years of experience|guarantee|five[- ]star|5[- ]star|testimonial|best in|number one|#1|satisfied|happy (?:clients|customers)|free shipping|book now|add to cart|checkout|buy now)\b/i;
const food=/hungry|chopstick|tasty|delicious|bowl/i;
function sound(text,x){
 assert.equal(x.idea,text,'the description is kept as it was written');
 assert.ok(x.title.trim(),'a headline');assert.ok(x.phoneFits);
 for(const [i,w] of x.looks.entries()){
 const claim=w.match(invented);if(claim&&!text.toLowerCase().includes(claim[0].toLowerCase()))assert.fail(text+': claims '+claim[0]+' in design '+i);
 for(const a of x.acts.slice(0,8))assert.ok(w.toLowerCase().includes(a.toLowerCase()),text+': design '+i+' leaves out '+a);
 const money=w.match(/\$\d+/g)||[];for(const m of money)assert.ok(text.replace(/forty dollars/i,'$40').includes(m)||text.includes(m.slice(1)),text+': a price nobody gave, '+m);
 assert.doesNotMatch(w,/undefined|NaN|\[object|null\b/)
 }
}
// [description, activities, kinds of page that suit it, a word the drawing may be, more]
const cases=[
 ['Birth Assistant, Doula and Pampered CHef COnsultant',['Birth support','Doula support','Pampered Chef products'],/mixed/,/care/,{ask:true,brand:'',not:food}],
 ['I teach guitar, half-hour lessons for $40',['Half-hour guitar lessons'],/lessons/,/guitar/,{price:'40',ask:false}],
 ['Independent photographer',['Photography'],/portfolio/,/camera/,{ask:false}],
 ['Automotive sales and finance consultant',['Automotive sales and finance consulting'],/consulting|services/,/car|people|case/,{ask:false}],
 ['Residential electrician',['Residential electrical work'],/local/,/bolt/,{ask:false}],
 ['Handmade candle maker',['Handmade candles'],/shop/,/candle/,{ask:false}],
 ['Freelance software developer',['Software development'],/services|portfolio|consulting/,/screen/,{}],
 ['Personal chef',['Personal chef services'],/services|food/,/pan/,{}],
 ['Independent real estate agent',['Real estate'],/services|consulting/,/key/,{}],
 ['Fitness instructor',['Fitness classes'],/lessons|services/,/weight/,{}],
 ['Landscaping business',['Landscaping'],/local/,/plant/,{}],
 ['Independent insurance professional',['Insurance'],/services|consulting/,/umbrella/,{}],
 ['Musician offering performances and lessons',['Performances','Music lessons'],/services|lessons/,/music|mic/,{}],
 ['Woodworker selling furniture and offering custom commissions',['Furniture','Custom commissions'],/mixed/,/chair|tools/,{types:'product,service'}],
 ['Mobile automotive detailing business',['Mobile automotive detailing'],/local|services/,/car|drop/,{}],
 ['Nonprofit community organization',['Nonprofit community organization'],/cause/,/heart/,{}],
 ['Jewelry designer selling physical and digital products',['Jewelry','Digital products'],/shop/,/ring/,{types:'product,product'}],
 ["I'm a notary, dog groomer and wedding DJ",['Notary services','Dog grooming','Wedding DJ sets'],/services/,/case|pet/,{ask:true}],
 ["I want to start something but I don't have a name or prices yet",[],/general/,/^$/,{ask:true,price:'',brand:''}],
 ['Falconry pest abatement for vineyards',['Falconry pest abatement'],/services/,/^$/,{who:/vineyards/}],
 ['My name is Maria Lopez. I spent 14 years as a nurse before I became a lactation consultant. I help new mothers in Tucson with home visits, prenatal classes and phone support. On weekends I also sell handmade baby quilts. I love hiking and coffee.',['Breastfeeding support','Handmade baby quilts'],/mixed/,/care/,{person:'Maria Lopez',area:'Tucson',has:['14 years as a nurse','Prenatal classes']}],
 ['mobil car detaling AND windsheild repair in dayton',['Mobile car detailing','Windshield repair'],/local/,/car|drop/,{area:'Dayton'}],
 ['Wedding photographer in Boulder, Colorado',['Wedding photography'],/portfolio/,/camera/,{area:/Boulder/}],
 ['I sell planners, consult for small restaurants and teach bookkeeping classes',['Planners','Consulting','Bookkeeping classes'],/mixed/,/book|people/,{ask:true,types:'product,service,service'}]
];
for(const [text,acts,kind,art,more] of cases)test('reads: '+text.slice(0,70),()=>{
 const x=read(text);sound(text,x);assert.deepEqual(x.acts,acts);assert.match(x.kind,kind);assert.match(x.art,art);
 if('ask' in more)assert.equal(x.ask,more.ask);if('price' in more)assert.equal(x.price,more.price);if('brand' in more)assert.equal(x.brand,more.brand);if(more.types)assert.equal(x.types.join(),more.types);if(more.person)assert.equal(x.person,more.person);
 if(more.area)more.area.test?assert.match(x.area,more.area):assert.equal(x.area,more.area);if(more.who)assert.match(x.who,more.who);if(more.not)for(const w of x.looks)assert.doesNotMatch(w,more.not);for(const h of more.has||[])assert.ok(x.looks[0].includes(h),h)
});
// Written after the rules, by someone trying to break them. Each says what a customer would expect to find.
const later=[
 ['Bike mechanic, mobile repairs around Portland',['Bike repair','Mobile repairs']],['We rent bounce houses for birthday parties in Tulsa',['Bounce house rentals']],['Interior designer & real estate photographer',['Interior design','Real estate photography']],['wood carver, i also give classes on saturdays',['Wood carving','Wood carving classes']],
 ["I'm a retired chemistry teacher tutoring high schoolers in science for $55 an hour",['Science tutoring']],['My wife and I run a small vineyard and do weddings on weekends',['Vineyard','Weddings']],['Piano tuner and organ restorer',['Piano tuning','Organ restoration']],['HVAC tech starting my own company',['Heating and cooling']],
 ['Beekeeper selling honey, beeswax candles and queen bees',['Honey','Beeswax candles','Queen bees']],['Color Street stylist and preschool teacher',['Color Street products','Preschool lessons']],['Candle maker, I also teach classes',['Candles','Candle making classes']],["I'm a personal chef and I teach classes",['Personal chef services','Cooking classes']],
 ['online store for vintage cameras',['Vintage cameras']],['Our shop sells comic books and runs game nights',['Comic books','Game nights']],['I coach youth soccer',['Youth soccer coaching']],['Stand up comedian available for corporate events',['Stand up comedy']],['My husband and I refinish hardwood floors in Omaha',['Hardwood floor refinishing']],['I make soy candles and sell them for $24',['Soy candles']],
 ['Community garden looking for volunteers',['Community garden']],['I sell a printable birth plan and a doula workbook',['Printable birth plan','Doula workbook']],['Horse riding lessons in Ocala',['Horse riding lessons']],['I give half hour guitar lessons at forty dollars',['Half hour guitar lessons']],['$40 for thirty minutes of guitar instruction',['30-minute guitar lessons']]
];
test('reads descriptions it was not built from',()=>{for(const [text,acts] of later){const x=read(text);sound(text,x);assert.deepEqual(x.plain?[x.item]:x.acts,acts,text)}});
test('the order, the case and small slips change nothing about what somebody does',()=>{
 const same=[['Birth Assistant, Doula and Pampered CHef COnsultant','pampered chef consultant, birth assistant and doula','I am a doula and birth assistant. I also sell Pampered Chef.','DOULA, BIRTH ASSISTANT AND PAMPERED CHEF CONSULTANT','doula + birth asistant + pamperd chef consultnat'],['Notary and dog groomer','dog groomer & notary','I groom dogs and I am a notary public'],['I repair bicycles in Leeds','bicycle repair, Leeds','BICYCLE REPAIR IN LEEDS']];
 const key=x=>x.acts.map(a=>a.toLowerCase().replace('bicycle','bike').replace(/ (?:public )?services$/,'')).sort().join();
 for(const [first,...others] of same)for(const o of others)assert.equal(key(read(o)),key(read(first)),o)
});
test('trades from different worlds stand beside each other, whichever comes first',()=>{
 const some=[['electrician','Electrical work'],['yoga teacher','Yoga classes'],['wedding photographer','Wedding photography'],['tax preparer','Tax preparation'],['dog groomer','Dog grooming'],['life coach','Life coaching'],['welder','Welding'],['translator','Translation']];
 for(const [a,x] of some)for(const [c,y] of some)if(a!==c){const got=read(a+' and '+c);sound(a+' and '+c,got);assert.deepEqual(got.acts,[x,y]);assert.equal(got.ask,![a,c].every(w=>['electrician','welder'].includes(w)),a+' and '+c+' are checked with the seller')}
});
test('nothing is promised that is not set up: no booking, no payment, and a way to say contact is missing',()=>{
 for(const text of cases.map(c=>c[0]).slice(0,18)){const none=read(text);assert.ok(none.looks.every(w=>/Contact details coming soon|Orders opening soon/.test(w)),text)}
 const reach=read('Residential electrician in Tampa. Call 555-201-3344');assert.equal(reach.phone,'555-201-3344');assert.ok(reach.looks.every(w=>w.includes('555-201-3344')&&!/coming soon/.test(w)))
});
test('odd input gives a page that says little, and never an error',()=>{
 for(const text of ['????','a','1234567','🎸🎸🎸','the the the','http://example.com','I','and, and; and.','x'.repeat(3000),'<script>alert(1)</script> and pottery','Null','constructor, toString and __proto__',"'; drop table--",'做蛋糕','I sell things and stuff'])assert.doesNotThrow(()=>read(text),text);
 assert.ok(!b.run(`page(briefProject('<img src=x onerror=1> welder',readNow('<img src=x onerror=1> welder')))`).includes('<img src=x'))
});
test('a drawing added for work never replaces one that shops already have',()=>{assert.deepEqual(run(`Object.keys(workArt).filter(k=>kindArt[k]!==workArt[k][1])`),[]);assert.equal(b.run(`kindArt.guitar.toString().includes('rotate(24)')`),true)});
test('a price list and a single product are read as they always were',()=>{for(const t of ['Clay boxes for £24 called Slow Kiln','I print t-shirts in small, medium and large, in navy and cream, for $25, on sale for $20 until March 3 2099, called Inkwell','I sell a printable hiking guide for beginners at $12'])assert.equal(read(t).plain,true,t)});
test('"I want to open a … business" names the work, and a thing made by hand is a product',()=>{
 for(const [t,name,type] of [['I want to open a small wedding cake business from my kitchen','Wedding cakes','physical'],['I want to start a dog walking business in Reno','Dog walking','service'],['I have a candle business','Candles','physical'],['We are opening a landscaping company','Landscaping','service'],['I run a real estate company','Real estate','service']]){const b=JSON.parse(run('JSON.stringify(understand('+JSON.stringify(t)+'))'));assert.equal(b.acts[0]?.name,name,t);assert.equal(b.acts[0].type,type,t)}
 const b=JSON.parse(run('JSON.stringify(understand("Doula, hypnobirthing classes and handmade baby blankets"))'));assert.deepEqual(b.acts.map(a=>a.type),['service','service','physical']);
 assert.equal(JSON.parse(run('JSON.stringify(understand("I run a birdhouse business"))')).ask,true)
});
test('a city keeps its state, and a lone place after a comma is still the area',()=>{
 for(const [t,area] of [["Freelance illustrator in Portland, Oregon. I draw children's books",'Portland, Oregon'],['Photographer in Austin, TX','Austin, TX'],['Mobile dog grooming near San Jose, California','San Jose, California'],['Dog walking, Leeds','Leeds']])assert.equal(run('understand('+JSON.stringify(t)+').area'),area,t)
});
test('a word for all the products is not listed beside them',()=>{
 assert.deepEqual(run('understand("Handmade candle maker. Soy candles for $24, beeswax candles for $30").acts.map(a=>[a.name,a.price])'),[['Soy candles','24'],['Beeswax candles','30']])
});
