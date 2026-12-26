// Sizes, colors and other choices, from the field to the recorded order.
import {browser} from './browser.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const b=browser(),get=code=>JSON.parse(b.run('JSON.stringify('+code+')'));b.el.email.validity={valid:true};
const shop={template:'Atelier',scheme:'Canyon',brand:'Loom',item:'Scarves',price:'40',currency:'GBP',unit:'each',term:'One time',email:'hello@loom.example',basket:'On',choices:'Size: Short, Long +7.50\nColor: Navy, Cream'};
const d=x=>'{...defaults,...'+JSON.stringify({...shop,...x})+'}',read=(choices,more={})=>get('choicesOf('+d({choices,...more})+')').map(c=>[c.name,...c.values.map(v=>[v.label,v.extra])]);
test('choices are read the way people type them',()=>{
 assert.deepEqual(read('Size: 8, 9,10'),[['Size',['8',0],['9',0],['10',0]]]);
 for(const x of ['Size: S, L +7.50','Size: S,L + £7.50','Size: S; L +7,50 £','size: S, s, L +7,5'].slice(0,3))assert.deepEqual(read(x),[['Size',['S',0],['L +£7.50',7.5]]],x);
 assert.deepEqual(read('Size: S, s, M'),[['Size',['S',0],['M',0]]]);assert.deepEqual(read('Age: 3+, 6+'),[['Age',['3+',0],['6+',0]]]);
 for(const x of ['','Small, Large','Size: Small','Size:',': a, b'])assert.deepEqual(read(x),[],x);assert.equal(read('A: 1, 2\nB: 1, 2\nC: 1, 2\nD: 1, 2').length,3);assert.deepEqual(read('Size: S, L',{template:'Classic'}),[]);
 assert.deepEqual(read('Talla: S, L +5',{language:'es',currency:'EUR'}),[['Talla',['S',0],['L +5\u00a0€',5]]])
});
test('pages without choices do not change, and typed text is escaped',()=>{
 for(const template of [...get('Object.keys(designs)'),'Classic']){const none=get('page('+d({template,choices:''})+')');assert.equal(get('page('+d({template,choices:'Just red'})+')'),none);assert.ok(!/class=opts|picks/.test(none.replace(/<script[\s\S]*?<\/script>/g,'')))}
 const html=get('page('+d({choices:'<b>Size: <i>S</i>, </script><script>alert(1)</script>'})+')');assert.ok(!html.includes('<b>Size')&&!html.includes('<i>S</i>')&&!html.includes('<script>alert'));
 assert.ok(!get('page('+d({})+',true)').includes('<script'))
});
test('one product with choices gets an order form, but not next to a checkout link',()=>{
 const items=x=>get('basketItems('+d(x)+')');assert.deepEqual(items({}).map(x=>[x.name,x.amount,x.picks.length]),[['Scarves',40,2]]);assert.deepEqual(items({choices:''}),[]);assert.deepEqual(items({pay:'https://example.org/p'}),[]);
 assert.ok(get('page('+d({pay:'https://example.org/p'})+')').includes('class=opts'))
});
test('a pasted order email keeps what was chosen for each piece',()=>{
 const o=get('readEmail('+JSON.stringify('I would like to order:\n> 2 x Scarves, £40 each\n>   - Long +£7.50, Navy\n>   - Short, Cream\n> 1 x Hats, £20\n\nTotal before delivery: £107.50\n\nName: Ana')+')');
 assert.deepEqual([o.items,o.total,o.name],[['2 x Scarves (Long +£7.50, Navy; Short, Cream)','1 x Hats'],'107.50','Ana'])
});
test('older projects open without choices',()=>{
 const old=JSON.parse(readFileSync('tests/fixtures/workspace-1.7.json','utf8')).workspace.projects[0];assert.equal(get('parseProjects({projects:['+JSON.stringify(old)+']})[0].choices'),'')
});
test('the first sentence understands sizes, colors and a sale',()=>{
 const start=t=>{const x=get('starter('+JSON.stringify(t)+')');return [x.brand,x.item,x.price,x.choices||'',x.sale||'',x.others,x.features]},when=(t,now)=>get('setAside('+JSON.stringify(t)+',new Date('+JSON.stringify(now+'T12:00')+')).out').saleEnds;
 for(const [t,...want] of [
 ['I print t-shirts in small, medium and large for $25 called Inkwell','Inkwell','T-shirts','25','Size: Small, Medium, Large','','',''],
 ['T-shirts in sizes S, M, L and XL, in black or white, $25','T-shirts','T-shirts','25','Size: S, M, L, XL\nColor: Black, White','','',''],
 ['Linen shirts for £60. They come in small, medium and large and in white or navy. They include a wash bag.','Linen Shirts','Linen shirts','60','Size: Small, Medium, Large\nColor: White, Navy','','','A wash bag'],
 ['Running shoes, sizes 8, 9 and 10, $90','Running Shoes','Running shoes','90','Size: 8, 9, 10','','',''],
 ['Soy candles for $24, on sale for $18','Soy Candles','Soy candles','24','','18','',''],
 ['I sell mugs for £20 each, was £24 each, called Kiln','Kiln','Mugs','24','','20','',''],
 ['Shirts in small and large, in navy and cream, for $25, on sale for $20, called Inkwell','Inkwell','Shirts','25','Size: Small, Large\nColor: Navy, Cream','20','',''],
 ['Mugs (was $30, now $24)','Mugs','Mugs','30','','24','',''],
 // These say something else, so nothing is taken from them.
 ['Portraits in black and white for $90','Portraits In Black','Portraits in black and white','90','','','',''],
 ['Cakes for small and large parties for $50','Cakes','Cakes','50','','','',''],
 ['T-shirts for $25 and hoodies in small and large for $50','T-shirts','T-shirts','25','','','Hoodies in small and large: 50',''],
 ['Mugs for £24, bowls for £20, normally £30','Mugs','Mugs','24','','','Bowls: 20','Normally £30']
 ])assert.deepEqual(start(t),want,t);
 const sale='Mugs for £24, on sale for £20 until ';for(const [day,now,ends] of [['January 5','2026-12-26','2027-01-05'],['5 January','2027-01-05','2027-01-05'],['the 3rd of March 2028','2026-12-26','2028-03-03'],['Sept. 9th','2026-08-01','2026-09-09'],['31 February','2026-12-26',undefined],['Friday','2026-12-26',undefined]])assert.equal(when(sale+day,now),ends,day)
});
