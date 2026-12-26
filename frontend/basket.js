// An order form for shops that sell several things and take orders by email. The buyer picks amounts and sends one email.
// The page works without it: every product keeps its own link, and the form only appears once its script runs.
function basketItems(d){
 if(d.basket!=='On'||d.pay||!link(d))return [];
 const rest=offers(d).filter(o=>!o.url.startsWith('https'));if(!rest.length)return [];
 const main=d=>({name:d.item||tell(d,'Your offer'),price:d.price===''?'':cost(d),amount:d.price!==''&&d.term==='One time'&&countable(d.unit)?+(onSale(d)?d.sale:d.price):null}),plain=({name,price,amount})=>({name,price,amount:Number.isFinite(amount)?amount:null});
 // After the last day of a sale the form goes back to the full price.
 return [{...plain(main(d)),...(onSale(d)&&d.saleEnds?{ends:d.saleEnds,full:plain(main(noSale(d)))}:{})},...rest.map(plain)]
}
// Copied into exported pages with toString(). It must not use outside variables.
function basketOrder(o){
 const form=document.getElementById('order'),t=o.words,rows=[...form.querySelectorAll('li')],find=k=>form.querySelector('[data-part='+k+']'),counts=rows.map(()=>0);
 const first=o.items[0],[y,m,day]=(first.ends||'').split('-');if(first.ends&&new Date()>=new Date(y,m-1,+day+1))o.items[0]=first.full;
 const money=v=>o.locale==='en-US'?v.toLocaleString('en-US',{style:'currency',currency:o.currency}).replace(/\u00a0/g,' ').replace(/\.00$/,''):v.toLocaleString(o.locale,{style:'currency',currency:o.currency,...(Number.isInteger(v)?{minimumFractionDigits:0}:{})}).replace(/\u202f/g,'\u00a0');
 const text=()=>{
 const picked=o.items.map((x,i)=>[x,counts[i]]).filter(x=>x[1]),known=picked.every(([x])=>x.amount!==null),total=picked.reduce((n,[x,q])=>n+Math.round(x.amount*100)*q,0)/100;
 return {picked,sum:!picked.length?t.choose:known?t.total+' '+money(total):t.confirm,
 body:t.hello+'\n\n'+t.want+'\n'+picked.map(([x,q])=>q+' x '+x.name+(x.price?', '+x.price:'')).join('\n')+(known?'\n\n'+t.total+' '+money(total):'')+'\n\n'+t.name+' '+find('name').value.trim()+(find('note').value.trim()?'\n'+t.note+' '+find('note').value.trim():'')}
 };
 function show(){
 const {picked,sum,body}=text();rows.forEach((r,i)=>{r.querySelector('output').textContent=counts[i];r.querySelector('button').disabled=!counts[i]});
 find('sum').textContent=sum;find('after').hidden=!picked.length;find('send').href='mailto:'+o.email+'?subject='+encodeURIComponent(o.subject)+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'))
 }
 rows.forEach((r,i)=>r.querySelectorAll('button').forEach((b,up)=>b.onclick=()=>{counts[i]=Math.min(99,Math.max(0,counts[i]+(up?1:-1)));show()}));
 find('name').oninput=find('note').oninput=show;
 find('copy').onclick=async()=>{
 const all='To: '+o.email+'\n\n'+text().body;
 try{await navigator.clipboard.writeText(all);find('copy').textContent=t.copied}catch{const t=document.createElement('textarea');t.value=all;form.append(t);t.select();find('copy').textContent=document.execCommand('copy')?t.copied:t.failed;t.remove()}
 setTimeout(()=>{find('copy').textContent=t.copy},2500)
 };
 // The other order buttons lead here, with their product already added.
 document.querySelectorAll('a.buy[href^="mailto:"]').forEach(a=>{
 if(form.contains(a))return;const i=a.dataset.item?o.items.findIndex(x=>x.name===a.dataset.item):0;if(i<0)return;
 if(a.dataset.item){a.textContent=t.add;a.setAttribute('aria-label',t.addItem.replace('{}',()=>a.dataset.item))}
 a.removeAttribute('target');a.href='#order';a.addEventListener('click',()=>{if(!counts[i]||a.dataset.item)counts[i]=Math.min(99,counts[i]+1);show()})
 });
 form.hidden=false;show()
}
function basketHtml(d,preview,mark){
 const items=basketItems(d);if(!items.length)return {section:'',script:''};
 const t=(...x)=>tell(d,...x),section='<section class=order id=order'+(preview?'':' hidden')+'><h2>'+t('Your order')+'</h2><div class=form><ul'+mark('basket')+'>'+items.map(x=>'<li><div><b>'+esc(x.name)+'</b>'+(x.price?'<span'+(x.full?' data-full="'+esc(x.full.price)+'"':'')+'>'+esc(x.price)+'</span>':'')+'</div><div class=step><button type=button aria-label="'+esc(t('One less: {}',x.name))+'">−</button><output aria-label="'+esc(t('How many: {}',x.name))+'">0</output><button type=button aria-label="'+esc(t('One more: {}',x.name))+'">+</button></div></li>').join('')+'</ul><p class=sum data-part=sum role=status>'+t('Choose what you would like.')+'</p><div data-part=after'+(preview?'':' hidden')+'><label>'+t('Your name')+'<input data-part=name maxlength=80 autocomplete=name></label><label>'+t('Anything we should know?')+'<textarea data-part=note rows=2 maxlength=300></textarea></label><div class=act><a class=buy data-part=send href="'+esc(link(d))+'">'+t('Email this order')+'</a><button type=button class=copyOrder data-part=copy>'+t('Copy the order')+'</button></div><p class=hint>'+esc(t('This opens an email to {}. You pay nothing yet.',d.email))+'</p></div></div></section>';
 const words=Object.fromEntries(Object.entries({choose:'Choose what you would like.',total:'Total before delivery:',confirm:'We will confirm the total by email.',hello:'Hello,',want:'I would like to order:',name:'Name:',note:'Note:',copied:'Copied',failed:'Could not copy',copy:'Copy the order',add:'Add'}).map(([k,v])=>[k,t(v)]));
 const data={email:d.email,subject:t('Order for {}',d.brand||t('your shop')),currency:isCurrency(d.currency)?d.currency:'USD',locale:localeOf(d),words:{...words,addItem:t('Add {} to your order','{}')},items};
 return {section,script:preview?'':'<script>('+basketOrder+')('+JSON.stringify(data).replaceAll('<','\\u003c')+')</script>'}
}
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
