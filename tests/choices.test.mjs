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
