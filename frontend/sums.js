// Sums for small businesses: a question in plain words in, a worked answer out. No screen code, no network, no project.
// readSum() turns words into named amounts, workSum() does the arithmetic. A follow-up changes only the amounts it names.
// Amounts are rounded to cents at the end. Nothing is assumed silently: every assumption comes back in `notes`.
const sumWords={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const sumTens='twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety',sumOnes='one|two|three|four|five|six|seven|eight|nine',sumTime='minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?';
const cents=v=>Math.round(+(v*100).toFixed(6))/100;
// The question with every number as digits, so the rules below see one way of writing it.
function sumLine(text){
 return (' '+String(text||'').toLowerCase().normalize('NFKC').replace(/[’‘]/g,"'").replace(/[\u2013\u2014]/g,'-')+' ')
 .replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/\b([2-9]|1\d) and a half\b/g,(_,n)=>+n+.5).replace(/\b([2-9]|1\d) and a quarter\b/g,(_,n)=>+n+.25).replace(/\b(an?|one|1) and a half (hours?)/g,'90 minute').replace(/\b(?:an|one|1) hour and a half\b/g,'90 minute').replace(/\bhalf[- ](?:an?[- ])?hours?(?:ly)?\b/g,'30 minute').replace(/\bquarter (?:of an )?hour\b/g,'15 minute')
 .replace(RegExp('\\b('+sumTens+')[- ]('+sumOnes+')\\b','g'),(_,a,b)=>sumWords[a]+sumWords[b]).replace(/\bhalf (?:off|price)\b/g,'50% off').replace(/\b(?:a )?quarter off\b/g,'25% off').replace(/\ba third off\b/g,'33.33% off').replace(/\bby half\b/g,'by 50%')
 .replace(/\b(?:a |one )?dozen\b/g,'12').replace(/\ba couple(?: of)?\b/g,'2').replace(/\b(?:a|one) hundred\b/g,'100').replace(/\b(?:a|one) thousand\b/g,'1000')
 .replace(/\b([a-z]+)\b/g,w=>w!=='one'&&Object.hasOwn(sumWords,w)?sumWords[w]:w).replace(/\bone(?=[- ](?:[a-z]+[- ])?(?:lesson|session|hour|class|customer|client|item|day|week|month|year|sale|order|appointment|visit|unit)\b)/g,'1').replace(/\b(\d+) hundred\b/g,(_,n)=>n*100).replace(/\b(\d+(?:\.\d+)?) ?(?:k|thousand)\b/g,(_,n)=>n*1000)
 .replace(/ ?per ?cent\b| percent\b/g,'%').replace(/(?<![$£€\d.])(\d+(?:\.\d+)?) cents?\b/g,(_,n)=>'$'+n/100).replace(/(\d) %/g,'$1%').replace(/([$£€]) (?=\d)/g,'$1').replace(/(?<![$£€\d.])(\d+(?:\.\d+)?) ?(?:dollars?|bucks|usd)\b/g,'$$$1').replace(/(?<![$£€\d.])(\d+(?:\.\d+)?) ?(?:pounds sterling|quid|gbp)\b/g,'£$1').replace(/(?<![$£€\d.])(\d+(?:\.\d+)?) ?(?:euros?|eur)\b/g,'€$1').replace(/\b(costs?(?: me| us)?|charge|charging|(?:sell|sold|selling) (?:[a-z]+ ){1,3}?(?:for|at)) (\d+(?:\.\d+)?)(?= (?:to (?:make|produce)|each|apiece|per|an? (?:hour|piece|lesson|session|item)|and|but)\b| ?(?:[,.?!]|$))/g,'$1 $$$2').replace(/\b(from|between) (\d+(?:\.\d+)?) (to|and) (?=[$£€]\d)/g,'$1 $$$2 $3 ').replace(/(\d)([a-z])/g,(m,a,b)=>a+(b==='s'||b==='t'||b==='n'||b==='r'?b:' '+b)).replace(/(\d)-(?=[a-z])/g,'$1 ').replace(/\s+/g,' ')
}
const sumMinutes=(n,unit)=>/^h/.test(unit)?n*60:+n;
const perWord=/\b(?:per|a|an|each|every|\/) ?(day|week|month|year)\b|\b(daily|weekly|monthly|yearly|annually)\b/;
const periodOf=s=>{const m=s.match(perWord);return m?(m[1]||{daily:'day',weekly:'week',monthly:'month',yearly:'year',annually:'year'}[m[2]]):''};
// What each amount of money is, by the words nearest to it.
function moneyRole(before,after,line){
 const near=[['fixed',/\b(?:rent|fixed|overheads?|(?:booth|stall|table|entry|vendor|venue)(?: fee)?(?: is| of| costs?)?|bills|insurance|subscriptions?|running costs|(?:monthly|weekly|yearly) (?:costs?|expenses?|fees?)|(?:costs?|expenses?) (?:of|are|is|come to)?)\b/],['cost',/\b(?:costs? (?:me|us)|cost to make|to make (?:one|each|it)|materials?|ingredients|supplies|fabric|wood|lumber|wax|paint|parts|flour|yarn|leather|metal|blanks|ink|labels|jars|beans|unit cost|costs?|spend(?:ing)?|expenses?|(?:i|we) pay|wholesale|packaging|shipping|postage|gas|travel)\b/],['goal',/\b(?:to (?:make|earn|reach|hit|bring in|get to|take home|have)|goal|target|want|need)\b/],['price',/\b(?:charge|charging|price[ds]?|sell(?:ing)?(?: for)?|rate|fee|(?:lesson|session|class|appointment|product|item|service|package|ticket|visit|job)s? (?:is|are|costs?|for|at)|retail|at|for)\b/]];
 let best='',at=99;const tail=before.slice(-46);
 for(const [role,rule] of near){const all=[...tail.matchAll(RegExp(rule.source,'g'))],hit=all.at(-1);if(hit){const far=tail.length-hit.index-hit[0].length;if(far<at-(role==='price'?0:-.5)){at=far;best=role}}}
 const next=after.slice(0,34);
 if(/^ ?(?:in |of |for )?(?:the )?(?:rent|overheads?|fixed|bills|insurance|(?:monthly |fixed )?(?:costs?|expenses?))\b/.test(next)||/^ ?(?:a|per|each|every) (?:month|week|year) (?:in |for |on )?(?:rent|costs?|expenses?|overheads?|bills|fixed)/.test(next))return /materials|per (?:item|unit|candle)/.test(next)?'cost':'fixed';
 // "A $75 table" at a market is what the place costs. "I sell a $75 table" is a price.
 if(/^ ?(?:market |vendor |entry |craft )?(?:tables?|booths?|stalls?|stands?|spots?|pitch|spaces?|permits?|licen[cs]es?|entry|vendor|venue|sign[- ]?up|registration)(?: fees?| rent(?:al)?| costs?)?\b/.test(next)&&!/\b(?:sell|selling|sold|make|build|building|price|charge)(?: [a-z]+)? $/.test(before))return 'fixed';
 if(/^ ?(?:to make|in materials|of materials|for materials|in ingredients|in supplies|worth of materials|each to make|to produce|in cost)/.test(next))return 'cost';
 if(/^ ?(?:from|on|per|for) (?:each|every|one|a|an) /.test(next)&&/\b(?:earn|make|get|charge|clear|take in|bring in)(?: about| around| only)? $/.test(before))return 'price';
 if(best==='fixed'&&!/\b(?:a|per|each|every) (?:month|week|year)\b|monthly|rent|fixed|overhead|bills|insurance|subscription|break|booth|stall|table|vendor|venue|entry fee/.test(line))best='cost';
 if(best==='fixed'&&/^ ?(?:each|apiece|per (?:item|piece|unit|one|lesson|session|class|candle|sale)|for (?:each|every|one))\b/.test(next)&&!/\b(?:rent|overheads?|bills|insurance|subscriptions?)\b[^$£€]{0,12}$/.test(tail))best='cost';
 if(best==='goal'&&/^ ?(?:per|an?|each|for) (?:\d+ )?(?:minute|hour|lesson|session|class|person|item|piece)/.test(next))best='price';
 return best||'price'
}
// Everything a sentence gives: price, count, percentages, costs, period, and what is asked.
function readSum(text){
 const line=sumLine(text),s={},notes=[];
 const sign=line.match(/[£€$]/)?.[0];if(sign)s.sign=sign;
 if(/(?<![\d$£€])-\d|[$£€]-\d|(?:^|\s)-[$£€]\d|\bminus \d+(?:\.\d+)?%? (?:dollars|price)/.test(line)&&!/\d ?-\d/.test(line))s.negative=true;
 // "60 jars from $90 of ingredients": a batch and what it cost.
 const made=line.match(/\b(\d+) ([a-z]+(?: [a-z]+)?) (?:from|out of|with|using|for) [$£€](\d+(?:\.\d+)?) (?:of|in|worth of) (?:ingredients|materials?|supplies|flour|wax|yarn|fabric|wood|[a-z]+)/);
 // "A set of 4 coasters for $30": the money is for all of them.
 const pack=line.match(/\b(?:set|pack|box|bundle|package|block|case|bag|series) of (\d+)(?: ([a-z]+(?: [a-z]+)?))? (?:for|at|is|costs?|sells for|goes for) [$£€](\d+(?:\.\d+)?)/);
 // Two or more different things, each with a price of its own.
 const goods=[...line.matchAll(/(?:(\d+) )?((?:[a-z]+ ){1,3}?)(?:at|for|is|costs?|priced at) [$£€](\d+(?:\.\d+)?)/g)].filter(m=>!/\b(charge|sell|it|them|materials?|rent|cost)\b/.test(m[2]));
 const set=line.match(/[$£€](\d+(?:\.\d+)?) for (?:a (?:pack|package|set|box|block|course) of )?(\d+) (?!minute|min\b|hour|hr|day|week|month|year|%)([a-z]+)/),batch=set&&+set[2]>1&&!/\b(?:cost|materials?|spend|spent|ingredients)\b[^$£€]*$/.test(line.slice(0,set.index));
 if(goods.length>1&&/\b(?:together|both|bundle|total|set|all|combined|package|gift box|order|altogether|sum)\b/.test(line)&&!/\bmaterials|\bprofit|\bmargin/.test(line))s.goods=goods.map(m=>({n:+(m[1]||1),name:m[2].replace(/^(?:and|a|an|the|my|if|i|one|plus|with|put|sell|bundle) /g,'').replace(/^(?:a|an|the|my) /,'').trim(),price:+m[3]}));
 for(const m of line.matchAll(/([$£€])(\d+(?:\.\d+)?)/g)){
 const before=line.slice(0,m.index),after=line.slice(m.index+m[0].length),v=+m[2];let role=moneyRole(before.split(/[,;?]|\. | (?:and|but|if|then) (?=(?:my|i|it|the|each|we|materials)\b)/).at(-1),after,line);
 const each=after.match(/^ ?(?:per|an?|each|for an?|for each|for|\/|every|for every) ?(\d+(?:\.\d+)? )?(minute|hour)s?\b/);
 if(role==='price'&&/\bmake (?:(?!and|sell|charge|then)[a-z]+ ){0,3}for $/.test(before)&&!/\b(?:will|would|do|can) i make\b/.test(before))role='cost';
 if(role==='price'&&s.price!==undefined&&/\b(?:profit|margin|mark-?up|left|(?:i|we) keep)\b/.test(line)&&s.cost===undefined&&!s.goods){role=v<s.price?'cost':role}
 if(role!=='cost'&&/\bmark-? ?up (?:on|of|over|to) $/.test(before))role='cost';
 // The place it happens in: "the room is $120", "the farm wants $90 for the space".
 if(role!=='cost'&&(/^ ?(?:for|to (?:use|rent|hire)) (?:the |a |their )?(?:room|hall|space|venue|field|studio|kitchen|place|spot|table|booth|stall|barn|farm)\b/.test(after)||s.price!==undefined&&/\b(?:room|hall|venue|space|field|barn|farm|church|studio|truck|van|stage|table|booth|stall)(?: (?:rental|hire|fee))? (?:is|are|costs?|wants?|takes?|charges?|asks?)(?: (?:us|me|for|about))? $/.test(before)))role='fixed';
 if(role==='cost'){const lot=after.match(/^ ?(?:in [a-z]+ |of [a-z]+ )?(?:for|to make|makes|makes about|covers) (?:a batch of |about )?(\d+)(?! ?(?:minute|hour|day|week|month|%))/);if(lot&&+lot[1]>1){s.lot={total:v,n:+lot[1]};s.cost=(s.cost||0)+v/+lot[1]}else s.cost=(s.cost||0)+v}
 else if(role==='fixed'){s.fixed=(s.fixed||0)+v;s.fixedPer=periodOf(after.slice(0,18))||periodOf(before.slice(-30))||s.fixedPer||''}
 else if(role==='goal'&&s.goal===undefined){s.goal=v;s.goalPer=periodOf(after.slice(0,18))}
 else if(s.price===undefined){s.price=v;if(each)s.per=sumMinutes(+(each[1]||1),each[2]);if(/^ ?(?:in )?total|^ ?altogether|^ ?for (?:all|everything)/.test(after))s.whole=true}
 else if(!s.goods&&/\bto\b[^$£€]{0,12}$/.test(before)&&/\b(?:raise|raising|increase|from|drop|lower|go)\b/.test(line))s.to=v;
 else if(!s.goods)s.other=v
 }
 for(const m of line.matchAll(/(-?\d+(?:\.\d+)?)%/g)){
 const v=+m[1],near=line.slice(Math.max(0,m.index-44),m.index),next=line.slice(m.index+m[0].length,m.index+m[0].length+34),both=near+' '+next;
 const role=/^ ?(?:off|discount|less|cheaper|reduction)\b|^ ?(?:[a-z]+ )?discount/.test(next)||/\b(?:discount(?: of)?|reduc\w+|lower\w*|drop\w*|cut\w*|decreas\w+|take off|taking off|less|minus|knock\w* off|sale of)\b[^.,%]*$/.test(near)?'off':/^ ?(?:sales )?(?:tax|vat|gst)/.test(next)||/\b(?:tax|vat|gst)(?: of| is| at)?\s*$/.test(near)?'tax':/^ ?(?:gross |net |profit )?margin/.test(next)||/\bmargin(?: of| is)?[^%]{0,8}$/.test(near)?'aimMargin':/^ ?mark-? ?up/.test(next)||/\bmark-? ?(?:it )?up(?: of| by)?[^%]{0,8}$/.test(near)?'aimMarkup':/^ ?(?:deposit|down|up ?front)/.test(next)||/\bdeposit(?: of)?[^%]{0,6}$/.test(near)?'deposit':/^ ?(?:[a-z]+ )?(?:fee|commission|cut)/.test(next)||/\b(?:commission|fee|takes|keeps)(?: of| is)?[^%]{0,8}$/.test(near)?'fee':/^ ?tip/.test(next)?'tip':/^ ?(?:more|increase|higher|raise|extra)/.test(next)||/\b(?:increas\w+|rais\w+|up|higher|add\w*|grow\w*|more)\b[^.,%]*$/.test(near)?'up':/^ ?of\b/.test(next)?'part':'';
 if(role)s[role]=v;else s.loose=v
 }
 // Counts: "four-lesson package", "5 customers per week", "10, 20 or 30 candles".
 const bare=line.replace(/[$£€]\d+(?:\.\d+)?/g,' $ ').replace(/-?\d+(?:\.\d+)?%/g,' % ');
 const many=bare.match(/\b(\d+)(?:, (\d+))*,? (?:or|and) (\d+) [a-z]+/),several=many&&[...many[0].matchAll(/\d+/g)].map(x=>+x[0]);
 if(several&&several.length>1&&/\bor\b|\bversus|\bvs\b/.test(many[0]))s.each=several;
 const times=[...bare.matchAll(RegExp('(\\d+(?:\\.\\d+)?) (minutes?|mins?|hours?|hrs?)\\b','g'))];
 if(s.price!==undefined&&s.per===undefined&&/\bhourly\b/.test(line))s.per=60;
 if(times.length){const left=times.map(m=>({v:sumMinutes(+m[1],m[2]),hour:/^h/.test(m[2]),n:+m[1],per:periodOf(bare.slice(m.index+m[0].length,m.index+m[0].length+14))}));
 for(const t of left){if(t.per&&t.hour){s.n=t.n;s.noun='hour';s.period=t.per;s.unitMin=60}else if(s.per===undefined&&s.price!==undefined&&!/\$ (?:per|an|a|each|\/) hour/.test(bare)&&!s.long&&left.length>0&&bare.indexOf('$')>=0&&Math.abs(bare.indexOf(' $ ')-bare.indexOf(t.n+' '))<46&&!/how much (?:is|for|would|should)[^$]*$/.test(bare.slice(0,bare.indexOf(t.n+' '))))s.per=t.v;else if(t.v!==s.per||left.length>1&&s.per!==t.v)s.long=t.v}}
 if(s.per===undefined&&s.price!==undefined&&/\$ ?(?:per|an|a|each|\/) ?hour|hourly/.test(bare))s.per=60;
 // "3 45 minute sessions": the first number counts, the second is a length.
 const long=bare.match(/\b(\d+) (\d+) (minutes?|mins?|hours?) ([a-z]+)/);if(long&&!s.long){s.n=+long[1];s.noun=long[4];if(sumMinutes(+long[2],long[3])!==s.per)s.long=sumMinutes(+long[2],long[3])}else if(long){s.n=+long[1];s.noun=long[4]}
 const counts=[...bare.matchAll(/(\d+(?:\.\d+)?) (?:x )?((?:(?!minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?|or|and|to|in|of|per|a|at|is|with|if|i|for|each|every|different)[a-z][a-z'-]* ){0,2}?)((?!minutes?\b|mins?\b|hours?\b|hrs?\b|days?\b|weeks?\b|months?\b|years?\b|or\b|and\b|to\b|in\b|of\b|per\b|a\b|at\b|is\b|with\b|if\b|i\b|for\b|times\b|different\b|per)[a-z][a-z'-]*)/g)].filter(m=>!/^(?:st|nd|rd|th)$/.test(m[3]));
 if(s.n===undefined&&counts.length){const own=counts.filter(m=>!s.lot||+m[1]!==s.lot.n||counts.length<2),first=own[0];if(first&&!s.goods){s.n=+first[1];s.noun=(first[2]+first[3]).replace(/ (?:package|pack|bundle|deal|block|course|set|plan|would|will|do|does|bring|a|each|every|at|cost|costs|month|week|if|series)$/,'').trim();const more=bare.slice(first.index+first[0].length).match(/^ (lessons|classes|sessions|candles|appointments|hours|visits|shoots|cakes|cookies|boxes|bars|bags|prints|jobs|orders|tickets|workshops|courses|kits|sets|packs|pieces)\b/);if(more)s.noun+=' '+more[1];const second=own[1];if(second&&/\b(?:each|per|every|a piece)\b/.test(bare.slice(first.index,second.index+second[0].length+22))&&!s.each&&+second[1]>0){s.twice=+second[1];s.twiceNoun=(second[2]+second[3]).trim()}}}
 if(s.n===undefined){const m=bare.match(/\b(\d+) (?:a|per|each|every) (day|week|month|year)\b/)||bare.match(/\b(?:sell|sold|book|do|teach|see|with|about|for|on|have|make|if i (?:sell|do|get)) (\d+)(?= ?[?!,]| ?\.(?!\d)| of (?:them|those|these)| ?$| instead| a| per| each| more)/);if(m)s.n=+m[1]}
 if(s.n===undefined){const m=bare.match(/^ (?:and |what about |how about |or |for |with )*(\d+) ?\??\.? ?$/);if(m)s.n=+m[1]}
 const span=bare.match(/\bfor (\d+) (days|weeks|months|years)\b|\bover (\d+) (days|weeks|months|years)\b/);if(span)s.span={n:+(span[1]||span[3]),of:(span[2]||span[4]).slice(0,-1)};
 if(!s.period){const p=periodOf(bare.replace(/\$ (?:a|per|each|every|\/) (?:month|week|year|day)/g,' '));if(p)s.period=p}
 if(/\$ ?(?:a|per|each|every|\/) ?(month|week|year|day)\b/.test(bare)&&s.price!==undefined&&s.fixed===undefined&&s.goal===undefined)s.priceTime=bare.match(/\$ ?(?:a|per|each|every|\/) ?(month|week|year|day)\b/)[1];
 const inTime=line.match(/\b(?:in|by) (?:a |per |the |each )?(day|week|month|year)\b|\bper (day|week|month|year)\b|\b(?:monthly|yearly|annual|weekly)\b/);if(inTime)s.show=inTime[1]||inTime[2]||{monthly:'month',yearly:'year',annual:'year',weekly:'week'}[inTime[0]];
 const spans=[...bare.matchAll(/\b(?:a|per|each|every) (day|week|month|year)\b/g)].map(x=>x[1]).filter(x=>x!==s.period);if(spans.length&&s.period)s.show=spans.at(-1);
 if(batch){s.price=+set[1]/+set[2];s.n=+set[2];s.noun=set[3];s.lotPrice=+set[1]}
 // Five days a week with four clients a day are twenty a week.
 const days=bare.match(/\b(\d) days (?:a|per|each|every) week\b/);if(days&&s.n!==undefined&&/\b\d+ (?:[a-z]+ ){1,2}(?:a|per|each|every) day\b/.test(bare)){s.n*=+days[1];s.period='week';delete s.show}
 if(/\b(?:last|one|1|1st|2nd|3rd|\d+th|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|extra) (?:one |[a-z]+ )?(?:is |for )?free\b/.test(line)&&s.n>1)s.gift=1;
 if(/\bdouble (?:my|the|our) (?:money|cost)|\btwice what (?:it|i|they)/.test(line))s.aimMarkup=100;else if(/\btriple (?:my|the|our) (?:money|cost)/.test(line))s.aimMarkup=200;
 const clear=line.match(/\b(?:clear|make|earn|profit(?: is| of)?|net) [$£€](\d+(?:\.\d+)?) (?:profit )?(?:on|per|from|for) (?:each|every|a|an|one|per)?\b/);if(clear&&s.fixed!==undefined){s.price=+clear[1];delete s.goal;s.clear=true}
 if(pack&&+pack[1]>1&&!/\beach (?:is|costs?|for)\b/.test(line)){s.price=+pack[3]/+pack[1];s.n=+pack[1];s.noun=pack[2]||'piece';s.lotPrice=+pack[3]}
 // "I bought 50 shirts for $300 and sell them at $20": the money is for the whole lot.
 const lotOf=line.match(/\b(?:bought|buy|purchased|purchase|ordered|got|picked up) (\d+) (?:[a-z]+ ){1,3}(?:for|at) [$£€](\d+(?:\.\d+)?)(?! ?(?:each|apiece|per|a piece|an?\b))/);
 if(lotOf&&+lotOf[1]>1&&/\b(?:sell|sold|selling|resell|charge)\b/.test(line)){const other=[...line.matchAll(/[$£€](\d+(?:\.\d+)?)/g)].map(m=>+m[1]).filter(v=>v!==+lotOf[2]);if(other.length){s.lot={total:+lotOf[2],n:+lotOf[1]};s.cost=+lotOf[2]/+lotOf[1];s.price=other[0];delete s.other;if(!/\bsell (?:only |just )?\d+\b/.test(bare))s.n=+lotOf[1]}}
 // "3 sessions for $150, what is one?"
 const lump=line.match(/\b(\d+) ([a-z]+(?: [a-z]+)?) (?:for|cost|costs|are|at|come to|is) [$£€](\d+(?:\.\d+)?)(?! ?(?:each|apiece|per|a piece|an? |%))/);
 if(lump&&+lump[1]>1&&!/^(?:minute|hour|min|day|week|month)/.test(lump[2])&&/\b(?:what|how much)(?:'?s| is| are| does| would)?(?: the price of| it)?(?: be)?(?: for)? (?:one|each|a single|1)\b|\bprice of (?:one|each)\b|\bper (?:one|piece)\b/.test(line)&&!pack){s.lotPrice=+lump[3];s.n=+lump[1];s.price=+lump[3]/+lump[1];s.noun=lump[2];s.ask='each1'}
 // "Buy 2, get 1 free", and "$30 instead of $40".
 const deal=line.match(/\bbuy (\d+),? (?:and )?get (\d+|a|one|another)(?: one)? (?:for )?free/);if(deal&&s.price!==undefined){s.gift=/\d/.test(deal[2])?+deal[2]:1;s.n=+deal[1]+s.gift;s.noun=(s.noun||'').replace(/^(?:get|buy|free|on)\b.*/,'')||'item'}
 const drop=line.match(/[$£€](\d+(?:\.\d+)?) (?:instead of|down from|rather than|reduced from) [$£€](\d+(?:\.\d+)?)/);if(drop){s.price=+drop[2];s.to=+drop[1];delete s.other;delete s.n}
 // What is asked for.
 s.ask=s.ask==='each1'?'each1':/\bbreak(?:ing)?[- ]?even\b|\b(?:how many|what)\b.*\bcover (?:my |the |all )?(?:costs?|rent|expenses?|bills|overheads?)/.test(line)?'even':/(?:\bhow many\b|\bhow much\b.*\b(?:need|have|must|should|required?|to)\b)/.test(line)&&s.goal!==undefined&&!/\bhow much (?:should|do) i charge\b/.test(line)?'goal':/\b(?:original|full|normal|before (?:the |a )?(?:discount|sale)|was it)\b/.test(line)&&s.off&&/\b(?:original|before|full price|normal price)\b/.test(line)&&!/before (?:tax|expenses)/.test(line)?'original':/\bmark-?ups?\b|\bmark (?:it |them )?up\b/.test(line)&&!/\bmargin/.test(line)?'markup':/\bmargins?\b/.test(line)?'margin':/\bprofit|\bafter (?:my |the )?(?:costs?\b|expenses\b|fees?\b|materials\b|rent\b|[$£€]\d)|\btake home\b|\b(?:i|we) (?:keep|net)\b(?! (?:my|the|it|them|this|these|those|a|an|all|every|both|using|track)\b)|\bleft over\b|\bnet\b/.test(line)&&!/\bnon-?profit/.test(line)?'profit':/\b(?:deposit|up ?front|down payment)\b/.test(line)&&s.deposit!==undefined?'deposit':/\bbring in\b|\brevenue\b|\bincome\b|\bgross\b|\bturnover\b|\btake in\b|\b(?:would|will|could|can|do|might) (?:i|we) (?:earn|make|get)\b|\bearn(?:ings)?\b|\bbefore (?:expenses|costs)\b|\bsales (?:would|will)\b/.test(line)?'revenue':s.part!==undefined?'part':/\bsplit|\bdivided?\b|\bper person|\beach (?:pay|person)|\bper head/.test(line)&&s.price!==undefined&&s.n!==undefined?'split':/\b(?:cost|price) (?:per|of each|for each) (?:unit|item|piece|candle|jar)|\bcost each\b|\bunit cost\b/.test(line)&&s.lot?'unit':/\bhourly\b|\b(?:per|an) hour\b/.test(line)&&/\bwhat|\bhow much/.test(line)&&s.per&&s.per!==60&&!s.n?'rate':/\b(?:total|package|bundle|pack|altogether|how much|cost|price|charge|worth|discount|off|increase|raise|tax|come to|add up)\b/.test(line)?'total':'';
 if(made&&+made[1]>0&&!s.lot){s.lot={total:+made[3],n:+made[1]};s.cost=+made[3]/+made[1];if(s.price===+made[3])delete s.price;delete s.n;s.noun=made[2]}
 if(s.lot&&s.price===undefined&&/\b(?:cost|price) (?:of |for |per )(?:each|one|a |every)|\beach (?:one |[a-z]+ )?cost|\bper [a-z]+\b/.test(line)&&!/\b(?:margin|mark ?up)\b/.test(line))s.ask='unit';
 const of=line.match(/\bhow many (?:more )?([a-z]+s)\b/);if(of&&!s.noun&&!/^(?:hours|minutes|days|weeks|months|years|times)$/.test(of[1]))s.noun=of[1];
 if(s.cost!==undefined&&s.price!==undefined&&/\bwhat (?:percent(?:age)?|%|share)|\bwhat%/.test(line)&&/\b(?:keep|left|profit)\b/.test(line))s.ask='margin';
 if(s.clear&&/\bhow many\b/.test(line))s.ask='even';
 if(/\b(?:what|how much)(?:'s| is| does| would)?(?: that| it)?(?: be| come to)? (?:per|a|for each|for one|each)\b ?(?:session|lesson|class|item|piece|person|visit|unit)?\b/.test(line)&&(!s.ask||s.lotPrice||s.ask==='split'||s.ask==='total'&&/\b(?:that|it) (?:be |come to )?(?:per|for each|each|a)\b/.test(line))&&(s.price===undefined||s.lotPrice))s.ask='each';
 if(deal&&s.price!==undefined)s.ask='total';
 // A cost above the price of one is a cost of the whole thing, such as a room for an event.
 if(s.ask==='even'&&s.fixed===undefined&&s.price!==undefined&&(s.cost??s.other)>=s.price){s.fixed=s.cost??s.other;delete s.cost;delete s.other}
 if(s.fee!==undefined&&!s.ask)s.ask='profit';
 if(!s.ask&&s.n!==undefined&&(/\bcomes? to\b|\bwhat (?:would|will|do|does|are|is) (?:the )?\d+ .*\b(?:be|cost|run|come)\b/.test(line)||s.price!==undefined&&!s.goods&&line.trim().split(' ').length<9))s.ask='total';
 const spent=line.match(/\b(?:spent|spend|paid|cost me|costs? me|costs? of) [$£€](\d+(?:\.\d+)?) (?:on (?:them|it|all|everything|materials?|supplies|ingredients)|in total|altogether|for (?:them|everything|all)|in (?:materials?|supplies))/);
 if(spent&&s.n>1&&s.price!==undefined){s.lot={total:+spent[1],n:s.n};s.cost=+spent[1]/s.n;if(s.other===+spent[1])delete s.other;s.ask='profit'}
 if(s.price!==undefined&&s.cost!==undefined&&(s.ask==='revenue'||!s.ask)&&!/\bbefore (?:my |the )?(?:expenses|costs)|\brevenue|\bgross|\btake in|\bbring in/.test(line)||/\b(?:is|whats|what's) left\b/.test(line)&&!s.ask)s.ask='profit';
 if(s.fixed!==undefined&&s.price!==undefined&&/\bhow many\b/.test(line)&&/\bcover|\bpay (?:for|off)|\b(?:make|earn|win)(?: [a-z]+){0,4} back|\bget (?:my |the )?money back|\brecoup|\brecover/.test(line)||!s.ask&&/\bhow many\b/.test(line)&&/\bcover\b|\bpay (?:for|off) (?:the|my|that|it)\b|\b(?:make|earn|win)(?: [a-z]+){0,4} back|\bget (?:my |the )?money back|\brecoup|\bmy money'?s worth/.test(line))s.ask='even';
 if(s.goal!==undefined&&s.n===undefined&&s.long>=60&&/\bcharge\b/.test(line)){s.n=s.long/60;s.noun='hour';delete s.long}
 if(s.goal!==undefined&&/\b(?:charge|rate|price)\b/.test(line)&&/\b(?:how much|what)\b/.test(line)&&s.price===undefined&&s.n)s.ask='need';
 if(!s.ask&&s.per&&s.long&&s.price!==undefined&&/\b(?:what|how much)\b/.test(line))s.ask='total';
 if(!s.ask&&/\bwhat (?:would|will|does|is|s) (?:that|it|this|they) (?:be|come to|make|add up to|mean|per|a|in|each|every)\b/.test(line))s.ask='revenue';
 const earned=line.match(/\b(?:made|earned|got|was paid|paid|charged|billed) [$£€](\d+(?:\.\d+)?) (?:in|for|over) (\d+(?:\.\d+)?) (?:hours?|hrs?)\b/);if(earned&&+earned[2]>0&&/\b(?:hourly|(?:an|per|each) hour)\b/.test(line)){s.goal=+earned[1];s.n=+earned[2];s.noun='hour';s.ask='need';s.done=true}
 if(s.ask==='rate'&&!s.long)s.long=60;
 // "Ingredients cost $45, it takes 6 hours and I want $25 an hour": the price that pays for both.
 const wage=line.match(/\b(?:want|like|need|pay myself|earn|make|worth|for my time|wage(?: of)?|at|charge)(?: to (?:earn|make|get|pay myself|be paid))?(?: at least| about)? [$£€](\d+(?:\.\d+)?) ?(?:per|an|a|\/|each) ?(?:hour|hr)\b/),took=line.match(/\b(?:takes?|need|spend|work|requires?|in|with|and)(?: me| about| around| roughly)? (\d+(?:\.\d+)?) (hours?|minutes?|hrs?|mins?)\b/);
 if(wage&&took&&s.cost!==undefined){s.ask='floor';s.wage=+wage[1];s.took=sumMinutes(+took[1],took[2])/60;delete s.price;delete s.goal;delete s.n;delete s.per;delete s.period;delete s.long}
 return s
}
// Units: time, weight, length, volume, dozens and temperature.
const measures=[['time',{second:1/60,minute:1,min:1,hour:60,hr:60,day:1440,week:10080}],['weight',{gram:1,g:1,kilogram:1000,kg:1000,kilo:1000,ounce:28.349523125,oz:28.349523125,pound:453.59237,lb:453.59237}],['length',{millimeter:1,millimetre:1,mm:1,centimeter:10,centimetre:10,cm:10,meter:1000,metre:1000,m:1000,kilometer:1e6,kilometre:1e6,km:1e6,inch:25.4,inche:25.4,foot:304.8,feet:304.8,ft:304.8,yard:914.4,mile:1609344}],['volume',{milliliter:1,millilitre:1,ml:1,liter:1000,litre:1000,l:1000,'fluid ounce':29.5735295625,'fl oz':29.5735295625,cup:236.5882365,pint:473.176473,quart:946.352946,gallon:3785.411784,teaspoon:4.92892159375,tsp:4.92892159375,tablespoon:14.78676478125,tbsp:14.78676478125}]];
function convertUnits(text){
 const line=sumLine(text).trim(),name=u=>u.replace(/(?<=.{2})s$/,''),heat=line.match(/(-?\d+(?:\.\d+)?) ?(?:degrees? |°)?(celsius|c|fahrenheit|f)\b.*?\b(?:in|to|into) (?:degrees? |°)?(celsius|c|fahrenheit|f)\b/);
 if(heat){const v=+heat[1],toC=heat[3][0]==='c';if(heat[2][0]===heat[3][0])return null;const r=toC?(v-32)*5/9:v*9/5+32;return {text:v+' °'+heat[2][0].toUpperCase()+' is '+Math.round(r*10)/10+' °'+heat[3][0].toUpperCase()+'.',how:toC?'Take away 32, then multiply by 5/9.':'Multiply by 9/5, then add 32.'}}
 const u='(fluid ounces?|fl oz|[a-z]+)',m=line.match(RegExp('(?:convert |what is |whats |how much is |what are )?(\\d+(?:\\.\\d+)?) '+u+' (?:in|to|into|as) '+u))||(x=>x&&[x[0],x[2]||'1',x[3],x[1]])(line.match(RegExp('how many '+u+' (?:are |is |are there |do i get )?(?:in|per|make|makes|is) (?:(\\d+(?:\\.\\d+)?) |an? |one )?'+u)));
 if(!m)return null;const [,n,a,b]=m,from=name(a),to=name(b);
 for(const [,all] of measures)if(all[from]&&all[to]&&from!==to){const r=+n*all[from]/all[to],good=r>=100?Math.round(r*10)/10:+r.toPrecision(4),one=(v,x)=>/^(?:g|kg|oz|lb|mm|cm|m|km|ft|ml|l|tsp|tbsp|fl oz|feet|min|hr)$/.test(x)?x:v===1?{inche:'inch'}[x]||x:x==='foot'?'feet':x==='inch'||x==='inche'?'inches':x+'s';return {text:+n+' '+one(+n,from)+' is '+good+' '+one(good,to)+'.',how:'1 '+one(1,from)+' is '+ +(all[from]/all[to]).toPrecision(5)+' '+one(2,to)+'.'}}
 return null
}
const yearOf={day:365,week:52,month:12,year:1};
// The arithmetic. `money` writes an amount. Gives {lines, result, notes, value} or {need} or {error}.
function workSum(s,money){
 const m=v=>money(cents(v)),lines=[],notes=[],pct=v=>+(+v).toFixed(2)+'%',word=s.noun||'sale',plain=word.replace(/^(?:new|more|extra) /,''),name=n=>n===1?oneOf(plain):/s$/.test(plain)||/(?:people|children)$/.test(plain)?plain:plain==='sale'?'sales':/(?:s|x|ch|sh)$/.test(plain)?plain+'es':/[^aeiou]y$/.test(plain)?plain.slice(0,-1)+'ies':plain+'s';
 const bad=[s.price,s.cost,s.fixed,s.goal].some(v=>v!==undefined&&(!Number.isFinite(v)||v>1e9))||s.n>1e7;
 if(s.negative||[s.off,s.up,s.tax,s.fee,s.deposit].some(v=>v<0))return {error:'That has a negative amount in it, so the result would not mean anything. Which number did you have in mind?'};
 if(bad)return {error:'That number is larger than a small business sum should be. Please check it and ask again.'};
 if(s.off>100)return {error:'A discount cannot be more than 100%. At 100% it is already free.'};
 if(s.fee>=100)return {error:'A fee of '+pct(s.fee)+' would take everything. Please check the number.'};
 if(s.aimMargin>=100)return {error:'A margin has to be below 100%, because the margin is the part of the price that is left after costs.'};
 if(s.ask==='need'&&s.n>0){const each=s.goal/s.n;return {lines:[m(s.goal)+' ÷ '+s.n+' '+name(s.n)+' = '+m(each)],result:s.done?'That is '+m(each)+' an hour.':'You would need '+m(each)+' for each '+name(1)+'.',notes:['This is before costs and taxes, so charge more if those have to come out of it.'],value:cents(each)}}
 if(s.ask==='floor'){const time=s.wage*s.took,p=time+s.cost;return {lines:['Your time: '+ +s.took.toFixed(2)+' hours × '+m(s.wage)+' = '+m(time),'Materials and other costs: '+m(s.cost),'Together: '+m(p)],result:'You would have to charge at least '+m(p)+' for each one.',notes:['Below that you work for less than '+m(s.wage)+' an hour. Rent, tools, fees and tax come on top.'],value:cents(p),price:cents(p)}}
 if(s.ask==='part')return s.price===undefined?{need:'price',ask:'What amount should I take '+pct(s.part)+' of?'}:{lines:[m(s.price)+' × '+pct(s.part)],result:pct(s.part)+' of '+m(s.price)+' is '+m(s.price*s.part/100)+'.',notes,value:cents(s.price*s.part/100)};
 // A price worked out from a cost and a goal in percent.
 if((s.ask==='margin'||s.ask==='markup'||s.aimMargin!==undefined||s.aimMarkup!==undefined)&&s.price===undefined&&s.cost!==undefined&&(s.aimMargin!==undefined||s.aimMarkup!==undefined||s.loose!==undefined)){
 const margin=s.aimMargin??(s.ask==='margin'?s.loose:undefined),up=s.aimMarkup??s.loose;if(margin>=100)return {error:'A margin has to be below 100%.'};
 const p=margin!==undefined?s.cost/(1-margin/100):s.cost*(1+up/100);
 return {lines:margin!==undefined?['Price = cost ÷ (1 − margin)',m(s.cost)+' ÷ '+ +(1-margin/100).toFixed(4)]:['Price = cost × (1 + markup)',m(s.cost)+' × '+ +(1+up/100).toFixed(4)],result:'A price of '+m(p)+' gives you '+(margin!==undefined?'a '+pct(margin)+' margin':'a '+pct(up)+' markup')+', which is '+m(p-s.cost)+' gross profit on each one.',notes:['The '+m(s.cost)+' has to include everything that one sale costs you.','Margin is a share of the price. Markup is a share of the cost. The same sale has a higher markup than margin.'],value:cents(p),price:cents(p)}
 }
 if(s.goods){const sum=s.goods.reduce((a,g)=>a+g.n*g.price,0);for(const g of s.goods)lines.push((g.n>1?g.n+' ':'')+g.name+': '+(g.n>1?g.n+' × '+m(g.price)+' = ':'')+m(g.n*g.price));let v=sum;lines.push('Together: '+m(sum));if(s.off){v=sum*(1-s.off/100);lines.push('Less '+pct(s.off)+': '+m(sum)+' − '+m(sum*s.off/100)+' = '+m(v))}return {lines,result:'The bundle comes to '+m(v)+(s.off?', which saves the buyer '+m(sum-v):'')+'.',notes,value:cents(v),total:cents(v)}}
 if(s.ask==='unit'&&s.lot)return {lines:[m(s.lot.total)+' ÷ '+s.lot.n],result:'Each one costs you '+m(s.lot.total/s.lot.n)+' to make.',notes:['Only the costs you named are in this. Your time, packaging and fees come on top.'],value:cents(s.lot.total/s.lot.n)};
 if(s.price===undefined)return {need:'price',ask:s.cost!==undefined&&['profit','margin','markup','even'].includes(s.ask)?'What do you charge for one? With the price I can finish this sum.':'What do you charge for one '+(s.noun?name(1):'sale')+'?'};
 let p=s.price;
 if(s.lotPrice&&(s.ask==='each1'||s.ask==='each'||s.ask==='split'||s.ask==='unit'||s.ask==='total'&&!s.off&&!s.up&&!s.tax))return {lines:[m(s.lotPrice)+' ÷ '+s.n],result:'Each '+name(1)+' comes to '+m(p)+'.',notes,value:cents(p)};
 if(s.ask==='original'){const v=p/(1-s.off/100);if(s.off===100)return {error:'After 100% off nothing is left, so the old price cannot be worked out from it.'};return {lines:[m(p)+' ÷ (1 − '+pct(s.off)+') = '+m(p)+' ÷ '+ +(1-s.off/100).toFixed(4)],result:'The price before the discount was '+m(v)+'.',notes,value:cents(v)}}
 if(s.ask==='split'){if(!s.n)return {error:'It has to be split between at least one person.'};return {lines:[m(p)+' ÷ '+s.n],result:'That is '+m(p/s.n)+' each.',notes,value:cents(p/s.n)}}
 if(s.to!==undefined&&p>0){const c=(s.to-p)/p*100;return {lines:['('+m(s.to)+' − '+m(p)+') ÷ '+m(p)],result:'Going from '+m(p)+' to '+m(s.to)+' is '+(c<0?'a decrease':'an increase')+' of '+pct(Math.abs(c))+'.',notes,value:+c.toFixed(2)}}
 if(s.long&&s.per&&s.long!==s.per){const v=p*s.long/s.per,t=x=>x%60?x+' minutes':x===60?'one hour':x/60+' hours';lines.push(m(p)+' for '+t(s.per)+', so '+t(s.long)+' is '+m(p)+' × '+ +(s.long/s.per).toFixed(4)+' = '+m(v));notes.push('This keeps the same rate for a different length. You are free to charge less per minute for longer bookings.');p=v}
 if(s.up){const v=p*(1+s.up/100);lines.push('Raised by '+pct(s.up)+': '+m(p)+' × '+ +(1+s.up/100).toFixed(4)+' = '+m(v));p=v}
 const cut=s.off?1-s.off/100:1;
 if(s.ask==='margin'||s.ask==='markup'){
 if(s.cost===undefined)return {need:'cost',ask:'What does one cost you, with materials, packaging and fees? Then I can work out the '+s.ask+'.'};
 if(s.off){lines.push('Less '+pct(s.off)+': '+m(p*cut));p*=cut}const left=p-s.cost;if(s.ask==='margin'&&!p)return {error:'With a price of zero there is no margin to work out.'};if(s.ask==='markup'&&!s.cost)return {error:'With a cost of zero there is no markup to work out, because markup compares the profit with the cost.'};
 const v=s.ask==='margin'?left/p*100:left/s.cost*100;lines.push('Gross profit: '+m(p)+' − '+m(s.cost)+' = '+m(left),s.ask==='margin'?'Margin: '+m(left)+' ÷ '+m(p):'Markup: '+m(left)+' ÷ '+m(s.cost));
 return {lines,result:'Your gross '+(s.ask==='margin'?'margin':'markup')+' is '+pct(v)+(s.ask==='markup'?' on cost':'')+', or '+m(left)+' on each sale.'+(left<0?' You lose money on each one at this price.':''),notes:['Gross means before rent, tools, marketing and tax.'],value:+v.toFixed(2)}
 }
 if(s.ask==='even'){
 if(s.fixed===undefined)return {need:'fixed',ask:'What do you pay each month whether you sell anything or not, such as rent and software?'};
 if(s.off){lines.push('Less '+pct(s.off)+': '+m(p*cut));p*=cut}
 const left=p-(s.cost||0);if(left<=0)return {error:'At '+m(p)+' with a cost of '+m(s.cost||0)+' there is nothing left from each sale, so you cannot break even at any number of sales. The price has to be above the cost.'};
 const n=Math.ceil(+(s.fixed/left).toFixed(8));lines.push('Left from each sale: '+m(p)+' − '+m(s.cost||0)+' = '+m(left),'Sales needed: '+m(s.fixed)+' ÷ '+m(left)+' = '+ +(s.fixed/left).toFixed(2)+', rounded up');if(s.cost===undefined)notes.push('You named no cost for each sale, so I counted none. If each one costs you something, you need more.');
 return {lines,result:'You break even at '+n+' '+name(n)+(s.fixedPer?' a '+s.fixedPer:'')+'.',notes:[...notes,'Your own pay and taxes are only in this if you put them in the costs.'],value:n}
 }
 if(s.ask==='goal'){
 if(s.goal===undefined)return {need:'goal',ask:'What amount do you want to reach?'};if(s.off){lines.push('Less '+pct(s.off)+': '+m(p*cut));p*=cut}const left=p-(s.cost||0);if(left<=0)return {error:'Nothing is left from each sale at that price, so no number of sales gets you there.'};
 const n=Math.ceil(+(s.goal/left).toFixed(8));lines.push(m(s.goal)+' ÷ '+m(left)+' = '+ +(s.goal/left).toFixed(2)+', rounded up');
 return {lines,result:'You would need '+n+' '+name(n)+(s.goalPer?' a '+s.goalPer:'')+' to '+(s.cost?'have '+m(s.goal)+' left after those costs':'bring in '+m(s.goal))+'.',notes:[s.cost?'Rent, tools and tax are not in this.':'That is revenue, before any costs.','It is arithmetic, not a forecast of what people will buy.'],value:n}
 }
 // Totals, revenue and profit.
 const count=s.n===undefined?1:s.n*(s.twice||1);
 if(s.each){const list=s.each.map(n=>n+' '+name(n)+': '+m(n*p*cut-(s.ask==='profit'?n*(s.cost||0):0))+(s.period?' a '+s.period:''));return {lines:[m(p*cut)+' for each'+(s.off?' after '+pct(s.off)+' off':'')],result:(s.ask==='profit'?'Gross profit':'Revenue')+' for each number: '+list.join('. ')+'.',notes:s.ask==='profit'?[]:['That is revenue, before any costs.'],value:cents(s.each[0]*p*cut)}}
 let v=p*count;
 if(s.n!==undefined){if(s.twice){lines.push(s.n+' '+name(s.n)+' × '+s.twice+' '+(s.twiceNoun||'each')+' = '+count);lines.push(count+' × '+m(p)+' = '+m(v))}else lines.push(s.n+' '+name(s.n)+' × '+m(p)+' = '+m(v))}
 if(s.gift&&s.n>s.gift){lines.push('Less '+s.gift+' free: '+m(v)+' − '+m(s.gift*p)+' = '+m(v-s.gift*p));v-=s.gift*p}
 const full=v;
 if(s.off){v*=cut;lines.push('Less '+pct(s.off)+': '+m(full)+' − '+m(full-v)+' = '+m(v))}
 if(s.tax){const t=v*s.tax/100;lines.push('Plus '+pct(s.tax)+' tax: '+m(v)+' + '+m(t)+' = '+m(v+t));v+=t;notes.push('Whether you have to charge tax, and how much, depends on where you are.')}
 if(s.tip){const t=v*s.tip/100;lines.push('Plus '+pct(s.tip)+' tip: '+m(v+t));v+=t}
 if(s.fee){const t=v*s.fee/100;lines.push('Less a fee of '+pct(s.fee)+': '+m(v)+' − '+m(t)+' = '+m(v-t));v-=t}
 if(s.ask==='deposit'){const t=v*s.deposit/100;lines.push('Deposit: '+m(v)+' × '+pct(s.deposit)+' = '+m(t));return {lines,result:'A '+pct(s.deposit)+' deposit is '+m(t)+', which leaves '+m(v-t)+' to pay later.',notes,value:cents(t),total:cents(v)}}
 if(s.ask==='each'&&count>1)return {lines:[...lines,m(v)+' ÷ '+count],result:'That is '+m(v/count)+' for each '+name(1)+'.',notes,value:cents(v/count)};
 const per=s.period||'',long=per?(x,to)=>per==='day'&&to==='week'?x*7:per==='week'&&to==='day'?x/7:x*yearOf[per]/yearOf[to]:null;
 if(s.ask==='profit'){
 if(s.cost===undefined&&s.fixed===undefined&&!s.fee)return {need:'cost',ask:'That brings in '+m(v)+(per?' a '+per:'')+' before costs. What does one cost you, with materials, travel and fees? Then I can work out what is left.',revenue:cents(v)};
 if(s.cost!==undefined){lines.push('Less costs: '+(count===1?'':count+' × ')+m(s.cost)+' = '+m(count*s.cost));v-=count*s.cost}
 if(s.fixed!==undefined){let f=s.fixed;if(per&&s.fixedPer&&per!==s.fixedPer){f=s.fixed*yearOf[s.fixedPer]/yearOf[per];lines.push('Fixed costs a '+per+': '+m(s.fixed)+' × '+yearOf[s.fixedPer]+' ÷ '+yearOf[per]+' = '+m(f))}else lines.push('Less fixed costs: '+m(f));v-=f}
 return {lines,result:(v<0?'That is a loss of '+m(-v):'That leaves '+m(v)+(s.fixed!==undefined?' profit':' gross profit'))+(per?' a '+per:'')+(per&&s.show&&s.show!==per?', or about '+m(long(v,s.show))+' a '+s.show:'')+'.',notes:[(s.fixed===undefined?'This is before rent, tools and tax. ':'This is before tax. ')+'Only the costs you named are in it.'],value:cents(v),total:cents(v)}
 }
 if(s.ask==='revenue'||per&&s.n!==undefined){
 const extra=[];if(per){if(s.span){const t=long(v,s.span.of)*s.span.n;extra.push(m(t)+' over '+s.span.n+' '+s.span.of+'s')}else{if(per!=='month'&&per!=='year')extra.push('about '+m(long(v,'month'))+' a month');if(per!=='year')extra.push(m(long(v,'year'))+' a year')}}
 if(extra.length&&!s.span&&per!=='month')notes.push('A month here is '+(per==='week'?'52 weeks ÷ 12':'365 days ÷ 12')+', and the year has no weeks off.');
 return {lines,result:'That brings in '+m(v)+(per?' a '+per:'')+(extra.length?', or '+extra.join(' and '):'')+'.',notes:['This is revenue: what customers pay before your costs and taxes. It is not profit.',...notes,'It is arithmetic, not a forecast.'],value:cents(v),total:cents(v)}
 }
 if(!lines.length)return {lines:[],result:'One '+(s.noun?name(1):'sale')+' is '+m(p)+'.',notes,value:cents(p),total:cents(p)};
 const what=s.n!==undefined?(count===1?'One '+name(1)+' comes to ':'The '+s.n+' '+name(s.n)+' together come to '):s.up&&!s.off?'The new price is ':s.off?'The price after the discount is ':'That comes to ';
 return {lines,result:what+m(v)+'.'+(s.off&&s.n>1?' The customer saves '+m(full-full*cut)+', and pays '+m(v/count)+' for each.':s.off?' That takes '+m(full-full*cut)+' off.':s.up?' That is '+m(p-p/(1+s.up/100))+' more.':''),notes,value:cents(v),total:cents(v),...(s.up&&s.n===undefined?{price:cents(v)}:{})}
}
// A follow-up names only what changes: "now with 10% off", "what about six?".
function mergeSum(was,now,text){
 const line=sumLine(text),s={...was};delete s.negative;
 for(const k of ['price','per','n','noun','cost','fixed','fixedPer','goal','goalPer','off','up','tax','fee','tip','deposit','gift','aimMargin','aimMarkup','long','period','each','twice','negative','sign','span','lot'])if(now[k]!==undefined)s[k]=now[k];
 if(now.n!==undefined){delete s.each;if(!now.noun)s.noun=was.noun;if(now.twice===undefined)delete s.twice;delete s.goods}
 if(now.each)delete s.n;
 if(now.loose!==undefined)s[/\b(?:raise|increase|more|up|higher|add|plus|extra|on top)\b/.test(line)?'up':'off']=now.loose;
 if(now.price!==undefined){if(now.per===undefined&&was.per)s.per=was.per;delete s.up;delete s.goods}
 // A raise and a discount are two ideas, unless both are asked for at once.
 if(now.up!==undefined&&now.off===undefined&&!/\b(?:also|and|keep|still|then)\b/.test(line))delete s.off;
 if(/\b(?:without|no|remove|drop) (?:the |any |a )?discount\b/.test(line)){delete s.off}
 if(now.ask&&!(now.ask==='total'&&was.ask&&!/\btotal|package|bundle\b/.test(line)))s.ask=now.ask;
 // "And if I sell 30 at a market with a $75 table?" after a margin: how much is left in all.
 if(!now.ask&&['margin','markup','even'].includes(was.ask)&&s.cost!==undefined&&s.price!==undefined&&(now.n!==undefined||now.fixed!==undefined))s.ask='profit';
 if((now.cost!==undefined||now.fixed!==undefined)&&!now.ask&&['revenue','total','',undefined].includes(was.ask))s.ask='profit';
 if(['original','part','split'].includes(s.ask)&&now.ask!==s.ask)s.ask='total';
 return s
}
