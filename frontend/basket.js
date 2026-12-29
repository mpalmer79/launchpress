// An order form for shops that sell several things and take orders by email. The buyer picks amounts and sends one email.
// The page works without it: every product keeps its own link, and the form only appears once its script runs.
// "Size: Small, Large +5", one kind per line. A number after a plus is added to the price of that one.
function choicesOf(d){
 if(!designs[d.template])return [];
 return String(d.choices||'').split('\n').flatMap(line=>{
 const m=line.trim().match(/^([^:]{1,40}):\s*(.+)$/);if(!m)return [];const seen=new Set(),values=[];
 for(const raw of m[2].replace(/(\+\s*[^\d,;]{0,3}\d{1,6}),(\d{1,2})(?!\d)/g,'$1.$2').split(/[,;]/)){
 const x=raw.trim(),plus=x.match(/^(.*\S)\s*\+\s*\D{0,3}?(\d{1,6}(?:[.,]\d{1,2})?)\D{0,4}$/),label=(plus?plus[1]:x).slice(0,50),extra=plus?+plus[2].replace(',','.'):0;
 if(label&&!seen.has(label.toLowerCase())){seen.add(label.toLowerCase());values.push({label:label+(extra?' +'+priceText(d,extra):''),extra})}
 }
 return values.length>1?[{name:m[1].trim(),values:values.slice(0,20)}]:[]
 }).slice(0,3)
}
// A dot of color for the colors everyone agrees on. The last word decides, so "forest green" is green.
const dyes={black:'#1b1b1b',white:'#ffffff',red:'#c8322b',blue:'#2f62b5',navy:'#1f2c50',green:'#3d7a4c',olive:'#74763a',yellow:'#efc132',orange:'#e2782c',pink:'#e79ab0',purple:'#74509c',brown:'#78502f',tan:'#c9a67a',beige:'#dfd0b3',cream:'#f5ecd6',grey:'#8b8d90',gray:'#8b8d90',gold:'#c79b3b',silver:'#c0c4c8',teal:'#24787a',terracotta:'#c4633f',burgundy:'#6d1f33',maroon:'#6b2230',rust:'#a8492a',sepia:'#8a6a4a',mustard:'#cf9b2c',charcoal:'#3c3f43',turquoise:'#3aa6a3',coral:'#ee7b63',sage:'#9caf8b',ivory:'#f6f0df',khaki:'#a89a6a',indigo:'#3b3a7c',violet:'#7a55b0',lilac:'#bfa3d1',copper:'#b06a3c'};
const dyeOf=(name,label)=>/colou?r|glaze|finish/i.test(name)?dyes[label.replace(/ \+.*$/,'').toLowerCase().split(/\s+/).at(-1)]:'';
const choicesHtml=(d,mark)=>{const list=choicesOf(d);return list.length?'<section class='+(list.some(c=>drawnChoice(d,c))?'"opts drawn"':'opts')+' id=choices><h2>'+tell(d,'Choose yours')+'</h2><div'+mark('choices')+'>'+list.map(c=>'<div><h3>'+esc(c.name)+'</h3><ul'+(drawnChoice(d,c)?' class=tiles style="max-width:'+c.values.length*420+'px"':'')+'>'+c.values.map(v=>{if(drawnChoice(d,c))return '<li data-pick="'+esc(c.name)+'" data-value="'+esc(v.label)+'">'+choiceArt(d,c.name,v.label)+'<span>'+esc(v.label)+'</span></li>';const dye=dyeOf(c.name,v.label);return '<li>'+(dye?'<i style="background:'+dye+'"></i>':'')+esc(v.label)+'</li>'}).join('')+'</ul></div>').join('')+'</div></section>':''};
const choicesFault=d=>{const line=designs[d.template]&&String(d.choices||'').split('\n').find(x=>/\+\s*[^\d\s,;]{0,3}\s*-\s*\D?\d/.test(x));return line?'“'+line.trim().slice(0,40)+'” has a price below 0. A choice can cost more, not less.':''};
function paintChoices(d){
 const lines=String(d.choices||'').split('\n').map(x=>x.trim()).filter(Boolean),bad=lines.find(x=>!choicesOf({...d,choices:x}).length);
 $('choicesNote').className=choicesFault(d)?'bad':'';$('choicesNote').textContent=choicesFault(d)?choicesFault(d):bad?'\u201c'+bad.slice(0,40)+'\u201d needs a name, a colon and at least two choices, such as Size: Small, Large.':lines.length>3?'Only the first three lines are used.':'One kind per line. Add a plus and a number if one costs more. For the main product.'+(d.pay&&lines.length?' Buyers pick at your checkout, so offer the same choices there.':'')
}
function basketItems(d){
 if(d.basket!=='On'||d.pay||!link(d))return [];
 const rest=offers(d).filter(o=>!o.url.startsWith('https')),picks=itemPicks(d,d.item||'',true);if(!rest.length&&!picks.length)return [];
 const main=d=>({name:d.item||tell(d,'Your offer'),price:hasPrice(d)?cost(d):'',amount:hasPrice(d)&&isOnce(d)&&countable(d.unit)?+(onSale(d)?d.sale:d.price):null}),plain=({name,price,amount})=>({name,price,amount:Number.isFinite(amount)?amount:null});
 // After the last day of a sale the form goes back to the full price.
 return [{...plain(main(d)),...(picks.length?{picks}:{}),...(onSale(d)&&d.saleEnds?{ends:d.saleEnds,full:plain(main(noSale(d)))}:{})},...rest.map(o=>{const own=itemPicks(d,o.name);return {...plain(o),...(own.length?{picks:own}:{})}})]
}
// Copied into exported pages with toString(). It must not use outside variables.
function basketOrder(o){
 const form=document.getElementById('order'),t=o.words,rows=[...form.querySelectorAll('ul>li')],find=k=>form.querySelector('[data-part='+k+']'),counts=rows.map(()=>0);
 const first=o.items[0],[y,m,day]=(first.ends||'').split('-');if(first.ends&&new Date()>=new Date(y,m-1,+day+1))o.items[0]={...first,...first.full};
 // One row of menus for each piece, so two of a kind can differ.
 const sets=o.items.map(()=>[]),needs=()=>sets.flatMap((set,i)=>set.slice(0,counts[i])).flat().filter(x=>!x.value);
 function menus(i){
 const picks=o.items[i].picks,home=picks&&rows[i].querySelector('.picks');if(!picks)return;
 while(sets[i].length<counts[i]){
 const n=sets[i].length+1,row=document.createElement('div');
 sets[i].push(picks.map(p=>{const label=document.createElement('label'),menu=document.createElement('select');label.append(p.name,menu);menu.setAttribute('aria-label',p.name+', '+o.items[i].name+' '+n);menu.append(new Option(t.pick,''),...p.values.map(v=>new Option(v.label,v.label)));menu.onchange=()=>{menu.removeAttribute('aria-invalid');show()};row.append(label);return menu}));home.append(row)
 }
 while(sets[i].length>counts[i]){sets[i].pop();home.lastChild.remove()}
 home.hidden=!counts[i]
 }
 const extras=i=>sets[i].flatMap(set=>set.map((menu,k)=>o.items[i].picks[k].values.find(v=>v.label===menu.value)?.extra||0)).reduce((n,x)=>n+Math.round(x*100),0);
 // Nothing leaves with a size missing. The first empty menu gets the focus.
 const stop=e=>{const empty=needs();if(!empty.length)return false;e.preventDefault();empty.forEach(x=>x.setAttribute('aria-invalid','true'));find('need').textContent=t.need;empty[0].focus();return true};
 const money=v=>o.locale==='en-US'?v.toLocaleString('en-US',{style:'currency',currency:o.currency}).replace(/\u00a0/g,' ').replace(/\.00$/,''):v.toLocaleString(o.locale,{style:'currency',currency:o.currency,...(Number.isInteger(v)?{minimumFractionDigits:0}:{})}).replace(/\u202f/g,'\u00a0');
 const text=()=>{
 const picked=o.items.map((x,i)=>[x,counts[i],i]).filter(x=>x[1]),known=picked.every(([x])=>x.amount!==null),total=picked.reduce((n,[x,q,i])=>n+Math.round(x.amount*100)*q+extras(i),0)/100;
 // An empty menu that could still add to the price makes this a total so far, and the email waits for the real one.
 const open=known&&sets.some((set,i)=>set.some(row=>row.some((menu,k)=>!menu.value&&o.items[i].picks[k].values.some(v=>v.extra))));
 return {picked,short:known?money(total):'',sum:!picked.length?t.choose:known?(open?t.sofar:t.total)+' '+money(total):t.confirm,
 body:t.hello+'\n\n'+t.want+'\n'+picked.map(([x,q,i])=>q+' x '+x.name+(x.price?', '+x.price:'')+sets[i].map(set=>'\n  - '+set.map(menu=>menu.value||'?').join(', ')).join('')).join('\n')+(known&&!open?'\n\n'+t.total+' '+money(total):'')+'\n\n'+t.name+' '+find('name').value.trim()+(find('note').value.trim()?'\n'+t.note+' '+find('note').value.trim():'')}
 };
 // The bar at the bottom of a phone names the main product until something is in the order. Then it follows the order.
 const bar=document.querySelector('.bar'),rest=bar&&bar.querySelector('span'),go=bar&&bar.querySelector('a.buy'),was=go&&go.textContent,now=bar&&document.createElement('span');if(bar){now.hidden=true;now.dataset.part='bar';rest.after(now)}
 function show(){
 counts.forEach((_,i)=>menus(i));if(find('need')&&!needs().length)find('need').textContent='';
 const {picked,sum,short,body}=text();rows.forEach((r,i)=>{r.querySelector('output').textContent=counts[i];r.querySelector('button').disabled=!counts[i]});
 if(bar){const n=picked.reduce((all,[,q])=>all+q,0);now.textContent=t.order+' ('+n+')'+(short?' '+short:'');now.hidden=!n;rest.hidden=n>0;if(go)go.textContent=n?t.see:was}
 tiles.forEach(paint=>paint());find('sum').textContent=sum;find('after').hidden=!picked.length;find('send').href='mailto:'+o.email+'?subject='+encodeURIComponent(o.subject)+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'))
 }
 rows.forEach((r,i)=>r.querySelectorAll('button').forEach((b,up)=>b.onclick=()=>{counts[i]=Math.min(99,Math.max(0,counts[i]+(up?1:-1)));show()}));
 // The pictures of colors and scents add that one to the order, and count how many are in it.
 const tiles=[...document.querySelectorAll('.tiles li[data-pick]')].flatMap(li=>{
 const k=(o.items[0].picks||[]).findIndex(p=>p.name===li.dataset.pick),value=li.dataset.value;if(k<0)return [];
 const b=document.createElement('button'),n=document.createElement('em');b.type='button';b.setAttribute('aria-label',t.addItem.replace('{}',()=>value));b.append(...li.childNodes,n);li.append(b);
 b.onclick=()=>{let set=sets[0].find(x=>!x[k].value);if(!set){if(counts[0]>98)return;counts[0]++;menus(0);set=sets[0].at(-1)}set[k].value=value;set[k].removeAttribute('aria-invalid');show()};
 return [()=>{const many=sets[0].filter(x=>x[k].value===value).length;n.textContent=many||'+';b.classList.toggle('in',many>0)}]
 });
 find('name').oninput=find('note').oninput=show;find('send').addEventListener('click',stop);
 find('copy').onclick=async e=>{
 if(stop(e))return;
 const all='To: '+o.email+'\n\n'+text().body;
 try{await navigator.clipboard.writeText(all);find('copy').textContent=t.copied}catch{const t=document.createElement('textarea');t.value=all;form.append(t);t.select();find('copy').textContent=document.execCommand('copy')?t.copied:t.failed;t.remove()}
 setTimeout(()=>{find('copy').textContent=t.copy},2500)
 };
 // The other order buttons lead here, with their product already added.
 document.querySelectorAll('a.buy[href^="mailto:"]').forEach(a=>{
 if(form.contains(a))return;const i=a.dataset.item?o.items.findIndex(x=>x.name===a.dataset.item):0;if(i<0)return;
 if(a.dataset.item){a.textContent=t.add;a.setAttribute('aria-label',t.addItem.replace('{}',()=>a.dataset.item))}
 a.removeAttribute('target');a.href='#order';a.addEventListener('click',()=>{if(a.closest('.bar,header')&&counts.some(n=>n))return;if(!counts[i]||a.dataset.item)counts[i]=Math.min(99,counts[i]+1);show()})
 });
 form.hidden=false;show()
}
function basketHtml(d,preview,mark){
 const items=basketItems(d);if(!items.length)return {section:'',script:''};
 const t=(...x)=>tell(d,...x),section='<section class=order id=order'+(preview?'':' hidden')+'><h2>'+t('Your order')+'</h2><div class=form><ul'+mark('basket')+'>'+items.map(x=>'<li'+(x.picks?' class=pick':'')+'><div><b>'+esc(x.name)+'</b>'+(x.price?'<span'+(x.full?' data-full="'+esc(x.full.price)+'"':'')+'>'+esc(x.price)+'</span>':'')+'</div><div class=step><button type=button aria-label="'+esc(t('One less: {}',x.name))+'">−</button><output aria-label="'+esc(t('How many: {}',x.name))+'">0</output><button type=button aria-label="'+esc(t('One more: {}',x.name))+'">+</button></div>'+(x.picks?'<div class=picks'+mark('choices')+'>'+(preview?'<div>'+x.picks.map(p=>'<label>'+esc(p.name)+'<select aria-label="'+esc(p.name)+'"><option>'+t('Choose')+'</option></select></label>').join('')+'</div>':'')+'</div>':'')+'</li>').join('')+'</ul><p class=sum data-part=sum role=status>'+t('Choose what you would like.')+'</p><div data-part=after'+(preview?'':' hidden')+'><label>'+t('Your name')+'<input data-part=name maxlength=80 autocomplete=name></label><label>'+t('Anything we should know?')+'<textarea data-part=note rows=2 maxlength=300></textarea></label>'+(items.some(x=>x.picks)?'<p class=need data-part=need role=alert></p>':'')+'<div class=act><a class=buy data-part=send href="'+esc(link(d))+'">'+t('Email this order')+'</a><button type=button class=copyOrder data-part=copy>'+t('Copy the order')+'</button></div><p class=hint>'+esc(t('This opens an email to {}. You pay nothing yet.',d.email))+'</p></div></div></section>';
 const words=Object.fromEntries(Object.entries({choose:'Choose what you would like.',total:'Total before delivery:',confirm:'We will confirm the total by email.',hello:'Hello,',want:'I would like to order:',name:'Name:',note:'Note:',copied:'Copied',failed:'Could not copy',copy:'Copy the order',add:'Add',order:'Your order',see:'See my order',...(items.some(x=>x.picks)?{pick:'Choose',sofar:'Total so far:',need:'Pick an option for each one first.'}:{})}).map(([k,v])=>[k,t(v)]));
 const data={email:d.email,subject:t('Order for {}',d.brand||t('your shop')),currency:isCurrency(d.currency)?d.currency:'USD',locale:localeOf(d),words:{...words,addItem:t('Add {} to your order','{}')},items};
 return {section,script:preview?'':'<script>('+basketOrder+')('+JSON.stringify(data).replaceAll('<','\\u003c')+')</script>'}
}
const choicesCss=l=>{const r={Market:99,Nocturne:99,Fieldbook:8,Atelier:99}[l.name]||0,line=mix(l.bg,l.ink,.5);return `.opts>div{display:grid;gap:30px}.opts h2{margin-bottom:clamp(20px,2.6vw,40px)}.opts ul{display:flex;flex-wrap:wrap;gap:10px}.opts li{display:flex;align-items:center;gap:10px;border:1.5px solid ${line};border-radius:${r}px;padding:11px 20px;font-weight:600;font-size:17px;line-height:1.3}.opts i{width:20px;height:20px;border-radius:50%;border:1px solid ${line};flex:none}@media(min-width:761px){.opts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:28px clamp(28px,5vw,80px)}}
.order li.pick{flex-wrap:wrap}.picks{flex:1 1 100%;display:grid;gap:12px}.picks>div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px}.order .picks label{margin:0}.picks select{display:block;width:100%;margin-top:6px;padding:12px 14px;font-family:inherit;font-weight:400;font-size:17px;line-height:1.4;color:${l.ink};background:${mix(l.bg,l.ink,.04)};border:1.5px solid ${line};border-radius:${Math.min(r,18)}px}.picks option{color:#111;background:#fff}.picks select:focus-visible{outline:3px solid ${l.link};outline-offset:3px}.picks [aria-invalid]{border:3px solid ${l.link}}.need{font-weight:600;margin-bottom:12px}.need:empty{display:none}`};
const basketCss=(l,line,quiet)=>{
 const round={Market:18,Nocturne:14,Fieldbook:8,Atelier:4}[l.name]||0;
 return `.order[hidden],.order [hidden]{display:none!important}.order h2{margin-bottom:clamp(20px,2.6vw,40px)}.form{max-width:760px}.order li{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid ${line}}.order li b{display:block;font-size:19px;line-height:1.3}.order li span{color:${quiet}}.step{display:flex;align-items:center;gap:6px;flex:none}.step button{width:46px;height:46px;border:1.5px solid ${l.ink};background:none;color:${l.ink};border-radius:${round?99:0}px;font-family:inherit;font-weight:600;font-size:22px;line-height:1;cursor:pointer}.step button:disabled{opacity:.35;cursor:default}.step output{min-width:38px;text-align:center;font-weight:600;font-size:19px}.sum{border-top:1px solid ${line};padding:20px 0;font-weight:600;font-size:21px}.order label{display:block;font-weight:600;font-size:15px;margin-bottom:16px}.order input,.order textarea{display:block;width:100%;margin-top:6px;padding:13px 14px;font-family:inherit;font-weight:400;font-size:17px;line-height:1.4;color:${l.ink};background:${mix(l.bg,l.ink,.04)};border:1.5px solid ${mix(l.bg,l.ink,.5)};border-radius:${round}px}.order .act{margin-top:8px;justify-content:flex-start}.copyOrder{background:none;border:0;color:${l.ink};font-family:inherit;font-weight:600;font-size:16px;line-height:1.2;text-decoration:underline;text-underline-offset:4px;padding:14px 6px;cursor:pointer}.order .hint{margin-top:16px;color:${quiet};font-size:15px}.order button:focus-visible,.order input:focus-visible,.order textarea:focus-visible{outline:3px solid ${l.link};outline-offset:3px}`
};
// "Best mug I own. - Ana", one per line.
const kindWords=d=>String(d.quotes||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6).map(line=>{const m=line.match(/^(.*\S)\s+[-\u2013\u2014]\s*([^-\u2013\u2014]{1,60})$/),says=(m?m[1]:line).replace(/^["“”]+|["“”]+$/g,'').trim();return {says,who:m?m[2].trim():''}}).filter(q=>q.says);
// Links to the seller's own pages, named after the site.
const siteNames={'instagram.com':'Instagram','facebook.com':'Facebook','tiktok.com':'TikTok','youtube.com':'YouTube','pinterest.com':'Pinterest','etsy.com':'Etsy','x.com':'X','threads.net':'Threads','threads.com':'Threads','linkedin.com':'LinkedIn','bsky.app':'Bluesky','wa.me':'WhatsApp'};
const socialLinks=d=>String(d.social||'').split(/\s+/).filter(Boolean).slice(0,8).flatMap(s=>{
 try{const u=new URL(/^[a-z]+:/i.test(s)?s:'https://'+s),host=u.hostname.replace(/^(www|m)\./,'');if(u.protocol!=='https:'||u.username||u.password||!host.includes('.'))return [];const name=Object.keys(siteNames).find(k=>host===k||host.endsWith('.'+k));return [[name?siteNames[name]:host,u.href]]}catch{return []}
});
