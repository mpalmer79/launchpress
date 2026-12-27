import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {browser} from './browser.mjs';
const shop="{...defaults,template:'Grid',scheme:'',brand:'Slow Kiln',item:'Mugs',price:'24',email:'hi@kiln.example',basket:'On',others:'Bowls, large: 30\\nPlates: 18',details:'Mugs: Thrown by hand. | 300 ml\\nBowls, large: Wide and shallow. | 22 cm | Sample: How to care / Wash by hand / Dry it',collections:'Table: Bowls, large, Plates\\nMorning: Mugs'",of=(b,more='')=>shop+(more?','+more:'')+'}',get=(b,x)=>JSON.parse(b.run('JSON.stringify('+x+')'));
test('details and collections turn the list into a shop, with the main product first',()=>{
 const b=browser(),html=b.run('page('+of(b)+')'),names=[...html.matchAll(/<li data-in="([^"]*)">[\s\S]*?<h3>([^<]+)/g)].map(m=>[m[2],m[1]]);assert.deepEqual(names,[['Mugs','1'],['Bowls, large','0'],['Plates','0']]);
 assert.deepEqual(get(b,"detailsOf("+of(b)+",'Bowls, large')"),{text:'Wide and shallow.',facts:['22 cm'],sample:['How to care','Wash by hand','Dry it']});
 assert.ok(html.includes('The shop')&&!html.includes('Also available')&&html.includes('id=itemView')&&html.includes('data-item="Mugs"'));for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
 // The editor's preview has no scripts, so the details open in the card.
 const shown=b.run('page('+of(b)+',true)');assert.ok(!shown.includes('id=itemView')&&shown.includes('<details data-edit="details">')&&shown.includes('data-edit="collections"'));assert.ok(!html.includes('data-edit'))
});
test('a page without details or collections is exactly what it was',()=>{
 const b=browser(),html=b.run('page('+of(b,"details:'',collections:''")+')');assert.ok(html.includes('Also available')&&!/shelf|itemView|stocked/.test(html));
 assert.equal(b.run('page('+of(b,"template:'Classic'")+')'),b.run('page('+of(b,"template:'Classic',details:'',collections:''")+')'));
 assert.deepEqual(get(b,"(d=>[d.details,d.collections,d.example,d.shotG])(parseProjects({projects:[{...projects[0],details:undefined,collections:undefined,example:undefined,shotG:undefined}]})[0])"),['','','','']);assert.throws(()=>b.run("parseProjects({projects:[{...projects[0],details:'x'.repeat(6001)}]})"))
});
test('typed words stay words, and a line that fits no product is pointed out',()=>{
 const b=browser(),html=b.run('page('+of(b,"details:'Mugs: <img src=x onerror=1> | </script><b> | Sample: <i>x</i> / <u>',collections:'<s>a</s>: Mugs'")+')');assert.ok(!/<img src=x|<\/script><b>|<i>x|<u>|<s>a/.test(html));
 const note=(more,id)=>{b.run('paintShelf('+of(b,more)+')');return b.el[id].textContent};
 assert.match(note("details:'Vases: Tall.'",'detailsNote'),/Vases: Tall.*does not start/);assert.match(note("collections:'Gifts: Vases'",'collectionsNote'),/needs a name/);assert.match(note("others:''",'detailsNote'),/more than one thing/);assert.match(note('','detailsNote'),/One product per line/)
});
test('the shop speaks the language of the page',()=>{const b=browser();for(const [l,word] of [['es','La tienda'],['de','Der Laden'],['nl','De winkel']]){const html=b.run('page('+of(b,"language:'"+l+"'")+')');assert.ok(html.includes(word)&&!/>(The shop|Everything|Look inside|Previous|Next)</.test(html),l)}});
test('every product can have its own choices, in its card and in the email order',()=>{
 const b=browser(),more="details:'Mugs: Thrown by hand.\\nBowls, large: Wide. | 22 cm | Choose size: 20, 24 +6, <b>\\nPlates: Flat. | Choose glaze: Sage'",html=b.run('page('+of(b,more)+')');
 assert.deepEqual(get(b,'basketItems('+of(b,more)+').map(x=>[x.name,(x.picks||[]).map(p=>[p.name,p.values.map(v=>v.label+"/"+v.extra)])])'),[['Mugs',[]],['Bowls, large',[['Size',['20/0','24 +$6/6','<b>/0']]]],['Plates',[]]],'one choice is no choice');
 assert.ok(html.includes('<div data-pick="Size">')&&html.includes('<span>24 +$6</span>')&&!html.includes('<span><b>'));assert.ok(html.includes('<li>22 cm</li>')&&!html.includes('Choose size'));
 // The main product keeps its own box, and one without a box can use its line.
 assert.deepEqual(get(b,"itemPicks("+of(b,"choices:'Color: Red, Blue',details:'Mugs: Nice. | Choose size: S, L'")+",'Mugs',true).map(p=>p.name)"),['Color']);assert.deepEqual(get(b,"itemPicks("+of(b,"details:'Mugs: Nice. | Choose size: S, L'")+",'Mugs',true).map(p=>p.name)"),['Size'])
});
