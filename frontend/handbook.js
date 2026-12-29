// What the Launch Assistant can explain: business topics, and how Launchpress itself works. Data only. talk.js finds and draws it.
// A topic: "# key | area | question | other wordings ; split by semicolons", then its answer.
// "- " is a point. "- s: " shows for services, "- g: " for products. "?flag: " shows where that is true, "?!flag: " where it is not.
// Flags come from appFlags() in talk.js: project, own (passkey site), files (photos can go to the cloud), plan (paid plan), photos, services.
// "> " lists what to ask next, by key. "! " is a button: action, place, label. Write principles, never figures about markets or people.
const handbookText=`
# models | Business strategy | Which business models could I use? | types of business model ; how can my business make money ; ways to earn money from my skill ; subscription or one time ; recurring revenue ; membership model ; monetize my hobby ; how do i turn my skill into income ; how do people make money with this kind of work ; ways to earn from my skill ; one time or subscription ; what kind of business could this be
Start with the simplest model that fits how you work, and add a second one once the first runs by itself.
- s: Per hour or session. Easy to explain, but your income stops when you do.
- s: Per project or package. The customer knows the total, and you are paid for the result instead of the clock.
- s: Monthly plan. Steady income for work that repeats, such as lessons, cleaning or bookkeeping.
- g: Made to stock. Fast to ship, but money sits on the shelf.
- g: Made to order. No stock risk, and customers accept a wait if you say it up front.
- g: Subscription or refill. Works for things that run out.
- Digital files next to your main work. Made once and sold many times, but someone has to find them.
> valueprop,packages,pricing2

# valueprop | Business strategy | How do I write a value proposition? | what makes my offer worth it ; explain why customers should choose me ; write my value proposition ; what is a value proposition ; clear offer statement ; why should someone pick me ; how do i explain the benefit ; put what i offer in one sentence ; describe a service nobody has heard of
One sentence: who it is for, what they get, and what is different about it.
- Form: “I help [who] [do what] with [what you offer].”
- Name the change for the customer first, and your method second.
- Use a detail a competitor could not copy, such as how you work or where.
- Read it to somebody outside your trade. If they ask “so what do you do?”, it is not clear yet.
> positioning,differ,taglinehow

# segments | Business strategy | How do I choose which customers to focus on? | customer segments ; niche down ; should i have a niche ; target market for my business ; too many kinds of customers ; pick a niche ; who should i focus on first ; niche down or stay general ; serve everyone or a few ; which clients are worth it
Pick the group you can describe best, reach most easily and help most clearly. You are choosing who your page speaks to, and may still serve others.
- List your last or most likely ten customers. Look for what they share: situation, place or occasion.
- Choose by situation, not only by age. “Parents of beginners” says more than “adults 30 to 45”.
- Test it: can you name two places where these people already gather?
- Give a second group its own section or page later, not the same headline.
> audienceguide,positioning,twosites

# audienceguide | Business strategy | How do I find out what my customers want? | customer research ; talk to customers ; validate my idea ; test my business idea ; is my idea any good ; would people pay for this ; find out if there is demand ; how do i learn what people need ; is there demand for this ; will anyone buy this ; scared nobody will buy ; test my idea
Ask people who have the problem now, and ask what they did last time, not whether they like your idea.
- Talk to five to ten people who fit. Ask what they tried, what it cost and what annoyed them.
- Write down their exact words. Those words belong in your headline.
- Offer the smallest real version for a real price. A paid order says more than praise.
- I have no market data, so I cannot tell you how large the demand is.
> segments,smallstart,pricing2

# differ | Business strategy | How do I stand out from others who do the same? | compete with bigger companies ; compete on price ; cheaper competitors ; too much competition ; competition is cheap ; differentiation strategy ; why choose me over others ; bigger competitors ; there are many others doing this ; how do i compete on more than price
Be clearly right for one group instead of slightly better for everyone.
- Things that set small businesses apart: a specialty, a way of working, a place, speed, or who personally does the work.
- Show it instead of claiming it: a photo of the process, a clear price, an answer to the awkward question.
- Avoid competing on price alone. Someone larger can always go lower.
- Skip words anyone could use, such as “quality”, “passion” and “best”.
> positioning,valueprop,credibility

# positioning | Business strategy | How should I position my products or services? | brand positioning ; service positioning ; premium or affordable ; position my business ; how do i present my offer ; market position ; look high end ; budget or luxury ; where do i fit in the market
Decide what you want to be compared with. That sets the price people expect and the words you use.
- Name the alternative: a big shop, doing it themselves, or nothing at all.
- s: If you are the careful choice, show your process. If you are the quick choice, show how soon you can start.
- g: If it is a gift, show the box. If it is a tool, show it in use.
- Keep price, photos and wording at the same level. A premium price beside a blurry photo confuses people.
> differ,pricing2,voiceguide

# twosites | Business strategy | Should I make one website or two for different businesses? | one website or two ; separate websites for two businesses ; combine my businesses on one site ; two unrelated businesses ; multiple businesses one page ; different services one website or separate ; run two businesses ; should i split my website ; several side businesses ; combine two businesses ; keep my businesses separate ; two different services on one page ; separate brand for my side job
It depends on whether the same person would buy both.
- One website: one address to share, less work, and people see everything you do. The headline has to cover both, so it says less about each.
- Two websites: each speaks to its own customers, with its own look, words and search terms. You keep two of everything up to date.
- In between: one page about you, with a clear section for each kind of work. This suits people who are hired for who they are.
> segments,sitegoal,navigation

# wheresell | Business strategy | Where should I sell: online, at markets or in shops? | sell online or at a craft fair ; choose between online and markets ; is a market stall worth it ; sell through a shop ; wholesale or direct ; etsy or my own website
Start where you can meet the people who would buy, and learn from them before you add a second place.
- Markets: you hear what people say and sell the same day. You pay for the table and give up the day.
- Your own page: open all the time and nobody takes a share, but you have to bring the visitors yourself.
- Marketplaces: visitors are there already. They take fees, set the rules and show others beside you.
- Shops: larger orders at a lower price for each piece. Check that your costs still leave something.
- Ask me for the sum, for example: “What if I sell 30 at $24 with a $75 table?”
> firstcustomers,costs,socialorsite

# smallstart | Business strategy | How do I start small? | start a business with no money ; start with little money ; first steps to start a business ; part time business ; start while employed ; side hustle ; minimum viable product ; how do i begin ; begin with little money ; test it first ; start part time ; simplest way to begin
Sell one thing to a few people before you build the rest.
- Choose one offer you can deliver this month, with a price.
- Tell the people who already know you, one by one, not with one large post.
- Make a simple page that says what it is, what it costs and how to reach you.
- Write down every question you get. The second version of your page answers them.
- Check locally whether you have to register or need a license. I cannot advise on that.
> packages,launchplan,audienceguide

# launchplan | Launch planning | How do I plan a launch? | launch plan ; launch timeline ; what to do before launching ; prepare my launch ; when should i launch ; how long before launch ; launch strategy ; grand opening ; how many weeks before opening ; grand opening plan ; steps before opening ; plan opening day ; what order should i do things in
Work back from one date, in three parts: get ready, open, and follow up.
- Two weeks before: finish the page, test the way to order or reach you, and tell a few people who can spread the word.
- One week before: show something being made or prepared, and name the date.
- Launch day: one clear message with one link, sent personally to people who asked.
- The week after: answer everything, share what people asked, and fix what confused them.
- Do not wait for a perfect page. Wait until ordering or contacting you works.
> firstcustomers,announceguide,calendar

# firstcustomers | Launch planning | How do I get my first customers? | get first clients ; find my first customers ; no customers yet ; how do i get clients ; nobody is buying ; need more bookings ; get more students ; fill my calendar ; nobody knows me yet ; find clients ; get bookings ; get my first sale ; where do i find people who need this ; get more customers
Your first customers nearly always come from people who already know you, or from people they know.
- Write to twenty people personally. Say what you offer, who it is for, and ask who they know who needs it.
- s: Offer a clear first step: a first lesson, a short call or a small job.
- g: Let people see and touch it: a local market, a shop counter, a friend’s table.
- Go where the need already exists: a school, a studio, a neighborhood group, a venue.
- Ask each happy customer for one introduction. Use their words on your page only with their permission.
> referrals,partners,launchplan

# beforelaunch | Launch planning | What should I check before I go live? | pre launch checklist ; final checks before publishing ; what to test before launch ; mistakes to avoid at launch ; launch mistakes ; last things to check ; test before i share it ; ready to share ; what could go wrong
Go through your page as a stranger would, on a phone.
- Can you say within five seconds what is offered, and for whom?
- Press every button. Does the email open, does the checkout show the right price?
- Read prices, dates, spelling and your contact details out loud.
- Look for words that are still samples, and photos that are not yours.
- Ask one person who does not know your business to find out how to buy. Watch, and do not help.
> launchplan,mobile,credibility

# afterlaunch | Launch planning | What do I do after launching? | launched but no sales ; no sales yet ; nobody visits my website ; what next after launch ; improve after launch ; my launch failed ; people visit but do not buy ; what next after opening ; it is quiet after opening ; no orders yet ; traffic but no sales
First find out where people stop: they do not see it, do not understand it, or do not trust it yet.
- Few visitors: spend your time on telling people, not on changing the page.
- Visitors but no messages: make the first sentence, the price and the button clearer.
- Questions but no sales: answer those questions on the page, near the button.
- Change one thing at a time, and give it a week or two.
> firstcustomers,ctaguide,credibility

# sitegoal | Website content | What should my website do? | website objective ; purpose of my website ; goal of my page ; do i need a website ; why do i need a website ; what is my website for ; website for a small business ; what is my page for ; what should visitors do ; should it sell or inform
Give the page one job, and let everything on it lead there.
- s: Usually: get a message, a call or a request for an appointment.
- g: Usually: get an order, or a question that leads to one.
- For a portfolio: make people look, then write to you.
- Repeat the same button at the top and at the end. A second link may lead to more reading.
> landing,ctaguide,sections

# landing | Website content | What should be on my homepage? | landing page structure ; is one page enough ; is it ok to only have one page ; single page website ; do i need more than one page ; homepage structure ; what should my homepage include ; what should i put on my website ; what goes on a website ; what sections do i need ; parts of a landing page ; organize my homepage ; layout of my page ; homepage content ; first thing visitors should see ; top of the page ; what comes first ; order of sections ; how much text ; how long should my homepage be ; above the fold ; too long or too short
One page is enough for most small businesses. In this order: what you offer and for whom, proof that it is real, the details, and how to start.
- First screen: a headline, one line below it, one picture and one button.
- Then the offers, with prices or how a price is set.
- Then what people ask, how it works, and who is behind it.
- Last: the same button again, with your contact details.
- Leave out anything that does not help somebody decide.
> headlineguide,sections,ctaguide

# sections | Website content | Which sections does a service website need? | service website ; website for a service business ; portfolio website ; what should a portfolio include ; storefront sections ; pages for a consultant website ; what should a freelancer website have ; which parts does my page need ; page for a contractor ; page for a coach ; what goes on a services page
Show what you do, how it goes, and how to begin. Everything else is optional.
- For services: what you do, for whom, how it works, price or how you quote, where you work, about you, contact.
- For a portfolio: six to twelve of your best pieces, one line about each, who you are, how to hire you.
- For a shop: the products with prices, what is included, delivery and returns, common questions, how to order.
- For lessons: who it is for, what happens in the first lesson, length and price, where, and how to begin.
> landing,credibility,faqguide

# navigation | Website content | How should I organize my navigation? | menu items ; how many menu links ; website navigation ; organize my menu ; what to put in the menu ; help visitors find things ; ideal number of menu items ; how many links at the top ; menu names
Keep it to three to five links, named with the words your customers use.
- Good names say what is there: “Lessons”, “Prices”, “About”, “Contact”.
- Put the most important action in a button, apart from the links.
- On a one-page website the links jump to sections, so few are needed.
- Launchpress builds the menu from the sections your page has.
> landing,mobile,ctaguide

# headlineguide | Website content | What makes a good headline? | headline tips ; how to write a headline ; good website headline ; hero text ; what should my headline say ; first sentence of my website ; my headline is boring ; what should the big text say ; first sentence on my page ; strong opening line
Say what you offer and for whom, in fewer than about ten words. Clear beats clever.
- Try: offer + for whom. “Guitar lessons for complete beginners.”
- Or: the result they want, if you can honestly promise it.
- Let the line below carry price, place or how it works.
- Take out “welcome to”, “quality” and “solutions”. They take the best spot and say nothing.
> taglinehow,valueprop,landing

# ctaguide | Website content | What should my call to action say? | good button text ; call to action ideas ; cta wording ; what should my button say ; book now or contact me ; button for services ; where should i put the button ; best button words ; buy now or contact me ; how many buttons
Say what happens when somebody presses it, starting with a verb.
- s: “Ask about a time”, “Request a quote”, “Ask about lessons”. Use “Book now” only if a booking really happens there.
- g: “Order by email” or “Buy now”, matching how you take orders.
- One main button per screen. More choices make people choose later.
- Add a small line that takes away a doubt, if it is true: “No payment on this page.”
> landing,contactways,faqguide

# soundguide | Website design | Should my website play music? | background music on my page ; sound on my website ; autoplay a song ; music when the page opens
Not by itself. Sound that starts alone surprises people, and many leave.
- Let people press play when they want to hear something.
- For musicians: one or two short samples near the top, each with a name.
- In Launchpress the page is silent. The promo video has its own original music, and you can turn that off.
> sitegoal,adshelp,access

# contactways | Website content | Which contact methods should I offer? | contact form or email ; should i show my phone number ; how should customers contact me ; contact page ; whatsapp or phone ; hide my email from spam ; phone or email ; how should people reach me
Offer the one you answer fastest, and one other.
- Phone suits urgent and local work. Email suits quotes and anything with photos.
- Say when you answer, such as “I reply within a day”, but only if you do.
- Use an address for your business instead of your private one.
- Launchpress pages can show an email, a phone number and a checkout link. There is no contact form, because the page has no server behind it.
> ctaguide,credibility
! field email Add contact details

# credibility | Website content | How do I look trustworthy without reviews? | build trust ; no testimonials yet ; new business no reviews ; credibility ; seem professional ; look legitimate ; how to earn trust online ; testimonials ; people do not trust me yet ; look professional as a beginner ; proof that i am good ; why should they trust me
Be specific and easy to reach. That does more than a badge.
- Show who you are: a name, a face and a sentence in your own words.
- Show the work itself, or how you do it.
- Give prices, or say how a price is set. State your cancellation or return rules.
- Never invent reviews, numbers or certificates. Ask your first customers for a sentence, and for permission to use it.
> aboutguide,photosguide,faqguide

# aboutguide | Website content | What should I write about myself? | write about page ; about me page tips ; my story ; how to write a bio ; introduce myself on my website ; about section ; write about myself without sounding arrogant ; talk about myself ; what goes in my story ; show my team
Write what helps a customer choose you, in three to five sentences.
- Start with what you do and for whom, not with your childhood.
- One true detail about how you came to it, or how you work.
- Mention training or licenses only if you have them, by their exact names.
- End with an invitation to ask.
> credibility,voiceguide,headlineguide

# faqguide | Website content | Which questions belong in an FAQ? | faq ideas ; common customer questions ; what questions do customers ask ; frequently asked questions for my business ; answer objections ; questions people always ask ; how many questions in an faq ; do i need an faq
The ones people really ask before they buy. Three good answers are enough.
- s: What happens first? How long does it take? What if I have to cancel? Where do you work?
- g: What size is it? When will it arrive? Can I return it? How do I look after it?
- Begin the answer with the answer: “Yes”, “Three days”, “$40”.
- If everybody asks the same thing, move the answer higher up the page.
> policiesguide,landing,ctaguide

# access | Website design | How do I make my website accessible? | accessibility ; website for blind people ; readable website ; alt text ; color contrast ; ada compliant ; screen reader ; text hard to read ; black text on dark blue ; is this contrast ok ; older visitors ; readable colors
Most of it is plain care: readable text, clear words and pictures that are described.
- Dark text on a light ground, or the reverse, with strong contrast.
- Links and buttons that say where they lead, not “click here”.
- Do not put important words only inside a picture.
- Short paragraphs, and headings that say what follows.
- Launchpress checks contrast and labels in its designs. Your own words and pictures are up to you. I cannot confirm legal compliance.
> mobile,colorguide,typeguide

# mobile | Website design | How do I make my page work well on phones? | mobile friendly ; mobile website ; does my website work on mobile ; responsive ; phone layout ; small screens ; looks bad on my phone ; test on a phone
Many people will see your page on a phone first, so check that view before any other.
- The offer and the button should show without much scrolling.
- Use short headlines. Long words break badly on narrow screens.
- Pick a main picture that still reads when it is small.
- Every Launchpress design adapts to phones. Use the Phone switch over the preview to look.
> landing,photosguide,access
! preview x Open my page

# colorguide | Website design | How do I choose brand colors? | color psychology ; pick colors for my brand ; what color should my logo be ; colors for my business ; brand palette ; how many brand colors ; which colors go together ; color for a law firm ; color for kids ; how many colors ; colors that match my logo
Choose one main color, one quiet background and one dark color for text. Three is enough.
- Start from something real: your product, your workshop, a favorite photo.
- Look at three others in your trade, and do not pick the same main color.
- Use the main color only for what people should press or notice.
- Ideas about what a color “means” differ between people and places. Contrast and consistency matter more.
> consistency,typeguide,access
! field template Try other colors

# typeguide | Website design | Which fonts should I use? | choose a font ; font pairing ; typography tips ; fonts for my brand ; professional fonts ; do fonts matter ; is this font readable ; how many fonts ; text size
Two at most: one with character for headlines, and one that is easy to read for everything else.
- Test the headline font with your own business name.
- Avoid thin or decorative letters for prices and contact details.
- Each Launchpress design comes with a pair that belongs together.
> consistency,colorguide

# consistency | Website design | How do I keep my brand consistent? | brand consistency everywhere ; consistent brand look ; same look everywhere ; visual identity ; brand guidelines ; style guide ; look professional ; professional presentation ; my posts and my site look different ; keep the same look everywhere ; recognizable brand
Decide a few things once, and use them everywhere.
- One name, written one way. One logo. One main color.
- One kind of photo: the same light, the same distance, the same sort of background.
- The same sentence about what you do, on your page, in profiles and in emails.
- Launchpress uses your design for the page, ads, video and printed pieces, so those match by themselves.
> colorguide,voiceguide,photosguide

# designpick | Website design | Which design suits my business? | which template should i use ; best template for my business ; choose a template ; what style fits ; pick a design ; compare the six designs ; compare atelier and poster ; difference between grid and nocturne ; market or fieldbook ; template recommendation ; which look fits a bakery ; best design for a photographer ; modern or classic design ; which design looks calm
The six designs show the same page with a different character. Pick by the mood your customers expect.
- Atelier: calm and editorial. Care, beauty, crafts, consulting.
- Poster: loud and graphic. Music, events, fitness.
- Grid: clean and precise. Photography, technical and business work.
- Nocturne: dark and glowing. Evenings, sound, software.
- Market: round and friendly. Food, children, pets, plants.
- Fieldbook: sturdy and outdoorsy. Trades, repairs, wood, trips.
- You can switch at any time. Words, prices and photos stay.
> switching,colorguide,consistency
! field template See the designs

# voiceguide | Branding | How should my business sound? | without sounding arrogant ; not sound boastful ; describe my work without bragging ; brand voice tips ; tone of voice ; writing style ; friendly or professional ; formal or casual ; brand personality guide ; how should i talk to customers ; friendly or professional tone ; use i or we
Write the way you talk to a customer you like, and stay that way everywhere.
- Pick two words, such as “calm and direct”, and one you are not, such as “salesy”.
- Use “I” if you work alone. “We” for one person sounds like hiding.
- Explain trade terms, or leave them out.
- Read it aloud. If you would not say it, rewrite it.
> aboutguide,headlineguide,consistency

# naming | Branding | How do I choose a business name? | name my business ; business name ideas ; good company name ; should i use my own name ; pick a brand name ; what should i call my business ; naming tips ; rename my business ; is this name good ; short name or long name
Easy to say, easy to spell after hearing it once, and roomy enough for what you may offer later.
- Your own name works well when people hire you personally.
- A name plus what you do is clear at once: “Lopez Guitar Lessons”.
- Avoid odd spellings, long names and a place you may leave.
- Say it on the phone to somebody and let them write it down.
- Before you decide, search for it, check whether the web address is free, and check trademarks. I cannot do that for you.
> taglinehow,positioning,consistency

# taglinehow | Branding | How do I write a tagline? | tagline tips ; what makes a good slogan ; tagline or headline ; do i need a tagline ; do i need a slogan ; tagline examples ; make my slogan better ; difference between a tagline and a headline
A few words that say what you stand for or what people get. It sits beside your name and changes rarely. A headline is different: it says what this page offers, and it can change with every offer.
- Under seven words is a good limit.
- Clear first: if your name does not say what you do, the tagline should.
- Do not promise what you cannot prove, such as “the best” or “guaranteed”.
> headlineguide,naming,voiceguide

# logoguide | Branding | Do I need a logo? | logo tips ; make a logo ; create a logo ; logo design ; hire a logo designer ; logo without a designer ; text logo ; when should i get a logo
Not to begin with. Your name in one good font does the job for a first launch.
- A logo has to work small, in one color, and beside your name.
- Launchpress makes a simple mark from your design, and you can upload your own instead.
- Do not copy a mark you found. Somebody owns it.
> consistency,naming
! field uploadLogo Add my own logo

# pricing2 | Pricing and calculations | How do I set my prices? | how much should i charge ; pricing my services ; pricing my products ; how to price handmade ; set my hourly rate ; am i too expensive ; what to charge clients ; pricing strategy for beginners ; undercharging ; how do i price a job ; how do i price my work ; is my price too low ; am i too cheap ; what is a fair price ; price a new service ; should i show my prices ; list prices or not ; no idea what to charge ; am i too cheap ; is my price too low ; am i charging enough ; is that too much to charge
Start from what a sale costs you, including your time. Then compare with what similar work costs near you.
- s: Hourly floor: what you need to earn a month, plus costs and tax, divided by the hours you can really bill. Travel and messages are not billable.
- g: Floor: materials, packaging, fees and your time for one piece. The price has to leave something above that.
- Look at five others with a comparable offer. I have no market prices.
- A price you have to apologize for is unclear, not always too high. Say what is included.
- Give me your numbers, and I will work out margin, markup or break-even.
> packages,discounts,marginguide

# raise | Pricing and calculations | How do I raise my prices? | tell customers about a price increase ; increase prices for existing clients ; raise my prices without losing people ; charge more than before ; put my prices up ; when should i raise my prices
Say it early, plainly and once. A calm sentence works better than a long apology.
- Tell existing customers four to six weeks before, with the new price and the date.
- New customers pay the new price from today. They never knew the old one.
- If you like, keep the old price for regulars until a date you name.
- A smaller step each year is easier to accept than one big step.
- Ask me for the numbers, for example: “What if I raise $40 by 15%?”
> pricing2,objections,packages

# showprices | Pricing and calculations | Should I show my prices on my website? | do i have to put my prices online ; list prices or say price on request ; hide my prices ; publish my rates ; is it better not to mention prices ; should people have to ask for the price ; show prices or not ; prices on my page
Nobody has to, but it usually helps. People who see a price ask fewer questions, and the ones who write already know roughly what it costs.
- Fixed work or products: show the price and what it covers.
- Work that differs each time: show a starting price, such as “from $120”, and what makes it more.
- Only for large or custom work is “price on request” normal. Then say how fast you answer with a quote.
- In Launchpress an empty price shows as “Price on request”.
> pricing2,inquiries,packages

# latepay | Pricing and calculations | A customer has not paid me. What do I do? | unpaid invoice ; client did not pay ; late payment ; remind a customer to pay ; chase a payment ; they owe me money
Start with a friendly reminder. Most late payments are forgotten, not refused.
- Name the amount, what it was for and the date it was due. Add how to pay.
- No answer after a week: write again, shorter, with a new date.
- For next time, ask for a deposit, or for payment before the work or on the day.
- If it is a large amount, ask somebody who knows the law where you live. I cannot give legal advice.
> policiesguide,payguide,noshow

# noshow | Pricing and calculations | What do I do about cancellations and no-shows? | client did not show up ; customer cancelled last minute ; people cancel on me ; missed appointment ; noshow ; can i charge for a late cancellation ; charge someone who cancelled ; cancellation fee ; forgot their appointment
Say your rule before it is needed, in one sentence, and keep it the same for everybody.
- Send a short reminder the day before. It prevents more no-shows than any fee.
- Choose how late somebody may cancel for free, such as 24 hours before.
- After that, charge part of the price, or count the session in a package as used.
- Leave room for real emergencies. One kind exception costs less than a bad story.
> policiesguide,packages,latepay

# complaints | Marketing | How do I answer an unhappy customer? | bad review ; negative review ; customer complained ; angry customer ; handle a complaint ; respond to criticism
Answer soon, calmly, and about the matter instead of the person.
- Thank them for telling you, and say in one sentence what you understood.
- Say what you will do and by when. If it was your mistake, say so plainly.
- Under a public review keep it to two or three sentences and offer to continue in private.
- Other people read your answer more closely than the complaint.
> policiesguide,referrals,credibility

# clutter | Website design | My page looks cluttered. What can I do? | too much on my page ; my site looks messy ; make my page cleaner ; simplify my website ; too busy ; page looks crowded
Take things away before you move things around. Every section should answer one question.
- One idea per section, one picture per idea, and one main button.
- Cut repeated sentences. If two sections say the same, keep the better one.
- Short paragraphs of two or three lines, with space around them.
- Fewer products with a good photo look better than many without.
> landing,photosguide,mobile

# trial | Pricing and calculations | Should I offer a free trial? | free trial lesson ; free first session ; free sample ; free consultation ; try before you buy ; give something away for free
It can help when people cannot judge your work before they pay. Keep it small, and say what comes after it.
- A short first call or a small sample costs you less than a full free session.
- A paid first session at a lower price brings people who mean it.
- Say on the page how long it takes and what it includes.
- Count what it costs you. Ten free half hours are five hours of work.
> discounts,packages,firstcustomers

# depositguide | Pricing and calculations | Should I ask for a deposit? | deposit before i start ; money up front ; pay before or after the work ; how much deposit ; deposit for materials ; partial payment in advance
Yes, when you buy materials or keep a day free for one customer. A deposit shows that both sides mean it.
- Ask for at least what the materials cost you, so a canceled order never costs you money.
- Say what it covers, when the rest is due, and when you give it back.
- For small or repeated work, payment on the day is simpler.
- Write it on your page, so nobody is surprised.
> policiesguide,payguide,latepay

# hourly | Pricing and calculations | Should I charge by the hour or by the project? | hourly or per project ; fixed price or hourly rate ; charge per hour or flat rate ; flat fee ; day rate ; charge by the hour ; quote a fixed price ; charge by the day ; estimate or hourly
Charge by the hour when nobody can know how long it takes. Charge a fixed price when you can, because customers like to know the total.
- s: Fixed price: write down what is included, and what a change costs. If you get faster, you keep the gain.
- s: Hourly: tell people the likely number of hours, and warn them before you go over it.
- s: For regular work, a monthly price is the easiest for both sides.
- g: For products, custom work is the only place where this comes up. Quote a fixed price from your usual hours.
> pricing2,inquiries,packages

# objections | Pricing and calculations | What do I say when someone finds me too expensive? | customer says i am too expensive ; explain why mine costs more ; justify my price ; why handmade costs more than a new one from a factory ; competing with the cheap ones on price ; customer says it costs too much ; respond to price objections ; they want a discount ; haggling ; negotiate my price ; someone asks for a lower price ; they say others are cheaper ; asking for a discount ; they think it is too much
Stay friendly, ask what they compare it with, and explain what is included. You do not have to lower the price.
- “What did you have in mind?” shows whether you are far apart or close.
- If their budget is smaller, offer less for less: fewer hours, a smaller size, a simpler version.
- Do not give a discount without getting something back, such as a longer booking or a flexible date.
- Some people are not your customers. If everybody says it, look at your price or at how you explain it.
> discounts,pricing2,packages

# packages | Pricing and calculations | Should I offer packages or bundles? | bundle pricing ; package deals ; how to create a package ; lesson packages ; bundle my products ; tiers ; three price levels ; good better best ; sell several sessions together ; monthly membership ; bulk price
Yes, if they make choosing easier or bring people back. Not if they only make things cheaper.
- s: Sell a sensible number: enough sessions to notice a difference. Say how long the package is valid.
- g: Combine things that are used together. The bundle should be easier than choosing.
- Two or three choices are enough. Name each by who it is for.
- Give a small saving, and check that it still pays. Ask me, for example: “Four lessons at $40 with 10% off?”
> discounts,pricing2,promos

# discounts | Pricing and calculations | Should I offer discounts? | is a discount a good idea ; introductory offer ; free trial ; first lesson free ; sale strategy ; coupon ; seasonal sale ; lower my price ; cheaper first session ; discount for friends and family ; how big should a discount be ; is it bad to discount
Rarely, with a reason and an end. A constant discount becomes your price.
- Good reasons: an opening week, a package, or a slow month.
- An extra often costs you less than a discount and feels more like a gift.
- Know your margin first. With a 40% margin, 10% off the price takes a quarter of your gross profit.
- Never raise a price first to make the discount look larger. In many places that is illegal.
> marginguide,packages,promos

# marginguide | Pricing and calculations | What is the difference between margin and markup? | profit margin explained ; what is gross margin ; markup vs margin ; what is a good margin ; explain gross profit ; revenue versus profit ; what is break even ; cost of goods sold ; gross and net profit ; what does margin mean ; what does revenue mean ; what is markup
Both compare your profit on a sale with something: margin with the price, markup with the cost.
- Bought for $6 and sold for $24: gross profit $18, margin 75%, markup 300%.
- Revenue is everything customers pay. Gross profit is what is left after the direct cost of each sale. Net profit is after rent, tools and tax too.
- Break-even is the number of sales that covers your fixed costs.
- What a good margin is depends on the trade, and I have no figures for yours.
> pricing2,discounts,costs

# costs | Pricing and calculations | Which costs should I count? | what expenses do i have ; startup costs ; business expenses ; hidden costs ; cost of running a business ; calculate my costs ; what am i forgetting in my costs ; what does it cost to run a small business
Two kinds: what each sale costs you, and what you pay anyway.
- g: For each sale: materials, packaging, payment fees, shipping, and your time.
- s: For each job: travel, supplies, payment fees, and the hours around it.
- Every month: rent, phone, software, insurance, tools and advertising.
- Often forgotten: returns, no-shows, repairs and your own pay.
- The planner in Launchpress does the sum for a monthly goal. Only you can see it.
> marginguide,pricing2
! tab plan Open the planner

# options2 | Pricing and calculations | How should I handle sizes and options? | product variations pricing ; charge extra for options ; custom orders pricing ; different prices for sizes ; upsell ; too many choices ; how many sizes ; charge more for a bigger size
Offer as few choices as customers really need, and make the usual one the first.
- Use an extra price only where the option costs you more.
- For custom work, show a “from” price or an example with its price.
- g: Every option needs stock. Two sizes in three colors are six things to keep.
> pricing2,packages,inquiries

# inquiries | Pricing and calculations | How do I handle inquiries and quotes? | respond to inquiries ; send a quote ; customer asks for a price ; quote template ; follow up with leads ; handle requests ; take a deposit ; no shows ; how fast should i answer ; someone asked for a price ; write a quote ; follow up on a quote ; client went quiet
Answer soon, repeat what they want, and name one next step.
- A quote says: what is included, what is not, the price, how long it holds and when you can start.
- Ask for a deposit when you reserve time or buy materials. Say when it is not refundable.
- No answer? Follow up once after a few days, and once more after a week. Then let it go.
- Keep it in writing, also after a phone call.
> policiesguide,contactways,payguide

# policiesguide | Pricing and calculations | What should my policies say? | cancellation policy ; customer does not show up ; no shows ; how do i word a policy ; refund policy tips ; return policy for handmade ; late cancellation ; shipping policy wording ; terms for lessons ; client is late ; customer cancels ; late fee ; deposit policy ; return policy wording ; wants their money back ; someone wants their money back ; customer asks for a refund
Short, plain and easy to find before somebody pays.
- s: Cancellation: how much notice, and what happens with less.
- g: Returns: how many days, in what state, and who pays the postage.
- Say what happens if you have to cancel, too.
- The law may give your customers more rights than your policy. Check it locally. I cannot give legal advice.
> inquiries,faqguide
! field policy Write my policy

# payguide | Pricing and calculations | How can I take payments? | take card payments ; accept payment online ; payment provider ; invoice customers ; paypal or stripe ; cash or card ; does launchpress process payments ; charge my customers cards ; which payment provider ; take a deposit
Launchpress does not handle money. Your customers pay you in a way you choose.
- Checkout link: make a payment page with a provider, and put its public link in Launchpress. The button on your page opens it.
- Email or phone: agree on the details, then send an invoice or take payment in person.
- Compare fees per payment and per month. A small fixed fee hurts most on small prices.
- Never put secret keys or card numbers in a project.
> inquiries,ctaguide
! field pay Add a checkout link

# socialorsite | Marketing | Do I need a website if I have a Facebook page? | facebook page or website ; is instagram enough ; social media or a website ; etsy or my own website ; why have a website
They do different jobs. Social media lets people meet you, and a page of your own answers everything in one place.
- On social media a post is gone after a day or two, and the network decides who sees it.
- A page of your own stays the same, can be found by search, and goes on cards, flyers and in your profile.
- With little time, do one network well, and link to one good page.
> social,landing,searchguide

# social | Marketing | What should I post on social media? | social media ideas ; content ideas ; instagram ideas ; what to post this week ; ideas for posts ; facebook content ; tiktok ideas ; content for my business ; reels ideas ; which network should i use ; should i be on tiktok ; what do i post ; run out of ideas for posts
Show the work, answer a question, or tell one small story. Repeat what people respond to.
- s: A question a customer asked, and your answer.
- s: What happens in a first session, step by step.
- g: The making of one piece, from start to finish.
- g: The product in use, with something beside it for size.
- The person behind it, and one thing you do differently.
- One post, one idea, one thing to do next.
> calendar,engagement,captionhelp

# calendar | Marketing | How often should I post? | promotional calendar ; content calendar ; posting schedule ; when to post ; marketing schedule ; plan my content ; marketing calendar for the year ; plan a month of content ; best day to post ; how many posts a week ; post every day
As often as you can keep up for three months. Once or twice a week beats a busy week and then silence.
- Make four kinds of post and take turns: show, explain, introduce, invite.
- Put dates that matter to your customers in a calendar, and start two to three weeks ahead.
- Make several at once, on one quiet morning.
- Launchpress writes a first week of posts from your own words, with pictures.
> social,seasonal,engagement
! tab plan Open the launch week

# captionhelp | Marketing | How do I write a good caption? | caption tips ; hashtags ; how many hashtags ; write better captions ; instagram caption tips ; how long should a caption be ; do hashtags work ; first line of a post
Put the point in the first line, because the rest is often cut off.
- Then one or two sentences that help, and one thing to do: ask, book, save or share.
- Write like a message to one person.
- A few hashtags that say what and where are enough. They do not replace a clear sentence.
> social,engagement

# engagement | Marketing | How do I get people to respond? | customer engagement ; more followers ; grow my audience ; get more likes ; build a community ; keep in touch with customers ; repeat customers ; customer loyalty ; nobody comments ; grow my followers ; how do i get people talking
Answer people, ask real questions, and remember what they told you.
- Reply to each comment and message. Early on, that is your advantage over larger businesses.
- Ask things people can answer in three words.
- After a sale, check in once: did it arrive, did it help, any questions?
- Existing customers are the easiest to sell to again. Tell them first about anything new.
> referrals,email,social

# email | Marketing | How do I use email marketing? | newsletter tips ; use email to sell more ; sell by email ; email list ; mailing list ; email marketing ; how to write a newsletter ; email subject line ; build an email list ; what do i write in a newsletter ; collect email addresses ; how often should i email
A small list of people who asked to hear from you is worth more than many followers.
- Only write to people who said yes, and let them leave easily. In many places that is the law.
- One subject per email. The subject line says what is inside.
- Once a month is enough if each one is useful.
- Launchpress does not send email. It drafts words for you to copy.
> announceguide,engagement,calendar

# announceguide | Marketing | How do I announce something new? | announce my business ; tell people about my new service ; announcement tips ; launch email tips ; introduce a new product ; opening announcement ; tell people i am open ; share the news ; announce a new service ; soft launch
Say what is new, for whom, from when, and what to do. In that order.
- Tell people who asked for it first, personally.
- Use one picture and one link.
- Post it more than once. Most people miss the first time.
- Ask me to write one: “Write an announcement for my new weekend class.”
> launchplan,email,social

# searchguide | Marketing | How do people find me on Google? | search visibility ; seo basics ; rank higher ; get found online ; local seo ; google business profile ; keywords for my website ; appear in search results ; show up on google ; how long until google finds me
Use the words your customers type, and be listed where they look. It takes weeks or months, and nobody can promise a position.
- Put what you do and where in your headline or the line below it: “Guitar lessons in Austin”.
- Local work: create a free business profile with Google, and keep name, address and phone the same everywhere.
- Answer real questions on your page, in the words people use.
- Ask partners and local groups to link to you.
> contentideas,partners,headlineguide

# contentideas | Marketing | Should I write a blog? | blog ideas ; articles for my website ; content marketing ; do i need a blog ; write articles ; blog or gallery ; write helpful tips
Only if you enjoy it and can write a few good pieces. Three useful articles beat a blog that stopped in March.
- Answer one question per article, in its title.
- Good subjects: how to choose, what it costs and why, how to prepare, common mistakes.
- Launchpress makes one page, without a blog. A good first step is a strong list of questions and answers.
> searchguide,faqguide,social

# promos | Marketing | How do I run a promotion? | promotion ideas ; service promotion ; run a sale ; special offer ideas ; limited time offer ; promote my service ; giveaway ; black friday ; deal for new customers ; run a special ; buy one get one
One offer, one reason and one end date.
- s: Ideas: a first session at a lower price, a package for a season, or bring a friend.
- g: Ideas: a small set, free gift wrap for a week, or first pick for regulars.
- Say plainly what is included and when it ends, and keep to it.
- Work out what each sale still earns before you publish. I can do that sum.
- In Launchpress, a sale price and its last day show on the page, ads and posts.
> discounts,packages,seasonal
! field sale Set a sale price

# seasonal | Marketing | How do I prepare for holidays and seasons? | christmas sales ; holiday marketing ; valentines day promotion ; seasonal marketing ; back to school ; gift season ; slow season ; summer sale ; plan for the holidays
Begin earlier than feels natural. People plan gifts, lessons and projects weeks ahead.
- Name the occasion and the last day to order or book.
- s: Offer vouchers. They sell your time as a gift.
- g: Make one ready gift, with a price, instead of asking people to combine.
- In a slow season, prepare photos and pages for the next busy one.
> calendar,promos

# ads | Marketing | Should I pay for ads? | facebook ads ; google ads ; paid advertising ; ad budget ; boost a post ; are ads worth it ; boost my posts ; is advertising worth it ; how much should i spend on ads ; google or facebook ads
Not before the page already turns some visitors into customers. Ads bring more of what you have.
- Start with an amount you can lose, for one offer, in one area.
- Send people to the page about that offer, not to a general one.
- Compare what you spent with the profit from those customers, not with clicks.
- Launchpress makes ad pictures for you. It does not place or pay for ads.
> promos,searchguide,marginguide
! tab ads Open my ads

# partners | Marketing | How can I work with other businesses? | partnerships ; collaborate ; local partners ; sell in shops ; wholesale ; consignment ; cross promotion ; team up with another business ; who could send me clients ; work with a shop
Look for people who serve the same customers before or after you.
- Offer something concrete: a card on the counter, a joint workshop, or a mention for a mention.
- g: Shops need a price that leaves them their part, often about half of the retail price. Check that yours allows it.
- Put who pays what, and until when, in writing.
> referrals,firstcustomers

# referrals | Marketing | How do I get recommendations? | word of mouth ; get customers to come back ; loyal customers ; referral program ; ask for reviews ; get testimonials ; ask customers for a review ; refer a friend ; reward people who send friends ; ask clients for a testimonial ; bad review ; answer a negative review
Ask at the moment somebody is pleased, and make it easy.
- One question: “Who else might need this?”
- For a review, send the link and suggest what to mention: what they needed, and what happened.
- Never write reviews yourself or pay for good ones. That is dishonest, and in many places illegal.
- Thank people, also when nothing comes of it.
> credibility,engagement,firstcustomers

# flyersguide | Marketing | How do I promote my business locally? | local marketing ; flyers ; business cards ; promote offline ; advertise in my town ; neighborhood marketing ; get local customers ; posters ; promote at a farmers market ; advertise in my neighborhood ; put up posters ; community events
Be seen where your customers already are, with something they can keep.
- Leave cards or flyers where the need arises: a school, a hardware shop, a clinic, a café. Ask first.
- Put what you do, the place and one contact on it. A code that opens your page helps.
- Join one local group and be useful there before you advertise.
- Launchpress makes a flyer, cards and a price sign from your page, ready to print.
> partners,searchguide,referrals

# photosguide | Media | Which photos do I need? | what photos should i use ; pictures for my website ; hero image ; choose a main photo ; best photo for homepage ; photo selection ; how many photos ; what images do i need ; image placement ; picture for the top of my page ; how many pictures do i need ; good photos for a plumber
Three to five good ones are enough: one that leads, and a few that answer questions.
- s: Main photo: you at work, or the result. People want to see who comes.
- s: Then a portrait, a detail of the work, and the place.
- g: Main photo: the product in use. Then a plain one, a detail, and one that shows the size.
- Leave space around the subject, because a phone crops differently.
- The first photo in Launchpress is the main one. Any other can become it.
> portrait,productshots,photoquality
! field photos Open my photos

# portrait | Media | How do I take a good portrait of myself? | profile picture ; headshot tips ; photo of me ; portrait photo ; picture of myself for my website ; take a selfie for my site ; what should i wear in a photo ; smile or serious
Face a window, stand a step away from the wall, and look at the lens.
- Wear what you would wear to meet a customer.
- Hold the camera at eye level. Ask someone else, or use the timer.
- Take thirty, and choose the one where you look like yourself.
- A photo of you at work is just as good, and often better.
> photosguide,photoquality

# productshots | Media | How do I photograph my products at home? | product photography at home ; take pictures of my products ; photograph handmade items ; lighting for product photos ; phone product photos ; background for product photos ; take nice pictures of jewelry ; photograph with a phone ; light for product photos ; white background
A window, a plain surface and a phone will do.
- Daylight from the side, with no lamp and no flash.
- White paper or wood below, and nothing in the picture that is not for sale.
- Take the same set for each product: front, detail, in use, in a hand.
- Photo studio in Launchpress can improve light and take out the background, on your device.
> photosguide,photoquality,consistency

# photoquality | Media | Why do my photos look blurry or dark? | blurry photos ; how big should pictures be ; what size should photos be ; best resolution ; photo quality ; image size ; resolution ; photo too small ; dark pictures ; improve picture quality ; pixelated ; my pictures are dark ; picture is too small ; blurry image ; file is too large
Usually too little light, a moving hand, or a picture saved from a chat.
- Use the original file from the phone, not a screenshot or a copy from a messenger.
- Wipe the lens, tap on the subject and hold still.
- About 1600 pixels on the long side is plenty for a page.
- Photo studio in Launchpress can lift the light. It cannot bring back sharpness.
> productshots,portrait

# portfolio2 | Media | How do I build a portfolio gallery? | portfolio tips ; show different styles of my work ; what should a photographer show ; show my work ; gallery of my work ; how many portfolio pieces ; portfolio with no clients ; photography portfolio ; before and after photos ; how many pieces should i show ; organize my best work ; before and after pictures
Show fewer pieces, all of them the kind of work you want more of.
- Put the strongest first and the second strongest last.
- One line each: what it was, and what you did.
- No clients yet? Show work you made for yourself or for practice, and say so.
- Ask before you show other people, their homes or their children.
- A Launchpress page holds eight photos of its own, and one for each further product or service.
> photosguide,sections,credibility

# clientphotos | Media | Can I show photos of my customers or their homes? | use a photo of a client ; photo of a customer on my website ; pictures of children ; permission for photos ; photo release ; show my clients work
Yes, if they said yes. Ask before you publish, and keep the answer in writing.
- A short message is enough: which photo, where you will use it, and that they can change their mind.
- For children, ask a parent. If in doubt, show hands, details or the result instead of a face.
- Leave out house numbers, name tags and anything private in the background.
- The law differs from place to place. I cannot give legal advice.
> photosguide,portfolio2,stock

# stock | Media | Can I use pictures from the internet? | stock photos ; free images ; google images ; copyright pictures ; use a photo i found ; ai images ; image rights ; download a picture from google ; ai generated pictures ; use someone else's photo ; use a photo from a magazine or a book ; is it allowed to use someone else’s picture
Only with permission or a license that covers business use. Finding a picture does not make it free.
- Free photo sites have their own terms. Read them, and keep the link.
- Never present a stock photo as your own work, team or customer.
- The sample photos in Launchpress may stay on your page with their credits, but your own say more.
> photosguide,productshots

# time | Business strategy | How do I manage my time as a small business owner? | too much to do ; overwhelmed ; organize my work ; prioritize ; work life balance ; do everything myself ; do everything alone ; work evenings and weekends ; balance work and family
Protect the work customers pay for, and give everything else fixed hours.
- Each week, one thing for today’s customers and one for the next ones.
- Write down what you repeat. Then make a template of it.
- Say no to work that does not fit. Pass it on, and you will get some back.
> smallstart,models

# offerorder | Business strategy | Which of my offers should come first? | what should i show first ; which product should i lead with ; order of my services ; what to feature ; main product ; which one is most important
The one you want more of. The first offer sets what people think the whole business is.
- Put first what brings the best customers, not what took longest to learn.
- If most people start with one thing, such as a first session, that belongs on top.
- Keep the rest visible, but smaller. Three clear offers are easier to choose from than nine.
- In the launch guide you can mark one as featured, and change the order at any time.
> twosites,landing,packages

# grow | Business strategy | How do I grow my business? | expand my business ; scale ; get bigger ; hire someone ; first employee ; raise my prices ; next step for my business ; increase sales ; when should i hire help ; open a second location ; earn more without more hours
Four ways, from easiest to hardest: sell more to the customers you have, raise prices, find more of the same customers, add something new.
- If you are fully booked, raise the price for new customers first.
- Add an offer only if your customers already ask for it.
- Hiring brings duties that depend on where you are. Ask a local adviser.
> pricing2,packages,engagement

# legalbasics | Business strategy | What do I need to register a business? | business license ; llc or sole proprietor ; do i need insurance ; register my business ; permits ; taxes for small business ; legal requirements ; do i need a contract ; do i need a license ; tax questions ; contract for clients ; terms and conditions ; trademark
I cannot give legal or tax advice, because it depends on your place and trade. These are the questions to take to somebody who can.
- Do I have to register, and in what form?
- Does my trade need a license, a permit or insurance?
- Which taxes do I have to charge and pay, and from what amount?
- Do I need a written agreement with my customers?
- Good places to ask: your city or state business office, a chamber of commerce, or a local accountant.
> costs,smallstart

# startproject | Launchpress help | How do I start a new project? | make a new website ; create another page ; start a new page ; add a second project ; new project ; begin a project ; make another website ; begin another website ; make a second page ; create a page for a new idea
Press the Launchpress mark for Home. Describe what you do, or choose Start My Launch for five guided steps.
- From a description you get six designs to choose from. If something is unclear, you are asked before they are made.
- Each project keeps its own words, photos, prices and orders. Your other projects stay as they are.
?project: - In the editor, the menu at the top left switches between projects.
> resume,switching,confirmwhat
! start x Start My Launch

# switching | Launchpress help | What happens to my content when I switch templates? | change my template ; switch design ; do i lose my photos when i change template ; keep my photos when changing design ; change website template ; will my text stay ; try another design ; can i change the design later ; keep the photos i uploaded ; will i lose my text if i change the look ; does the template change my words ; will changing the colors remove my text ; does a new design delete anything ; will this delete my photos ; do i lose my pictures if i change something ; will my words disappear
Everything stays: your words, prices, products and every photo you added. A design only changes how they are shown.
?photos: - This project has {photos} now, and all of them stay with it.
- Your main photo leads in every design. Each design places the others in its own way.
- Colors belong to a design, so a new one brings its own. A color you chose yourself goes with it until you pick a set.
- Undo takes you back to the design you had.
> designpick,addphotos,keepphotos2
! field template See the designs

# addphotos | Launchpress help | How do I add or manage photos? | upload photos ; put a photo of my team on the page ; add pictures ; remove a photo ; reorder photos ; change the order of photos ; delete a picture ; how many photos can i add ; upload an image ; add my own photo ; photo upload not working ; put a picture on the page ; add a photo to my page ; change the order of pictures ; delete a photo ; cannot add a picture
In the editor, open Photos and choose Add photos. A page holds up to eight.
- The buttons on each photo move it, make it the main one or remove it.
- Products and services can have a photo of their own, in the launch guide under step 3.
- JPEG, PNG and WebP work. Large photos are made smaller on your device.
- If a file is refused, the message names it and says why.
> switching,keepphotos2,studiohelp
! field photos Open my photos

# keepphotos2 | Launchpress help | Where are my photos kept? | are my photos saved ; do i lose everything if i clear my browser ; where are my photos stored ; where do my pictures go ; do i lose photos if i refresh ; photos disappeared ; my photos are gone ; photo storage ; are photos in the cloud ; will my pictures be there tomorrow ; where did my photos go ; are my photos private
In this browser, on this device, together with the project. They are still there after a refresh or when you come back.
- They are not on your other devices, and clearing the browser’s data removes them.
- “Back up everything” puts all pages and photos in one file. Keep one before you clean up or change devices.
?files: - When you are signed in and save to the private cloud, your photos go there too.
?!files: - The private cloud on this site does not store photos of your own. A project that has them stays in this browser, so a backup file is the way to keep a second copy.
> backuphelp,cloudhelp,switching
! backup x Back up everything

# studiohelp | Launchpress help | What does Photo studio do? | remove background ; take off the background of a photo ; remove the background from a picture ; edit my photo ; improve lighting ; photo editor ; cut out the background ; photo tools ; brighten my picture ; make my photo brighter ; cut out a product ; fix the light in a photo
It improves light and color, and can lift a product off its background. It works on your device, and the photo is not sent anywhere.
- Open Photos, then choose the photo.
- Taking out the background works best with a plain ground and clear edges.
- It does not invent anything that is not in the picture.
> addphotos,productshots
! field photos Open my photos

# editinfo | Launchpress help | How do I change my business information? | edit my business name ; change my email ; edit text on my page ; change my headline ; fix a typo ; update my description ; edit my website ; change the words ; where do i type my hours ; change my address ; edit the text on my page
Click the words on your page in the editor and type, or open Words and Selling on the left.
- The page, ads, video and posts follow by themselves.
- “What I do and what this page is for” under Words changes your activities, the kind of page and its main button.
- Ask me for a draft, and I show what it would replace before anything changes.
> confirmwhat,addproducts,undohelp
! field brand Open my information

# confirmwhat | Launchpress help | Launchpress misunderstood my business. What can I do? | wrong business name ; it got my business wrong ; the website is about the wrong thing ; wrong category ; it does not understand what i do ; change what my business is ; correct my business ; it thinks i sell food ; it guessed wrong
Tell it what you do, and the page follows. Launchpress reads your description with fixed rules, so it can get things wrong.
- In the editor: Words, then “What I do and what this page is for”.
- Correct the list of activities, whether each is a service or a product, the kind of page and what visitors should do first.
- Sentences you wrote yourself stay as they are. Undo takes the change back.
> editinfo,startproject
! brief x Correct what I do

# addproducts | Launchpress help | How do I add products or services? | add a service ; add another product ; list more services ; remove a product ; edit a service ; change my services ; add my menu items ; offer more than one thing ; how many products can i add ; reorder products
In the launch guide, step 3 holds everything you offer. Each entry has a name, a kind, a price, a description and a photo.
- Choose Service, Product or Digital download for each. The page groups them.
- A price may stay empty. The page then leaves it out or says it is on request.
- Collections group longer lists.
> optionshelp,pricehelp,addphotos
! add x Add a product or service

# optionshelp | Launchpress help | How do I add sizes, colors or choices? | product options ; add variants ; extra price for an option ; choices per product ; size options with different prices ; let customers pick a color ; different prices for sizes
Open a product in step 3 of the guide and fill in Choices, one kind for each line.
- Write “Size: Small, Large +6”. The plus is what the choice costs extra.
- Up to three kinds for each product. The choice goes into the email order.
- A checkout link has one fixed price, so it cannot follow an extra.
> addproducts,pricehelp

# pricehelp | Launchpress help | How do I change a price or start a sale? | change my price ; set a sale price ; remove the price ; hide the price ; hourly price ; price per session ; price not showing ; on sale ; put an item on sale ; change currency
Open Selling in the editor. There is a field for the price, the unit such as “per session”, a sale price and its last day.
- Leave the price empty to show none.
- Only write the number. The currency has its own field.
- After its last day a sale is no longer shown.
> optionshelp,promos,payguide
! field price Change the price

# guidehelp | Launchpress help | What is the launch guide? | guided launch ; five steps ; step by step ; what is start my launch ; difference between the guide and the editor ; wizard ; walk me through it ; step by step help building the page
Five steps that ask for one thing at a time: business, brand, products or services, page, and last checks. The editor shows everything at once.
- Both work on the same project, so you can change between them at any time.
- Every step is saved as you go. You can leave and continue later.
- The score shows what is done and what is worth doing next.
> resume,editinfo
! resume x Open the guide

# savehelp | Launchpress help | Is my work saved? | how do i save ; save my project ; autosave ; did it save ; where is my project saved ; do i need to press save ; saved or published ; is saving the same as publishing ; closed the tab is it gone ; will it be here tomorrow ; do i have to press save ; do i lose my work if i close the browser
Yes, in this browser, after every change. “Saved” at the top says so.
- Saved is not published. Nobody else sees your page until you put the downloaded file online.
- It stays on this device only. For a second copy use a backup file, or the private cloud if you sign in.
- Private windows may forget everything when you close them.
> backuphelp,publishhelp,keepphotos2

# resume | Launchpress help | How do I continue where I left off? | open my project again ; find my old project ; come back later ; resume my website ; where is my project ; my project disappeared ; lost my work ; continue my project ; where is my old page ; open yesterdays project ; get back to my page
Open Launchpress in the same browser on the same device and press Continue on the first page.
- All projects are in the menu at the top of the editor.
- Nothing there? You may be in another browser, a private window or another account.
- A backup file or the private cloud brings a project back on another device.
> savehelp,backuphelp,cloudhelp
! resume x Continue my project

# livenow | Launchpress help | Is my page online now? | did saving put it on the internet ; did saving it publish it ; can other people see my page ; is my site live ; is it public yet ; who can see my website ; can anyone find my page already ; is my website visible to others ; saved so is it online
No, not by itself. Saving keeps your project in this browser, and nobody else can see it there.
- Your page is online once you download it and put the file on a web host.
- After that, changes you make here do not reach it until you upload the new file.
- To see whether it worked, open the address on another device, such as a friend’s phone.
> publishhelp,savehelp,beforelaunch
! export x Download the page

# publishforme | Launchpress help | Can you put my page online for me? | deploy my website for me ; publish it for me ; can you deploy it ; can you upload it for me ; make it live for me ; can launchpress put it online for me ; do the publishing for me ; make it live ; put it live now ; make my page public for me
No. I cannot put a page online, and Launchpress does not host pages. You keep one file, and any web host can show it.
- Download the page. It is one file with everything in it.
- Sign in to a web host. Many let you drag the file into the browser.
- Name it index.html if they ask, then open the address they give you.
> publishhelp,livenow,beforelaunch
! export x Download the page

# backuphelp | Launchpress help | How do I back up my projects? | make a backup ; restore a backup ; export my data ; move to a new computer ; transfer to another device ; import a backup ; keep a copy ; save a file of my project
Choose “Back up everything” in the menu with the three dots. You get one file with all pages, photos and order records.
- Keep it private, because it holds your orders too.
- “Import a backup” in the same menu reads it again, also in another browser.
> cloudhelp,savehelp
! backup x Back up everything

# cloudhelp | Launchpress help | What does the private cloud do? | cloud storage ; sync between devices ; use my project on my phone too ; get my project on another device ; use on my phone and computer ; cloud limits ; sign in to save ; cloud save ; access from another computer ; see my page on my phone and laptop ; can two people edit the same page ; share a project with a partner ; who can see my project
It keeps one copy of your projects in your account, so you can load them on another device. It is optional and never saves by itself.
- It holds up to 1.5 MB of text and settings. Your page is not public there.
?files: - Photos are stored with it, up to 500 KB each after they are made smaller.
?!files: - Photos of your own cannot be stored there on this site. Projects without them can.
?plan: - Saving to the cloud is part of the paid plan here. Loading and deleting stay free.
- If another device saved in between, you are told before anything is replaced.
> backuphelp,passkeyhelp,keepphotos2
! cloud x Open private cloud

# passkeyhelp | Launchpress help | How do passkeys work? | sign in without password ; what is a passkey ; create an account ; fingerprint login ; cannot sign in ; lost my device ; backup code ; make an account ; log in ; i cannot sign in ; lost my passkey ; use my fingerprint
?own: You sign in with the fingerprint, face or screen lock of your device. There is no password that could leak.
?own: - You get backup codes when you make an account. Keep them somewhere safe. They are the only way back without your device.
?own: - Add a passkey on a second device while you still have the first.
?own: - I cannot see passkeys or codes, and nobody can reset them for you.
?!own: This version of Launchpress uses the sign-in of the site it runs on, so there is no passkey to manage here.
- You can design and download without an account.
> cloudhelp,savehelp

# exporthelp | Launchpress help | How do I download my website? | export my page ; launch kit ; what is in the zip ; get my website file ; download everything ; what do i get when i download ; html file ; what file do i get ; save the page as a file ; get the finished page
Press Download at the top. Choose the whole launch kit as a ZIP, or only the page as one file.
- The kit holds the page, the ads, an animated promo and words for posts.
- The page is one HTML file with your photos and fonts inside. It opens in any browser.
- Orders, customers and planner numbers are never in it.
- If something is missing or a price is wrong, you are told first.
?plan: - Downloads of finished files are part of the paid plan here.
> publishhelp,beforelaunch,printhelp
! export x Download

# publishhelp | Launchpress help | How do I publish my website? | go live ; put my website online ; hosting ; get a domain ; own web address ; is my website online ; does launchpress host ; share my website ; publish my page ; where can people see my page ; where can i host the file ; cheap hosting ; get a web address ; connect my domain ; make it public ; put my site on the internet when it is finished
Launchpress makes the page, and you put it online yourself. It does not host pages or sell web addresses.
- Download the page. Then upload that one file to a web host of your choice, usually under the name index.html.
- Many hosts have a free plan and let you drag the file in. Compare them yourself. I do not recommend a certain one.
- Your own address, such as yourname.com, is rented each year from a domain company and pointed at the host.
- Change something later? Download again and replace the file.
> exporthelp,beforelaunch,searchguide
! export x Download the page

# paymentshelp | Launchpress help | Can customers buy or book on my page? | booking calendar ; online booking ; book appointments through my page ; can clients schedule on my site ; shopping cart ; checkout ; does my page take orders ; appointment scheduling ; can people pay on my website ; order form ; can launchpress charge cards ; sell directly on the page ; take bookings ; appointment calendar
Your page can send people to you or to your checkout. It does not take payments or fill a calendar itself.
- With an email address: the button opens a ready message. A page with products can have an order form that writes the email.
- With a checkout link: the button opens your payment page with another provider.
- For appointments, put the public link of your booking tool in the checkout field, and name the button after it.
> payguide,ctaguide,contactways
! field pay Add a link

# adshelp | Launchpress help | How do I make ads and videos? | make an ad ; promo video ; create a video ; instagram ad ; story format ; music in the video ; video format ; download my ads ; short video ; make a video for instagram ; create a flyer picture ; ad sizes
Open Ads for pictures, and Promo for a short video. Both use your design, words and photos.
- Four shapes: square, portrait, story and landscape.
- Pick what the ad is about and which layout it has, then save it.
- The video is recorded in your browser, so keep the tab open. Some browsers save WebM instead of MP4, which not every app accepts.
> social,calendar,printhelp
! tab ads Open my ads

# printhelp | Launchpress help | Can I print flyers or cards? | print a flyer ; qr code ; business cards from launchpress ; price sign ; printable poster ; print materials ; price tags ; sign for my table
Yes. Below your ads there is a flyer, a card, a price sign and more, as PDF files.
- The QR code opens your page once you have entered its web address. Until then it opens your contact.
- For a print shop, use the version with bleed.
> flyersguide,adshelp
! tab ads Open my ads

# undohelp | Launchpress help | How do I undo a change? | undo ; go back ; i made a mistake ; restore the old version ; revert ; redo ; undo what you changed ; get the old text back ; restore the previous version ; bring back the older version ; delete a project
Use the arrows at the top, or Ctrl+Z. On a Mac it is Command+Z.
- It goes back through the changes since you opened the project.
- A change you apply from here is one step, and has its own Undo button.
- “Delete this page” removes a whole project with its orders. Make a backup first.
> backuphelp,savehelp

# languages | Launchpress help | Can my page be in another language? | translate my website ; spanish website ; page in french ; other languages ; bilingual website ; two languages ; page in spanish ; german customers
The words Launchpress adds can be in seven languages: English, Spanish, French, German, Italian, Portuguese and Dutch. Your own words stay as you wrote them.
- Choose it in the editor under Words, Page language.
- For two languages, make two projects and link one to the other.
- I answer in English only.
> editinfo,startproject
! field language Choose the language

# trouble | Launchpress help | Something is not working | launchpress is not working ; error message ; page is stuck ; button does nothing ; cannot download ; bug ; storage full ; preview is blank ; it crashed ; not loading ; nothing happens when i click ; page is blank ; it froze ; use launchpress on an ipad ; which browser do i need ; work without internet
Try these in order. They solve most problems and cost no work.
- Read the message near the button. It names what is missing or too large.
- Make a backup, then reload the page.
- “Storage full” means that this browser has no more room. Take out photos you do not need, or remove old projects after a backup.
- Private windows and strict browser settings can block saving or recording.
- Try a current Chrome, Edge, Safari or Firefox.
> backuphelp,savehelp,addphotos

# costhelp | Launchpress help | What does Launchpress cost? | is launchpress free ; pricing of launchpress ; subscription for launchpress ; paid plan ; do i have to pay ; hidden fees ; is there a subscription
?!plan: There is no paid plan on this site. Designing, saving in your browser and downloading cost nothing.
?plan: Designing, backups and order records are free. Downloads of finished files and saving to the cloud are part of the plan. Open Plan in the menu to see its price.
- Hosting, a web address and a payment provider are separate. You choose and pay those yourself.
> publishhelp,payguide

# orderbook | Launchpress help | Where do I keep my orders? | track orders ; record a sale ; customer list ; can customers see my orders ; who can see my order list ; order records ; invoices ; receipt ; packing slip ; write down an order ; see what i sold
Under Orders in the editor. You enter each order yourself, because your page has no connection to Launchpress.
- It keeps what was ordered, the state and a note, and prints a receipt or packing slip.
- Only you can see it. It never appears on your page, and I do not read it.
> costs,backuphelp
! tab manage Open my orders
`;
const handbookFlags=/^\?(!?)([a-z]+): /;
const handbook=handbookText.trim().split(/\n\n(?=# )/).map(block=>{
 const [head,...lines]=block.split('\n'),[key,area,ask,like='']=head.slice(2).split(' | ');
 return {key,area,ask,like:like.split(' ; ').map(s=>s.trim()).filter(Boolean),lines:lines.filter(l=>!/^[>!] /.test(l)),next:(lines.find(l=>l.startsWith('> '))||'> ').slice(2).split(',').filter(Boolean),act:(l=>{if(!l)return null;const [act,at,...label]=l.slice(2).split(' ');return {do:act,...(at==='x'?{}:{at}),label:label.join(' ')}})(lines.find(l=>l.startsWith('! ')))}
});
const handbookAt=key=>handbook.find(t=>t.key===key);
// Where a conversation can begin. Each line is a question the assistant can answer.
const talkStarts=[
 ['Business strategy',['How do I stand out from others who do the same?','I have two businesses. Should I make one website or two?','How do I get my first customers?']],
 ['Website content',['Write a homepage headline and a short introduction','What should be on my homepage?','What should my button say?']],
 ['Pricing and calculations',['How do I set my prices?','What does a package of four at $40 cost with 10% off?','How many sales do I need to break even?']],
 ['Marketing',['Write a social media post','What should I post on social media?','How do people find me on Google?']],
 ['Website design',['Which design suits my business?','How do I choose brand colors?','How do I make my page work well on phones?']],
 ['Media',['Which photos do I need?','How do I photograph my products at home?','How do I take a good portrait of myself?']],
 ['Launch planning',['What should I do next?','How do I plan a launch?','What should I check before I go live?']],
 ['Launchpress help',['Do my photos stay when I change the design?','How do I publish my website?','Is my work saved?']]
];
