// The pictures below the first screen, and the scents and flavors that feed them.
import {browser} from './browser.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
const b=browser(),get=code=>JSON.parse(b.run('JSON.stringify('+code+')')),start=t=>'starter('+JSON.stringify(t)+')',page=(t,more={})=>get('page({...fields(),...'+start(t)+',...'+JSON.stringify(more)+'})');
const candles='I make soy candles in amber, fig and cedar for $24 called Ember & Oak. Email hi@ember.example';
test('the first sentence understands scents and flavors, and leaves other lists alone',()=>{
 for(const [t,item,choices,features=''] of [
 [candles,'Soy candles','Scent: Amber, Fig, Cedar'],['Soaps in sea salt or wild mint for $9','Soaps','Scent: Sea salt, Wild mint'],['Jars of honey in ginger and cinnamon for £9','Jars of honey','Flavour: Ginger, Cinnamon'],['Cookies in three flavors: chocolate, maple and lemon, $3 each','Cookies','Flavor: Chocolate, Maple, Lemon'],['Candles in white and cream for $20','Candles','Color: White, Cream'],
 ['Soap in bars and bottles for $9','Soap in bars and bottles',''],['Cakes in London and Kent for £40','Cakes in London and Kent',''],['Chairs in cedar and pine for $90','Chairs in cedar and pine',''],['T-shirts in small, medium and large for $25','T-shirts','Size: Small, Medium, Large']
 ])assert.deepEqual(get('(({item,choices,features})=>[item,choices||"",features])('+start(t)+')'),[item,choices,features],t)
});
test('new pages get the extras from the seller’s own words, and older pages do not change',()=>{
 const full=page(candles);for(const part of ['class=band','class="opts drawn"','class=how','class=peek'])assert.ok(full.includes(part),part);assert.equal(full.match(/<li data-pick="Scent" data-value="\w+"><svg viewBox="100 100/g).length,3);
 assert.ok(!full.includes('data-edit')&&!/undefined|NaN/.test(full));
 const old=page(candles,{extras:'None'});for(const part of ['class=band','class="opts drawn"','class=how','class=peek','.band{'])assert.ok(!old.includes(part),part);assert.ok(old.includes('<section class=opts id=choices>'));
 // A project saved before has no such field, and its drawing stays the one it had.
 assert.equal(get('pageDefaults.extras'),'None');assert.equal(get('kindOf({item:"Leather bags"})??null'),null);assert.equal(get('kindOf({item:"Honey"})[0]'),'bottle');assert.deepEqual(get('["Guitar lessons","Leather bags","Honey","Winter boots","Running shoes","Cutting boards","Tea bags","Sourdough bread"].map(item=>kindOf({item,extras:"On"})?.[0])'),['guitar','bag','jar','boot','shoe','board','cup','bread']);
 for(const kind of get('kinds.map(k=>k[0])'))assert.ok(get('typeof kindArt['+JSON.stringify(kind)+']')==='function',kind)
});
test('the extras say only what is true for this shop',()=>{
 assert.ok(!page(candles,{pay:'https://pay.example/x'}).includes('class=how'),'steps by email are not for a checkout link');assert.ok(!page(candles,{email:''}).includes('class=how'));
 const photo='data:image/webp;base64,'+Buffer.from('RIFF0000WEBP').toString('base64'),shot=page(candles,{media:'custom',picture:photo});assert.ok(shot.includes('<section class=opts id=choices>')&&shot.includes('<div class="peek pic" aria-hidden="true"><img')&&!shot.includes('viewBox="180'),'photos and drawings do not mix');
 assert.ok(page(candles,{brand:'<b>x',choices:'Scent: Fig, <i>Rose'}).includes('&lt;b&gt;x'));assert.ok(!page(candles,{choices:'Scent: Fig, <i>Rose'}).includes('<i>Rose'));
 assert.ok(page(candles,{language:'es'}).includes('Cómo pedir'))
});
test('every drawn choice can be told from what is behind it, in every color set',()=>{
 const weak=get('Object.entries(designs).flatMap(([template,x])=>Object.keys(x.sets).flatMap(scheme=>[["Color",Object.keys(dyes)],["Scent",Object.keys(tones)]].flatMap(([name,all])=>all.filter(label=>{const svg=choiceArt({template,scheme,item:"Mug",artKind:"shirt"},name,label),[stage]=svg.match(/fill="(#\\w+)"/).slice(1),body=svg.split("<g transform")[1].match(/fill="(#\\w+)"/)[1];return contrast(stage,body)<1.4}).map(label=>[template,scheme,name,label].join(" ")))))');assert.deepEqual(weak,[])
});
test('a choice shows its own photo once every one has it, and the photo follows its name',()=>{
 const pic=n=>'data:image/webp;base64,'+Buffer.from('RIFF000'+n+'WEBP').toString('base64'),own={media:'custom',picture:pic(9),shotNames:'Amber\nFig\nCedar',shotA:pic(1),shotB:pic(2),shotC:pic(3)};
 const all=page(candles,own),tiles=all.match(/<ul class=tiles.*?<\/ul>/s)[0];assert.deepEqual([...tiles.matchAll(/src="([^"]+)"><span>(\w+)/g)].map(m=>[m[2],m[1]]),[['Amber',pic(1)],['Fig',pic(2)],['Cedar',pic(3)]]);
 assert.ok(!page(candles,{...own,shotC:''}).includes('class=tiles'),'one missing: plain buttons');assert.ok(!page(candles,{...own,extras:'None'}).includes(pic(1)));
 assert.deepEqual(get('photoNames({...fields(),...'+start(candles)+',choices:"Size: S, L\\nColor: Navy, Cream +5",others:"Bowls: 30"})'),['Bowls','Navy','Cream']);
});
test('the last section always ends with space or a picture, so its button never sits on the edge',()=>{
 for(const media of [{},{media:'custom',picture:'data:image/webp;base64,UklGRg=='},{media:'custom',picture:'data:image/webp;base64,UklGRg==',cutouts:'picture'}])assert.match(page(candles,media),/<section class="?[^>]*close[^>]*>.*class="?peek.*<\/section>/s)
});
test('an ad and the promo show every color or scent, unless the shop sells other things too',()=>{
 const model=(t,more={})=>get('adModel({...fields(),...'+start(t)+',...'+JSON.stringify(more)+'})'),m=model(candles);
 assert.deepEqual(m.tiles.map(t=>[t.name,t.price,t.at]),[['Amber','',1],['Fig','',2],['Cedar','',3]]);assert.equal(m.images.length,4);assert.ok(m.images[2].includes(encodeURIComponent('xmlns=')));assert.equal(m.rangeTitle,'Choose yours');assert.ok(m.scenes.includes('range'));
 assert.deepEqual(get('layoutsFor({...fields(),...'+start(candles)+'}).find(x=>x[0]==="range")'),['range','Every choice']);
 assert.equal(model(candles,{extras:'None'}).tiles,undefined);assert.equal(model(candles,{choices:'Size: Small, Large'}).tiles,undefined);assert.deepEqual(model(candles,{others:'Matches: 3'}).tiles.map(t=>t.name),['Soy candles','Matches']);
 assert.equal(get('adModel(aboutOffer({...fields(),...'+start(candles)+'},{name:"Matches",price:"$3",url:""}))').tiles,undefined)
});
test('services are booked, and products are ordered',()=>{
 for(const [t,service] of [['Guitar lessons for beginners at $40 an hour',true],['Dog walking in Leeds for £15 a walk',true],['Wedding photography for $1800',true],['House cleaning for $90',true],['Photography prints for $30',false],['Cleaning spray for $9',false],['Mugs for £24',false],['A hiking guide for $12',false],['Walking sticks for $30',false]]){
 const html=page(t+' called Test. Email a@b.example',{brief:'',callout:'',basket:'On'});assert.equal(html.includes('How to book'),service,t);assert.equal(html.includes('Agree payment and delivery'),!service,t)
 }
 assert.deepEqual(get('(({item,area,price,unit})=>[item,area,price,unit])('+start('Dog walking in Leeds for £15 a walk called Good Boy')+')'),['Dog walking','Leeds','15','per walk'])
});
test('other products get a drawing each, or none of them does',()=>{
 const shop='Mugs for £24, bowls for £30, plates for £18 called Slow Kiln. Email hi@k.example',cards=html=>html.match(/<section class=also.*?<\/section>/s)[0];
 assert.equal(cards(page(shop)).match(/<svg/g).length,2);assert.ok(cards(page(shop)).includes('class=cards'));
 assert.deepEqual(get('["Ceramic plates","Acai bowls"].map(item=>kindOf({item,extras:"On"})?.[0]??"")'),['dish','']);
 for(const more of [{extras:'None'},{others:'Bowls: 30\nZorblats: 9'},{media:'custom',picture:'data:image/webp;base64,UklGRg=='}])assert.ok(!cards(page(shop,more)).includes('<svg'),JSON.stringify(more))
});
test('what is included gets drawings from the seller’s own words, or keeps its numbers',()=>{
 const names={0:'route',1:'video',2:'camera',3:'gift',4:'van',5:'flame',8:'drop',9:'cup',12:'paper',15:'shield',16:'pencil',20:'calendar',21:'clock'};
 for(const [text,name] of [['A 30 minute walk','route'],['Weekly video call','video'],['A photo update','camera'],['Gift wrapping','gift'],['Free delivery','van'],['A 40 hour burn time','flame'],['Fresh water','drop'],['A practice plan','paper'],['Free returns','shield'],['Name engraved by hand','pencil'],['Agua fresca','drop'],['Livraison offerte','van'],['Geschenkverpackung','gift'],['Una foto al giorno','camera'],['Uma hora de aula','clock'],['Twee uur les','clock'],['A return visit',undefined],['Personal training',undefined],['Two mugs',undefined]])assert.equal(names[get('glyphs.findIndex(g=>g[0].test('+JSON.stringify(text)+'))')],name,text);
 const list=(features,more={})=>{const html=page(candles,{template:'Grid',features,...more});return html.slice(html.indexOf('<section class=inc'),html.indexOf('</ul>',html.indexOf('<section class=inc')))},marks=(...a)=>(list(...a).match(/class=glyph/g)||[]).length;
 assert.equal(marks('Fresh water\nA photo update\nTwo mugs'),3);assert.equal(marks('Two mugs\nOne spoon\nFresh water'),0);assert.match(list('Two mugs\nOne spoon'),/>01<.*>02</);
 assert.equal(marks('Fresh water',{extras:'None'}),0);assert.match(list('<b>water</b>'),/&lt;b&gt;water/);
});
