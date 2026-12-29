import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {browser} from './browser.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
const get=(b,code)=>JSON.parse(b.run('JSON.stringify('+code+')'));
const old=JSON.parse(readFileSync('tests/fixtures/workspace-1.7.json','utf8'));
test('projects saved by 1.7 open whole and look exactly the same',()=>{
 const b=browser(JSON.stringify(old.workspace));
 old.output.forEach((want,i)=>{
  b.run('openProject('+i+')');
  assert.equal(b.el.template.value,'Classic');
  assert.equal(sha(b.run('page(fields())')),want.page);
  assert.equal(sha(b.run('poster(fields(),2)')),want.poster);
  assert.equal(sha(b.run('JSON.stringify(campaign(fields()))')),want.promo)
 });
 const now=JSON.parse(b.localStorage.press2).projects;
 old.workspace.projects.forEach((p,i)=>{for(const k in p)assert.deepEqual(now[i][k],p[k],k)});
 assert.equal(get(b,'parseProjects('+JSON.stringify(old.workspace)+')').length,2)
});
test('ordinary sentences are understood',()=>{
 const b=browser(),parse=text=>get(b,'parse('+JSON.stringify(text)+')');
 for(const [text,want] of [
 ['I make soy candles and sell them for $24',{item:'Soy candles',price:'24',who:''}],
 ['I teach guitar to nervous beginners for $40 an hour. You get a weekly video call, a practice plan and song sheets.',{item:'Guitar lessons',who:'nervous beginners',price:'40',unit:'per hour',features:'a weekly video call, a practice plan and song sheets.'}],
 ['Handmade soy candles, $24 each, three scents and gift wrapping',{item:'Handmade soy candles',price:'24',unit:'each',features:'three scents and gift wrapping'}],
 ['My business Ember & Oak sells soy candles for renters at 24 dollars',{brand:'Ember & Oak',item:'Soy candles',who:'renters',price:'24'}],
 ['Dog walking for busy apartment owners at $18 per visit called Second Lap. Includes a walk and water.',{brand:'Second Lap',item:'Dog walking',who:'busy apartment owners',unit:'per visit'}],
 ['Meal plans for people with diabetes at $15/month',{item:'Meal plans',who:'people with diabetes',term:'Monthly',unit:''}],
 ['Coaching from $80 to $120 per session',{item:'Coaching',price:'80',unit:'per session and up'}],
 ['Sell soy candles with wooden wicks for $24',{item:'Soy candles',price:'24',features:'wooden wicks'}],
 ['A massage at $60 for 90 minutes',{item:'Massage',price:'60',who:'',features:'90 minutes'}],
 ['I bake custom birthday cakes. Prices start at $65. Gluten free available.',{item:'Custom birthday cakes',price:'65',unit:'and up',features:'Gluten free available.'}],
 ['Hi! I\'m a photographer and I do family portraits for $200',{item:'Family portraits',price:'200'}],
 ['My name is Dana and I sell vintage lamps for $80',{item:'Vintage lamps',brand:'Vintage Lamps'}],
 ['I knit scarves, hats, and mittens. $30 each',{item:'Scarves, hats, and mittens',unit:'each',features:''}],
 ['I want to sell my ebook about sourdough for beginners, it\'s $12',{item:'Ebook about sourdough',who:'beginners',price:'12',features:''}],
 ['Personal training sessions - $55/session - 60 minutes, custom plan',{item:'Personal training sessions',unit:'per session',features:'60 minutes, custom plan'}],
 ['Notion template for students, $9: class tracker, reading list',{who:'students',features:'class tracker, reading list'}],
 ['I tutor math for middle schoolers at $35/hr',{item:'Math tutoring',who:'middle schoolers',unit:'per hour'}],
 ['I clean houses in Dover for $120 per visit, supplies included',{item:'Cleaning houses in Dover',brand:'Cleaning Houses',features:'supplies included'}],
 ['Mugs for £24',{item:'Mugs',price:'24',currency:'GBP'}],
 ['I sell 5 pounds of coffee for $20',{price:'20',currency:'USD',item:'5 pounds of coffee'}],
 ['Handmade soap, 12 euros each',{price:'12',currency:'EUR',unit:'each',item:'Handmade soap'}],
 ['Olive oil for 24,50 € a bottle called Casa Verde',{price:'24.50',currency:'EUR',unit:'per bottle',brand:'Casa Verde'}],
 ['Dog walking at CA$25 per visit',{price:'25',currency:'CAD',unit:'per visit',item:'Dog walking'}],
 ['Dog walking at $25 AUD per visit',{price:'25',currency:'AUD',unit:'per visit',item:'Dog walking'}],
 ['Saree blouse stitching from ₹1,500',{price:'1500',currency:'INR',unit:'and up'}],
 ['Guitar lessons from £20 to £35 per hour',{price:'20',currency:'GBP',unit:'per hour and up'}],
 ['Custom rug 1.200 € called Lana',{price:'1200',currency:'EUR',brand:'Lana'}],
 ['Scones for 3 pounds each',{price:'3',currency:'GBP',unit:'each',item:'Scones'}],
 ['Stickers 40 kr',{price:'',currency:'USD'}],
 ['Mugs for $24',{price:'24',currency:'USD'}]
 ]){const got=parse(text);for(const k in want)assert.equal(got[k],want[k],text+' -> '+k)}
});
test('several products in one sentence become a list, and other amounts do not',()=>{
 const b=browser();
 for(const [text,item,price,others,more] of [
 ['Handmade mugs for £24, bowls for £30 and plates for £18 each called Slow Kiln','Handmade mugs','24','Bowls: 30\nPlates: 18 each',{brand:'Slow Kiln',currency:'GBP'}],
 ['I sell soy candles for $24 and wax melts for $9','Soy candles','24','Wax melts: 9'],
 ['Haircuts $30, beard trims $15 and color from $80','Haircuts','30','Beard trims: 15\nColor: 80 and up'],
 ['Candles for $24 each or a set of 4 for $80. They come with a gift box','Candles','24','Set of 4: 80',{unit:'each',features:'a gift box'}],
 ['I sell honey for $12. I also make beeswax wraps for $9 a pack','Honey','12','Beeswax wraps: 9 per pack'],
 ['Mugs from $20 to $30 and bowls $35','Mugs','20','Bowls: 35',{unit:'and up'}],
 ['Mugs for $24. Shipping is $5','Mugs','24',''],['Mugs for $24, was $30','Mugs','24',''],['Logo design for $200, $50 deposit','Logo design','200','',{features:'$50 deposit'}],
 ['Lessons $30 for 30 minutes, $50 for an hour','Lessons','30',''],['Soap $8 each. Includes lavender and gift wrap for $3','Soap','8','']
 ]){const got=get(b,'parse('+JSON.stringify(text)+')');assert.deepEqual([got.item,got.price,got.others],[item,price,others],text);for(const k in more)assert.equal(got[k],more[k],text+' -> '+k)}
});
test('more products show with their own price and link, and nothing unsafe gets through',()=>{
 const b=browser(),list=(others,more={})=>get(b,'offers('+JSON.stringify({others,currency:'GBP',pay:'',email:'',...more})+')');
 assert.deepEqual(list('Bowls: 30 each\nGift set: 45 https://example.org/pay\nSet of 6\nTea towel $9\n\nPrint: 3 colors').map(o=>[o.name,o.price,o.url]),[['Bowls','£30 each',''],['Gift set','£45','https://example.org/pay'],['Set of 6','',''],['Tea towel','$9',''],['Print: 3 colors','','']]);
 for(const bad of ['http://example.org','https://u:p@example.org','javascript:alert(1)'])assert.equal(list('Bowls: 30 '+bad)[0].url,'',bad);
 assert.equal(list('Bowls: $30',{currency:'AUD'})[0].price,'A$30');assert.equal(list(Array(30).fill('Bowl: 3').join('\n')).length,12);
 const html=b.run("page({...fields(),template:'Atelier',scheme:'',others:'<img src=x onerror=1>: 5\\nBowls: 30 https://example.org/a\"b'})");
 assert.ok(html.includes('Also available')&&!html.includes('<img src=x')&&!html.includes('example.org/a"b')&&!html.includes('data-edit'));
 assert.ok(!b.run("page({...fields(),template:'Atelier',scheme:''})").includes('Also available'));
 const ad=get(b,"adModel({...fields(),template:'Atelier',scheme:'',features:'',item:'Mugs',price:'24',others:'Bowls: 30 https://example.org/secret'},0)");
 assert.deepEqual(ad.items,['Mugs, $24','Bowls, $30']);assert.ok(!JSON.stringify(ad).includes('secret'));
 assert.equal(b.run('parseProjects({projects:[{...projects[0],others:undefined}]})[0].others'),'')
});
test('a price list shows every product and price, and its code names what it sells',()=>{
 const b=browser(),words=more=>{
 const said=[],noop=()=>{},ctx=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*9}):k==='fillText'?t=>said.push(t):o[k]??noop,set:(o,k,v)=>(o[k]=v,true)}),c={getContext:()=>ctx};
 b.run("paper=>{const d={...fields(),template:'Grid',scheme:'',brand:'Slow Kiln',item:'Mugs',price:'24',others:'Bowls: 30\\nPlates: 18 each',"+more+"};drawPrint(paper,'menu',d,adModel(d,1),[],{width:10,height:10})}")(c);return said.join(' | ')};
 const plain=words("pay:'',email:''");for(const s of ['Slow Kiln','Price list','Mugs','$24','Bowls','$30','Plates','$18 each'])assert.ok(plain.includes(s),s);assert.ok(!plain.includes('Scan'));
 assert.ok(words("pay:'https://example.org/p'").includes('Scan to order mugs'));
 const online=words("pay:'https://example.org/p',site:'https://slowkiln.example/'");assert.ok(online.includes('Scan to shop')&&online.includes('slowkiln.example')&&!online.includes('to order'));
 assert.equal(b.run("printsFor({...fields(),others:''}).length"),6);assert.equal(b.run("printsFor({...fields(),others:'Bowls: 30'}).length"),7)
});
test('once a page is online, words and shared links lead to it, and unsafe addresses are ignored',()=>{
 const b=browser(),d=more=>"{...fields(),template:'Grid',scheme:'',brand:'Slow \"Kiln\"',item:'Mugs',price:'24',pay:'https://example.org/pay',email:'',..."+JSON.stringify(more)+'}',words=more=>b.run('JSON.stringify(copy('+d(more)+'))'),html=more=>b.run('page('+d(more)+')');
 assert.ok(words({site:''}).includes('example.org/pay'));const online=words({site:'https://slowkiln.example/'});assert.ok(online.includes('https://slowkiln.example/')&&!online.includes('example.org/pay'));
 assert.match(html({site:'https://slowkiln.example/shop/index.html'}),/<meta property="og:image" content="https:\/\/slowkiln\.example\/shop\/preview\.png">/);assert.match(html({site:'https://slowkiln.example/'}),/og:title" content="Slow &quot;Kiln&quot; \| Mugs"/);
 for(const site of ['','http://slowkiln.example','javascript:alert(1)','https://a:b@slowkiln.example','slowkiln.example']){assert.ok(!html({site}).includes('og:'),site);assert.ok(words({site}).includes('example.org/pay'))}
 assert.deepEqual(get(b,"['https://www.slowkiln.example/','https://a.example/shop/index.html'].map(site=>siteText({site}))"),['slowkiln.example','a.example/shop']);
 assert.deepEqual(get(b,"[{features:'',others:''},{features:'',others:'Bowls: 30'},{features:'x',others:''}].map(d=>layoutsFor(d).length)"),[3,5,4])
});
const made="{...fields(),template:'Grid',scheme:'',brand:'Slow Kiln',item:'Mugs',price:'24',goal:'98765',pay:'',email:'hi@kiln.example',features:'',benefits:'',about:'',delivery:'',others:''}";
test('the launch week has seven posts, uses typed facts and invents none',()=>{
 const b=browser(),plan=more=>get(b,'weekPlan({...'+made+',...'+JSON.stringify(more)+'})');
 const bare=plan({}),full=plan({features:'Gift box\nCare card',about:'I throw every piece by hand. It takes a week.',aboutName:'Ines',benefits:'Made slowly: Small batches.',others:'Bowls: 30',delivery:'Posted in three days.',policy:'Full refund.'});
 for(const p of [bare,full]){assert.equal(p.length,7);p.forEach((x,i)=>{assert.ok(x.name&&x.text&&x.scene);assert.ok(!i||JSON.stringify([x.scene,x.over])!==JSON.stringify([p[i-1].scene,p[i-1].over]));assert.ok(!/undefined|null|98765|\d+% off|only \d+ left|guarantee|customers|★|last chance|hurry/i.test(JSON.stringify(x)),x.text)})}
 const all=JSON.stringify(full);for(const fact of ['Care card','I throw every piece by hand.','Ines','Made slowly','Bowls','Posted in three days.','Full refund.'])assert.ok(all.includes(fact),fact);
 assert.equal(full[2].over.title,'I throw every piece by hand.');assert.ok(JSON.stringify(plan({site:'https://kiln.example/'})).includes('Order here: https://kiln.example/'))
});
test('the week starts on the next Monday or a chosen day, and the calendar file is valid',()=>{
 const b=browser(),days=(week,now)=>get(b,'weekDates({week:'+JSON.stringify(week)+'},'+now+').map(isoDay)');
 assert.deepEqual(days('','new Date(2026,11,26)').slice(0,2),['2026-12-28','2026-12-29']);assert.equal(days('','new Date(2026,11,28)')[0],'2027-01-04');assert.deepEqual(days('2028-02-27','new Date()').slice(0,3),['2028-02-27','2028-02-28','2028-02-29']);
 const ics=b.run("weekCalendar({..."+made+",week:'2027-01-04',about:'Clay, glaze; fire \\\\ smoke. Ünïcödé 🍵 '.repeat(9)},undefined,new Date(0))");
 assert.equal(ics.match(/BEGIN:VEVENT/g).length,7);assert.ok(ics.includes('DTSTART:20270104T090000\r\n')&&ics.includes('DTSTAMP:19700101T000000Z'));assert.ok(!/[^\r]\n/.test(ics));for(const line of ics.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75,line);
 assert.ok(ics.replaceAll('\r\n ','').includes('Clay\\, glaze\\; fire \\\\ smoke. Ünïcödé 🍵'));assert.equal(new Set(ics.match(/UID:.*/g)).size,7)
});
test('a season dresses the page and the ads, and none leaves both as they were',()=>{
 const b=browser(),html=more=>b.run('page({...'+made+',...'+JSON.stringify(more)+'})');
 assert.ok(!html({season:''}).includes('class=season'));assert.ok(!('season' in get(b,'adModel({...'+made+",season:''})")));
 for(const [id,,,line] of get(b,'seasons'))for(const template of get(b,'Object.keys(designs)')){
 const out=html({season:id,template,brand:'<b>$& Kiln'});assert.ok(out.includes('class=season')&&!out.includes('<b>$&'));if(line.includes('{}'))assert.ok(out.includes('from &lt;b&gt;$&amp; Kiln'),line);
 const m=get(b,'adModel({...'+made+','+'season:'+JSON.stringify(id)+',template:'+JSON.stringify(template)+'}).season');assert.ok(m.paths.length&&m.paths.every(p=>/^M[-\d.\sa-zA-Z]+$/.test(p)));for(const list of Object.values(m.by))assert.ok(list.length)
 }
 assert.deepEqual(get(b,'[[0,1],[1,14],[1,15],[9,31],[11,20],[11,26],[6,1]].map(([m,d])=>comingUp(new Date(2026,m,d)))'),['newyear','valentine','','halloween','holidays','newyear','']);
 const old=get(b,'projects[0]');for(const k of ['season','week','posted','site'])delete old[k];
 const back=get(b,'parseProjects({projects:['+JSON.stringify(old)+']})[0]');assert.deepEqual([back.season,back.week,back.posted,back.site],['','','','']);
 for(const bad of [{season:'nope'},{week:'2026-13-45'},{week:'<b>'},{posted:'8'},{posted:'1,,2'}])assert.throws(()=>b.run('parseProjects({projects:[{...projects[0],...'+JSON.stringify(bad)+'}]})'),/Invalid design setting/,JSON.stringify(bad))
});
test('an ad about another product uses its own name, price, photo and link',()=>{
 const b=browser(),shot='data:image/png;base64,AAAA',d='{...'+made+",headline:'Slow down.',features:'Care card',others:'Bowls: 30 each https://example.org/bowls\\nPlates: 18\\nVases',shotNames:'Plates',shotA:'"+shot+"'}",about=n=>get(b,'adModel(aboutOffer('+d+',offers('+d+')['+n+']))');
 const [bowls,plates,vases]=[about(0),about(1),about(2)];
 assert.deepEqual([bowls.title,bowls.price,bowls.cta,bowls.items.length,bowls.tiles],['Bowls','$30 each','Order now',0,undefined]);assert.deepEqual([plates.title,plates.price,plates.cta,plates.images[0],plates.drawn],['Plates','$18','Request yours',shot,false]);assert.equal(vases.price,'Ask for a price');assert.equal(vases.drawn,true);
 const main=get(b,'adModel('+d+')');assert.deepEqual(main.tiles.map(t=>[t.name,t.price,t.at]),[['Mugs','$24',0],['Bowls','$30 each',-1],['Plates','$18',1],['Vases','',-1]]);assert.equal(main.images[1],shot);assert.ok(main.scenes.includes('range')&&!get(b,'adModel('+made+')').scenes.includes('range'))
});
test('the order form appears only for shops that sell several things by email',()=>{
 const b=browser(),d=more=>'{...'+made+",basket:'On',others:'Bowls: 30\\nPlates: 18 each\\nVases: €9\\nCourse: 20 per month\\nPrints: 5 https://example.org/p',..."+JSON.stringify(more)+'}',items=more=>get(b,'basketItems('+d(more)+')'),html=(more,preview=false)=>b.run('page('+d(more)+','+preview+')');
 assert.deepEqual(items({}).map(x=>[x.name,x.amount]),[['Mugs',24],['Bowls',30],['Plates',18],['Vases',null],['Course',null]]);
 assert.equal(items({price:''})[0].amount,null);assert.equal(items({term:'Monthly'})[0].amount,null);assert.equal(items({unit:'each'})[0].amount,24);assert.equal(items({unit:'per loaf'})[0].amount,24);assert.equal(items({unit:'per hour and up'})[0].amount,null);
 for(const none of [{basket:'None'},{others:''},{others:'Prints: 5 https://example.org/p'},{email:''},{pay:'https://example.org/p'}]){assert.deepEqual(items(none),[]);assert.ok(!html(none).includes('id=order'))}
 // Bad text cannot leave the script, and the preview has none.
 const out=html({others:"</script><img src=x>: 3\n'+alert(1)+': 4",brand:'</script>'});assert.equal(out.match(/<\/script>/g).length,1);assert.ok(!out.includes('<img src=x>'));new vm.Script(out.split('<script>')[1].split('</script>')[0]);assert.ok(!html({},true).includes('<script'));
 const old=get(b,'projects[0]');for(const k of ['basket','quotes','social'])delete old[k];const back=get(b,'parseProjects({projects:['+JSON.stringify(old)+']})[0]');assert.deepEqual([back.basket,back.quotes,back.social],['None','','']);
 assert.throws(()=>b.run("parseProjects({projects:[{...projects[0],basket:'x'}]})"),/Invalid design setting/)
});
test('customer words and links come out as typed, and only safe links are shown',()=>{
 const b=browser(),words=quotes=>get(b,'kindWords({quotes:'+JSON.stringify(quotes)+'})').map(q=>[q.says,q.who]);
 assert.deepEqual(words('“Best mug I own.” - Ana\nA well-made thing\n\nLovely - truly - Tom R.\n"Quick" \u2014 Jo'),[['Best mug I own.','Ana'],['A well-made thing',''],['Lovely - truly','Tom R.'],['Quick','Jo']]);
 assert.deepEqual(get(b,"socialLinks({social:'https://www.instagram.com/kiln\\nkiln.etsy.com javascript:alert(1) http://x.com/a https://u:p@x.com https://notinstagram.com/a @kiln'})"),[['Instagram','https://www.instagram.com/kiln'],['Etsy','https://kiln.etsy.com/'],['notinstagram.com','https://notinstagram.com/a']]);
 const html=b.run('page({...'+made+",quotes:'<b>Nice</b> - <i>A</i>',social:'instagram.com/<x>'})");assert.ok(html.includes('&lt;b&gt;Nice')&&!html.includes('<b>Nice')&&!html.includes('<x>'));assert.ok(!b.run('page('+made+')').includes('Kind words'));
 const day=get(b,'weekPlan({...'+made+",quotes:'Best mug. - Ana'})")[3];assert.equal(day.scene,'quote');assert.ok(day.text.startsWith('“Best mug.”\nAna'));
 const ad=(q,more='')=>get(b,'(d=>[adModel(d).quote||null,adModel(d).scenes,layoutsFor(d).map(x=>x[0])])({...'+made+",others:'Bowls: 30',quotes:'"+q+"'"+more+'})');
 assert.deepEqual(ad('Best mug. - Ana\\nNice'),[{says:'Best mug.',who:'Ana'},['photo','range','quote','offer'],['photo','split','headline','list','range','quote']]);assert.ok(!JSON.stringify(ad('')).includes('quote'),'no words, no ad');
 assert.deepEqual(ad('Nice',",features:'Gift box',seconds:'15'")[1],['photo','list','range','quote','offer']);assert.deepEqual(ad('Nice',",features:'Gift box',seconds:'9'")[1],['photo','range','quote','offer']);
 // Words about the shop are not put on another product.
 assert.equal(b.run('(d=>layoutsFor(aboutOffer(d,offers(d)[0])).some(x=>x[0]==="quote"))({...'+made+",others:'Bowls: 30',quotes:'Nice'})"),false)
});
test('order papers show the right customer and amount, and the packing slip has no price',()=>{
 const b=browser(),order={ref:'INV-7',name:'Ana Ferreira',email:'ana@example.org',item:'Two bowls',cents:8400,currency:'GBP',date:'',at:'2027-01-04T12:00:00Z'};
 const drawn=(id,o)=>{const out=[],c=new Proxy({measureText:t=>({width:t.length*10}),fillText:t=>out.push(t)},{get:(t,k)=>t[k]??(()=>{}),set:()=>true});b.run('(c,id,o)=>drawPrint(c,id,{...'+made+",policy:'Within 14 days.'},{},[],{width:1,height:1},o)")({getContext:()=>c},id,o);return out.join(' ')};
 const receipt=drawn('receipt',order),slip=drawn('slip',order);for(const x of ['INV-7','Ana Ferreira','ana@example.org','Two bowls','£84.00','Within 14 days.'])assert.ok(receipt.includes(x),x);
 assert.ok(slip.includes('Two bowls')&&!slip.includes('84'));assert.ok(drawn('thanks',order).includes('Thank you, Ana'));assert.ok(!drawn('thanks').includes('Ana'));
 assert.ok(!get(b,'printsFor('+made+')').some(p=>['receipt','slip'].includes(p[0])))
});
test('an email or link in the sentence becomes the way to order, not a feature',()=>{
 const b=browser(),read=text=>{const p=get(b,'parse('+JSON.stringify(text)+')');return [p.item,p.price,p.unit,p.features,p.others,p.email,p.pay,p.social||'']};
 for(const [text,...want] of [
 ['I bake sourdough bread in Leeds, £6 a loaf, focaccia £5 and cinnamon buns £3 each. Email orders to Jo@risecrust.example','Sourdough bread in Leeds','6','per loaf','','Focaccia: 5\nCinnamon buns: 3 each','jo@risecrust.example','',''],
 ['To order email jo@x.example. I sell honey for $12 a jar called Bee Good','Honey','12','per jar','','','jo@x.example','',''],
 ['Handmade mugs for $24. See instagram.com/slowkiln and email hi@kiln.example to order','Handmade mugs','24','','','','hi@kiln.example','','instagram.com/slowkiln'],
 ['Prints for $15, pay at https://buy.stripe.com/abc123.','Prints','15','','','','','https://buy.stripe.com/abc123',''],
 ['I design email newsletters for $200','Email newsletters','200','','','','','',''],['Order planners for $20 called Neat','Order planners','20','','','','','','']
 ])assert.deepEqual(read(text),want,text);
 const d="{...defaults,...starter('Mugs for £24 and bowls for £30. Email hi@kiln.example')}";assert.ok(b.run('page('+d+')').includes('id=order'),'a sentence with an email makes a page people can order from')
});
test('a pasted order email fills the order, and order numbers count on',()=>{
 const b=browser(),read=t=>get(b,'readEmail('+JSON.stringify(t)+",'hi@kiln.example')");
 const body='I would like to order:\n1 x Handmade mugs, £24 each\n2 x Bowls, large, £1,030\n3 x Set, 4 pieces, CA$12.50\n1 x Vases\n\nTotal before delivery: £2,084.50\n\nName: Ana & Co\nNote: Blue, please',want={items:['1 x Handmade mugs','2 x Bowls, large','3 x Set, 4 pieces','1 x Vases'],total:'2084.50',email:'ana@example.org',name:'Ana & Co'};
 assert.deepEqual(read('From: Ana <Ana@example.org>\nTo: hi@kiln.example\n\nHello,\n\n'+body),want);assert.deepEqual(read(body.split('\n').map(l=>'> '+l).join('\r\n')+'\nana@example.org'),want);
 assert.deepEqual(read('Hello, do you ship to Leeds?'),{items:[],total:'',email:'',name:''});assert.equal(read('To: hi@kiln.example\n1 x Mugs').email,'');
 const next=(...refs)=>get(b,'nextRef('+JSON.stringify(refs.map(ref=>({ref})))+')');assert.deepEqual([next(),next('INV-1009'),next('A-099','a-100'),next('paid by Kim')],['','INV-1010','A-101','']);
 // Every currency the page can write is read back without its price.
 for(const code of get(b,'currencies.map(c=>c[0])')){const price=b.run("amountText(1200,'"+code+"')");assert.deepEqual(read('2 x Bowls, '+price).items,['2 x Bowls'],price);assert.equal(read('1 x A\nTotal before delivery: '+price).total,'1200',price)}
});
test('a product is found on a plain background, and doubtful photos are left alone',()=>{
 const b=browser(),shape=(bg,obj,busy=0)=>get(b,`(()=>{const w=600,h=480,p=new Uint8ClampedArray(w*h*4);for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const x=X/3,y=Y/3,i=(Y*w+X)*4,inside=x>=60&&x<130&&y>=40&&y<110,shadow=Math.max(0,1-Math.hypot((x-105)/60,(y-112)/16))*.4,fade=1-(x+y)/2400,wave=${busy}*((x>>3)+(y>>3)&1),c=inside?${JSON.stringify(obj)}:${JSON.stringify(bg)}.map(v=>(v*fade-wave)*(1-shadow));for(let k=0;k<3;k++)p[i+k]=c[k];p[i+3]=255}const f=findProduct(p,w,h);return f&&{box:f.box,mid:f.alpha[225*w+285],corner:f.alpha[0],shadow:f.alpha[348*w+330]}})()`);
 const found=shape([235,228,215],[60,120,130]);assert.ok(found,'found');assert.deepEqual([found.mid,found.corner,found.shadow],[255,0,0]);[180,120,210,210].forEach((v,i)=>assert.ok(Math.abs(found.box[i]-v)<=5,found.box.join()));
 assert.equal(shape([240,239,236],[243,242,239]),null,'white on white');assert.equal(shape([200,190,170],[60,120,130],90),null,'a busy background');
 const light=(...px)=>get(b,`(()=>{const p=new Uint8ClampedArray(${JSON.stringify(px)}.flatMap(c=>Array(50).fill([...c,255]).flat()));const did=brighten(p);return [did,...[0,1,2].map(i=>[...p.slice(i*200,i*200+3)])]})()`);
 const dark=light([20,20,20],[70,70,70],[130,130,130]);assert.equal(dark[0],true);assert.ok(dark[2][0]>85&&dark[3][0]>200,JSON.stringify(dark));
 const sunset=light([20,20,30],[90,60,60],[220,140,60]);assert.ok(sunset[3][0]>sunset[3][1]&&sunset[3][1]>sunset[3][2]*1.5,'a sunset stays orange')
});
test('lifted photos sit on the shop color, and only known photos can be marked',()=>{
 const b=browser(),pic='data:image/webp;base64,UklGRg==',d="{...defaults,...starter('Mugs for £24, bowls for £30'),media:'custom',picture:'"+pic+"',shotNames:'Bowls',shotA:'"+pic+"A'}";
 const count=c=>b.run("page({..."+d+",cutouts:'"+c+"'})").split('class=cut').length-1;assert.deepEqual([count(''),count('picture'),count('picture,shotA')],[0,1,2]);
 assert.equal(b.run("adModel("+d+",0).cuts"),undefined);assert.deepEqual(get(b,"adModel({..."+d+",cutouts:'picture'},0).cuts"),[0]);
 const load=c=>b.run("parseProjects({projects:[{...projects[0],cutouts:'"+c+"'}]})");assert.equal(load('picture,shotA')[0].cutouts,'picture,shotA');assert.throws(()=>load('picture,<b>'))
});
test('lists split where a person would split them',()=>{
 const b=browser(),list=s=>get(b,'listOf('+JSON.stringify(s)+')');
 assert.deepEqual(list('12 short hikes, parking tips and printable packing lists.'),['12 short hikes','Parking tips','Printable packing lists']);
 assert.deepEqual(list('salt and pepper'),['Salt and pepper']);
 assert.deepEqual(list('ten recipes and a grocery list'),['Ten recipes','A grocery list']);
 assert.deepEqual(list('1,200 stickers, a sheet'),['1,200 stickers','A sheet']);
 assert.deepEqual(list('- one\n* two, with a comma\n\n'),['One','Two, with a comma']);
 assert.deepEqual(list(''),[])
});
test('wording adds no numbers, and none of the claims a seller must earn',()=>{
 const b=browser(),idea='I make soy candles and sell them for $24. They come with three scents and gift wrapping.';
 b.run('var d={...defaults,...starter('+JSON.stringify(idea)+')}');
 const text=[...get(b,'headlines(d)'),...get(b,'copy(d)').map(x=>x[1]),...get(b,'kinds').map(k=>k[2]),...Object.values(get(b,'sectionWords')).flat()].join('\n');
 assert.deepEqual([...new Set(text.match(/\d+/g))],['24']);
 assert.doesNotMatch(text,/best|guarantee|#1|rated|review|trusted|limited|hurry|only \d|customers love|sold|free|proven/i)
});
const sample=`{...defaults,...starter('Sell handmade soy candles for renters at $24 called Ember & Oak. Include three scents, a long burn time and gift wrapping.')}`;
test('every design escapes text, leaves private data out and loads nothing from outside',()=>{
 const b=browser();
 b.run('var d={...'+sample+`,brand:'<b>Ember</b>',headline:'</style><script>x</script>',subhead:'"quote"',benefits:'<i>One</i>: <u>two</u>',about:'<img src=x>',aboutName:'<s>',questionB:'<q>',answerB:'</details>',closing:'<h9>',pay:'https://example.org/pay?a=1&b=2',goal:'98765',overhead:'43210',sales:[{email:'secret@example.org',name:'Private Person'}]}`);
 for(const name of get(b,'Object.keys(designs)')){
  b.run('d.template='+JSON.stringify(name));
  const html=b.run('page(d)'),model=b.run('JSON.stringify(adModel(d,0))'),promo=b.run('studioMovie(adModel(d,0),d)');
  assert.doesNotMatch(html,/<script|<img src=x|<h9|<q>|<u>|<b>Ember|data-edit/,name);
  assert.match(html,/&lt;img src=x&gt;/);assert.match(html,/pay\?a=1&amp;b=2/);
  for(const text of [html,model,promo])assert.doesNotMatch(text,/secret@example|Private Person|98765|43210/);
  assert.doesNotMatch(model,/example\.org/);assert.doesNotMatch(promo,/example\.org\/pay/);
  assert.equal(promo.match(/<\/script>/g).length,1);new vm.Script(promo.split('<script>')[1].split('</script>')[0]);
  for(const url of html.match(/(?:src|href)="[^"]*"|url\([^)]{0,40}/g))assert.match(url,/^(src="data:image|href="data:image\/svg|href="#|href="https:\/\/example\.org\/pay|url\(data:|url\(#lp)/,url)
 }
});
test('every color set is readable',()=>{
 const b=browser();
 const bad=get(b,`Object.entries(designs).flatMap(([template,x])=>[...Object.keys(x.sets),'Custom'].map(scheme=>{const l=look({template,scheme,paper:'#ffe08a',typeInk:'#ffd000',accent:'#ff9900'});return [template+' '+scheme,contrast(l.bg,l.ink),contrast(l.soft,l.ink),contrast(l.accent,l.onAccent),contrast(l.pop,l.onPop),contrast(l.bg,l.link),contrast(l.soft,l.link)]})).filter(x=>x.slice(1).some(n=>n<4.5))`);
 assert.deepEqual(bad,[])
});
test('ads and promos draw in every design, size and layout without outside variables',()=>{
 const b=browser(),src=b.run('[drawStudio,drawMovie].join(";")');
 let drawn=[];
 const ctx2d=new Proxy({},{get:(t,k)=>k==='measureText'?s=>({width:s.length*20}):k==='fillText'?(s,x,y)=>{assert.ok(Number.isFinite(x)&&Number.isFinite(y));drawn.push(s)}:k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k in t?t[k]:()=>{},set:(t,k,v)=>{t[k]=v;return true}});
 const canvas=()=>({getContext:()=>ctx2d}),box=vm.createContext({document:{createElement:canvas}});vm.runInContext(src,box);
 for(const name of get(b,'Object.keys(designs)'))for(const size of [0,1,2,3])for(const cta of [true,false]){
  const m=get(b,'adModel({...'+sample+',template:'+JSON.stringify(name)+(cta?",pay:'https://example.org/a'":'')+'},'+size+')');
  Object.assign(box,{m,canvas:canvas(),images:[{naturalWidth:400,naturalHeight:300}]});
  for(const scene of ['photo','split','headline','list','offer']){box.scene=scene;drawn=[];vm.runInContext('drawStudio(canvas,m,images,scene)',box);assert.ok(drawn.length>2,name+scene);assert.ok(drawn.includes('$24'),name+scene+' shows the price')}
  for(const t of [0,.2,3.1,8.99,9])vm.runInContext('drawMovie(canvas,m,images,'+t+')',box)
 }
});
test('backups with new fields round trip, and bad values are refused',()=>{
 const b=browser();b.run('var d={...'+sample+',scheme:"Sage",artKind:"candle",about:"Hello"}');
 const back=get(b,'parseProjects({projects:[d]})')[0];
 assert.equal(back.template,'Atelier');assert.equal(back.scheme,'Sage');assert.equal(back.about,'Hello');
 for(const patch of ['template:"constructor"','template:"Nope"','accent:"red"','artKind:"x"','scheme:"<b>"','about:5','opening:"x"'])assert.throws(()=>b.run('parseProjects({projects:[{...d,'+patch+'}]})'),undefined,patch)
});
test('undo and redo cover the page but never orders',()=>{
 const b=browser();b.el.brand.value='First';b.run('render()');b.el.item.value='Second';b.run('render()');
 b.run("projects[active].sales=[{ref:'A'}]");
 b.el.undo.onclick();assert.equal(b.el.brand.value,'First');assert.notEqual(b.el.item.value,'Second');
 b.el.undo.onclick();assert.equal(b.el.brand.value,'Trail Notes');
 b.el.redo.onclick();b.el.redo.onclick();assert.equal(b.el.item.value,'Second');
 assert.equal(b.run('projects[active].sales.length'),1)
});
test('monthly totals use real dates only',()=>{
 const b=browser(),now='new Date(2026,2,15)';
 const row=(at,state,date='')=>({state,cents:1000,at,date});
 const got=get(b,'months('+JSON.stringify([row('2026-03-02T12:00:00Z','Paid'),row('2026-02-10T12:00:00Z','Delivered'),row('2026-02-11T12:00:00Z','Refunded'),row('2020-01-01T12:00:00Z','Paid'),row(undefined,'Paid','31.12.2025 late')])+','+now+')');
 assert.deepEqual(got.list.map(m=>m.cents),[0,0,0,0,1000,1000]);assert.equal(got.undated,1);
 assert.equal(b.run("orderTime({date:new Date(2026,4,6,9,30).toLocaleString()}).getMonth()"),4)
});
test('the ZIP can be read back',async()=>{
 const b=browser();b.run('var Blob=globalThis.Blob');
 const bytes=Buffer.from(b.run("zip([['a.txt','hello'],['ads/b.txt','é']]).parts.length")?b.run("zip([['a.txt','hello'],['ads/b.txt','é']]).bytes()"):[]);
 const end=bytes.length-22;assert.equal(bytes.readUInt32LE(end),0x06054b50);assert.equal(bytes.readUInt16LE(end+10),2);
 let at=bytes.readUInt32LE(end+16);assert.equal(bytes.readUInt32LE(at),0x02014b50);
 const {crc32}=await import('node:zlib');assert.equal(bytes.readUInt32LE(at+16),crc32('hello'));
 at=bytes.readUInt32LE(at+42);assert.equal(bytes.readUInt32LE(at),0x04034b50);assert.equal(bytes.subarray(at+35,at+40).toString(),'hello')
});
test('no em dashes in the interface or docs',()=>{
 const files=[...readdirSync('frontend').filter(f=>/\.(js|css|html)$/.test(f)&&!['photos.js','fonts.js'].includes(f)).map(f=>'frontend/'+f),'README.md','CHANGELOG.md','CLAUDE.md','docs/OVERNIGHT_PLAN.md','docs/FONTS.md','DEPLOYMENT.md','docs/COSTS.md','docs/SECURITY.md','docs/TEST_RESULTS.md','docs/WORKERS_BUILDS.md','docs/UPLOAD_VERSION.md','docs/FIRST_DEPLOYMENT.md','docs/PHOTOS.md','scripts/showcase/shops.mjs'];
 for(const f of files)assert.ok(!readFileSync(f,'utf8').includes('\u2014'),f)
});
test('promos record as H.264 MP4 when the browser can, and never as an odd MP4 while WebM works',()=>{
 const pick=(test,then)=>browser().run('globalThis.MediaRecorder=function(){};MediaRecorder.isTypeSupported=t=>'+test+';'+(then||'')+'videoType()');
 assert.match(pick('true'),/avc1/);
 assert.match(pick("t==='video/mp4'||t.startsWith('video/webm')"),/webm/);
 assert.equal(pick('false'),undefined);
 // A type that failed its playback check is not tried again.
 assert.match(pick('true',"videoTypes=videoTypes.filter(t=>!t.includes('avc1'));"),/webm/)
});
test('colors taken from a photo are readable and follow the photo',()=>{
 const b=browser(),run=(rgb,dark)=>get(b,'colorsFrom(Uint8ClampedArray.from('+JSON.stringify([...Array(60).fill([...rgb,255]),...Array(200).fill([236,234,230,255])].flat())+'),'+dark+')');
 for(const [rgb,strong] of [[[190,60,40],0],[[40,120,200],2],[[90,160,60],1],[[230,200,40],0]])for(const dark of [false,true]){
  const c=run(rgb,dark),v=[1,3,5].map(i=>parseInt(c.accent.slice(i,i+2),16));
  assert.equal(v.indexOf(Math.max(...v)),strong,rgb+' '+c.accent);
  b.run('var c='+JSON.stringify(c));assert.ok(b.run('contrast(c.paper,c.accent)')>=4.5);assert.ok(b.run('contrast(c.paper,c.typeInk)')>=7)
 }
 assert.equal(run([120,120,120],false),null,'a gray photo has no color to take')
});
test('every product has a logo mark that is valid, self-contained and safe',()=>{
 const b=browser();
 for(const kind of get(b,'[...Object.keys(kindArt)]'))for(const template of get(b,'Object.keys(designs)')){
  const svg=b.run('markOf({...'+sample+',artKind:'+JSON.stringify(kind)+',template:'+JSON.stringify(template)+",brand:'<script>',item:'x'})");
  assert.doesNotMatch(svg,/undefined|NaN|<script|<text|(?:href|src)=/);assert.equal((svg.match(/<g/g)||[]).length,(svg.match(/<\/g>/g)||[]).length,kind)
 }
 assert.doesNotMatch(b.run('page({...'+sample+",logo:'None'})"),/rel=icon|class=brand><img/);
 assert.throws(()=>b.run("parseProjects({projects:[{...blank(),logo:'<x>'}]})"),/Invalid design/)
});
test('QR codes match ones checked with a separate decoder, and a link that is too long gives none',()=>{
 const b=browser();
 for(const [text,size,want] of [['https://example.org/pay',25,'b9781923c0fcc03e'],['mailto:hello@example.org?subject=Order%20inquiry',33,'ddbb4b23b5c13c1a'],['https://example.org/'+'a1-'.repeat(70),61,'3b19b053ad5bd1d8']]){
  const grid=get(b,'qrCode('+JSON.stringify(text)+')');assert.equal(grid.length,size);
  assert.equal(sha(grid.map(r=>r.map(Number).join('')).join('')).slice(0,16),want,text)
 }
 assert.equal(b.run("qrCode('x'.repeat(900))"),null)
});
test('the PDF has one page per picture at its true size, and its index points at every object',()=>{
 const b=browser(),out=Buffer.from(get(b,"[...pdf([{jpeg:new Uint8Array([255,216,255,217]),w:1748,h:2480,mmw:148,mmh:210},{jpeg:new Uint8Array([255,216,0,255,217]),w:1050,h:600,mmw:88.9,mmh:50.8}])]")).toString('latin1');
 assert.ok(out.startsWith('%PDF-1.4'));assert.match(out,/\/Count 2/);assert.match(out,/MediaBox\[0 0 419\.53 595\.28\]/);assert.match(out,/MediaBox\[0 0 252\.00 144\.00\]/);
 const start=Number(out.match(/startxref\n(\d+)/)[1]);assert.equal(out.slice(start,start+4),'xref');
 const rows=[...out.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)];assert.equal(rows.length,8);
 rows.forEach((m,i)=>assert.ok(out.slice(Number(m[1])).startsWith((i+1)+' 0 obj')))
});
test('scenes draw every piece for all six designs, with and without a link',()=>{
 const b=browser();
 b.run(`var used,ops;document.createElement=()=>({width:10,height:10});
 var ctx2d=new Proxy({},{get:(t,k)=>k in t?t[k]:/Gradient$/.test(k)?()=>({addColorStop:(at,color)=>{if(!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color))throw Error('bad color '+color)}}):(...a)=>{ops++;if(a.some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error('bad number in '+k)},set:(t,k,v)=>(t[k]=v,true)})`);
 for(const template of ['Atelier','Poster','Grid','Nocturne','Market','Fieldbook'])for(const [id,want] of [['street',['flyer']],['stall',['sign','sticker']],['parcel',['sticker','thanks','cardback','card']]]){
  b.run("used=[];ops=0;drawScene({getContext:()=>ctx2d},'"+id+"',{...fields(),template:'"+template+"',scheme:Object.keys(designs['"+template+"'].sets)[0]},(c,k)=>{used.push(k);c.width=100;c.height=140},{width:50,height:40})");
  assert.deepEqual(get(b,'used'),want);assert.ok(b.run('ops')>40)
 }
});
test('each design has its own music: right length, even level, a soft ending, the same every time',()=>{
 const b=browser(),seen=new Set();b.run('var tune=(style,seconds)=>composeSound(style,seconds,22050)');
 for(const style of ['Atelier','Poster','Grid','Nocturne','Market','Fieldbook']){
  const [n,peak,loud,last,sum,again]=get(b,"(()=>{const [l,r]=tune('"+style+"',6),x=v=>v.reduce((a,b,i)=>a+Math.abs(b)*(i%97),0);let p=0,e=0;for(const v of l){p=Math.max(p,Math.abs(v));e+=v*v}return [l.length,Math.max(p,...r.map(Math.abs).subarray(0,1),r.reduce((a,b)=>Math.max(a,Math.abs(b)),0)),Math.sqrt(e/l.length),Math.abs(l.at(-1)),x(l),x(tune('"+style+"',6)[0])]})()");
  assert.equal(n,132300);assert.ok(peak>.7&&peak<=.7501,style+' peak '+peak);assert.ok(loud>.05&&loud<.3,style+' level '+loud);assert.ok(last<.001);assert.equal(sum,again);seen.add(sum)
 }
 assert.equal(seen.size,6)
});
test('new pages get music, older ones stay silent, and the exported promo carries its own player',()=>{
 const b=browser(JSON.stringify(old.workspace));assert.equal(b.el.music.value,'None');assert.equal(b.run("starter('Soy candles $24').music"),'On');
 const page=on=>b.run("(()=>{const d={...fields(),template:'Market',scheme:'',music:'"+on+"'};return studioMovie(adModel(d),d)})()");
 assert.ok(page('On').includes('function composeSound')&&page('On').includes('function soundPlayer'));assert.ok(!page('None').includes('composeSound('+'style'));
 assert.throws(()=>b.run("parseProjects({projects:[{...projects[0],music:'http://x'}]})"),/Invalid design setting/)
});
test('an own logo replaces the drawn mark, gets a plate where it would vanish, and bad ones are refused',()=>{
 const b=browser(),logo='data:image/png;base64,iVBORw0KGgo=',out=more=>b.run("page({...fields(),brand:'A \"B\"',template:'Atelier',scheme:'',..."+JSON.stringify(more)+"})");
 const own=out({logoImage:logo,logoTone:'#111111',logo:'Show'});assert.equal(own.split(logo).length,3,'icon and header');assert.ok(!own.includes('image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20128%20128'));assert.ok(!/class=own style/.test(own));
 assert.match(out({logoImage:logo,logoTone:'#ffffff',logo:'Show'}),/class=own style="background:#17131f/);
 assert.match(out({logoImage:logo,logoTone:'#111111',logo:'Only'}),/<img class=own alt="A &quot;B&quot;" src="[^"]+"><\/span>/);
 for(const bad of [{logoImage:'https://example.org/x.png'},{logoImage:'data:image/svg+xml;base64,AAAA'},{logoImage:'local:1'},{logoTone:'red;x'},{logo:'Big'}])assert.throws(()=>b.run('parseProjects({projects:[{...projects[0],...'+JSON.stringify(bad)+'}]})'),JSON.stringify(bad))
});
test('ads carry the seller\'s own logo, sized to its space, and never without one',()=>{
 const b=browser(),logo='data:image/png;base64,iVBORw0KGgo=',d=more=>'{...fields(),template:"Nocturne",scheme:"",brand:"Moss",logoTone:"#101010",...'+JSON.stringify(more)+'}',model=more=>get(b,'adModel('+d(more)+',0)');
 assert.equal(model({}).logo,undefined);assert.equal(model({logoImage:logo,logo:'None'}).logo,undefined);assert.ok(!model({logoImage:logo,logo:'None'}).images.includes(logo));
 for(const kind of ['Show','Only'])for(const [iw,ih] of [[1600,90],[90,1600],[500,500]]){
 const m=model({logoImage:logo,logo:kind});assert.equal(m.images.at(-1),logo);assert.equal(m.logo.plates[m.k.bg],'#ffffff','a dark logo on a dark page gets a plate');
 const marks=[],words=[],noop=()=>{},ctx=new Proxy({},{get:(o,k)=>k==='measureText'?t=>({width:t.length*20}):k==='drawImage'?(img,x,y,w,h)=>{if(img.own)marks.push([x,y,w,h])}:k==='fillText'?t=>words.push(t):k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop:noop}):o[k]??noop,set:(o,k,v)=>(o[k]=v,true)});
 const box={m,canvas:{getContext:()=>ctx},images:[{naturalWidth:10,naturalHeight:10},{naturalWidth:iw,naturalHeight:ih,own:true}]};vm.createContext(box);
 for(const scene of ['photo','split','headline','list','offer']){marks.length=words.length=0;vm.runInContext(b.run('String(drawStudio)')+';drawStudio(canvas,m,images,'+JSON.stringify(scene)+')',box);
 assert.equal(marks.length,1,scene);const [x,y,w,h]=marks[0];assert.ok(x>0&&y>0&&x+w<m.w&&h<=112&&w>0,kind+scene+marks[0]);assert.ok(Math.abs(w/h-iw/ih)<.01*iw/ih);assert.equal(words.includes('Moss'),kind==='Show',kind+scene)}
 }
});
test('prices show in their own currency everywhere, and older pages stay in dollars',()=>{
 const b=browser(),price=(currency,p='24',more={})=>b.run('cost('+JSON.stringify({price:p,term:'One time',currency,...more})+')');
 assert.equal(price('USD'),'$24');assert.equal(price(undefined),'$24');assert.equal(price('GBP','24.5'),'£24.50');assert.equal(price('EUR','1200',{unit:'each'}),'€1,200 each');
 assert.equal(price('CAD'),'CA$24');assert.equal(price('JPY','3000'),'¥3,000');assert.equal(price('SEK'),'SEK 24');assert.equal(price('GBP',''),'Price on request');
 for(const template of ['Classic','Atelier'])assert.ok(b.run("page({...fields(),template:'"+template+"',scheme:'',price:'24',currency:'GBP'})").includes('£24'));
 assert.throws(()=>b.run("parseProjects({projects:[{...projects[0],currency:'XYZ'}]})"),/Invalid design setting/);
 assert.equal(b.run("parseProjects({projects:[{...projects[0],currency:undefined}]})[0].currency"),'USD')
});
test('orders keep the currency they were recorded in, and totals never mix two',()=>{
 const b=browser(),order=(ref,cents,currency)=>({ref,name:'A',email:'a@example.org',item:'x',brand:'b',date:'1/1/2026',url:'',state:'Paid',changed:'',cents,...(currency?{currency}:{})});
 const rows=JSON.stringify([order('1',1000),order('2',2500,'GBP'),order('3',500,'GBP')]);
 assert.deepEqual(get(b,'validateSales('+rows+').map(orderCurrency)'),['USD','GBP','GBP']);
 b.el.currency.value='GBP';assert.equal(b.run('totals('+rows+')'),3000);b.el.currency.value='USD';assert.equal(b.run('totals('+rows+')'),1000);
 assert.equal(get(b,"validateSales(["+JSON.stringify(order('9',1,'<b>'))+"])[0]").currency,undefined)
});
test('every id in the page is used once, so a field and a button never answer for each other',()=>{
 const ids=[...readFileSync('frontend/index.html','utf8').matchAll(/\bid="?([\w-]+)/g)].map(m=>m[1]),twice=ids.filter((x,i)=>ids.indexOf(x)!==i);assert.deepEqual(twice,[])
});
