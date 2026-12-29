// Pictures and rhythm below the first screen: a strip of the shop's own words, a drawing for each color or scent, how to
// order, and the product in the last section. Only what the seller said is used. Pages from before have it off.
const tones={amber:'#c98a3c',fig:'#6b4560',cedar:'#8a5a3c',lavender:'#a895cf',vanilla:'#f0dfb4',rose:'#dd93a0',jasmine:'#efe6c4',citrus:'#eeb33b',lemon:'#f2d24c',lime:'#a8c256',orange:'#e58a35',grapefruit:'#ec8f7c',bergamot:'#cdbb4f',mint:'#9fd0b4',peppermint:'#a9d8c4',eucalyptus:'#8fb3a1',sage:'#9caf8b',rosemary:'#6f8a68',thyme:'#87976a',basil:'#5f8f4e',pine:'#3f6b52',fir:'#48705a',sandalwood:'#bb8a62',oud:'#5b3f33',patchouli:'#6e5a3c',musk:'#cbb9a6',vetiver:'#8b8f5c',tobacco:'#7a4f2e',leather:'#7c5236',smoke:'#7d7f86',ocean:'#6fa3bd',salt:'#b9d3db',linen:'#e9e4d8',cotton:'#dfe7ee',coconut:'#eee2cf',honey:'#dfa02f',cinnamon:'#a5592c',clove:'#6d4632',ginger:'#d0a04f',cardamom:'#9aa76f',coffee:'#5a3b2a',espresso:'#46291c',mocha:'#74503b',chocolate:'#56331f',caramel:'#b9712f',peach:'#f3aa80',pear:'#c7cf74',apple:'#b8433a',cherry:'#a92438',berry:'#8d3356',raspberry:'#c53a5e',strawberry:'#de4a56',blueberry:'#4c5f9c',blackberry:'#46304f',pumpkin:'#d9772b',maple:'#b06a2e',pistachio:'#a9bd7c',almond:'#dcbf95',hazelnut:'#a77a50',matcha:'#93ab5b',chai:'#b98455',banana:'#f0d568',mango:'#f0a431',pineapple:'#edc93f',garlic:'#e6dabb',chili:'#b92f22',unscented:'#e6e2da',plain:'#e8dcc4'};
const hasExtras=d=>d.extras==='On'&&Boolean(designs[d.template]);
const lastWord=s=>s.replace(/ \+.*$/,'').toLowerCase().split(/\s+/).at(-1);
// Which color stands for a choice. Sizes and lengths have none and stay plain buttons.
const toneOf=(name,label)=>dyeOf(name,label)||(/scent|flavou?r|fragrance/i.test(name)?tones[lastWord(label)]:'')||'';
// The product alone, without the scene behind it. The colors decide what it sits on.
const objectArt=(d,colors)=>'<g transform="translate(500 510) scale(1.06)">'+kindArt[kindOf(d)?.[0]||'shape'](colors)+'</g>';
// Names that can have a photo of their own: the other products, and each color, scent or style, but not sizes.
const plainLabel=s=>s.replace(/ \+.*$/,'');
const picksOf=d=>hasExtras(d)?choicesOf(d).filter(c=>!/size|length/i.test(c.name)&&c.values.length<=6):[];
const photoNames=d=>[...(briefOf(d)?['About me']:[]),...(hasShelf(d)?[d.item]:[]),...offers(d).map(o=>o.name),...picksOf(d).flatMap(c=>c.values.map(v=>plainLabel(v.label)))].filter((n,i,all)=>all.findIndex(x=>sameName(x,n))===i);
const photoChoice=(d,c)=>picksOf(d).some(p=>p.name===c.name)&&c.values.every(v=>shotOf(d,plainLabel(v.label)));
// The seller's own photos and drawings do not mix. A shop with photos has plain buttons until every choice has its photo.
const drawnChoice=(d,c)=>photoChoice(d,c)||hasExtras(d)&&!frames(d).length&&c.values.length<=8&&c.values.every(v=>toneOf(c.name,v.label));
function choiceArt(d,name,label,ad=false){
 const own=picksOf(d).filter(c=>c.name===name&&photoChoice(d,c)).length&&shotOf(d,plainLabel(label));if(own)return '<img alt=""'+(isCut(d,own)?' class=cut':'')+' loading=lazy src="'+own+'">';
 const c=look(d),dark=contrast(c.bg,'#000000')<4,tone=toneOf(name,label),real=Boolean(dyeOf(name,label)),o=dark?{...c,ink:mix(c.accent,c.bg,.5),bg:c.ink}:c;
 // A real color is drawn as it is. A scent colors the whole scene.
 const stands=(x,least)=>contrast(x,tone)>=least,stage=real?[0,.26,.45,.62,.8].map(t=>mix(c.soft,c.ink,t)).find(x=>stands(x,1.45)):mix(c.bg,tone,stands(mix(c.bg,tone,.45),1.45)?.45:.2);
 const body=real||stands(stage,1.7)?tone:mix(tone,dark?'#ffffff':'#1c1512',.32),pop=[o.pop,'#f0b429',o.bg,o.ink].find(x=>contrast(body,x)>=1.5)||o.pop;
 return '<svg'+(ad?' xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="190 190 620 620"':' viewBox="100 100 800 800"')+' preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="'+stage+'" d="M0 0h1000v1000H0z"/><ellipse cx="500" cy="766" rx="250" ry="20" fill="#000" opacity=".13"/>'+objectArt(d,{...o,accent:body,pop})+'</svg>'
}
// Slides with the scroll and never by itself. It repeats words that are on the page already, so screen readers skip it.
function bandHtml(d,c,price){
 if(!hasExtras(d))return '';
 const words=[...new Set([c.item,...(choicesOf(d).find(x=>x.values.every(v=>toneOf(x.name,v.label)))?.values.map(v=>v.label.replace(/ \+.*$/,''))||c.items.filter(x=>x.length<34)).slice(0,4),price,d.brand||briefOf(d)?d.brand:c.brand])].filter(Boolean),row=words.map(x=>'<span>'+esc(x)+'</span>').join('');
 return '<div class=band aria-hidden="true"><p>'+row.repeat(Math.ceil(16/words.length))+'</p></div>'
}
// A service is booked, not delivered. The last word before "in Leeds" or "for beginners" says which it is.
const serviceWord=/^(lessons?|class(es)?|coaching|tutoring|teaching|consult(ing|ations?|ancy)|therapy|counsell?ing|massages?|facials?|walk(s|ing)?|sitting|boarding|grooming|training|cleaning|gardening|landscaping|photography|videography|catering|repairs?|haircuts?|workshops?|tours?|sessions?|bookkeeping|accounting|proofreading|editing|translation|plumbing|painting|tuning|moving|styling|planning)$/i;
const isService=d=>/^per (hour|session|class|lesson|visit|walk|wash|haircut|tour|call)\b/.test(d.unit||'')||serviceWord.test((d.item||'').trim().split(/\s+(?:in|for|at|with|on|near|and|&)\s+/i)[0].split(/\s+/).at(-1))||Boolean(d.language&&d.language!=='en'&&(kindAbroad(d.item||'')?.[0]==='chat'||/limpieza|ménage|nettoyage|reinigung|putzen|pulizi|limpeza|schoonmaak/i.test(d.item||'')));
// A teacher or a dog walker does not run a shop. How much of a page is about services: 0 when the main offer is a thing, 1 when a
// service leads but other things are packed and sent too, 2 when it is services, perhaps with a download or two beside them.
const isServiceName=s=>serviceWord.test(String(s||'').trim().split(/\s+/).at(-1));
// What a teacher sells beside the lessons, when nothing says so yet: a songbook or a PDF is not booked.
const besideService=(d,name)=>adviceDigital.test(name+' '+(String(d.details||'').split('\n').find(x=>x.toLowerCase().startsWith(name.trim().toLowerCase()+':'))||''))||/books?$/i.test(name.trim())?'digital':'';
function serviceLevel(d){
 if(!designs[d.template])return 0;
 const notes=readCatalog(d.catalog)||[],noted=n=>notes.find(x=>sameName(x.n,n))?.k,lead=noted(d.item||'')||(isService(d)||d.sells==='services'?'service':'');if(lead!=='service')return 0;
 const kinds=String(d.others||'').split('\n').map(x=>x.replace(/\s*(?:[:,]\s*\D{0,4}\d|[$€£¥₹₱₦]|https?:).*$/,'').trim()).filter(Boolean).map(n=>noted(n)||besideService(d,n)||(d.sells==='services'||isServiceName(n)?'service':'physical'));
 return kinds.includes('physical')||kinds.filter(k=>k==='digital').length>kinds.filter(k=>k==='service').length+1?1:2
}
// The words around a service, in place of those of a shop. tell() swaps them, so pages, ads, posts and printed pieces agree.
const leadWords=new Map(Object.entries({'Order now':'Book now','Request yours':'Book now','Order here: {}':'Book here: {}','Email {} to order.':'Email {} to book.','Orders opening soon':'Bookings opening soon','Orders opening soon.':'Bookings opening soon.','Scan to order':'Scan to book','Scan to order {}':'Scan to book {}','Scan to shop':'Scan to see more','Choose yours':'Session options','The maker':'Who you will meet','Meet the maker':'Who you will meet','How does it work?':'How your session works','How it works after you order:':'How it works after you book:','Order inquiry: {}':'Booking request: {}','I will send you the link when orders open.':'I will send you the link when bookings open.','Who would you give this to?':'Who would enjoy this?','Who would you give {} to? Tell me below.':'Who would enjoy {}? Tell me below.','If you know someone who would like {}, please send this to them. It helps a small shop more than you think.':'If you know someone who would like {}, please send this to them. It helps a small business more than you think.','The shop':'What we offer','All for sale':'What we offer','For sale':'What we offer','Everything in the shop right now:':'Everything I offer right now:','I also sell:':'I also offer:'})),
 serviceWords=new Map(Object.entries({'How will I receive it?':'How your session works','How you get it':'How your session works','Delivery: {}':'How it works: {}','The shop':'Our services','All for sale':'Explore our services','For sale':'Our services','Your order':'Your booking','See my order':'See my booking','I would like to order:':'I would like:','Email this order':'Email this request','Copy the order':'Copy the request','Order for {}':'Booking request for {}','Add {} to your order':'Add {} to your booking','Total before delivery:':'Total:','Something missing or damaged? Write to {} and say your order number.':'A question about your booking? Write to {}.','Something missing or damaged? Tell us your order number and we will help.':'A question about your booking? Tell us and we will help.'}));
function serviceText(d,text){
 if(!leadWords.has(text)&&!serviceWords.has(text))return text;
 const level=serviceLevel(d);return level>1&&serviceWords.get(text)||level&&leadWords.get(text)||text
}
// "Book a lesson" in English, where the offer says what is booked. Other languages have one word for all of them.
function bookText(d){
 const what=languageOf(d)==='en'&&(d.item||'').trim().split(/\s+(?:in|for|at|with|on|near|and|&)\s+/i)[0].toLowerCase().match(/\b(lesson|class|session|workshop|massage|facial|walk|tour|haircut|consultation|visit)(?:e?s)?$/)?.[1];
 return what?'Book a '+what:tell(d,'Book now')
}
// A small drawing for each thing that is included, by the seller's own words, in the languages a page can have. First match wins.
const glyphs=[
 [/\bwalks?\b|hik(es?|ing)\b|trails?\b|routes?\b|\bmaps?\b|paseos?\b|caminata|promenades?\b|randonn|spazierg|wanderung|passeggiat|passeios?\b|wandeling/i,'M6 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8M18 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4'],
 [/\bvideos?\b|\bzoom\b/i,'M3 6h12v12H3zM15 11l6-4v10l-6-4'],
 [/photos?\b|pictures?\b|\bfotos?\b/i,'M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.4 3.4 0 1 0 0 6.8a3.4 3.4 0 1 0 0-6.8'],
 [/\bgift|wrapp(ed|ing)|ribbon|regalo|cadeau|geschenk|presente\b/i,'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-6 0-5-5-2.5-4.5S12 7 12 7s0-4 2.5-4.5S18 7 12 7'],
 [/deliver|shipping|postage|env[ií]o|entrega|livraison|lieferung|versand|consegna|spedizione|bezorg|verzend/i,'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.5 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4M17.5 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4'],
 [/\bburns?\b|burning|wicks?\b|candles?\b|br[uû]l|brenndauer|combusti[oó]n|\bmecha\b|\bvelas?\b|bougies?\b|\bkerzen?\b|candel[ae]\b/i,'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.5-6.5C10.5 8.5 11 10 11 11c1.5-1.5 2-5 1-8z'],
 [/songs?\b|music|chords?\b|playlists?\b|canci[oó]n|chansons?\b|\blieder|canzon|liedjes/i,'M9 18V5l11-2v13M6.5 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M17.5 13.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5'],
 [/scents?\b|fragranc|\boils?\b|botanic|herbs?\b|organic|vegan|flowers?\b|plants?\b|aromas?\b|parfums?\b|d[uü]fte?n?\b|profum|\bgeur/i,'M5 20C4 10 10 4 20 4c0 10-6 16-14 14M5 20c2-5 5-8 9-10'],
 [/\bwater\b|\bagua\b|\beau\b|wasser|\bacqua\b|\b[aá]gua\b/i,'M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3zM9 15a3 3 0 0 0 3 3'],
 [/coffee|\bteas?\b|drinks?\b|\bcaf[eéè]\b|\bkaffee\b|\bkoffie\b/i,'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12.5 3v3'],
 [/meals?\b|lunch|dinner|breakfast|snacks?\b|recipes?\b|recetas?\b|recettes?\b|rezepte?\b|ricett|receitas?\b|recepten/i,'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-3-1-3-11 0-11z'],
 [/parking|\bcars?\b|\brides?\b|pick.?up/i,'M3 12l2.5-6h13L21 12v6H3zM3 12h18M7 15h.01M17 15h.01M6 18v2M18 18v2'],
 [/plans?\b|guides?\b|lists?\b|checklists?\b|sheets?\b|workbooks?\b|templates?\b|\bnotes\b|\bpdfs?\b|instructions?\b|certificat|\bgu[ií]as?\b|\bplane?\b|anleitung|istruzioni/i,'M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7'],
 [/chats?\b|support|messag|feedback|advice|email|soporte|conseils?\b|beratung|consigli|\badvies\b/i,'M4 5h16v11H10l-5 4v-4H4zM8 10h8'],
 [/\bcalls?\b|phone|llamadas?\b|\bappels?\b|anrufe?\b|chiamat/i,'M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2z'],
 [/\breturns\b|refunds?\b|warrant|guarantee|insured|insurance|garant|versicher|assicura/i,'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5'],
 [/engrav|personali[sz]|\bcustom\b|monogram|handwritten|hand.?painted|grabad|gravure|gravur|incision|gegraveerd/i,'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4'],
 [/\bboxe?s?\b|\bbags?\b|pouch|packag|\bcajas?\b|bo[iî]tes?\b|schachtel|scatol|caixas?\b|\bdoos/i,'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10'],
 [/\bsizes?\b|measur|fitting|alterations?\b|\btallas?\b|\btailles?\b|gr[oö][sß]+en?\b|\btaglie?\b/i,'M3 15L15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2'],
 [/clean|wash|polish|limpieza|nettoyage|reinigung|pulizia|limpeza|schoonmaak/i,'M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z'],
 [/weekly|monthly|daily|\bdays?\b|\bweeks?\b|\bmonths?\b|semanal|semanas?\b|hebdomadaire|semaines?\b|w[oö]chentlich|\bwochen?\b|settiman|wekelijks/i,'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6'],
 [/\bhours?\b|\bminutes?\b|\btime\b|\bhoras?\b|\bminutos?\b|\bheures?\b|\bstunden?\b|\bminuten?\b|\bore\b|\bminuti\b|\buur\b/i,'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3.5 2']
];
const glyphOf=text=>glyphs.find(g=>g[0].test(text))?.[1]||'';
// Drawings only when they say something about at least half of the list. The rest get a tick.
function includedMarks(d,items){
 const found=hasExtras(d)?items.map(glyphOf):[];if(!found.length||found.filter(Boolean).length*2<items.length)return null;
 return found.map(path=>'<svg class=glyph viewBox="0 0 24 24" aria-hidden="true"><path d="'+(path||'M5 12.5l4.5 4.5L19 7.5')+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>')
}
// Only for orders by email, where this is exactly what happens.
const bookSteps=[['Say what you need','M4 5h16v11H10l-5 4v-4H4z'],['Send one email','M3 6h18v12H3zM3 7l9 6 9-6'],['Agree a time and payment','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4']];
const howTitle=d=>isService(d)?'How to book':'How to order';
const steps=[['Choose what you like','M5 6h14M5 12h14M5 18h8M16 18l2 2 4-4'],['Send one email','M3 6h18v12H3zM3 7l9 6 9-6'],['Agree payment and delivery','M4 12l5 5L20 6']];
const howList=d=>'<ol>'+(isService(d)?bookSteps:steps).map(([x,path])=>'<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><b>'+tell(d,x)+'</b></li>').join('')+'</ol>';
// Beside the order form when the page has one, or a section of its own.
const hasHow=(d,c)=>hasExtras(d)&&c.url.startsWith('mailto:');
const howHtml=(d,c)=>hasHow(d,c)&&!basketItems(d).length?'<section class=how id=how><h2>'+tell(d,howTitle(d))+'</h2>'+howList(d)+'</section>':'';
const orderHtml=(d,c,section)=>section&&hasHow(d,c)?section.replace('class=order','class="order both"').replace(/<\/section>$/,()=>'<div class=how><h3>'+tell(d,howTitle(d))+'</h3>'+howList(d)+'</div></section>'):section;
// A drawing for each of the other products, when the shop uses drawings and every one of them has its own.
function offerArts(d){
 if(!hasExtras(d)||frames(d).length)return [];
 const c=look(d),dark=contrast(c.bg,'#000000')<4,o=dark?{...c,ink:mix(c.accent,c.bg,.5),bg:c.ink}:c,list=offers(d).map(x=>{const a=aboutOffer(d,x);return a.artKind==='food'&&['cup','dish'].includes(kindOf(d)?.[0])?{...a,artKind:'dish'}:a});
 return list.some((x,i)=>!kindOf(x)||shotOf(d,offers(d)[i].name))?[]:list.map((x,i)=>{
 const swap=i%2===0&&contrast(c.soft,c.pop)>=1.45,body=swap?{...o,accent:c.pop,pop:c.accent}:o;
 return '<svg viewBox="100 100 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="'+c.soft+'" d="M0 0h1000v1000H0z"/><ellipse cx="500" cy="766" rx="250" ry="20" fill="#000" opacity=".13"/>'+objectArt(x,body)+'</svg>'
 })
}
// The product looks over the edge of the last section, in colors that show on it.
// The same choices for ads and the promo: names, and a picture of each.
function adChoices(d){
 const c=offers(d).length?null:choicesOf(d).find(c=>drawnChoice(d,c));if(!c)return [];
 return c.values.map(v=>{
 const name=plainLabel(v.label);if(photoChoice(d,c))return {name,picture:shotOf(d,name)};
 const svg=choiceArt(d,c.name,v.label,true);return {name,tint:svg.match(/fill="(#\w+)"/)[1],picture:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
 })
}
function peekHtml(d){
 if(!hasExtras(d))return '';
 const photo=frames(d)[0];if(photo)return '<div class="peek'+(isCut(d,photo)?'':' pic')+'" aria-hidden="true"><img alt="" loading=lazy src="'+photo+'"></div>';
 const c=look(d),dark=contrast(c.bg,'#000000')<4,on={Grid:'accent',Market:'accent',Poster:'pop'}[c.name],o=dark?{...c,ink:mix(c.accent,c.bg,.5),bg:c.ink}:on==='accent'?{...c,accent:c.soft,bg:c.accent,ink:mix(c.accent,c.onAccent==='#ffffff'||contrast(c.accent,'#ffffff')>4?'#000000':'#ffffff',.45)}:on==='pop'?{...c,pop:c.bg,bg:c.pop}:c;
 return '<div class=peek aria-hidden="true"><svg viewBox="180 '+(kindOf(d)?.[0]==='shoe'?400:215)+' 640 440" preserveAspectRatio="xMidYMin meet">'+objectArt(d,o)+'</svg></div>'
}
function extrasCss(l){
 const {bg,ink,accent,soft,onAccent}=l,line=mix(bg,ink,.18),loud=l.name==='Poster',round={Atelier:'999px 999px 0 0',Market:'36px',Nocturne:'22px',Fieldbook:'12px'}[l.name]||'0',grid=l.name==='Grid';
 return `.band{overflow:hidden;background:${loud?ink:soft};color:${loud?bg:ink};padding:clamp(16px,1.9vw,28px) 0}.band p{display:flex;width:max-content;font:${l.design.weight} clamp(24px,3vw,46px)/1.2 "${l.design.head}",serif;white-space:nowrap${l.design.caps?';text-transform:uppercase':''}}.band span:after{content:"";display:inline-block;width:.34em;height:.34em;margin:0 .7em .12em;border-radius:${grid||loud?0:'50%'};background:${loud?l.pop:accent}}
.opts.drawn{${grid?'':'display:block!important'}}.opts .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(42%,210px),1fr));gap:clamp(18px,2vw,30px) clamp(14px,1.6vw,24px)}.opts .tiles li{display:block;border:0;padding:0;border-radius:0;font-size:19px}.opts .tiles svg,.opts .tiles img{display:block;width:100%;aspect-ratio:${l.name==='Atelier'?'4/5':1};border-radius:${round};margin-bottom:14px;transition:transform .45s cubic-bezier(.2,.7,.2,1)}.opts .tiles li:hover svg,.opts .tiles li:hover img{transform:translateY(-6px)}.tiles button{display:block;position:relative;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.tiles button:focus-visible{outline:3px solid ${l.link};outline-offset:5px}.tiles em{position:absolute;right:0;bottom:-7px;min-width:40px;height:40px;padding:0 8px;display:grid;place-content:center;border:1.5px solid ${mix(bg,ink,.5)};border-radius:${grid||loud?0:20}px;font-style:normal;font-weight:600;font-size:19px;line-height:1}.tiles button span{display:block;padding-right:54px;min-height:34px}.tiles .in em{background:${accent};color:${onAccent};border-color:${accent}}
.how h2{margin-bottom:clamp(20px,2.6vw,40px)}.how ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:24px clamp(16px,2.4vw,40px)}.how li{border-top:${loud?4:1}px solid ${loud?ink:line};padding-top:22px;display:flex;align-items:center;gap:16px}.how svg{width:52px;height:52px;flex:none;padding:13px;border-radius:${grid||loud?0:'50%'};background:${accent};color:${onAccent}}.how b{font-weight:600;font-size:20px;line-height:1.3}.how h3{margin-bottom:22px;font-size:26px}
.both .how{margin-top:56px;${grid?'grid-column:5/-1':''}}.both .how li{justify-content:flex-start;padding:18px 0 0}@media(min-width:1000px){${grid?'':`.both{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:0 clamp(48px,8vw,130px)}.both>h2{grid-column:1/-1}.both .how{margin-top:0;align-self:start;background:${soft};padding:clamp(28px,3vw,44px);border-radius:${{Market:'36px',Nocturne:'22px',Fieldbook:'12px'}[l.name]||0}}.both .how ol{grid-template-columns:1fr;gap:18px}`}}
${grid?'.close>h2{grid-column:1}':''}.no:has(.glyph){${{Atelier:'align-self:center',Market:'width:64px;height:64px',Fieldbook:'border:0;padding:0'}[l.name]||'align-self:'+(loud?'center':'start')}}.glyph{display:block;width:${{Market:34,Poster:52,Atelier:36}[l.name]||44}px;height:auto}
main>.close{padding-bottom:0!important}.peek{height:clamp(190px,24vw,350px);margin-top:clamp(36px,5vw,72px);${grid?'grid-column:1/-1;':l.name==='Fieldbook'?'margin-bottom:10px;':''}}.peek svg,.peek img{display:block;width:100%;height:100%}.peek img{object-fit:cover;object-position:50% 0;background:none!important;max-width:560px;margin:auto}.peek.pic{height:auto}.peek.pic img{object-position:50% 50%;border-radius:${round};${l.name==='Atelier'?'max-width:620px;aspect-ratio:1':'max-width:'+(grid||loud?'none':'920px')+';aspect-ratio:16/9'}}
.also .cards svg{display:block;width:100%;aspect-ratio:1;border-radius:${round};margin-bottom:8px}.opts.drawn+.gal{padding-top:clamp(28px,4vw,64px)!important}.gal figure{aspect-ratio:${l.name==='Atelier'?'4/5':1}!important;border-radius:${l.name==='Atelier'?0:round}!important}${l.name==='Atelier'?'@media(min-width:761px){.gal figure:nth-child(even){margin-top:clamp(40px,6vw,96px)}}':''}
@media(prefers-reduced-motion:no-preference){@supports(animation-timeline:view()){@media screen{.band p{animation:band linear both;animation-timeline:view()}@keyframes band{from{transform:none}to{transform:translateX(-22%)}}}}}
@media(max-width:760px){.peek.pic img{aspect-ratio:1}.how li{padding-top:18px}.how ol{gap:18px}${/Atelier|Nocturne|Market/.test(l.name)?`.hero{display:grid;grid-template-columns:minmax(0,1fr);row-gap:0;padding-top:${l.name==='Nocturne'?20:12}px!important;justify-items:${l.name==='Nocturne'?'center':'start'}}.hero .copy{display:contents}.hero .eyebrow{margin-bottom:12px}.hero .title{margin-top:0}.hero .sub{margin-top:14px}.hero .shot,.hero .wrap{width:100%;margin-top:22px;aspect-ratio:1}.hero .wrap .shot{margin-top:0}.hero .act{order:1;width:100%;margin-top:24px}`:''}}`
}
// The first screen arrives like the start of a film: the headline word by word, then the product once through its colors
// or scents, each with its name, and back. All of it is CSS, plays once, and is off for older pages and reduced motion.
const hasEntry=d=>d.entry==='On'&&Boolean(designs[d.template]);
const entryWords=title=>title.trim().split(/\s+/);
const entryTitle=(title,name)=>entryWords(title).map((x,i,all)=>{const tag=name==='Atelier'&&i===all.length-1?'em':'span';return '<'+tag+' class=w style="--i:'+i+'">'+esc(x)+'</'+tag+'>'}).join(' ');
function entryTurns(d){
 if(frames(d).length)return '';
 const c=choicesOf(d).find(c=>c.values.length>1&&c.values.length<=6&&c.values.every(v=>toneOf(c.name,v.label)));if(!c)return '';
 return '<div class=turns aria-hidden="true" style="--n:'+c.values.length+'">'+c.values.map((v,i)=>'<div class=turn style="--i:'+i+'">'+choiceArt({...d,extras:'On'},c.name,v.label).replace('viewBox="100 100 800 800"','viewBox="0 0 1000 1000"')+'<b>'+esc(plainLabel(v.label))+'</b></div>').join('')+'</div>'
}
function entryCss(l,title){
 const {bg,ink}=l,after=(.35+Math.min(entryWords(title).length,14)*.075).toFixed(2),high=l.name==='Fieldbook';
 return `.w{display:inline-block}${l.name==='Nocturne'?'.w{background:inherit;-webkit-background-clip:text;background-clip:text;padding-bottom:.08em;margin-bottom:-.08em}':''}.turns{display:none}
@media screen and (prefers-reduced-motion:no-preference){.hero .title{animation:none}.w{animation:word .75s calc(var(--i)*75ms + .1s) cubic-bezier(.2,.8,.2,1) backwards}@keyframes word{from{transform:translateY(.7em) rotate(3deg);clip-path:inset(-20% -20% 100% -20%)}to{transform:none;clip-path:inset(-20%)}}
.hero .sub{animation-delay:${after}s}.hero .act{animation-delay:calc(${after}s + .12s)}.badge{animation:stamp .7s calc(${after}s + .3s) cubic-bezier(.3,1.6,.5,1) backwards}@keyframes stamp{from{scale:0;rotate:-80deg}}
.shot{position:relative}.turns{display:block;position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}.turn{position:absolute;inset:0;opacity:0;animation:turn 2.1s calc(2s + var(--i)*1.45s) cubic-bezier(.4,0,.2,1)}@keyframes turn{0%{opacity:1;clip-path:circle(0 at 50% 56%)}32%,84%{opacity:1;clip-path:circle(75% at 50% 56%)}to{opacity:0;clip-path:circle(75% at 50% 56%)}}
.turn .lpObj{animation:none}.turn b{position:absolute;left:50%;${high?'top':'bottom'}:7%;transform:translateX(-50%);background:${bg};color:${ink};padding:8px 20px;border-radius:${{Poster:0,Grid:0,Fieldbook:'8px'}[l.name]??'99px'};font:600 18px/1.3 "${l.design.body}",sans-serif;white-space:nowrap;max-width:88%;overflow:hidden;text-overflow:ellipsis}
.photo .hero .shot img:not(.cut){animation:lens 1.3s .1s cubic-bezier(.3,.7,.2,1) backwards,drift 16s ease-out backwards}@keyframes lens{from{clip-path:circle(0 at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}@keyframes drift{from{transform:scale(1.16) translate(2.4%,-2%)}}.photo .hero .shot img.cut{animation:pop 1s cubic-bezier(.3,1.5,.5,1) .15s backwards,float 4.5s 1.2s ease-in-out infinite alternate}@keyframes float{to{transform:translateY(-2.6%) rotate(1.2deg)}}
@supports(animation-timeline:view()){.shot>svg{animation:sink linear both;animation-timeline:view();animation-range:exit}@keyframes sink{to{transform:translateY(9%) scale(1.05)}}}}`
}
