// The products of a shop as one list, for the launch guide. Nothing is stored twice: the first product is the main one, in the
// fields the editor always had, the others are the lines of "More for sale", and what is said about each of them is in "About each
// product" and "Collections", which catalog.js draws. `catalog` only adds the kind, what is included and whether it is featured.
const mostProducts=13,mostFeatured=3,othersRoom=1900,detailsRoom=5900,groupsRoom=1200,mostGroups=6,descriptionRoom=240,groupRoom=120,nameRoom=90;
const isKind=k=>productKinds.some(x=>x[0]===k);
// The saved notes, or [] when there are none or they cannot be read. Imports are checked with the same function.
function readCatalog(text){
 let list;try{list=JSON.parse(text||'[]')}catch{return null}
 const short=(v,most)=>v===undefined||typeof v==='string'&&v.length<=most;
 return Array.isArray(list)&&list.length<=mostProducts&&list.every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.n==='string'&&x.n.length<=130&&short(x.i,1200)&&(x.k===undefined||isKind(x.k)))?list:null
}
// "Choose size: S, L" in the line of a product and "Size: S, L" in a box of choices are the same thing.
const choiceText=rest=>rest.filter(isChoose).map(x=>x.replace(/^choose\s+(.)/i,(_,c)=>c.toUpperCase())).join('\n');
const plainWords=s=>String(s||'').replace(/\s*\|\s*/g,' / ').replace(/\s+/g,' ').trim(),linesOf=s=>String(s||'').split('\n').map(plainWords).filter(Boolean);
const tidyName=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,nameRoom);
const periodUnits={'per month':'Monthly','per year':'Yearly'};
function products(d){
 const lines=String(d.others||'').split('\n').filter(x=>x.trim()),rest=lines.flatMap(line=>{const o=offers({...d,others:line})[0];return o?[{...o,line}]:[]}).slice(0,mostProducts-1),names=[d.item,...rest.map(o=>o.name)],groups=collectionsOf(d,names.map(n=>n||'')),notes=readCatalog(d.catalog)||[];
 // A product renamed in the editor keeps its notes when it is still in the same place.
 const note=(name,i)=>notes.find(x=>sameName(x.n,name))||(notes[i]&&!names.some(n=>sameName(n||'',notes[i].n))?notes[i]:{}),kind=isService(d)?'service':kindForSells(d.sells);
 const more=(name,i)=>{const x=note(name,i),about=detailParts(d,name);return {description:about?.text||'',facts:(about?.rest||[]).filter(x=>x&&!isChoose(x)).join('\n'),group:groups.filter(g=>g.has[i]).map(g=>g.name).join(', '),kind:x.k||(i?d.sells==='services'&&besideService(d,name)||kindForSells(d.sells):kind),featured:Boolean(x.f),photo:shotOf(d,name),cut:isCut(d,shotOf(d,name))}};
 const lead=d.item?[{name:d.item,price:String(d.price??''),unit:Object.keys(periodUnits).find(k=>periodUnits[k]===d.term)||d.unit||'',url:d.pay||'',...more(d.item,0),included:d.features||'',choices:d.choices||choiceText(detailParts(d,d.item)?.rest||[])}]:[];
 return [...lead,...rest.map((o,i)=>{
 const text=o.line.replace(/https?:\/\/\S+/,'').trim(),plain=text.match(/^.*\S\s*[:,]\s*(\d{1,7}(?:\.\d{1,2})?)\s*((?:each|apiece|per \w+|a \w+)?)$/i),x=note(o.name,i+1);
 // A line written in a way the guide does not write itself, such as in another currency, is kept word for word until it is edited.
 return {name:o.name,price:plain?plain[1]:'',unit:plain?plain[2].toLowerCase():'',priceText:o.price,url:o.url.startsWith('https')?o.url:'',...more(o.name,i+1),included:x.i||'',choices:choiceText(detailParts(d,o.name)?.rest||[]),...(o.price&&!plain?{line:o.line}:{})}
 })]
}
// What is said about a product, as its line in "About each product". The main one keeps its choices in their own box.
function detailLine(p,main){const text=plainWords(p.description),rest=[...linesOf(p.facts),...(main?[]:linesOf(p.choices).map(x=>'Choose '+x[0].toLowerCase()+x.slice(1)))];return text||rest.length?p.name+': '+[text,...rest].join(' | ').trim():''}
const groupNames=text=>[...new Set(String(text||'').replace(/[:|]/g,' ').split(',').map(x=>x.replace(/\s+/g,' ').trim().slice(0,40)).filter(Boolean))];
const groupLines=list=>groupsOf(list).map(g=>g+': '+list.filter(p=>groupNames(p.group).some(x=>sameName(x,g))).map(p=>p.name).join(', '));
const productLine=p=>p.line||p.name+(p.price===''?'':': '+String(p.price).trim()+(p.unit?' '+p.unit:''))+(p.url?' '+p.url:'');
// What is wrong with a product, as [field, message]. An empty list means it can be saved.
function productIssues(d,p,others=[]){
 const out=[],name=tidyName(p.name);
 if(!name)out.push(['name','Give the product a name.']);
 else if(others.some(o=>sameName(o.name,name)))out.push(['name','You already have a product with this name.']);
 else if(['','7'].some(price=>{const back=offers({...d,others:productLine({name,price,unit:'',url:''})})[0];return !back||!sameName(back.name,name)||Boolean(back.price)!==Boolean(price)}))out.push(['name','Use a name without a price or web address in it.'])
 if(String(p.price).trim()!==''&&!goodPrice(p.price))out.push(['price',priceHelp]);
 if(p.url&&!safeURL(p.url))out.push(['url','The checkout link must start with https://']);
 const was=products(d).find(x=>sameName(x.name,name));
 if(String(p.description||'').trim().length>descriptionRoom&&p.description!==was?.description)out.push(['description','Keep the description under '+descriptionRoom+' characters.']);
 if(p.choices&&p.choices!==was?.choices){const lines=linesOf(p.choices);if(lines.length>3||lines.some(x=>choicesOf({...d,template:d.template==='Classic'?'Atelier':d.template||'Atelier',choices:x}).length!==1))out.push(['choices','Write up to three lines such as Size: Small, Large. Each needs a name, a colon and at least two choices.'])}
 return out
}
// Why a whole list cannot be saved, or ''.
function listIssue(list){
 if(list.length>mostProducts)return 'There is room for '+mostProducts+' products on one page.';
 if(list.slice(1).map(productLine).join('\n').length>othersRoom)return 'These names and links are too long to fit on one page. Shorten a few, or remove a product.';
 if(groupsOf(list).length>mostGroups)return 'There is room for '+mostGroups+' categories on one page.';
 if(list.map((p,i)=>detailLine(p,!i)).join('\n').length>detailsRoom||groupLines(list).join('\n').length>groupsRoom)return 'There is too much written about the products to fit on one page. Shorten a few descriptions.';
 return ''
}
// Fields that hold the whole list again. Everything else in the project stays as it was.
function writeProducts(d,list){
 const [lead,...rest]=list,before=products(d),was=before[0],out={};
 const same=lead&&was&&sameName(lead.name,was.name),term=periodUnits[lead?.unit]||'One time';
 Object.assign(out,{item:lead?.name||'',price:lead?String(lead.price):'',term,unit:term==='One time'?lead?.unit||'':'',others:rest.map(productLine).join('\n')});
 // What is included and the choices belong to the main product, so they move with it. A sale was set for one price only.
 out.features=lead?lead.included||'':'';out.choices=lead?lead.choices||'':'';if(!same){out.sale='';out.saleEnds=''}
 out.catalog=JSON.stringify(list.map((p,i)=>({n:p.name,k:isKind(p.kind)?p.kind:'physical',...(p.featured?{f:1}:{}),...(i&&p.included?{i:p.included}:{})})));
 // Lines that belong to no product, such as one still being typed in the editor, stay while there is room.
 const known=[...before,...list].map(p=>p.name),stray=String(d.details||'').split('\n').filter(x=>x.trim()&&!known.some(n=>x.trim().toLowerCase().startsWith(n.toLowerCase()+':'))),parts=x=>x.slice(x.indexOf(':')).split('|').map(y=>y.trim().toLowerCase()).sort().join('|'),
 mine=list.map((p,i)=>{const line=detailLine(p,!i);return String(d.details||'').split('\n').map(x=>x.trim()).find(x=>x.startsWith(p.name+':')&&parts(x)===parts(line))||line}).filter(Boolean),all=[...mine,...stray].join('\n');
 out.details=all.length>detailsRoom?mine.join('\n'):all;
 // Collections keep their order. One that has lost all its products goes.
 const names=list.map(p=>p.name),members=line=>collectionsOf({...d,collections:line},names)[0]?.has.join(),typed=String(d.collections||'').split('\n').map(x=>x.trim());
 const lines=groupLines(list).map(x=>typed.find(y=>y.toLowerCase().startsWith(x.slice(0,x.indexOf(':')+1).toLowerCase())&&members(y)===members(x))||x),order=collectionLines(d).map(m=>m[1].trim()),place=x=>{const at=order.findIndex(n=>x.toLowerCase().startsWith(n.toLowerCase()+':'));return at<0?99:at},odd=String(d.collections||'').split('\n').filter(x=>x.trim()&&!collectionsOf({...d,collections:x},known).length),both=[...lines.sort((a,b)=>place(a)-place(b)),...odd].join('\n');
 out.collections=both.length>groupsRoom?lines.join('\n'):both;
 // Eight places hold photos of products and of colors or scents. Those of colors keep theirs.
 const slots=shotSlots(d),had=before.map(p=>p.name),picks=picksOf({...d,...out,template:d.template||'Atelier'}).flatMap(c=>c.values.map(v=>plainLabel(v.label))),kept=slots.filter(s=>s.name&&!had.some(n=>sameName(n,s.name))&&picks.some(n=>sameName(n,s.name))),shots=[...kept.map(s=>({name:s.name,photo:d[s.key],cut:isCut(d,d[s.key])})),...list.filter(p=>p.photo)].slice(0,shotKeys.length);
 const cuts=String(d.cutouts||'').split(',').filter(k=>k&&!shotKeys.includes(k));
 shotKeys.forEach((k,i)=>{out[k]=shots[i]?.photo||'';if(shots[i]?.cut)cuts.push(k)});
 out.shotNames=shots.length?shotKeys.map((_,i)=>shots[i]?.name||'-').join('\n'):'';out.cutouts=cuts.join();out.pay=lead?.url||'';
 return out
}
// A free name for a copy: "Mug copy", then "Mug copy 2".
function copyName(name,list){
 for(let i=1;;i++){const end=' copy'+(i>1?' '+i:''),next=name.slice(0,nameRoom-end.length).trim()+end;if(!list.some(p=>sameName(p.name,next)))return next}
}
// Features live on the product, so a list without any mark shows no such section.
const featuredOf=list=>list.filter(p=>p.featured).slice(0,mostFeatured);
const groupsOf=list=>list.flatMap(p=>groupNames(p.group)).filter((g,i,all)=>all.findIndex(x=>sameName(x,g))===i);
// What the shop on the page shows on top of catalog.js: up to three featured products, and what is not a thing in a box.
function shelfNotes(d){
 if(!hasCatalog(d))return {top:[],kind:()=>''};
 const list=products(d),top=featuredOf(list),text={digital:'Digital download',service:'Service'};
 return {top:top.length<list.length?top.map(p=>p.name):[],kind:name=>{const k=list.find(p=>sameName(p.name,name))?.kind;return text[k]?tell(d,text[k]):''}}
}

// A picture of a product for the guide's own lists: its photo, or a drawing.
function productArt(d,p){
 const l=look(d),dark=contrast(l.bg,'#000000')<4,o=dark?{...l,ink:mix(l.accent,l.bg,.5),bg:l.ink}:l;
 if(p.photo)return '<img alt=""'+(p.cut?' class=cut':'')+' loading=lazy src="'+p.photo+'">';
 return '<svg viewBox="100 100 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="'+l.soft+'" d="M0 0h1000v1000H0z"/><ellipse cx="500" cy="766" rx="250" ry="20" fill="#000" opacity=".13"/>'+objectArt({...(d.brief?{brief:d.brief,template:d.template,catalog:d.catalog,sells:d.sells}:{}),item:p.name,artKind:'auto',extras:'On'},o)+'</svg>'
}
// Sample photos have to name who took them, wherever the page goes. A page without any gets nothing.
function sourcesHtml(d){
 const list=creditsFor(d);if(!list.length)return '';
 return '<span class=sources style="flex-basis:100%;font-size:13px;line-height:1.5">'+tell(d,'Photos')+': '+list.map(p=>'<a target="_blank" rel="noopener noreferrer" href="'+p.source+'">'+esc(p.title)+'</a>, '+esc(p.by)).join('; ')+'. <a target="_blank" rel="noopener noreferrer" href="'+photoLicense+'">CC BY 2.0</a>, '+tell(d,'cropped and resized')+'.</span>'
}
