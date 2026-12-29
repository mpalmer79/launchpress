// Turns the seller's sentence into fields, and the fields into wording. It rearranges what was typed and never adds facts.
const units='hour|hr|session|class|lesson|person|week|day|night|dozen|pair|piece|seat|pack|item|project|visit|room|page|mile|bag|bottle|jar|box|set|loaf|slice|cup|bunch|tray|copy|ticket|portion|serving|kilo|kg|walk|wash|haircut|ride|tour|call|photo';
// Email and links in the sentence say how to order or where else to look. They are not part of the product.
function contacts(raw){
 const found={email:'',pay:'',social:[]},links=[];
 let text=raw.replace(/\bhttps:\/\/[^\s<>"“”]+|\b(?:www\.)?(?:instagram|facebook|tiktok|etsy|pinterest|youtube)\.com\/[^\s<>"“”]+/gi,m=>{const tail=m.match(/[.,;:!?)]+$/)?.[0]||'';links.push(m.slice(0,m.length-tail.length));return ' \u0001'+tail});
 for(const s of links){
 let host='';try{host=new URL(/^https:/i.test(s)?s:'https://'+s).hostname.replace(/^www\./,'')}catch{}
 if(!found.pay&&/^(buy\.stripe\.com|paypal\.me|square\.link|checkout\.square\.site|ko-fi\.com|buymeacoffee\.com|(.+\.)?gumroad\.com|(.+\.)?lemonsqueezy\.com|(.+\.)?payhip\.com)$/i.test(host))found.pay=s;else if(host)found.social.push(s)
 }
 const mail='[a-z0-9._+-]+@[a-z0-9-]+(?:\\.[a-z0-9-]+)+',verb='(?:e-?mail|orders?|contact|write|message|mail|reach|ask|find|follow|see|visit|pay|buy|checkout|link)';
 found.email=text.match(RegExp(mail,'i'))?.[0].toLowerCase()||'';
 if(!found.email&&!links.length)return {...found,text:raw};
 const spot='(?:'+mail+'|\u0001)';
 text=text.replace(RegExp('(?:[\\s,;]+(?:and|or)\\s+|[\\s,;]+|^)(?:(?:please|just|you can|to|i am|i\'m|we are|we\'re)\\s+)*(?:'+verb+'\\b[^.,;!?$]{0,45}?|(?:at|on|to|via|by)\\s+)'+spot+'(?:(?:\\s+(?:and|or|to order)\\s+|\\s*,\\s*|\\s+)(?:[a-z]+\\s+){0,3}'+spot+')*(?:\\s+(?:to order|for orders))?','gi'),' ').replace(RegExp('\\s*'+spot,'gi'),' ');
 return {...found,text:text.replace(/\s+([.,;!?])/g,'$1').replace(/([.!?])\s*[.,;]+/g,'$1').replace(/^[\s.,;:!?]+/,'').trim()}
}
function parse(raw){
const reach=contacts(raw);raw=reach.text;
// An amount below zero is no price ("mugs - $25" has a dash, not a minus). It goes, and the price stays open instead of turning into a positive one.
raw=raw.replace(/\s*(?:\b(?:for|at|from)\s*)?(?:(?<=\s)-[$£€¥]\s?|[$£€¥]\s?-\s?)\d[\d.,]*\d?(?=\s|[.,;!?]|$)/gi,' ').replace(/ {2,}/g,' ');
const money=readMoney(raw);raw=money.text;
// Greetings, introductions and dashes used as commas.
raw=raw.replace(/^(?:hi|hello|hey)\b(?:\s+there)?[\s!,.]*/i,'').replace(/^(?:my name is|i['’]m|i am|we['’]re|we are)\b[^.!]*?(?:,|\band\b)\s+(?=(?:i|we)\s+[a-z]+\s)/i,'').replace(/^((?:my name is|i['’]m|i am)\b[^.!]*[.!]\s*)(?=\S)/i,'').replace(/\s+[-–]\s+(?=\$)/g,' ').replace(/\s+[-–]\s+/g,', ');
let named;
// "My studio is Riverside Guitar Studio" and "Business name: Kiln & Co". Only words with a capital count, so "my shop is small" names nothing.
const titled=raw.match(/(?:\b(?:and\s+)?(?:[Mm]y|[Oo]ur|[Tt]he)\s+(?:\w+\s+)?(?:[Bb]usiness|[Ss]hop|[Ss]tore|[Cc]ompany|[Ss]tudio|[Bb]rand|[Bb]akery)(?:['’]s)?(?:\s+[Nn]ame)?\s+is|\b(?:[Bb]usiness|[Ss]hop|[Ss]tore|[Ss]tudio|[Bb]rand)(?:\s+[Nn]ame)?:|\b(?:[Uu]nder the name|[Tt]rading as|[Dd]oing business as))\s+(?:called\s+|named\s+)?(?:["“]([^"”]+)["”]|([A-Z][\w&'’-]*(?:\s+(?:[A-Z&][\w&'’-]*|(?:of|and|the)\s+[A-Z][\w&'’-]*))*))/);
if(titled){named=titled[1]||titled[2];raw=(raw.slice(0,titled.index)+raw.slice(titled.index+titled[0].length)).replace(/^[\s.,;]+(?:and\s+)?/i,'').replace(/\s+([.,;])/g,'$1').replace(/([.,;])\s*[.,;]+/g,'$1').trim()}
const shop=named?null:raw.match(/^(?:(?:[Mm]y|[Oo]ur)\s+(?:small\s+)?(?:business|shop|store|company|brand|studio|bakery),?\s+(?:is\s+called\s+)?)?([A-Z][\w&'’.-]*(?:\s+(?:[A-Z&][\w&'’.-]*|of|and|the))*),?\s+(?:sells|offers|makes|teaches|bakes|provides|and (?:i|we) sell)\s+/);
if(shop&&!/^(I|We|He|She|They|It)$/i.test(shop[1])){named=shop[1];raw='Sell '+raw.slice(shop[0].length)}
const amount='\\$\\s*([\\d,]+(?:\\.\\d{1,2})?)(?:\\s*(?:to|-|–)\\s*\\$\\s*[\\d,.]*\\d)?\\s*(?:(?:per |\\/|an? )?(?:month|year|mo|yr)(?:ly)?\\b|annually\\b|(each|apiece)\\b|(?:per |\\/ ?|an? )('+units+')\\b)?',lead='(?:(?:(?:prices?|rates?|they|it)\\s+)?start(?:s|ing)?\\s+(?:at|from)|(?:for|at)?\\s*(?:it[\'’]?s|it is|they[\'’]re|they are|each is|prices? (?:is|are)|only|just)|for|at|from|priced at|costs?)\\s*';
// "Mugs for $24, bowls for $30 and plates for $18" is three products. The first leads the page and the rest are listed.
const others=[],prices=[...raw.matchAll(RegExp(amount,'gi'))];
if(prices.length>1&&/[a-z]{3}/i.test(raw.slice(0,prices[0].index))){
 let end=prices[0].index+prices[0][0].trimEnd().length;const from=end;let kept='';
 for(const p of prices.slice(1)){
 // The shop's name may stand between two products, as in "mugs for $24 called Kiln, bowls for $30".
 const between=raw.slice(end,p.index),title=between.match(/^\s*,?\s*(?:called|named)\s+(?:["“][^"”]+["”]|[^.,;$"“”]+)(?=[,.;]\s)/i)?.[0]||'',lead=between.slice(title.length),label=lead.replace(/^\s*(?:[,;.&+]\s*)*(?:(?:and|or|plus|also)\b\s*)*(?:(?:i|we)\s+(?:also\s+)?(?:sell|make|offer|bake|do)\s+)?(?:a|an|the|my|our|some)?\b\s*/i,'').replace(/[\s,:-]*(?:\b(?:for|at|from|are|is|cost|costs|priced at|start at|starting at|starts at))?\s*$/i,'');
 if(!/[a-z]{3}/i.test(label)||label.split(/\s+/).length>6||/[.!?;:$]/.test(label)||/^(?:for|or|with|to|per|each)\b/i.test(label)||/\b(?:shipping|delivery|postage|deposit|tax|tip|fees?|was|were|normally|usually|regularly|instead|off|save|over|under|above|more|extra|discount|sale|orders?|called|named|includ\w+|it|they|them|each|which|that|get|comes?)\b/i.test(label))break;
 const low=/\b(?:from|start\w*(?: at)?)\s*$/i.test(lead)||/\$.*\$/.test(p[0]),unit=[p[2]?'each':p[3]?'per '+p[3].toLowerCase().replace(/^hr$/,'hour'):/month|\bmo\b/i.test(p[0])?'per month':/year|\byr\b|annually/i.test(p[0])?'per year':'',low?'and up':''].filter(Boolean).join(' ');
 kept+=title;others.push(capital(label)+': '+p[1].replaceAll(',','')+(unit?' '+unit:''));end=p.index+p[0].trimEnd().length
 }
 raw=raw.slice(0,from)+kept+raw.slice(end)
}
const cut=raw.match(/\s*(?:[.,]\s*|\b(?:and|that|which|they|it|each one)\s+)*\b(?:includes?|including|with:|comes? with|you(?:['’]ll| will)? get|featuring)\s+/i);
let head=cut?raw.slice(0,cut.index):raw,details=cut?raw.slice(cut.index+cut[0].length):'';
const nameRule=/\b(?:called|named|brand:)\s+(?:["“]([^"”]+)["”]|([^.,$"“”]+?)(?=\s+(?:for|at|priced|with|and sell|that)\b|[.,$]|\s*$))/i;
const billing=head;
let name=head.match(nameRule);if(name)head=head.replace(name[0],' ');
let price=head.match(RegExp('(?:'+lead+')?'+amount,'i'));
if(price){
const after=(/,\s*$/.test(price[0])?',':'')+head.slice(price.index+price[0].length),aside=/^\s*,\s*([^.$]*\$[^.]*)\.?\s*$/.exec(after);
// ", free delivery over $50" is a detail, not part of the name.
if(aside&&!details){details=aside[1];head=head.slice(0,price.index)}else head=head.replace(price[0],' ')
}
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
// "From $65" and "$65 to $90" are lowest prices, and the page has to say so.
const least=/\bstart|\bfrom\s*\$|\$\s*[\d,.]+\s*(?:to|-|–)\s*\$/i.test(price?.[0]||'');
const unit=((price?.[2]?'each':price?.[3]?'per '+price[3].toLowerCase().replace(/^hr$/,'hour'):'')+(least?' and up':'')).trim();
head=tidy(head.replace(/\s+and\s+(?:i |we )?sell\s+(?:them|it|these)?(?:\s+(?:online|each|locally))?/i,' ').replace(/(?:for|at|from)?\s*[£€¥]\s*[\d,.]*\d/g,' '));
// "I knit scarves" sells scarves. "I clean houses" sells cleaning houses. "I tutor math" sells math tutoring.
const does=head.match(/^(?:i|we)\s+(?:also\s+)?(?:hand\s?)?(knit|sew|crochet|paint|draw|carve|craft|grow|roast|brew|cook|print|clean|repair|fix|walk|groom|train|wash|mow|tutor|coach)\s+/i)?.[1].toLowerCase();
if(does){
 head=head.replace(/^.*?\s(?:hand\s?)?(?:knit|sew|crochet|paint|draw|carve|craft|grow|roast|brew|cook|print|clean|repair|fix|walk|groom|train|wash|mow|tutor|coach)\s+/i,'');
 if(/^(clean|repair|fix|walk|groom|train|wash|mow)$/.test(does))head=does+'ing '+head;
 if(/^(tutor|coach)$/.test(does)){const stop=head.search(/\s+(?:for|in|to)\s|[.,]/i);head=(stop<0?head:head.slice(0,stop))+' '+does+'ing'+(stop<0?'':head.slice(stop))}
}
const teaching=/^(?:(?:i|we)\s+)?teach/i.test(head);
head=head.replace(/^(?:hi,?\s+)?(?:(?:i['’]m|we['’]re|i am|we are|i|we|please)\s+)?(?:(?:want to|would like to|love to|also)\s+)?(?:(?:sell|offer|launch|build|create|make|bake|teach|run|design|provide|do|own|have|write|craft)(?:ing)?\s+)?/i,'').replace(/^(?:a |an |the |my |our |some )/i,'');
// Without "include", anything after the first comma or full stop is contents.
if(!details){
 const goods=/^[^,.:;\d]+(?:, [^,.:;\d]+)*,? and [^,.:;\d]+(?=\s*(?:[.;]|$))/.exec(head)?.[0],listed=goods&&goods.includes(',')&&goods.split(/,\s*(?:and\s+)?|\s+and\s+/).every(x=>x.trim().split(' ').length<3);
 const from=listed?goods.length:0,rest=head.slice(from).search(/[.,;:!](?:\s|$)/),stop=rest<0?-1:rest+from;
 if(stop>0){details=head.slice(stop+1).replace(/^[\s.,:;]+/,'').replace(/^(?:they|it|each one|these)\s+/i,'').replace(/^(?:have|has|are|is)\s+/i,'');head=head.slice(0,stop)}
 else{const w=head.match(/\s+with\s+/i),f=head.search(/\s+for\s+/i);if(w&&(f<0||w.index<f)){const rest=head.slice(w.index+w[0].length),g=rest.search(/\s+for\s+/i);details=g<0?rest:rest.slice(0,g);head=head.slice(0,w.index)+(g<0?'':rest.slice(g))}}
}
head=head.replace(/[.\s,;!"“”]+$/,'');
let at=head.search(/\s+for\s+/i),join=/^\s+for\s+/i;
if(at<0&&teaching){at=head.search(/\s+to\s+/i);join=/^\s+to\s+/i}
let item=at<0?head:head.slice(0,at),who=at<0?'':head.slice(at).replace(join,'');
if(/^\d+\s*(?:minutes?|mins?|hours?|days?|weeks?)\b/i.test(who)){details=details?details+', '+who:who;who=''}
if(teaching&&item&&!/lessons?|class|course|workshop|coaching|tutoring/i.test(item))item+=' lessons';
const plain=item.replace(/,/g,'').split(' ').slice(0,3);while(plain.length>1&&/^(?:and|or|in|of|for|with|about|the|a|an|to|by|on)$/i.test(plain.at(-1)))plain.pop();
const brand=(name?.[1]||name?.[2]||named)?.trim();
return {brand:brand||plain.map(x=>x.charAt(0).toUpperCase()+x.slice(1)).join(' '),item:item.charAt(0).toUpperCase()+item.slice(1),who,price:price?.[1].replaceAll(',','')||'',term,unit,currency:money.currency,others:others.slice(0,12).join('\n'),features:tidy(details).replace(/^[\s,;:]+/,'').replace(/\$\s*(\d[\d,]*(?:\.\d{1,2})?)/g,(all,n)=>money.currency==='USD'?all:amountText(n.replaceAll(',',''),money.currency)),theme:$('theme').options[/hike|hiking|travel|outdoor|trail/i.test(raw)?0:/food|meal|art |cook|recipe/i.test(raw)?2:1].value,pay:reach.pay,email:reach.email,...(reach.social.length?{social:reach.social.join('\n')}:{})}}
// Headline choices. The first is a short mood line for the kind of product, with no claim in it.
function headlines(d){
 if(briefOf(d))return briefLines(d);
 const items=listOf(d.features),kind=kindOf(d),item=d.item||'',brand=(d.brand||'').trim(),own=brand&&!item.toLowerCase().startsWith(brand.toLowerCase());
 const short=items.filter(x=>x.length<=34);
 return [...new Set([kind&&tell(d,kind[2]),d.who&&tell(d,'{}, made for {}.',item,d.who),short.length>1&&short.slice(0,2).join('. ')+'.',own&&tell(d,'Meet {}.',brand),short[2]&&tell(d,'{}, and more inside.',short[2]),d.who&&tell(d,'For {}.',d.who),item])].filter(s=>s&&s.length<=90)
}
// Sizes, colors and a sale in an English sentence are taken out before the rest is read, so "T-shirts in small, medium and
// large" is not a product called "T-shirts in small". Anything that does not fit exactly stays where it was.
function setAside(raw,now=new Date()){
 const out={},choices=[];let text=raw;
 const size='(?:one size|(?:extra[ -])?(?:small|large)|medium|x{0,3}s|m|x{0,4}l|[2-5]xl)',dye='(?:[a-z]+ )?(?:'+Object.keys(dyes).join('|')+')',list=x=>x+'(?:(?:\\s*,\\s*(?:and |or )?|\\s+(?:and|or)\\s+|\\s*/\\s*|\\s*&\\s*)'+x+')+';
 const lead='(?:[,.;]?\\s*(?:and\\s+)?(?:(?:they|it|which|that|these|all)\\s+)?(?:(?:is|are)\\s+)?(?:available|comes?|offered)?\\s*';
 // A list that goes on with a word we do not know, and one that sits with a second product, are left alone.
 const priced=x=>/[$£€₹¥₱₦]\s?\d|\d\s?€/.test(x),more='(?!\\s*,\\s*[a-z]+\\b\\s*(?:,|(?:and|or|for|at)\\b))(?!\\s*,?\\s*(?:and|or|&)\\s+(?!(?:in|sizes?|colou?rs?|sell|they|it|i|we|comes?|includes?|each)\\b)[a-z])';
 const take=(name,rule)=>{const m=text.match(RegExp(rule+more,'i'));if(!m||/^black (?:and|&) white$/i.test(m[1].trim())||priced(text.slice(0,m.index))&&priced(text.slice(m.index)))return;const parts=m[1].split(/\s*,\s*(?:and |or )?|\s+(?:and|or)\s+|\s*[/&]\s*/i).map(x=>/^(?:x*[sml]|\dxl)$/i.test(x)?x.toUpperCase():capital(x.toLowerCase()));if(new Set(parts).size<2)return;choices.push(name+': '+parts.join(', '));text=text.slice(0,m.index)+(/^\s*[.;]/.test(m[0])?'. ':' ')+text.slice(m.index+m[0].length).replace(/^\s*(?=[,.;])/,'')};
 take('Size',lead+'\\b(?:in|sizes?|in sizes?)\\s+)('+list(size)+')(?![\\w-])(?!\\s+(?!(?:for|at|and|or|in|called|named|with|from|sizes?|on|each)\\b)[a-z])(?:\\s+sizes?)?');
 take('Size',lead+'\\bsizes?\\s+)('+list('\\d{1,2}(?:\\.5)?')+')(?![\\w-])');
 // Scents and flavors are any word, so they count only for things that have them, and only when every one is known.
 const taste='(?:[a-z]+ )?(?:'+Object.keys(tones).join('|')+')',kind=/\b(candles?|soaps?|incense|wax melts?|lotions?|balms?|perfumes?|bath bombs?|diffusers?)\b/i.test(text)?'Scent':/\b(cook(?:ies|ie)|cakes?|cupcakes?|brownies?|macarons?|chocolates?|fudge|jams?|honey|syrups?|sauces?|teas?|coffee|ice creams?|gelato|popcorn|granola|donuts?|doughnuts?|muffins?|candy|marshmallows?)\b/i.test(text)?/£/.test(text)?'Flavour':'Flavor':'';
 if(kind)take(kind,lead+'\\b(?:in|scents?|fragrances?|flavou?rs?|in (?:[a-z]+ )?(?:scents?|fragrances?|flavou?rs?))(?::\\s*|\\s+))('+list(taste)+')(?![\\w-])(?!\\s+(?!(?:for|at|and|or|in|called|named|with|from|on|each|scents?|flavou?rs?)\\b)[a-z])(?:\\s+(?:scents?|flavou?rs?))?');
 take('Color',lead+'\\b(?:in|colou?rs?|in colou?rs?)\\s+)('+list(dye)+')(?![\\w-])(?!\\s+(?!(?:for|at|and|or|in|called|named|with|from|on|each)\\b)[a-z])');
 // "On sale for $18, normally $24" and "$24, now $18". The lower one is the sale, and only words that say so count.
 const money='((?:[A-Z]{0,2}[$£€₹¥₱₦]\\s?\\d[\\d,]*(?:\\.\\d{1,2})?)|(?:\\d[\\d.]*(?:,\\d{1,2})?\\s?€))(\\s(?:each|apiece))?',value=x=>+readMoney(x).text.replace(/[^\d.]/g,'');
 for(const [rule,low,high] of [['(?:(?:now|on sale) )?(?:(?:for|at) )?(?:(?:now|only) )?'+money+'[\\s,(]+(?:was|normally|usually|regularly|reduced from|down from|instead of)\\s+'+money+'\\)?',1,3],['(?:\\(?(?:was|were|normally|usually)\\s+)?'+money+'[\\s,(]+(?:and |but )?(?:now|(?:now )?on sale (?:for|at)|reduced to|down to)\\s+(?:only |just )?'+money+'\\)?',3,1]]){
 const m=text.match(RegExp(rule,'i'));if(!m||!(value(m[low])<value(m[high]))||priced(text.slice(0,m.index)))continue;
 out.sale=String(value(m[low]));let rest=text.slice(m.index+m[0].length);
 const months='january|february|march|april|may|june|july|august|september|october|november|december',day=rest.match(RegExp('^[\\s,]*(?:until|till|through|ends?(?: on)?)\\s+(?:the )?(?:('+months+'|(?:'+months.replace(/([a-z]{3})[a-z]*/g,'$1')+'|sept)\\.?)\\s+(\\d{1,2})(?:st|nd|rd|th)?|(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of )?('+months+'|(?:'+months.replace(/([a-z]{3})[a-z]*/g,'$1')+'|sept)\\b))(?:,?\\s+(20\\d\\d))?','i'));
 if(day){
 const month=months.split('|').findIndex(x=>x.startsWith((day[1]||day[4]).slice(0,3).toLowerCase())),n=+(day[2]||day[3]);let when=new Date(+day[5]||now.getFullYear(),month,n);
 if(!day[5]&&isoDay(when)<isoDay(now))when=new Date(now.getFullYear()+1,month,n);
 if(when.getMonth()===month){out.saleEnds=isoDay(when);rest=rest.slice(day[0].length)}
 }
 const before=text.slice(0,m.index);text=before+(/(?:for|at|,)\s*$/.test(before)?'':'for ')+m[high]+(m[low+1]||m[high+1]||'')+rest;break
 }
 if(choices.length)out.choices=choices.join('\n');
 return {text:text===raw?raw:text.replace(/ {2,}/g,' ').replace(/ +(?=[,.;])/g,'').replace(/,{2,}/g,',').trim(),out}
}
// What kind of business the sentence describes, when it leaves no doubt. Someone who teaches or visits gets the words of a service.
function trade(d){
 const said=[d.item,d.features].join(' '),service=isService(d);if(!service&&!adviceDigital.test(d.item||''))return {};
 const category=adviceKindIn(d.item||'')||adviceKindIn(said);
 return {sells:service?'services':'digital',...(service?{bizType:category==='lessons'?'creator':'service',...(d.language==='en'?{callout:bookText({...d,template:d.template||'Atelier'})}:{})}:{}),...(category?{category}:{})}
}
// A complete new project from one sentence.
function starter(raw){
 const abroad=readAbroad(raw);let first={text:raw,out:{}};if(!abroad)try{first=setAside(raw)}catch{}
 const d={...parse(abroad?abroad.text:first.text),...first.out,language:abroad?abroad.lang:'en'};
 let items=listOf(d.features);
 if(abroad){
 const back=s=>unbridge(s,abroad.lang);if(!/\b(?:called|sells)\b/.test(abroad.text))d.brand=plainBrand(d.brand,abroad.lang);
 for(const k of ['brand','item','who'])d[k]=back(d[k]);items=items.map(x=>capital(back(x.replace(/^with\s+/i,''))));d.others=d.others.split('\n').map(line=>{const at=line.lastIndexOf(': ');return at<0?line:back(line.slice(0,at))+line.slice(at)}).join('\n')
 }
 // "I teach guitar, half-hour lessons for $40" sells half-hour guitar lessons, per session. The length is not an extra.
 const long=!abroad&&items.findIndex(x=>/^(?:half[- ](?:an[- ])?hour|\d+[- ]?min(?:ute)?s?|(?:one|two)[- ]hour)\s+(?:private\s+)?(lessons|sessions|classes)$/i.test(x)&&new RegExp('\\b'+x.match(/\w+$/)[0]+'$','i').test(d.item)),length=long>=0&&typeof long==='number'?items.splice(long,1)[0]:'';
 if(length){d.item=capital(length.replace(/\s+\w+$/,'').toLowerCase())+' '+lowerFirst(d.item);d.unit=d.unit||'per session'}
 // Anything that is more than one plain product to buy is worked out by insight.js and brief.js.
 if(!abroad){const b=understand(first.text);b.text=raw;if(!plainShop(b,d)){const money=d.features&&b.acts.length===1&&!b.features.length&&!b.facts.length&&items.length?{...b,features:items}:b;return {...d,idea:raw,...briefFields({...money,...(b.acts[0]&&!b.acts[0].price&&b.acts.length===1&&d.price?{acts:[{...b.acts[0],price:d.price,unit:d.unit,term:d.term}]}:{})}),...(first.out.choices?{choices:first.out.choices}:{}),...(first.out.sale?{sale:first.out.sale,saleEnds:first.out.saleEnds||''}:{})}}}
 const kind=kindOf({...d,extras:'On',features:items.join('\n')});
 const full0={...d,features:items.join('\n')},full={...d,idea:raw,features:items.join('\n'),template:kind?.[3]||'Atelier',scheme:kind?.[4]||'Slate',...trade(full0),music:'On',basket:'On',extras:'On',entry:'On'};
 return {...full,headline:headlines(full)[0]||''}
}
// How to buy, in one line: the page once it is online, else the checkout link, else email.
function orderLine(d){
 const url=link(d),site=siteLink(d);
 if(briefOf(d))return site?tell(d,'See it here: {}',site):!url?'':url.startsWith('tel:')?tell(d,'Call {}.',d.phone):d.pay?tell(d,'Order here: {}',url):tell(d,'Write to {}.',d.email);
 return site?tell(d,url?'Order here: {}':'See it here: {}',site):d.pay&&url?tell(d,'Order here: {}',url):url?tell(d,'Email {} to order.',d.email):tell(d,'Orders opening soon.')
}
function copy(d){
 const t=(...x)=>tell(d,...x),en=languageOf(d)==='en',low=inline(d,d.item),whole=d.who?t('{} for {}',low,d.who):low;
 const items=listOf(d.features),url=link(d),also=offers(d).map(o=>'• '+o.name+(o.price&&', '+o.price)).join('\n'),bullets=items.map(x=>'• '+x).join('\n'),hook=d.headline||d.item;
 const site=siteLink(d),action=orderLine(d),line=priceLine(d),cash=line?line+'. ':'',known=line||!briefOf(d);
 const name=d.who?t('{} for {}',d.item,d.who):d.item,join=(...parts)=>parts.filter(Boolean).join('\n\n');
 return [
 ['Social post',join(hook,hook===d.item&&!d.who?'':d.brand?t('{}, from {}.',name,d.brand):name+'.',bullets,cash+action)],
 ['Short ad',d.brand+': '+d.item+'. '+(items[0]?items.slice(0,2).join('. ')+'. ':'')+cash+action],
 ['Launch email',join(t('Subject: {}',(d.brand?d.brand+': ':'')+d.item),t('Hi,'),t('I have something new to share: {}.',whole),items.length?t('Here is what is included:')+'\n'+bullets:'',cash+action,also&&t('I also sell:')+'\n'+also,t('Thank you for reading,')+'\n'+(d.aboutName||d.brand))],
 ['Message to a friend',(en?'Hi! I just put up a page for '+low+(d.who?', made for '+d.who:'')+'.':t('Hi! I just put up a page for this: {}.',whole))+' '+(hasPrice(d)?(en?'It is '+priceLine(d)+'.':t('Price: {}.',priceLine(d)))+' ':'')+(site||d.pay&&url?t('Here is the link: {}',site||url):url?t('You can reach me at {}.',d.email||d.phone):t('I will send you the link when orders open.'))+' '+t('If you know someone who would like it, please pass it on.')],
 ['Marketplace listing',join(t('Title: {}',name),d.subhead||'',items.length?t('Included:')+'\n'+bullets:'',choicesOf(d).map(c=>c.name+': '+c.values.map(v=>v.label).join(', ')).join('\n'),d.about,known&&t('Price: {}',line),also&&t('Also available:')+'\n'+also,d.delivery&&t('Delivery: {}',d.delivery),d.policy&&t('Refunds: {}',d.policy))]
 ]
}
