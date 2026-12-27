// The products of a shop as one list, and the shop section they make on the page.
// Nothing is stored twice. The first product is the main one, in the fields the editor always had. The others are the lines of
// "More for sale". `catalog` only adds what those cannot hold: description, group, kind and whether a product is featured.
const mostProducts=13,mostFeatured=3,othersRoom=1900,descriptionRoom=240,groupRoom=40,nameRoom=90,mostPrice=999999.99;
const isKind=k=>productKinds.some(x=>x[0]===k);
// The saved notes, or [] when there are none or they cannot be read. Imports are checked with the same function.
function readCatalog(text){
 let list;try{list=JSON.parse(text||'[]')}catch{return null}
 const short=(v,most)=>v===undefined||typeof v==='string'&&v.length<=most;
 return Array.isArray(list)&&list.length<=mostProducts&&list.every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.n==='string'&&x.n.length<=130&&short(x.d,descriptionRoom)&&short(x.c,groupRoom)&&short(x.i,1200)&&short(x.o,600)&&(x.k===undefined||isKind(x.k)))?list:null
}
const hasCatalog=d=>Boolean(d.catalog)&&Boolean(designs[d.template]);
const tidyName=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,nameRoom);
const periodUnits={'per month':'Monthly','per year':'Yearly'};
function products(d){
 const lines=String(d.others||'').split('\n').filter(x=>x.trim()),rest=lines.flatMap(line=>{const o=offers({...d,others:line})[0];return o?[{...o,line}]:[]}).slice(0,mostProducts-1),names=[d.item,...rest.map(o=>o.name)],notes=readCatalog(d.catalog)||[];
 // A product renamed in the editor keeps its notes when it is still in the same place.
 const note=(name,i)=>notes.find(x=>sameName(x.n,name))||(notes[i]&&!names.some(n=>sameName(n||'',notes[i].n))?notes[i]:{}),kind=isService(d)?'service':kindForSells(d.sells);
 const more=(name,i)=>{const x=note(name,i);return {description:x.d||'',group:x.c||'',kind:x.k||(i?kindForSells(d.sells):kind),featured:Boolean(x.f),photo:shotOf(d,name),cut:isCut(d,shotOf(d,name))}};
 const lead=d.item?[{name:d.item,price:String(d.price??''),unit:Object.keys(periodUnits).find(k=>periodUnits[k]===d.term)||d.unit||'',url:d.pay||'',...more(d.item,0),included:d.features||'',choices:d.choices||''}]:[];
 return [...lead,...rest.map((o,i)=>{
 const text=o.line.replace(/https?:\/\/\S+/,'').trim(),plain=text.match(/^.*\S\s*[:,]\s*(\d{1,7}(?:\.\d{1,2})?)\s*((?:each|apiece|per \w+|a \w+)?)$/i),x=note(o.name,i+1);
 // A line written in a way the guide does not write itself, such as in another currency, is kept word for word until it is edited.
 return {name:o.name,price:plain?plain[1]:'',unit:plain?plain[2].toLowerCase():'',priceText:o.price,url:o.url.startsWith('https')?o.url:'',...more(o.name,i+1),included:x.i||'',choices:x.o||'',...(o.price&&!plain?{line:o.line}:{})}
 })]
}
const productLine=p=>p.line||p.name+(p.price===''?'':': '+String(p.price).trim()+(p.unit?' '+p.unit:''))+(p.url?' '+p.url:'');
// What is wrong with a product, as [field, message]. An empty list means it can be saved.
function productIssues(d,p,others=[]){
 const out=[],name=tidyName(p.name);
 if(!name)out.push(['name','Give the product a name.']);
 else if(others.some(o=>sameName(o.name,name)))out.push(['name','You already have a product with this name.']);
 else if(['','7'].some(price=>{const back=offers({...d,others:productLine({name,price,unit:'',url:''})})[0];return !back||!sameName(back.name,name)||Boolean(back.price)!==Boolean(price)}))out.push(['name','Use a name without a price or web address in it.'])
 if(String(p.price).trim()!==''&&(!/^\d+(\.\d{1,2})?$/.test(String(p.price).trim())||+p.price>mostPrice))out.push(['price','Enter a price such as 24 or 24.50, or leave it empty.']);
 if(p.url&&!safeURL(p.url))out.push(['url','The checkout link must start with https://']);
 if(String(p.description||'').trim().length>descriptionRoom)out.push(['description','Keep the description under '+descriptionRoom+' characters.']);
 return out
}
// Why a whole list cannot be saved, or ''.
function listIssue(list){
 if(list.length>mostProducts)return 'There is room for '+mostProducts+' products on one page.';
 if(list.slice(1).map(productLine).join('\n').length>othersRoom)return 'These names and links are too long to fit on one page. Shorten a few, or remove a product.';
 return ''
}
// Fields that hold the whole list again. Everything else in the project stays as it was.
function writeProducts(d,list){
 const [lead,...rest]=list,was=products(d)[0],out={};
 const same=lead&&was&&sameName(lead.name,was.name),term=periodUnits[lead?.unit]||'One time';
 Object.assign(out,{item:lead?.name||'',price:lead?String(lead.price):'',term,unit:term==='One time'?lead?.unit||'':'',others:rest.map(productLine).join('\n')});
 // What is included and the choices belong to the main product, so they move with it. A sale was set for one price only.
 out.features=lead?lead.included||'':'';out.choices=lead?lead.choices||'':'';if(!same){out.sale='';out.saleEnds=''}
 out.catalog=JSON.stringify(list.map((p,i)=>({n:p.name,...(p.description?{d:p.description.slice(0,descriptionRoom)}:{}),...(p.group?{c:p.group.slice(0,groupRoom)}:{}),k:isKind(p.kind)?p.kind:'physical',...(p.featured?{f:1}:{}),...(i&&p.included?{i:p.included}:{}),...(i&&p.choices?{o:p.choices}:{})})));
 // Six places hold photos of products and of colors or scents. Those of colors keep theirs.
 const slots=shotSlots(d),mine=products(d).map(p=>p.name),picks=picksOf({...d,...out,template:d.template||'Atelier'}).flatMap(c=>c.values.map(v=>plainLabel(v.label))),kept=slots.filter(s=>s.name&&!mine.some(n=>sameName(n,s.name))&&picks.some(n=>sameName(n,s.name))),shots=[...kept.map(s=>({name:s.name,photo:d[s.key],cut:isCut(d,d[s.key])})),...list.filter(p=>p.photo)].slice(0,shotKeys.length);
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
const groupsOf=list=>[...new Set(list.map(p=>p.group).filter(Boolean))];

// The shop on the page: the featured products large, then everything, with a filter that needs no script.
function productArt(d,p){
 const l=look(d),dark=contrast(l.bg,'#000000')<4,o=dark?{...l,ink:mix(l.accent,l.bg,.5),bg:l.ink}:l;
 if(p.photo)return '<img alt=""'+(p.cut?' class=cut':'')+' loading=lazy src="'+p.photo+'">';
 return '<svg viewBox="100 100 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="'+l.soft+'" d="M0 0h1000v1000H0z"/><ellipse cx="500" cy="766" rx="250" ry="20" fill="#000" opacity=".13"/>'+objectArt({item:p.name,artKind:'auto',extras:'On'},o)+'</svg>'
}
function catalogHtml(d,preview){
 if(!hasCatalog(d))return '';
 const t=(...x)=>tell(d,...x),list=products(d);if(!list.length)return '';
 const more=offers(d),top=featuredOf(list),groups=groupsOf(list),chips=groups.length>1&&list.length>3,kindText={digital:t('Digital download'),service:t('Service')};
 const card=(p,big)=>{
 const i=list.indexOf(p),pic=i||p.photo?p:{...p,photo:photoSource(d),cut:isCut(d,photoSource(d))},o=i?more.find(x=>sameName(x.name,p.name)):{url:link(d),price:cost(d)},url=o?.url||'',web=url.startsWith('https');
 return '<li'+(big?'':' data-g="'+groups.indexOf(p.group)+'"')+(preview?' data-edit="product'+i+'"':'')+'><div class=tile>'+productArt(d,pic)+(kindText[p.kind]?'<span class=kind>'+kindText[p.kind]+'</span>':'')+'</div><h3>'+esc(p.name)+'</h3>'+(p.description?'<p class=text>'+esc(p.description)+'</p>':'')+'<div class=end><span class=cost>'+esc(o?.price||t('Price on request'))+'</span>'+(url?'<a class="buy sm" data-item="'+esc(p.name)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(t(web?'Order {}':'Ask about {}',p.name))+'" href="'+esc(url)+'">'+t(web?'Order':'Ask')+'</a>':'')+'</div></li>'
 };
 const first=top.length&&list.length>top.length?'<section class="shop top" id=featured><h2>'+t('Featured')+'</h2><ul class="big b'+top.length+'">'+top.map(p=>card(p,true)).join('')+'</ul></section>':'';
 const filter=chips?'<fieldset class=filter><legend>'+t('Show')+'</legend>'+[t('Everything'),...groups].map((g,i)=>'<label><input type=radio name=group value='+(i-1)+(i?'':' checked')+'><span>'+esc(g)+'</span></label>').join('')+'</fieldset>':'';
 return first+'<section class="shop all" id=more><h2>'+t(first?'All products':'The shop')+'</h2><div>'+filter+'<ul class="cardList b'+Math.min(list.length,4)+'">'+list.map(p=>card(p)).join('')+'</ul></div></section>'
}
function catalogCss(l){
 const {bg,ink,accent,soft,onAccent}=l,line=mix(bg,ink,.18),quiet=mix(bg,ink,.76),square=['Poster','Grid'].includes(l.name),r={Atelier:6,Market:32,Nocturne:22,Fieldbook:10}[l.name]||0,chip=square?0:99;
 return `.shop ul{display:grid;gap:clamp(28px,3.4vw,52px) clamp(16px,2vw,28px);grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}.shop h2{margin-bottom:clamp(20px,2.6vw,40px)}.shop li{display:flex;flex-direction:column;min-width:0}.shop .b1{grid-template-columns:minmax(0,560px)}.shop .b2{grid-template-columns:repeat(2,minmax(0,1fr))}.shop .b3{grid-template-columns:repeat(3,minmax(0,1fr))}.shop .cardList.b2{max-width:940px}
.tile{position:relative;overflow:hidden;border-radius:${r}px;aspect-ratio:1;margin-bottom:16px;background:${soft}}.top .tile{aspect-ratio:4/5}.top .b1 .tile{aspect-ratio:4/3}.top .b2 .tile{aspect-ratio:1}.tile img,.tile svg{display:block;width:100%;height:100%;object-fit:cover;transition:transform .5s cubic-bezier(.2,.7,.2,1)}.tile img.cut{object-fit:contain}.shop li:hover .tile img,.shop li:hover .tile svg{transform:scale(1.035)}
.kind{position:absolute;left:12px;top:12px;background:${bg};color:${ink};font-weight:600;font-size:14px;line-height:1.3;padding:6px 13px;border-radius:${square?0:99}px}.shop h3{font:${l.design.weight} clamp(21px,1.8vw,27px)/1.2 "${l.design.head}",serif;margin:0 0 6px${l.design.caps?';text-transform:uppercase':''}}.top h3{font-size:clamp(23px,2.1vw,33px)}.shop .text{color:${quiet};font-size:16px;line-height:1.5}.end{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;margin-top:auto;padding-top:14px}.shop .cost{text-align:left;font-size:18px}
.top{background:${l.name==='Grid'?'none':soft};${l.name==='Grid'?'':'max-width:none!important;padding-inline:max(clamp(20px,5vw,72px),calc((100vw - 1296px)/2))!important'}}.top .tile{background:${mix(soft,ink,.06)}}.filter{border:0;margin:0 0 28px;padding:0;display:flex;flex-wrap:wrap;gap:8px}.filter legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.filter label{position:relative;cursor:pointer}.filter input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}.filter span{display:block;padding:10px 19px;border:1.5px solid ${mix(bg,ink,.5)};border-radius:${chip}px;font-weight:600;font-size:16px;line-height:1.3}.filter input:checked+span{background:${ink};color:${bg};border-color:${ink}}.filter input:focus-visible+span{outline:3px solid ${l.link};outline-offset:3px}
${Array.from({length:mostProducts},(_,i)=>`.all:has([value="${i}"]:checked) li:not([data-g="${i}"])`).join()}{display:none}.forItem{display:block;font:500 17px/1.4 "${l.design.body}",sans-serif;letter-spacing:0;text-transform:none;margin-top:12px}
@media(max-width:760px){.shop .b2,.shop .b3,.shop .b4,.shop ul{grid-template-columns:repeat(2,minmax(0,1fr));gap:30px 14px}.shop .b1{grid-template-columns:minmax(0,1fr)}.top .big{grid-template-columns:repeat(3,minmax(74%,1fr));overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-20px;padding-inline:20px;scroll-padding-inline:20px;scrollbar-width:none}.top .b2{grid-template-columns:repeat(2,minmax(74%,1fr))}.top .b1{grid-template-columns:minmax(0,1fr)}.top .big li{scroll-snap-align:start}.shop .all .text{font-size:15px}.shop h3{font-size:20px}.shop .buy.sm{padding:10px 16px}.shop.top .tile{aspect-ratio:1}
header{flex-wrap:wrap}header nav{display:flex;order:3;flex:1 1 100%;gap:22px;overflow-x:auto;margin:0 -20px -4px;padding:4px 20px 6px;scrollbar-width:none;white-space:nowrap}header nav a{padding:8px 0}}`
}
// Sample photos have to name who took them, wherever the page goes. A page without any gets nothing.
function sourcesHtml(d){
 const list=creditsFor(d);if(!list.length)return '';
 return '<span class=sources style="flex-basis:100%;font-size:13px;line-height:1.5">'+tell(d,'Photos')+': '+list.map(p=>'<a target="_blank" rel="noopener noreferrer" href="'+p.source+'">'+esc(p.title)+'</a>, '+esc(p.by)).join('; ')+'. <a target="_blank" rel="noopener noreferrer" href="'+photoLicense+'">CC BY 2.0</a>, '+tell(d,'cropped and resized')+'.</span>'
}
