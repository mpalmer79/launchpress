// Sale prices: when they count, where they show, and that everything goes back.
import {browser} from './browser.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const b=browser(),get=code=>JSON.parse(b.run('JSON.stringify('+code+')'));b.el.email.validity={valid:true};
const day=n=>get('isoDay(new Date(Date.now()+'+n+'*864e5))'),shop={template:'Atelier',scheme:'Canyon',brand:'Kiln',item:'Mugs',price:'24',currency:'GBP',unit:'each',term:'One time',email:'hello@kiln.example',basket:'On',others:'Bowls: 30',sale:'20',saleEnds:day(3)};
const d=x=>'{...defaults,...'+JSON.stringify({...shop,...x})+'}';
test('a sale counts through its last day, and only when it is really lower',()=>{
 const on=(x,when)=>get('onSale('+d(x)+(when?',new Date('+JSON.stringify(when)+')':'')+')');
 assert.equal(on({saleEnds:'2027-01-05'},'2027-01-05T23:59:59'),true);assert.equal(on({saleEnds:'2027-01-05'},'2027-01-06T00:00:01'),false);
 for(const bad of [{sale:''},{sale:'0'},{sale:'-5'},{sale:'24'},{sale:'30'},{price:''},{saleEnds:'soon'},{template:'Classic'}])assert.equal(on(bad),false,JSON.stringify(bad));assert.equal(on({saleEnds:''}),true)
});
test('without a sale nothing on the page or in the ads changes',()=>{
 for(const template of [...get('Object.keys(designs)'),'Classic']){const none=get('page('+d({template,sale:'',saleEnds:''})+')');for(const x of [{sale:'30'},{saleEnds:day(-1)}])assert.equal(get('page('+d({template,...x})+')'),none);assert.ok(!/saleBar|endSale|class=was/.test(none))}
 assert.ok(!('sale' in get('adModel('+d({sale:''})+',0)')))
});
test('page, order form, ads and words show the sale, and keep the full price for the day after',()=>{
 for(const template of get('Object.keys(designs)')){
 const html=get('page('+d({template,unit:'<b>'})+')');assert.ok(html.includes('data-full="£24 &lt;b&gt;">£20 &lt;b&gt;</span>')&&html.includes('class=saleBar')&&html.includes('endSale'));assert.ok(!html.includes('£20 <b>'));assert.ok(!get('page('+d({template})+',true)').includes('<script'))
 }
 const [mugs,bowls]=get('basketItems('+d({})+')');assert.deepEqual([mugs.price,mugs.amount,mugs.full,bowls],['£20 each',20,{name:'Mugs',price:'£24 each',amount:24},{name:'Bowls',price:'£30',amount:30}]);
 assert.deepEqual(get('(({was,now})=>[was,now])(adModel('+d({})+',0).sale)'),['£24','£20']);assert.ok(!('sale' in get('adModel(aboutOffer('+d({})+',offers('+d({})+')[0]),0)')),'other products are not on sale');
 for(const [name,text] of get('copy('+d({})+')'))assert.ok(text.includes('£20 each instead of £24, until '),name);
 assert.match(get('priceLine('+d({language:'de',currency:'EUR',saleEnds:'2099-01-05'})+')'),/^20\u00a0€ pro Stück statt 24\u00a0€, bis 5\. Januar$/)
});
test('posts planned for after the sale use the normal price',()=>{
 const posts=get('weekPlan('+d({week:day(0)})+')');assert.equal(posts.filter(p=>p.full).length,3);assert.ok(posts[0].text.includes('£20 each instead of'));assert.ok(posts[6].text.includes('£24 each')&&!posts[6].text.includes('£20'));
 assert.ok(!('sale' in get('weekModel('+d({week:day(0)})+',weekPlan('+d({week:day(0)})+')[6],0)')))
});
test('older projects open without a sale, and bad values are refused',()=>{
 const old=JSON.parse(readFileSync('tests/fixtures/workspace-1.7.json','utf8')).workspace.projects[0],load=x=>get('parseProjects({projects:['+JSON.stringify({...old,...x})+']})[0]');
 assert.deepEqual([load({}).sale,load({}).saleEnds],['','']);assert.deepEqual([load({sale:'19.50',saleEnds:'2027-01-05'}).sale],['19.50']);for(const x of [{sale:'<b>'},{sale:'1e9'},{saleEnds:'2027-13-45'},{sale:5}])assert.throws(()=>load(x),undefined,JSON.stringify(x))
});
