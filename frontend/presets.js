// Everything the launch guide offers to choose from, in one place: kinds of business, looks, voices, sample shops and photos.
// Only data and small lookups live here. catalog.js holds the products, readiness.js the rules, wizard.js the screens.
const launchSteps=[
 {key:'business',name:'Business',title:'Define your business',lead:'A few words are enough. You can change all of it later.'},
 {key:'brand',name:'Brand',title:'Create your brand',lead:'Pick a style, then make it yours. The preview follows along.'},
 {key:'products',name:'Products',title:'Build your catalog',lead:'Start with one product. Add more when you are ready.'},
 {key:'storefront',name:'Storefront',title:'Design your storefront',lead:'Tap any text in the preview to change it.'},
 {key:'launch',name:'Launch',title:'Prepare your launch',lead:'What is done, and what would help next.'}
];
const businessTypes=[['maker','Independent maker'],['shop','Online shop'],['creator','Creator or educator'],['service','Service business'],['local','Local business'],['other','Something else']];
// The kind a new product starts as, for each answer.
const sellKinds=[['physical','Physical products','Things you ship or hand over','M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10'],['digital','Digital products','Guides, files and downloads','M12 4v11M7 11l5 5 5-5M5 20h14'],['services','Services','Lessons, visits and skills','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4'],['mix','A combination','Some of each','M4 4h7v7H4zM13 13h7v7h-7zM17 3l4 7h-8zM7.5 13a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7']];
const productKinds=[['physical','Physical product'],['digital','Digital download'],['service','Service']];
const kindForSells=sells=>({digital:'digital',services:'service'})[sells]||'physical';
const productUnits=['','each','per hour','per session','per person','per month','per year'];

// Six styles, one for each page design, so no two storefronts from here share a layout.
const stylePresets=[
 {key:'minimal',voice:'confident',name:'Modern Minimalist',note:'Clean lines, room to breathe',template:'Grid',scheme:'Mono',typeset:''},
 {key:'luxury',voice:'refined',name:'Luxury and Premium',note:'Dark, warm and refined',template:'Nocturne',scheme:'Ember',typeset:'Atelier'},
 {key:'organic',voice:'warm',name:'Organic and Artisan',note:'Soft, calm and handmade',template:'Atelier',scheme:'Linen',typeset:''},
 {key:'bold',voice:'confident',name:'Bold and Adventurous',note:'Big type, strong color',template:'Poster',scheme:'Pine',typeset:''},
 {key:'corporate',voice:'expert',name:'Professional and Corporate',note:'Steady and trustworthy',template:'Fieldbook',scheme:'Harbor',typeset:'Nocturne'},
 {key:'playful',voice:'playful',name:'Creative and Playful',note:'Round, bright and friendly',template:'Market',scheme:'Berry',typeset:''}
];
const styleOf=key=>stylePresets.find(s=>s.key===key);
const stylePatch=s=>({template:s.template,scheme:s.scheme,typeset:s.typeset,accentB:''});
const typeNames={Atelier:'Editorial serif',Poster:'Poster caps',Grid:'Modern grotesque',Nocturne:'Soft geometric',Market:'Rounded',Fieldbook:'Sturdy slab'};

// A voice suggests wording. It only rearranges what the seller said, and never adds a claim.
const voices=[
 {key:'warm',name:'Warm',button:['Bring one home','Book a time'],lines:(d,x)=>[x.who&&'Made with '+x.who+' in mind',x.item&&'Come in, meet our '+x.item,'Good things, made for your days']},
 {key:'refined',name:'Refined',button:['Request yours','Request a time'],lines:(d,x)=>[x.item&&capital(x.item)+', considered',x.who&&'For '+x.who,'Quietly well made']},
 {key:'confident',name:'Confident',button:['Get yours','Book now'],lines:(d,x)=>[x.item&&'This is '+x.item+' done right',x.who&&'Built for '+x.who,'Start here']},
 {key:'expert',name:'Expert',button:['Get started','Get started'],lines:(d,x)=>[x.who&&x.item&&capital(x.item)+' for '+x.who,x.who&&'Clear help for '+x.who,'Know what you are getting']},
 {key:'playful',name:'Playful',button:['Yes, please','Yes, please'],lines:(d,x)=>[x.item&&'Say hello to '+x.item,x.who&&'Hey, '+x.who+'. This is for you','Go on, have a look']}
];
const voiceOf=key=>voices.find(v=>v.key===key);
const voiceButton=(voice,sells)=>(voiceOf(voice)||voices[0]).button[+(sells==='services')];
const taglines=d=>{const v=voiceOf(d.voice)||voices[0],item=d.item?lowerFirst(d.item):'';return [...new Set(v.lines(d,{item,who:d.who}))].filter(x=>x&&x.length<=90)};

// Kinds of business. Each has a style that suits it and a sample shop, all of it made up, to start from or to borrow products from.
// Products: name, price, unit, kind, group, photo, description, featured.
const launchCategories=[
 {key:'home',name:'Home and candles',photo:'jar',style:'organic',sells:'physical',type:'maker',gallery:['evening','table'],sample:{brand:'Lumen & Loom',who:'slow evenings at home',headline:'Light for quiet evenings',subhead:'Soy candles and small things for the table.',about:'We pour candles in a small workshop and choose every scent ourselves. We like rooms that feel calm when you walk in.',features:'Soy wax\nCotton wick\nReusable glass jar'},products:[
  ['Amber jar candle','26','each','physical','Candles','jar','Warm amber and cedar in a glass jar you can use again.',1],['Ivory pillar pair','22','','physical','Candles','pillars','Two tall pillars for the middle of the table.',1],['Tealights, box of ten','12','','physical','Candles','tealights','Small lights for shelves and windowsills.',0],['Dried lavender','14','','physical','For the home','lavender','A bunch that keeps its scent for months.',1]]},
 {key:'food',name:'Food and recipes',photo:'p2',style:'playful',sells:'mix',type:'creator',gallery:['p5'],sample:{brand:'Weeknight Table',who:'busy families',headline:'Dinner, already planned',subhead:'Recipe collections and fresh bread for real weeknights.',about:'I write down the dinners that work in my own kitchen, with a shopping list for each. On Fridays I bake.',features:'40 recipes\nWeekly shopping lists\nPrintable pages'},products:[
  ['Everyday bowls recipe book','18','','digital','Recipe books','p2','Forty bowls you can cook on a weeknight.',1],['Packed lunch planner','12','','digital','Recipe books','p8','Four weeks of lunches with one list per week.',1],['Seeded loaf','9','each','physical','Fresh bread','loaf','Baked on Friday, ready to collect the same day.',1],['Green smoothie guide','7','','digital','Recipe books','smoothie','Ten blends and what to swap.',0]]},
 {key:'outdoors',name:'Outdoors and travel',photo:'lake',style:'bold',sells:'physical',type:'shop',gallery:['p3'],sample:{brand:'Farther North',who:'weekend hikers',headline:'Go a little farther',subhead:'Simple gear for two days outside.',about:'We pack light and fix what breaks. Everything here is something we carry ourselves.',features:'Ankle-high boots\nSpare laces\nCare guide'},products:[
  ['Trail boots','165','','physical','On foot','boots','Ankle-high boots for rough paths and wet grass.',1],['Bell tent','390','','physical','Camp','tent','Canvas tent with room to stand up.',1],['Camp lantern','36','','physical','Camp','lantern','A red lantern for the table outside.',1],['Printed trail map','15','','physical','On foot','p6','Day walks with distances and places to rest.',0]]},
 {key:'craft',name:'Ceramics and craft',photo:'wheel',style:'organic',sells:'physical',type:'maker',gallery:['wheel'],sample:{brand:'Two Hands Clay',who:'people who linger over coffee',headline:'Made slowly, used daily',subhead:'Stoneware thrown and glazed by hand.',about:'I throw every piece on the same wheel I learned on. Small differences are part of it.',features:'Stoneware clay\nHand-mixed glaze\nHolds 350 ml'},products:[
  ['Everyday mug','32','each','physical','For drinks','mug','A round mug with a handle that fits your whole hand.',1],['Ramekins, set of four','48','','physical','For the table','ramekins','For baking, dips and salt.',1],['Painted bowl','28','each','physical','For the table','bowls','Each one painted freehand, so no two match.',1]]},
 {key:'fashion',name:'Fashion and bags',photo:'satchel',style:'minimal',sells:'physical',type:'shop',gallery:['clutch'],sample:{brand:'Plain Goods',who:'people who carry one bag',headline:'One good bag',subhead:'Bags and knitwear in small runs.',about:'We make a few things and keep making them. No seasons and no hurry.',features:'Full leather\nAdjustable strap\nInside pocket'},products:[
  ['Leather satchel','180','','physical','Bags','satchel','Soft leather that darkens as you use it.',1],['Dyed tote','65','','physical','Bags','tote','Hand-dyed canvas with long handles.',1],['Flap clutch','95','','physical','Bags','clutch','Two turn locks, room for the essentials.',0],['Knitted cowl','54','','physical','Knitwear','cowl','A thick loop for cold mornings.',1]]},
 {key:'jewelry',name:'Jewelry',photo:'cuff',style:'luxury',sells:'physical',type:'maker',gallery:['earrings'],sample:{brand:'Fine Thread',who:'gifts that get kept',headline:'Small things, worn daily',subhead:'Jewelry made one piece at a time.',about:'I work at a small bench by the window and make each piece to order.',features:'Made to order\nGift box\nCare card'},products:[
  ['Engraved cuff','74','','physical','Bracelets','cuff','A slim cuff with the words you choose.',1],['Glass drop earrings','42','','physical','Earrings','earrings','Violet glass on gold-colored hooks.',1],['Knotted bracelet','36','','physical','Bracelets','bracelet','Waxed cord with a button clasp.',0],['Pearl flower ring','88','','physical','Rings','ring','One pearl set in a ring of petals.',1]]},
 {key:'beauty',name:'Beauty and self-care',photo:'lavender',style:'luxury',sells:'mix',type:'local',gallery:['brush'],sample:{brand:'Still Room',who:'an hour to yourself',headline:'Take the hour',subhead:'Makeup sessions and calm things for home.',about:'A small studio with one chair, so nobody is waiting behind you.',features:'One hour session\nProducts included\nNotes to take home'},products:[
  ['Makeup session','70','per session','service','In the studio','brush','One hour, for an event or to learn.',1],['Dried lavender','14','','physical','For home','lavender','A bunch for the bedside.',1],['Evening routine guide','9','','digital','For home','table','A short guide you can read on your phone.',0]]},
 {key:'fitness',name:'Fitness and wellness',photo:'kettlebells',style:'bold',sells:'mix',type:'service',gallery:['dumbbells'],sample:{brand:'First Rep',who:'complete beginners',headline:'Show up. Start here.',subhead:'Training plans and sessions for your first months.',about:'I coach people who have never felt at home in a gym. We begin with the basics and go at your pace.',features:'One hour session\nPlan for the week\nWritten notes'},products:[
  ['Personal session','45','per session','service','Coaching','kettlebells','One hour, one to one.',1],['Eight week plan','29','','digital','Plans','dumbbells','Three sessions a week, explained step by step.',1],['Meal prep guide','12','','digital','Plans','p8','Simple lunches to cook ahead.',0]]},
 {key:'lessons',name:'Lessons and coaching',photo:'guitar',style:'playful',sells:'services',type:'creator',gallery:['guitars'],sample:{brand:'Six String Start',who:'nervous beginners',headline:'Your first song, sooner',subhead:'Guitar lessons at your own pace.',about:'I started late myself. I teach the songs you want to play, and the theory when you need it.',features:'One hour lesson\nPractice plan\nSong sheets'},products:[
  ['Guitar lesson','40','per hour','service','Lessons','guitar','One to one, online or in person.',1],['Group evening','18','per person','service','Lessons','guitars','Six people, one song, one evening.',1],['Beginner songbook','15','','digital','To keep','spotlight','Ten songs with three chords each.',1]]},
 {key:'pets',name:'Pets',photo:'pup',style:'playful',sells:'services',type:'local',gallery:['spaniel'],sample:{brand:'Muddy Paws Club',who:'busy dog owners',headline:'Long walks, happy dogs',subhead:'Walks and visits while you are at work.',about:'I walk a few dogs at a time and know each of them by name. You get a photo from every walk.',features:'45 minute walk\nFresh water\nPhoto update'},products:[
  ['Midday walk','20','per session','service','Walks','pup','Forty-five minutes in the park.',1],['Home visit','16','per session','service','Visits','spaniel','Food, water and a game in the garden.',1]]},
 {key:'plants',name:'Plants and garden',photo:'herbjars',style:'organic',sells:'physical',type:'local',gallery:['violets'],sample:{brand:'Windowsill Green',who:'small apartments',headline:'Room for something green',subhead:'Plants that are happy indoors.',about:'I grow everything on my own windowsills first, so I know what works without a garden.',features:'Potted plant\nCare card\nPlant food for a month'},products:[
  ['Kitchen herb trio','24','','physical','To eat','herbjars','Three herbs growing in glass jars.',1],['African violet','14','each','physical','To look at','violets','Pink, white or purple.',1],['Little orange tree','38','','physical','To look at','tree','A small tree in a clay pot.',1]]},
 {key:'business',name:'Business services',photo:'p4',style:'corporate',sells:'services',type:'service',gallery:['p1'],sample:{brand:'Clear Ledger',who:'freelancers',headline:'Know where you stand',subhead:'Bookkeeping in plain language.',about:'I keep the books for people who would rather do their own work. You get one short report a month.',features:'Expense sorting\nMonthly report\nOne review call'},products:[
  ['Monthly bookkeeping','89','per month','service','Every month','p4','Your accounts in order, with a short report.',1],['Year-end tidy up','240','','service','One time','p1','Everything sorted before you see your accountant.',1],['Invoice template pack','19','','digital','Downloads','p7','Five templates with notes on how to use them.',0]]}
];
// Starting points for the practical answers. The seller picks one and corrects it, because only they know what is true.
const deliveryIdeas={physical:['Sent by post. Write to me for delivery times.','Pick up in person. We agree a time by email.'],digital:['You get the files by email after payment.'],services:['We agree a time and place by email.'],mix:['Files come by email. Everything else is sent by post.']};
const policyIdeas={physical:['Unused items can be returned within 14 days.'],digital:['Write within 14 days if the files do not work for you.'],services:['Free to cancel up to 24 hours before.'],mix:['Write within 14 days and we will sort it out.']};
const questionIdeas={physical:['How do I care for it?','Can I order a larger amount?'],digital:['What do I need to open it?','Can I print it?'],services:['Do I need any experience?','What should I bring?'],mix:['How do I choose?','Can I ask a question first?']};
const categoryOf=key=>launchCategories.find(c=>c.key===key);
// The saved answers an import may hold. Anything else is refused.
const launchChoices={launchStep:launchSteps.map((_,i)=>String(i+1)),sells:sellKinds.map(k=>k[0]),bizType:businessTypes.map(b=>b[0]),category:launchCategories.map(c=>c.key),voice:voices.map(v=>v.key),typeset:Object.keys(designs),sampleBusiness:launchCategories.map(c=>c.key)};
// Shown on the welcome screen.
const sampleShops=['home','food','outdoors','craft','lessons','pets'];

// Sample photos. The files are in public/launch and load only when they are shown. `mark` is the length of the picture as text
// and twelve letters from it, so a sample is recognized wherever it is used without keeping a second copy. A test compares
// each one with its file. All of these are from Flickr under CC BY 2.0, which asks for the name, source and changes.
const launchPhotos={
 wheel:{alt:'Hands shaping a pot on a wheel',title:'XVIII Premio de Artes Plásticas',by:'Diputación de Cáceres',source:'https://www.flickr.com/photos/134907401@N07/19951596983',mark:'45047:ITwVxZOhUhAE'},
 mug:{alt:'Teal stoneware mug',title:'The Denby...',by:'Matt Seppings',source:'https://www.flickr.com/photos/chumpolo/3753457332',mark:'20927:m9Jxtui6ZDkY'},
 ramekins:{alt:'Glazed ramekins',title:'Color Ramekins',by:'Steven Jackson',source:'https://www.flickr.com/photos/jackson3/3769878789',mark:'34031:NP6Ttu6WXHpv'},
 bowls:{alt:'Painted bowls in stacks',title:'Turkish Gift and Homewares - Erdal',by:'Ersu',source:'https://www.flickr.com/photos/ersu99/11132996816',mark:'89835:N72xs5Yd6t44'},
 tote:{alt:'Dyed tote bag',title:'mottled bag',by:'Martha W McQuade',source:'https://www.flickr.com/photos/uniform-studio/3077456217',mark:'26303:CchuS5uQxvvv'},
 satchel:{alt:'Brown leather satchel',title:'Leather bag',by:'inger maaike',source:'https://www.flickr.com/photos/ingermaaike2/7441252280',mark:'36175:U16qoF+eygrg'},
 clutch:{alt:'Leather clutch',title:'clutch',by:'Marita',source:'https://www.flickr.com/photos/marikoiv/6672663709',mark:'27151:t/4zmpk8K134'},
 hat:{alt:'Crocheted hat with a flower',title:'baby hat',by:'pomponette',source:'https://www.flickr.com/photos/pompon/6411828851',mark:'49267:phTOCyRLf8oh'},
 cowl:{alt:'Knitted cowl',title:'Infinity Scarf',by:'mombeam',source:'https://www.flickr.com/photos/mombeam/8518197554',mark:'86719:+WDNfd2x1HAy'},
 earrings:{alt:'Glass drop earrings',title:'Lilics Earrings 2',by:'Candy Hargett',source:'https://www.flickr.com/photos/candylynn/3483918268',mark:'35151:77VdLiVS9Gn6'},
 cuff:{alt:'Engraved cuff bracelet',title:'Love The Life You Live',by:'martinak15',source:'https://www.flickr.com/photos/martinaphotography/6615272797',mark:'36463:WWWDTHvNaypj'},
 bracelet:{alt:'Knotted bracelet',title:'hand knotted bracelet',by:'Irenka Kudlicki',source:'https://www.flickr.com/photos/flintjewelry/5565822111',mark:'15835:9s5HbOU2B0T/'},
 ring:{alt:'Pearl flower ring',title:'Pearl Flower',by:'sonictk',source:'https://www.flickr.com/photos/sonictk/336250421',mark:'16159:+M/4H35C5kNl'},
 brush:{alt:'Makeup brush on powder',title:'brush',by:'Jörg Weingrill',source:'https://www.flickr.com/photos/joerg73/2998814308',mark:'18563:1j097I7hMEWS'},
 kettlebells:{alt:'Kettlebells on a rack',title:'Kettlebells',by:'Travis Wise',source:'https://www.flickr.com/photos/photographingtravis/15228914397',mark:'57463:Cm5kd8eeHHeU'},
 dumbbells:{alt:'Row of dumbbells',title:'Bones and Barbells (5)',by:'Hank Hession',source:'https://www.flickr.com/photos/hankhession/8055418854',mark:'36463:ws5CzpUpQqpU'},
 guitar:{alt:'Acoustic guitar',title:'1970s Epiphone FT-130 Acoustic Guitar',by:'Abhijit Tembhekar',source:'https://www.flickr.com/photos/abhijittembhekar/3101829574',mark:'50255:7T++6UtYghw/'},
 guitars:{alt:'Guitars against a wall',title:'Guitars',by:'Brad Montgomery',source:'https://www.flickr.com/photos/bradmontgomery/4299170978',mark:'38639:cNsMZKOJ8NHa'},
 spotlight:{alt:'Guitar on a dark stage',title:'Untitled',by:'Crysis Rubel',source:'https://www.flickr.com/photos/crysisrubel/15320092095',mark:'23511:LVQQAB73xyhl'},
 pup:{alt:'Puppy looking up on grass',title:'Training.jpg',by:'Sheila Sund',source:'https://www.flickr.com/photos/sheila_sund/16086668084',mark:'65799:x7OSlYCpjSyQ'},
 spaniel:{alt:'Spaniel standing in tall grass',title:'Jack',by:'jeffreyw',source:'https://www.flickr.com/photos/jeffreyww/3812603979',mark:'86123:c0Wori3vhB3v'},
 violets:{alt:'African violets on a windowsill',title:'African Violets I Got in Memory of Dad',by:'Ann',source:'https://www.flickr.com/photos/picturesbyann/11115596523',mark:'36255:c/hMFo9zam9g'},
 herbjars:{alt:'Fresh herbs in glass jars',title:'IMG_9624',by:'Dorine Ruter',source:'https://www.flickr.com/photos/dorineruter/6223429547',mark:'102607:H7NGx/NewtKy'},
 tree:{alt:'Small orange tree in a pot',title:'Arbol de Plastico',by:'Juan Manuel',source:'https://www.flickr.com/photos/jmbenzo/292480482',mark:'15175:r4a3zG9g5oao'},
 loaf:{alt:'Fresh loaf on a rack',title:'bread!',by:'Martha W McQuade',source:'https://www.flickr.com/photos/uniform-studio/4301333771',mark:'67387:A5YvTc90a/rb'},
 basket:{alt:'Bread in a basket',title:'Maize',by:'Janels Katlaps',source:'https://www.flickr.com/photos/smoking2much/7248252860',mark:'44411:gsRmlMiidbuj'},
 jar:{alt:'Candle in a glass jar',title:'Candle 3',by:'Matt Trostle',source:'https://www.flickr.com/photos/trostle/2184965249',mark:'8191:f0prBM/jDZo8'},
 evening:{alt:'Candles burning in the dark',title:'Candles 4',by:'ElTico68',source:'https://www.flickr.com/photos/31506745@N03/9428040664',mark:'10483:0IgWx7x36Fij'},
 table:{alt:'Candles on a table',title:'Candlelight Dining',by:'Dennis Hamilton',source:'https://www.flickr.com/photos/orcmid/4064999190',mark:'23015:LTIgeqapB7YN'},
 pillars:{alt:'Ivory pillar candles',title:'Celebrating Life',by:'Daniel Arauz',source:'https://www.flickr.com/photos/danielarauz/16197389863',mark:'6887:a/MGWhmzcuGh'},
 beeswax:{alt:'Beeswax candle',title:'Candle',by:'firemedic58',source:'https://www.flickr.com/photos/50841708@N00/331143525',mark:'8443:eaPKYVg8KEZS'},
 tealights:{alt:'Tealights',title:'Candles',by:'Jennifer Morrow',source:'https://www.flickr.com/photos/donotlick/4228878777',mark:'23279:jSxzrvfxOsMO'},
 lavender:{alt:'Dried lavender in a jar',title:'lavender',by:'Cheryl Brind',source:'https://www.flickr.com/photos/volantra/4790508727',mark:'32155:rw9KbGPfo90y'},
 boots:{alt:'Hiking boots',title:'Mountain Combat Boot',by:'Program Executive Office Soldier',source:'https://www.flickr.com/photos/peosoldier/6244739246',mark:'28295:QhGrnBLwf43t'},
 tent:{alt:'Canvas bell tent',title:'7868 bell tent',by:'Stephanie Chapman',source:'https://www.flickr.com/photos/imcountingufoz/5898063769',mark:'47023:MyLCnaX48Odm'},
 lantern:{alt:'Red camp lantern',title:'De mechero',by:'Colores Mari',source:'https://www.flickr.com/photos/nachoeuropa/15238495302',mark:'35019:/JLG6IJqtg6G'},
 lake:{alt:'Mountain lake',title:'2011-07-28',by:'Guillaume Baviere',source:'https://www.flickr.com/photos/84554176@N00/6275171831',mark:'57547:TGE8aISO2O5i'},
 smoothie:{alt:'Green smoothies',title:'Avocado-banana-spinach smoothie',by:'Naotake Murayama',source:'https://www.flickr.com/photos/naotakem/16377511966',mark:'26803:P6nmcre3jk2H'},
 salad:{alt:'Salad with avocado',title:'Cobb Salad',by:'Tim Wilson',source:'https://www.flickr.com/photos/timwilson/2339394499',mark:'60607:gl63/sHwh8dm'}
};
const photoLicense='https://creativecommons.org/licenses/by/2.0/';
const markOfPhoto=url=>url.length+':'+url.slice(1000,1012);
const sampleMarks=new Map(Object.entries(launchPhotos).map(([name,p])=>[p.mark,name]));
// The name of a sample photo, or '' for the seller's own. The photos that come with the app are p0 to p8.
const sampleNameOf=url=>{if(!url)return '';const at=samplePhotos.indexOf(url);return at>=0?'p'+at:sampleMarks.get(markOfPhoto(url))||''};
const sampleAlt=name=>launchPhotos[name]?.alt||photoList[+name.slice(1)]||'';
const sampleBox=name=>$('photoShelf').content?.querySelector('[data-photo='+name+']');
const sampleSrc=name=>launchPhotos[name]?sampleBox(name)?.getAttribute('src')||'':samplePhotos[+name.slice(1)]||'';
const sampleCache=new Map(),sampleReady=new Map();
// The picture itself, as every other photo in a project is kept.
async function samplePhoto(name){
 const src=sampleSrc(name);if(!src)throw Error('Unknown photo');
 if(src.startsWith('data:')){sampleReady.set(name,src);return src}
 if(!sampleCache.has(name))sampleCache.set(name,(async()=>{const res=await fetch(src);if(!res.ok)throw Error('Photo missing');const url='data:image/webp;base64,'+b64(new Uint8Array(await res.arrayBuffer())).replaceAll('\r\n','');sampleReady.set(name,url);return url})().catch(e=>{sampleCache.delete(name);throw e}));
 return sampleCache.get(name)
}
// Photos that have to be credited, among the ones this page shows.
const creditsFor=d=>[...new Set([...frames(d),...shotSlots(d).filter(s=>s.name).map(s=>d[s.key])].map(sampleNameOf))].filter(n=>launchPhotos[n]).map(n=>launchPhotos[n]);
const creditsText=d=>creditsFor(d).map(p=>'"'+p.title+'" by '+p.by+', '+p.source+'\nCC BY 2.0, '+photoLicense+'\nCropped and resized.').join('\n\n');
