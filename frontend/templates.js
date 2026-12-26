// Turns a project into a finished page. page(d) in app.js sends projects without a template to the 1.7 page instead.
const capital=s=>s.charAt(0).toUpperCase()+s.slice(1);
// "a, b and c" or one per line. Commas inside numbers stay together.
function listOf(text){
 const s=String(text||'').trim();
 if(/\n/.test(s))return s.split('\n').map(x=>capital(x.replace(/^[-*•\s]+/,'').replace(/[.;,\s]+$/,''))).filter(Boolean);
 const parts=s.split(/[,;]\s+|[.!]\s+(?=[A-Z0-9])/).map(x=>x.trim()).filter(Boolean),last=parts.pop()||'';
 const cut=last.match(/^(.*?\S)\s+and\s+(.*)$/i);
 // Without commas, "salt and pepper" is one thing but "ten recipes and a list" is two.
 if(cut&&(parts.length||/\s/.test(cut[1]))&&!/^and\s/i.test(last))parts.push(cut[1],cut[2]);else parts.push(last.replace(/^and\s+/i,''));
 return parts.map(x=>capital(x.replace(/[.;,\s]+$/,'').trim())).filter(Boolean)
}
const lowerFirst=s=>/^[A-Z][a-z]*(\s|$)/.test(s)&&!/^(I|A4|A5)\b/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s;
const sentence=items=>items.length<2?items.map(lowerFirst).join(''):items.slice(0,-1).map(lowerFirst).join(', ')+' and '+lowerFirst(items.at(-1));
const pairs=text=>String(text||'').split('\n').map(line=>line.trim()).filter(Boolean).map(line=>{const at=line.search(/:\s/);return at>0&&at<60?[line.slice(0,at).trim(),line.slice(at+1).trim()]:[line,'']});
// "Bowls: 30 each https://…", one per line. A price with its own sign keeps it. One without follows the page.
function offers(d){
 return String(d.others||'').split('\n').slice(0,12).map(line=>{
 const web=line.match(/https?:\/\/\S+/)?.[0]||'',text=line.replace(web,'').trim(),money=readMoney(text),signed=money.text.match(/^(.*?)[\s:,-]*\$\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(.{0,24})$/),bare=signed?null:text.match(/^(.*?)\s*[:,]\s*(\d[\d,]*(?:\.\d{1,2})?)\s*((?:each|apiece|per \w+|a \w+)?(?:\s*and up)?)$/i),m=signed||bare;
 let url='';try{const u=new URL(web);if(u.protocol==='https:'&&!u.username&&!u.password)url=u.href}catch{}
 const name=(m?m[1]:text).replace(/[\s:,-]+$/,'').slice(0,90),dollars=/dollar/i.test(currencies.find(c=>c[0]===d.currency)?.[1]||'dollar'),code=signed&&!(money.currency==='USD'&&dollars&&!/US\$|usd/i.test(text))?money.currency:d.currency;
 if(!url&&!d.pay&&link(d))url='mailto:'+d.email+'?subject='+encodeURIComponent('Order inquiry: '+name);
 return {name:capital(name),price:m?amountText(m[2].replaceAll(',',''),code)+(m[3]?' '+m[3].trim():''):'',url}
 }).filter(o=>o.name)
}
function content(d){
 const items=listOf(d.features),url=link(d),soon=!url;
 return {items,url,brand:d.brand||'Your brand',item:d.item||'Your offer',who:d.who,title:d.headline||d.item||'Your offer',price:cost(d),
 eyebrow:(d.item||'')+(d.who?' for '+d.who:''),
 sub:d.subhead||(items.length?'Includes '+(items.length>4||items.length>2&&items.join().length>120?sentence(items.slice(0,2)).replace(/ and (?!.* and )/,', ')+' and more.':sentence(items)+'.'):d.who?'Made for '+d.who+'.':''),
 cta:soon?'Orders opening soon':d.callout||(d.pay?'Order now':'Request yours'),
 benefits:pairs(d.benefits),about:d.about,aboutName:d.aboutName,
 faqs:[[d.question,d.answer],[d.questionB,d.answerB],[d.questionC,d.answerC]].filter(([q,a])=>q&&a),
 closing:d.closing||(d.headline&&d.headline!==d.item?d.item:'Ready when you are.')}
}
const sectionWords={Atelier:['What’s included','Why you’ll like it','The maker','Good to know'],Poster:['You get','Why it’s good','Who’s behind it','Questions'],Grid:['Included','Reasons','About','Details'],Nocturne:['Everything inside','Worth knowing','Meet the maker','Questions, answered'],Market:['What’s in it','The good bits','Hello from us','Handy to know'],Fieldbook:['Packed inside','Why bring it','Your guide','Before you go']};
const tick='<svg class=tick viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function studioPage(d,preview){
 const c=content(d),l=look(d),words=sectionWords[l.name]||sectionWords.Atelier,name=l.name;
 const mark=k=>preview?' data-edit="'+k+'"':'';
 const list=frames(d),picture=(src,i)=>'<img src="'+src+'" alt="'+esc(photoList[photos.indexOf(src)]||(d.item||'Product')+(i?', photo '+(i+1):''))+'"'+(i?' loading=lazy':'')+'>';
 const hero=list.length?picture(list[0],0):illustration(d,1000,1000).replace('width="1000" height="1000"','');
 const buy=(extra='')=>c.url?'<a class="buy'+extra+'"'+mark('callout')+' target="_blank" rel="noopener noreferrer" href="'+esc(c.url)+'">'+esc(c.cta)+'</a>':'<span class="buy soon'+extra+'"'+mark('pay')+'>'+esc(c.cta)+'</span>';
 const size=c.title.length>58?' xl':c.title.length>30?' lg':'';
 const title='<h1 class="title'+size+'"'+mark('headline')+'>'+(name==='Atelier'?esc(c.title).replace(/(\S+)$/,'<em>$1</em>'):esc(c.title))+'</h1>';
 const eyebrow=c.eyebrow&&c.eyebrow!==c.title?'<p class=eyebrow'+mark('item')+'>'+esc(c.eyebrow)+'</p>':'';
 const sub=c.sub?'<p class=sub'+mark('subhead')+'>'+esc(c.sub)+'</p>':'';
 const price='<p class=price'+mark('price')+'>'+esc(c.price)+'</p>';
 const figure='<figure class=shot'+mark('photos')+'>'+hero+'</figure>';
 const badge='<div class=badge'+mark('price')+' aria-hidden="true"><span>'+esc(c.price)+'</span></div>';
 const heroes={
 Atelier:'<div class=copy>'+eyebrow+title+sub+'<div class=act>'+buy()+price+'</div></div>'+figure,
 Poster:'<div class=copy>'+eyebrow+title+'</div><div class=lower>'+figure+badge+'<div class=side>'+sub+'<div class=act>'+buy()+price+'</div></div></div>',
 Grid:'<div class=facts><p'+mark('item')+'>'+esc(c.item)+'</p><p'+mark('who')+'>'+(c.who?'For '+esc(c.who):'')+'</p><p'+mark('price')+'>'+esc(c.price)+'</p></div>'+title+'<div class=lower><div class=side>'+sub+'<div class=act>'+buy()+'</div></div>'+figure+'</div>',
 Nocturne:'<div class=copy>'+eyebrow+title+sub+'<div class=act>'+buy()+price+'</div></div>'+figure,
 Market:'<div class=copy>'+eyebrow+title+sub+'<div class=act>'+buy()+price+'</div></div><div class=wrap>'+figure+badge+'</div>',
 Fieldbook:figure+'<div class=card>'+eyebrow+title+sub+'<div class=act>'+buy()+price+'</div></div>'
 };
 const included=c.items.length?'<section class=inc id=included><h2>'+words[0]+'</h2><ul class="n'+Math.min(c.items.length,6)+'"'+mark('features')+'>'+c.items.map((x,i)=>'<li><span class=no aria-hidden="true">'+(name==='Fieldbook'||name==='Market'?tick:String(i+1).padStart(2,'0'))+'</span><span>'+esc(x)+'</span></li>').join('')+'</ul></section>':'';
 const more=list.slice(1),gallery=more.length?'<section class=gal'+mark('photos')+' aria-label="More photos">'+more.map((src,i)=>'<figure>'+picture(src,i+1)+'</figure>').join('')+'</section>':'';
 const extra=offers(d),also=extra.length?'<section class=also id=more><h2>Also available</h2><ul'+mark('others')+'>'+extra.map(o=>'<li><h3>'+esc(o.name)+'</h3>'+(o.price?'<span class=cost>'+esc(o.price)+'</span>':'')+(o.url?'<a class="buy sm" target="_blank" rel="noopener noreferrer" aria-label="'+esc((o.url.startsWith('https')?'Order':'Ask about')+' '+o.name)+'" href="'+esc(o.url)+'">'+(o.url.startsWith('https')?'Order':'Ask')+'</a>':'')+'</li>').join('')+'</ul></section>':'';
 const benefits=c.benefits.length?'<section class=ben><h2>'+words[1]+'</h2><div class=set'+mark('benefits')+'>'+c.benefits.map(([t,x])=>'<div><h3>'+esc(t)+'</h3>'+(x?'<p>'+esc(x)+'</p>':'')+'</div>').join('')+'</div></section>':'';
 const about=c.about?'<section class=about id=about><h2>'+words[2]+'</h2><div><p class=quote'+mark('about')+'>'+esc(c.about)+'</p>'+(c.aboutName?'<p class=by'+mark('aboutName')+'>'+esc(c.aboutName)+'</p>':'')+'</div></section>':'';
 const notes=[...c.faqs.map(([q,a],i)=>[q,a,['answer','answerB','answerC'][i]]),...(d.delivery?[['How will I receive it?',d.delivery,'delivery']]:[]),...(d.policy?[['What is the refund policy?',d.policy,'policy']]:[])];
 const faqs=notes.length?'<section class=faq id=questions><h2>'+words[3]+'</h2><div>'+notes.map(([q,a,k],i)=>'<details'+(i||!preview?'':' open')+mark(k)+'><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</div></section>':'';
 const close='<section class=close><h2'+mark('closing')+'>'+esc(c.closing)+'</h2><p class=price'+mark('price')+'>'+esc(c.price)+'</p>'+buy()+'</section>';
 const mail=d.email&&$('email').validity.valid?'<a'+mark('email')+' href="mailto:'+esc(d.email)+'">'+esc(d.email)+'</a>':'';
 const nav=[[included,'included',words[0]],[also,'more','Also available'],[about,'about',words[2]],[notes.length,'questions','Questions']].filter(x=>x[0]).map(([,id,label])=>'<a href="#'+id+'">'+label+'</a>').join('');
 const icon=logoSrc(d,64).replaceAll("'",'%27'),plate=logoPlate(d,l.bg);
 const description=(c.eyebrow+'. '+c.sub).slice(0,155);
 return '<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=referrer content=no-referrer><meta name=theme-color content="'+l.bg+'"><meta name=description content="'+esc(description)+'"><title>'+esc(c.brand+(c.item!==c.brand?' | '+c.item:''))+'</title>'+(d.logo==='None'?'':'<link rel=icon href="'+icon+'">')+'<style>'+fontCss(l.design.fonts)+'</style><style>'+pageCss(l)+'</style></head><body class="'+name+(list.length?' photo':' drawn')+'"><a class=skip href="#main">Skip to content</a><header><span class=brand'+mark('brand')+'>'+(d.logo==='None'?'':'<img'+(ownLogo(d)?' class=own'+(plate?' style="background:'+plate+';padding:5px;border-radius:7px"':''):'')+' alt="'+(d.logo==='Only'?esc(c.brand):'')+'" src="'+icon+'">')+(d.logo==='Only'?'':esc(c.brand))+'</span><nav aria-label="Page sections">'+nav+'</nav>'+buy(' sm')+'</header><main id=main><section class=hero>'+heroes[name]+'</section>'+included+gallery+also+benefits+about+faqs+close+'</main><footer><span>© '+esc(c.brand)+'</span>'+mail+'</footer>'+(c.url?'<div class=bar><span>'+esc(c.price)+'</span>'+buy(' sm')+'</div>':'')+'</body></html>'
}
function pageCss(l){
 const {bg,ink,accent,soft,pop,onAccent,onPop,link:tint}=l,line=mix(bg,ink,.18),quiet=mix(bg,ink,.76),head='"'+l.design.head+'"',body='"'+l.design.body+'"';
 const base=`*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}body{margin:0;background:${bg};color:${ink};font:400 17px/1.6 ${body},system-ui,sans-serif;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
h1,h2,h3,p,ul,figure{margin:0;padding:0}ul{list-style:none}img,.shot svg{display:block;width:100%;height:100%;object-fit:cover}a{color:inherit}
h1,h2,.brand{font-family:${head},Georgia,serif;font-weight:${l.design.weight};text-wrap:balance}
header{display:flex;align-items:center;gap:28px;padding:22px var(--x);--x:clamp(20px,5vw,72px)}.brand{font-size:24px;line-height:1.1;margin-right:auto;display:flex;align-items:center;gap:11px}.brand img{width:38px;height:38px;flex:none}.brand img.own{width:auto;height:46px;max-width:min(230px,52vw);object-fit:contain}nav{display:flex;gap:26px;font-size:15px}nav a{text-decoration:none}nav a:hover{text-decoration:underline;text-underline-offset:5px}
main>section{padding:clamp(56px,8vw,120px) clamp(20px,5vw,72px);max-width:1440px;margin:0 auto}
.buy{display:inline-block;background:${accent};color:${onAccent};text-decoration:none;font-weight:600;padding:17px 30px;border-radius:99px;line-height:1.2;text-align:center;transition:transform .2s,filter .2s}a.buy:hover{transform:translateY(-2px);filter:brightness(1.08)}.buy.sm{padding:11px 20px;font-size:15px}.buy.soon{background:none;color:${ink};box-shadow:inset 0 0 0 1.5px ${ink}}
a:focus-visible,summary:focus-visible{outline:3px solid ${tint};outline-offset:4px;border-radius:4px}.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;background:${ink};color:${bg};padding:10px 16px;z-index:9}
.act{display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px;margin-top:32px}.price{font-weight:600;font-size:20px}.sub{font-size:clamp(18px,1.5vw,21px);color:${quiet};max-width:34em;white-space:pre-line}.eyebrow{font-size:15px;font-weight:600}
details{border-top:1px solid ${line};padding:0}details:last-child{border-bottom:1px solid ${line}}summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px;padding:22px 0;font-weight:600;font-size:18px}summary::-webkit-details-marker{display:none}summary:after{content:"+";font-size:24px;line-height:1;font-weight:400}details[open] summary:after{content:"\\2013"}details p{padding:0 40px 24px 0;color:${quiet};white-space:pre-line;max-width:60ch}
.quote{white-space:pre-line}.by{margin-top:22px;font-weight:600}.gal{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px;padding-top:0!important}.gal figure{aspect-ratio:4/3;overflow:hidden}
footer{display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between;padding:28px clamp(20px,5vw,72px) 36px;font-size:15px;border-top:1px solid ${line}}.bar{display:none}.tick{width:1.2em;height:1.2em;display:block}
.also h2{margin-bottom:clamp(20px,2.6vw,40px)}.also li{display:flex;align-items:center;gap:8px 28px;padding:18px 0;border-top:1px solid ${line};min-height:80px}.also li:last-child{border-bottom:1px solid ${line}}.also h3{flex:1;min-width:0;margin:0;font:${l.design.weight} clamp(22px,2.3vw,34px)/1.2 ${head},serif${l.design.caps?';text-transform:uppercase':''}}.cost{font-weight:600;font-size:19px;text-align:right}
@media(max-width:760px){nav{display:none}header{padding:16px 20px;gap:12px}header .buy{display:none}.also li{flex-wrap:wrap}.also .cost{max-width:46%}.brand{font-size:22px}.bar{position:sticky;bottom:0;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 20px;background:${bg};border-top:1px solid ${line};font-weight:600;z-index:5}.act .buy{width:100%}details p{padding-right:0}}
@media(prefers-reduced-motion:no-preference){@keyframes rise{from{opacity:0;transform:translateY(22px)}}.hero .title,.hero .sub,.hero .act,.hero .shot{animation:rise .8s cubic-bezier(.2,.7,.2,1) backwards}.hero .sub{animation-delay:.1s}.hero .act{animation-delay:.18s}.hero .shot{animation-delay:.12s}
.photo .hero .shot img{animation:settle 9s cubic-bezier(.2,.6,.2,1) backwards}@keyframes settle{from{transform:scale(1.13)}}
[class^=lp]{transform-box:fill-box;transform-origin:50% 50%}.lpObj{animation:pop 1s cubic-bezier(.3,1.5,.5,1) .15s backwards}@keyframes pop{from{opacity:0;transform:scale(.82) translateY(40px)}}
.lpFlame{transform-origin:50% 100%!important;animation:flame 2.6s ease-in-out infinite}@keyframes flame{0%,to{transform:none}18%{transform:scale(.95,1.06) skewX(3deg)}37%{transform:scale(1.04,.94) skewX(-2deg)}58%{transform:scale(.96,1.08) skewX(-4deg)}79%{transform:scale(1.02,.98) skewX(2deg)}}
.lpSpin{animation:spin 9s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}.lpSway{transform-origin:50% 100%!important;animation:sway 6s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg)}}
.lpSteam{animation:steam 3.6s ease-in-out infinite}@keyframes steam{0%{opacity:0;transform:translateY(26px)}45%{opacity:.6}to{opacity:0;transform:translateY(-30px)}}
.lpDot{animation:dot 1.8s calc(var(--i)*.2s) ease-in-out infinite}@keyframes dot{0%,60%,to{transform:none}30%{transform:translateY(-13px)}}.lpLift{animation:lift 3.4s ease-in-out infinite}@keyframes lift{0%,to{transform:none}50%{transform:translateY(-24px) rotate(5deg)}}
.lpBar{transform-origin:50% 100%!important;animation:bar 1.1s calc(.5s + var(--i)*.12s) cubic-bezier(.2,.8,.2,1) backwards}@keyframes bar{from{transform:scaleY(0)}}
@supports(animation-timeline:view()){@media screen{main>section:not(.hero)>*{animation:reveal linear both;animation-timeline:view();animation-range:entry 0% entry 42%}@keyframes reveal{from{opacity:0;transform:translateY(56px)}}}}}
@media print{.bar,nav{display:none}}
`;
 return base+({
 Atelier:`
.title{font-size:clamp(56px,8.4vw,132px);line-height:.93;letter-spacing:-.025em}.title.lg{font-size:clamp(46px,6.2vw,96px);line-height:.97}.title.xl{font-size:clamp(38px,4.6vw,70px);line-height:1.02}h1 em{font-style:italic;color:${tint}}
.hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(32px,6vw,96px);align-items:center;padding-top:clamp(20px,3vw,48px)!important}.eyebrow{color:${tint};margin-bottom:24px}.sub{margin-top:28px}
.shot{aspect-ratio:4/5;border-radius:999px 999px 0 0;overflow:hidden}
h2{font-size:clamp(38px,4.6vw,68px);line-height:1;letter-spacing:-.02em}.inc,.faq,.about,.ben{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:32px clamp(32px,6vw,96px)}.inc{border-top:1px solid ${line}}
.inc li{display:grid;grid-template-columns:64px 1fr;align-items:baseline;padding:20px 0;border-bottom:1px solid ${line};font:400 clamp(26px,2.6vw,38px)/1.15 ${head},serif}.inc li:first-child{padding-top:0}.no{font:500 15px ${body},sans-serif;color:${tint}}
.gal figure:nth-child(odd){border-radius:0 0 999px 0}.ben .set{display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}h3{font-size:20px;line-height:1.3;margin-bottom:8px}.ben p{color:${quiet}}
.about{background:${soft};max-width:none!important}.quote{font:400 clamp(25px,2.7vw,40px)/1.25 ${head},serif;letter-spacing:-.01em;max-width:26em}
.close{text-align:center;padding-block:clamp(80px,11vw,170px)!important}.close h2{font-size:clamp(46px,7vw,108px);max-width:12em;margin:auto}.close .price{margin:24px 0 28px}
@media(max-width:760px){.hero,.inc,.faq,.about,.ben{grid-template-columns:minmax(0,1fr)}.inc li{grid-template-columns:44px 1fr}.shot{max-width:440px;width:100%;margin:auto}}`,
 Poster:`
h1,h2,.brand{text-transform:uppercase;text-wrap:balance}.brand{font-size:27px}body{font-weight:500}.buy{border-radius:0;font-weight:700}
.hero{background:${accent};color:${onAccent};max-width:none!important;padding-top:clamp(28px,4vw,60px)!important}.title{font-size:clamp(68px,14.6vw,248px);line-height:.98;letter-spacing:-.005em}.title.lg{font-size:clamp(52px,9.6vw,160px);line-height:1.02}.title.xl{font-size:clamp(38px,6.4vw,104px);line-height:1.06}.eyebrow{font-size:clamp(17px,1.5vw,21px);margin-bottom:14px}
.lower{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(28px,5vw,80px);align-items:end;margin-top:clamp(28px,4vw,56px);position:relative}.shot{aspect-ratio:16/11;overflow:hidden}.sub{color:inherit;font-size:clamp(19px,1.8vw,25px);line-height:1.4}.hero .buy{background:${onAccent};color:${accent}}.hero .buy.soon{background:none;color:inherit;box-shadow:inset 0 0 0 3px}.hero .price{display:none}
.badge{position:absolute;left:56%;top:-46px;width:clamp(112px,12vw,176px);aspect-ratio:1;border-radius:50%;background:${pop};color:${onPop};display:grid;place-items:center;text-align:center;transform:rotate(9deg);font:400 clamp(22px,2.5vw,37px)/1.05 ${head},sans-serif;padding:14px;z-index:1}
h2{font-size:clamp(48px,8vw,124px);line-height:1}.inc h2,.ben h2,.about h2,.faq h2{margin-bottom:clamp(24px,3vw,44px)}
.inc li{display:flex;gap:28px;align-items:baseline;border-top:4px solid ${ink};padding:16px 0;font:400 clamp(28px,4.6vw,68px)/1.12 ${head},sans-serif;text-transform:uppercase}.inc li:last-child{border-bottom:4px solid ${ink}}.no{font:700 16px ${body},sans-serif;min-width:34px}
.gal figure{aspect-ratio:1}.ben{background:${soft};max-width:none!important}.ben .set{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}.ben .set div{border-top:4px solid ${ink};padding-top:16px}h3{font-size:24px;line-height:1.2;margin-bottom:8px;font-weight:700}
.about .quote{font-size:clamp(23px,2.6vw,38px);line-height:1.35;max-width:30em}summary{font-size:21px;font-weight:700}details,details:last-child{border-color:${ink};border-width:4px}
.close{background:${pop};color:${onPop};max-width:none!important}.close h2{font-size:clamp(56px,11.5vw,190px);line-height:1}.close .price{font-size:26px;margin:20px 0}.close .buy{background:${onPop};color:${pop};font-size:20px;padding:21px 38px}.close .buy.soon{background:none;color:inherit;box-shadow:inset 0 0 0 3px}footer{border:0}
@media(max-width:760px){.lower{grid-template-columns:minmax(0,1fr)}.badge{left:auto;right:-6px;top:-18px}.shot{aspect-ratio:1}.inc li{gap:12px}}`,
 Grid:`
header{border-bottom:1px solid ${ink}}.brand{font-weight:700;font-size:21px;letter-spacing:-.02em}.buy{border-radius:0;padding:19px 30px}.title{font-size:clamp(50px,9vw,146px);line-height:.95;letter-spacing:-.055em;padding:clamp(40px,7vw,104px) 0 clamp(36px,6vw,84px);max-width:9.5em}.title.lg{font-size:clamp(42px,6.8vw,106px);line-height:.98}.title.xl{font-size:clamp(34px,4.8vw,74px);line-height:1.02;max-width:15em}
.hero{padding-top:0!important}.facts{display:grid;grid-template-columns:repeat(12,1fr);gap:20px;padding-top:18px;font-size:15px;font-weight:500;line-height:1.4}.facts p{grid-column:span 4}.facts p:last-child{text-align:right}
.lower{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:20px;align-items:end}.side{grid-column:span 4}.shot{grid-column:span 8;aspect-ratio:16/10;overflow:hidden}
h2{font-size:clamp(30px,3.2vw,48px);line-height:1.05;letter-spacing:-.04em}main>section:not(.hero):not(.gal):not(.close){display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:28px 20px;border-top:1px solid ${ink};padding-block:clamp(40px,5vw,76px);width:calc(100% - 2*clamp(20px,5vw,72px));padding-inline:0;max-width:1296px}main>section>h2{grid-column:span 4}main>section>h2+*{grid-column:span 8}
.inc ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));border:solid ${line};border-width:1px 0 0 1px}.inc li{border:solid ${line};border-width:0 1px 1px 0;padding:20px;min-height:168px;display:flex;flex-direction:column;justify-content:space-between;gap:22px;font-size:21px;line-height:1.25;font-weight:500;letter-spacing:-.02em}.no{color:${tint};font-size:15px;letter-spacing:0}
.gal{gap:20px}.ben .set{display:grid;gap:32px 20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}h3{font-size:20px;line-height:1.3;letter-spacing:-.02em;margin-bottom:8px;font-weight:600}.ben p{color:${quiet}}.quote{font-size:clamp(23px,2.3vw,34px);line-height:1.3;letter-spacing:-.025em}
.close{background:${accent};color:${onAccent};max-width:none!important;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:28px 40px;align-items:end}.close h2{font-size:clamp(44px,7.4vw,118px);letter-spacing:-.055em;line-height:.96;grid-row:span 2}.close .price{align-self:end;text-align:right;grid-column:2}.close .buy{grid-column:2;justify-self:end}.close .buy{background:${onAccent};color:${accent}}.close .buy.soon{background:none;color:inherit;box-shadow:inset 0 0 0 1.5px}footer{border:0}
@media(max-width:760px){.facts p{grid-column:span 6}.facts p:nth-child(2){text-align:right}.facts p:last-child{display:none}.side,.shot,main>section>h2,main>section>h2+*{grid-column:1/-1}.shot{order:-1;aspect-ratio:1}.inc li{min-height:0}.close{grid-template-columns:minmax(0,1fr)}.close h2{grid-row:auto}.close .price{text-align:left}.close .price,.close .buy{grid-column:1;justify-self:start}}`,
 Nocturne:`
body{background:radial-gradient(1100px 760px at 50% -160px,${mix(bg,accent,.42)},transparent),${bg};background-repeat:no-repeat}.brand{font-size:19px;letter-spacing:-.02em}
.hero{text-align:center;padding-top:clamp(36px,6vw,92px)!important}.eyebrow{display:inline-block;border:1px solid ${mix(bg,ink,.25)};background:${mix(bg,ink,.06)};padding:9px 18px;border-radius:99px;font-weight:500;font-size:14px;line-height:1.4}.title{font-size:clamp(44px,7vw,108px);line-height:1.02;letter-spacing:-.05em;margin:28px auto 0;max-width:11em;background:linear-gradient(180deg,${ink} 35%,${mix(ink,accent,.6)});-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.08em}.title.lg{font-size:clamp(38px,5.4vw,82px);line-height:1.06}.title.xl{font-size:clamp(32px,4.2vw,62px);line-height:1.12;max-width:16em}.sub{margin:22px auto 0}.act{justify-content:center}.hero a.buy{box-shadow:0 10px 50px ${accent}66}
.shot{margin:clamp(40px,5vw,76px) auto 0;max-width:1080px;aspect-ratio:16/9;border-radius:28px;overflow:hidden;border:1px solid ${mix(bg,ink,.22)};box-shadow:0 40px 120px ${accent}33}
h2{font-size:clamp(32px,4vw,60px);line-height:1.08;letter-spacing:-.04em}.inc h2,.ben h2,.faq h2{text-align:center;margin:0 auto clamp(32px,4vw,56px)}
.inc ul{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}.inc li{grid-column:span 2;background:linear-gradient(160deg,${mix(soft,accent,.16)},${soft} 60%);border:1px solid ${mix(bg,ink,.14)};border-radius:24px;padding:28px;min-height:196px;display:flex;flex-direction:column;justify-content:space-between;gap:26px;font-size:clamp(19px,1.7vw,24px);line-height:1.3;font-weight:600;letter-spacing:-.02em}.inc .n1 li{grid-column:1/-1}.inc .n2 li,.inc .n4 li,.inc .n5 li:nth-child(n+4){grid-column:span 3}.no{color:${pop};font-size:15px;font-weight:500;letter-spacing:0}
.gal figure{border-radius:24px}.ben .set{display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))}.ben .set div{border-left:2px solid ${accent};padding-left:20px}h3{font-size:20px;line-height:1.35;margin-bottom:8px}.ben p{color:${quiet}}
.about{display:grid;justify-items:center;text-align:center;gap:26px}.about h2{font-size:18px;letter-spacing:0;color:${tint}}.quote{font-size:clamp(22px,2.5vw,36px);line-height:1.4;font-weight:500;letter-spacing:-.025em;max-width:27em}.faq>div{max-width:820px;margin:auto}
.close{text-align:center;max-width:1296px!important;width:calc(100% - 40px);border-radius:36px;background:radial-gradient(700px 420px at 50% 110%,${mix(bg,accent,.6)},transparent),${soft};border:1px solid ${mix(bg,ink,.14)};margin-bottom:40px!important}.close h2{font-size:clamp(36px,5.4vw,82px)}.close .price{margin:18px 0 26px}footer{border:0}
@media(max-width:760px){.inc li,.inc .n2 li,.inc .n4 li,.inc .n5 li:nth-child(n+4){grid-column:1/-1;min-height:0}.shot{aspect-ratio:1;border-radius:22px}.close{border-radius:26px}}`,
 Market:`
.brand{font-size:26px;color:${tint}}.buy{font-family:${head};font-size:19px;padding:17px 32px}.buy.sm{font-size:17px}h3{font-family:${head}}
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(28px,5vw,80px);align-items:center;padding-top:clamp(16px,2.5vw,40px)!important}.eyebrow{display:inline-block;background:${pop};color:${onPop};padding:8px 18px;border-radius:16px;transform:rotate(-1.5deg)}.title{font-size:clamp(54px,7.4vw,118px);line-height:.95;letter-spacing:-.025em;margin-top:24px;color:${tint}}.title.lg{font-size:clamp(44px,5.5vw,86px);line-height:.99}.title.xl{font-size:clamp(36px,4.2vw,64px);line-height:1.04}.sub{margin-top:22px}
.wrap{position:relative}.shot{aspect-ratio:1;border-radius:46% 54% 42% 58%/52% 44% 56% 48%;overflow:hidden}.badge{position:absolute;left:-10px;bottom:4%;min-width:128px;padding:20px 24px;border-radius:26px;background:${accent};color:${onAccent};transform:rotate(-7deg);font:600 clamp(24px,2.3vw,34px)/1 ${head};text-align:center}.hero .act .price{display:none}
h2{font-size:clamp(38px,4.8vw,72px);line-height:1;letter-spacing:-.02em}.inc h2,.ben h2{text-align:center;margin-bottom:clamp(28px,3.5vw,52px)}
.inc{background:${soft};max-width:none!important;border-radius:clamp(36px,6vw,84px)}.inc ul{display:flex;flex-wrap:wrap;justify-content:center;gap:18px;max-width:1240px;margin:auto}.inc li{flex:1 1 270px;max-width:390px;background:${bg};border-radius:32px;padding:28px;display:flex;flex-direction:column;gap:20px;font:500 clamp(22px,1.9vw,27px)/1.2 ${head}}.no{width:46px;height:46px;border-radius:50%;background:${accent};color:${onAccent};display:grid;place-items:center}.inc li:nth-child(even) .no{background:${pop};color:${onPop}}
.gal{padding-top:clamp(56px,8vw,100px)!important}.gal figure{border-radius:36px}.ben .set{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))}.ben .set div{border:2px solid ${soft};border-radius:32px;padding:28px}h3{font-size:25px;line-height:1.15;margin-bottom:8px;font-weight:600}.ben p{color:${quiet}}
.about{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:28px clamp(28px,5vw,80px);align-items:start}.quote{font-size:clamp(21px,2vw,29px);line-height:1.45}.faq{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:28px clamp(28px,5vw,80px)}details,details:last-child{border:0;background:${soft};border-radius:24px;padding:0 26px;margin-bottom:12px}summary{font:500 21px ${head};padding:20px 0}
.close{text-align:center;background:${accent};color:${onAccent};max-width:none!important;border-radius:clamp(36px,6vw,84px) clamp(36px,6vw,84px) 0 0}.close h2{font-size:clamp(46px,8vw,128px)}.close .price{margin:18px 0 26px;font-size:24px}.close .buy{background:${bg};color:${ink}}.close .buy.soon{background:none;color:inherit;box-shadow:inset 0 0 0 2px}footer{border:0;background:${accent};color:${onAccent}}
@media(max-width:760px){.hero,.about,.faq{grid-template-columns:minmax(0,1fr)}.badge{left:0;padding:16px 20px;min-width:0}}`,
 Fieldbook:`
header{border-bottom:3px double ${ink}}.brand{font-size:23px;letter-spacing:-.02em}.buy{border-radius:8px}
.hero{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));align-items:center;padding-top:clamp(20px,3vw,44px)!important}.shot{grid-column:1/9;grid-row:1;aspect-ratio:5/4;border-radius:10px;overflow:hidden}.card{grid-column:7/13;grid-row:1;z-index:1;background:${bg};padding:clamp(26px,3.6vw,56px);border-radius:10px;border:2px solid ${ink};outline:2px solid ${ink};outline-offset:-10px}.eyebrow{color:${tint};margin-bottom:16px}.title{font-size:clamp(42px,5.4vw,84px);line-height:1;letter-spacing:-.045em}.title.lg{font-size:clamp(36px,4.2vw,64px);line-height:1.05}.title.xl{font-size:clamp(30px,3.2vw,48px);line-height:1.12}.sub{margin-top:20px}.act{margin-top:26px}
h2{font-size:clamp(33px,3.8vw,56px);line-height:1.05;letter-spacing:-.04em}.inc{background:${accent};color:${onAccent};max-width:none!important}.inc h2{margin-bottom:clamp(24px,3vw,44px)}.inc ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:0 48px}.inc li{display:flex;gap:18px;align-items:center;border-top:1px solid ${mix(accent,onAccent,.4)};padding:20px 0;font:600 clamp(20px,1.8vw,26px)/1.25 ${head},serif;letter-spacing:-.02em}.no{flex:none;border:2px solid;border-radius:6px;padding:3px}
.gal{padding-top:clamp(56px,8vw,100px)!important}.gal figure{border-radius:10px}.ben .set{display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));margin-top:36px}.ben .set div{border-top:3px double ${ink};padding-top:18px}h3{font:700 22px/1.25 ${head},serif;letter-spacing:-.02em;margin-bottom:8px}.ben p{color:${quiet}}
.about,.faq{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.8fr);gap:28px clamp(28px,5vw,80px)}.about{background:${soft};max-width:none!important}.quote{font:500 clamp(21px,2.1vw,31px)/1.45 ${head},serif;letter-spacing:-.015em}
.close{text-align:center;border:2px solid ${ink};outline:2px solid ${ink};outline-offset:-10px;border-radius:10px;width:calc(100% - 2*clamp(20px,5vw,72px));margin-block:clamp(48px,7vw,100px)!important}.close h2{font-size:clamp(38px,6vw,92px)}.close .price{margin:18px 0 26px}footer{border-top:3px double ${ink}}
@media(max-width:760px){.hero,.about,.faq{grid-template-columns:minmax(0,1fr)}.shot,.card{grid-column:1;grid-row:auto}.shot{aspect-ratio:1}.card{margin:-48px 12px 0}}`
 }[l.name]||'')
}
