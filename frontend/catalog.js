// A shop window for several products: a card for each with its own words, facts, pages to look at and collections.
// It takes the place of "Also available" as soon as one product has details or a collection. Without its script every
// card still works: the details open in the card itself.
// "Ridge boots: Words about them. | 1.1 kg a pair | Choose size: 38, 39, 40 | Sample: line / line", one product per line.
const isChoose=x=>/^choose\s+[^:]+:/i.test(x);
// The words and the parts behind the bars. "Bowl: small: ..." belongs to "Bowl: small", not to "Bowl".
function detailParts(d,name){
 const own=String(name||'').trim().toLowerCase()+':';if(own===':')return null;
 const longer=productNames(d).map(n=>n.trim().toLowerCase()+':').filter(n=>n!==own&&n.startsWith(own)),line=String(d.details||'').split('\n').map(x=>x.trim()).find(x=>{const low=x.toLowerCase();return low.startsWith(own)&&!longer.some(n=>low.startsWith(n))});if(!line)return null;
 const [text,...rest]=line.slice(own.length).split('|').map(x=>x.trim());return {text,rest}
}
function detailsOf(d,name){
 const parts=detailParts(d,name);if(!parts)return null;
 const {text,rest}=parts,sample=rest.find(x=>/^sample:/i.test(x)),choose=rest.filter(isChoose),picks=choicesOf({...d,choices:choiceText(rest)});
 return {text,facts:rest.filter(x=>x&&x!==sample&&!choose.includes(x)).slice(0,8),sample:sample?sample.slice(7).split(' / ').map(x=>x.trim()).filter(Boolean).slice(0,14):[],...(picks.length?{picks}:{})}
}
// The main product has its own box for choices. The others have theirs in their line.
const itemPicks=(d,name,main)=>{const own=main?choicesOf(d):[];return own.length?own:detailsOf(d,name)?.picks||[]};
// "Camp: Canvas bell tent, Red camp lantern". Names may hold commas, so each product is looked for in the line.
const collectionLines=d=>String(d.collections||'').split('\n').map(x=>x.trim().match(/^([^:]{1,40}):\s*(.+)$/)).filter(Boolean).slice(0,6);
// The longest names are looked for first, so "Bowls, large" does not count as "Bowls" too.
function collectionsOf(d,names){
 const flat=s=>(', '+s.trim().replace(/\s*[;,]\s*/g,', ')+', ').toLowerCase(),order=names.map((n,i)=>[flat(n),i]).filter(x=>x[0]!==', , ').sort((a,b)=>b[0].length-a[0].length);
 return collectionLines(d).map(m=>{let left=flat(m[2]);const has=names.map(()=>false);for(const [n,i] of order)if(left.includes(n)){has[i]=true;left=left.replace(n,()=>', ;, ')}return {name:m[1].trim(),has}}).filter(c=>c.has.includes(true))
}
const productNames=d=>[d.item||'',...offers(d).map(o=>o.name)].filter(Boolean);
const hasShelf=d=>Boolean(designs[d.template])&&d.item&&(hasCatalog(d)||offers(d).length>0&&(productNames(d).some(n=>detailsOf(d,n))||collectionsOf(d,productNames(d)).length>0));
const hasCatalog=d=>Boolean(d.catalog)&&Boolean(designs[d.template]);
function shelfHtml(d,extra,arts,main,mark,preview){
 const t=(...x)=>tell(d,...x),b=briefOf(d),list=[main,...extra.map((o,i)=>({...o,art:arts[i]||''}))],groups=collectionsOf(d,list.map(o=>o.name)),notes=shelfNotes(d),top=list.map((o,i)=>i).filter(i=>notes.top.some(n=>sameName(n,list[i].name)));
 const card=(o,i)=>{
 const kind=b?'':notes.kind(o.name),x=detailsOf(d,o.name),picks=itemPicks(d,o.name,!i),mine=groups.flatMap((g,k)=>g.has[i]?[k]:[]);
 return '<li data-in="'+mine.join(' ')+'"'+(preview?' data-edit="product'+i+'"':'')+'>'+(kind?'<span class=kind>'+kind+'</span>':'')+(o.shot?'<img alt="'+esc(o.name)+'"'+(isCut(d,o.shot)?' class=cut':'')+' loading=lazy src="'+o.shot+'">':b?(drawn?productArt(d,{name:o.name}):''):o.art||(hasCatalog(d)?productArt(d,{name:o.name}):''))+(mine.length?'<p class=tag'+mark('collections')+'>'+mine.map(k=>esc(groups[k].name)).join(' · ')+'</p>':'')+'<h3>'+esc(o.name)+'</h3>'+(x?.text?'<p class=about1'+mark('details')+'>'+esc(x.text)+'</p>':'')+
 (picks.length||x&&(x.facts.length||x.sample.length)?'<details'+mark('details')+'><summary aria-label="'+esc(t('Details')+': '+o.name)+'">'+t('Details')+'</summary>'+(picks.length?'<div class=picking>'+picks.map(p=>'<div data-pick="'+esc(p.name)+'"><b>'+esc(p.name)+'</b><p>'+p.values.map(v=>{const dye=dyeOf(p.name,v.label);return '<span>'+(dye?'<i style="background:'+dye+'"></i>':'')+esc(v.label)+'</span>'}).join('')+'</p></div>').join('')+'</div>':'')+(x?.facts.length?'<ul class=specs>'+x.facts.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>':'')+(x?.sample.length?'<div class=sample><b>'+t('Look inside')+'</b>'+x.sample.map((s,n)=>n?'<p>'+esc(s)+'</p>':'<h4>'+esc(s)+'</h4>').join('')+'</div>':'')+'</details>':'')+
 '<div class=pay>'+(o.price?'<span class=cost>'+o.price+'</span>':'')+(o.url?'<a class="buy sm" data-item="'+esc(o.name)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(t(o.url.startsWith('https')?'Order {}':'Ask about {}',o.name))+'" href="'+esc(o.url)+'">'+t(o.url.startsWith('https')?'Order':'Ask')+'</a>':'')+'</div></li>'
 };
 // With a brief, cards have drawings only when each shows something of its own, and things to buy stand apart from services.
 const arts2=b?list.map(o=>briefKind({...d,item:o.name})?.[0]):[],drawn=b&&!list.some(o=>o.shot)&&!frames(d).length&&list.length>1&&arts2.every(Boolean)&&new Set(arts2).size===list.length,plain=b&&!drawn&&!list.some(o=>o.shot)?' words':'';
 const rest=list.map((o,i)=>i).filter(i=>!top.includes(i));
 const grouped=(work,things)=>{const one=(head,some)=>'<h3 class=group>'+t(head)+'</h3><ul class="cards few'+plain+'"'+mark('others')+'>'+some.map(i=>card(list[i],i)).join('')+'</ul>';return work.length+things.length<5?'<div class=groups style="--a:minmax(0,'+work.length+'fr);--b:minmax(0,'+things.length+'fr)"><div>'+one('Services',work)+'</div><div>'+one('Products',things)+'</div></div>':one('Services',work)+one('Products',things)};
 return '<section class="also shelf" id=more><h2>'+t(b?shelfName(d,b):serviceLevel(d)>1?'Explore our services':'The shop')+'</h2>'+(groups.length&&list.length>1?'<div class=chips role=group aria-label="'+t('Collections')+'"'+(preview?'':' hidden')+'><button type=button aria-pressed=true>'+t('Everything')+'</button>'+groups.map((g,k)=>'<button type=button aria-pressed=false data-in='+k+'>'+esc(g.name)+'</button>').join('')+'</div>':'')+(top.length?'<h3 class=lead>'+t('Featured')+'</h3><ul class="cards big b'+top.length+'"'+mark('others')+'>'+top.map(i=>card(list[i],i)).join('')+'</ul>':'')+(b&&rest.some(i=>isGoods(d,list[i].name))&&rest.some(i=>!isGoods(d,list[i].name))&&!groups.length?grouped(rest.filter(i=>!isGoods(d,list[i].name)),rest.filter(i=>isGoods(d,list[i].name))):'<ul class="cards'+(list.length<2?b?plain:' big b1':(rest.length%4?'':' four')+(rest.length<3&&!top.length?' few':'')+plain)+'"'+mark('others')+'>'+rest.map(i=>card(list[i],i)).join('')+'</ul>')+'</section>'
}
const shelfView=(d,preview)=>preview?'':'<dialog id=itemView aria-labelledby=itemName><div class=itemPic data-part=pic></div><div class=words><p class=tag data-part=tag></p><h2 id=itemName></h2><p data-part=text></p><div data-part=more></div><div class=pay data-part=pay></div><div class=browse><button type=button data-part=back>'+tell(d,'Previous')+'</button><button type=button data-part=next>'+tell(d,'Next')+'</button></div></div><button type=button class=shut data-part=shut aria-label="'+tell(d,'Close')+'">×</button></dialog><script>('+shelfViews+')()</script>';
// Copied into exported pages with toString(). It must not use outside variables.
function shelfViews(){
 const shelf=document.querySelector('.shelf'),view=document.getElementById('itemView'),cards=[...shelf.querySelectorAll('.cards>li')],find=k=>view.querySelector('[data-part='+k+']'),chips=shelf.querySelector('.chips');let at=0;
 if(chips){chips.hidden=false;const all=[...chips.children];for(const b of all)b.onclick=()=>{all.forEach(x=>x.setAttribute('aria-pressed',x===b));cards.forEach(c=>{c.hidden=Boolean(b.dataset.in)&&!c.dataset.in.split(' ').includes(b.dataset.in)})}}
 if(!view.showModal)return;
 const open=i=>{
 const c=cards[at=i],pic=c.querySelector('img,svg'),more=c.querySelector('details'),buy=c.querySelector('.buy'),copy=c.querySelector('.pay').cloneNode(true);
 find('pic').replaceChildren(...pic?[pic.cloneNode(true)]:[]);view.classList.toggle('plain',!pic);find('tag').textContent=c.querySelector('.tag')?.textContent||'';view.querySelector('h2').textContent=c.querySelector('h3').textContent;find('text').textContent=c.querySelector('.about1')?.textContent||'';
 find('more').replaceChildren(...more?[...more.children].slice(1).map(x=>x.cloneNode(true)):[]);find('pay').replaceChildren(...copy.childNodes);
 // Adding to the order happens on the card's own button, so both count the same.
 const mine=find('pay').querySelector('.buy');if(mine&&!mine.getAttribute('href').startsWith('https:'))mine.onclick=e=>{e.preventDefault();e.stopPropagation();view.close();buy.click();
 // What was picked here goes into the row of menus the order form just made.
 const row=[...document.querySelectorAll('#order li')].find(li=>li.querySelector('b').textContent===buy.dataset.item)?.querySelector('.picks>div:last-child');
 row?.querySelectorAll('select').forEach((menu,k)=>{const on=chosen[k]?.querySelector('[aria-pressed=true]');if(on){menu.value=on.textContent;menu.dispatchEvent(new Event('change'))}})};
 const chosen=[...find('more').querySelectorAll('[data-pick]')];
 if(mine?.onclick&&document.getElementById('order'))for(const group of chosen){
 group.setAttribute('role','group');group.setAttribute('aria-label',group.dataset.pick);
 group.querySelectorAll('span').forEach(s=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.append(...s.childNodes);b.onclick=()=>group.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));s.replaceWith(b)})
 }
 if(!view.open){view.showModal();find('shut').focus({preventScroll:true})}view.scrollTop=view.querySelector('.words').scrollTop=0
 };
 const step=by=>{const list=cards.map((c,i)=>i).filter(i=>!cards[i].hidden&&cards[i].querySelector('summary'));open(list[(list.indexOf(at)+by+list.length)%list.length])};
 cards.forEach((c,i)=>{const s=c.querySelector('summary');if(!s)return;s.onclick=e=>{e.preventDefault();open(i)};const pic=c.querySelector('img,svg');if(pic){pic.style.cursor='pointer';pic.addEventListener('click',()=>s.click())}});
 find('back').onclick=()=>step(-1);find('next').onclick=()=>step(1);find('shut').onclick=()=>view.close();view.onclick=e=>{if(e.target===view)view.close()}
}
// Only for pages with notes from the launch guide, so every other page stays exactly as it was.
const guideCss=l=>`#more .cards>li{position:relative}.kind{position:absolute;left:12px;top:12px;background:${l.bg};color:${l.ink};font-weight:600;font-size:14px;line-height:1.3;padding:6px 13px;border-radius:${l.name in {Market:1,Nocturne:1,Fieldbook:1,Atelier:1}?99:0}px}.shelf .lead{font-size:17px;font-family:inherit;font-weight:600;line-height:1.3;letter-spacing:0;text-transform:none;color:${l.link};margin:0 0 16px}.shelf .cards:not(:has(>li:not([hidden]))),.shelf .lead:has(+.cards:not(:has(>li:not([hidden])))){display:none}.big{margin-bottom:clamp(40px,5vw,72px)}.also.shelf .big.b1{grid-template-columns:minmax(0,1fr)}.also.shelf .big.b2,.also.shelf .few{grid-template-columns:repeat(2,minmax(0,1fr))}.also.shelf .few{max-width:860px}.forItem{display:block;font:500 17px/1.4 "${l.design.body}",sans-serif;letter-spacing:0;text-transform:none;margin-top:12px}
@media(min-width:761px){.shelf .b1>li{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:1fr repeat(7,auto) 1fr;column-gap:clamp(28px,4vw,64px)}.shelf .b1>li>*{grid-column:2}.shelf .b1>li>img,.shelf .b1>li>svg{grid-column:1;grid-row:1/span 9;aspect-ratio:4/3;object-fit:cover}.shelf .b1>li>.kind{grid-column:1;grid-row:1}.shelf .b1>li>img+*,.shelf .b1>li>svg+*{align-self:end}.shelf .b1>li>h3{font-size:clamp(28px,3vw,42px);line-height:1.1}.shelf .b1>li>.pay{margin:6px 0 0;justify-content:flex-start;gap:24px}}
@media(max-width:760px){.also.shelf .big.b3{grid-template-columns:minmax(0,1fr)}}`;
const shelfCss=(l,line,quiet)=>{
 const r={Market:28,Nocturne:18,Fieldbook:10,Atelier:6}[l.name]||0,chip=r?99:0,button=`font-family:inherit;font-weight:600;font-size:16px;line-height:1.3;color:${l.ink};background:none;border:1.5px solid ${mix(l.bg,l.ink,.5)};border-radius:${l.name==='Fieldbook'?8:chip}px;padding:11px 20px;cursor:pointer;min-height:44px`;
 return `[hidden]{display:none!important}main>.shelf>*{grid-column:1/-1!important}.shelf h2{margin-bottom:clamp(16px,2vw,28px)}.chips{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:clamp(24px,3vw,40px)}.chips button,.browse button{${button}}.chips [aria-pressed=true]{background:${l.ink};color:${l.bg};border-color:${l.ink}}.shelf button:focus-visible,#itemView button:focus-visible{outline:3px solid ${l.link};outline-offset:3px}
.also.shelf .cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(36px,4vw,60px) clamp(16px,2.4vw,36px)}.shelf .cards>li{display:flex;flex-direction:column;flex-wrap:nowrap;align-items:stretch;max-width:none;gap:8px}.shelf .cards>li>h3{flex:none}.shelf .cards>li>svg{width:100%;height:auto;aspect-ratio:1;border-radius:${r}px}.tag{font-size:14px;font-weight:600;color:${l.link}}.tag:empty{display:none}.about1{color:${quiet};font-size:16px;line-height:1.5}
.shelf details,.shelf details:last-child{border:0;background:none;border-radius:0;padding:0;margin:0}.shelf summary{display:inline-block;padding:9px 0;font-family:inherit;font-weight:600;font-size:16px;line-height:1.4;text-decoration:underline;text-underline-offset:5px;color:${l.link}}.shelf summary:after{content:none}.shelf .pay{margin-top:auto}.pay{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:6px}.pay s{opacity:.7;font-weight:400}
.picking>div{padding:4px 0 18px}.picking b{font-size:15px}.picking p{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0;padding:0;max-width:none}.picking span,.picking button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-width:46px;min-height:36px;padding:5px 12px;border:1.5px solid ${mix(l.bg,l.ink,.5)};border-radius:${Math.min(r,18)}px;font-family:inherit;font-weight:600;font-size:15px;line-height:1.3;color:${l.ink};background:none}.picking button{min-height:46px;padding:9px 15px;cursor:pointer}.picking [aria-pressed=true]{background:${l.ink};color:${l.bg};border-color:${l.ink}}.picking i{width:18px;height:18px;border-radius:50%;border:1px solid ${mix(l.bg,l.ink,.5)};flex:none}
.specs li{display:block!important;min-height:0!important;padding:9px 0!important;border:0!important;border-top:1px solid ${line}!important;font-size:16px;line-height:1.45}.sample{margin-top:18px;padding:22px 24px;background:#fffdf8;color:#262320;border-radius:${Math.min(r,14)}px;box-shadow:0 2px 14px #0000001f;font-size:15px;line-height:1.55}.sample b{display:block;font-size:13px;margin-bottom:10px;color:#6b635a}.sample h4{margin:0 0 8px;font:${l.design.weight} 24px/1.15 "${l.design.head}",serif}.sample p{padding:0;color:inherit;border-top:1px dashed #d9d2c6;padding:6px 0;max-width:none}
#itemView{width:min(1080px,calc(100vw - 32px));max-width:none;max-height:calc(100dvh - 32px);padding:0;border:0;border-radius:${r}px;background:${l.bg};color:${l.ink};overflow:hidden}#itemView[open]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#itemView.plain[open]{grid-template-columns:minmax(0,1fr)}#itemView.plain .itemPic{display:none}#itemView::backdrop{background:#0009}#itemView .itemPic{background:${l.soft};min-height:min(560px,calc(100dvh - 32px))}#itemView .itemPic>*{position:absolute;inset:0;width:50%;height:100%;object-fit:cover}#itemView .words{padding:clamp(24px,3.4vw,48px);overflow:auto;max-height:calc(100dvh - 32px)}#itemView h2{font-size:clamp(30px,3.2vw,46px);line-height:1.05;margin:6px 40px 14px 0;text-align:left}#itemView .words>[data-part=text]{color:${quiet};margin-bottom:16px}#itemView .words>.pay{padding:20px 0;border-top:1px solid ${line};margin-top:18px}#itemView .cost{font-size:24px}.browse{display:flex;gap:10px}.browse button{flex:1}.shut{position:absolute;top:12px;right:12px;width:46px;height:46px;border:0;border-radius:50%;background:${l.ink};color:${l.bg};font:400 26px/1 system-ui;cursor:pointer}
@media(min-width:1001px){.also.shelf .four{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:1000px){.also.shelf .cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.stocked header{flex-wrap:wrap}.stocked nav{display:flex;order:3;width:100%;gap:22px;overflow-x:auto;padding-bottom:4px;white-space:nowrap}.stocked nav a{padding:8px 0}.shelf .chips{flex-wrap:nowrap;overflow-x:auto;margin-inline:-20px;padding:4px 20px}.chips button{flex:none}.shelf .pay .buy{width:auto}#itemView{width:100vw;max-height:100dvh;height:100dvh;border-radius:0;margin:0;overflow:auto}#itemView[open]{display:block}#itemView .itemPic{min-height:0;position:relative;aspect-ratio:1}.shut{position:fixed}#itemView .itemPic>*{width:100%}#itemView .words{max-height:none;overflow:visible;padding:22px 20px 28px}}
@media(max-width:360px){.also.shelf .cards{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:no-preference){#itemView[open]{animation:rise .35s cubic-bezier(.2,.7,.2,1)}.shelf .cards>li>img{transition:filter .25s}.shelf .cards>li>img:hover{filter:brightness(1.06)}}
`};
// Says when a line does not belong to a product, for example after renaming one.
function paintShelf(d){
 const names=productNames(d),lines=String(d.details||'').split('\n').map(x=>x.trim()).filter(Boolean),lost=lines.find(x=>!names.some(n=>x.toLowerCase().startsWith(n.toLowerCase()+':'))),odd=String(d.collections||'').split('\n').map(x=>x.trim()).filter(Boolean).find(x=>!collectionsOf({...d,collections:x},names).length),few=(lines.length||d.collections)&&!offers(d).length?'Shown once you have more than one thing for sale.':'';
 $('detailsNote').textContent=few||(lost?'“'+lost.slice(0,40)+'” does not start with the name of a product and a colon.':'One product per line. Add facts after a bar. Start one with Choose size: to let buyers pick, with commas between. Start one with Sample: to show a page from inside, with a slash between lines.');
 $('collectionsNote').textContent=few||(odd?'“'+odd.slice(0,40)+'” needs a name, a colon and at least one of your products.':'Buyers can look at one collection at a time.')
}
