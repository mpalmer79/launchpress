# How Launchpress understands a business

One sentence on the first page becomes a page, ads and a launch plan. This is how the sentence is read, what happens when it is not clear, and where it stops. It is made of fixed rules. It is not a generative AI, sends nothing anywhere and costs nothing.

## What was wrong before 2.11.0

"Birth Assistant, Doula and Pampered CHef COnsultant" became a business called "Birth Assistant" with the headline "Come hungry.", a bowl of noodles and "Includes doula and Pampered CHef COnsultant". The reasons lay in the design, not in one missing word:

1. The first words were always the name.
2. There was always one physical product, and everything after a comma was its contents.
3. The first match in one list of words chose the headline, the drawing and the design together. "Chef" was in it.
4. Nothing in a project could say "I do this work", "I sell for this company" or "this page is for that".
5. Seven places guessed the kind of business on their own, disagreed, and never said how sure they were.
6. All six designs drew the same wrong content, and the tests looked at how it was drawn, not at whether it fitted.

## The parts

| File | Job |
|---|---|
| `frontend/trades.js` | Kinds of work and the words for them, companies with sales representatives, ordinary words a spelling check must leave alone. Data only |
| `frontend/insight.js` | `understand(text)`: the sentence as data |
| `frontend/confirm.js` | "Did we get this right?", before the six designs and later in the editor |
| `frontend/brief.js` | From that data to the fields of a page, and what such a page does differently |
| `frontend/drawings.js` | Drawings for work: a hand with a heart, a car, a chair and others |

The first page, the launch guide, the editor, the designs and the Launch Assistant all read this one result. `insightOf(project)` gives the same data for a project that already exists.

## What `understand()` returns

The original text, unchanged. A business name and a person's name, only when the sentence gives one. Every activity with its role, kind of work, type (service, product, download, event, group), price and unit, and how sure it is. Who it is for, the area, phone, email, what is included, facts, and the sentences that stay in the seller's own words. From that: the kind of website, its main button, how many groups of work there are, what is still open, and whether to ask.

## When it asks

It asks when there are several unrelated kinds of work, or when it is not sure enough about one. A clear sentence such as "Handmade soy candles for $24" goes straight to the designs, as before.

![The question before the designs](screenshots/confirm-desktop.jpg)

The seller can correct every activity and its type, add or remove some, name the business, and choose the kind of website and what visitors should do first. With several kinds of work there are three ways to show them: one website, one project for each, or a page about the person. Photos are copied to each project. "Something is not right" beside the designs leads back here. For a page that exists, "What I do and what this page is for" opens the same form. Words the seller wrote stay, and Undo takes the change back.

## What a page may say

- A headline comes from the kind of work, or names the work when there are several. Nothing about food appears because a company has "Chef" in its name.
- No qualification, review, number of years, price or promise is added. "Licensed and insured" appears when the seller wrote it.
- What is missing is left out or shown as missing: "Your business name", "Contact details coming soon".
- The main button fits the work and never says that booking or paying works when it is not set up.
- Work it does not know stays in the seller's own words, with a neutral drawing. It is not pressed into the closest category.

## What is saved

One new field, `brief`: the kind of website, its main button and the trade behind each activity. Everything else is in the fields the editor already had. A project without `brief` is drawn exactly as before, and no saved page is changed by the update. There is no database migration.

## Adding a kind of work

Add a line to `trades.js` with its words, then run `npm test`. If it adds words of five letters or more, run `scripts/near-words.mjs` too, so the spelling check does not take ordinary words for it. Do not add a sentence somebody typed: add the rule it is an example of.

A drawing in `drawings.js` must not have the name of one in `design.js`, or shops that exist would change. A test checks that.

## Limits

- The rules are for English. Six other languages are read as before 2.11.0, for simple product sentences.
- It knows about 80 kinds of work by name. Others are kept in the seller's words, without a headline of their own.
- Of 30 descriptions written after the rules, about 20 came out right at once. The others led to wider rules. Expect more sentences that need the question, and some that are read wrongly without it.
- Two trades in one odd phrase, irony, and long life stories can be misread. The question, "Something is not right" and the editor are there for that.
- It does not look at photos, only at how many there are and where the seller puts them.
