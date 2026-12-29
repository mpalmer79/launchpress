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

| File | Part |
|---|---|
| `frontend/knowledge.js` | Data only: questions with other wordings, synonyms, advice for twelve kinds of business, four forms of product, general rules, what it cannot do |
| `frontend/advisor.js` | The engine. `adviceUnderstand(text, products)` finds the question. `adviceContext(project)` gathers what an answer may use. `advise(text, project)` returns blocks: text, findings, products, drafts, places to go. No screen code |
| `frontend/assistant.js` | The panel. Draws blocks, opens screens, applies a change after a yes |
| `frontend/readiness.js` | The only source of the score and the order of next steps |

**Understanding.** A question is cut into words, small words are dropped, endings removed and synonyms joined. Each known wording is scored by how many of its telling words are present, and rare words count for more. One typing mistake in a longer word is forgiven. A product can be named. Below a fixed limit it says it does not know and offers the closest questions.

**Direct questions.** Prices, what is on offer, the current colors, a homepage picture, testing the order button, and what a number of sales would bring in are recognized by how they are asked (`adviceDirect`), because their other words are names of products. The answer comes first, from the saved project. "In person" in a question is matched with the choices of a product, so its extra price is counted. Earnings are the seller's own price times the number they gave. That is said to be before costs, and never a forecast.

**Two questions in one.** "How much is it, and how do I change my picture?" is cut into up to three parts, each answered under its own words. "It" is the product of the part before.

**Same in, same out.** The same question about the same project gives the same answer. "Another one" moves to the next suggestion.

**Changes.** A draft can be edited first. "Review and apply" shows the new and the current words. Only "Apply to my project" writes, as one step that Undo takes back. Text with `[brackets]` is refused until the seller has filled it in. Examples cannot be changed, only copied.

**Privacy.** It reads the open project and nothing else: no orders, customers, planner numbers, files, passkeys or codes. The talk lives in memory, belongs to one project, and is gone after switching or reloading. Nothing is stored in D1 or sent anywhere.

## Adding to it

1. Add a line to `adviceQuestions` in `knowledge.js`: a key, its area, the question and other wordings.
2. Add an answer with the same key to `adviceAnswers` in `advisor.js`. Return blocks from the ones there.
3. Run `npm test`. It fails if a question has no answer, if two questions claim the same words, or if this page does not list the question.

Advice for a kind of business is in `adviceKinds`, general rules in `adviceRules`. Changing those needs no code. Write principles, never figures about markets or buyers.

## What it understands

58 questions, with 419 written wordings and many more by their words.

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

- It understands questions in English, one at a time, from the topics above. It does not hold a free conversation.
- It cannot see pictures, only whether they are there and whether they are samples. It does not judge taste.
- It knows no market, competitor, price or law, and says so.
- When no category is chosen it guesses the kind of business from the words in the project, and suggests collections from product names. Both can be wrong and are easy to change.
- Descriptions are put together from facts in the project. With no facts there is a frame with brackets.
- Pages in the earlier Classic design get advice, and fewer changes can be applied to them.
