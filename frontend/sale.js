// A sale: a lower price, an optional last day, and the old price crossed out next to it. All of it is typed by the seller.
// After the last day the shop's normal price is back by itself, in the editor and on a page that is already online.
const onSale=(d,now=new Date())=>Boolean(designs[d.template]&&hasPrice(d)&&goodPrice(d.sale)&&+d.sale>0&&+d.sale<+d.price&&(!d.saleEnds||isDay(d.saleEnds)&&d.saleEnds>=isoDay(now)));
// A sale price that cannot be used: not a price, nothing, or not lower than a normal price.
const saleFault=d=>Boolean(designs[d.template]&&String(d.sale??'').trim()!==''&&!(goodPrice(d.sale)&&+d.sale>0&&hasPrice(d)&&+d.sale<+d.price));
const saleHelp=d=>hasPrice(d)?'It must be more than 0 and lower than '+priceText(d,d.price)+'.':'Add the normal price first, or take the sale off.';
function saleOf(d,now){
 if(!onSale(d,now))return null;
 const until=d.saleEnds?tell(d,'Until {}',saleDay(d)):'';
 return {now:cost(d),full:cost(noSale(d)),was:priceText(d,d.price),short:priceText(d,d.sale),until}
}
const noSale=d=>({...d,sale:''});
function saleDay(d){const [y,m,n]=d.saleEnds.split('-').map(Number);return new Date(y,m-1,n).toLocaleDateString(languageOf(d)==='en'&&d.currency!=='USD'?'en-GB':localeOf(d),{day:'numeric',month:'long'})}
// The price in a sentence: "£20 each instead of £24, until 5 January".
function priceLine(d){const s=saleOf(d);return s?tell(d,'{} instead of {}',s.now,s.was)+(s.until?', '+s.until.charAt(0).toLowerCase()+s.until.slice(1):''):cost(d)}
// The price on the page. The full price waits in the markup for the day after the sale.
const priceHtml=(d,s,until)=>s?'<span data-full="'+esc(s.full)+'">'+esc(s.now)+'</span> <s class=was><span class=quietly>'+tell(d,'Normal price:')+' </span>'+esc(s.was)+'</s>'+(until&&s.until?' <small class=until>'+esc(s.until)+'</small>':''):esc(cost(d));
const saleBar=(d,s,mark)=>s?'<p class=saleBar'+mark('sale')+'><b>'+tell(d,'Sale')+'</b>'+(s.until?' '+esc(s.until):'')+'</p>':'';
// Copied into exported pages with toString(). It must not use outside variables. The day ends at midnight where the buyer is.
function endSale(ends){
 const [y,m,d]=ends.split('-');if(new Date()<new Date(y,m-1,+d+1))return;
 document.querySelectorAll('[data-full]').forEach(e=>{e.textContent=e.dataset.full});
 document.querySelectorAll('.was,.until,.saleBar').forEach(e=>e.remove())
}
const saleScript=(d,s,preview)=>s&&d.saleEnds&&!preview?'<script>('+endSale+')('+JSON.stringify(d.saleEnds)+')</script>':'';
const saleCss=l=>`.was{font-weight:400;margin-left:.3em}.badge .was{display:block;font-size:.62em;margin:0 0 .1em;order:-1}.until{display:block;font-weight:400;font-size:15px;line-height:1.4}.quietly{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.saleBar{background:${l.pop};color:${l.onPop};text-align:center;font-size:16px;line-height:1.35;padding:10px 20px}.saleBar b{margin-right:.35em}`;
// The sticker on ads and promos: colors that stand out on each background it can land on.
function saleModel(d,l){
 const s=saleOf(d);if(!s)return {};
 const pairs=[[l.pop,l.onPop],[l.ink,l.bg],[l.accent,l.onAccent]],on=c=>pairs.find(p=>contrast(p[0],c)>=1.9)||pairs[1];
 return {sale:{was:s.was,now:s.short,until:s.until,paint:{...Object.fromEntries([l.bg,l.soft,l.accent,l.pop].map(c=>[c,on(c)])),photo:pairs[0]}}}
}
// The box under the price in Words says exactly what buyers will see, or what is missing.
function paintSale(d){
 const bad=priceFault(d)||$('price').validity.valid===false,off=saleFault(d)||$('sale').validity.valid===false;$('priceNote').textContent=bad?priceHelp+' Until then your page says “Price on request” and cannot be downloaded.':'';$('price').setAttribute('aria-invalid',String(bad));$('sale').setAttribute('aria-invalid',String(off));$('saleNote').className=off?'bad':'';
 const wrong=othersFault(d);$('othersNote').textContent=wrong||'One per line, with a price and its own checkout link if you have one.';$('othersNote').className=wrong?'bad':'';
 const s=saleOf(d),typed=d.sale!=='',ended=isDay(d.saleEnds)&&d.saleEnds<isoDay(new Date()),note=$('saleNote');
 $('saleOff').hidden=!typed&&!d.saleEnds;
 note.textContent=s?'Buyers see '+s.now+' with '+s.was+' crossed out. '+(s.until?'After '+saleDay(d)+' the page goes back to '+s.full+' by itself. Download it again now to put the sale online.':'Without a last day, it stays until you take it off and put the page online again.')+(d.pay?' Your checkout must charge the same price on the same days.':'')
 :saleFault(d)||$('sale').validity.valid===false?(hasPrice(d)?'The sale price must be more than 0 and lower than '+priceText(d,d.price)+'.':'Add the normal price first.'):typed&&ended?'This sale is over. The normal price is back.':d.saleEnds&&!typed?'Now add the sale price.':'The normal price is crossed out next to it, so it must be one you really charged. Many countries have rules about this.';
}
$('saleOff').onclick=()=>{$('sale').value='';setField('saleEnds','')};
