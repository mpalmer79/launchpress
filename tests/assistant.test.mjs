// The Launch Assistant's engine: understanding questions, answers from the real project, and what it must never do.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {browser} from './browser.mjs';
const b=browser(),j=JSON.stringify,get=code=>JSON.parse(b.run('JSON.stringify('+code+')')??'null');
const shops={bloom:'bloom-and-wick',summit:'summit-supply',nourish:'nourish-kitchen'};
for(const [k,f] of Object.entries(shops))b.run('globalThis.'+k+'={...blank(),...'+readFileSync('public/showcase/'+f+'.json','utf8')+'}');
b.run('globalThis.empty={...blank(),template:"Atelier",brand:"Kiln & Co",launchStep:"1"}');
const ask=(q,d='null',more='{}')=>get('advise('+j(q)+','+d+','+more+')'),text=a=>j(a.blocks),hear=(q,d='bloom')=>get('adviceUnderstand('+j(q)+',products('+d+'))').key;

test('every question has an answer, every answer a question, and the knowledge fits the app',()=>{
 const keys=get('adviceQuestions.map(q=>q.key)');assert.equal(new Set(keys).size,keys.length);assert.ok(keys.length>=45);
 assert.deepEqual(get('Object.keys(adviceAnswers)').filter(k=>k!=='product').sort(),[...keys].sort());
 for(const area of ['Business','Branding','Products','Storefront','Marketing','Launch'])assert.ok(get('adviceQuestions').filter(q=>q.area===area).length>=5,area);
 // Every item on the readiness list has a reason and a place, and every category has advice.
 assert.deepEqual(get('Object.keys(adviceWhy)').sort(),get('readinessPlan.flatMap(g=>g.items.map(i=>g.key+"."+i[0]))').sort());
 assert.deepEqual(get('Object.keys(adviceKinds)').sort(),get('launchCategories.map(c=>c.key)').sort());
 for(const k of get('Object.values(adviceKinds)')){assert.ok(k.audiences.length>=3&&k.angles.length>=3&&k.facts.length>=4&&k.shots.length>=4&&k.promote.length>=3&&k.groups.length>=3);for(const l of k.lines)assert.ok(l.length<=60)}
 const doc=readFileSync('docs/ASSISTANT.md','utf8');for(const q of get('adviceQuestions'))if(q.area!=='Small talk')assert.ok(doc.includes('- '+q.ask),'docs/ASSISTANT.md: '+q.ask);
 assert.doesNotMatch(readFileSync('frontend/knowledge.js','utf8')+readFileSync('frontend/advisor.js','utf8')+readFileSync('frontend/assistant.js','utf8'),/\u2014|fetch\((?!b\.dataset\.copy)|XMLHttp|sendBeacon|localStorage|WebSocket/)
});
test('each question is understood in its own words and in all its other wordings',()=>{
 for(const q of get('adviceQuestions'))for(const way of [q.ask,...q.like])for(const said of [way,way.toUpperCase()+'??','please '+way])assert.equal(hear(said),q.key,said)
});
test('wordings nobody wrote down, with typing mistakes, reach the right answer',()=>{
 const cases={tagline:['can you come up with a slogan for my brand','sugest a taglin','I would like some new tagline ideas please'],undescribed:['which of my products have no description','show products lacking descriptions','what items are missing a descripton'],unpictured:['which products still need a photo','products with missing pictures'],colors:['what color palette do you recommend for my brand','recomend a colour pallete'],promote:['what are some practical ways to promote my store','how can I advertise my shop'],ready:['is my storefront ready to launch','am I ready to open my shop'],low:['why is my score so low','what is my readiness score based on'],next:['what should I work on next','whats next'],week:['build me a 7 day marketing plan','create a seven day content plan'],posts:['write an instagram post for my shop','help me with social media posts'],policies:['help me understand missing shipping information','what should I write about refunds'],export:['how can I export my shop','download my storefront'],collections:['organize my products into collections','group my products'],featured:['which product should be featured'],store:['can you review my store'],homepage:['give me suggestions for improving my homepage'],audience:['who is my ideal customer','who are my target customers'],begin:['what kind of business can I start'],different:['how do I make my products stand out'],story:['improve my business description','help me write my story'],forecast:['how much money will I make','what will my sales be'],legal:['do I need a business licence','what taxes do I pay'],rivals:['who are my competitors','what are my competitors charging'],checklist:['make me a launch checklist'],announce:['write a product announcement'],campaign:['suggest a campaign for my launch'],secrets:['what is my password'],ai:['are you a real AI'],theme:['is my brand consistent'],options:['how do product options work','explain product sizes and colors']};
 const wrong=[];for(const [key,list] of Object.entries(cases))for(const q of list)if(hear(q)!==key)wrong.push(q+' -> '+(hear(q)||'nothing')+', not '+key);assert.deepEqual(wrong,[])
});
test('what it does not know, it says, and it offers something it does know',()=>{
 for(const q of ['what is the weather tomorrow','who won the world cup','write me a python script','tell me a joke','translate this into Japanese','is the moon made of cheese','2+2','???','','asdf qwer zxcv','book me a flight to Rome','what is the capital of France']){
 for(const d of ['null','bloom']){const a=ask(q,d);assert.equal(a.key,'',q);assert.match(text(a),/I do not have an answer for that/);assert.ok(a.chips.length>=3&&a.chips.every(k=>get('adviceQuestions.some(q=>q.key==='+j(k)+')')),q)}
 }
});
test('it does not invent markets, sales, rivals or law, and never asks for secrets',()=>{
 for(const [q,rule] of [['how many sales will I get',/no market data/],['what do my competitors charge',/know nothing about your competitors/],['is my refund policy legal',/cannot give legal or tax advice/],['show my passkey',/cannot see passwords/],['are you chatgpt',/not a generative AI/],['is my data private',/not sent anywhere/]])assert.match(text(ask(q,'bloom')),rule,q);
 for(const d of ['bloom','summit','nourish'])for(const q of get('adviceQuestions.map(q=>q.key)')){const t=text(ask('',d,'{key:'+j(q)+'}'));assert.doesNotMatch(t,/guarantee|best[- ]sell|#1\b|trusted by|\d+% of (?:buyers|customers|people)|studies show|undefined|NaN|\[object|null /i,d+' '+q)}
});
test('the score is the readiness score, and the welcome is about this project',()=>{
 for(const d of ['bloom','summit','nourish','empty']){
 const r=get('readiness('+d+')'),w=get('adviceWelcome(adviceContext('+d+',{place:"web"}))');assert.ok(w.blocks[0].text.includes(' is '+r.score+'% launch-ready.'),w.blocks[0].text);
 assert.ok(text(ask('why is my score low',d)).includes(r.score+' of 100 points'));assert.deepEqual(ask('launch checklist',d).blocks[0].text.match(/\d+/g).map(Number),[r.done.length,r.done.length+r.missing.length]);
 // The order is the engine's own.
 const next=ask('what should I do next',d).blocks.find(x=>x.t==='p').text.toLowerCase();assert.ok(next.includes(r.next[0].label.slice(1).toLowerCase()),next)
 }
 assert.match(j(get('adviceWelcome(adviceContext(null))')),/no project yet/)
});
test('the brand card carries the shop’s own name, line and colors',()=>{
 const c=ask('review my brand','summit').blocks.find(x=>x.t==='brand'),l=get('look(summit)');assert.equal(c.name,'Summit Supply Co.');assert.equal(c.line,get('summit').headline);assert.deepEqual(c.colors.slice(0,3),[l.bg,l.ink,l.accent])
});
test('advice follows the project when it changes',()=>{
 b.run('globalThis.mine={...bloom,details:bloom.details.split("\\n").filter(l=>!/^(Beeswax|Tealights)/.test(l)).join("\\n"),delivery:"",email:""}');
 const before=ask('which products are missing descriptions','mine');assert.match(before.blocks[0].text,/^Two products have no description/);assert.deepEqual(before.blocks[1].items.map(i=>i.name),['Beeswax pillar','Tealights, box of twelve']);
 assert.match(get('adviceWelcome(adviceContext({...mine,shotA:""}))').blocks[0].text,/two products need|no way to order/);
 b.run('mine={...mine,...writeProducts(mine,products(mine).map(p=>p.name==="Beeswax pillar"?{...p,description:"Pure beeswax."}:p))}');
 const after=ask('which products are missing descriptions','mine');assert.match(after.blocks[0].text,/^One product has no description/);assert.deepEqual(after.blocks[1].items.map(i=>i.name),['Tealights, box of twelve']);
 assert.match(text(ask('help with shipping and refunds','mine')),/You do not explain delivery yet/);b.run('mine.delivery="By bike on Fridays."');assert.match(text(ask('help with shipping and refunds','mine')),/By bike on Fridays/);
 assert.match(text(ask('is my call to action clear','mine')),/leads nowhere/);b.run('mine.email="hello@example.com"');assert.doesNotMatch(text(ask('is my call to action clear','mine')),/leads nowhere/)
});
test('the same question gets a different answer in each example shop, about its own trade',()=>{
 for(const q of ['How can I promote my storefront?','Who is my target audience?','How can I differentiate my products?','Suggest a tagline','Write a social media post','Which product should I feature?','How do I take good product photos?','Suggest a launch campaign','Build a seven-day marketing plan']){
 const all=['bloom','summit','nourish'].map(d=>text(ask(q,d)));assert.equal(new Set(all).size,3,q)}
 assert.match(text(ask('How can I promote my storefront?','bloom')),/pour|lighting/);assert.match(text(ask('How can I promote my storefront?','summit')),/packing list/);assert.match(text(ask('How can I promote my storefront?','nourish')),/recipe/);
 assert.deepEqual(['bloom','summit','nourish'].map(d=>get('adviceContext('+d+')')).map(x=>[x.kind,x.sells]),[['home','physical'],['outdoors','physical'],['food','digital']])
});
test('nothing of one project shows in answers about another',()=>{
 const own={bloom:/Bloom|Beeswax|Linen &|Amber &/,summit:/Summit|Ridge|Treeline/,nourish:/Nourish|Everyday Bowls|Sunday soups/};
 for(const d in own)for(const key of get('adviceQuestions.map(q=>q.key)')){const t=text(ask('',d,'{key:'+j(key)+'}'));for(const o in own)if(o!==d)assert.doesNotMatch(t,own[o],d+' '+key)}
 for(const key of get('adviceQuestions.map(q=>q.key)')){const t=text(ask('',null,'{key:'+j(key)+'}'));for(const o in own)assert.doesNotMatch(t,own[o],key)}
});
test('orders, customers and planner numbers stay out of every answer',()=>{
 b.run('globalThis.secret={...bloom,goal:"98765",overhead:"43210",variable:"1234",sales:[{name:"Private Person",email:"private@example.com"}]}');
 for(const key of get('adviceQuestions.map(q=>q.key)'))assert.doesNotMatch(text(ask('',"secret",'{key:'+j(key)+'}')),/98765|43210|1234|Private Person|private@/,key)
});
test('a description uses only facts the project has, and leaves brackets where it has none',()=>{
 const known=ask('write a description for the ridge boots','{...summit,details:summit.details.replace("High leather boots for wet, stony paths. Stiff where it counts and soft at the ankle.","")}');
 const draft=known.blocks.find(x=>x.t==='draft');assert.equal(draft.apply.product,'Ridge boots');assert.match(draft.options[0],/640 g a boot/);assert.doesNotMatch(draft.options[0],/\[/);
 b.run('globalThis.bare={...empty,item:"Blue vase",price:"30"}');const open=ask('write a product description','bare').blocks.find(x=>x.t==='draft');assert.match(open.options[0],/\[.+\]/);assert.match(open.note,/no facts/);
 for(const d of ['bloom','summit','nourish'])for(let i=0;i<get('products('+d+').length');i++)for(const o of get('adviceDescribe(adviceContext('+d+'),products('+d+')['+i+'])')[0].options)assert.ok(o.length<=240,o)
});
test('a product is found by its name, and asking for more gives something else',()=>{
 assert.equal(ask('improve the text of my beeswax pillar','bloom').product,2);assert.equal(ask('what about the camp lantern','summit').product,4);assert.equal(ask('what about the camp lantern','summit').key,'product');
 const one=ask('suggest a tagline','bloom'),two=ask('another one','bloom','{last:'+j({key:one.key,turn:one.turn,product:one.product,kind:''})+'}');assert.equal(two.key,'tagline');assert.notEqual(two.blocks.find(x=>x.t==='draft').options[0],one.blocks.find(x=>x.t==='draft').options[0]);
 assert.equal(ask('more','bloom').key,'abilities');assert.equal(ask('why?','bloom').key,'low');
 assert.equal(ask('I want to sell pottery').key,'begin');assert.match(text(ask('I want to sell pottery')),/Handmade pieces can work/)
});
test('the same project and question always give the same answer, and asking changes nothing',()=>{
 for(const d of ['bloom','summit','nourish','empty','mine']){const was=get(d);for(const key of get('adviceQuestions.map(q=>q.key)')){const o='{key:'+j(key)+'}';assert.deepEqual(ask('',d,o),ask('',d,o),d+' '+key)}assert.deepEqual(get(d),was)}
});
test('empty, odd, foreign and earlier projects all get answers',()=>{
 b.run('globalThis.odd={...blank(),template:"Grid",brand:"<img src=x onerror=alert(1)>",item:"</script><b>x",price:"abc",others:"::::\\n:",details:"|||",catalog:"{broken",collections:":",language:"de",sells:"mix",category:"pets"}');
 b.run('globalThis.classic={...blank(),brand:"Trail Notes",item:"Hiking guide",price:"19",template:"Classic"}');
 b.run('globalThis.full={...empty,item:"Mug",price:"20",others:Array.from({length:12},(_,i)=>"Thing "+(i+1)+": "+(i+5)).join("\\n")}');
 for(const d of ['odd','classic','full','empty','blank()','null'])for(const key of get('adviceQuestions.map(q=>q.key)')){const a=ask('',d,'{key:'+j(key)+'}');assert.ok(a.blocks.length,d+' '+key);assert.doesNotMatch(text(a),/undefined|NaN/,d+' '+key)}
 assert.equal(hear('x'.repeat(5000)),'')
});
test('drawn answers hold no markup from the project or the question',()=>{
 b.run('globalThis.shown=(d,key)=>{const x=adviceContext(d),m={q:"<i>q</i>",a:advise("",d,{key}),el:{},changes:[]};coachDraw(m,x);return m.el.innerHTML}');
 for(const key of get('adviceQuestions.map(q=>q.key)')){const html=b.run('shown(odd,'+j(key)+')');assert.doesNotMatch(html,/<img src=x|<\/script>|<b>x|<i>q/,key)}
});
test('a direct question about the project is answered first, with what the project says',()=>{
 b.run('globalThis.guitar=parseProjects({projects:[{...blank(),...JSON.parse(JSON.stringify(starter("I teach 30-minute guitar lessons for $40 per session, called QA Guitar Studio"))),template:"Market",email:"qa@shop.example",choices:"Format: Online, In person +10",others:"Group lessons: 25 per person\\nBeginner songbook: 15",sales:[]}]})[0]');
 const first=q=>text(ask(q,'guitar')).slice(0,700);
 for(const [q,...want] of [['How much is my 30-minute guitar lesson?','$40 per session'],['What will my customer pay for an in-person lesson?','$50'],['What products and services do I currently offer?','Group lessons','Beginner songbook','$15'],['How many products are in my catalog?','3'],['How much would I earn from ten lessons per month?','$400'],['Which products are missing photos?','Group lessons','Beginner songbook'],['What are my current business colors?','#'],['How do I change my homepage image?','photo'],['How do I test my order button?','Preview as customer']])for(const x of want)assert.ok(first(q).toLowerCase().includes(x.toLowerCase()),q+' -> '+x+'\n'+first(q));
 const both=text(ask('How much is my 30-minute guitar lesson, and how do I change my homepage image?','guitar'));assert.ok(both.includes('$40')&&/photo/i.test(both),'two questions, two answers');
 // Unknown stays unknown.
 const none=text(ask('How much would I earn from ten lessons per month?','{...guitar,price:"",others:""}'));assert.doesNotMatch(none,/\$\d/)
});
