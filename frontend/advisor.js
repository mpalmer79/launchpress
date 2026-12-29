// The engine of the Launch Assistant: a question and a project in, an answer out. No screen code, no network, no memory.
// The same question about the same project always gets the same answer. The score comes from readiness() and nowhere else.
// An answer is a list of blocks, plain data that assistant.js draws. Text is never HTML here.

// Understanding a question. Words are cut to a stem and swapped for the first word of their group in adviceWords.
const adviceStem=w=>w.length<5?w.replace(/([^s])s$/,'$1'):w.replace(/ies$/,'y').replace(/(?:ing|ed|es|s)$/,'').replace(/e$/,'');
const adviceSame=new Map();for(const line of adviceWords){const all=line.split(' ');for(const w of all)if(!adviceSame.has(adviceStem(w)))adviceSame.set(adviceStem(w),adviceStem(all[0]))}
const adviceSkip=new Set(adviceFiller.split(' ').map(adviceStem));
const adviceSplit=text=>String(text||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').split(/[^a-z0-9]+/).filter(Boolean);
const adviceTokens=text=>[...new Set(adviceSplit(text).map(adviceStem).filter(w=>!adviceSkip.has(w)).map(w=>adviceSame.get(w)||w))];
const adviceIndex=adviceQuestions.map(q=>({key:q.key,area:q.area,ways:[q.ask,...q.like].map(text=>({text:adviceSplit(text).join(' '),words:adviceTokens(text)}))}));
// A word few questions use says more than one that is in half of them.
const adviceSpread=new Map();for(const q of adviceIndex)for(const w of new Set(q.ways.flatMap(x=>x.words)))adviceSpread.set(w,(adviceSpread.get(w)||0)+1);
const adviceWeight=w=>adviceSpread.has(w)?Math.log(1+adviceIndex.length/adviceSpread.get(w)):3;
// One wrong, missing or swapped letter in a longer word.
function adviceNear(a,b){
 if(a===b)return true;if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<5)return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)
}
const adviceRepair=w=>adviceSpread.has(w)?w:[...adviceSame].find(([k])=>adviceNear(w,k))?.[1]||[...adviceSpread.keys()].find(k=>adviceNear(w,k))||w;
// The product someone names in a question: all the telling words of its name, or one word that only it has.
function adviceProduct(text,list){
 const said=new Set(adviceSplit(text).map(adviceStem)),names=list.map(p=>[...new Set(adviceSplit(p.name).map(adviceStem).filter(w=>w.length>2&&!adviceSkip.has(w)))]);
 let best=-1,most=0;names.forEach((words,i)=>{const hit=words.filter(w=>said.has(w)),own=hit.filter(w=>names.every((n,j)=>j===i||!n.includes(w))&&!adviceSame.has(w)),score=hit.length===words.length&&hit.length?hit.length+1:own.length;if(score>most){most=score;best=i}});
 return {at:best,words:best<0?[]:names[best]}
}
// The kind of business someone names, such as "I want to sell candles".
function adviceKindIn(text){
 const said=new Set(adviceSplit(text).map(adviceStem));let best='',most=0;
 for(const [key,k] of Object.entries(adviceKinds)){const n=k.words.split(' ').filter(w=>said.has(adviceStem(w))).length;if(n>most){most=n;best=key}}
 return best
}
// Direct questions about the project itself, known by how they are asked, because their other words are names of products.
const adviceNumbers={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,dozen:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,hundred:100};
// The amount someone names, without the numbers in a product's own name, such as "30-minute lesson".
function adviceNumber(line,list){
 let rest=' '+line+' ';for(const p of list)for(const m of adviceSplit(p.name).join(' ').matchAll(/\b\d+ [a-z]+/g))rest=rest.replace(' '+m[0]+' ',' ').replace(' '+m[0].replace(/s$/,'')+' ',' ');
 rest=rest.replace(/ \d+ (?:minutes?|mins?|hours?|hrs?) /g,' ').replace(/ (?:a|an|one|per|each|every) (day|week|month|year) /g,' $1 ');
 const all=rest.trim().split(/ +/).map(w=>/^\d{1,6}$/.test(w)?+w:Object.hasOwn(adviceNumbers,w)?adviceNumbers[w]:0),big=all.filter(n=>n>1);return big[0]||(all.includes(1)?1:0)
}
// The choices someone names, such as "in-person", as [product, extra, label].
function adviceChoice(line,list,at=-1){
 for(const [i,p] of list.entries())if(at<0||at===i)for(const c of adviceChoices(p))for(const v of c.values){const words=adviceSplit(plainLabel(v.label)).join(' ');if(words.length>2&&(' '+line+' ').includes(' '+words+' '))return {at:i,label:v.label,extra:v.extra}}
 return null
}
const adviceChoices=p=>choicesOf({template:'Atelier',choices:p.choices});
function adviceDirect(line,list,product){
 if(/\b(launchpress|competitors?|rivals?|hosting|domain)\b/.test(line))return '';
 const named=product>=0||Boolean(adviceChoice(line,list)),n=adviceNumber(line,list);
 if(/\b(?:would|will|do|can|could|might) i (?:earn|make|get|take in|bring in)\b|\b(?:revenue|income|turnover)\b|\bbring in\b/.test(line)&&n&&!/\bprofit\b/.test(line))return 'earn';
 if(!/\bshould\b/.test(line)&&(named||/\bmy (?:product|service|lesson|session|offer|class)(?:s|es)?\b|\b(?:is|does) (?:it|that|this)\b/.test(line))&&/^(?:and |so |but )?(?:how much (?:is|are|does|do|will|would|for)|whats? (?:is |are |does |will |would |do )?(?:the |my |a |an )?(?:current |total |full )*(?:prices?|costs?|total)\b|what (?:will|does|would|do|must) (?:my |a |an |the )?(?:customers?|buyers?|clients?|students?|people|someone|they) pay|(?:the )?(?:price|cost) (?:of|for))|\bcost(?: me| them)?$/.test(line))return 'cost';
 if(/\b(?:colou?rs?|palette)\b/.test(line)&&/^(?:what|which|show|list|tell)\b/.test(line)&&/\b(?:my (?:current|own|brand|business|page|shops?|store|storefront)|are my|is my|am i using|do i (?:use|have)|current)\b/.test(line)&&!/\b(?:should|suit|recommend|better|good|match|products?|options?)\b/.test(line))return 'mycolors';
 if(/\b(?:change|replace|swap|update|switch|set|edit|choose|pick)\b/.test(line)&&/\b(?:image|picture|photo|pic)\b/.test(line)&&/\b(?:homepage|home|main|cover|front|hero|first|top|page|storefront|header|background)\b/.test(line)&&product<0)return 'mainphoto';
 if(/\b(?:test|try|try out)\b/.test(line)&&/\b(?:order(?:s|ing)?|buy|button|checkout|booking|basket|cart|page|storefront|shop|customer)\b/.test(line))return 'tryorder';
 const sort='(?:products?|services?|items?|offers?|things)';
 if(!/\b(?:miss\w*|without|need\w*|lack\w*|photos?|pictures?|images?|descri\w*|featured?|incomplete|unfinished|should|collections?|no|prices?|cost)\b/.test(line)&&(RegExp('^(?:and |so )?(?:how many '+sort+'\\b|(?:what|which) '+sort+'(?: (?:and|or) '+sort+')? (?:do|am|are|have|does)\\b|(?:list|show|name)(?: me)?(?: all)?(?: of)? my '+sort+'\\b)').test(line)||/^what (?:do|am|are|does) (?:i|we|my shop|my business) (?:currently |now )?(?:sell|selling|offer|offering)(?: now| currently| today| at the moment)?$/.test(line)))return 'sells';
 return ''
}
// Which question this is. `sure` runs from 0 to 1. `near` holds the closest others, for when it is not understood.
function adviceUnderstand(text,list=[]){
 const whole=adviceSplit(text).join(' '),line=whole.replace(/^(?:please|hey|hi|ok|so|can you|could you|would you|will you)(?: please)? (?=\S)/,''),said=line.split(' '),product=adviceProduct(text,list),kind=adviceKindIn(text);
 const exact=adviceIndex.find(q=>q.ways.some(w=>w.text===whole)||q.ways.some(w=>w.text===line));if(exact&&line)return {key:exact.key,sure:1,product:product.at,kind,near:[]};
 if(/^(?:but )?why(?: is that| not)?$/.test(line))return {key:'why',sure:1,product:-1,kind:'',near:[]};
 if(/^(?:another|more|again|next one|try again|other)(?: one| ones| ideas?| options?| please| suggestions?)*$|^(?:give me|show me|any) (?:another|more|other)( one| ones| ideas?| options?| suggestions?)*$/.test(line))return {key:'more',sure:1,product:-1,kind:'',near:[]};
 if(kind&&product.at<0&&/^i (?:want|would like|plan|am going) to (?:sell|make|start|open)\b/.test(line))return {key:'begin',sure:.9,product:-1,kind,near:[]};
 const direct=adviceDirect(line,list,product.at);if(direct)return {key:direct,sure:1,product:direct==='cost'||direct==='earn'?product.at:-1,kind:'',near:[]};
 // The words of a product name say which product, not which question.
 const all=adviceTokens(text),raw=new Set(product.words.map(w=>adviceSame.get(w)||w)),left=all.filter(w=>!raw.has(w)||adviceSpread.get(w)>0&&!product.words.includes(w)).map(adviceRepair),words=[...new Set(left)];
 const total=words.reduce((n,w)=>n+adviceWeight(w),0),ranked=adviceIndex.map(q=>{
 let best=0;for(const way of q.ways){
 if(!way.words.length)continue;
 const need=way.words.reduce((n,w)=>n+adviceWeight(w),0),hit=way.words.filter(w=>words.includes(w)).reduce((n,w)=>n+adviceWeight(w),0);
 // The small words only settle ties, such as what to sell and who to sell to. One shared word among others proves little.
 const same=way.text.split(' ').filter(w=>said.includes(w)).length/Math.max(said.length,way.text.split(' ').length);
 best=Math.max(best,hit?(way.words.length<2&&words.length>1?.5:.62)*hit/need+.38*hit/total+.05*same:0)
 }
 return {key:q.key,area:q.area,sure:best}
 }).sort((a,b)=>b.sure-a.sure);
 const top=ranked[0];
 if(top.sure>=.6)return {key:top.key,sure:top.sure,product:product.at,kind,near:[]};
 // "I want to sell candles" and "what about my ridge boots" name something and ask little.
 if(product.at>=0&&!words.length)return {key:'product',sure:.7,product:product.at,kind,near:[]};
 if(kind&&/\b(?:sell|start|open|make|business|shop|idea)\b/.test(line)&&words.length<4)return {key:'begin',sure:.7,product:-1,kind,near:[]};
 return {key:'',sure:top.sure,product:product.at,kind,near:ranked.filter(x=>x.sure>.2&&!['Limits','Small talk'].includes(x.area)).slice(0,3).map(x=>x.key)}
}
const adviceAsk=key=>adviceQuestions.find(q=>q.key===key)?.ask||'';

// Reading a project. Everything an answer may use, gathered once. `d` is null when there is no project yet.
const adviceWordsOf=d=>[d.brand,d.item,d.others,d.headline,d.subhead,d.who].join(' ');
const adviceDigital=/\b(e-?books?|pdf|downloads?|digital|printables?|templates?|recipe (?:book|collection)s?|online course|guides?|planners?)\b/i;
function adviceSells(d,list){
 if(d.sells)return d.sells;
 const kinds=list.map(p=>p.kind==='service'||p.kind==='physical'&&!adviceDigital.test(p.name)&&!adviceDigital.test(p.facts)?p.kind:'digital'),has=k=>kinds.includes(k);
 return !kinds.length?'physical':kinds.every(k=>k==='digital')?'digital':kinds.every(k=>k==='service')?'services':has('physical')&&kinds.filter(k=>k==='physical').length>kinds.length*.7?'physical':'mix'
}
function adviceContext(d,{place='home',example='',asked={},turn=0}={}){
 if(!d)return {d:null,list:[],r:null,place,example,asked,turn,kind:asked.kind||'',about:adviceKinds[asked.kind]||null,sells:'physical',form:adviceForms.physical,name:'your shop'};
 const list=products(d),kind=d.category||adviceKindIn(adviceWordsOf(d))||'',sells=adviceSells(d,list);
 return {d,list,r:readiness(d),place,example,asked,turn,kind,about:adviceKinds[kind]||null,sells,form:adviceForms[sells]||adviceForms.physical,name:d.brand||(briefOf(d)?'Your page':'Your shop'),
 bare:list.filter(p=>!p.description),dark:list.filter(p=>!pictureOf(d,p)),free:list.filter(p=>!goodPrice(p.price)&&!p.priceText)}
}
// Small pieces answers are made of.
const adviceNames=(list,most=3)=>{const n=list.map(p=>p.name||p);return n.length>most?n.slice(0,most-1).join(', ')+' and '+(n.length-most+1)+' more':n.length>1?n.slice(0,-1).join(', ')+' and '+n.at(-1):n[0]||''};
const adviceCount=(n,one,many=one+'s')=>(n<11?['no','one','two','three','four','five','six','seven','eight','nine','ten'][n]:n)+' '+(n===1?one:many);
const adviceTurn=(list,turn,n=1)=>list.length<=n?list:Array.from({length:n},(_,i)=>list[(turn*n+i)%list.length]);
const adviceStop=s=>/[.!?…]$/.test(s)?s:s+'.';
const say_p=text=>({t:'p',text}),say_h=text=>({t:'h',text}),say_list=(items,title='')=>({t:'list',title,items:items.filter(Boolean)}),say_acts=(...items)=>({t:'acts',items:items.filter(Boolean)}),say_note=text=>({t:'note',text});
const goField=(at,label)=>({do:'field',at,label}),goProduct=(at,label)=>({do:'product',at,label}),goAsk=(at,label=adviceAsk(at))=>({do:'ask',at,label});
// One line of a review: fine, or something to do and where.
const found=(ok,text,go=null)=>({ok:Boolean(ok),text,go:ok?null:go});
const goods=(x,list,note)=>({t:'goods',items:list.map(p=>({at:x.list.indexOf(p),name:p.name,note:typeof note==='function'?note(p):note}))});
const draftOf=(field,label,options,more={})=>({t:'draft',id:field,label,options:[...new Set(options.filter(Boolean))],apply:{field},rows:1,...more});
// Where something on the readiness list is settled.
function adviceGo(x,m){
 const label={'business.name':'Open business information','business.type':'Open business information','business.category':'Open business information','business.sells':'Open business information','business.audience':'Say who it is for','business.story':'Open business information','brand.style':'Review brand settings','brand.voice':'Review brand settings','brand.tagline':'Add a tagline','brand.hero':'Choose a main picture','products.product':'Add a product','products.prices':'Add a price','products.described':'Add product description','products.photos':'Add a product photo','products.featured':'Add featured product','products.own':'Replace sample products','storefront.subhead':'Add a line under the headline','storefront.button':'Set the order button','storefront.included':'Say what is included','storefront.question':'Answer a question','storefront.delivery':'Complete delivery information','storefront.refunds':'Review refund policy','launch.order':'Add a way to order','launch.ownPhotos':'Use your own photos','launch.read':'Open the last checks','launch.tested':'Open the last checks'}[m.id]||m.label;
 const weak={'products.prices':x.free[0],'products.described':x.bare[0],'products.photos':x.dark[0],'products.own':x.list.find(p=>isSampleProduct(p))}[m.id];
 return weak?goProduct(x.list.indexOf(weak),label):m.id==='products.product'?{do:'add',label}:m.id==='products.featured'?{do:'step',at:3,label}:m.step===5&&m.field!=='email'&&m.field!=='photos'?{do:'step',at:5,label}:goField(m.field,label)
}
const adviceTask=(x,m,done=false)=>({id:m.id,label:m.label,why:adviceWhy[m.id]||'',points:m.points,done,go:done?null:adviceGo(x,m)});
// What is missing, said about this project instead of in general.
function adviceGap(x,m){
 const many=(list,verb)=>list.length===x.list.length&&list.length>1?'none of your products '+verb[0]:adviceCount(list.length,'product')+' '+(list.length===1?verb[1]:verb[2]);
 return {'business.name':'it needs a name of its own','business.audience':'it does not say who it is for','business.story':'your story is missing','brand.tagline':'there is no tagline','brand.hero':'there is no main picture','products.product':'there are no products yet','products.prices':many(x.free,['has a price','needs a price','need prices']),'products.described':many(x.bare,['has a description','needs a description','need descriptions']),'products.photos':many(x.dark,['has a photo','needs a photo','need photos']),'products.featured':'no product is featured','products.own':'some products are still samples','storefront.subhead':'the headline has no line under it','storefront.button':'the order button has no words of its own','storefront.included':'it does not say what is included','storefront.question':'no buyer question is answered','storefront.delivery':'your delivery information is missing','storefront.refunds':'your refund policy is missing','launch.order':'there is no way to order','launch.ownPhotos':'some photos are samples','launch.read':'you have not confirmed the last read','launch.tested':'the downloaded page is not tested'}[m.id]||m.label.toLowerCase()+' is not set'
}
// Two sentences about where a project stands. Every number comes from readiness().
function adviceStanding(x){
 const best=[...x.r.groups].sort((a,b)=>b.percent-a.percent||a.step-b.step)[0],place={business:'business information',brand:'branding',products:'catalog',storefront:'storefront',launch:'launch preparation'}[best.key];
 const missing=[...x.r.next].filter(m=>!['business.type','business.category','business.sells','brand.voice'].includes(m.id)).slice(0,2).map(m=>adviceGap(x,m));
 const start=x.name+' is '+x.r.score+'% launch-ready. ',strong='Your '+place+' is '+(best.percent===100?'complete':best.percent+'% done');
 return start+(x.r.score===100?'Everything on the list is done.':missing.length?(best.percent>=60?strong+', but ':'So far, ')+missing.join(' and ')+'.':best.percent>=60?strong+'.':'')
}
// A copy of an example, or a sample shop, is somebody else's words until they are changed.
const adviceBorrowed=x=>x.example?'':x.d&&stillExample(x.d)?'This page still carries the made-up name or story of the example. Change those before you share it.':x.d?.sampleBusiness&&!x.r.done.some(m=>m.id==='business.name')?'The name and words here still come from a sample shop. Make them yours first.':'';

function adviceWelcome(x){
 if(!x.d)return {key:'welcome',blocks:[say_p('Hello. I am the Launch Assistant, the guide built into Launchpress. You have no project yet, so let us find a starting point.'),{t:'kinds',items:launchCategories.slice(0,6).map(c=>c.key)},say_acts({do:'start',label:'Start My Launch'},{do:'examples',label:'Explore example storefronts'})],chips:['begin','tour','examples','abilities']};
 const place={products:['catalog','undescribed','describe','collections'],brand:['brand','tagline','colors','theme'],business:['basics','audience','concept','different'],storefront:['store','action','policies','questions'],launch:['ready','low','checklist','export'],plan:['ready','week','campaign','checklist'],ads:['headline','posts','media','announce'],motion:['media','posts','headline','campaign'],web:['store','homepage','tagline','undescribed'],board:['brand','next','posts','store']}[x.place]||['next','store','promote','posts'];
 return {key:'welcome',blocks:[say_p((x.example?'This is a fictional example. ':'')+adviceStanding(x)),adviceBorrowed(x)&&say_note(adviceBorrowed(x)),x.example&&x.about&&say_note('Ask me what you would ask about your own shop. The answers are about '+x.about.noun+'.'),adviceBrandCard(x),x.r.next.length>0&&say_h('Worth most right now'),x.r.next.length>0&&{t:'todo',items:x.r.next.slice(0,3).map(m=>adviceTask(x,m))}].filter(Boolean),chips:place}
}

// The answers, one for each key in adviceQuestions. x is adviceContext(). Each gives blocks, and may give chips to go on with.
const adviceAnswers={
 cost(x){
 if(!x.list.length)return adviceNoGoods(x);
 const said=adviceSplit(x.asked.text).join(' '),pick=adviceChoice(said,x.list,x.asked.product),at=x.asked.product>=0?x.asked.product:pick?pick.at:x.list.length===1?0:-1;
 if(at<0)return [say_p(capital(adviceCount(x.list.length,'price'))+', as your page shows them'+(x.free.length?'. '+adviceNames(x.free)+(x.free.length===1?' has':' have')+' none yet':'')+':'),goods(x,x.list,p=>advicePrice(x,p)),x.free.length>0&&say_acts(goProduct(x.list.indexOf(x.free[0]),'Add a price'))];
 const p=x.list[at],amount=adviceAmount(x,at),extras=adviceChoices(p).flatMap(c=>c.values.filter(v=>v.extra)),edit=say_acts(goProduct(at,'Edit “'+p.name+'”'));
 if(x.free.includes(p))return [say_p('“'+p.name+'” has no price yet, so your page says “'+cost({...x.d,price:'',language:'en'})+'”.'),say_acts(goProduct(at,'Add a price'))];
 if(pick&&amount!==null)return [say_p((pick.extra?adviceMoney(x,amount+pick.extra)+'. “'+p.name+'” is '+advicePrice(x,p)+', and “'+plainLabel(pick.label)+'” adds '+adviceMoney(x,pick.extra):advicePrice(x,p)+'. “'+pick.label+'” costs nothing extra for “'+p.name+'”')+'.'),!at&&onSale(x.d)&&say_note(adviceSaleNote(x)),say_note('Delivery or travel is not in this, unless you put it in the price.'),edit];
 return [say_p('“'+p.name+'” is '+advicePrice(x,p)+'.'+(extras.length&&amount!==null?' '+extras.map(v=>'With “'+plainLabel(v.label)+'” it is '+adviceMoney(x,amount+v.extra)).join('. ')+'.':'')),!at&&onSale(x.d)&&say_note(adviceSaleNote(x)),edit]
 },
 sells(x){
 if(!x.list.length)return adviceNoGoods(x);
 const names={physical:['product','products'],digital:['download','downloads'],service:['service','services']},n=k=>x.list.filter(p=>p.kind===k).length,kinds=Object.keys(names).filter(n),what=kinds.map(k=>adviceCount(n(k),...names[k]));
 return [say_p('You offer '+adviceCount(x.list.length,'thing')+(!x.d.catalog?'':kinds.length>1?': '+(what.length>2?what.slice(0,-1).join(', '):what[0])+' and '+what.at(-1):kinds[0]==='physical'?'':', '+(x.list.length===1?'a '+names[kinds[0]][0]:'all '+names[kinds[0]][1]))+'.'),goods(x,x.list,p=>advicePrice(x,p)+(x.d.catalog?', '+names[p.kind][0]:'')),say_acts({do:'step',at:3,label:'Open product catalog'})]
 },
 mycolors(x){
 if(!x.d)return this.colors(x);
 if(!studio(x.d)){const [bg,ink]=brandColors(x.d);return [say_p('This page uses the earlier Classic design: '+adviceDye(bg)+' for the background and '+adviceDye(ink)+' for the text.')]}
 const l=look(x.d);return [say_p('Your page uses '+adviceDye(l.accent)+' for buttons, '+adviceDye(l.bg)+' for the background and '+adviceDye(l.ink)+' for text. '+capital(adviceDye(l.soft))+' and '+adviceDye(l.pop)+' support them.'),adviceBrandCard(x),say_note((x.d.accentB||x.d.scheme&&!designs[x.d.template].sets[x.d.scheme]?'They are your own colors':'This is the color set “'+(x.d.scheme||Object.keys(designs[x.d.template].sets)[0])+'” of the '+x.d.template+' design')+'. The ads and the promo use the same ones. The names are the closest everyday words.'),say_acts(goField('template','Change the colors'))]
 },
 earn(x){
 if(!x.list.length)return adviceNoGoods(x);
 const said=adviceSplit(x.asked.text).join(' '),n=adviceNumber(said,x.list)||10,time=said.match(/\b(day|week|month|year)(?:ly)?\b/)?.[1]||(x.asked.text?'':'month'),pick=adviceChoice(said,x.list,x.asked.product),words=new Set(said.split(' ').map(adviceStem));
 // The product they name, or those whose last word they use, such as "lessons". Otherwise the main one.
 const kin=x.list.map((_,i)=>i).filter(i=>words.has(adviceStem(adviceSplit(x.list[i].name).at(-1)||''))),chosen=(x.asked.product>=0?[x.asked.product]:pick?[pick.at]:kin.length?kin:[0]).slice(0,4),rows=chosen.map(i=>[x.list[i],adviceAmount(x,i),i]).filter(r=>r[1]!==null);
 if(!rows.length)return [say_p('I cannot work that out: “'+x.list[chosen[0]].name+'” has no single price I can multiply.'),say_acts(goProduct(chosen[0],'Edit “'+x.list[chosen[0]].name+'”'))];
 const [p,amount,at]=rows[0],each=amount+(pick&&pick.at===at?pick.extra:0),extras=pick?[]:adviceChoices(p).flatMap(c=>c.values.filter(v=>v.extra)),sum=v=>adviceMoney(x,v*n)+(time?' a '+time:'');
 return [say_p(sum(each)+' before costs: '+n+' × '+adviceMoney(x,each)+' for “'+p.name+'”'+(pick&&pick.at===at?', '+plainLabel(pick.label):'')+'.'),say_list([...extras.slice(0,3).map(v=>'All '+n+' with “'+plainLabel(v.label)+'”: '+sum(each+v.extra)),...rows.slice(1).map(([p,v])=>'“'+p.name+'” instead: '+sum(v))]),say_note('This is only your own price times the number you gave. It is not a forecast, and not profit: fees, materials, tax and your time still come off. The planner works those out. Only you can see its numbers, and I do not read them.'),say_acts({do:'tab',at:'plan',label:'Open the planner'})]
 },
 mainphoto(x){
 if(!x.d)return this.photos(x);
 const n=galleryOf(x.d).length,at=galleryOf(x.d).indexOf(coverOf(x.d))+1;
 return [say_p(n?'Open Photos and choose the picture you want as the cover. The cover is the large picture on your homepage, in the ads and in the promo.'+(n>1?' You have '+n+' photos, and photo '+at+' is the cover now.':' You have one photo now, so add another first.'):'Open Photos and add one. The first photo you add becomes the large picture on your homepage. You have none yet, so a drawing is shown.'),{t:'list',title:'',number:true,items:n?['Choose a photo to make it the cover.','To use a new file, press “Add photos”, or the two arrows under a photo to replace it.','The page changes at once. Undo takes it back.']:['Press “Add photos” and choose JPG, PNG or WebP files, up to 12 MB each.','Choose which one is the cover.']},say_acts(goField('photos',n?'Open photos':'Add photos'))]
 },
 tryorder(x){
 if(!x.d)return this.export(x);
 const open=canOrder(x.d),pay=Boolean(x.d.pay);
 return [say_p('Use “Preview as customer” above the page. It runs your real page, so you can pick options, change amounts and press the button. Nothing is sent or paid.'),{t:'found',items:[found(open,open?(pay?'The button leads to your checkout link':'The button writes an email to '+x.d.email):'There is no order email or checkout link yet, so there is nothing to test',goField('email','Add an order email'))]},open&&{t:'list',title:'Try this',number:true,items:pay?['Press the order button.','Compare the address shown with your checkout page.','Open that address yourself once and check the product and price.']:['Add something and pick its options.','Compare the total with your prices.','Press the email button and read the draft your buyer would send.']},say_acts({do:'try',label:'Preview as customer'}),say_note('After you put the page online, order once from your own phone too.')]
 },
 begin(x){
 const c=x.asked.kind&&categoryOf(x.asked.kind),k=c&&adviceKinds[c.key];
 if(c)return [say_p(capital(k.noun)+' can work as a small start: one main product, one kind of buyer. I cannot tell you how much demand there is, so ask a few people who would be your buyers first.'),{t:'kinds',items:[c.key]},say_list(k.audiences.map(a=>'For '+a),'Who it could be for'),say_list(k.angles,'Questions that make it yours'),say_list([k.pair],'A simple first range'),say_acts({do:'sample',at:c.key,label:'Open a sample '+c.name.toLowerCase()+' shop'},{do:'start',label:'Start from scratch'})];
 return [say_p('Start from what you already do well, not from what sounds big. Three questions narrow it down:'),say_list(['What do people already ask you to make, teach or fix?','Could you deliver ten of them next month without help?','Can you explain it in one sentence?']),say_p('Then pick the closest kind. I will show who it suits and what to prepare.'),{t:'kinds',items:adviceTurn(launchCategories.map(c=>c.key),x.turn,6)},say_list(adviceRules.business,'Worth knowing'),x.d&&say_note('You already have '+x.name+' open. A new launch gets its own page and leaves that one alone.')]
 },
 audience(x){
 if(!x.d)return [say_p('Pick one kind of person and one moment, such as “people who linger over coffee”. That is easier to write for than “everyone”.'),say_list(['Who already likes what you make?','What are they doing just before they need it?','What do they use today instead?']),say_acts({do:'start',label:'Start My Launch'})];
 const own=x.d.who,k=x.about;
 return [say_p(own?'You wrote that it is for '+own+'. That is the group your page, ads and posts speak to now.':'Your project does not say who it is for yet, so the page speaks to everyone.'),say_list(['Where are they when they think of this?','What would make them hesitate before ordering?','What do they use today instead?'],'Test it with three questions'),k&&say_p((own?'Other groups people who sell '+k.noun+' often write for. These are ideas, not research:':'Ideas to start from. They are not research:')),k&&draftOf('who','Who it is for',k.audiences.filter(a=>a!==own),{note:'The page reads “for” before these words.'}),!k&&say_acts(goField('who','Say who it is for'))]
 },
 concept(x){
 if(!x.d||!x.d.item&&!x.d.about)return [say_p('A clear concept fits in one sentence: what you offer, for whom, and what makes it yours.'),{t:'copy',title:'Fill this in',text:'I offer [what you sell] for [who it is for], and unlike others, [one true difference].'},say_acts(x.d?goField('about','Open business information'):{do:'start',label:'Start My Launch'}),!x.d&&say_note('Not sure what to sell yet? Ask me which type of business to start.')];
 const d=x.d,what=x.list.length>1&&x.about?x.about.noun:lowerFirst(d.item||'what you sell'),why=pairs(d.benefits)[0];
 return [say_p('From what your project says, this is '+x.name+' in one sentence. Edit it until you would say it out loud.'),{t:'copy',title:'Your concept',text:x.name+' offers '+what+' for '+(d.who||'[who it is for]')+(why?'. What sets it apart: '+adviceStop(lowerFirst(why[0]+(why[1]?', '+lowerFirst(why[1]):''))):', and unlike others, [one true difference].')},say_list([!d.who&&'Who it is for is missing, so the sentence is still open.',!why&&'There is no reason to buy yet. One true difference completes it.',!d.about&&'Your story is empty. Say how it started.'],'Still open'),say_acts(!d.who&&goField('who','Say who it is for'),!d.about&&goField('about','Open business information'),goAsk('different'))]
 },
 different(x){
 const k=x.about,why=x.d?pairs(x.d.benefits):[];
 return [say_p(k?'With '+k.noun+', the difference is usually in something only you can answer. '+(why.length?'':'Your project gives no reasons to buy yet.'):'The strongest difference is a true detail nobody else can copy.'),why.length>0&&say_list(why.map(([a,b])=>a+(b?': '+b:'')),'You already say'),say_list(k?k.angles:['How is it made, and by whom?','What do you leave out, and why?','What do buyers get from you after the order?'],'Answer one of these'),x.d&&draftOf('benefits','Reason to buy',[why.length?String(x.d.benefits).trim()+'\n[Short heading]: [One true sentence about it.]':'[Short heading]: [One true sentence about it.]'],{rows:3,note:'One per line. Only say what is true.'}),!x.d&&say_acts({do:'start',label:'Start My Launch'})]
 },
 basics(x){
 const left=x.r.groups[0].missing.filter(m=>x.d);
 return [say_p(left.length?'Your business information is '+x.r.groups[0].percent+'% complete. Still open:':'Your business information is complete.'),left.length?{t:'todo',items:left.map(m=>adviceTask(x,m))}:goods(x,x.list.slice(0,3),p=>p.group||''),left.length===0&&say_p('The next gaps are elsewhere: '+(x.r.next.slice(0,2).map(m=>adviceGap(x,m)).join(' and ')||'nothing is left')+'.'),say_acts(left[0]&&adviceGo(x,left[0]),goAsk('next'))]
 },
 pricing(x){
 const priced=x.list.filter(p=>+p.price>0).sort((a,b)=>a.price-b.price),costs=x.d&&(+x.d.variable>0||+x.d.fee>0);
 return [say_p('Work up from your costs. I have no data about what others charge.'),say_list(['Add up materials, packaging, fees and delivery for one sale.','Add your time at a wage you would accept.','What is left has to cover the sales you do not make.']),priced.length>1&&goods(x,[priced[0],priced.at(-1)],p=>(p===priced[0]?'Your lowest: ':'Your highest: ')+moneyText(p.price,x.d.currency)),x.free?.length>0&&goods(x,x.free,'No price yet'),x.d&&say_p(costs?'You entered costs in the planner, so it can show what is left after each sale.':'The planner in the Launch tab works out what is left after each sale once you add your costs. Only you can see it.'),x.d&&say_acts({do:'tab',at:'plan',label:'Open the planner'},x.free.length>0&&goProduct(x.list.indexOf(x.free[0]),'Add a price'))]
 },

 brand(x){
 const d=x.d,l=look(d),c=contrast(l.bg,l.ink),line=d.headline;
 return [say_p(x.name+' '+(x.r.groups[1].percent===100?'has all four parts of a brand in place.':'has '+x.r.groups[1].percent+'% of its brand identity in place.')),adviceBrandCard(x),{t:'found',items:[found(x.r.done.some(m=>m.id==='business.name'),d.brand?'Name: '+d.brand:'No name yet',goField('brand','Open business information')),found(line,line?'Tagline: “'+line+'”':'No tagline yet',goAsk('tagline')),found(!line||line.length<=60,!line||line.length<=60?'The tagline is short enough for an ad':'The tagline is '+line.length+' characters. Under 60 fits every ad.',goAsk('tagline')),found(d.voice,d.voice?'Personality: '+voiceOf(d.voice).name:'No personality chosen',goField('voice','Review brand settings')),found(c>=4.5,c>=4.5?'Text is easy to read on your background':'Text is hard to read on your background',goAsk('colors')),found(d.about,d.about?'Your story is on the page':'Your story is missing',goAsk('story')),found(ownLogo(d),ownLogo(d)?'Your own logo':'Using the drawn logo. That is fine to start with.',studio(d)?goField('uploadLogo','Add my logo'):null)]},say_list([adviceRules.brand[x.turn%3]],'Worth knowing'),say_acts(goField('style','Review brand settings'),goAsk('theme'))]
 },
 tagline(x){
 if(!x.d)return [say_p('A tagline should say something only your shop could say. Here is how some kinds of shop could sound:'),say_list(Object.values(adviceKinds).slice(x.turn%6,x.turn%6+4).map(k=>capital(k.noun)+': “'+k.lines[0]+'”')),say_acts({do:'start',label:'Start My Launch'})];
 const own=x.d.headline,who=x.d.who,all=[...(x.about?.lines||[]),who&&who.length<50&&'For '+who,...(x.d.voice?taglines(x.d):[]),...headlines(x.d).slice(0,2)].filter(s=>s&&s!==own),n=x.turn%Math.max(1,all.length);
 return [say_p(own?'Now it says “'+own+(/[.!?]$/.test(own)?'” ':'”. ')+(own.length>60?'That is long for an ad. ':'')+'Here are others to compare. None of them claims anything you would have to prove.':'There is no tagline yet. Pick one of these and change it until it sounds like you.'),draftOf('headline','Tagline',[...all.slice(n),...all.slice(0,n)].slice(0,5)),say_note(adviceRules.brand[1])]
 },
 colors(x){
 if(!x.d)return [say_p('Pick the mood first, then the color. Each style in Launchpress comes with color sets that are already easy to read:'),{t:'palettes',items:stylePresets.map(s=>advicePalette({template:s.template},s.scheme,s.name))},say_acts({do:'start',label:'Start My Launch'})];
 if(!studio(x.d))return [say_p('This page uses the earlier Classic design. Pick one of the six designs first, and I can suggest color sets for it.'),say_acts(goField('template','Choose a design'))];
 const d=x.d,l=look(d),c=contrast(l.bg,l.ink),sets=Object.keys(designs[d.template].sets).filter(n=>n!==(d.scheme||Object.keys(designs[d.template].sets)[0])),s=styleOf(categoryOf(x.kind)?.style),other=s&&s.template!==d.template;
 return [say_p('Your text has a contrast of '+c.toFixed(1)+' to 1 on the background. '+(c>=7?'That is easy to read, even outside.':c>=4.5?'That is enough for comfortable reading.':'At least 4.5 is needed, so change this first.')),{t:'palettes',items:[{...advicePalette(d,d.scheme,'Yours now'),now:true},...adviceTurn(sets,x.turn,3).map(n=>advicePalette(d,n,n))]},other&&say_p('For '+x.about.noun+', '+s.name+' is the style I would try first: '+lowerFirst(s.note)+'. It changes the layout too.'),other&&{t:'offer',id:'style-'+s.key,label:'Style: '+s.name,colors:Object.values(designs[s.template].sets[s.scheme]).slice(0,5),patch:stylePatch(s),was:'the '+d.template+' design with its colors'},say_note('Your photos matter too. In the editor, “Use my photo’s colors” builds a set from them.')]
 },
 story(x){
 if(!x.d)return this.concept(x);
 const own=x.d.about,what=x.about?.noun||lowerFirst(x.d.item||'[what you sell]'),verb={services:'offer',digital:'make'}[x.sells]||'make',who=x.d.who;
 const checks=own?[found(own.length>=80,own.length>=80?'Long enough to say something':'Only '+own.length+' characters. Two or three sentences is a good length.'),found(own.length<=500,own.length<=500?'Short enough to be read':'Quite long. The first two sentences do most of the work.'),found(/\b(I|we|my|our)\b/i.test(own),/\b(I|we|my|our)\b/i.test(own)?'Written as a person':'Say “I” or “we”. It sounds like a person.'),found(/\b(because|so|since|started|began|wanted)\b/i.test(own),/\b(because|so|since|started|began|wanted)\b/i.test(own)?'Says why you do it':'Does not say why you do it yet')]:[];
 const more=own&&checks.some(c=>!c.ok)?own.trim()+' [Add one sentence: why you started, or what you do differently.]':own,fresh='I '+verb+' '+what+' for '+(who||'[who it is for]')+'. [How it started, in one sentence.] [One thing you do differently, only if it is true.]';
 return [say_p(own?'Your story, checked:':'Your story is empty. Three sentences are enough: what you '+verb+', how it started, and what you do differently.'),own&&{t:'found',items:checks},draftOf('about','Your story',own?[more,fresh]:[fresh],{rows:5,note:'I left brackets where only you know the answer.'})]
 },
 theme(x){
 if(!x.d)return this.colors(x);
 if(!studio(x.d))return [say_p('This page keeps the earlier Classic design, so its colors and type are set one by one. The six newer designs keep them in step for you.'),say_acts(goField('template','Choose a design'))];
 const d=x.d,l=look(d),s=stylePresets.find(s=>s.template===d.template),v=s&&voiceOf(s.voice),mixed=d.typeset&&d.typeset!==d.template,pics=frames(d).length;
 return [say_p('Your page uses the '+d.template+' design'+(s?', close to “'+s.name+'”':'')+'. The ads, promo and printed pieces take their colors and type from it, so they match by themselves.'),adviceBrandCard(x),{t:'found',items:[found(true,'Typography: '+typeNames[d.typeset||d.template]+(mixed?', on top of the '+d.template+' layout':'')),found(contrast(l.bg,l.ink)>=4.5,'Text against background: '+contrast(l.bg,l.ink).toFixed(1)+' to 1',goAsk('colors')),found(contrast(l.accent,l.onAccent)>=4.5,contrast(l.accent,l.onAccent)>=4.5?'Order button is easy to read':'The words on the order button are hard to read',goAsk('colors')),found(!d.voice||!v||d.voice===v.key,!d.voice?'No personality chosen, so nothing to compare':!v||d.voice===v.key?'Personality and style point the same way':'You chose a '+voiceOf(d.voice).name.toLowerCase()+' voice with a style that often sounds '+v.name.toLowerCase()+'. That can work if you mean it.',goField('voice','Review brand settings')),found(pics,pics?adviceCount(pics,'main picture')+' in use':'No main picture yet',goField('photos','Choose a main picture'))]},say_acts(goField('style','Review brand settings'),goAsk('colors'))]
 },
 voice(x){
 const s=x.kind&&styleOf(categoryOf(x.kind)?.style),v=s&&voiceOf(s.voice),now=x.d&&voiceOf(x.d.voice);
 return [say_p((now?'You chose '+now.name.toLowerCase()+'. ':'')+(v?'For '+x.about.noun+', '+v.name.toLowerCase()+' is a natural fit. ':'')+'The same button in five voices:'),say_list(voices.map(y=>y.name+': “'+y.button[+(x.sells==='services')]+'”')),say_p('Pick the one you could keep up in a reply at the end of a long day.'),x.d&&say_acts(goField('voice','Review brand settings'))]
 },

 catalog(x){
 if(!x.list.length)return adviceNoGoods(x);
 const weak=x.list.filter(p=>adviceHoles(p,x).length),groups=groupsOf(x.list);
 return [say_p(adviceCount(x.list.length,'product')[0].toUpperCase()+adviceCount(x.list.length,'product').slice(1)+(groups.length?' in '+adviceCount(groups.length,'collection'):'')+'. '+(weak.length?capital(adviceCount(weak.length,'product'))+(weak.length===1?' still needs':' still need')+' something.':'Every product has a price, a photo and a description.')),{t:'found',items:[found(!x.free.length,x.free.length?'No price: '+adviceNames(x.free):'Every product has a price',x.free.length?goProduct(x.list.indexOf(x.free[0]),'Add a price'):null),found(!x.bare.length,x.bare.length?'No description: '+adviceNames(x.bare):'Every product is described',goAsk('undescribed','See them')),found(!x.dark.length,x.dark.length?'No photo: '+adviceNames(x.dark):'Every product has a photo',goAsk('unpictured','See them')),found(x.list.some(p=>p.featured),x.list.some(p=>p.featured)?'Featured: '+adviceNames(x.list.filter(p=>p.featured)):'No product is featured',goAsk('featured','Choose one')),found(groups.length||x.list.length<4,groups.length?'Collections: '+adviceNames(groups):x.list.length<4?'Few enough to need no collections':'No collections yet. With '+x.list.length+' products they help people find their way.',goAsk('collections','Suggest some'))]},weak.length?goods(x,weak.slice(0,4),p=>'Needs '+adviceNames(adviceHoles(p,x))):goods(x,x.list.slice(0,4),p=>p.group||'Complete'),x.about&&say_list([x.about.pair],'A range that works together'),say_acts({do:'step',at:3,label:'Open product catalog'},x.bare.length>0&&goAsk('describe'))]
 },
 undescribed(x){
 if(!x.list.length)return adviceNoGoods(x);
 if(!x.bare.length){const thin=x.list.filter(p=>p.description.length<45);return [say_p('All '+adviceCount(x.list.length,'product')+' have a description.'+(thin.length?' '+adviceNames(thin)+(thin.length===1?' is':' are')+' very short, though.':'')),goods(x,(thin.length?thin:x.list).slice(0,4),p=>p.description.length+' characters'),say_acts(goAsk('describe','Improve a description'))]}
 return [say_p(capital(adviceCount(x.bare.length,'product'))+(x.bare.length===1?' has':' have')+' no description yet:'),goods(x,x.bare,'No description'),...adviceDescribe(x,x.bare[0])]
 },
 unpictured(x){
 if(!x.list.length)return adviceNoGoods(x);
 const lent=x.list.filter(p=>sampleNameOf(pictureOf(x.d,p))),room=shotKeys.length;
 return [say_p(x.dark.length?capital(adviceCount(x.dark.length,'product'))+(x.dark.length===1?' has':' have')+' no photo'+(hasCatalog(x.d)?'. A drawing stands in for now':'')+': '+adviceNames(x.dark,5)+'.'+(x.list.length>room?' There is room for '+room+' product photos, so start with the ones you sell most.':''):'Every product has a photo.'+(lent.length?' '+capital(adviceCount(lent.length,'photo'))+(lent.length===1?' is a sample':' are samples')+', so buyers would not see your own work.':'')),x.list[0]&&!x.list[0].photo&&pictureOf(x.d,x.list[0])&&say_note('Your cover photo is the photo of “'+x.list[0].name+'”. You do not need to add it again. A picture of it alone is only for when you want another one there.'),goods(x,x.dark.length?x.dark:lent.length?lent:x.list.slice(0,4),p=>x.dark.includes(p)?'No photo':lent.includes(p)?'Sample photo':'Has a photo'),x.about&&say_list(x.about.shots,'Pictures worth taking for '+x.about.noun),x.dark.length>0&&say_acts(goProduct(x.list.indexOf(x.dark[0]),'Add a product photo'))]
 },
 describe(x){
 if(!x.list.length)return adviceNoGoods(x);
 const p=x.list[x.asked.product]||adviceTurn(x.bare.length?x.bare:x.list,x.turn)[0];
 return [say_p(p.description?'“'+p.name+'” has a description. Here is a version with its facts worked in:':'A first draft for “'+p.name+'”, made only from what your project says:'),...adviceDescribe(x,p),x.list.length>1&&say_note('For another product, use its name in your question, or ask for another one.')]
 },
 product(x){
 const p=x.list[x.asked.product],at=x.asked.product,holes=adviceHoles(p,x);
 return [say_p('“'+p.name+'”'+(holes.length?' still needs '+adviceNames(holes)+'.':' has a price, a photo and a description.')),goods(x,[p],priceOf(x.d,p,at)),{t:'found',items:[found(p.description,p.description||'No description yet',goProduct(at,'Add product description')),found(p.facts,p.facts?'Facts: '+linesOf(p.facts).slice(0,3).join(', '):'No facts, such as size or material',goProduct(at,'Edit product')),found(p.choices,p.choices?'Choices: '+linesOf(p.choices).join('; '):'No choices. That is fine if there is only one kind.')]},...adviceDescribe(x,p)]
 },
 collections(x){
 if(!x.list.length)return adviceNoGoods(x);
 const groups=groupsOf(x.list),out=x.list.filter(p=>!p.group);
 if(!studio(x.d))return [say_p('Collections come with the six newer designs. This page still uses Classic.'),say_acts(goField('template','Choose a design'))];
 if(groups.length&&!out.length)return [say_p('Your '+adviceCount(x.list.length,'product')+' are already in '+adviceCount(groups.length,'collection')+'. Two to four is easy to take in.'),{t:'groups',items:groups.map(g=>({name:g,list:x.list.filter(p=>groupNames(p.group).some(n=>sameName(n,g))).map(p=>p.name)}))},x.about&&say_p('A product can be in more than one. For '+x.about.noun+', people also look for “'+x.about.groups.at(-1)+'”.'),say_acts({do:'step',at:3,label:'Open product catalog'})];
 const plan=adviceGroups(x,out);
 return [say_p(x.list.length<4?'With '+adviceCount(x.list.length,'product')+' you do not need collections yet. They start to help at about five.':groups.length?adviceNames(out)+(out.length===1?' is':' are')+' in no collection.':'Your products are in one long list. This is how I would sort them, by what their names say:'),{t:'groups',items:plan},{t:'offer',id:'groups',label:'Collections: '+adviceNames(plan.map(g=>g.name)),groups:plan,was:groups.length?'nothing. It adds to the '+adviceCount(groups.length,'collection')+' you have':'nothing. You have no collections yet'},say_note('It is a guess from the names. You can move any product afterwards.')]
 },
 options(x){
 const has=x.list.filter(p=>p.choices),idea={home:'Scent: Cedar, Lavender\nSize: Small, Large +8',fashion:'Size: S, M, L\nColor: Black, Tan',food:'Format: PDF for phone, PDF to print',outdoors:'Size: Regular, Long +10\nColor: Rust, Forest',jewelry:'Metal: Silver, Gold-plated +15'}[x.kind]||'Size: Small, Large +6\nColor: Navy, Cream';
 return [say_p('Each product can have up to three kinds of choices. Buyers pick on the page, and the choice goes into the email order.'),{t:'copy',title:'Write it like this',text:idea},say_list(['One kind per line: a name, a colon, then the choices.','A plus and a number costs extra, such as Large +6.','Every size or color with its own price is an option, not a new product.','A checkout link has one fixed price, so it cannot follow a choice that costs more.']),has.length>0&&goods(x,has.slice(0,4),p=>linesOf(p.choices).join('; ')),x.list.length>0?say_acts(goProduct(Math.max(0,x.asked.product),'Edit “'+x.list[Math.max(0,x.asked.product)].name+'”')):x.d&&say_acts({do:'add',label:'Add a product'})]
 },
 gaps(x){
 if(!x.list.length)return adviceNoGoods(x);
 const weak=x.list.filter(p=>adviceHoles(p,x).length),soft=x.list.filter(p=>!p.facts&&!adviceHoles(p,x).length);
 return [say_p(weak.length?capital(adviceCount(weak.length,'product'))+' of '+x.list.length+(weak.length===1?' is':' are')+' incomplete:':'No product is missing a price, a photo or a description.'),weak.length>0&&goods(x,weak,p=>'Needs '+adviceNames(adviceHoles(p,x))),soft.length>0&&say_p(adviceNames(soft)+(soft.length===1?' has':' have')+' no facts yet.'+(x.about?' Buyers of '+x.about.noun+' often ask about '+adviceNames(x.about.facts)+'.':'')),say_acts(weak.length>0&&goProduct(x.list.indexOf(weak[0]),'Edit “'+weak[0].name+'”'),!weak.length&&soft.length>0&&goProduct(x.list.indexOf(soft[0]),'Edit “'+soft[0].name+'”'))]
 },
 photos(x){
 return [say_p('Daylight near a window, a plain ground, and the phone held steady will do.'),say_list(x.about?x.about.shots:['in use, to show its size','one detail close up','on a plain ground','everything that is included'],x.about?'Four pictures for '+x.about.noun:'Four pictures to take'),say_list(x.form.tips,'For '+x.form.name),say_note('In the editor, Photo studio can improve the light and lift a product off its background, on your device.'),x.dark?.length>0&&goods(x,x.dark.slice(0,4),'No photo yet'),x.d&&say_acts(x.dark.length>0?goProduct(x.list.indexOf(x.dark[0]),'Add a product photo'):goField('photos','Choose a main picture'))]
 },

 store(x){
 const d=x.d,c=content(d),g=x.r.groups[3],pics=frames(d).length;
 return [say_p('Your storefront configuration is '+g.percent+'% complete. This is what a buyer finds, from top to bottom:'),{t:'found',items:[found(pics,pics?'Main picture':'No main picture',goField('photos','Choose a main picture')),found(d.headline,d.headline?'Headline: “'+d.headline+'”':'The headline is only the product name',goAsk('tagline')),found(d.subhead,d.subhead?'The line below explains it':'Nothing under the headline explains it',goAsk('homepage','Suggest one')),found(canOrder(d),canOrder(d)?'Buyers can order'+(d.pay?' through your checkout link':' by email'):'Buyers cannot order yet',goField('email','Add a way to order')),found(c.items.length,c.items.length?adviceCount(c.items.length,'thing')+' listed as included':'Does not say what is included',goField('features','Say what is included')),found(x.list.length>1,x.list.length>1?adviceCount(x.list.length,'product')+' to look through':'One product only. That is fine for a first launch.'),found(d.about,d.about?'Your story':'Your story is missing',goAsk('story')),found(d.delivery&&d.policy,d.delivery&&d.policy?'Delivery and refunds explained':'Missing: '+adviceNames([!d.delivery&&'delivery',!d.policy&&'refunds'].filter(Boolean)),goAsk('policies')),found(c.faqs.length,c.faqs.length?adviceCount(c.faqs.length,'question')+' answered':'No buyer question answered',goAsk('questions'))]},say_acts({do:'preview',label:'Preview storefront'},goAsk('homepage'))]
 },
 homepage(x){
 if(!x.d)return [say_list(adviceRules.store,'What a good first screen does'),say_acts({do:'examples',label:'Explore example storefronts'})];
 const d=x.d,what=x.about?.noun||lowerFirst(d.item||'what you sell'),facts=listOf(d.features).slice(0,2).map(lowerFirst),subs=[capital(d.item||what)+(d.who?' for '+d.who:'')+(facts.length?', with '+facts.join(' and '):'')+'.',x.list.length>2&&capital(what)+(d.who?' for '+d.who:'')+'. '+capital(adviceCount(x.list.length,'product'))+' to choose from.'];
 const tips=[!frames(d).length&&'Add a main picture. '+(x.about?'For '+x.about.noun+', try '+x.about.shots[0]+'.':''),d.headline.length>60&&'Shorten the headline. It has '+d.headline.length+' characters, and under 60 reads at a glance.',!canOrder(d)&&'Give buyers a way to order. Right now the button says orders open soon.',!pairs(d.benefits).length&&'Add one or two reasons to buy that only you can give.',x.list.length>3&&!x.list.some(p=>p.featured)&&'Feature one product, so people know where to begin.',!kindWords(d).length&&'Once real customers say something kind, ask whether you may quote them.',x.list.length>1&&!groupsOf(x.list).length&&x.list.length>4&&'Sort your '+x.list.length+' products into two to four collections.'].filter(Boolean);
 return [say_p(tips.length?'In this order, for '+x.name+':':'The first screen has what it needs. From here, small tests with real people help more than more text.'),tips.length>0&&{t:'list',title:'',number:true,items:tips.slice(0,4)},draftOf('subhead','Line under the headline',subs.filter(s=>s&&s!==d.subhead),{rows:2}),say_note(adviceRules.store[x.turn%3]),say_acts({do:'preview',label:'Preview storefront'})]
 },
 action(x){
 if(!x.d)return [say_p(adviceRules.store[1])];
 const d=x.d,open=canOrder(d),kind=x.sells==='services',ideas=[voiceButton(d.voice,x.sells),d.pay?'Buy now':kind?'Book a time':'Order by email',x.sells==='digital'?'Get the files':kind?'Ask for a date':'Order yours'];
 return [say_p(open?'The button works and leads to '+(d.pay?'your checkout link.':'an email to '+d.email+'.'):'The most important call to action is missing: there is no checkout link and no email address, so the page says orders open soon.'),{t:'found',items:[found(open,open?'Order button leads somewhere':'Order button leads nowhere',goField('email','Add a way to order')),found(d.callout,d.callout?'It says “'+d.callout+'”':'It uses the standard words',goField('callout','Set the order button')),found(!d.callout||d.callout.length<=20,!d.callout||d.callout.length<=20?'Short enough for a phone':'More than 20 characters can wrap on a phone',goField('callout','Set the order button')),found(d.closing,d.closing?'The end of the page asks again: “'+d.closing+'”':'No closing line of your own at the end',goField('closing','Write a closing line'))]},draftOf('callout','Order button',ideas.filter(s=>s!==d.callout),{note:'Say what happens: buy, book, or ask.'}),open&&d.email&&!d.pay&&say_note('The button opens an email. Say so in its words, so nobody expects a checkout.')]
 },
 featured(x){
 if(!x.list.length)return adviceNoGoods(x);
 const on=x.list.filter(p=>p.featured),rank=p=>(pictureOf(x.d,p)?2:0)+(p.description?2:0)+(goodPrice(p.price)||p.priceText?1:0)+(p.facts?1:0)+(p===x.list[0]?1:0),pick=[...x.list].filter(p=>!p.featured).sort((a,b)=>rank(b)-rank(a))[0],why=pick&&[pick===x.list[0]&&'it is your main product',pictureOf(x.d,pick)&&'it has a photo',pick.description&&'it is described',(goodPrice(pick.price)||pick.priceText)&&'its price is clear'].filter(Boolean);
 return [say_p(on.length?'You feature '+adviceNames(on)+'. Up to three are possible, one or two are clearer.':'Nothing is featured yet, so every product looks equally important.'),pick&&on.length<mostFeatured&&say_p('I would feature “'+pick.name+'”'+(why.length?', because '+adviceNames(why):', once it has a photo and a description')+'. I cannot see your sales. If something else sells better, choose that.'),pick&&goods(x,[pick],'Suggested'),x.about&&say_list([x.about.pair],'An approach for '+x.about.noun),pick&&on.length<mostFeatured&&(hasCatalog(x.d)?{t:'offer',id:'feature-'+pick.name,label:'Feature “'+pick.name+'”',feature:pick.name,was:on.length?'nothing. '+adviceNames(on)+' stay featured':'nothing. No product is featured now'}:say_acts({do:'step',at:3,label:'Add featured product'}))]
 },
 seo(x){
 if(!x.d)return [say_list(adviceRules.seo,'The basics')];
 const d=x.d,top=(d.headline+' '+d.subhead).toLowerCase(),words=[...new Set(adviceSplit(d.item).filter(w=>w.length>3&&!adviceSkip.has(adviceStem(w))))],said=words.filter(w=>top.includes(w));
 return [say_p('Search engines read words, so the page should say what you sell the way a buyer would type it.'),{t:'found',items:[found(d.brand,d.brand?'The page title is “'+d.brand+'”':'The page has no title without a name',goField('brand','Open business information')),found(said.length,said.length?'The first screen uses: '+said.join(', '):'The first screen never says what you sell'+(words.length?', such as “'+words.slice(-2).join(' ')+'”':''),goAsk('homepage','Suggest a line')),found(!x.bare.length,x.bare.length?adviceCount(x.bare.length,'product')+' without words to find':'Every product has words to find',goAsk('undescribed','See them')),found(siteLink(d),siteLink(d)?'Page address saved':'No page address yet. Add it once the page is online.',goField('site','Add the page address'))]},say_list(adviceRules.seo,'Worth knowing')]
 },
 questions(x){
 const ideas=questionIdeas[x.sells]||questionIdeas.physical,facts=x.about?.facts||[],d=x.d,asked=d?content(d).faqs.map(f=>f[0]):[],free=d&&['question','questionB','questionC'].find((k,i)=>!d[k]&&(!i||studio(d)));
 return [say_p(asked.length?'You answer '+adviceCount(asked.length,'question')+': '+asked.map(q=>'“'+q+'”').join(', ')+'.':'No question is answered yet. One is enough to start.'),facts.length>0&&say_list(facts.map(capital),'Buyers of '+x.about.noun+' often ask about'),free?draftOf(free,'Question',ideas.filter(q=>!asked.includes(q)),{note:'I only write the question. The answer has to come from you.'}):d&&say_note('All three places for questions are used.'),d&&say_acts(goField(free||'question','Open questions'))]
 },

 posts(x){
 if(!x.d||!x.d.item)return adviceNoGoods(x);
 const plan=weekPlan(x.d),tips=x.about?.promote||[],own=plan.map(p=>p.text),n=x.turn%own.length;
 return [say_p('Drafts made from your own page. Edit one, then copy it.'),{t:'copy',title:'Social post',edit:true,options:[...own.slice(n),...own.slice(0,n)].slice(0,4)},tips.length>0&&say_list([tips[x.turn%tips.length]],'An idea for '+x.about.noun),!canOrder(x.d)&&say_note('It says orders open soon, because there is no way to order yet.'),say_acts({do:'tab',at:'ads',label:'See the matching ads'},{do:'tab',at:'plan',label:'Open launch week'})]
 },
 headline(x){
 if(!x.d||!x.d.item)return this.tagline(x);
 const d=x.d,s=saleOf(d),p=adviceTurn(x.list,x.turn)[0],all=[s&&p.name===d.item&&capital(lowerFirst(d.item))+', now '+s.now,...(x.about?.lines||[]).map(l=>l+': '+x.name),d.who&&'For '+d.who+': '+p.name,'New from '+x.name+': '+p.name,...headlines(d)].filter(l=>l&&l.length<=90&&l!==d.headline);
 return [say_p('Headlines for an ad or a post. '+(s?'One uses your sale, because it is running now.':'None of them uses urgency, because your project has no sale or end date.')),{t:'copy',title:'Promotional headline',edit:true,options:adviceTurn([...new Set(all)],x.turn,Math.min(5,all.length))},say_p('To use one on the page and in every ad, make it the headline:'),draftOf('headline','Headline',[...new Set(all)].slice(0,5)),say_acts({do:'tab',at:'ads',label:'See the ads'})]
 },
 announce(x){
 if(!x.d||!x.d.item)return adviceNoGoods(x);
 const d=x.d,p=x.list[x.asked.product],texts=copy(d),mail=texts.find(t=>t[0]==='Launch email')?.[1],one=p&&['New at '+x.name+': '+p.name+'.',p.description,[priceOf(d,p,x.asked.product)+'.',orderLine(d)].join(' ')].filter(Boolean).join('\n\n');
 return [say_p(p?'An announcement for “'+p.name+'”, from its own description:':'An announcement for your shop, as an email. Every fact in it comes from your project.'),{t:'copy',title:p?'Announcement':'Launch email',edit:true,options:[one,mail,texts[0][1]].filter(Boolean),rows:9},say_list(['Send it to people who asked to hear from you.','Put the one thing you want them to do at the end.','Read it aloud once before you send it.'],'Before you send it'),!hasPrice(d)&&say_note('Your main product has no price, so the text says “Price on request”.')]
 },
 campaign(x){
 const d=x.d,k=x.about,main=x.list[0]?.name||'your main product',group=x.d&&groupsOf(x.list)[0];
 return [say_p('A small campaign in three parts'+(d?' for '+x.name:'')+(k?', shaped for '+k.noun:'')+'. Move the days to suit you.'),{t:'phases',items:[
 {name:'The week before',list:['Tell people who already know you, one by one.','Show how “'+main+'” is made or chosen, without selling it yet.',k?k.promote[0]:'Ask three people to look at the page and tell you what is unclear.']},
 {name:'Opening day',list:['Post “'+(d?.headline||'your headline')+'” with your main picture and the link.','Answer every message the same day.',d&&!canOrder(d)?'First add a way to order. There is none yet.':'Order something yourself, to be sure it works.']},
 {name:'The week after',list:['Show '+(group?'the collection “'+group+'”':x.list[1]?'“'+x.list[1].name+'”':'one detail people asked about')+'.',k?k.promote[1]:'Ask one local business whether you may leave a card.','Thank the first buyers, and ask what almost stopped them.']}]},k&&say_note(k.promote[2]),d&&say_acts({do:'tab',at:'plan',label:'Open launch week'},goAsk('week'),goAsk('announce'))]
 },
 week(x){
 if(!x.d||!x.d.item)return adviceNoGoods(x);
 return [say_p('Seven days for '+x.name+', one post a day. It is the same plan as your launch week, so the pictures, videos and calendar file are already there.'),{t:'week',items:weekPlan(x.d).map((p,i)=>({name:p.name,text:p.text,day:i+1}))},x.about&&say_list(x.about.promote,'Beside the posts'),say_acts({do:'tab',at:'plan',label:'Open launch week'})]
 },
 promote(x){
 const k=x.about;
 return [say_p(k?'Practical places to start with '+k.noun+(x.d?.who?', for '+x.d.who:'')+':':'Practical places to start:'),{t:'list',title:'',number:true,items:k?k.promote:adviceRules.marketing},k&&say_list([adviceRules.marketing[x.turn%3],'What usually convinces people here is '+x.form.proof+'.'],'Worth knowing'),x.d&&!siteLink(x.d)&&say_note('Your page needs to be online first, so that people have somewhere to go. Then add its address, and printed codes lead there.'),x.d&&say_acts(goAsk('posts'),goAsk('week'),{do:'tab',at:'ads',label:'Print cards and codes'})]
 },
 media(){return [say_p('Launchpress draws them from your page, in the same colors, type and photos.'),say_list(['Ads: four sizes, each in several layouts. Save one, or all of them in the ZIP.','Promo: a short video with its own music. Pick 6, 9 or 15 seconds and save it.','Launch week: a picture and a video for each of seven days.','Print: cards, price signs and codes, under the ads.']),say_acts({do:'tab',at:'ads',label:'See the ads'},{do:'tab',at:'motion',label:'Watch the promo'},{do:'tab',at:'plan',label:'Open launch week'})]},

 ready(x){
 const s=x.r.score,block=x.r.missing.filter(m=>['launch.order','products.product','products.prices','business.name','products.own'].includes(m.id)),borrowed=adviceBorrowed(x);
 return [say_p(x.example?'As an example it is not meant to open. The same check on your own shop would read like this:':block.length||borrowed?'Not yet. '+capital(adviceCount(block.length+(borrowed?1:0),'thing'))+' would stop or mislead a buyer.':s===100?'Yes. Everything on the list is done.':s>=80?'Nearly. A buyer could find their way, and a few things would make it stronger.':'It could open, but it would feel unfinished.'),{t:'score'},borrowed&&say_note(borrowed),block.length>0&&{t:'todo',items:block.map(m=>adviceTask(x,m))},!block.length&&x.r.next.length>0&&{t:'todo',items:x.r.next.slice(0,3).map(m=>adviceTask(x,m))},say_note('The score counts what is filled in. It does not predict sales, and I cannot see whether your page is online.'),!x.r.next.length&&say_acts({do:'export',label:'Export launch kit'},goAsk('online'))]
 },
 next(x){
 const [first,...rest]=x.r.next,borrowed=adviceBorrowed(x);
 if(!first)return [say_p('The list is done. Download your page, put it online and tell the first people.'),say_acts({do:'export',label:'Export launch kit'},goAsk('online'),goAsk('campaign'))];
 return [borrowed&&say_note(borrowed),say_p('Next: '+lowerFirst(first.label)+'. '+(adviceWhy[first.id]||'')+' It adds '+first.points+(first.points===1?' point.':' points.')),say_acts(adviceGo(x,first)),rest.length>0&&say_h('Then'),rest.length>0&&{t:'todo',items:rest.slice(0,3).map(m=>adviceTask(x,m))}]
 },
 low(x){
 const s=x.r.score,worst=[...x.r.groups].filter(g=>g.missing.length).sort((a,b)=>(b.weight-b.earned)-(a.weight-a.earned));
 return [say_p(s===100?'It is not low. You have all 100 points.':'You have '+s+' of 100 points. '+(worst[0]?'Most of the rest is in '+worst[0].name.toLowerCase()+', with '+(worst[0].weight-worst[0].earned)+' points open.':'')),{t:'score'},worst.length>0&&say_p('The quickest way up:'),worst.length>0&&{t:'todo',items:x.r.next.slice(0,4).map(m=>adviceTask(x,m))},say_note('Points are all or nothing for each item, and the same page always gets the same score. Sample names and photos do not count as yours.')]
 },
 checklist(x){return [say_p(x.r.done.length+' of '+(x.r.done.length+x.r.missing.length)+' done. '+(x.r.next.length?'Still open, most important first: '+x.r.next.slice(0,3).map(m=>lowerFirst(m.label).replace(/,.*/,'')).join(', ').replace(/\d+/g,'')+(x.r.next.length>3?' and more, listed below':'')+'.':'Nothing is left to do.')+' Finished items tick themselves off.'),{t:'checklist'},say_acts(x.r.next[0]&&adviceGo(x,x.r.next[0]),!x.r.next.length&&{do:'export',label:'Export launch kit'})]},
 export(x){
 const bad=x.d?missing(x.d):[];
 return [say_p('Download gives you a ZIP with the page, all ads, an animated promo and words for posts. Or take just the page, one file that works offline.'),{t:'list',title:'',number:true,items:['Press Download at the top of the editor.','Choose “Everything” or “Just the page”.','Open index.html and test the order button.','Upload it to a web host.']},bad.length>0&&say_note('Before that works: '+lowerFirst(bad[0][2])+'.'),x.d&&!canOrder(x.d)&&!bad.length&&say_note('There is no way to order yet, so the page would say that orders open soon.'),x.d?say_acts({do:'export',label:'Export launch kit'},goAsk('online')):say_acts({do:'start',label:'Start My Launch'})]
 },
 online(x){return [say_p(adviceFacts.online),{t:'list',title:'',number:true,items:['Download the kit and unzip it.','Sign in to any web host that accepts HTML files. Many have a free plan.','Upload index.html and preview.png together.','Open the link on your phone and order something from yourself.','Paste the address into Launchpress, so printed codes and ready-made words lead there.']},say_note('Your own domain is set up at the host, not here.'),x.d&&say_acts({do:'export',label:'Export launch kit'},goField('site','Add the page address'))]},
 policies(x){
 const s=x.sells,d=x.d,tips={physical:['Where you send to, and how long it usually takes.','What delivery costs, or that you work it out by email.','What happens when something arrives broken.'],digital:['How the file arrives, and how soon.','Which formats it comes in.','What you do when it does not open.'],services:['Where it takes place.','How to move or cancel an appointment.','What happens when you are ill.'],mix:['Which products are files and which are sent.','How soon each kind arrives.','What happens when something is wrong.']}[s];
 return [say_p(d?(d.delivery?'Delivery now says: “'+d.delivery+'” ':'You do not explain delivery yet. ')+(d.policy?'Refunds now say: “'+d.policy+'”':'You have no refund policy yet.'):'Buyers want to know how it arrives and what happens if it does not suit them.'),say_list(tips,'For '+x.form.name+', say'),d&&draftOf('delivery','How they receive it',deliveryIdeas[s].filter(i=>i!==d.delivery),{rows:2,note:'Change it to what you really do.'}),d&&draftOf('policy','Refund policy',policyIdeas[s].filter(i=>i!==d.policy),{rows:2,note:'Promise only what you will keep.'}),say_note('Many places give buyers rights you cannot shorten. '+adviceFacts.law)]
 },

 tour(x){return [say_p('Launchpress turns an idea into a storefront page, with ads, a promo video and a launch week that match it.'),{t:'list',title:'',number:true,items:['Describe your business, or type one sentence.','Pick a style and make it yours.','Add products with photos, prices and choices.','Fill in ordering, delivery and refunds.','Check your readiness, download, and put the page online.']},say_note(adviceFacts.online+' '+adviceFacts.money+' You can build a whole page without an account.'),say_acts(x.d?{do:'resume',label:'Resume My Launch'}:{do:'start',label:'Start My Launch'},{do:'examples',label:'Explore example storefronts'})]},
 examples(){return [say_p('Three fictional shops, each made with Launchpress. Look through them, or copy one as a starting point. Ask me the same question inside each and compare the answers.'),{t:'shops'},say_acts({do:'examples',label:'Explore example storefronts'})]},
 abilities(){return [say_p('I read your open project, answer questions about it and about starting a small business, work out prices and profit, and write drafts you can edit. Some questions about your project:'),{t:'topics'},say_note(adviceFacts.self)]},
 ai(){return [say_p(adviceFacts.self),say_note(adviceFacts.privacy)]},
 privacy(){return [say_p(adviceFacts.privacy),say_list(['Your projects are saved in this browser.','They go to the private cloud only when you sign in and save there yourself.','Orders, customers and private files never appear on your page, in ads or in my answers.'])]},
 cloud(){return [say_p('Your work is saved in this browser as you go. Two copies protect it:'),say_list(['“Back up everything” makes a file with all pages and photos. It also holds order records, so keep it private.','The private cloud keeps a copy in your account, for your other devices. It is optional.']),say_acts({do:'backup',label:'Back up everything'},{do:'cloud',label:'Open private cloud'})]},

 forecast(x){return [say_p(adviceFacts.numbers),say_p('What you can do is work out what you need:'),say_list(['Set a monthly goal and your real costs in the planner. It shows how many sales that takes.','Ask ten people who fit your audience. Whether they order says more than whether they like it.']),x.d&&say_acts({do:'tab',at:'plan',label:'Open the planner'}),x.d&&say_note('Only you can see the planner. I do not read your orders.')]},
 rivals(x){return [say_p('I cannot look anything up, so I know nothing about your competitors.'),say_list(['Search the way a buyer would, and open the first five shops.','Write down price, delivery time and the first sentence of each.','Look for the question none of them answers. Answer it on your page.'],'You can do it in an hour'),say_acts(goAsk('different'),x.d&&goAsk('homepage'))]},
 legal(){return [say_p(adviceFacts.law),say_list(['Do I have to register, and when?','Which taxes apply to what I sell?','Which refund rights do my buyers have?','Which labels, tests or insurance does my product need?'],'Questions to bring'),say_acts(goAsk('policies'))]},
 payments(x){return [say_p(adviceFacts.money),say_list(['Checkout link: make a payment page with a provider of your choice and paste its public link. Its price has to match.','Email: buyers send an order and you agree on payment.'],'Two ways'),say_note('Never paste keys or card details into a project.'),x.d&&say_acts(goField('pay','Add a checkout link'),goField('email','Add an order email'))]},
 undo(x){return [say_p('Undo and Redo are at the top of the editor, for the changes since you opened it. A change you apply from here is one step.'),say_p('“Delete this page” is under More, the three dots at the top. It removes the whole page with its orders, so back up first.'),x.d&&say_acts({do:'backup',label:'Back up everything'})]},
 secrets(){return [say_p('I cannot see passwords, passkeys, backup codes or keys, and I will never ask for them. Accounts here use a passkey: your fingerprint, face or screen lock.'),say_p('If you lost your device, use one of your backup codes in the account window. Nobody can recover an account without a passkey or a code.')]},
 hello(x){return [say_p('Hello. '+(x.d?adviceStanding(x):'What would you like to start?'))]},
 thanks(x){return [say_p('You are welcome.'+(x.r?.next[0]?' When you are ready, the next thing is: '+lowerFirst(x.r.next[0].label)+'.':''))]}
};
// Prices as the page counts them. A price that comes back, is a range or is in another currency has no amount.
const adviceMoney=(x,v)=>amountText(Math.round(v*100)/100,x.d.currency);
const adviceAmount=(x,i)=>i?offers(x.d)[i-1]?.amount??null:hasPrice(x.d)&&isOnce(x.d)&&countable(x.d.unit)?+(onSale(x.d)?x.d.sale:x.d.price):null;
const advicePrice=(x,p)=>{const i=x.list.indexOf(p),en={...x.d,language:'en'};return (i?offers(en)[i-1]?.price:hasPrice(en)&&cost(en))||'No price yet'};
const adviceSaleNote=x=>'That is the sale price'+(x.d.saleEnds?', until '+x.d.saleEnds:'')+'. The normal price is '+adviceMoney(x,+x.d.price)+'.';
// The closest everyday name for a color, with its code.
function adviceDye(hex){
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=rgb(hex);let best='',least=1e9;
 for(const [name,h] of Object.entries(dyes)){const b=rgb(h),m=(a[0]+b[0])/2,far=(2+m/256)*(a[0]-b[0])**2+4*(a[1]-b[1])**2+(2+(255-m)/256)*(a[2]-b[2])**2;if(far<least){least=far;best=name}}
 return best+' ('+hex+')'
}
// Questions that make no sense without a project.
const adviceNeeds=new Set(['cost','sells','mycolors','earn','mainphoto','tryorder','basics','brand','catalog','undescribed','unpictured','describe','product','collections','gaps','store','featured','ready','next','low','checklist']);
const adviceHoles=(p,x)=>[!goodPrice(p.price)&&!p.priceText&&'a price',!p.description&&'a description',x.dark.includes(p)&&'a photo'].filter(Boolean);
const adviceNoGoods=x=>[say_p(x.d?'There are no products in this project yet, so there is nothing to work with. One is enough to start.':'You have no project yet.'),say_acts(x.d?{do:'add',label:'Add a product'}:{do:'start',label:'Start My Launch'})];
const advicePalette=(d,scheme,name)=>{const l=look({...d,scheme,accentB:name==='Yours now'?d.accentB:''});return {name,scheme,colors:[l.bg,l.ink,l.accent,l.soft,l.pop],head:l.design.head,weight:l.design.weight}};
const adviceBrandCard=x=>({...advicePalette(x.d,x.d.scheme,'Yours now'),t:'brand',name:x.name,line:x.d.headline});
// A description from facts the seller gave. What is not known stays in brackets, and brackets cannot be applied.
function adviceDescribe(x,p){
 const facts=linesOf(p.facts).filter(f=>!/^sample:/i.test(f)),picks=linesOf(p.choices).map(c=>{const [k,v='']=c.split(/:\s*/);return 'Choose '+lowerFirst(k)+': '+listOf(v.replace(/\s\+\d[\d.]*/g,'')).join(', ')}),inside=listOf(p.included).slice(0,3),ask=x.about?.facts||['size','material','who it is for'];
 const known=[facts.length&&capital(facts.slice(0,3).map(lowerFirst).join(', '))+'.',!facts.length&&inside.length&&'Includes '+sentence(inside)+'.',picks[0]&&picks[0]+'.'].filter(Boolean),room=descriptionRoom,own=p.description&&adviceStop(p.description.trim());
 const bare='['+capital(ask[0])+'.] ['+capital(ask[1])+'.]',options=[own&&own+' '+(known.join(' ')||bare),own&&known.length>0&&known.join(' ')+' '+own,!own&&known.length>0&&p.name+'. '+known.join(' '),!own&&'['+'What it is, and who it suits.] '+(known.join(' ')||bare)].filter(Boolean).map(s=>s.length>room?s.slice(0,room).replace(/[.,;]?\s+\S*$/,'')+'.':s);
 return [{t:'draft',id:'describe-'+p.name,label:'Description of '+p.name,options:[...new Set(options)],apply:{product:p.name},rows:4,at:x.list.indexOf(p),note:!known.length?'Your project has no facts about it, so I left brackets where only you know the answer.':''},say_list([x.about?'Buyers of '+x.about.noun+' look for: '+x.about.facts.join(', ')+'.':'',adviceRules.describe[x.turn%3]],'Worth knowing')]
}
// Sorts products by words in their names: files, services and gifts apart, and the rest by the kind's own names.
function adviceGroups(x,list){
 const names=x.about?.groups||['Best place to start','For regulars','Gifts'],rule=[[/\b(bundle|set|box|pack of|gift|trio|pair)\b/i,names.find(n=>/gift|bundle/i.test(n))||'Sets and gifts'],[/\b(plan|planner|guide|template|songbook)\b/i,names.find(n=>/plan|keep|download/i.test(n))||'Guides'],[/\b(tent|hammock|lantern|stove|table|bowl|plate|pillar|cushion)\b/i,names.find(n=>/camp|table/i.test(n))||names[1]]],out=new Map();
 for(const p of list){const g=p.kind==='service'?'Services':rule.find(([r])=>r.test(p.name))?.[1]||names[0];out.set(g,[...(out.get(g)||[]),p.name])}
 return [...out].map(([name,list])=>({name,list}))
}

// The whole engine: a question, the project and where it was asked. `last` is the key and turn of the answer before.
function advise(text,d,more={}){
 const parts=more.key||!d?[]:adviceParts(text,products(d));if(parts.length<2)return adviseOne(text,d,more);
 // Each part is answered with its first blocks, under its own words. The rest of an answer is one question away.
 const all=parts.map(p=>[p,adviseOne(p.text,d,{...more,key:p.key,product:p.product,said:p.text,last:null})]);
 return {...all[0][1],key:all[0][1].key,blocks:[...all.flatMap(([p,a])=>[say_h(capital(p.text)+'?'),...a.blocks.filter(b=>['p','goods','todo','found','brand','acts'].includes(b.t)).slice(0,3)])],chips:[...new Set(all.flatMap(([,a])=>a.chips))].filter(k=>!all.some(([,a])=>a.key===k)).slice(0,4)}
}
// "How much is it, and how do I change my picture?" is two questions. Only parts that are understood by themselves count.
function adviceParts(text,list){
 const cut=String(text||'').split(/[?!;]+\s*|\.\s+|,?\s+(?:and|also|plus)\s+(?=(?:also\s+)?(?:how|what|which|who|where|when|is|are|do|does|can|should|list|show)\b)/i).map(s=>s.trim().replace(/^(?:and|also|plus|then)\s+/i,'').replace(/[.,]+$/,'')).filter(s=>adviceSplit(s).length>1).slice(0,4);
 if(cut.length<2)return [];let was=-1;const out=[];
 for(const s of cut){
 const line=adviceSplit(s).join(' ');let h=adviceUnderstand(s,list);const named=adviceProduct(s,list).at;
 // "it" is the product of the part before.
 if(named<0&&was>=0&&/\b(?:it|that|this|one)\b/.test(line)&&h.product<0&&['cost','earn','describe','product'].includes(h.key))h={...h,product:was};
 if(named>=0)was=named;if(h.sure>=.6&&h.key&&!['more','why','hello','thanks'].includes(h.key)&&!out.some(o=>o.key===h.key&&o.product===h.product))out.push({text:s,key:h.key,product:h.product})
 }
 return out.slice(0,3)
}
// Answers were first written for shops. For a page about work they say services, clients and page. Quoted words and drafts stay as they are.
const workWords=[[/\bA photo of a product\b/g,'A photo of your work'],[/\bproducts and services\b/g,'services'],[/\bproduct photos?\b/g,m=>m.endsWith('s')?'photos of your work':'photo of your work'],[/\bproduct catalog\b/g,'list of services'],[/\bstorefronts?\b/g,m=>m.endsWith('s')?'pages':'page'],[/\bStorefront\b/g,'Page'],[/\b(your|Your|the|The|a|A) shop\b/g,'$1 page'],[/\bproducts\b/g,'services'],[/\bProducts\b/g,'Services'],[/\bproduct\b/g,'service'],[/\bProduct\b/g,'Service'],[/\bbuyers\b/g,'clients'],[/\bBuyers\b/g,'Clients'],[/\bbuyer\b/g,'client'],[/\bBuyer\b/g,'Client'],[/\bway to order\b/g,'way to reach you'],[/\bshoppers\b/g,'visitors']];
const forWork=text=>String(text).split(/(“[^”]*”|‘[^’]*’)/).map((s,i)=>i%2?s:workWords.reduce((t,[rule,to])=>t.replace(rule,to),s)).join('');
function inWorkWords(a,d){
 if(!d||!sellsWork(d))return a;const each=o=>typeof o==='string'?forWork(o):o&&typeof o==='object'?{...o,...Object.fromEntries(['text','why','label','title','note'].filter(k=>typeof o[k]==='string').map(k=>[k,forWork(o[k])])),...(o.act&&typeof o.act==='object'?{act:each(o.act)}:{}),...(o.go&&typeof o.go==='object'?{go:each(o.go)}:{})}:o;
 return {...a,blocks:a.blocks.map(b=>['draft','copy'].includes(b.t)?b:{...each(b),...(Array.isArray(b.items)?{items:b.items.map(each)}:{})})}
}
const adviseOne=(text,d,more)=>inWorkWords(adviseShop(text,d,more),d);
function adviseShop(text,d,{said='',place='home',example='',last=null,key='',product=-1,kind='',turn:from}={}){
 const list=d?products(d):[],heard=key?{key,sure:1,product,kind,near:[]}:adviceUnderstand(text,list);
 let turn=from||0;
 if(heard.key==='more'){if(last&&adviceAnswers[last.key]){heard.key=last.key;heard.product=last.key==='describe'?-1:last.product;heard.kind=last.kind;turn=last.turn+1}else heard.key='abilities'}
 else if(heard.key==='why')heard.key=d?'low':'abilities';
 else if(last&&last.key===heard.key&&heard.product===last.product)turn=last.turn+1;
 if(heard.key==='cost'&&heard.product<0&&last?.product>=0&&/\b(?:it|that|this)\b/.test(adviceSplit(text).join(' ')))heard.product=last.product;
 const x=adviceContext(d,{place,example,asked:{...heard,text:said||(key?'':text)},turn}),out={key:heard.key,turn,product:heard.product,kind:heard.kind,sure:heard.sure};
 if(!heard.key){
 const near=heard.near.length?heard.near:x.d?['next','store','promote']:['begin','tour','examples'];
 return {...out,key:'',blocks:[say_p('I do not have an answer for that. I know Launchpress and the basics of starting a small shop, and I would rather say so than guess.'),say_p(heard.near.length?'Did you mean one of these?':'I can help with these:')],chips:[...near,'abilities']}
 }
 if(!d&&adviceNeeds.has(heard.key))return {...out,blocks:[say_p('That needs a project to look at, and you have none yet. Start one, or open an example and ask me there.'),say_acts({do:'start',label:'Start My Launch'},{do:'examples',label:'Explore example storefronts'})],chips:['begin','examples','abilities']};
 const go={cost:['options','earn','pricing'],sells:['cost','catalog','unpictured'],mycolors:['colors','theme','brand'],earn:['cost','forecast','promote'],mainphoto:['photos','unpictured','homepage'],tryorder:['action','online','ready'],begin:['audience','different','tour'],audience:['concept','promote','posts'],concept:['different','audience','tagline'],different:['tagline','posts','concept'],basics:['audience','story','next'],pricing:['options','featured','forecast'],brand:['tagline','colors','theme'],tagline:['headline','story','brand'],colors:['theme','brand','store'],story:['tagline','concept','store'],theme:['colors','voice','brand'],voice:['tagline','story','theme'],catalog:['undescribed','unpictured','collections'],undescribed:['describe','photos','catalog'],unpictured:['photos','undescribed','catalog'],describe:['photos','seo','undescribed'],collections:['featured','catalog','options'],options:['pricing','describe','catalog'],gaps:['describe','photos','next'],photos:['unpictured','describe','homepage'],store:['homepage','action','questions'],homepage:['tagline','action','featured'],action:['payments','policies','store'],featured:['collections','homepage','posts'],seo:['homepage','describe','online'],questions:['policies','store','describe'],posts:['week','headline','announce'],headline:['posts','announce','tagline'],announce:['posts','campaign','week'],campaign:['week','promote','announce'],week:['posts','campaign','media'],promote:['posts','campaign','seo'],ready:['next','checklist','export'],next:['checklist','low','store'],low:['next','checklist','ready'],checklist:['next','export','ready'],export:['online','ready','campaign'],online:['seo','promote','export'],policies:['questions','legal','store'],product:['describe','photos','featured']}[heard.key]||(x.d?['next','store','posts']:['begin','tour','examples']);
 return {...out,blocks:adviceAnswers[heard.key](x).filter(Boolean).filter(b=>!(b.items&&!b.items.length)),chips:go.filter(k=>x.d||!adviceNeeds.has(k))}
}
