# Overnight plan

If work stops, resume from this file and the branch `claude/adoring-cerf-1q8f27`.

## Vision

A person who makes something types one sentence. Seconds later they see their own offer in six page designs that look like different studios made them, pick one, and have a matching page, ads and promo to download. Everything after that is a small improvement they can see as they make it. Launchpress only says what the seller said: it never makes up a review, a number or a promise, so the result is safe to publish. The editor stays out of the way, works with a thumb, and never loses work.

## What a first-time seller runs into in 1.7

Checked at 1360px and 390px with a candle offer.

1. The first screen is an admin form with 20 controls and someone else's hiking guide. Nothing says "start here".
2. On a phone the preview sits below about 1,900px of form. You type and see nothing change.
3. The page is one hero and a footer. It looks unfinished at desktop size.
4. Anything other than hiking, bookkeeping or food gets the same purple spirograph.
5. System Arial and Georgia everywhere, in the app and in the exports.
6. Ads and promos are half picture, half small text, in one layout. The ad has no call to action.
7. Contents are pasted raw: "three scents, a 40 hour burn time" starts in lower case.
8. "$40 an hour" silently becomes "$40".
9. Normal sentences such as "I make candles and sell them for $24" parse badly.
10. No undo. Delete sits beside Duplicate.
11. Each keystroke reloads the preview, which flickers and jumps to the top.
12. Orders cannot be corrected, and totals have no sense of time.
13. Photos fill the 5 MB browser storage.
14. After export there is no help with what to do next.

## Ranked work

| # | Item | Done when | State |
|---|---|---|---|
| 1 | Six storefront designs | Each has its own type, layout and four color sets, with included, benefits, about, FAQ and closing sections. Shipped fonts are embedded. Old projects look exactly as before until changed. Works offline and at 390px. | Next |
| 2 | Wording and parser | Ordinary sentences parse. Headlines are picked from several built only from typed facts. Units such as "per hour" are kept. | |
| 3 | Guided first run | Sentence, then six live looks of your own page, then the editor. | |
| 4 | New editor | Preview always visible, phone sheet, undo and redo, click the page to edit, no flicker. | |
| 5 | Matching ads and promos | Four layouts in four sizes, drawn in the chosen design. Promo uses the same look. One ZIP holds everything. | |
| 6 | Browser tests in Actions | Real Chromium covers first run, editing, export, phone, storage and cloud. | |
| 7 | Photos in IndexedDB | 1.7 data moves without loss, and failure falls back to the old way. | |
| 8 | Orders | Records can be edited, with a monthly overview. | |
| 9 | Launch help, empty states, accessibility | Checklist items jump to the field. Keyboard and contrast checked. | |

After items 3, 6 and 9: a fresh walkthrough and a re-rank, logged below.

## Decisions

- **Old projects keep the old design.** A project without a `template` field is "Classic" and renders with the 1.7 code. Nobody's live page changes by surprise.
- **No hosting of pages.** It needs a decision about domains, abuse and sign-in that belongs to the owner.
- **No AI service.** Wording comes from local rules, since keys and paid services are off limits.

## Log
