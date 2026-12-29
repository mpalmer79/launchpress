# How well the Launch Assistant answers

Measured on version 2.11.0. The assistant works from fixed rules and written advice. It is not a generative AI, and these numbers say how far that gets.

## Results

442 questions and short talks are in `tests/assistant-questions.mjs`. Each has to be answered on its subject, with the right number where there is a sum, and none may change the project. Unrelated advice fails.

Set A came with the first design. Every later set was written before it was run, so its first run shows how the assistant does with wording it had never met. The rules were then widened, and the set stays as a test.

| Set | Questions | Right on the first run | Right now |
|---|---|---|---|
| A | 74 | built with it | 74 |
| B | 58 | 34 (59%) | 58 |
| C | 60 | 41 (68%) | 60 |
| D | 60 | 41 (68%) | 60 |
| E | 50 | 31 (62%) | 50 |
| F | 50 | 37 (74%) | 50 |
| G, several turns | 50 | 31 (62%) | 50 |
| H, several turns | 40 | 27 (68%) | 40 |
| **B to H** | **368** | **242 (66%)** | **368** |

**Read the 66% as the honest number.** For a question nobody planned for, worded in a way nobody wrote down, expect about two good answers in three. The rest are mostly "I am not sure, did you mean one of these?", sometimes an answer about something close, and in sets G and H three wrong sums. Check a sum by the steps shown under it. The 100% on the right only says that nothing learned was lost.

Also tested:

- **Sums:** percentages, bundles, hourly and session rates, revenue, cost, profit, margin, markup, break-even, goals, deposits, fees, tax, units, the price that pays for time and materials. Negative numbers, more than 100% off, division by zero and missing values get an explanation or a question back. All pass.
- **Nothing leaks from the question before.** Every single question is asked again right after a sum, a draft or a piece of advice, and has to get the answer it gets alone. This found that "Can I keep my photos?" was taken for profit after a sum.
- **Every kind of draft for six businesses** never holds a number, a credential or a claim that was not given.
- **No change without a yes.** The project is compared before and after every question.

## The five failures, before and after

The five are examples of a kind, and nothing in the code names them.

### A and B: a draft, then a revision of it

Open project: I teach guitar, half-hour lessons for $40, called Riverside Guitar

**Asked:** Write me a headline and a short introduction for parents whose children have never played guitar.

**2.10.2:**

> I do not have an answer for that. I know Launchpress and the basics of starting a small shop, and I would rather say so than guess.
> Did you mean one of these?

**2.11.0:**

> For half-hour guitar lessons, written for parents whose children have never played guitar:
> [Headline] Half-hour guitar lessons for parents whose children have never played guitar. (and 2 more versions)
> [Introduction, for the line under your headline] I give half-hour guitar lessons to children who are just starting. Each lesson starts from what your child already knows and goes one step at a time. Half-hour guitar lessons are $40 per session. (and 2 more versions)
> Note: Sentences about how you work are suggestions. Keep only what is true for you.

**Asked:** Make that headline more welcoming to children who have never touched an instrument.

**2.10.2:**

> I do not have an answer for that. I know Launchpress and the basics of starting a small shop, and I would rather say so than guess.
> Did you mean one of these?

**2.11.0:**

> Changed: warmer.
> [Headline] New to guitar? Your child is welcome here. (and 2 more versions)

### C: a package with a discount

Open project: I teach guitar, half-hour lessons for $40, called Riverside Guitar

**Asked:** I charge $40 for a 30-minute lesson. What should a package of four lessons cost with a 10% discount?

**2.10.2:**

> I do not have an answer for that. I know Launchpress and the basics of starting a small shop, and I would rather say so than guess.
> Did you mean one of these?

**2.11.0:**

> The 4 lessons together come to $144. The customer saves $16, and pays $36 for each.
> How I got there
> - 4 lessons × $40 = $160
> - Less 10%: $160 − $16 = $144

**Asked:** And how much is that per lesson?

**2.10.2:**

> “Half-hour guitar lessons” is $40 per session.
> Buttons: Edit “Half-hour guitar lessons”

**2.11.0:**

> That is $36 for each lesson.
> How I got there
> - 4 lessons × $40 = $160
> - Less 10%: $160 − $16 = $144
> - $144 ÷ 4

### D: photos when the design changes

Open project: I teach guitar, half-hour lessons for $40, called Riverside Guitar

**Asked:** Can I keep the four photos I uploaded when I change my website template?

**2.10.2:**

> Open Photos and add one. The first photo you add becomes the large picture on your homepage. You have none yet, so a drawing is shown.
> 1. Press “Add photos” and choose JPG, PNG or WebP files, up to 12 MB each.
> 2. Choose which one is the cover.
> Buttons: Add photos

**2.11.0:**

> Everything stays: your words, prices, products and every photo you added. A design only changes how they are shown.
> - Your main photo leads in every design. Each design places the others in its own way.
> - Colors belong to a design, so a new one brings its own. A color you chose yourself goes with it until you pick a set.
> - Undo takes you back to the design you had.
> Buttons: See the designs

### E: two unrelated businesses

Open project: I teach guitar, half-hour lessons for $40, called Riverside Guitar

**Asked:** My sister has two unrelated businesses: she is a doula and she sells kitchenware as a consultant. Should she have one website or two?

**2.10.2:**

> I do not have an answer for that. I know Launchpress and the basics of starting a small shop, and I would rather say so than guess.
> Did you mean one of these?

**2.11.0:**

> For doula support and kitchenware, I would lean towards two websites, because they answer different needs and somebody looking for one is not looking for the other. The exception: if people hire you for who you are, one page about you with two clear sections works too.
> It depends on whether the same person would buy both.
> - One website: one address to share, less work, and people see everything you do. The headline has to cover both, so it says less about each.
> - Two websites: each speaks to its own customers, with its own look, words and search terms. You keep two of everything up to date.
> - In between: one page about you, with a clear section for each kind of work. This suits people who are hired for who they are.
> A test: would a customer of one be pleased to see the other on the same page? Yes: one website. Confused: two.
> Note: In Launchpress, describe both in one sentence on the first page. It asks whether you want one website, one for each, or a page about you. Your open project is not changed by this.
> Buttons: Start a new project

## Other talks, as they come out now

Businesses and questions that were not used to write the rules. The weak spots they showed were mended afterwards.

### Residential electrician in Tampa. Licensed and insured. Call 555-201-3344

**Asked:** Do I have to put my prices online?

> Nobody has to, but it usually helps. People who see a price ask fewer questions, and the ones who write already know roughly what it costs.
> - Fixed work or products: show the price and what it covers.
> - Work that differs each time: show a starting price, such as “from $120”, and what makes it more.
> - Only for large or custom work is “price on request” normal. Then say how fast you answer with a quote.
> - In Launchpress an empty price shows as “Price on request”.

**Asked:** What do I say when somebody tells me I am too expensive?

> Stay friendly, ask what they compare it with, and explain what is included. You do not have to lower the price.
> - “What did you have in mind?” shows whether you are far apart or close.
> - If their budget is smaller, offer less for less: fewer hours, a smaller size, a simpler version.
> - Do not give a discount without getting something back, such as a longer booking or a flexible date.
> - Some people are not your customers. If everybody says it, look at your price or at how you explain it.

**Asked:** Now write that as a text message

> For example:
> [Message] Thank you for being open about it. The price covers [what is included]. If your budget is smaller, I can offer [a smaller version] for [price]. Would that help? (and 1 more versions)
> Note: Fill in what is in [brackets]. I send nothing: copy it into your own message.

### No project open

**Asked:** It costs me $6 to make a candle and I sell it for $24. Is that a good margin?

> Your gross margin is 75%, or $18 on each sale.
> How I got there
> - Gross profit: $24 − $6 = $18
> - Margin: $18 ÷ $24
> Note: Gross means before rent, tools, marketing and tax.

**Asked:** What if I sell 30 at a market with a $75 table?

> That leaves $465 profit.
> How I got there
> - 30 sales × $24 = $720
> - Less costs: 30 × $6 = $180
> - Less fixed costs: $75
> Note: This is before tax. Only the costs you named are in it.

**Asked:** How many do I need to sell to pay for the table?

> You break even at 5 sales.
> How I got there
> - Left from each sale: $24 − $6 = $18
> - Sales needed: $75 ÷ $18 = 4.17, rounded up
> Note: Your own pay and taxes are only in this if you put them in the costs.

### I teach guitar, half-hour lessons for $40, called Riverside Guitar

**Asked:** How do I get my page online?

> Launchpress makes the page but does not host it. You put the file on a web host of your choice.
> 1. Download the kit and unzip it.
> 2. Sign in to any web host that accepts HTML files. Many have a free plan.
> 3. Upload index.html and preview.png together.
> 4. Open the link on your phone and order something from yourself.
> 5. Paste the address into Launchpress, so printed codes and ready-made words lead there.
> Note: Your own domain is set up at the host, not here.
> Buttons: Export launch kit, Add the page address

**Asked:** Did saving it put it on the internet?

> No, not by itself. Saving keeps your project in this browser, and nobody else can see it there.
> - Your page is online once you download it and put the file on a web host.
> - After that, changes you make here do not reach it until you upload the new file.
> - To see whether it worked, open the address on another device, such as a friend’s phone.
> Buttons: Download the page

**Asked:** Can you deploy it for me?

> No. I cannot put a page online, and Launchpress does not host pages. You keep one file, and any web host can show it.
> - Download the page. It is one file with everything in it.
> - Sign in to a web host. Many let you drag the file into the browser.
> - Name it index.html if they ask, then open the address they give you.
> Buttons: Download the page

### Nonprofit community organization

**Asked:** What should be on our homepage?

> One page is enough for most small businesses. In this order: what you offer and for whom, proof that it is real, the details, and how to start.
> - First screen: a headline, one line below it, one picture and one button.
> - Then the offers, with prices or how a price is set.
> - Then what people ask, how it works, and who is behind it.
> - Last: the same button again, with your contact details.
> - Leave out anything that does not help somebody decide.

**Asked:** write an about section

> For nonprofit community organization:
> [About text] We run a nonprofit community organization. [One true sentence about how you came to this work.] Everyone can help in a way that suits them, with time, things or money. Ask us if you would like to know more. (and 1 more versions)
> Note: Fill in what is in [brackets]. Only you know it. Sentences about how you work are suggestions. Keep only what is true for you.

**Asked:** What is the capital of Peru?

> That is outside what I know. I help with small businesses, their words, sums and websites, and with Launchpress.
