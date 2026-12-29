// Understands what someone wrote about their work. The first page, the launch guide, the editor, the page maker and the Launch
// Assistant all read the same answer, called a brief: every activity on its own, what kind each one is, who it is for, where,
// how to reach the seller, how sure the reading is, and what is still open. It is plain rules and the lists in trades.js, runs
// in the browser and sends nothing anywhere. What it cannot place stays as the seller wrote it and is asked about, not guessed.
const tradeWords=trades.flatMap(t=>t.words.map(w=>({...w,trade:t,rule:RegExp('(?<![\\p{L}\\d-])'+w.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[- ]/g,'[- ]')+'(?:e?s)?(?![\\p{L}\\d-])','iu')}))).sort((a,b)=>b.word.length-a.word.length);
// Words before a role that say something about the person. They stay in the role line and never enter the name of a service.
const standing='(?:certified|licen[sc]ed|registered|qualified|trained|accredited|insured|bonded|award[- ]winning|experienced|professional|freelance|independent|self[- ]employed|local|full[- ]time|part[- ]time|aspiring|passionate|dedicated|creative|small|new|family[- ]owned|working|busy|skilled|expert|senior|junior|lead|solo|master|bilingual)';
const pastRole=/^(?:retired|former|ex)[- ]/i;
// Verbs that turn an object into the name of a service: "I clean houses" is house cleaning.
const serviceVerbs={clean:'cleaning',fix:'repair',repair:'repair',restore:'restoration',install:'installation',maintain:'maintenance',service:'service',photograph:'photography',shoot:'photography',film:'videography',edit:'editing',proofread:'proofreading',translate:'translation',plan:'planning',organize:'organizing',organise:'organising',coordinate:'coordination',groom:'grooming',walk:'walking',board:'boarding',train:'training',cater:'catering',mow:'mowing',cut:'cutting',style:'styling',braid:'braiding',tune:'tuning',remodel:'remodeling',renovate:'renovation',move:'moving',haul:'hauling',sharpen:'sharpening',manage:'management',detail:'detailing',deliver:'delivery',host:'hosting',develop:'development',record:'recording',inspect:'inspection',prepare:'preparation',wash:'washing',trim:'trimming',remove:'removal',assemble:'assembly',decorate:'decorating',program:'programming',research:'research',consult:'consulting',babysit:'babysitting',bartend:'bartending',garden:'gardening',visit:'visits',advise:'advice',landscape:'landscaping',garden:'gardening',appraise:'appraisal',refinish:'refinishing',reupholster:'upholstery',tutor:'tutoring',coach:'coaching',teach:'lessons',weld:'welding',engrave:'engraving',digitize:'digitizing',transcribe:'transcription',review:'reviews',draw:'illustration',illustrate:'illustration',officiate:'ceremonies',curate:'curation',design:'design',build:'building',paint:'painting',write:'writing',cook:'cooking',print:'printing',narrate:'narration',rent:'rentals',carve:'carving',sweep:'sweeping',forage:'foraging',bind:'binding'};
const makerVerbs='sell|serve|serv|make|bake|knit|crochet|craft|handcraft|carve|roast|brew|grow|sew|pour|forge|weave|raise|produce|publish|create|resell|import|stock|ferment|quilt|embroider|distill|mill|blend';
const goodsWord=/\b(jewel\w*|necklaces?|earrings?|rings?|furniture|tables?|chairs?|benches|shelves|toys?|cloth(es|ing)|dress(es)?|t-?shirts?|bags?|prints?|portraits?|posters?|cards?|books?|e-?books?|songs?|guitars?|paintings?|pictures|candles?|soaps?|mugs?|bowls?|boards?|quilts?|hats?|scarves|stickers?|planners?|journals?|templates?|cakes?|cookies|cupcakes|bread|knives|signs|games?|puzzles?|courses?|patterns?|downloads?|presets?|zines?|recipes?|sauces?|jams?|honey|products?|merch(andise)?|supplies|kits?|plans|guides?|worksheets?|apps?|sprays?|sticks?|shoes|boots|poles?|pans?|tools?|brush(es)?|gear|equipment|gloves|aprons?|shirts?|hoodies|sweaters|blankets?|plates?|mugs?|cups?|jars?|baskets?|lamps?|vases?|wreaths?|bouquets?|plants?|seeds?|eggs?|oils?|teas?|coffee|chocolates?)$/i;
const digitalWord=/\b(digital|downloads?|downloadable|printables?|pdfs?|e-?books?|templates?|presets?|online courses?|printable|worksheets?|software|apps?|video courses?|patterns? \(pdf\)|audiobooks?|stock photos)\b/i;
const roleEnd=/(?:[a-z]{2,}(?:er|or|ist|ian|smith|wright|monger)|assistant|consultant|attendant|specialist|expert|agent|rep|representative|professional|provider|technician|tech|artist|coach|teacher|guide|broker|manager|director|owner|founder|practitioner|therapist|healer|master|advocate|liaison|celebrant|steward|scientist|analyst|student|man|woman|companion|helper|host|chef|cook|nurse|mechanic|clerk)$/i;
// Words that end like a role but are things or people the seller works for.
const notRole=/\b(number|paper|water|order|offer|summer|winter|center|computer|printer|trailer|container|letter|newsletter|poster|flower|sweater|slipper|toner|planner|power|leather|silver|copper|butter|rubber|timber|lumber|river|corner|dinner|supper|counter|color|door|floor|decor|mirror|motor|error|labor|outdoor|indoor|beginner|customer|homeowner|other|mother|father|brother|sister|daughter|over|under|after|never|ever|together|however|for|or|her|older|younger|better|bigger|smaller|newer|career|cheer|deer|beer|seltzer|burger|cider|ginger|pepper|tractor|monitor|doctor|human|roller|scooter|charger|speaker cable|blazer|locker|planter|hammer|ladder|cucumber|barrel|stroller|sticker|cleaner|humidifier|diffuser|warmer|holder|banner|blanket|woman|man|student)s?$/i;
const genericRole=/^(?:consultant|contractor|specialist|expert|agent|advis[oe]r|coach|teacher|instructor|tutor|designer|photographer|therapist|manager|professional|technician|writer|artist|trainer|assistant|representative|rep|developer|planner|broker|educator|practitioner|provider|mechanic|installer|repairman|cleaner|editor|maker|services?|service provider)$/i;
const sharedHead=/^(?:lessons?|class(?:es)?|consulting|coaching|training|photography|repairs?|cleaning|design|planning|tutoring|installation|therapy|workshops?|services?|products?|accessories|treatments?|removal|editing|writing)$/i;
const countWords='\\d+\\+?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty';
// Things sellers say about how they work. They are shown as the seller's own statements.
const factRules=[/\b((?:only )?on (?:weekends|weekdays|weeknights|evenings|(?:mon|tues|wednes|thurs|fri|satur|sun)days?(?: and (?:mon|tues|wednes|thurs|fri|satur|sun)days?)?))\b(?! (?:i|we)\b)/i,RegExp('\\b(?:(?:with|have|has|over|more than|bringing|and)\\s+)*((?:over |more than |nearly |almost )?(?:'+countWords+')(?:[- ]plus)? years?(?:[’\']s?)? (?:of )?(?:[a-z]+ ){0,2}experience)\\b','i'),/\b((?:family|veteran|woman|women|minority|locally|black|latina|latino|native|employee)[- ]owned(?: and (?:operated|run))?)\b/i,/\b((?:fully )?(?:licen[sc]ed|insured|bonded)(?:(?:,| and|, and| &) (?:licen[sc]ed|insured|bonded))+|fully (?:licen[sc]ed|insured))\b/i,/\b(free (?:quotes?|estimates?|consultations?|trial(?: lesson| class)?|delivery|samples?|first lesson))\b/i,/\b((?:available |open )?(?:evenings?|weekends?|weekdays|(?<![a-z] )nights|mornings)(?: and (?:evenings?|weekends?|weekdays|nights))?)(?= (?:available|welcome|only|appointments)|\s*[,.;]|\s*$)/i,/\b(same[- ]day (?:service|repairs?|delivery)|by appointment(?: only)?|(?:both )?(?:online|remote|virtual)(?:ly)? (?:and|or) in[- ]person|in[- ]person (?:and|or) (?:online|virtual|remote)|emergency (?:service|calls?)|24\/7(?: service)?|i come to you|we come to you|all ages(?: welcome)?|beginners welcome)\b/i,/\b(since (?:19|20)\d\d)\b/i];
const places='alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming|ontario|quebec|british columbia|alberta|england|scotland|wales|ireland|australia|canada';
const notPlace=/^(?:person|home|homes|house|all|any|every|a|an|the|my|our|your|their|his|her|english|spanish|french|stock|store|stores|small|large|different|various|several|many|both|one|two|bulk|need|town|general|particular|person and|front|time|batches|business|business since|minutes|high|low|real|custom|black|white|color|glass|wood|oak|gold|silver|leather|clay|kids|adults|schools?|offices?|weddings?|events?|music|art|design|health|finance|sales|marketing|education|technology|tech|nature|love|style|fashion)\b/i;
const upFirst=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const oneOf=w=>/(?:s|x|z|ch|sh)es$/i.test(w)&&!/(?:houses|horses|nurses|courses|dresses|glasses|spaces)$/i.test(w)?w.slice(0,-2):/ies$/i.test(w)&&w.length>4?w.slice(0,-3)+'y':/(?:ss|us|is|news|glasses|clothes|always)$/i.test(w)?w:/s$/i.test(w)?w.slice(0,-1):w;
const singular=s=>{const all=s.split(' ');all.push(oneOf(all.pop()).replace(/^leave$/,'leaf'));return all.join(' ')};
// How many letters differ, counting two swapped letters as one mistake.
function lettersApart(a,b){
 const m=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)m[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])m[i][j]=Math.min(m[i][j],m[i-2][j-2]+1)}
 return m[a.length][b.length]
}
const spelled=new Set([...trades.flatMap(t=>t.words.flatMap(w=>(w.word+' '+w.work).split(/[^\p{L}]+/u))),...sellerBrands.flatMap(b=>b.name.split(/[ -]/)),...Object.keys(serviceVerbs),...Object.values(serviceVerbs)].filter(w=>w.length>4)),brandSpelled=new Set(sellerBrands.flatMap(b=>b.name.split(/[ -]/)).filter(w=>w.length>5));
const everyday=new Set(nearWords.split(' '));
function rightSpelling(text){
 const fixed=[];
 return {text:text.replace(/(?<![\p{L}’'])\p{L}{5,}(?![\p{L}’'])/gu,word=>{
 const low=word.toLowerCase();if(spelled.has(low)||everyday.has(low)||spelled.has(oneOf(low))||spelled.has(low+'s'))return word;
 const room=low.length>8?2:1,capital=/^\p{Lu}/u.test(word);let best='',off=9;
 for(const w of spelled){if(Math.abs(w.length-low.length)>room||w[0]!==low[0])continue;const n=lettersApart(low,w);if(n<=room&&n<off){off=n;best=w}}
 if(!best||low.replace(/(?:ing|ed|er|ers|s|ly|al)$/,'')===best.replace(/(?:ing|ed|er|ers|s|ly|al)$/,'')&&low.length!==best.length)return word;
 // A name with a capital in the middle of a sentence is a name.
 if(capital&&off>0&&!brandSpelled.has(best)&&!/^[A-Z][a-z]+$/.test(word))return word;
 fixed.push([word,best]);return capital?upFirst(best):best
 }),fixed}
}
// Sentences typed in capitals, and words such as "CHef", are written the normal way. Names such as LuLaRoe stay.
function calmCaps(raw){
 const letters=raw.replace(/[^\p{L}]/gu,''),loud=letters.length>12&&letters.replace(/[^\p{Lu}]/gu,'').length>letters.length*.7;
 let text=loud?raw.toLowerCase().replace(/(^|[.!?]\s+|\n)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()).replace(/\bi\b/g,'I'):raw.replace(/(?<![\p{L}\d])\p{Lu}{2,}\p{Ll}{2,}(?!\p{L})/gu,w=>/^(?:[A-Z]{2,}s|LLCs?)$/.test(w)?w:upFirst(w.toLowerCase())).replace(/(?<!\p{L})\p{Ll}+\p{Lu}{2,}(?!\p{L})/gu,w=>/^do(?:TERRA)$/.test(w)?w:w.toLowerCase());
 return {text,loud}
}
// The seller's own spelling of a company they sell for, as it is written on its products.
const brandCase=name=>({doterra:'doTERRA',lularoe:'LuLaRoe',senegence:'SeneGence',cabi:'cabi','thirty-one':'Thirty-One','stampin up':'Stampin’ Up',partylite:'PartyLite'})[name]||name.replace(/(^|[ -])(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()).replace(/ A /g,' a ').replace(/ (And|To|My) /g,x=>x.toLowerCase());
const nameStop='(?=\\s+(?:and (?:i|we)|for|at|priced|with|that|where|which|who|is|offers?|sells?|provides?|in|based|serving|since|specializ\\w+|specialis\\w+)\\b|\\s+[-\u2013]\\s|[.,;:!?$\\n]|\\s*$)',capName='[\\p{Lu}\\d&][\\p{L}\\d&’\'.-]*(?:\\s+(?:[\\p{Lu}\\d&][\\p{L}\\d&’\'-]*|(?:of|and|the|by|for)\\s+[\\p{Lu}][\\p{L}\\d&’\'-]*))*';
// A name counts only when the sentence says it is one, or stands in front of what the business does. The first words never do.
function nameIn(text,plain){
 const cut=(m,name)=>({name:name.replace(/[\s.,;:]+$/,'').trim().slice(0,55),rest:(text.slice(0,m.index)+' '+text.slice(m.index+m[0].length)).replace(/\s+([,.;])/g,'$1').replace(/([,.;])\s*(?=[,.;])/g,'').replace(/ {2,}/g,' ').replace(/^[\s,.;]+/,'')});
 let m=text.match(/\b(?:called|named|known as|trading as|doing business as|d\/?b\/?a|under the name|(?:(?:my|our|the) (?:[\p{L}]+ )?(?:business|company|shop|store|studio|brand|practice|bakery|salon|farm|restaurant|organi[sz]ation|nonprofit|group|band)(?:['’]s)?(?: name)? is(?: called| named)?)|(?:business|company|shop|studio|brand)(?: name)?:)\s+["“]([^"”]{2,55})["”]/iu);if(m)return cut(m,m[1]);
 m=text.match(RegExp('\\b(?:[Cc]alled|[Nn]amed|[Kk]nown as|[Tt]rading as|[Dd]oing business as|DBA|dba|[Uu]nder the name|(?:[Mm]y|[Oo]ur|[Tt]he) (?:[\\p{L}]+ )?(?:business|company|shop|store|studio|brand|practice|bakery|salon|farm|restaurant|organi[sz]ation|nonprofit|group|band)(?:[\'’]s)?(?: name)? is(?: called| named)?|(?:[Bb]usiness|[Cc]ompany|[Ss]hop|[Ss]tudio|[Bb]rand)(?: name)?:)\\s+('+capName+')','u'));if(m&&(!/ is$/.test(m[0].slice(0,-m[1].length).trim())||!/^(?:A|An|The|I)\b/.test(m[1])))return cut(m,m[1]);
 m=text.match(RegExp('\\b(?:called|named|(?:business|company|shop|studio|brand) name is|(?:business|company|shop|studio|brand) name:|(?:business|company|shop|studio|brand) is called)\\s+([^.,;:!?$\\n]{2,55}?)'+nameStop,'iu'));if(m)return cut(m,/^\p{Ll}/u.test(m[1])?m[1].replace(/(^|\s)(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()).replace(/ (Of|And|The) /g,x=>x.toLowerCase()):m[1]);
 if(plain)return null;
 // "Bright Path Tutoring helps ..." and "Smith Plumbing: ..."
 m=text.match(RegExp('^\\s*('+capName+')\\s*(?:,\\s*)?(?=(?:is|are|offers?|provides?|sells?|makes?|teaches|bakes?|helps?|serves?|speciali[sz]es?|does|creates?|designs?|builds?|repairs?|cleans?|has)\\s)','u'));
 if(m&&m[1].split(/\s+/).length>1&&!/^(?:I|We|My|Our|The best|This|These|Hi|Hello)\b/.test(m[1]))return {...cut(m,m[1]),rest:text.slice(m[0].length).replace(/^\s*(?:is|are)\s+(?=an?\s|the\s)/,'I am ').replace(/^\s*(\w+?)(?:es|s)?\s/,(all,v)=>/^I am/.test(all)?all:'We '+all.trim().replace(/^(offer|provide|sell|make|help|serve|create|design|build|repair|clean|bake|specialize|specialise)s$/,'$1').replace(/^teaches$/,'teach').replace(/^does$/,'do').replace(/^has$/,'have')+' ')};
 m=text.match(RegExp('^\\s*('+capName+')\\s*(?::| [-\u2013|])\\s+','u'));if(m&&m[1].split(/\s+/).length>1&&m[1].split(/\s+/).length<6)return {...cut(m,m[1]),rest:text.slice(m[0].length)};
 return null
}
function personIn(text,plain){
 const m=text.match(/\b(?:[Mm]y name is|MY NAME IS|[Mm]y name['’]s)\s+((?:Dr\.? )?\p{L}[\p{L}’'-]+(?:\s+\p{Lu}[\p{L}’'.-]+){0,2})/u)||!plain&&text.match(/(?:^|[.!,]\s*)(?:(?:[Hh]i|[Hh]ello|[Hh]ey)[,!]?\s+)?(?:I['’]m|I am|[Tt]his is)\s+((?:Dr\.? )?\p{Lu}[\p{L}’'-]+(?:\s+\p{Lu}[\p{L}’'.-]+){0,2})(?=\s*(?:[,.!]|and\s+I|from|with|[-\u2013]))/u);
 if(!m||tradeWords.some(w=>w.rule.test(m[1])))return null;
 return {name:m[1].replace(/(^|\s)(\p{Ll})/gu,(_,a,b)=>a+b.toUpperCase()).replace(/\.$/,''),rest:(text.slice(0,m.index)+(/^[.!,]/.test(m[0])?'. ':' ')+text.slice(m.index+m[0].length).replace(/^\s*(?:,\s*)?(?:and\s+)?/,'')).trim()}
}
// One activity in the words that name it: the trade it belongs to, or null.
const headOf=s=>s.split(/\s+(?:in|for|at|with|on|near|to|from|by|who|that|which|where|specializ\w+|specialis\w+|focus\w*|offering|helping|serving|based|working|located|available|including|like|such as|around|throughout|across|since)\s+/i)[0].trim();
function tradeIn(phrase){
 const head=headOf(phrase);let found=null;
 for(const w of tradeWords){
 const m=head.match(w.rule);if(!m)continue;const end=m.index+m[0].length===head.length;
 // "guitar straps" are not lessons. A word that is not a role counts only at the end, or before "services" and the like.
 const tail=head.slice(m.index+m[0].length),person=!w.role&&/^\s*(?:professional|specialist|expert|pro|provider|person|guy|lady|consultant|agent|contractor|technician)$/i.test(tail);
 if(!end&&!person&&!(w.role?/^\s*(?:services?|work|business|company|studio|person|and|\/|&|$)/i:['give','gather'].includes(w.trade.family)?/^\s/:/^\s*(?:services?|work|business|company|studio|practice|jobs?|projects?|sessions?|appointments?|lessons?|class(?:es)?|consult\w+|support|help|packages?|shop|store|firm|agency|academy|school|salon|center|centre|booth|stand|truck|line|team|crew|specialist\w*)$/i).test(tail))continue;
 if(person){found={...w,work:w.word,role:true,at:m.index,end:head.length,head};break}
 if(!found||w.role&&!found.role&&m.index+m[0].length>=found.end||w.role===found.role&&m.index+m[0].length>found.end)found={...w,at:m.index,end:m.index+m[0].length,head}
 }
 return found
}
// Short forms keep their capitals: "wedding DJ sets", "IT support".
const sayName=s=>upFirst(s.replace(/\b(dj|hvac|ux|seo|esl|hr|mc|sat|3d|bbq|diy|pdf|cpr)\b/gi,x=>x.toUpperCase()).replace(/\bit (?=support|consult|help)/gi,'IT '));
const tidyPhrase=s=>s.replace(/^[\s,.;:\u2013-]+|[\s,.;:\u2013-]+$/g,'').replace(/^(?:and|also|plus|or|then|both|as well as|a bit of|some|a|an|the|my|our)\s+/i,'').replace(/\s+/g,' ').trim();
const cleanEnd=s=>s.replace(/\s+(?:business|company|services? business|side business|side hustle|gig|etc|too|as well|also|on the side|part[- ]time|full[- ]time)$/i,'').trim();
const keepsCase=w=>/^(?:I|[A-Z]{2,}\d*|.*[A-Z].*[A-Z].*|\d.*)$/.test(w);
const lowerAll=(s,plain)=>s.split(' ').map((w,i)=>keepsCase(w)||!plain&&i&&/^\p{Lu}/u.test(w)?w:w.toLowerCase()).join(' ');
// Finds the company in "Pampered Chef consultant", also with a slip of the pen, and what the person is for it.
function brandAt(text){
 const words=[...text.matchAll(/[\p{L}\d’'-]+/gu)];
 for(const b of [...sellerBrands].sort((x,y)=>y.name.length-x.name.length)){
 const parts=b.name.split(' ');
 for(let i=0;i+parts.length<=words.length;i++){
 const run=words.slice(i,i+parts.length).map(m=>m[0].toLowerCase().replace(/[’']/g,''));if(!parts.every((p,j)=>p===run[j]||p.length>5&&lettersApart(p,run[j])<=(p.length>7?2:1)))continue;
 const from=words[i].index,last=words[i+parts.length-1],after=text.slice(last.index+last[0].length),tail=after.match(/^['’]?s?\s+(?:(?:independent|sales|beauty|senior|wellness|cooking)\s+)*(consultants?|reps?|representatives?|distributors?|ambassadors?|advis[oe]rs?|directors?|stylists?|dealers?|sellers?|demonstrators?|presenters?|agents?|coach|products?|items?|part(?:y|ies)|kits?|business|cookware|sales)\b/i),before=text.slice(0,from).match(/(?:\b(?:an?|the|my|our)\s+)?(?:\b(?:independent|certified|local)\s+)?$/i)?.[0]||'',selling=/\b(?:sell|selling|sells|rep for|represent|distributor for|consultant for|consultant with|ambassador for|for|with)\s+$/i.test(text.slice(0,from-before.length)+' '.repeat(before.length?0:0));
 // A single word such as Avon can be a town, so it needs a word beside it that says otherwise.
 if(parts.length<2&&!tail&&!selling)continue;
 const person=tail&&!/^(?:products?|items?|part|kits?|business|cookware|sales)/i.test(tail[1])?oneOf(tail[1].toLowerCase()):'';
 return {...b,from:from-before.length,to:last.index+last[0].length+(tail?tail[0].length:0),person,label:brandCase(b.name),standing:/independent/i.test(before+(tail?.[0]||''))?'independent ':''}
 }
 }
 const m=text.match(/\bindependent\s+((?:\p{Lu}[\p{L}&’'+]*\s+){1,3})(consultant|distributor|rep(?:resentative)?|ambassador|stylist|advisor)\b/u);
 return m?{name:m[1].trim(),makes:'',art:'box',category:'',from:m.index,to:m.index+m[0].length,person:m[2],label:m[1].trim(),standing:'independent '}:null
}
const unitRule='(?:per|an?|each|\\/|for an?|for|every)?\\s*';
function priceAt(text){
 const m=text.match(RegExp('(?:\\b(?:(?:prices?|rates?|sessions?|lessons?|classes|it|they|which)\\s+)?(?:(?:is|are|start(?:s|ing)?|begin(?:s|ning)?|costs?|charge|charging|priced)\\s*)*(?:for|at|from|of|just|only|:)?\\s*)?\\$\\s*(\\d[\\d,]*(?:\\.\\d{1,2})?)(\\s*(?:to|-|\u2013)\\s*\\$?\\s*\\d[\\d,.]*\\d|\\+)?(?:\\s*(?:'+unitRule+'(half[- ]?(?:an[- ])?hour|(?:\\d+)[- ]?min(?:ute)?s?(?: (?:lesson|session|class|visit))?|hour|hr|session|class|lesson|person|week|day|night|month|year|dozen|piece|item|visit|room|page|project|event|plate|guest|head|car|vehicle|photo|mile|yard|dog|walk|cut|head|bag|jar|box|bottle|loaf|pound|lb|set|pack|bunch|bouquet|tray|cup|pair|word|user|seat|load|window|tree|acre)(?:ly)?s?|(each|apiece|flat|flat rate))\\b)?','i'));
 if(!m)return null;
 const low=/\b(?:start|begin|from)/i.test(m[0].split('$')[0])||Boolean(m[2]),raw=(m[3]||'').toLowerCase().replace(/^hr$/,'hour').replace(/^half[- ]?(?:an[- ])?hour$/,'half hour').replace(/^(\d+)[- ]?min(?:ute)?s?/,'$1 minutes').replace(/^(\d+) minutes (\w+)/,'$1-minute $2').replace(/^guest$|^head$/,'person');
 return {price:m[1].replaceAll(',',''),unit:(raw&&!['month','year'].includes(raw)?'per '+raw:m[4]&&/each|apiece/i.test(m[4])?'each':'')+(low?(raw||m[4]?' ':'')+'and up':''),term:raw==='month'?'Monthly':raw==='year'?'Yearly':'One time',from:m.index,to:m.index+m[0].length}
}
const aLength=/\b(half[- ]?(?:an[- ])?hour|(?:\d+|thirty|forty[- ]five|sixty)[- ]?min(?:ute)?|one[- ]hour|two[- ]hour|hour[- ]long)\s+(?=(?:[\p{L}]+\s+){0,2}(?:lessons?|sessions?|classes|class)\b)/iu;
// One phrase from a list, as an activity. `how` says how the sentence introduced it: made or sold, offered, or as a role.
function activity(phrase,how,plain){
 let said=cleanEnd(tidyPhrase(phrase));if(how==='sell')said=said.replace(/\s+(?:at|on|through|via)\s+(?:(?:local|my|our|the|an?|craft|farmers?['’]?|street|art|holiday|weekend|christmas)\s+)*(?:markets?|fairs?|etsy|ebay|instagram|facebook|shows?|events|festivals?)$/i,'');if(!said||said.length>90)return null;
 const verb=said.match(/^(?:i\s+|we\s+)?(?:can\s+|will\s+|also\s+)*([\p{L}]+?)(?:ing)?\s+(.+)$/iu),stem=verb?.[1].toLowerCase(),stems=stem?[stem,stem+'e',stem.replace(/(.)\1$/,'$1')]:[],ing=/ing$/i.test(said.split(' ')[0]);
 let act=null;
 const make=stems.find(v=>RegExp('^(?:'+makerVerbs+')$','i').test(v)),serve=stems.find(v=>Object.hasOwn(serviceVerbs,v));
 if(make&&!tradeIn(said))return activity(verb[2],'sell',plain);
 const single=said.toLowerCase().replace(/s$/,''),alone=!verb&&how!=='sell'&&(Object.hasOwn(serviceVerbs,said.toLowerCase())?serviceVerbs[said.toLowerCase()]:Object.hasOwn(serviceVerbs,single)&&/s$/i.test(said)&&!['design','film','repair','review','print','record','plan'].includes(single)&&serviceVerbs[single]);if(alone)return activity(alone,'offer',plain);
 // "I sell at a farmers market" names a place and not a product.
 if(/^(?:at|on|in|through|from|via|online)\s/i.test(said)&&(how==='sell'||!tradeIn(said)))return null;
 if(/^(?:normally|usually|was|now|regularly|instead|only|shipping|delivery|free)$/i.test(said))return null;
 if(/^(?:start(?:ing)?|launch(?:ing)?|open(?:ing)?|try(?:ing)?)?\s*(?:something|anything|(?:a|my|our)(?: own| new| small| little)* (?:business|company|shop|store)|(?:physical |my |our |different |other |various )?(?:products?|goods|items|services)|business|stuff|things|everything|work|money|people|it)$/i.test(said))return null;
 if(serve&&how!=='sell'&&!(ing&&goodsWord.test(said))&&!(ing&&tradeIn(said)&&!/^(?:teach|tutor|coach)/.test(serve))){
 let object=headOf(tidyPhrase(verb[2])).replace(/^(?:people['’]s|your|their|other people|clients?['’]?)\s+/i,'');const rest=verb[2].slice(verb[2].toLowerCase().indexOf(object.toLowerCase())+object.length);
 if(/^(?:design|build|paint|write|cook|print)$/.test(serve)&&goodsWord.test(object)&&!/\b(?:web|logo|app|resume)/i.test(object))return activity(object,'sell',plain);
 if(serve==='teach'){const what=object.replace(/^(?:people|kids|children|adults|beginners|students)\s+(?:how\s+)?(?:to\s+)?/i,'').replace(/^how to\s+/i,'');said=/(?:lessons?|class(?:es)?|courses?|workshops?)$/i.test(what)?what:/^(?:people|kids|children|adults|beginners|students|)$/i.test(what)?'lessons':what+(/\b(?:yoga|pilates|dance|zumba|art|karate|fitness|cooking|pottery|painting|barre)$/i.test(what)?' classes':' lessons')}
 else if(/^(?:tutor|coach)$/.test(serve))said=/^(?:people|kids|children|students|adults|clients|teams|leaders)\b/i.test(object)?serviceVerbs[serve]:object+' '+serviceVerbs[serve];
 else said=singular(object)+' '+serviceVerbs[serve];
 return {...activity(said,'offer',plain),rest}
 }
 if(/^(?:do|does|doing)\s+/i.test(said))return activity(said.replace(/^\S+\s+/,''),'offer',plain);
 if(/^(?:take|taking)\s+(?:photos?|pictures|portraits)\b/i.test(said)){const of=said.match(/\bof\s+([\p{L} ]{3,30})$/iu)?.[1];return activity(of?singular(of)+' photography':'photography','offer',plain)}
 if(/^(?:play|perform)(?:ing)?\b/i.test(said)){const what=said.match(/^(?:play|perform)(?:ing)?\s+(?:live\s+)?(guitar|piano|violin|cello|harp|drums|saxophone|trumpet)\b/i)?.[1];return activity(what?'live '+what:'live music','offer',plain)}
 // A guide, workbook or planner somebody sells is a thing, also when its name holds a kind of work: "a doula workbook".
 const thing=/\b(?:guides?|workbooks?|planners?|journals?|books?|templates?|checklists?|calendars?|posters?|cards?|t-?shirts?|mugs?|stickers?|kits?|pdfs?|printables?|patterns?)$/i.test(headOf(said))&&(how==='sell'||digitalWord.test(said)&&how!=='role');
 const t=thing?null:tradeIn(said),head=headOf(said),low=lowerAll(head,plain),bare=low.replace(RegExp('^(?:(?:very|highly|fully)\\s+)?(?:'+standing+'(?:\\s+and\\s+|,?\\s+))+','i'),'')||low;
 if(t){
 const before=t.role?bare.slice(0,Math.max(0,bare.toLowerCase().lastIndexOf(oneOf(t.word).toLowerCase()))).trim():'',first=/\s(?:and|&)$/.test(before)&&tradeIn(before.replace(/\s+(?:and|&)$/,''));if(first)t.trade=first.trade;
 const goods=how==='sell'&&!t.role&&['make','grow'].includes(t.trade.family)||t.role&&t.trade.family==='make'&&t.trade.id!=='wood'&&!/design$|work$/.test(t.work);
 // "wedding photographer" is wedding photography. Without a role the seller's own words are the name.
 let name=t.role?(before&&!/^(?:local|great|good|best)$/i.test(before)?before+' ':'')+t.work:bare.replace(/\s+(?:shop|store|company|business|firm|agency|practice|team|crew)$/i,m=>t.trade.family==='kitchen'?m:'');
 if(t.trade.id==='author'&&t.role)name='books';
 if(t.trade.id==='musiclessons'&&!t.role&&!/lesson|class|course|coach|tuition|teach/i.test(name))name+=' lessons';
 act={name:sayName(name.replace(/\b(\p{L}+) \1\b/giu,'$1')),role:t.role&&!/services?$/i.test(low)?low.replace(/^(?:part|full)[- ]time\s+/i,''):'',trade:t.trade.id,type:t.trade.id==='gathering'?'event':['cause','club'].includes(t.trade.id)?'group':goods||t.trade.id==='author'&&t.role&&/author|novelist/.test(t.word)||t.trade.id==='wood'&&how==='sell'?'physical':t.trade.id==='courses'&&/online course/i.test(t.word)?'digital':'service',sure:.9}
 if(digitalWord.test(bare)&&how==='sell')act.type='digital';if(pastRole.test(said))act.past=true;return act
 }
 const words=bare.split(' '),last=bare.split(' of ')[0].split(' ').at(-1);if(words.length>7||!/\p{L}{2}/u.test(bare))return null;
 if(how==='sell'||goodsWord.test(bare)&&how!=='role'&&!/^(?:lessons?|class(?:es)?)$/i.test(last)){const whole=lowerAll(said,plain);return {name:upFirst(whole.length<60?whole:bare),role:'',trade:'',type:digitalWord.test(bare)?'digital':'physical',sure:how==='sell'?.85:.7}}
 // A role made from a verb names its work: a wood carver does wood carving, a tarot reader gives readings, a cheese maker makes cheese.
 if(words.length>1&&/(?:er|or)$/i.test(last)&&!genericRole.test(last)){const low2=last.toLowerCase(),work=/^reader$/.test(low2)?'readings':serviceVerbs[low2.replace(/e?r$/,'')]||serviceVerbs[low2.replace(/r$/,'')]||serviceVerbs[low2.replace(/[eo]r$/,'e')]||serviceVerbs[low2.replace(/[eo]r$/,'')];if(work)return {name:upFirst(words.slice(0,-1).join(' ')+' '+work),role:low,trade:'',type:'service',sure:.75}}
 if(words.length>1&&/^makers?$/i.test(last)){const made=words.slice(0,-1).join(' ')+(/(?:s|cheese|furniture|jewell?e?ry|wine|beer|cider|honey|soap|chocolate|candy|fudge|jam|bread|pasta|clothing|leather|pottery|tea|coffee|ice cream|sauce|art|lace|film|video|music|glass|lingerie|salsa|kombucha|incense|perfume)$/i.test(words.at(-2))?'':'s');return {name:upFirst(made),role:low,trade:'',type:'physical',sure:.75}}
 if(roleEnd.test(last)&&!notRole.test(last))return {name:upFirst(words.length>1&&genericRole.test(last)&&/^(?:consultant|coach|specialist|agent|advis[oe]r|trainer|teacher|instructor|tutor|designer|writer)$/i.test(last)?words.slice(0,-1).join(' ')+' '+({consultant:'consulting',coach:'coaching',specialist:'services',agent:'services',trainer:'training',teacher:'lessons',instructor:'classes',tutor:'tutoring',designer:'design',writer:'writing'}[last.toLowerCase()]||'advice'):bare),role:low,trade:'',type:'service',sure:words.length>1&&genericRole.test(last)?.7:.55,...(pastRole.test(said)?{past:true}:{})};
 if(/^readings?$/i.test(last)||serviceWord.test(last)||sharedHead.test(last)||/(?:ing|tion|ment|ship|care|help|support|advice|services?)s?$|^(?:rides?|trips?|rentals?|shows?|parties|experiences?|checks?|exams?|visits?|calls?|hikes?|charters?|assessments?)$/i.test(last)&&last.length>3)return {name:upFirst(bare),role:'',trade:'',type:'service',sure:.65};
 return {name:upFirst(bare),role:'',trade:'',type:how==='offer'||how==='role'?'service':'physical',sure:how==='offer'?.5:.35}
}
const mentions=s=>/\u0002/.test(s);
const startsAction=s=>{const w=tidyPhrase(s).split(' ')[0].toLowerCase(),v=w.replace(/ing$/,'').replace(/s$/,'');return (Object.hasOwn(serviceVerbs,w)||!Object.values(serviceVerbs).includes(w))&&[w,v,v+'e'].some(x=>Object.hasOwn(serviceVerbs,x)||RegExp('^(?:'+makerVerbs+'|offer|provide|do|run|give)$').test(x))};
// Splits "A, B and C" into its parts. "Automotive sales and finance consultant" and "guitar and piano lessons" are one thing.
function partsOf(text,plain){
 const list=text.split(/\s*(?:,(?!\d{3}\b)|;|\u2022|\s\/\s|\s\|\s|\+|\bas well as\b|\balong with\b|\bplus\b|\band also\b|\bbut also\b)\s*(?:and\s+|or\s+)?/i).map(x=>x.trim()).filter(Boolean),out=[];
 for(const x of list){
 const bits=x.split(/\s+(?:and|&)\s+/i);let run=bits[0];
 for(const next of bits.slice(1)){
 const a=headOf(tidyPhrase(run)),b=headOf(tidyPhrase(next)),aEnd=a.split(' ').at(-1),bEnd=b.split(' ').at(-1),ta=tradeIn(a),roleA=ta?ta.role:roleEnd.test(aEnd)&&!notRole.test(aEnd);
 const share=b.split(' ').length>1&&(genericRole.test(bEnd)&&!roleA||sharedHead.test(bEnd)&&!sharedHead.test(aEnd)&&!(ta&&!/^(?:guitar|music|yoga|lashes|nails|taxes|marketing)$/i.test(ta.word)))&&a.split(' ').length<4&&!/\b(?:i|we)\b/i.test(next)&&!startsAction(next);
 const pair=/^(?:heating|sewing|building|cut|wash|food|bed|arts?|salt|health|home|licensed|insured|hair)$/i.test(a)&&!ta,known=tradeWords.some(w=>w.word===(a+' and '+b).toLowerCase());
 // "Soap in bars and bottles" is one product.
 const inside=/\sin\s+[\p{L} ]+$/u.test(run)&&!/\$/.test(run)&&next.split(' ').length<4&&!tradeIn(b)&&!startsAction(next)&&!(roleEnd.test(bEnd)&&!notRole.test(bEnd));
 if(share||pair||known||inside)run+=' and '+next;else{out.push(run);run=next}
 }
 out.push(run)
 }
 return out.map(tidyPhrase).filter(Boolean)
}
// What a sentence does with what follows it, and the sentence without those words.
function opening(s,plain){
 let t=s.trim().replace(/^(?:hi|hello|hey|hey there|welcome)\b[\s!,.]*(?:there[\s!,.]*)?/i,''),how='',me=false;
 for(let i=0;i<9;i++){
 const was=t;
 t=t.replace(/^(?:and|also|plus|so|then|currently|basically|actually|well|please|on the side|in addition|additionally),?\s+/i,'');
 let m=t.match(/^(?:(?:i|we|they) (?:am|are|have|would|will|can)(?: been)?|(?:i|we|it|they|he|she)\s*['’]?(?:m|re|ve|d|ll)?)\s+(?=\S)/i);if(m&&!/^(?:in|it|items?|iced?|weekly|web|wedding\w*|wed\w*|we[a-z]+)\s/i.test(m[0].replace(/['’].*/,'')+' ')){me=true;t=t.slice(m[0].length);if(/\b(?:am|are)\s*$|['’](?:m|re)\s*$/i.test(m[0].trim())&&!how)how='role'}
 t=t.replace(/^(?:also|just|now|both|mostly|mainly|primarily|currently|recently|really|always|usually|proudly|only|been)\s+/i,'').replace(/^(?:want|would like|like|love|hope|plan|try|trying|looking|need|wanting|going|hoping|planning|ready)\s+to\s+(?=(?:sell|start|offer|make|teach|launch|open|do|run|build|create|provide|promote|share|show|help)\b)/i,()=>{me=true;return ''});
 m=t.match(/^(?:start|starting|launch|launching|open|opening|run|running|own|owning|operate|operating|have|manage)\s+(?:up\s+)?(?=(?:an?|my|our|the|two|three)\s)/i);if(m){t=t.slice(m[0].length);how='own'}
 m=t.match(/^(?:work|working|worked|freelance|act|serve|trained|training)\s+(?:part[- ]time\s+|full[- ]time\s+)?as\s+/i);if(m){t=t.slice(m[0].length);how='role'}
 m=t.match(/^(?:offer|offering|provide|providing|do|doing|speciali[sz]e in|speciali[sz]ing in|focus on|focusing on|perform|deliver|promote|promoting|handle|give|giving|run|running|hosts?|hosting)\s+/i);if(m&&!/^(?:perform|deliver)/i.test(m[0])||m&&/\s(?:services?|shows?)\b/.test(t)){t=t.slice(m[0].length);how='offer'}
 m=t.match(RegExp('^(?:hand[- ]?)?(?:'+makerVerbs+')(?:ing|s)?\\s+(?:and sell\\s+)?(?!(?:sure|people|you)\\b)','i'));if(m&&!/^(?:board|blend)/i.test(m[0])&&(/^sell/i.test(m[0])||!tradeIn(t.match(/^\S+\s+\S+/)?.[0]||''))){t=t.slice(m[0].length);how='sell'}
 if(t===was)break
 }
 return {text:t,how:how||(me?'offer':''),me}
}
const metaSentence=/^(?:(?:an?|my|our)\s+)?(?:(?:online|professional|personal|creative|work)\s+)*portfolio\b|\b(?:web ?site|web ?page|landing page|online presence|a (?:simple |professional |new )?(?:site|page)|sales page|portfolio (?:site|page)|online portfolio)\b/i;
// "Forty dollars" and "thirty minutes of guitar instruction" as they are usually written.
const tens={ten:10,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90},ones={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};
const plainNumbers=s=>s.replace(RegExp('\\b(?:(an?|one|two|three|four|five|six|seven|eight|nine) hundred(?: and)?\\s*)?('+Object.keys(tens).join('|')+')?(?:[- ]?('+Object.keys(ones).join('|')+'))?\\s+(?=(?:dollars|bucks|euros|pounds sterling)\\b)','gi'),(all,h,t,o)=>{const n=(h?(ones[h.toLowerCase()]||1)*100:0)+(t?tens[t.toLowerCase()]:0)+(o?ones[o.toLowerCase()]:0);return n?n+' ':all}).replace(/\b(half an hour|half hour|\d+ min(?:ute)?s?|fifteen minutes|thirty minutes|forty[- ]five minutes|sixty minutes|ninety minutes|an hour|one hour) of ([\p{L} ]{3,40}?)(?:instruction|lessons?|teaching|tuition)\b/giu,(_,time,what)=>time.toLowerCase().replace(/^half.*/,'half-hour').replace(/^(?:an|one) hour/,'one-hour').replace(/^([\w-]+) min\w*$/,(_,n)=>(tens[n]||(/^forty/.test(n)?45:n))+'-minute')+' '+what+'lessons');
const classesIn=a=>tradeOf(a.trade)?.family==='kitchen'&&a.type==='service'?'Cooking':a.type==='physical'&&/s$|cheese|soap|jewelry|bread/i.test(a.name)?singular(a.name).replace(/^Handmade (.)/,(_,c)=>c.toUpperCase())+' making':a.name;
// The brief for a description. Never throws away a sentence: what is not understood is kept in `about` in the seller's words.
function understand(raw){
 const original=String(raw||'').trim(),b={text:original,name:'',person:'',acts:[],who:'',area:'',phone:'',email:'',pay:'',social:[],features:[],facts:[],about:'',currency:'USD',kind:'general',action:'contact',plan:'one',open:[],sure:0,ask:false,hint:''};
 if(!original)return b;
 const reach=contacts(original.replace(/\p{Extended_Pictographic}|\uFE0F/gu,' ').replace(/[ \t]+/g,' ')),money=readMoney(plainNumbers(reach.text));Object.assign(b,{email:reach.email,pay:reach.pay,social:reach.social,currency:money.currency});
 let {text,loud}=calmCaps(money.text);
 // "I make candles and sell them at markets for $24" is one thing: what "them" stands for was already said.
 const verbs='sell|ship|deliver|mail|make|print|bake|paint|restore|fix|repair|install|refinish|frame|design|build|decorate|resell|offer|price',again=RegExp('([^.!?\\n]*?)[ ,]*\\b(?:and|then|that|which)\\b,? (?:then )?(?:(?:i|we) )?(?:am |are |also |can |will )*('+verbs+')(?:ing)? (?:them|these|those|it|all of them|each one|each)\\b((?: (?:at|on|in|through|to|from|online|locally|myself|by) ?(?!\\$)[\\p{L} &\'’]*?)?)(?=\\s*(?:$|[.,;!?\\n]|(?:for |at |starting |from )?(?:only |just |about )?[$£€\\d]))','giu');
 text=text.replace(again,(whole,before,verb,where)=>{
 if(before.trim().split(/\s+/).length<2)return whole;
 const place=where.trim();if(place&&!/^(?:for|myself)$/i.test(place))b.facts.push(({sell:'Sold',ship:'Shipped',deliver:'Delivered',mail:'Mailed',print:'Printed',install:'Installed',make:'Made',bake:'Baked'}[verb.toLowerCase()]||'Available')+' '+place);
 // Something built to be sold is a product, not a building service.
 return /^sell|^resell|^ship/i.test(verb)?before.replace(/\b(?:build|design|paint|write|print|draw|carve|restore|refinish|sew|make|create)\b(?=[^,]*$)/i,'sell'):before
 });
 const phone=text.match(/(?:\b(?:(?:please|just)\s+)?(?:call|text|phone|tel|ring|reach|contact)(?:\s+(?:or text|or call|me|us|now|today|at|on|or|and|text|call))*:?\s*(?:at\s+)?)?(?<![\d$.])((?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]\d{4}|\+\d{1,3}(?:[ .-]?\d{2,4}){2,5}|\b\d{3}[ .-]\d{4})(?!\d)/i);
 if(phone){b.phone=phone[1].trim();text=(text.slice(0,phone.index)+' '+text.slice(phone.index+phone[0].length)).replace(/\s+([.,;])/g,'$1').replace(/[,;]\s*(?=[.]|$)/g,'')}
 text=text.replace(/\s*(?:\r?\n)+\s*[-*•\u2013]?\s*/g,'. ').replace(/\s+[-\u2013\u2014]\s+|\s*\u2014\s*/g,', ').replace(/\s*[()]\s*/g,', ').replace(/\bw\/\s*/gi,'with ').replace(/([.!?;,])(?:\s*[.;,])+/g,(all,a)=>/[.!?]/.test(all)?'. ':a+' ').replace(/([!?])\1+/g,'$1').replace(/,\s*([.!?]|$)/g,'$1').replace(/ {2,}/g,' ').trim();
 const spelling=rightSpelling(text);text=spelling.text;b.fixed=spelling.fixed;
 const list=text.match(/[\p{L}][\p{L}’']*/gu)||[],caps=list.filter(w=>/^\p{Lu}(?!\p{Lu}+$)/u.test(w)).length,plain=loud||list.length>2&&caps/list.length>.5||caps===0;
 const named=nameIn(text,plain);if(named){b.name=named.name;text=named.rest}
 const person=personIn(text,plain);if(person){b.person=person.name;text=person.rest}
 const about=[],keep=s=>{s=s.trim().replace(/^(?:and|but|so)\s+/i,'').replace(/[\s,;]+$/,'');if(s.split(' ').length>2&&!about.some(x=>x.toLowerCase().startsWith(s.toLowerCase())))about.push(upFirst(s)+(/[.!?]$/.test(s)?'':'.'))};
 const add=(act,extra={})=>{
 if(!act)return null;const has=b.acts.find(a=>sameName(a.name,act.name)||a.trade&&a.trade===act.trade&&(a.name.toLowerCase().endsWith(' '+act.name.toLowerCase())));
 if(has){for(const k of ['price','unit','term'])if(extra[k]&&!has[k])has[k]=extra[k];if(act.role&&!has.role)has.role=act.role;return has}
 // "Illustrator. I draw album covers" says what kind of illustration it is.
 const wide=act.trade&&b.acts.find(a=>a.trade===act.trade&&a.type===act.type&&!a.name.includes(' ')&&act.name.toLowerCase().endsWith(' '+a.name.toLowerCase()));
 if(wide){wide.name=act.name;for(const k of ['price','unit','term'])if(extra[k])wide[k]=extra[k];return wide}
 // "I teach guitar. Half-hour lessons are $40" is one offer.
 const general=/^(?:(?:private|group|individual|online|weekly|one[- ]on[- ]one)\s+)?(?:lessons?|sessions?|classes|class|appointments?|visits?|services?|work|projects?)$/i.test(act.name),prev=b.acts.at(-1);
 const own=prev?.trade&&!/lesson|class/i.test(prev.name)&&/lesson|class/i.test(act.name)&&!['teach','body','mind'].includes(tradeOf(prev.trade).family)&&!['musiclessons','dance','dogtraining'].includes(prev.trade);
 if(own){const music=tradeOf(prev.trade).family==='sound';act.name=music?'Music lessons':/^(?:(?:private|group|weekly) )?(?:lessons|classes)$/i.test(act.name)&&(tradeOf(prev.trade).family==='kitchen'||!/services|work$/i.test(prev.name))?classesIn(prev)+' classes':act.name;if(music)act.trade='musiclessons'}
 // A wood carver who also gives classes teaches wood carving.
 else if(general&&prev&&!prev.trade&&!prev.brand&&/^(?:(?:private|group|weekly) )?(?:lessons|classes|workshops)$/i.test(act.name)&&!/lesson|class|tutor|teach|coach|train|workshop/i.test(prev.name))act.name=classesIn(prev)+' '+act.name.toLowerCase(),act.sure=.8;
 else if(general&&prev&&prev.type==='service'){for(const k of ['price','unit','term'])if(extra[k]&&!prev[k])prev[k]=extra[k];const kind=act.name.match(/^(private|group|individual|online|one[- ]on[- ]one)\b/i)?.[1];if(kind&&!b.facts.some(f=>f.toLowerCase().includes(kind.toLowerCase())))b.facts.push(upFirst(act.name.toLowerCase()));if(extra.long){prev.name=upFirst(extra.long)+' '+lowerFirst(prev.name);if(prev.price&&!prev.unit)prev.unit='per session'}return prev}
 if(b.acts.length&&!act.trade&&general&&act.sure!==.8)return null;
 // The other way around: "Private lessons in piano".
 const next={...act,...extra};delete next.long;if(extra.long)next.name=upFirst(extra.long)+' '+lowerFirst(next.name);if(b.acts.length<12)b.acts.push(next);return next
 };
 const sentences=text.split(/(?<=[.!?])\s+(?=\S)|(?<=[^.]);\s+/).map(s=>s.trim()).filter(s=>/[\p{L}]{2}|\$\d/u.test(s));
 for(const whole of sentences){
 // Set phrases around the work: "my wife and I", "online store for X", "starting my own company", "available for X".
 let s=whole.replace(/[.!?]+$/,'').replace(/^(\$\s?\d[\d,.]*) (?:for|gets you|buys(?: you)?) (?!\d+[- ]?(?:min|hour|people)\w*$)(.+)$/i,'$2 for $1').replace(/\b((?:sells?|selling|make|makes|offers?) [^,.]{3,40}?) as an? (?:consultant|rep|representative|side (?:job|hustle|business)|hobby|seller|distributor)\b/i,'$1').replace(/^my (?:wife|husband|partner|spouse|sister|brother|mom|mother|dad|father|friend|daughter|son|best friend) and (?:i|me)\b/i,'We').replace(/^(?:(?:i|we) (?:have|run|own|am opening|are opening|want to open|am starting|are starting) )?(?:an? |my |our )?(?:(?:small|new|online|web|local|little|family) )*(?:store|shop|boutique) (?:for|that sells|which sells|selling|of) (?!(?:kids|children|men|women|people|sale|dogs|cats)\s*$)/i,'I sell ').replace(/^(?:our|my|the) (?:shop|store|company|business|studio|firm|family) (?=(?:sell|make|offer|run|build|repair|provide|bake|host|clean|install)s )(.*)$/i,(_,does)=>'We '+does.replace(/(^| and )(sell|make|offer|run|build|repair|provide|bake|host|clean|install|teach)e?s /gi,'$1$2 ')).replace(/^(?:(?:i|we) )coach ([^,.]*\b(?:soccer|football|basketball|baseball|softball|volleyball|tennis|golf|hockey|swimming|gymnastics|wrestling|running|lacrosse|rugby|boxing|cheer|chess|debate|speech|voice|writing))\b/i,'I offer $1 coaching').replace(/^(.*\S)[\s,]+(?:and |who is |who['’]s )?(?:currently |just )?(?:starting|opening|launching|building|growing) (?:my|our|an?) (?:own |new |small |little )*(?:company|business|firm|practice|studio|shop)$/i,'$1').replace(/^(?!(?:i|we) )(.*\S),?\s+(?:available|looking|wanted|needed)(?= for )/i,'$1').replace(/^((?:(?:i['’]m|i am|we['’]re|we are)\s+)?(?:an?\s+)?)(?:retired|former)\s[^,.]*?,?\s+(?:now\s+)?(tutoring|teaching|offering|selling|making|coaching|building|repairing|painting|baking|consulting|doing|providing|giving|writing)\s/i,(all,_,doing)=>{b.about=whole;return 'I am '+doing+' '}).replace(/\b(tutor|teach|coach)(ing)?\s+((?:[a-z]+ ){0,2}(?:schoolers|graders|kids|children|adults|students|teens|teenagers|seniors|beginners|people))\s+in\s+(?!person\b|the\b|my\b|their\b|groups?\b|small\b)(\p{Ll}+(?: and \p{Ll}+)?)(?=\s|$|,)/u,'$1$2 $4 for $3'),used=0,note='',got=[];
 // "I repair typewriters and sell refurbished ones".
 s=s.replace(/^(.*?\b(?:repair|restore|fix|make|build|buy|clean|refinish|refurbish|collect|service|rent)\s+)([\p{L} ]*?)([\p{L}]+s)\b(.*?\band\b.*?)\bones\b/iu,'$1$2$3$4$3');
 s=ventureOf(s);
 // What the website should do is a wish for the site, not a product.
 if(metaSentence.test(s)){
 if(/\bportfolio\b|show(?:case|ing)?\b.*\b(?:work|projects|photos)\b/i.test(s))b.hint='portfolio';if(/\bpersonal (?:web|site|page|brand)/i.test(s))b.hint='personal';
 const m=s.match(/\bfor\s+(?:my|our|an?|the)\s+(.+)$/i)||s.match(/\b(?:web ?site|page|site)\s+(?:about|to (?:sell|promote|offer|share|show(?:case)?))\s+(?:my\s+|our\s+)?(.+)$/i)||s.match(/^(?:i|we)(?:['’]m| am| are|['’]re)\s+(?:an?\s+)?(.+?)(?:\s+(?:and|who|,)\s+(?:i\s+|we\s+)?(?:need|want|looking|would)\b.*)$/i);
 if(!m||/^(?:work|projects?|photos)$/i.test(m[1])){if(/\b(?:i|we)\b/i.test(s)&&!/\b(?:need|want|looking|would like|help me)\b/i.test(s))keep(s);continue}
 s=m[1];note=whole
 }
 if(/^(?:i|we)\s+(?:need|want|would like)\s+(?:people|customers|clients|visitors|help)\b/i.test(s)){keep(s);continue}
 if(/\b(?:do(?:n['’]t| not)|haven['’]t|have no|no)\b.{0,24}\b(?:names?|prices?|logo|photos?|idea|website)\b/i.test(s)&&!/^(?:i|we)\s+(?:am|are|sell|make|teach)\b/i.test(s)){const part=s.split(/,?\s+(?:but|and)\s+/i).find(x=>!/\b(?:do(?:n['’]t| not)|haven['’]t|no)\b/i.test(x));if(!part)continue;s=part}
 s=s.replace(/^(?:on|in|at|during|after|for|when|besides|by)\s[^,]{2,28}?,?\s+(?=(?:i|we)\s)/i,m=>{used+=m.split(' ').length;return ''});
 const became=s.match(/^(.*?)\b(?:before (?:i )?(?:becoming|became)|(?:and |but )?(?:i['’]?m |i am |i )?now (?:i am|i['’]m|i work as|work as|working as|a full[- ]time)|(?:and )?i became|who became|turned)\s+(?:an?\s+)?(?=\p{L})/iu);if(became&&became[1].trim()){keep(whole);s='I am a '+s.slice(became[0].length)}
 else if(/^(?:(?:i|we)(?:['’]ve| have)?\s+(?:also\s+)?(?:love|like|enjoy|believe|think|live|was|were|grew|studied|spent|moved|know|feel|care|started|began|took|learned|quit|left|got|fell|found|founded|treat|listen|use|only use|keep|respond|answer|travel|try|want to (?:help|be|give|share))|my\s+(?:goal|mission|passion|style|approach|work|philosophy|clients|customers|background)|every(?:thing| )|no )\b/i.test(s)){keep(s);const more=s.split(/,?\s+and\s+/i).findIndex((x,i)=>i&&startsAction(x));if(more<0)continue;s='I '+s.split(/,?\s+and\s+/i).slice(more).join(' and ')}
 if(/\b(?:raising (?:money|funds)|fundraising)\b/i.test(s)){keep(whole);b.hint='cause';s=s.replace(/\s*\b(?:raising (?:money|funds)|fundraising)\b.*$/i,'');if(!s.trim())continue}
 for(const rule of factRules){const m=s.match(rule);if(m){const f=upFirst(lowerFirst(m[1]).replace(/\b(?:mon|tues|wednes|thurs|fri|satur|sun)day/gi,upFirst).replace(/^available /,'Available ')).replace(/^I come/,'I come');if(!b.facts.some(x=>sameName(x,f)))b.facts.push(f);used+=m[0].split(' ').length;s=(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).replace(/\s+([,.])/g,'$1').replace(/(?:,\s*){2,}/g,', ').replace(/^[\s,]+|[\s,]+$/g,'').replace(/\b(?:and|with)\s*$/,'').trim()}}
 if(!/\p{L}{3}/u.test(s)&&!/\$/.test(s))continue;
 // Where the seller works.
 const end=(!plain||/^\p{Lu}?[\p{Ll}'’ -]+,\s+\p{Lu}\p{Ll}+[.!]?$/u.test(text))&&!b.area&&s.match(/^(.*\p{Ll}),\s+(\p{Lu}\p{Ll}{2,}(?: \p{Lu}\p{Ll}+)?)$/u);if(end&&!tradeIn(end[2])&&!goodsWord.test(end[2])&&!roleEnd.test(end[2])&&!/ing$/i.test(end[2])&&!/,/.test(end[1])&&!/\b(?:in|near|around|of|serving)\s+(?:\p{Lu}[\p{L}.’'-]*\s*)+$/u.test(end[1])&&tradeIn(end[1])){b.area=end[2];s=end[1]}
 const spot=s.match(RegExp('(?:,\\s*)?\\b(?:(?:i(?:[\'’]m| am)|we(?:[\'’]re| are)|and)\\s+)?(?:based (?:in|out of)|located in|located near|serving|(?:here )?in|near|around|throughout|across)\\s+(?:the\\s+)?((?:[Gg]reater\\s+|[Dd]owntown\\s+|[Nn]orthern\\s+|[Ss]outhern\\s+|[Ee]astern\\s+|[Ww]estern\\s+|[Cc]entral\\s+)?\\p{Lu}[\\p{L}.’\'-]*(?:\\s+(?:\\p{Lu}[\\p{L}.’\'-]*|of|del?|la|and(?=\\s+\\p{Lu}))){0,4}(?:,\\s*(?:\\p{Lu}{2}\\b|\\p{Lu}\\p{Ll}+(?=$|[,.])))?(?:\\s+(?:area|county|metro|valley|region|bay area))?)(?=\\s*(?:$|[,.;:$]|(?:and|with|for|since|who|where|at|on|by|to|offering|specializing|helping|call|text)\\b))','u')),
 lows=!spot||plain?s.match(RegExp('(?:,\\s*)?\\b(?:based (?:in|out of)|located in|serving(?: the)?|in|near|around)\\s+(?:the\\s+)?((?:greater\\s+)?(?:[\\p{L}.’\'-]+,?\\s+){0,3}?(?:'+places+')(?:\\s+(?:area|county))?|(?:[\\p{L}.’\'-]+\\s+){1,3}(?:area|county|metro))\\b','iu'))||s.match(/(?:,\s*)?\b(?:based in|located in)\s+([\p{L}.’'-]+(?:\s+[\p{L}.’'-]+){0,2})(?=\s*(?:,|$|\band\b))/iu):null,place=plain?lows||(loud?null:spot):spot||lows;
 const place2=place||(plain&&s.match(/\bin\s+([\p{L}.’'-]{4,}(?:\s+[\p{L}.’'-]{3,})?)$/iu)),areaText=place2?.[1]?.trim().replace(/[.,]+$/,'');
 if(areaText&&!notPlace.test(areaText)&&!tradeIn(areaText)&&(place||!goodsWord.test(areaText)&&!sharedHead.test(areaText.split(' ').at(-1))&&!/ing$|ed$|ly$/i.test(areaText)&&tradeIn(s.slice(0,place2.index)))&&(!spot||!/^(?:January|February|March|April|May|June|July|August|September|October|November|December|Spring|Summer|Fall|Winter|English|Spanish|French|German|Christmas)\b/.test(areaText))){
 if(!b.area)b.area=/^\p{Ll}/u.test(areaText)||plain?areaText.toLowerCase().replace(/(^|[\s-])(\p{L})/gu,(_,a,c)=>a+c.toUpperCase()).replace(/ (Area|County|And|Of|Metro) ?/g,x=>x.toLowerCase()).replace(/, (\p{L}{2})$/u,(_,c)=>', '+c.toUpperCase()).replace(/ (Ny|Nj|Nh|Ma|Ca|Tx|Az|Fl|Wa|Or|Co|Pa|Oh|Mi|Il|Ga|Nc|Sc|Va|Tn)$/,x=>x.toUpperCase()):areaText;
 used+=place2[0].split(' ').length;s=(s.slice(0,place2.index)+' '+s.slice(place2.index+place2[0].length)).replace(/\s+([,.])/g,'$1').replace(/^[\s,]+|[\s,]+$/g,'').replace(/\s{2,}/g,' ').replace(/\b(?:and|for|people|clients|customers)\s*$/i,'').trim()
 }
 if(!s)continue;
 // What is included. For a product list it goes to the page's own list, never to the name.
 const inc=s.match(/(?:^|[\s,])\s*(?:(?:they|it|these|each(?: one| \w+)?|which|that|and|you|lessons?|sessions?|packages?)\s+)*(?:includes?|including|comes? with|you(?:['’]ll| will)? get|you get|get|featuring)\s*:?\s+(.+)$/i);
 if(inc&&inc[1].split(' ').length<60){const items=listOf(inc[1]).filter(x=>x.length<120);const maybe=items.map(x=>activity(x,'',plain));if(items.length&&/\bincluding\b/i.test(inc[0])&&maybe.every(a=>a?.trade)){s=s.slice(0,inc.index)+(s.slice(0,inc.index).trim()?', ':'')+inc[1]}else{b.features.push(...items);used+=inc[0].split(' ').length;s=s.slice(0,inc.index).trim()}}
 if(!s)continue;
 // "I help new mothers feel at ease" names who it is for. The sentence itself stays in the seller's words.
 const help=s.match(/^(?:(?:i|we)\s+|and\s+)?(?:also\s+)?(?:help|assist|support|work with|serve|guide|coach|empower)(?:ing)?\s+((?:[\p{L}’'-]+\s+){0,3}?[\p{L}’'-]+)(?=\s+(?:with|to|get|find|feel|learn|in|buy|sell|build|grow|make|stay|manage|through|understand|navigate|as|by|who|that|start|plan|prepare|become|create|move|heal|live|save|reach|and)\b|\s*[,.]|\s*$)/iu);
 if(help&&!/^(?:people|you|others|everyone|clients|customers|them)$/i.test(help[1])){if(!b.who&&!/^(?:my|our|their|your)\b/i.test(help[1]))b.who=lowerAll(help[1],plain);const what=s.match(/\bwith\s+(.+)$/i)?.[1];const known=what&&partsOf(what,plain).map(x=>activity(x,'offer',plain)).filter(a=>a?.trade);const list=what?partsOf(what,plain):[];if(known?.length&&known.length===list.length&&!b.acts.length)known.forEach(a=>add(a));else if(!b.acts.length&&!known?.length&&list.length===1&&!list[0].match(/\b(?:my|our)\b/i)){const from=b.name&&activity(lowerAll(b.name.split(' ').at(-1),true),'offer',plain)||b.name&&activity(b.name.split(' ').at(-1),'offer',plain);add(from?.trade?from:{name:'Help with '+lowerAll(list[0].replace(/^(?:their|your|the)\s+/i,''),plain),role:'',trade:'',type:'service',sure:.6})}
 else if(list.length>1&&list.every(x=>x.split(' ').length<5&&!/\b(?:my|our|their|your|you|them|it)\b/i.test(x)))b.features.push(...list.map(upFirst).slice(0,6));keep(whole);continue}
 if(help){const what=s.match(/\bwith\s+(.+)$/i)?.[1]||s.match(/\b(?:people|you|others|everyone|clients|customers)\s+(.+)$/i)?.[1],known=what&&partsOf(what,plain).map(x=>activity(x,'offer',plain)).filter(a=>a?.trade);if(known?.length){known.forEach(a=>add(a));keep(whole);continue}if(!b.acts.length&&!known?.length){const from=b.name&&activity(b.name.split(' ').at(-1).toLowerCase(),'offer',plain),aid=(what||'').replace(/^(?:their|your|the|his|her)\s+/i,'');if(from?.trade)add(from);else if(aid&&aid.split(' ').length<5)add({name:'Help with '+lowerAll(aid,plain),role:'',trade:'',type:'service',sure:.6})}
 keep(whole);continue}
 // Prices belong to the words before them.
 const long=s.match(aLength);if(long)s=s.replace(long[0],'');
 let {text:t,how,me}=opening(s,plain);
 // Who it is for, at the end of the sentence. "for weddings and small parties" is one answer.
 const forWhom=t.match(/(?<!\b(?:looking|asking|searching|hoping|known|care|caring|except))\s+for\s+((?!\$|\d|sale\b|an? (?:half|hour)|hire\b|free\b|over\b|more than\b|years?\b|the last\b|about\b|just\b|only\b|half\b|one\b|two\b)[^,;$]+?)(?=\s*(?:[,;]|\$|\bfor \$|\bat \$|\bfrom \$|$))/i);
 if(forWhom){const said=forWhom[1].split(/\s+(?:and|&)\s+/i),cutAt=said.findIndex((x,i)=>i&&(activity(x,'',plain)?.trade||/^(?:i|we)\b/i.test(x))),who=(cutAt>0?said.slice(0,cutAt):said).join(' and ').replace(/\s+(?:who|that)\s.*$/i,m=>m.length<40?m:'').trim();
 if(who.split(' ').length<10){if(!b.who)b.who=lowerAll(who,plain);t=t.slice(0,forWhom.index)+(cutAt>0?' and '+said.slice(cutAt).join(' and '):'')+t.slice(forWhom.index+forWhom[0].length)}}
 const before=[...b.acts],fresh=[];
 // "They come in a box" is about what was said before, not something new.
 if(b.acts.length&&/^(?:they|it|each|these|all of them|every one)\b/i.test(whole)&&!priceAt(s)){const said=s.replace(/^\S+\s+(?:all\s+)?(?:(?:is|are|has|have|come|comes)\s+)?/i,'');if(said.split(' ').length<9){if(said)b.facts.push(upFirst(said))}else keep(whole);continue}
 // Companies the seller works with come out first, so "Chef" in a name never becomes a kitchen.
 const marks=[];for(let i=0;i<6;i++){const m=brandAt(t);if(!m)break;marks.push(m);t=t.slice(0,m.from)+' \u0002'+(marks.length-1)+'\u0002 '+t.slice(m.to)}
 const clauses=t.split(/,?\s+(?:and|but|then)\s+(?:i|we)\s+(?:also\s+)?|,\s+(?:i|we)\s+(?:also\s+)?|,?\s+(?:who|that)\s+(?:also\s+)?(?=\w+s\s)|(?<=\w{3})\s+(?:and\s+)?(?:also\s+)?(?=(?:offering|selling|providing|giving|teaching|making|running|hosting|doing|baking|building)\s)|\s+(?=serving\s+\p{L}+)/iu).map(x=>x.replace(/^(\w{3,}?[^s])s\s/,(all,v)=>Object.hasOwn(serviceVerbs,v)||Object.hasOwn(serviceVerbs,v+'e')||RegExp('^(?:'+makerVerbs+'|offer|provide|run|do)$').test(v)?v+' ':all).replace(/^teaches\s/,'teach '));let lost=[];
 let span=long&&long[1].toLowerCase();
 clauses.forEach((clause,ci)=>{
 let way=how,c=clause,doing='';if(ci){const o=opening('I '+clause,plain);c=o.text;way=o.how}
 for(let seg of partsOf(c.replace(/\s+/g,' ').replace(/\bphysical (?:and|&) digital (?:products|goods|items|downloads)\b/i,'digital products'),plain)){
 if(startsAction(seg)&&!tradeIn(seg)?.role){const o=opening('I '+seg,plain);seg=o.text;way=o.how;doing=startsAction(seg)?seg.split(' ')[0]:''}else if(doing&&/\p{L}/u.test(seg.replace(/[$£€]?\s?[\d.,]+/g,'').replace(/^\s*(?:for|at|from|in|on|and|only|just)\b/i,''))&&!/^(?:lessons?|classes|class|sessions?|prices?|each|on sale|in|for|at)\b/i.test(seg)&&seg.split(' ').length<4&&!tradeIn(seg)?.role&&!mentions(seg)&&!(/^(?:teach|tutor|coach)/i.test(doing)?0:tradeIn(seg)))seg=doing+' '+seg;
 const mark=seg.match(/\u0002(\d)\u0002/);
 if(mark){const m=marks[+mark[1]],service=m.makes==='financial services',left=tidyPhrase(seg.replace(mark[0],' ').replace(/\b(?:products?|consultant|rep|sales)\b/gi,' '));add({name:service?'Financial services':m.label+' products',role:m.person?m.standing+m.label+' '+m.person:'',trade:'',brand:m.label,art:m.art,cat:m.category,type:service?'service':'physical',about:m.makes?upFirst(m.makes)+' from '+m.label+'.':'',sure:.9},priceAt(seg)||{});got.push(m.label);if(left.split(' ').length>1){const a=activity(left,way,plain);if(a?.trade)add(a)}continue}
 const price=priceAt(seg);let phrase=price?(seg.slice(0,price.from)+' '+seg.slice(price.to)).trim():seg;const {from:_,to:__,...cash}=price||{};
 phrase=phrase.replace(/\s+(?:for|at|from|only|just)$/i,'').trim();
 // "with" adds something. Only what comes before it is the activity.
 const plus=phrase.match(/\s+with\s+(?!(?:people|clients|kids|children|animals|dogs|families|seniors|teams)\b)(.+)$/i);if(plus&&plus.index>2){if(plus[1].split(' ').length<12&&!b.features.includes(upFirst(plus[1])))lost.push('with '+plus[1]);phrase=phrase.slice(0,plus.index)}
 if(!/\p{L}{3}/u.test(phrase)||(price||span)&&/^(?:lessons?|sessions?)$/i.test(phrase)||/^(?:each|prices?|rates?|it|they|my rates?|they are|it is|by|per|an?|hour)$/i.test(phrase)){const target=b.acts.findLast(a=>!a.price)||null;if(price&&target)Object.assign(target,cash,long&&!cash.unit?{unit:'per session'}:{});else if(price&&!b.acts.length)b.cash=cash;if(/lesson|session/i.test(phrase)&&!b.acts.length)add(activity(phrase,'offer',plain),{...cash});if(span&&b.acts.length&&price){const last=b.acts.at(-1);last.name=upFirst(span)+' '+lowerFirst(last.name);span=''}continue}
 const near=fresh.at(-1)?.[0],a=activity(phrase,way||(near?.role&&!/s$/.test(phrase)?'role':''),plain);if(a&&near&&!near.role&&near.type==='service'&&near.trade&&!a.trade&&a.sure<.85&&!digitalWord.test(a.name)&&way!=='sell'&&!/^hand[- ]?(?:made|crafted|knit\w*|sewn|painted|poured|woven|dyed)\b/i.test(a.name)&&!(a.type==='physical'&&goodsWord.test(a.name)&&/^(?:lessons?|class(?:es)?|courses?|workshops?)$/i.test(near.name.split(' ').at(-1)))){Object.assign(a,{type:'service',trade:near.trade,sure:.65})}
 // A price beside the plain name of a thing says it is for sale. A lone unknown word without a price stays a question.
 if(a&&!a.trade&&a.type==='physical'&&a.sure<.5&&cash.price&&!cash.unit&&(goodsWord.test(a.name)||/[^s]s$/i.test(a.name)))a.sure=.75;
 const odd=!a||!a.trade&&a.sure<.5&&(me||/\b(?:i|we|my|our|is|are|was|were|have|has|love|believe|because|when|where|you|your|it|this|that|they|can|will|do|don['’]t)\b/i.test(phrase));
 if(odd){lost.push(phrase);continue}
 if(a.past){b.past=true;lost.push(phrase);continue}
 if(!a.trade&&a.type==='physical'&&/minute|hour|session|visit|person/.test(cash.unit||'')){a.type='service';a.sure=Math.max(a.sure,.6)}
 delete a.rest;const topic=phrase.match(/\s+((?:on|about)\s+[\p{L}\d]+(?:\s+[\p{L}\d]+){0,2})$/iu)?.[1];if(topic&&!/\b(?:site|weekends?|weekdays|demand|location|time|request|budget|evenings|\w+day)s?$/i.test(topic)&&!a.role)a.name+=' '+topic;
 const kept=add(a,{...cash,...(span?{long:span,...(cash.price&&!cash.unit?{unit:'per session'}:{})}:{})});if(kept){if(!before.includes(kept))fresh.push([kept,ci]);got.push(a.name);const tail=phrase.slice(phrase.toLowerCase().indexOf(headOf(phrase).toLowerCase())+headOf(phrase).length).trim();const whom=tail.match(/^(?:to|for) ((?:[a-z]+ ){0,2}(?:kids|children|adults|seniors|beginners|teens|teenagers|toddlers|families|couples|women|men|students|parents|homeowners|businesses|companies|brides|runners|athletes))$/i);if(whom){if(!b.who)b.who=lowerAll(whom[1],plain)}else if(tail&&!a.name.toLowerCase().includes(tail.toLowerCase()))lost.push((/^(?:at|on|through|via|online)\b/i.test(tail)&&['physical','digital'].includes(a.type)?'sold ':'')+tail);span=span&&(kept.name.toLowerCase().includes(span)?'':span)}
 }
 });
 // "Woodworker selling tables": the role says who it is, and the rest says what is offered. Work without a trade of its own belongs to it.
 const first=fresh[0]?.[0],later=fresh.filter(([,ci])=>ci>fresh[0][1]).map(x=>x[0]);
 if(first?.trade&&tradeOf(first.trade).family==='give')b.acts=b.acts.filter(a=>a.trade||!/^(?:donations?|volunteers?|foster homes|support|help)$/i.test(a.name));
 if(first?.trade&&!first.role&&tradeOf(first.trade).id==='eatery')for(const a of later)if(!a.trade)a.trade='eatery';
 if(first?.role&&first.trade&&later.length&&!later.every(a=>/(?:lessons|classes|workshops)$/i.test(a.name))){
 const home=tradeOf(first.trade);for(const a of later)if(!a.trade&&!a.brand&&a.type==='service'){a.trade=first.trade;a.sure=Math.max(a.sure,.7)}
 if(later.some(a=>a.trade&&tradeOf(a.trade).family===home.family)&&home.family!=='body'||['make','grow'].includes(home.family)&&!(later.every(a=>a.type==='digital'))){later[0].role||=first.role;if(!later[0].trade&&['make','grow'].includes(home.family))for(const a of later)if(!a.trade)a.trade=first.trade;if(first.price&&!later[0].price)Object.assign(later[0],{price:first.price,unit:first.unit,term:first.term});b.acts=b.acts.filter(a=>a!==first)}
 else if(home.family==='kitchen')for(const a of later)if(!a.trade)a.trade=first.trade
 }
 // Sentences with more in them than the names of activities stay whole, in the seller's words.
 const rest=lost.join(' ').split(/\s+/).filter(Boolean).length,own=/\b(?:i|we|my|our)\b/i.test(whole);
 if(!got.length&&!note&&s.split(' ').length>3&&!/^\s*(?:lessons?|sessions?|rates?|prices?)?\s*(?:is|are)?\s*(?:for|at)?\s*\$/i.test(s)&&!priceAt(s))keep(whole);else if(got.length&&(rest>=5||rest>=3&&/\b(?:i|we|our)\b/i.test(whole)))keep(whole);else if(got.length&&rest)lost.map(x=>x.replace(/^with\s+/i,'')).filter(x=>x.split(' ').length>1&&!/\b(?:retired|former)\b/i.test(x)).forEach(x=>{if(!b.facts.some(f=>sameName(f,x)))b.facts.push(upFirst(x))})
 }
 // "Handmade candle maker. Soy candles for $24, beeswax candles for $30": the first only sums up the others.
 const endOf=n=>n.toLowerCase().split(' ').at(-1),general=b.acts.find(a=>!a.price&&['physical','digital'].includes(a.type)&&/^(?:(?:hand[- ]?(?:made|crafted|poured|painted|sewn)|custom|homemade|original|unique|natural|quality|beautiful|small[- ]batch)\s+)*\p{L}+$/iu.test(a.name)&&b.acts.filter(x=>x!==a&&x.type===a.type&&x.name.includes(' ')&&endOf(x.name)===endOf(a.name)).length>1);
 if(general){const next=b.acts.find(x=>x!==general&&endOf(x.name)===endOf(general.name));next.role||=general.role;for(const x of b.acts)if(endOf(x.name)===endOf(general.name))x.trade||=general.trade;b.acts=b.acts.filter(a=>a!==general)}
 if(b.cash&&b.acts[0]&&!b.acts[0].price)Object.assign(b.acts[0],b.cash);delete b.cash;
 if(b.about)keep(b.about);b.about=about.join(' ').slice(0,900);b.facts=b.facts.slice(0,6);b.features=b.features.slice(0,8);
 return settle(b)
}
// "I want to open a small wedding cake business from my kitchen": what comes before the word business is the work.
const oneMass=/(?:s|cheese|furniture|jewell?e?ry|wine|beer|honey|chocolate|candy|bread|clothing|leather|pottery|tea|coffee|cream|sauce|art|film|video|music|glass|software|food|fashion|beauty|retail|real estate|tech|health|wellness|media|apparel|equipment|hair|skin|wood|metal|fitness|catering|decor|lash|nail|tax|pet|dog|cat|car|auto|tree|lawn|pool|window|carpet)$/i;
function ventureOf(s){
 const m=s.match(/^(?:(?:i|we)(?:['’]m| am| are|['’]re|['’]d)?\s+)?(?:would\s+)?(?:(?:want|wants|like|plan|hope|planning|hoping|going|trying|looking|about|dream)\s+(?:to|of)\s+)?(?:have|own|run|open|start|launch|set up|build|create|opening|starting|launching|running|owning|started|opened|launched)\s+(?:up\s+)?(?:an?|my|our)\s+(?:own\s+)?((?:[\p{L}'’&-]+\s+){1,5}?)(?:business|company)(?:\s+(?:from|out of|at)\s+(?:my\s+|our\s+)?(?:own\s+)?(?:home|house|kitchen|garage|basement|apartment|garden|backyard|shed))?(?=\s*(?:$|[,.;]|\b(?:in|with|for|and|near|around|based|that|called|named|selling|offering)\b))/iu);
 if(!m)return s;
 const work=m[1].trim().replace(/^(?:(?:small|new|little|tiny|local|own|family|home[- ]based|home|mobile(?= \p{L}+ing)|online|part[- ]time|side|successful|simple|first|second)\s+)+/iu,'');if(!work||/^(?:small|new|own|family|great|real|online|local|side|little|home|sales|product|service|physical|digital|different|creative|personal|successful)$/i.test(work))return s;
 const t=tradeIn(work),thing=goodsWord.test(work.split(' ').at(-1)+'s')||goodsWord.test(work.split(' ').at(-1)),many=oneMass.test(work)?work:work.replace(/([^aeiou])y$/i,'$1ie').replace(/(sh|ch|x)$/i,'$1e')+'s',rest=s.slice(m[0].length).replace(/^\s*(?:and|that)\b(?=\s+(?:sells?|offers?)\b)/i,', I');
 if(thing&&!t?.role&&!/ing$/i.test(work))return 'I sell '+many+rest;
 if(t||/ing$/i.test(work)||serviceWord.test(work.split(' ').at(-1))||sharedHead.test(work.split(' ').at(-1))||oneMass.test(work))return 'I offer '+(/^(?:.* )?(?:tour|rental|charter|event|party|workshop|class|lesson)$/i.test(work)&&!t?.role?many:work)+rest;
 return many+rest
}
// What follows from the activities: the kind of page, its main button, how sure that is and what to ask. Also used after the
// seller has corrected something, so a corrected brief is worked out exactly like a first one.
const groupOf=a=>['physical','digital'].includes(a.type)?'goods':a.trade?tradeOf(a.trade).family:'other:'+a.name.toLowerCase();
// A more fitting drawing than the one of the whole trade, by the thing that is named.
const namedArt=[[/\b(?:guitar|ukulele|banjo|bass lessons)/i,'guitar'],[/\b(?:piano|keyboard|organ|harpsichord)\b/i,'piano'],[/\b(?:furniture|chairs?|stools?|benches|tables|cabinetry|upholstery|woodwork(?:ing)?)\b/i,'chair']],actArt=a=>a.art||(!a.trade||['sound','make','home','build'].includes(tradeOf(a.trade)?.family)?namedArt.find(([rule])=>rule.test(a.name))?.[1]:'')||tradeOf(a.trade)?.art||'';
const actCategory=a=>a.cat??tradeOf(a.trade)?.category??'';
// A thing that belongs to the service beside it, such as presets from a photographer.
const goesWith=(a,s)=>{const t=tradeOf(s.trade),k=kinds.find(x=>!x[6]&&x[1].test(a.name));if(a.brand)return false;return a.type==='digital'||Boolean(t)&&(k?.[0]===t.art||Boolean(actCategory(a)||adviceKindIn(a.name))&&(actCategory(a)||adviceKindIn(a.name))===t.category||a.trade===s.trade||tradeOf(a.trade)?.family===t.family)};
function settle(b){
 const services=b.acts.filter(a=>!['physical','digital'].includes(a.type)),goods=b.acts.filter(a=>['physical','digital'].includes(a.type)),lead=services[0]||goods[0],t=lead&&tradeOf(lead.trade);
 const families=[...new Set(services.map(groupOf))],loose=goods.filter(a=>services.length&&!services.some(s=>goesWith(a,s)));b.groups=families.length+(loose.length||!services.length&&goods.length?1:0);
 const actions=[...new Set(services.map(s=>tradeOf(s.trade)?.action||'contact'))];
 if(!b.set?.includes('kind'))b.kind=b.hint==='cause'?'cause':!b.acts.length?'general':services.some(a=>a.type==='event')?'event':services.some(a=>a.type==='group')?'cause':!services.length?'shop':b.hint==='portfolio'?'portfolio':b.hint==='personal'?'personal':goods.length?'mixed':b.groups>1?'services':t?{portfolio:'portfolio',lesson:'lessons',session:'lessons',quote:'local',consult:['office','money','creative','tech','mind'].includes(t.family)?'consulting':'',visit:'food'}[t.action]||(t.family==='kitchen'?'food':'services'):'services';
 if(b.kind==='local'&&t&&!['build','land','homework','drive'].includes(t.family)&&!b.set?.includes('kind'))b.kind='services';
 if(b.kind==='lessons'&&t?.id==='coaching'&&!b.set?.includes('kind'))b.kind='consulting';
 if(!b.set?.includes('action'))b.action=!services.length&&goods.length?'shop':actions.length===1?actions[0]:'contact';
 b.sure=b.acts.length?Math.min(...b.acts.map(a=>a.sure??.9)):0;
 b.open=[...(!b.name&&!b.person?['name']:[]),...(b.groups>1?['plan']:[]),...(b.acts.some(a=>(a.sure??.9)<.6)||!b.acts.length?['work']:[]),...(!b.email&&!b.phone&&!b.pay?['contact']:[]),...(b.acts.length&&!b.acts.some(a=>a.price)?['price']:[])];
 // Only what changes the page is worth a question before the designs. The rest is asked for later, where it is filled in.
 b.ask=b.open.includes('plan')||b.open.includes('work');return b
}
