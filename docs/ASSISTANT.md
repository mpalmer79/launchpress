# Launch Assistant

A guide inside Launchpress that reads the open project, answers questions about it and leads to the right place. It is not a generative AI. It works from fixed rules and written advice, in the browser, with no outside service, no key and no account.

## Where it is

| Place | How |
|---|---|
| First page | "Chat with our assistant" in the top bar (on phones in a strip at the bottom), and the same words in the section about it |
| Example shops | The same button in the bar, and one question with three answers on the first page |
| Launch guide | The same button in the top bar, "Review this page" over the preview, "Check my catalog" in step 3, "Ask the assistant what is next" in step 5 |
| Editor | The same button in the top bar (on phones in a strip above the tabs, beside Edit), "Review this page", "Ask what is next" in the Launch tab |

On wide screens it sits between the bars and the page gets narrower, so no button is covered. Below 1100 pixels it opens as a drawer, on phones over the whole screen, with Back, Escape and the browser's Back button to return.

## How it works

Until 2.10.2 one question was compared with 58 known ones, and the closest answer was shown. It forgot what it had said, could not calculate beyond a price times a number, could not write for a certain reader, and always looked at the open project. Now a message passes through these layers:

| File | Layer |
|---|---|
| `frontend/insight.js`, `trades.js` | **Business.** The same reading of a business as the first page and the designs. See [UNDERSTANDING.md](UNDERSTANDING.md) |
| `frontend/talk.js` | **Intent and conversation.** Cuts a message into its parts, decides what each asks for, which business it is about, and whether it follows the last answer |
| `frontend/sums.js` | **Calculation.** Reads the numbers in a sentence and what each one is, then does the arithmetic and shows it |
| `frontend/compose.js` | **Writing.** Drafts made from parts: reader, offer, how such work goes, price, next step. A revision changes one choice and writes again |
| `frontend/handbook.js` | **Knowledge.** Business topics and how Launchpress works. Data only |
| `frontend/knowledge.js`, `advisor.js` | **The project.** Questions about what is in it, answered from its fields |
| `frontend/readiness.js` | The only source of the score and the order of next steps |
| `frontend/assistant.js` | The panel. Draws answers, opens screens, applies a change after a yes |

**What is asked.** For each part of a message, in this order: something it cannot do, a text to revise, a change to the project, a sum, a message to write from the last advice, a change to the last draft, something to write, a place to go, a fact of the project, advice. Advice is found by rare words, synonyms and one typing mistake in a word. Close but not sure: it says how it read the question, or offers up to three. Nothing close: it says so.

**Which business.** Three ways: your open project, an idea you describe, or neither. Naming another business moves the talk to it and leaves the project alone. If the idea is close to the project, it asks: "Are you asking about your current project or exploring a new business idea?"

**What it remembers.** The last draft, the last sum, the subject and the last topic, for this project, until you press "New chat", open another project or reload. Nothing is saved. A question that is complete by itself starts fresh, so an old discount does not get into a new sum.

**Before a draft is shown**, it is checked: a number, qualification, guarantee or superlative that nobody gave throws the draft out. Sentences about how you work are marked as suggestions, and `[brackets]` hold what only you know.

**Sums** show each step and what is not in it. Revenue is never called profit. If a number is missing it asks for that one.

**What Launchpress can do** depends on the site. Topics have lines that show only where the plan, passkeys or cloud photos are on (`appFlags()`), so it does not promise a feature that is off.

**Changes.** A draft can be edited first. "Review and apply" shows the new and the current words. Only "Apply to my project" writes, as one step that Undo takes back. Text with `[brackets]` is refused until the seller has filled it in. Copy works without changing anything.

**Privacy.** It reads the open project and nothing else: no orders, customers, planner numbers, files, passkeys or codes. No request leaves the page.

**Loading.** The four large files (`sums`, `handbook`, `compose`, `talk`) load when the assistant is opened for the first time. If they cannot load, it answers questions about the project as before.

## How good it is

About two of three new questions got a right answer on the first try: 242 of 368. Read [ASSISTANT_EVALUATION.md](ASSISTANT_EVALUATION.md) for how that was measured, the five known failures before and after, and other talks.

| | 2.10.2 | 2.11.0 |
|---|---|---|
| Scripts for the first page, compressed | 485 KB | 549 KB (+13%), for reading sentences better |
| Extra when the assistant opens | 0 | 82 KB, once |
| Time for an answer | about 1 ms | 2 to 5 ms, slowest 54 ms, in Node on a server |

A larger knowledge base would answer more and load longer. Loading it on demand keeps that away from people who never open it. Phones are slower than the server, and were not measured.

## Adding to it

1. Add a line to `adviceQuestions` in `knowledge.js`: a key, its area, the question and other wordings.
2. Add an answer with the same key to `adviceAnswers` in `advisor.js`. Return blocks from the ones there.
3. Run `npm test`. It fails if a question has no answer, if two questions claim the same words, or if this page does not list the question.

For a business topic or something about Launchpress, add a topic to `handbook.js` instead. The format is described at its top. Then add a question with other words than yours to `tests/assistant-questions.mjs`.

Advice for a kind of business is in `adviceKinds`, general rules in `adviceRules`. Changing those needs no code. Write principles, never figures about markets or buyers.

## What it understands

107 topics and 60 questions about the project, with about 1,650 written wordings, and many more by their words. It also writes headlines, introductions, about texts, bios, descriptions, taglines, button texts, questions and answers, posts, announcements, promotions, emails, page outlines, names and short messages, for any business you describe.

### Topics

**Business strategy.** Which business models could I use? How do I write a value proposition? How do I choose which customers to focus on? How do I find out what my customers want? How do I stand out from others who do the same? How should I position my products or services? Should I make one website or two for different businesses? Where should I sell: online, at markets or in shops? How do I start small? How do I manage my time as a small business owner? Which of my offers should come first? How do I grow my business? What do I need to register a business?

**Launch planning.** How do I plan a launch? How do I get my first customers? What should I check before I go live? What do I do after launching?

**Website content.** What should my website do? What should be on my homepage? Which sections does a service website need? How should I organize my navigation? What makes a good headline? What should my call to action say? Which contact methods should I offer? How do I look trustworthy without reviews? What should I write about myself? Which questions belong in an FAQ?

**Website design.** Should my website play music? How do I make my website accessible? How do I make my page work well on phones? How do I choose brand colors? Which fonts should I use? How do I keep my brand consistent? Which design suits my business? My page looks cluttered. What can I do?

**Branding.** How should my business sound? How do I choose a business name? How do I write a tagline? Do I need a logo?

**Pricing and calculations.** How do I set my prices? How do I raise my prices? Should I show my prices on my website? A customer has not paid me. What do I do? What do I do about cancellations and no-shows? Should I offer a free trial? Should I ask for a deposit? Should I charge by the hour or by the project? What do I say when someone finds me too expensive? Should I offer packages or bundles? Should I offer discounts? What is the difference between margin and markup? Which costs should I count? How should I handle sizes and options? How do I handle inquiries and quotes? What should my policies say? How can I take payments?

**Marketing.** How do I answer an unhappy customer? Do I need a website if I have a Facebook page? What should I post on social media? How often should I post? How do I write a good caption? How do I get people to respond? How do I use email marketing? How do I announce something new? How do people find me on Google? Should I write a blog? How do I run a promotion? How do I prepare for holidays and seasons? Should I pay for ads? How can I work with other businesses? How do I get recommendations? How do I promote my business locally?

**Media.** Which photos do I need? How do I take a good portrait of myself? How do I photograph my products at home? Why do my photos look blurry or dark? How do I build a portfolio gallery? Can I show photos of my customers or their homes? Can I use pictures from the internet?

**Launchpress help.** How do I start a new project? What happens to my content when I switch templates? How do I add or manage photos? Where are my photos kept? What does Photo studio do? How do I change my business information? Launchpress misunderstood my business. What can I do? How do I add products or services? How do I add sizes, colors or choices? How do I change a price or start a sale? What is the launch guide? Is my work saved? How do I continue where I left off? Is my page online now? Can you put my page online for me? How do I back up my projects? What does the private cloud do? How do passkeys work? How do I download my website? How do I publish my website? Can customers buy or book on my page? How do I make ads and videos? Can I print flyers or cards? How do I undo a change? Can my page be in another language? Something is not working What does Launchpress cost? Where do I keep my orders?

### Your project

- What do my products cost? *Also: what are my prices, list my prices*
- What do I offer now? *Also: what am I selling, list my products*
- What are my current colors? *Also: what are my current business colors, which colors am I using*
- What would ten sales a month bring in? *Also: how much would I earn from ten sales, what would I make from 20 orders a month*
- How do I change my homepage image? *Also: change my main picture, replace the cover photo*
- How do I test my order button? *Also: try my page as a customer, preview as customer*

### Business

- What type of business should I start? *Also: which business is right for me, suggest a business idea*
- Who is my target audience? *Also: who are my customers, who should I sell to*
- Help me define my business concept *Also: what is my business about, sum up my business idea*
- How can I differentiate my products? *Also: how do I stand out, what makes my shop unique*
- What information is my business missing? *Also: what business information is missing, what have I not filled in*
- How should I price my products? *Also: help me set prices, what should I charge*

### Branding

- Review my brand *Also: what do you think of my branding, check my brand identity*
- Suggest a tagline *Also: write a slogan, give me tagline ideas*
- Recommend a color palette *Also: which colors should I use, what colours suit my brand*
- Help improve my business description *Also: rewrite my story, improve my about text*
- Is my visual theme consistent? *Also: review my visual theme, check brand consistency*
- Which brand personality suits me? *Also: what tone of voice should I use, brand voice*

### Products

- Review my product catalog *Also: check my products, how do my products look*
- Which products are missing descriptions? *Also: products without a description, what items lack text*
- Which products need photographs? *Also: products without photos, which items have no picture*
- Write a product description *Also: suggest product descriptions, describe this product*
- Help me organize products into collections *Also: how should I group my products, sort my products into categories*
- How do sizes, colors, scents and price options work? *Also: add product options, explain variants*
- Which products are incomplete? *Also: identify incomplete product information, what product information is missing*
- How do I take good product photos? *Also: photo tips, product photography advice*

### Storefront

- Review my storefront *Also: check my page, how does my website look*
- How can I improve my homepage? *Also: suggest improvements to my homepage, make my page better*
- Is my call to action clear? *Also: identify missing calls to action, check my buttons*
- Which product should I feature? *Also: recommend a featured product, what should I highlight*
- How do I get found in search? *Also: seo tips, help with google*
- Which questions should my page answer? *Also: write an faq, suggest faqs*

### Marketing

- Write a social media post *Also: suggest social media copy, instagram caption*
- Create a promotional headline *Also: write an ad headline, headline ideas*
- Draft a product announcement *Also: write a launch announcement, announce my product*
- Suggest a launch campaign *Also: plan my launch campaign, marketing campaign ideas*
- Build a seven-day marketing plan *Also: plan my launch week, one week content calendar*
- How can I promote my storefront? *Also: how do I get more sales, practical ways to advertise*
- How do the ads and promo video work? *Also: make a promo video, where are my ads*

### Launch

- Am I ready to launch? *Also: is my shop ready, can I launch now*
- What should I do next? *Also: what now, next step*
- Why is my readiness score low? *Also: why is my score low, my score*
- Create my launch checklist *Also: launch checklist, list everything I still have to do*
- How do I export my storefront? *Also: download my page, get my files*
- How do I put my page online? *Also: publish my store, where do I host it*
- Help with shipping, delivery and refunds *Also: write a refund policy, what should my delivery text say*

### Launchpress

- How does Launchpress work? *Also: what is launchpress, what does launchpress cost*
- Show me example storefronts *Also: explore examples, see a demo*
- What can you help with? *Also: what can you do, which questions can I ask*
- Are you an AI? *Also: is this chatgpt, are you a real person*
- Where does my data go? *Also: is my data private, do you send my project anywhere*
- How do I back up my work? *Also: save to the cloud, open my project on another device*
- How do I undo or delete something? *Also: undo my last change, go back to an earlier version*

### What it answers with its limits

- How much will I earn? *Also: sales forecast, how many sales will I get*
- What do my competitors do? *Also: competitor analysis, who are my competitors*
- Do I need a license or pay tax? *Also: legal advice, is my refund policy legal*
- How do buyers pay me? *Also: accept credit cards, set up payments*
- Where is my password? *Also: show my passkey, recover my account*

It also follows up on "why?" and "another one", and answers questions that only name a product, such as "what about the camp lantern".

## The same questions in the three example shops

The shops are fictional. These are the engine's own answers, shortened to their first parts.

### Bloom & Wick

> **How can I promote my storefront?**
>
> Practical places to start with candles and home goods, for slow evenings at home:
>
> Film the pour, or the first minute after lighting. It needs no words. Offer a small set to gift shops, florists or cafes nearby. Plan around evenings and gift dates: autumn, winter holidays, housewarmings.
>
> Worth knowing: Tell people who already know you first. They can share it. What usually convinces people here is a photo with something familiar beside it.

> **What should I do next?**
>
> *This page still carries the made-up name or story of the example. Change those before you share it.*
>
> Next: a photo of every product, up to eight. Photos answer questions words cannot: size, color, finish. It adds 6 points.

> **Suggest a tagline**
>
> Now it says “Light that lets the evening settle”. Here are others to compare. None of them claims anything you would have to prove.
>
> Draft for Tagline: "Light for slower evenings"
>
> *A tagline should say something only your shop could say. If a rival could use it, make it more specific.*

### Summit Supply Co.

> **How can I promote my storefront?**
>
> Practical places to start with outdoor gear, for long weekends outside:
>
> Publish a packing list for one real weekend, and mark which things are yours. Work with a hiking club, guide or campsite where the gear is really used. Plan around seasons and long weekends, a few weeks before people pack.
>
> Worth knowing: Tell people who already know you first. They can share it. What usually convinces people here is a photo with something familiar beside it.

> **What should I do next?**
>
> *This page still carries the made-up name or story of the example. Change those before you share it.*
>
> Next: a photo of every product, up to eight. Photos answer questions words cannot: size, color, finish. It adds 6 points.

> **Suggest a tagline**
>
> Now it says “Carry less. See more.” Here are others to compare. None of them claims anything you would have to prove.
>
> Draft for Tagline: "Pack less. Go further."
>
> *A tagline should say something only your shop could say. If a rival could use it, make it more specific.*

### Nourish Kitchen

> **How can I promote my storefront?**
>
> Practical places to start with recipes and food, for busy weeknights:
>
> Give one full recipe away as a post, and link to the collection it comes from. Show a page from inside. People buy files more easily when they have seen one. Post before the weekly shopping, when people decide what to cook.
>
> Worth knowing: Tell people who already know you first. They can share it. What usually convinces people here is a page from inside.

> **What should I do next?**
>
> *This page still carries the made-up name or story of the example. Change those before you share it.*
>
> Next: products of your own instead of the samples. Sample products are made up. Nobody can order them. It adds 4 points.

> **Suggest a tagline**
>
> Now it says “Good food, already planned”. Here are others to compare. None of them claims anything you would have to prove.
>
> Draft for Tagline: "Dinner, decided"
>
> *A tagline should say something only your shop could say. If a rival could use it, make it more specific.*

## Limits

- It is a set of rules. A question worded in a new way can be missed, or taken for a similar one. Press one of the suggestions, or say it in other words.
- It writes from a limited stock of sentences. Ask for enough versions and they repeat. It says so.
- It understands questions in English only, and writes in English only.
- It cannot see pictures, only whether they are there and whether they are samples. It does not judge taste.
- It knows no market, competitor, price or law, and says so.
- It remembers the last draft and the last sum, not everything that was said.
- It cannot publish a page, send a message or take a payment.
- Pages in the earlier Classic design get advice, and fewer changes can be applied to them.

What a language model could add, and what it would cost, is in [MODEL_OPTION.md](MODEL_OPTION.md). Nothing of it is built or switched on.
