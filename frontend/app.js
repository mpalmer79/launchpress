const $=id=>document.getElementById(id),ids='idea brand item price term who features theme pay email'.split(' '),fields=()=>Object.fromEntries(ids.map(k=>[k,$(k).value.trim()])),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
// Signed-in accounts get their own browser storage, so people sharing a device never see or save each other's work.
const account=document.querySelector('meta[name=account]')?.content||'',store=key=>account?key+':'+account:key;
let tab='web',mobile=false,example=0;
const later=typeof requestAnimationFrame==='function'?requestAnimationFrame:fn=>fn();
const samples=[$('idea').value,'Offer monthly bookkeeping for freelance designers at $89 per month called Balance Club. Include expense sorting, monthly reports and a review call.','Sell a meal prep workshop for busy parents at $45 called Good Table. Include a live class, five recipes and a grocery list.'];
function art(){
let n=$('theme').selectedIndex;
let hills=Array.from({length:52},(_,i)=>{let x=i*13,y=412+56*Math.sin(i/140*10),h=28+Math.cos(i*33)*16;return '<path fill="#102f30" d="M'+x+' '+y+'l-16 0 16 -'+h+' 16 '+h+'v150h-32V'+y+'"/>'}).join('');
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 500" role="img" aria-label="Decorative print">'+[
'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#fc815b"/><stop offset="1" stop-color="#ffdf94"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H640V500H0Z"/><circle fill="#ffedab" cx="390" cy="177" r="113"/><path fill="#d36146" d="M0 220L110 143 231 224 350 188 420 219 532 150 640 200V500H0Z"/><path fill="#387872" d="M0 165L143 267 272 311 492 234 640 125V500H0Z"/><path fill="#184946" d="M0 218Q270 390 640 229V500H0Z"/><path fill="#f6be74" d="M280 312Q392 315 309 347T463 500H156Q110 409 267 370T280 312"/>'+hills+'<path stroke="#182d2b" stroke-width="4" fill="none" d="M120 95q12 0 20 10q6 -10 20 -10M160 72q9 0 15 8q5 -8 14 -8"/>',
'<rect width="640" height="500" fill="#1c1845"/><circle cx="320" cy="250" r="166" fill="#927aff"/>'+Array.from({length:21},(_,i)=>'<ellipse cx="320" cy="250" rx="272" ry="78" stroke="#dbffad" stroke-width="2" fill="none" transform="rotate('+(i*5-75)+' 320 250)"/>').join(''),
'<rect width="640" height="500" fill="#ffb5a1"/>'+[0,1,2,3].map(i=>'<g transform="translate('+(i%2*320+160)+' '+(i<2?110:390)+')">'+Array.from({length:12},(_,j)=>'<ellipse cy="-79" rx="29" ry="78" fill="'+['#ed5121','#ffed9c','#285449','#ed5121'][i]+'" transform="rotate('+j*30+')"/>').join('')+'<circle r="44" fill="#fff3cc"/></g>').join('')][n]+'</svg>'}
// Where the finished page lives, once the seller has put it online. Print and wording lead there.
function siteLink(d){try{const u=new URL(d.site);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
const siteText=d=>siteLink(d).replace(/^https:\/\/(www\.)?/,'').replace(/\/(index\.html)?$/,'');
function link(d){
if(d.pay){try{let u=new URL(d.pay);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return ''}
const b=briefOf(d);
return d.email&&$('email').validity.valid?'mailto:'+d.email+'?subject='+encodeURIComponent(tell(d,b?pageActions[b.action][1]:'Order inquiry: {}',b&&d.others?d.brand||d.item:d.item)):phoneOK(d.phone)?phoneLink(d.phone):''}
// Code, name, how it is written before a number, after a number, and the words that may also mean something else.
const currencies=[
['USD','US dollar','US\\$','usd|us dollars','dollars|bucks'],['CAD','Canadian dollar','CA\\$|C\\$|CAD\\s?\\$?','cad|canadian dollars'],['AUD','Australian dollar','AU\\$|A\\$|AUD\\s?\\$?','aud|australian dollars'],['NZD','New Zealand dollar','NZ\\$|NZD\\s?\\$?','nzd|new zealand dollars'],['SGD','Singapore dollar','S\\$|SGD\\s?\\$?','sgd|singapore dollars'],['HKD','Hong Kong dollar','HK\\$|HKD\\s?\\$?','hkd|hong kong dollars'],
['GBP','British pound','£|GBP','£|gbp|quid','pounds'],['EUR','Euro','€|EUR','€|eur|euros?'],['CHF','Swiss franc','CHF|Fr\\.','chf|swiss francs|francs'],['SEK','Swedish krona','SEK','sek|swedish kronor|kronor'],['NOK','Norwegian krone','NOK','nok|norwegian kroner'],['DKK','Danish krone','DKK','dkk|danish kroner'],['PLN','Polish zloty','PLN|zł','pln|zł|zloty|zlotys'],['CZK','Czech koruna','CZK|Kč','czk|kč|koruna'],
['INR','Indian rupee','₹|INR|Rs\\.?','₹|inr|rs|rupees'],['JPY','Japanese yen','¥|JPY','¥|jpy|yen'],['PHP','Philippine peso','₱|PHP','php|philippine pesos'],['MXN','Mexican peso','MX\\$|MXN\\s?\\$?','mxn|mexican pesos|pesos'],['BRL','Brazilian real','R\\$|BRL','brl|reais'],['ZAR','South African rand','ZAR','zar','rand'],['NGN','Nigerian naira','₦|NGN','ngn|naira'],['KES','Kenyan shilling','KES|KSh','kes|ksh|kenyan shillings'],['AED','UAE dirham','AED','aed|dirhams']];
const isCurrency=v=>currencies.some(c=>c[0]===v);
const moneyText=(v,code)=>Number(v).toLocaleString('en-US',{style:'currency',currency:isCurrency(code)?code:'USD'}).replace(/\u00a0/g,' ');
// Finds which currency a sentence uses and writes its prices with a plain $, the way the parser reads them.
function readMoney(raw){
 const number='(\\d[\\d.,]*\\d|\\d)',plain=n=>/^\d{1,3}(?:\.\d{3})*,\d{1,2}$/.test(n)?n.replaceAll('.','').replace(',','.'):/^\d{1,3}(?:\.\d{3})+$/.test(n)?n.replaceAll('.',''):n,signs=/[$£€₹¥₱₦]/.test(raw);
 let best=null;
 for(const [code,,before,after,words] of currencies){
 const rule='(?<![\\p{L}\\d$])(?:'+before+')\\s?'+number+'|'+(['CAD','AUD','NZD','SGD','HKD','USD','MXN'].includes(code)?'\\$?':'(?<![$\\d.,])')+number+'\\s?(?:'+after+(words&&!signs?'|(?:'+words+')(?!\\s+of\\b)':'')+')(?![\\p{L}\\d])';
 // Browsers from before 2023 cannot read this rule. They keep reading dollars.
 let found;try{found=raw.match(RegExp(rule,'iu'))}catch{return {text:raw.replace(/\b(\d[\d,]*(?:\.\d{1,2})?)\s*(?:dollars|usd|bucks)\b/gi,'$$$1'),currency:'USD'}}
 if(found&&(!best||found.index<best.at))best={at:found.index,code,rule}
 }
 if(!best)return {text:raw,currency:'USD'};
 return {text:raw.replace(RegExp(best.rule,'giu'),(_,a,b)=>'$'+plain(a||b)),currency:best.code}
}
const amountText=(v,code)=>Number.isFinite(+v)?moneyText(v,code).replace(/\.00$/,''):'$'+v;
// One rule for every price, wherever it is typed. Empty means "on request" and 0 is a real price, shown as it is.
// A price that breaks the rule stays in its box so it can be put right, but no page, ad, post or order form ever shows it.
const mostPrice=999999.99,priceHelp='Enter a price such as 24 or 24.50, or leave it empty.';
const goodPrice=v=>/^(\d+(\.\d{1,2})?|\.\d{1,2})$/.test(String(v??'').trim())&&+v<=mostPrice;
const hasPrice=d=>goodPrice(d.price),priceFault=d=>String(d.price??'').trim()!==''&&!hasPrice(d);
// Only a price that comes back every month or year is not paid once. A project that does not say pays once.
const isOnce=d=>!['Monthly','Yearly'].includes(d.term);
// A page with a brief says nothing about a price it does not have.
const cost=d=>{if(!hasPrice(d))return briefOf(d)?'':tell(d,'Price on request');const price=priceText(d,onSale(d)?d.sale:d.price),per={'Monthly':'{} / month','Yearly':'{} / year'}[d.term];return per?tell(d,per,price):perUnit(d,price,d.unit)};
function page(d,preview){
if(designs[d.template])return studioPage(d,preview);
let url=link(d),[bg,ink]=brandColors(d);
return '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=referrer content=no-referrer><title>'+esc(d.brand)+'</title><style>*{box-sizing:border-box}body{margin:auto;max-width:1280px;background:'+bg+';color:'+ink+';font:17px Arial;overflow-wrap:anywhere}header,footer{display:flex;justify-content:space-between;padding:24px 6%;align-items:center;gap:16px}header{border-bottom:1px solid #0002;font:bold 22px Georgia}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;min-height:490px}main>div{padding:12% 10%;align-self:center}main img{width:100%;height:100%;min-height:0;object-fit:cover;position:absolute;inset:0}.reel{position:absolute;inset:0;display:flex;align-items:end;justify-content:center;gap:9px;padding:18px 0;background:#1e2036}.reel .shot{visibility:hidden}.reel input{position:absolute;opacity:0;width:1px;height:1px}.reel input:checked+.shot{visibility:visible}.reel label{position:relative;z-index:1;display:block;cursor:pointer;width:min(19%,64px);aspect-ratio:1;border-radius:10px;border:2px solid #ffffff99;background-size:cover;background-position:center;box-shadow:0 2px 8px #0005}.reel input:checked+img+label{border:3px solid white;transform:translateY(-5px)}.reel input:focus-visible+img+label{outline:4px solid #a99aff}main figure{margin:0;position:relative;overflow:hidden}main figure svg{position:absolute;inset:0;height:100%;border-radius:0;aspect-ratio:auto}svg{width:100%;border-radius:48% 48% 8px 8px;aspect-ratio:4/5}h1{font:normal clamp(38px,6vw,84px)/1 Georgia;letter-spacing:-.045em;margin:16px 0}p{line-height:1.55;white-space:pre-line}small{font:bold 11px Arial;letter-spacing:1.6px;text-transform:uppercase}a{color:inherit;font:15px Arial}b{display:block;margin:24px 0 15px;font-size:22px}.buy{display:inline-block;border-radius:32px;padding:16px 24px;background:'+ink+';color:'+bg+';text-decoration:none;font-weight:bold}footer{border-top:1px solid #0002;font-size:14px;flex-wrap:wrap}@media(max-width:560px){main{display:flex;flex-direction:column-reverse;align-items:stretch}main figure{width:100%;aspect-ratio:1/1;min-height:280px}main>div{align-self:stretch;padding:8%}svg{aspect-ratio:640/500;border-radius:14px;margin-bottom:24px}}'+layoutCss(d)+(frames(d).length>4?'.reel label{width:min(64px,calc((100% - 99px)/'+frames(d).length+'))}':'')+'</style><header>✳ '+esc(d.brand)+'</header><main><div>'+(d.who?'<small>For '+esc(d.who)+'</small>':'')+'<h1>'+esc(d.headline||d.item)+'</h1>'+(d.headline&&d.headline!==d.item?'<strong>'+esc(d.item)+'</strong>':'')+'<p>'+esc(d.features)+'</p><b>'+esc(cost(d))+'</b>'+(url?'<a class="buy" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(d.callout||(d.pay?'Go to checkout':'Request by email'))+'</a>':'<span>Orders opening soon</span>')+'</div><figure>'+visual(d)+'</figure></main>'+faq(d)+[['Delivery',d.delivery],['Refunds',d.policy]].filter(x=>x[1]).map(([k,v])=>'<section style="padding:0 6% 24px"><small>'+k+'</small><p>'+esc(v)+'</p></section>').join('')+'<footer>© '+esc(d.brand)+(d.email&&$('email').validity.valid?'<a href="mailto:'+esc(d.email)+'">'+esc(d.email)+'</a>':'')+sourcesHtml(d)+'</footer></html>'}
function download(name,data,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function render(){
const d=fields(),stage=$('stage');
disposeMotion();disposeMotion=()=>{};stylePanel(d);showMedia(d);persist(d);remember(d);paintShell(d);followCoach();
if(tab==='board'&&!studio(d))tab='web';
if(paintLaunch(d)||panels(d))return;
if(tab==='board')return showBoard(d);
if(tab==='motion')return motionPanel(d);
if(tab==='web')return showPage(d);
showAds(d)
}
// Several fields can change in one step, so the page is redrawn once per frame.
let queued=false;
function refresh(){if(queued)return;queued=true;later(()=>{queued=false;render()})}
function fill(d){for(let k of ids)if(typeof d[k]==='string')$(k).value=d[k].slice(0,$(k).maxLength>0?$(k).maxLength:undefined);render()}
const usedFields=()=>fields().brand||fields().item;
$('generate').onclick=()=>{
const idea=$('idea').value.trim(),d=starter(idea);
if(!d.item){$('status').textContent='Say what you sell first.';return}
if(usedFields()){projects[active].idea=originalIdea;addProject(d)}else{originalIdea=idea;fill({...defaults,...d});syncChecks()}
$('status').textContent='New page ready. Your other pages are in the menu at the top.'
};
$('examples').onclick=()=>{$('idea').value=samples[++example%3]};
ids.forEach(k=>$(k).oninput=()=>{$('status').textContent='';refresh()});
for(const [id,name] of [['board','board'],['web','web'],['ads','ads'],['motion','motion']])$(id).onclick=()=>{tab=name;$('status').textContent='';render()};
$('narrow').onclick=()=>{mobile=true;render()};$('wide').onclick=()=>{mobile=false;render()};
