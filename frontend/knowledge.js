// What the Launch Assistant knows: words, questions, reasons and advice. Only data lives here, so it can grow without touching
// the engine (advisor.js) or the panel (assistant.js). See docs/ASSISTANT.md for how to add a question or a kind of business.
// Advice is general practice. Nothing here may claim demand, prices, sales or law, because nobody checked them for this seller.

// Words that mean the same thing when someone asks a question. The first of each line stands for the others.
const adviceWords=[
 'photo photos photograph photography picture pictures image images pic pics shot shots',
 'describe description descriptions text texts wording copywriting blurb',
 'product products item items goods merchandise stock listing listings',
 'catalog catalogue inventory assortment range lineup',
 'store storefront shop site website webpage page homepage',
 'business company venture startup',
 'missing lack lacks lacking absent without empty incomplete unfinished gap gaps forgot forgotten',
 'improve improvement improvements better enhance polish upgrade strengthen stronger optimize optimise fix refine rewrite',
 'review check audit evaluate assess critique feedback rate inspect analyze analyse look',
 'suggest suggestion suggestions recommend recommendation recommendations propose idea ideas advise advice',
 'write draft compose create generate make build prepare',
 'tagline slogan motto strapline catchphrase',
 'headline title heading headlines',
 'color colors colour colours palette palettes hue hues scheme',
 'font fonts typeface typography lettering',
 'theme design look style visual visuals appearance aesthetic',
 'brand branding identity logo',
 'consistent consistency cohesive coherent match matching',
 'audience customer customers buyer buyers client clients clientele demographic shoppers people',
 'target ideal reach',
 'different differentiate differentiation differentiator distinct unique stand special apart uniqueness usp',
 'market marketing promote promotion promoting advertise advertising publicize publicise',
 'social instagram facebook tiktok pinterest linkedin threads',
 'post posts caption captions',
 'announce announcement announcing newsletter email emails',
 'campaign rollout',
 'week weekly seven day days daily calendar schedule',
 'launch launching open opening golive',
 'ready readiness prepared',
 'score percent percentage rating grade points',
 'low lower bad poor stuck',
 'next start begin first now priority priorities',
 'checklist todo todos tasks task steps list',
 'export download downloading save zip kit',
 'publish upload host hosting online domain live deploy',
 'ship shipping delivery deliver delivering postage pickup',
 'refund refunds return returns cancellation cancel guarantee',
 'policy policies terms',
 'price prices pricing cost costs charge priced',
 'option options variant variants variation variations choice choices size sizes scent scents',
 'collection collections category categories group groups organize organise sort section sections bundle bundles',
 'feature featured spotlight highlight bestseller hero',
 'button buttons cta action actions calltoaction',
 'seo search google rank ranking findable discover',
 'competitor competitors competition rival rivals',
 'forecast forecasts revenue profit income earn earnings money sales',
 'law legal lawyer licence license permit tax taxes vat gdpr trademark register registration liability',
 'pay payment payments checkout paypal stripe card cards',
 'password passwords passkey passkeys token tokens credential credentials login recovery',
 'private privacy data secure security safe',
 'ai robot chatbot gpt human bot',
 'voice personality tone',
 'question questions faq faqs',
 'story about bio biography',
 'name names naming',
 'video videos promo reel reels film',
 'ad ads advert adverts',
 'print flyer flyers card poster qr',
 'example examples demo demos sample samples template templates'
];
// Said often, and saying little about what is wanted.
const adviceFiller='a an the my our your you i me we us it its is are was be been am do does did can could would should will shall may might please to of for on in at with and or but so that this these those there here how what which who whom when where why if from by as into about have has had need needs want wants get got give gives some any all more most very really just like know tell show find see help let lets thing things something anything am im ive id whats hows wheres yet still them they their he she his her one also too up out go going use using work works right good best great way ways much many';

// Every question the assistant understands. `ask` is how it reads on a button, `like` are other ways to say it, `area` is its group.
// A key needs an answer with the same name in advisor.js. A test holds the two together.
const adviceQuestions=[
 {key:'cost',area:'Your project',ask:'What do my products cost?',like:['what are my prices','list my prices','show me my price list','what does a buyer pay','what will my customer pay']},
 {key:'sells',area:'Your project',ask:'What do I offer now?',like:['what am I selling','list my products','what products and services do I currently offer','how many products are in my catalog','what is in my shop']},
 {key:'mycolors',area:'Your project',ask:'What are my current colors?',like:['what are my current business colors','which colors am I using','what color is my page']},
 {key:'earn',area:'Your project',ask:'What would ten sales a month bring in?',like:['how much would I earn from ten sales','what would I make from 20 orders a month','revenue from ten sales']},
 {key:'mainphoto',area:'Your project',ask:'How do I change my homepage image?',like:['change my main picture','replace the cover photo','swap the picture on my homepage','use another main photo','change the first picture on my page']},
 {key:'tryorder',area:'Your project',ask:'How do I test my order button?',like:['try my page as a customer','preview as customer','test my checkout','see what a buyer sees','test ordering from my page','does my order button work']},
 {key:'begin',area:'Business',ask:'What type of business should I start?',like:['which business is right for me','suggest a business idea','what should I sell','what kind of shop can I open','I want to start a business','start a new business','choose a business category','i dont know what to sell']},
 {key:'audience',area:'Business',ask:'Who is my target audience?',like:['who are my customers','who should I sell to','help me find my ideal buyer','define my audience','who would buy this','describe my target customer']},
 {key:'concept',area:'Business',ask:'Help me define my business concept',like:['what is my business about','sum up my business idea','write my value proposition','elevator pitch','explain my business in one sentence','refine my business idea','business concept statement']},
 {key:'different',area:'Business',ask:'How can I differentiate my products?',like:['how do I stand out','what makes my shop unique','what makes us different','how to set my brand apart','unique selling point','why would someone choose me','stand out from others']},
 {key:'basics',area:'Business',ask:'What information is my business missing?',like:['what business information is missing','what have I not filled in','is my business information complete','missing business details','what else does my business need','what did I forget']},
 {key:'pricing',area:'Business',ask:'How should I price my products?',like:['help me set prices','what should I charge','is my price too low','are my prices right','pricing strategy','how much should it cost']},

 {key:'brand',area:'Branding',ask:'Review my brand',like:['what do you think of my branding','check my brand identity','is my brand strong','brand feedback','how is my branding','improve my brand']},
 {key:'tagline',area:'Branding',ask:'Suggest a tagline',like:['write a slogan','give me tagline ideas','I need a better tagline','come up with a motto','improve my tagline','catchy slogan for my shop']},
 {key:'colors',area:'Branding',ask:'Recommend a color palette',like:['which colors should I use','what colours suit my brand','suggest colors','change my color scheme','are my colors good','palette ideas']},
 {key:'story',area:'Branding',ask:'Help improve my business description',like:['rewrite my story','improve my about text','write my about section','make my business description better','describe my business','write about my business','my bio']},
 {key:'theme',area:'Branding',ask:'Is my visual theme consistent?',like:['review my visual theme','check brand consistency','do my fonts and colors match','which style suits my shop','does my design fit','review my theme and typography','what font should I use']},
 {key:'voice',area:'Branding',ask:'Which brand personality suits me?',like:['what tone of voice should I use','brand voice','how should my brand sound','pick a personality']},

 {key:'catalog',area:'Products',ask:'Review my product catalog',like:['check my products','how do my products look','is my catalog good','feedback on my products','audit my inventory','product review','how is my range']},
 {key:'undescribed',area:'Products',ask:'Which products are missing descriptions?',like:['products without a description','what items lack text','which items still need wording','do any products need descriptions','missing product descriptions']},
 {key:'unpictured',area:'Products',ask:'Which products need photographs?',like:['products without photos','which items have no picture','missing product images','what do I still have to photograph','do any products need photos']},
 {key:'describe',area:'Products',ask:'Write a product description',like:['suggest product descriptions','describe this product','draft a description for my product','help me describe an item','improve my product description','rewrite the product text','better product descriptions']},
 {key:'collections',area:'Products',ask:'Help me organize products into collections',like:['how should I group my products','sort my products into categories','create collections','suggest categories','product categories','bundle ideas']},
 {key:'options',area:'Products',ask:'How do sizes, colors, scents and price options work?',like:['add product options','explain variants','how do I add sizes','offer different colors','set up scents','product choices with extra price','product variations','charge more for a large size','different scents for a product']},
 {key:'gaps',area:'Products',ask:'Which products are incomplete?',like:['identify incomplete product information','what product information is missing','which products are unfinished','missing product details','products that need work']},
 {key:'photos',area:'Products',ask:'How do I take good product photos?',like:['photo tips','product photography advice','improve my photos','how should I photograph my products','what pictures should I take']},

 {key:'store',area:'Storefront',ask:'Review my storefront',like:['check my page','how does my website look','feedback on my store','is my storefront complete','audit my site','review my homepage','what do you think of my shop','storefront completeness']},
 {key:'homepage',area:'Storefront',ask:'How can I improve my homepage?',like:['suggest improvements to my homepage','make my page better','improve my storefront','make my website better','improve the first screen','what would make my page stronger']},
 {key:'action',area:'Storefront',ask:'Is my call to action clear?',like:['identify missing calls to action','check my buttons','what should my order button say','how do buyers order','improve my button','cta','how do people buy']},
 {key:'featured',area:'Storefront',ask:'Which product should I feature?',like:['recommend a featured product','what should I highlight','which item goes first','choose a hero product','feature a product','featured product approach']},
 {key:'seo',area:'Storefront',ask:'How do I get found in search?',like:['seo tips','help with google','improve my search ranking','show up on google','search engine']},
 {key:'questions',area:'Storefront',ask:'Which questions should my page answer?',like:['write an faq','suggest faqs','common buyer questions','help with my faq']},

 {key:'posts',area:'Marketing',ask:'Write a social media post',like:['suggest social media copy','instagram caption','draft a facebook post','what should I post','caption ideas','posts for my shop']},
 {key:'headline',area:'Marketing',ask:'Create a promotional headline',like:['write an ad headline','headline ideas','promo headline','title for my ad','catchy headline']},
 {key:'announce',area:'Marketing',ask:'Draft a product announcement',like:['write a launch announcement','announce my product','launch email','newsletter text','email to announce my shop','write a launch email']},
 {key:'campaign',area:'Marketing',ask:'Suggest a launch campaign',like:['plan my launch campaign','marketing campaign ideas','marketing plan','how do I launch my shop','campaign for opening day','marketing strategy']},
 {key:'week',area:'Marketing',ask:'Build a seven-day marketing plan',like:['plan my launch week','one week content calendar','what do I post each day','7 day plan','weekly posting schedule','seven day plan']},
 {key:'promote',area:'Marketing',ask:'How can I promote my storefront?',like:['how do I get more sales','practical ways to advertise','how do I get customers','ways to market my shop','how to find buyers','get more visitors','spread the word','promote my shop','get my first customers','bring people to my page']},
 {key:'media',area:'Marketing',ask:'How do the ads and promo video work?',like:['make a promo video','where are my ads','create an advert','record a video','print a flyer']},

 {key:'ready',area:'Launch',ask:'Am I ready to launch?',like:['is my shop ready','can I launch now','how ready am I','launch readiness','can I go live','is my store ready to open']},
 {key:'next',area:'Launch',ask:'What should I do next?',like:['what now','next step','where do I start','what is the most important thing','what should I work on first','priorities','what is left','i am stuck']},
 {key:'low',area:'Launch',ask:'Why is my readiness score low?',like:['why is my score low','my score','what is my readiness score based on','explain my score','how is the score calculated','how do I raise my score','why only this percentage','what does the percentage mean','improve my readiness','increase my score']},
 {key:'checklist',area:'Launch',ask:'Create my launch checklist',like:['launch checklist','list everything I still have to do','to do list','what still needs to be completed before launch','what is still missing before launch','what steps are left before launch','make a checklist']},
 {key:'export',area:'Launch',ask:'How do I export my storefront?',like:['download my page','get my files','export launch kit','save my website as a file','how to download']},
 {key:'online',area:'Launch',ask:'How do I put my page online?',like:['publish my store','where do I host it','use my own domain','upload my site','make my website live','does launchpress host my page']},
 {key:'policies',area:'Launch',ask:'Help with shipping, delivery and refunds',like:['write a refund policy','what should my delivery text say','missing shipping information','return policy','explain delivery information','how do I explain shipping','refund policy help','shipping policy']},

 {key:'tour',area:'Launchpress',ask:'How does Launchpress work?',like:['what is launchpress','what does launchpress cost','is launchpress free','how do I use this app','explain launchpress','what can launchpress do','show me around','what does this app do']},
 {key:'examples',area:'Launchpress',ask:'Show me example storefronts',like:['explore examples','see a demo','show a sample shop','can I use a template']},
 {key:'abilities',area:'Launchpress',ask:'What can you help with?',like:['what can you do','which questions can I ask','help','how can you help me','your features']},
 {key:'ai',area:'Launchpress',ask:'Are you an AI?',like:['is this chatgpt','are you a real person','what model are you','are you a robot','how do you work']},
 {key:'privacy',area:'Launchpress',ask:'Where does my data go?',like:['is my data private','do you send my project anywhere','who can see my project','is this safe','do you store this chat']},
 {key:'cloud',area:'Launchpress',ask:'How do I back up my work?',like:['save to the cloud','open my project on another device','backup','is my work saved','do I need an account']},
 {key:'undo',area:'Launchpress',ask:'How do I undo or delete something?',like:['undo my last change','go back to an earlier version','delete my project','remove a page','start over']},

 {key:'forecast',area:'Limits',ask:'How much will I earn?',like:['sales forecast','how many sales will I get','will my business succeed','predict my revenue','how much profit will I make','is there demand for this','market size','market research','will people buy this']},
 {key:'rivals',area:'Limits',ask:'What do my competitors do?',like:['competitor analysis','who are my competitors','what do competitors charge','compare me with the competition']},
 {key:'legal',area:'Limits',ask:'Do I need a license or pay tax?',like:['legal advice','is my refund policy legal','how do taxes work','register my company','trademark my name','terms and conditions','gdpr']},
 {key:'payments',area:'Limits',ask:'How do buyers pay me?',like:['accept credit cards','set up payments','connect stripe','add paypal','checkout link','take payments']},
 {key:'secrets',area:'Limits',ask:'Where is my password?',like:['show my passkey','recover my account','what is my backup code','lost my login','api token','reset my password']},
 {key:'hello',area:'Small talk',ask:'Hello',like:['hi','hey','good morning','hi there']},
 {key:'thanks',area:'Small talk',ask:'Thanks',like:['thank you','great thanks','ok thanks','perfect']}
];

// Why each item on the readiness list matters. The keys are the ids that readiness() gives.
const adviceWhy={
 'business.name':'People need a name to remember, search for and tell a friend.',
 'business.type':'It sets which suggestions you get here. Buyers never see it.',
 'business.category':'It picks photos, styles and advice that fit what you sell.',
 'business.sells':'Things you ship, files and services need different answers about delivery and refunds.',
 'business.audience':'A page written for someone in particular is easier to write, and easier to recognize yourself in.',
 'business.story':'In a small shop, buyers like to know who is behind it.',
 'brand.style':'One style keeps the page, the ads and the video looking like one shop.',
 'brand.voice':'A steady tone makes your words sound like one person wrote them.',
 'brand.tagline':'It is the first line people read, and often the only one.',
 'brand.hero':'The main picture is the largest thing on the first screen.',
 'products.product':'There is nothing to order yet.',
 'products.prices':'A buyer who has to ask for the price may simply leave.',
 'products.described':'Buyers cannot pick the product up, so the words do that for them.',
 'products.photos':'Photos answer questions words cannot: size, color, finish.',
 'products.featured':'It tells a new visitor where to begin.',
 'products.own':'Sample products are made up. Nobody can order them.',
 'storefront.subhead':'It explains the headline: what this is and who it is for.',
 'storefront.button':'A clear button says what happens when it is pressed.',
 'storefront.included':'People compare what they get with what they pay.',
 'storefront.question':'One answered question can save an email, or a lost order.',
 'storefront.delivery':'Buyers want to know how and when it arrives before they order.',
 'storefront.refunds':'A clear answer about returns makes a first order feel less risky.',
 'launch.order':'Without a checkout link or an email address, nobody can order.',
 'launch.ownPhotos':'Sample photos show somebody else’s work. Buyers should see what they will get.',
 'launch.read':'A last read finds the wrong price or the old name.',
 'launch.tested':'Opening the finished file shows what a buyer sees, and proves that the button works.'
};

// Advice for each kind of business, by the keys of launchCategories in presets.js.
// words: how the engine recognizes it when no category was chosen. noun: what they sell. lines: taglines that claim nothing.
// audiences: who it may be for. angles: ways to be different, each a question only the seller can answer. facts: what buyers ask.
// shots: pictures worth taking. groups: names for collections. promote: practical places and moments. pair: what goes together.
const adviceKinds={
 home:{words:'candle candles wick wax soy scent incense lavender diffuser homeware decor linen',noun:'candles and home goods',lines:['Light for slower evenings','Rooms that feel like yours','Stay in a little longer'],audiences:['slow evenings at home','people who give candles as gifts','new homes that need warmth'],angles:['Which scent is only yours, and where did the idea come from?','How is each one poured, and by whom?','What becomes of the jar when the candle is finished?'],facts:['burn time in hours','weight or height','the kind of wax and wick','how strong the scent is','how to burn it safely'],shots:['one candle lit in a dim room','the jar in a hand, to show its size','the label close up','three together on a table'],groups:['Everyday scents','For the table','Gifts'],promote:['Film the pour, or the first minute after lighting. It needs no words.','Offer a small set to gift shops, florists or cafes nearby.','Plan around evenings and gift dates: autumn, winter holidays, housewarmings.'],pair:'A scent people can use every day, next to a set that makes a gift.'},
 food:{words:'recipe recipes food meal meals bowl bowls salad soup soups smoothie kitchen cook cooking bread loaf cake planner nutrition dinner snack',noun:'recipes and food',lines:['Dinner, decided','Good food on an ordinary Tuesday','Cook once, eat well all week'],audiences:['busy weeknights','people learning to cook','families who plan ahead'],angles:['How long does it really take, timed in your own kitchen?','Which shopping, equipment or diet do you make easier?','What do people get besides the recipe, such as a list or a plan?'],facts:['number of recipes or pages','time and servings','file format, or shelf life for food','allergens and swaps','what it looks like inside'],shots:['the finished dish from above','one page from inside','ingredients laid out','a hand taking the first piece'],groups:['Recipes','Planners','Bundles'],promote:['Give one full recipe away as a post, and link to the collection it comes from.','Show a page from inside. People buy files more easily when they have seen one.','Post before the weekly shopping, when people decide what to cook.'],pair:'A small guide to try, next to a bundle for people who already like it.'},
 outdoors:{words:'trail trails hike hiking camp camping tent boots backpack pack outdoor outdoors hammock lantern summit mountain climbing gear',noun:'outdoor gear',lines:['Pack less. Go further.','Made for the long way round','Ready when the weather is'],audiences:['long weekends outside','first-time campers','people who hike with children'],angles:['Where did you test it, and what did you change afterwards?','Can it be repaired, and do you sell the parts?','What did you leave out, and why?'],facts:['weight','size packed and unpacked','materials and weather limits','who or what it fits','how to care for it or repair it'],shots:['in use outdoors, with a person for scale','packed small beside something familiar','the seam, buckle or sole close up','everything laid out on the ground'],groups:['On the trail','At camp','First trip out'],promote:['Publish a packing list for one real weekend, and mark which things are yours.','Work with a hiking club, guide or campsite where the gear is really used.','Plan around seasons and long weekends, a few weeks before people pack.'],pair:'A main piece people research for a while, next to small things they add without thinking.'},
 craft:{words:'ceramic ceramics pottery mug mugs clay bowl handmade craft wood woodwork stoneware glaze print prints art',noun:'handmade pieces',lines:['Made slowly, used daily','No two quite the same','For the table you really use'],audiences:['people who linger over coffee','couples setting up a home','people who look for a lasting gift'],angles:['What changes from piece to piece, and can buyers pick?','Which step do you do that a factory would skip?','Can someone order their own color or size?'],facts:['size and how much it holds','dishwasher, microwave or oven use','material and finish','how much pieces differ','how it is packed'],shots:['in a hand, to show its size','the glaze or grain close up','your hands at work','in use on a table'],groups:['For drinks','For the table','One of a kind'],promote:['Show the same piece at three stages of making.','Take a small table at a market and put your page address on the card.','Tell people when a new batch is finished, and how many there are if it is true.'],pair:'One piece to try, next to a set for the table.'},
 fashion:{words:'bag bags tote leather clothing clothes dress shirt knit knitwear scarf fashion apparel hat jacket',noun:'clothing and bags',lines:['Wear it more than once','The one you reach for','Fewer things, worn often'],audiences:['people who carry one bag','small wardrobes','people who like to know who made it'],angles:['What is it made of, and how does it age?','Which size or shape do others not offer?','Do you repair what you sell?'],facts:['measurements, not only S, M and L','material and lining','how it fits, and what the model wears','how to wash it','what fits inside'],shots:['worn by a person, front and side','the inside or lining','stitching close up','flat on a plain ground'],groups:['Everyday','For cold days','Accessories'],promote:['Show one piece in three outfits.','Answer sizing questions in public, so the next buyer sees them too.','Lend a piece to somebody whose style fits, and ask before you share the photo.'],pair:'The piece you are known for, next to something small to try your quality.'},
 jewelry:{words:'jewelry jewellery ring rings necklace bracelet earrings pendant cuff pearl silver gold',noun:'jewelry',lines:['Small things, kept for years','Worn every day','Made for one person at a time'],audiences:['gifts that get kept','people marking a date','people who wear one piece every day'],angles:['Can it be engraved or made to measure?','Where do the metal and stones come from?','What can you make that a chain store cannot?'],facts:['metal and plating','length or ring size','weight and thickness','how to clean it','how long it takes to make'],shots:['worn, near the face or hand','beside a coin or ruler','the clasp and back','in the box it arrives in'],groups:['Everyday','Gifts','Made to order'],promote:['Say your last order day for gift dates early, and only a day you can keep.','Show the piece at the bench, then the same piece worn.','Offer a ring size guide people can save.'],pair:'A simple piece for every day, next to one made to order.'},
 beauty:{words:'makeup beauty skincare soap soaps lotion balm salon nails hair spa selfcare cosmetics',noun:'beauty and self-care',lines:['Take the hour','A little time that is yours','Calm, by appointment'],audiences:['an hour to yourself','people getting ready for an event','people with sensitive skin'],angles:['What do you leave out, and why?','How is a visit with you different from a busy salon?','What do people learn that they can use at home?'],facts:['full ingredient list','skin type it is meant for','how long a session takes','what is included','how to store it, and until when'],shots:['texture close up','the product in a hand','the room or chair','before the session: tools laid out'],groups:['In the studio','For home','Gifts'],promote:['Show one simple technique from start to finish.','Offer gift vouchers in the weeks before holidays, if you can honor them.','Ask regulars whether you may quote them, by name or without.'],pair:'A session in person, next to something small to take home.'},
 fitness:{words:'fitness workout workouts gym yoga pilates training trainer strength coaching run running wellness',noun:'training and wellness',lines:['Start where you are','One session at a time','Show up. The rest follows.'],audiences:['complete beginners','people coming back after a break','people with thirty minutes'],angles:['Who do you not train, so that others feel at home?','How do you change a plan for one person?','What happens in the very first session?'],facts:['session length and number of weeks','level needed','equipment needed','where it takes place','what happens after a missed session'],shots:['you, explaining something','a real session, with permission','the space, empty and light','one page of the plan'],groups:['Sessions','Plans','For beginners'],promote:['Show one exercise done slowly, with its easier version.','Offer one open session at a fixed hour each week.','Talk to a physiotherapist or office nearby about people who are starting out.'],pair:'A first session with no commitment, next to a plan for people who stay.'},
 lessons:{words:'lesson lessons guitar piano music teach teaching tutor tutoring course courses class classes workshop language learn coach coaching',noun:'lessons',lines:['Your first song, sooner','Learn at your own pace','Ask anything'],audiences:['nervous beginners','adults who start late','parents looking for a patient teacher'],angles:['What can someone do after the first lesson?','Which kind of student do you teach best?','What do they get between lessons?'],facts:['length of a lesson','online or in person','level it is for','what to bring','what happens when someone cancels'],shots:['you teaching, with permission','the room or screen setup','a page of your material','hands on the instrument'],groups:['Lessons','Groups','To keep'],promote:['Post one thing people can learn in a minute.','Leave a card at schools, libraries and music shops.','Offer a short first call, so people hear how you explain.'],pair:'A single lesson, next to a small group or a book to practice with.'},
 pets:{words:'dog dogs cat cats pet pets puppy walking walker grooming paws',noun:'pet care',lines:['Long walks, happy dogs','Home before you are missed','They will know my name'],audiences:['busy dog owners','people who travel','owners of older pets'],angles:['How many animals do you take at once?','What do owners hear from you after each visit?','Which animals or needs do you know especially well?'],facts:['length of a visit or walk','area you cover','how you keep keys','what you do in an emergency','references people may call'],shots:['you with a real client, with permission','the park or route','a happy dog at the door','your bag of supplies'],groups:['Walks','Visits','Extras'],promote:['Ask the vet and pet shop nearby whether you may leave a card.','Introduce a dog of the week, with its owner’s permission.','Walk where owners already meet, at the same hour every day.'],pair:'A regular walk, next to a home visit for holidays.'},
 plants:{words:'plant plants garden gardening herb herbs flower flowers succulent seeds pot violet tree florist bouquet',noun:'plants',lines:['Room for something green','Let something grow','Happy on any windowsill'],audiences:['small apartments','people who forget to water','new gardeners'],angles:['How do you help when a plant is not doing well?','Which plants do you grow yourself?','What do you know about the light in homes near you?'],facts:['light and water it needs','size now and later','whether it is safe for pets','pot included or not','how it travels'],shots:['in a real room, near a window','beside a cup, to show its size','leaves close up','repotting in three steps'],groups:['Easy to keep','To eat','For small rooms'],promote:['Answer one plant problem a week.','Bring small pots to a market, with a care card that has your address.','Plan around spring and repotting time.'],pair:'An easy first plant, next to the pot and food it will need.'},
 business:{words:'bookkeeping accounting consulting consultant freelance invoice agency marketing copywriting virtual assistant web software template',noun:'services for businesses',lines:['Know where you stand','Clear work, clearly priced','One less thing to carry'],audiences:['freelancers','shops with one or two people','people in their first year of business'],angles:['Which kind of client do you understand best?','What does a client receive, and on which day?','What do you explain that others leave vague?'],facts:['what is included, and what is not','how long it takes','how you work together','what the client must prepare','how to end the agreement'],shots:['you at work, looking up','a page of what clients receive, with invented data','your workspace','a simple chart of the steps'],groups:['Every month','One time','Downloads'],promote:['Write one short answer a week to a question clients really ask.','Tell people who already trust you exactly who you can help.','Partner with someone who serves the same clients in another way.'],pair:'A small one-time job, next to the monthly service it can lead to.'}
};
// What changes when the thing sold is a file or a service.
const adviceForms={
 physical:{name:'things you ship or hand over',tips:['Give the size in words a hand understands, then in numbers.','Say how it is packed and when it leaves.','Show one photo in use and one of a detail.'],proof:'a photo with something familiar beside it'},
 digital:{name:'files and downloads',tips:['Show a page from inside. In the product’s facts, write Sample: and put a slash between its lines.','Say the format, the number of pages and what it opens on.','Say how the file arrives. Launchpress does not send files for you.'],proof:'a page from inside'},
 services:{name:'services',tips:['Say how long it takes, where it happens and what someone should bring.','Say what a person has at the end.','Explain how to move or cancel an appointment.'],proof:'what someone has at the end of the first visit'},
 mix:{name:'a mix of things and files',tips:['Mark clearly which ones are files and which arrive by post.','Explain delivery for both kinds.','Keep files and things in separate collections.'],proof:'one photo of the thing and one page of the file'}
};
// Principles behind the answers, by subject. Shown a few at a time, next to what the project itself says.
const adviceRules={
 business:['Start with one kind of buyer and one main product. It is easier to add than to explain everything at once.','Before you spend much, ask five people who fit your audience what they use now.','A good first business is one you can explain, make and deliver yourself.'],
 brand:['Pick two or three things to keep the same everywhere: a color, a typeface, a tone.','A tagline should say something only your shop could say. If a rival could use it, make it more specific.','Contrast matters more than taste: text has to be easy to read on a phone outside.'],
 describe:['Start with what it is and who it suits. Then the facts: size, material, time.','One true detail is worth more than three adjectives.','Leave out “best” and “perfect”. Say what you would tell someone at a market table.'],
 store:['The first screen should answer three questions: what is it, who is it for, what do I do next.','One main button. Everything else can be a quieter link.','Read it on a phone. Most of the page is seen in short glances.'],
 marketing:['Tell people who already know you first. They can share it.','Show the same product in different ways instead of a new product every day.','Reply to every question in the first week. The answers belong on your page.'],
 seo:['Use the words buyers use. If they search for “soy candle”, those words belong on the page.','Search engines take weeks to notice a new page, and nobody can promise a position.','Links from places that know you help more than repeating a word.'],
 launch:['Test the order button yourself before anyone else does.','Launch to a few people first, fix what confuses them, then tell everyone.','A finished small shop is better than a large one with gaps.']
};
// What Launchpress can and cannot do, said the same way every time.
const adviceFacts={
 online:'Launchpress makes the page but does not host it. You put the file on a web host of your choice.',
 money:'Launchpress never handles money. Buyers pay through your own checkout link, or you agree on payment by email.',
 law:'I cannot give legal or tax advice. The rules depend on where you and your buyers are, so ask a local adviser or your chamber of commerce.',
 numbers:'I have no market data, so I cannot predict sales, demand or income, and I will not guess.',
 self:'I am a built-in guide, not a generative AI. I work out what you ask, look up what I know, do the sums and put drafts together from your own facts, all with written rules. I remember this conversation until you start a new one, and I can misread an unusual question.',
 privacy:'I work inside this page. Your project and this chat are not sent anywhere by me, and the chat is gone when you switch projects or reload.'
};
