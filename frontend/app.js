const $=id=>document.getElementById(id),ids='idea brand item price term who features theme pay email'.split(' '),fields=()=>Object.fromEntries(ids.map(k=>[k,$(k).value.trim()])),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
// Signed-in accounts get their own browser storage, so people sharing a device never see or save each other's work.
const account=document.querySelector('meta[name=account]')?.content||'',store=key=>account?key+':'+account:key;
let tab='web',mobile=false,example=0;
const samples=[$('idea').value,'Offer monthly bookkeeping for freelance designers at $89 per month called Balance Club. Include expense sorting, monthly reports and a review call.','Sell a meal prep workshop for busy parents at $45 called Good Table. Include a live class, five recipes and a grocery list.'];
function parse(raw){
const cut=raw.match(/\s*\b(?:includes?|including|with:)\s+/i);
let head=cut?raw.slice(0,cut.index):raw,details=cut?raw.slice(cut.index+cut[0].length):'';
const nameRule=/\b(?:called|named|brand:)\s+(?:["“]([^"”]+)["”]|([^.,$"“”]+?)(?=\s+(?:for|at|priced)\b|[.,$]|\s*$))/i;
const amount='\\$\\s*([\\d,]+(?:\\.\\d{1,2})?)\\s*(?:(?:per |\\/|a )?(?:month|year|mo|yr)(?:ly)?\\b|annually\\b)?',lead='(?:for|at|priced at|costs?)\\s*';
const billing=head;
let name=head.match(nameRule);if(name)head=head.replace(name[0],' ');
let price=head.match(RegExp('(?:'+lead+')?'+amount,'i'));
if(price)head=head.replace(price[0],' ');
else{
// The price may follow the contents, as in "a guide including maps for $20 called Foo".
price=details.match(RegExp('\\b'+lead+amount,'i'));
if(price){
const late=name?null:details.match(nameRule);
if(late){name=late;details=details.replace(late[0],' ')}
details=details.replace(price[0],' ')
}
}
const tidy=s=>s.replace(/\s+/g,' ').replace(/\s+([.,])/g,'$1').trim();
const period=billing+' '+(price?.[0]||'');
const term=/monthly|per month|a month|\/mo/i.test(period)?'Monthly':/yearly|annually|per year|a year|\/yr|\/year/i.test(period)?'Yearly':'One time';
head=tidy(head).replace(/^(?:(?:i want to |i |please )?(?:sell|offer|launch|build|create)\s+)?(?:a |an |the )?/i,'').replace(/[.\s,"“”]+$/,'');
const at=head.search(/\s+for\s+/i),item=at<0?head:head.slice(0,at),who=at<0?'':head.slice(at).replace(/^\s+for\s+/i,'');
return {brand:(name?.[1]||name?.[2])?.trim()||item.split(' ').slice(0,3).map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' '),item:item.charAt(0).toUpperCase()+item.slice(1),who,price:price?.[1].replaceAll(',','')||'',term,features:tidy(details),theme:$('theme').options[/hike|hiking|travel|outdoor|trail/i.test(raw)?0:/food|meal|art |cook|recipe/i.test(raw)?2:1].value,pay:'',email:''}}
function art(){
let n=$('theme').selectedIndex;
let hills=Array.from({length:52},(_,i)=>{let x=i*13,y=412+56*Math.sin(i/140*10),h=28+Math.cos(i*33)*16;return '<path fill="#102f30" d="M'+x+' '+y+'l-16 0 16 -'+h+' 16 '+h+'v150h-32V'+y+'"/>'}).join('');
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 500" role="img" aria-label="Decorative print">'+[
'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#fc815b"/><stop offset="1" stop-color="#ffdf94"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H640V500H0Z"/><circle fill="#ffedab" cx="390" cy="177" r="113"/><path fill="#d36146" d="M0 220L110 143 231 224 350 188 420 219 532 150 640 200V500H0Z"/><path fill="#387872" d="M0 165L143 267 272 311 492 234 640 125V500H0Z"/><path fill="#184946" d="M0 218Q270 390 640 229V500H0Z"/><path fill="#f6be74" d="M280 312Q392 315 309 347T463 500H156Q110 409 267 370T280 312"/>'+hills+'<path stroke="#182d2b" stroke-width="4" fill="none" d="M120 95q12 0 20 10q6 -10 20 -10M160 72q9 0 15 8q5 -8 14 -8"/>',
'<rect width="640" height="500" fill="#1c1845"/><circle cx="320" cy="250" r="166" fill="#927aff"/>'+Array.from({length:21},(_,i)=>'<ellipse cx="320" cy="250" rx="272" ry="78" stroke="#dbffad" stroke-width="2" fill="none" transform="rotate('+(i*5-75)+' 320 250)"/>').join(''),
'<rect width="640" height="500" fill="#ffb5a1"/>'+[0,1,2,3].map(i=>'<g transform="translate('+(i%2*320+160)+' '+(i<2?110:390)+')">'+Array.from({length:12},(_,j)=>'<ellipse cy="-79" rx="29" ry="78" fill="'+['#ed5121','#ffed9c','#285449','#ed5121'][i]+'" transform="rotate('+j*30+')"/>').join('')+'<circle r="44" fill="#fff3cc"/></g>').join('')][n]+'</svg>'}
function link(d){
if(d.pay){try{let u=new URL(d.pay);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
return d.email&&$('email').validity.valid?'mailto:'+d.email+'?subject='+encodeURIComponent('Order inquiry: '+d.item):''}
const amountText=v=>Number.isFinite(+v)?(+v).toLocaleString('en-US',{style:'currency',currency:'USD'}).replace(/\.00$/,''):'$'+v;
const cost=d=>d.price===''?'Price on request':amountText(d.price)+({'Monthly':' / month','Yearly':' / year'}[d.term]||'');
function page(d){
let url=link(d),[bg,ink]=brandColors(d);
return '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=referrer content=no-referrer><title>'+esc(d.brand)+'</title><style>*{box-sizing:border-box}body{margin:auto;max-width:1280px;background:'+bg+';color:'+ink+';font:17px Arial;overflow-wrap:anywhere}header,footer{display:flex;justify-content:space-between;padding:24px 6%;align-items:center;gap:16px}header{border-bottom:1px solid #0002;font:bold 22px Georgia}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;min-height:490px}main>div{padding:12% 10%;align-self:center}main img{width:100%;height:100%;min-height:0;object-fit:cover;position:absolute;inset:0}.reel{position:absolute;inset:0;display:flex;align-items:end;justify-content:center;gap:9px;padding:18px 0;background:#1e2036}.reel .shot{visibility:hidden}.reel input{position:absolute;opacity:0;width:1px;height:1px}.reel input:checked+.shot{visibility:visible}.reel label{position:relative;z-index:1;display:block;cursor:pointer;width:min(19%,64px);aspect-ratio:1;border-radius:10px;border:2px solid #ffffff99;background-size:cover;background-position:center;box-shadow:0 2px 8px #0005}.reel input:checked+img+label{border:3px solid white;transform:translateY(-5px)}.reel input:focus-visible+img+label{outline:4px solid #a99aff}main figure{margin:0;position:relative;overflow:hidden}main figure svg{position:absolute;inset:0;height:100%;border-radius:0;aspect-ratio:auto}svg{width:100%;border-radius:48% 48% 8px 8px;aspect-ratio:4/5}h1{font:normal clamp(38px,6vw,84px)/1 Georgia;letter-spacing:-.045em;margin:16px 0}p{line-height:1.55;white-space:pre-line}small{font:bold 11px Arial;letter-spacing:1.6px;text-transform:uppercase}a{color:inherit;font:15px Arial}b{display:block;margin:24px 0 15px;font-size:22px}.buy{display:inline-block;border-radius:32px;padding:16px 24px;background:'+ink+';color:'+bg+';text-decoration:none;font-weight:bold}footer{border-top:1px solid #0002;font-size:14px;flex-wrap:wrap}@media(max-width:560px){main{display:flex;flex-direction:column-reverse;align-items:stretch}main figure{width:100%;aspect-ratio:1/1;min-height:280px}main>div{align-self:stretch;padding:8%}svg{aspect-ratio:640/500;border-radius:14px;margin-bottom:24px}}'+layoutCss(d)+'</style><header>✳ '+esc(d.brand)+'</header><main><div>'+(d.who?'<small>For '+esc(d.who)+'</small>':'')+'<h1>'+esc(d.headline||d.item)+'</h1>'+(d.headline&&d.headline!==d.item?'<strong>'+esc(d.item)+'</strong>':'')+'<p>'+esc(d.features)+'</p><b>'+esc(cost(d))+'</b>'+(url?'<a class="buy" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(d.callout||(d.pay?'Go to checkout':'Request by email'))+'</a>':'<span>Orders opening soon</span>')+'</div><figure>'+visual(d)+'</figure></main>'+faq(d)+[['Delivery',d.delivery],['Refunds',d.policy]].filter(x=>x[1]).map(([k,v])=>'<section style="padding:0 6% 24px"><small>'+k+'</small><p>'+esc(v)+'</p></section>').join('')+'<footer>© '+esc(d.brand)+(d.email&&$('email').validity.valid?'<a href="mailto:'+esc(d.email)+'">'+esc(d.email)+'</a>':'')+'</footer></html>'}
function copy(d){
let action=d.pay&&link(d)?'Order here: '+link(d):link(d)?'Email '+d.email+' to order.':'Coming soon.';
return [['Social post',[d.who?'For '+d.who+' ✦':'',d.item+' by '+d.brand,d.features,cost(d),action].filter(Boolean).join('\n')],['Short ad',d.brand+' | '+d.item+' · '+cost(d)+'\n'+action],['Launch email','Subject: Introducing '+d.item+'\n\nHi,\n\n'+(d.who?'We made this for '+d.who+'. ':'')+'Here’s what you’ll find in our new offer, '+d.item+'.\n\n'+d.features+'\n\n'+cost(d)+'\n'+action+'\n\n'+d.brand]]}
function download(name,data,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function render(){
let d=fields(),web=tab==='web',stage=$('stage');
disposeMotion();disposeMotion=()=>{};stylePanel(d);$('motion').className='';showMedia(d);stage.className=web?"":"adview";persist(d);if(panels(d))return;if(tab==='motion')return motionPanel(d);
$('web').className=web?'on':'';$('ads').className=web?'':'on';$('phone').hidden=!web;$('download').textContent=web?'↓ Export HTML':'↓ Save copy';
$('notice').textContent=d.pay&&!link(d)?'Enter a valid HTTPS checkout link.':d.email&&!$('email').validity.valid?'Check your contact email.':link(d)?d.pay?'Checkout linked. Verify the price and billing period before sharing.':'Email inquiries enabled. Payment is arranged separately.':'Preview only. Add a checkout link or email under Checkout & inquiries to take orders.';
if(web){stage.innerHTML='<iframe title="Storefront preview" sandbox></iframe>';let frame=stage.firstChild;frame.style.maxWidth=mobile?'375px':'100%';frame.srcdoc=page(d).replace(/<a /g,'<a style="pointer-events:none" tabindex="-1" ');return}
stage.innerHTML=adEditor(d)+copy(d).map(([title,body])=>'<div class=card><div class=row><h3>'+title+'</h3><button>Copy</button></div><p>'+esc(body)+'</p></div>').join('');
stage.querySelectorAll('.card button:not(#graphic)').forEach(b=>b.onclick=async()=>{let p=b.parentNode.nextSibling;try{await navigator.clipboard.writeText(p.innerText);b.textContent='Copied'}catch{getSelection().selectAllChildren(p);b.textContent='Selected'}});
$('graphic').onclick=()=>saveAd(d);
$('dimensions').onchange=e=>{formatIndex=Number(e.target.value);render();$('dimensions').focus({preventScroll:true})}
}
function fill(d){for(let k of ids)if(typeof d[k]==='string')$(k).value=d[k].slice(0,$(k).maxLength>0?$(k).maxLength:undefined);render()}
$('generate').onclick=()=>{let d=parse($('idea').value.trim());if(!d.item){$('status').textContent='Enter a product or service first.';return}if(fields().brand||fields().item){let idea=$('idea').value;projects[active].idea=originalIdea;addProject({...d,idea})}else{originalIdea=$('idea').value;fill({...defaults,...d,...Object.fromEntries(Object.keys(styleDefaults).map(k=>[k,fields()[k]])),media:fields().media,picture:fields().picture,pictureB:fields().pictureB,pictureC:fields().pictureC,layout:fields().layout,cover:fields().cover});syncChecks()}$('status').textContent='New project ready. Review the fields and reconnect checkout for this offer.'};
$('examples').onclick=()=>{let idea=samples[++example%3];addProject({...parse(idea),idea})};
ids.forEach(k=>$(k).oninput=()=>{$('status').textContent=k==='idea'?'Generate to apply your new description.':'';render()});
$('motion').onclick=()=>{tab='motion';render()};$('web').onclick=()=>{tab='web';render()};$('ads').onclick=()=>{tab='ads';render()};$('phone').onclick=()=>{mobile=!mobile;$('phone').textContent=mobile?'Desktop':'Mobile';render()};
$('download').onclick=()=>{let d=fields();if(!d.item||!d.brand||!$('price').validity.valid||d.pay&&!link(d)||!$('email').validity.valid){$('status').textContent='Check the business name, offer, price and contact fields.';$('contact').open=true;return}
if(tab==='web')download('index.html',page(d),'text/html');else download('launch-copy.txt',copy(d).map(pair=>pair.join('\n')).join('\n\n'),'text/plain')};
