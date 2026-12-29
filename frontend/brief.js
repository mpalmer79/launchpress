// From what Launchpress understood to a page: the fields a brief fills in, and what a page with a brief does differently.
// A project without `brief` is untouched by everything here and keeps its exact page. The brief holds only what the other fields
// cannot: the kind of website, its main button, and the trade behind each activity. Names, prices and words live in their own fields.
let briefText='',briefNow=null;
function readBrief(text){
 let b;try{b=JSON.parse(text)}catch{return null}
 const word=(v,most=60)=>v===undefined||typeof v==='string'&&v.length<=most;
 return b&&typeof b==='object'&&!Array.isArray(b)&&Object.hasOwn(siteKinds,b.kind)&&Object.hasOwn(pageActions,b.action)&&word(b.plan,10)&&word(b.person)&&Array.isArray(b.acts)&&b.acts.length<=mostProducts&&b.acts.every(a=>a&&typeof a==='object'&&typeof a.n==='string'&&a.n.length<=130&&word(a.r)&&word(a.b)&&word(a.k,20)&&word(a.o,130)&&(!a.k||Boolean(kindArt[a.k]))&&(!a.r||Boolean(tradeOf(a.r))))?b:null
}
function briefOf(d){
 if(!d.brief||!designs[d.template])return null;
 if(d.brief!==briefText){briefText=d.brief;briefNow=readBrief(d.brief)}return briefNow
}
// What a project is about, for anyone who asks: from its brief, else from its products and first sentence.
const actNamed=(d,name)=>{const own=briefOf(d)?.acts.find(a=>sameName(a.n,name||''));if(own)return own;const t=tradeIn(String(name||''));return {n:name||'',r:t?.trade.id||'',k:t?.trade.art||''}};
const isGoods=(d,name)=>{const k=(readCatalog(d.catalog)||[]).find(x=>sameName(x.n,name||''))?.k;return k?k!=='service':d.sells!=='services'};
// The word lists of design.js are wide: a quilt is not a shirt and furniture is not a house.
const loose=(s,k)=>k==='shirt'&&!/shirt|cloth|dress|hood|sweat|apparel|wear|jacket|uniform/i.test(s)||k==='home'&&!/\b(?:home|house|decor)/i.test(s);
const oldKind=s=>s.replace(/\bproducts$/i,'')&&(/\b(e-?books?|workbooks?|cookbooks?|zines?|novels?)\b/i.test(s)&&kinds.find(k=>k[0]==='book')||kinds.find(k=>!k[6]&&k[1].test(s)));
// The drawing of one activity. A thing is drawn by what it is called and a service by its trade. Neither borrows a wrong one.
function briefKind(d){
 if(!briefOf(d))return undefined;
 const name=d.item||'',a=actNamed(d,name),word=isGoods(d,name)&&!a.b&&!a.k&&oldKind(name);
 return kinds.find(k=>k[0]===a.k)||(word&&!loose(name,word[0])?word:undefined)
}
const offerNames=d=>[d.item,...offers(d).map(o=>o.name)].filter(Boolean);
// Two drawings when a page is about two kinds of work, so neither of them stands for the other.
function pairKinds(d){
 if(!briefOf(d)||d.artKind!=='auto')return [];
 const all=[...new Set(offerNames(d).map(n=>briefKind({...d,item:n})?.[0]))].filter(Boolean);return all.length>1?all.slice(0,2):[]
}
const pairArt=(two,o)=>'<g transform="translate(-128 96) scale(.6)">'+kindArt[two[0]](o)+'</g><g transform="translate(138 96) scale(.6)">'+kindArt[two[1]](o)+'</g>';
// Names of companies keep their capitals in the middle of a line.
const soften=s=>/^\S+\s\p{Lu}\p{Ll}/u.test(s)||/\p{Ll}\p{Lu}/u.test(s)?s:lowerFirst(s.replace(/^(?:Half|One|Two|Hand|Full|Part|High|Low|Small|Large|Self|Pre|Post|Home|Eco|Deep|Move|Custom|After)-(?=[a-z])/,x=>x.toLowerCase())),listLine=list=>list.length<2?list.join(''):list.slice(0,-1).map((x,i)=>i?soften(x):x).join(', ')+' and '+soften(list.at(-1));
// "Home organizing, piano lessons and three more". Names keep the seller's words.
const namesLine=(list,most=3)=>list.length>most+1?list.slice(0,most).map((x,i)=>i?soften(x):x).join(', ')+' and more':capital(listLine(list));
const forLine=who=>/^(?:my|our)\b/i.test(who)?'':who;
// Headline ideas from the activities, the person and the people it is for. The first one leads the page.
function briefLines(d){
 const b=briefOf(d),names=offerNames(d),acts=names.map(n=>actNamed(d,n)),trades1=[...new Set(acts.map(a=>a.r).filter(Boolean))],t=trades1.length===1&&acts.every(a=>a.r)?tradeOf(trades1[0]):null,brand=(d.brand||'').trim(),roles=[...new Set(acts.map(a=>a.o).filter(Boolean))],area=d.area||'',who=forLine(d.who||'');
 if(!names.length)return [brand&&'Meet '+brand+'.'].filter(Boolean);
 const list=namesLine(names)+'.',me=b.person&&(brand===b.person||b.plan==='personal')?'Hi, I’m '+b.person+'.':'',goods=names.every(n=>isGoods(d,n)),advises=acts.some(a=>/consultant|advis[eo]r/i.test(a.o||''))&&t?.action!=='consult',title=t&&!advises&&(!goods||['make','grow'].includes(t.family)||t.id==='author')?t.title:'';
 return [...new Set([b.plan==='personal'||b.kind==='personal'?me:'',title,names.length>1?list:'',me,names.length===1&&who?names[0]+' for '+who+'.':'',names.length===1&&area?names[0]+' in '+area+'.':'',brand&&!me?'Meet '+brand+'.':'',roles.length===1&&area?capital(roles[0])+' in '+area+'.':'',names.length===1?names[0]+'.':'',area&&who?'For '+who+' in '+area+'.':''])].filter(s=>s&&s.length<=90)
}
// One line that says who this is, from the roles the seller named, where and for whom.
function briefSub(b,names,about){
 const tail=(b.area?' in '+b.area:'')+(forLine(b.who)?' for '+b.who:''),roles=[...new Set(b.acts.map(a=>a.role||'').filter(Boolean))],list=b.acts.length&&b.acts.every(a=>a.role)?roles:names;
 if(b.acts.length===1&&!tail&&about)return about;
 const line=capital(listLine(list.map(x=>x.replace(/^(?:self[- ]employed)\s+/i,''))))+tail+'.';return line.length<=220?line:namesLine(names)+'.'
}
const closings={contact:'Let’s talk.',consult:'Let’s talk about your plans.',appointment:'Find a time that suits you.',session:'Ready when you are.',lesson:'Curious? Ask about lessons.',quote:'Tell me about the job.',shop:'See something you like?',portfolio:'Have a project in mind?',visit:'Come by.',event:'Will you be there?',give:'Be part of it.',join:'Come and join.',learn:'Want to know more?'};
// The three steps after the main button. They say what happens between two people and promise no booking or payment on the page.
const actionSteps={
 contact:['Get in touch','Ask your questions','Decide what happens next'],consult:['Say what you need','Talk it through','Agree on the next step'],appointment:['Ask for a time','Agree on a day','Meet'],session:['Say what you are after','Agree on a time','Start'],lesson:['Ask about lessons','Agree on a time','Start learning'],quote:['Describe the job','Get a quote','Agree on a day'],portfolio:['Share your idea','Talk about scope and dates','Start the project']};
const linkOf=(d,action)=>tell(d,pageActions[action][0]);
// Every field for a new project. Nothing here is a claim: what the seller did not say is left out or stays a neutral line to edit.
function briefFields(b,base={}){
 const acts=b.acts,names=acts.map(a=>a.name),lead=acts[0],t=tradeOf(acts.find(a=>!['physical','digital'].includes(a.type))?.trade||lead?.trade),goods=a=>['physical','digital'].includes(a.type),services=acts.filter(a=>!goods(a)),
 same=a=>acts.filter(x=>x.trade&&x.trade===a.trade).length>1,about=a=>a.text||a.about||(!goods(a)&&!same(a)&&!(/consultant|advis[eo]r/i.test(a.role||'')&&tradeOf(a.trade)?.action!=='consult')&&tradeOf(a.trade)?.about)||'',
 priceTail=a=>a.price?': $'+a.price+(a.unit?' '+a.unit:'')+(a.term==='Monthly'?' per month':a.term==='Yearly'?' per year':''):'',
 cats=[...new Set(acts.map(actCategory).filter(Boolean))],shop=b.kind==='shop'&&acts.every(goods),look=t||null,label=pageActions[b.action][0];
 const d={...base,template:look?.template||'Atelier',scheme:look?.scheme||'Slate',brand:b.name||b.person||'',item:names[0]||'',who:b.who||'',area:b.area||'',phone:b.phone||'',email:b.email||'',pay:b.pay||'',currency:b.currency||'USD',
 price:lead?.price||'',unit:lead?.unit||'',term:lead?.term||'One time',others:acts.slice(1).map(a=>a.name+priceTail(a)).join('\n'),
 features:[...b.features,...b.facts].join('\n'),about:b.about||'',aboutName:b.about?b.person||'':'',callout:label,closing:closings[b.action],
 sells:!acts.length?'':services.length&&services.length<acts.length?'mix':services.length?'services':acts.every(a=>a.type==='digital')?'digital':'physical',bizType:services.length?(b.kind==='lessons'?'creator':b.kind==='local'?'local':'service'):acts.length?'maker':'',category:cats.length===1?cats[0]:'',
 catalog:acts.length?JSON.stringify(acts.map(a=>({n:a.name,k:goods(a)?a.type:'service'}))):'',details:acts.map(a=>about(a)&&a.name+': '+about(a)).filter(Boolean).join('\n'),
 ...(b.social?.length?{social:b.social.join('\n')}:{}),music:'On',basket:shop?'On':'None',extras:'On',entry:'On',language:'en',artKind:'auto',media:'art',
 brief:JSON.stringify({v:1,kind:b.kind,action:b.action,...(b.plan==='personal'?{plan:b.plan}:{}),...(b.person?{person:b.person}:{}),acts:acts.map(a=>({n:a.name,...(a.trade?{r:a.trade}:{}),...(a.brand?{b:a.brand}:{}),...(actArt(a)?{k:actArt(a)}:{}),...(a.role?{o:a.role}:{})}))})};
 d.subhead=acts.length?briefSub(b,names,acts.length===1?about(lead):''):'';if(acts.length===1&&d.subhead===about(lead))d.details='';
 d.headline=briefLines(d)[0]||(b.name?'Meet '+b.name+'.':'');if(d.subhead.replace(/\W/g,'').toLowerCase()===d.headline.replace(/\W/g,'').toLowerCase())d.subhead='';
 return d
}
// A single thing to sell, said plainly, is what Launchpress always read well. Everything else goes through the brief.
const plainShop=(b,d)=>{
 const goods=a=>['physical','digital'].includes(a.type)&&!a.brand&&!a.role,lines=String(d.others||'').split('\n').filter(Boolean).length;
 if(!d.item||!b.acts.length||b.person||/\b(?:store|shop|boutique)$/i.test(d.item)||/^(?:i|we) /im.test(d.features||''))return false;
 if(b.acts.every(goods)&&b.acts.length===lines+1)return b.acts[0].sure>=.7&&(sameName(d.item,b.acts[0].name)||d.item.length<60&&!/\b(?:it|them|these|those|and i|and we|at)\b/i.test(d.item)&&!startsAction(d.item));
 // "Mugs for $24, plates for $18": a price list of things nobody would call work.
 return lines>0&&b.acts.length===lines+1&&b.acts.every(a=>!a.role&&!a.trade&&!a.brand&&!isServiceName(a.name))
};
// Corrections made in the questions step, on top of what was read.
function briefWith(b,to){
 const n={...b,...to,set:[...(b.set||[]),...Object.keys(to).filter(k=>['kind','action'].includes(k))]};
 if(to.acts)n.acts=to.acts.map(a=>{const was=b.acts.find(x=>sameName(x.name,a.name));if(was)return {...was,...a,sure:1};const read=activity(a.name,a.type==='service'?'offer':'sell',true)||{};return {role:'',trade:'',...read,name:a.name,type:a.type||read.type||'service',sure:1}});
 return settle(n)
}
// One project for each kind of work, when someone wants separate websites.
function briefParts(b){
 const groups=[];for(const a of b.acts){const key=groupOf(a),near=groups.find(g=>g.key===key||key==='goods'&&!a.brand&&g.acts.some(s=>!['physical','digital'].includes(s.type)&&goesWith(a,s)));if(near&&!a.brand)near.acts.push(a);else groups.push({key,acts:[a]})}
 return groups.map(g=>settle({...b,plan:'one',set:[],hint:'',kind:'general',acts:g.acts}))
}

// The page. Sections in the order that suits its purpose, and a main button that always leads somewhere.
const briefPlace=d=>offers(d).length||hasShelf(d)&&offers(d).length?'more':d.details?'more':'contact';
function briefCta(d,b){
 const goods=offerNames(d).map(n=>isGoods(d,n));if(briefPlace(d)==='contact')return 'Get in touch';
 return b.kind==='portfolio'&&frames(d).length>1?'See the work':b.kind==='cause'?'See what we do':b.kind==='event'?'See the details':b.kind==='food'&&!goods.includes(false)?'See the menu':goods.every(Boolean)?'See what’s for sale':goods.some(Boolean)?'See what I offer':b.kind==='lessons'?'See the lessons':'Explore services'
}
function shelfName(d,b){
 const goods=offerNames(d).map(n=>isGoods(d,n));return b.kind==='cause'?'What we do':b.kind==='event'?'The event':goods.every(Boolean)?'The shop':goods.some(Boolean)?'Services and products':b.kind==='lessons'?'Lessons':'Services'
}
const briefEyebrow=(d,b)=>offers(d).length?(b.person&&b.person!==d.brand?b.person:'')||(d.area?tell(d,'In {}',d.area):''):d.item;
const briefHow=(d,b)=>{
 const list=actionSteps[b.action];if(!list)return '';const paths=['M4 5h16v11H10l-5 4v-4H4z','M8 10h8M8 14h5M4 4h16v13H11l-5 4v-4H4z','M4 12l5 5L20 6'];
 return '<section class=how id=how><h2>'+tell(d,'How it starts')+'</h2><ol>'+list.map((x,i)=>'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[i]+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+tell(d,x)+'</b></li>').join('')+'</ol></section>'
};
const briefOrder=(d,b,p)=>{
 const calm=['Nocturne','Fieldbook'].includes(d.template);
 const order=b.kind==='portfolio'?['gallery','shelf','about','included','choices','say','benefits','how','faqs']:b.plan==='personal'||b.kind==='personal'?['about','shelf','gallery','included','choices','benefits','say','how','faqs']:b.kind==='shop'?['band','shelf','included','choices','gallery','order','benefits','say','about','how','faqs']:calm?['shelf','about','gallery','included','choices','benefits','say','how','faqs']:['shelf','included','choices','gallery','about','benefits','say','how','faqs'];
 // The order form is there for every kind of page once the seller switches it on, right after what it is about.
 if(!order.includes('order')&&basketItems(d).length)order.splice(order.indexOf('choices')+1,0,'order');
 return order.map(k=>p[k]||'').join('')
};
const phoneOK=v=>/^\+?[\d\s().-]{7,20}$/.test(String(v||'').trim())&&String(v).replace(/\D/g,'').length>=7,phoneLink=v=>'tel:'+String(v).replace(/(?!^\+)[^\d]/g,'');
const briefCss=l=>`.act .second{font-weight:600;text-underline-offset:6px}.shelf .group{font-size:clamp(21px,2vw,28px);margin:clamp(30px,4vw,56px) 0 18px}.shelf h2+.group{margin-top:0}.quote.long{font-size:clamp(18px,1.4vw,21px)!important;line-height:1.65!important;font-weight:400!important;letter-spacing:0!important;text-transform:none!important;max-width:38em}.about .portrait{width:min(100%,280px);aspect-ratio:4/5;object-fit:cover;border-radius:18px;margin:0 0 24px}.groups{display:grid;gap:clamp(20px,3vw,44px);grid-template-columns:var(--a) var(--b)}.groups>div{min-width:0}.also.shelf .groups .cards{grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))}@media(max-width:760px){.groups{grid-template-columns:minmax(0,1fr);gap:0}.also.shelf .groups .cards{grid-template-columns:repeat(2,minmax(0,1fr))}.also.shelf .groups .cards.words{grid-template-columns:minmax(0,1fr)}}.close .soonNote{margin-top:18px;opacity:.85}.shelf .words>li{border-top:1.5px solid ${mix(l.bg,l.ink,.3)};padding-top:20px}.also.shelf .cards.words{align-items:start;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}.also.shelf .cards.words>li>h3{font-size:clamp(21px,2vw,29px)}`;
