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
| 1 | Six storefront designs | Each has its own type, layout and four color sets, with included, benefits, about, FAQ and closing sections. Shipped fonts are embedded. Old projects look exactly as before until changed. Works offline and at 390px. | Done |
| 2 | Wording and parser | Ordinary sentences parse. Headlines are picked from several built only from typed facts. Units such as "per hour" are kept. | Done |
| 3 | Guided first run | Sentence, then six live looks of your own page, then the editor. | Done |
| 4 | New editor | Preview always visible, phone sheet, undo and redo, click the page to edit, no flicker. | Done |
| 5 | Matching ads and promos | Four layouts in four sizes, drawn in the chosen design. Promo uses the same look. One ZIP holds everything. | Done |
| 6 | Browser tests in Actions | Real Chromium covers first run, editing, export, phone, storage and cloud. | Done |
| 7 | Photos in IndexedDB | 1.7 data moves without loss, and failure falls back to the old way. | Done |
| 8 | Orders | Records can be edited, with a monthly overview. | Done |
| 9 | Launch help, empty states, accessibility | Checklist items jump to the field. Keyboard and contrast checked. | Done |

After items 3, 6 and 9: a fresh walkthrough and a re-rank, logged below.

## Decisions

- **Old projects keep the old design.** A project without a `template` field is "Classic" and renders with the 1.7 code. Nobody's live page changes by surprise.
- **No hosting of pages.** It needs a decision about domains, abuse and sign-in that belongs to the owner.
- **No AI service.** Wording comes from local rules, since keys and paid services are off limits.

- **Drawn products instead of more stock photos.** Twenty two drawings, made in code for this project, adapt to every design and color set. No licensing risk, and a candle seller sees a candle.
- **Mood headlines.** The first headline is a short line for the product type ("Light one and stay in."). It holds no claim. The facts sit right above and below it. "Try another" offers plainer ones.
- **One canvas painter for ads and promos.** Stills and video cannot drift apart, and text always fits.
- **Fonts are embedded.** Eight open fonts, about 275 KB in the app. A page carries only the ones its design uses, 30 to 100 KB.
- **Photo references.** IndexedDB holds photos per account. If it fails, photos stay in browser storage as in 1.7.
- **Two development packages:** `playwright` for browser tests and `axe-core` for accessibility checks. Neither ships.

## Log

- Items 1 to 9 have a first complete version. A fixture written by the real 1.7 code proves old pages, ads and promos are byte for byte the same.
- Browser tests run against the production build with a temporary database.
- Walkthrough after items 3, 6 and 9, with awkward sentences, long text, tablets, odd photos and only a keyboard. Fixed: greetings and introductions read as products, dashes, "prices start at", goods listed before a price, books about bread shown as bread, save errors covering the tabs, one huge ad column on tablets, promos that stood still, lost keyboard focus after picking a look.
- Strict review of the whole change found three problems, all fixed: photos could be cleared while another tab could still undo to them, backups over 10 MB could not be imported, and "and more" could follow a complete list.
- One browser test failed only in Actions. The likely cause is Chrome's own scroll adjustment, so the test now switches that off and still demands an exact match.
- Second round, after the owner asked for more wow: launch board, living drawings, photo colors, logo marks, Surprise me, MP4 promos, and tests in Firefox and WebKit.
- Third round (2.1): things to print with QR codes, and scenes that show the designs on a street, at a market and on a parcel. Scenes are drawn, not photos, so there is nothing to license.
- The board opens after a look is picked because it is the moment that sells the product: one sentence, then a whole launch.
- Fourth round: own logo, 23 currencies, print shop files, several products with photos, a price list, the page address, a launch week, seasons and ads about each product.
- The owner asked for bigger steps with fewer approvals. Pull requests are merged once every check passes. Deploying still needs a clear yes.
- The launch week writes a plainer post when a fact is missing. It never fills the gap with a claim.
- Season tips only cover holidays with one date everywhere. Mother's Day and the seasons differ by country, so the seller picks them.
- Left for later: page hosting, which needs the owner's decision.
- Fifth round: email orders from the page, order papers, contacts read from the sentence, and the photo studio.
- The photo studio runs on the device and only cuts out what it can trust: a plain background with a clear edge. A white cup on a white table is refused, because a bad cut looks worse than the photo.
- The owner asked for a passkey sign-in, so Launchpress can run on their own domain. It is a separate entry and build, not a setting, so the header-trusting build cannot be deployed there by forgetting something. No package was added: Web Crypto does the checking.
- No name or email is kept. The price is that nobody can recover an account without a passkey or a backup code.
- Page wording comes in seven languages. The seller's own words are never machine translated. The translations were written without a native speaker's check, so that is worth doing. The first sentence is read in those languages too, by swapping only the small joining words and leaving the seller's own words alone.
- Sales use only a normal price and a last day the seller types. The full price travels inside the page, so a page that is already online goes back by itself. Price lists and stickers outlive a sale, so they keep the normal price. The editor says the crossed-out price must be a real one.
- Choices such as size and color belong to the main product. The order form asks for each piece, because two of a kind can differ, and it will not send with one missing.
- The first sentence reads sizes, colors and a sale in English only. It takes them out only when every word fits, and never when they could belong to a second product.
- The owner chose Paddle, with free design and paid downloads and cloud saving, in test mode only. The server asks Paddle instead of being called by it, so no route is open to outsiders and no message can be lost. Live keys are refused in code. Going live needs the owner.
- Extra pictures use only what the seller said, move only with the scroll, and are off for every page made before. New drawings are never picked by themselves on older pages either. A shop with photos keeps plain buttons for its choices, because photos and drawings do not mix.
- The README sells the product with pictures the app really made, from made-up shops. It says plainly what is missing: no hosting of pages, payments in test mode only.
- The billing browser test failed once on GitHub because the "..." menu closed by itself. The cause is unknown and it never happened again in many local runs. The test now records what touches that menu, so a second failure will explain itself.
- Video round: the owner approved kinds of promo, videos for the launch week and a livelier board. Everything is drawn by the painter the ads use, so it follows the look, language and season, and needs no service. A sale video names the last day and never counts days left, because a saved video would go stale. How to order is offered only for email orders, where its steps are true.
- Left for later, with the owner's word: motion for photos, a moving first screen on shop pages, the seller's own clips, and turning WebM into MP4 on the device.
- Moving first screen: CSS only, so the page stays one file without a new script. It plays once and stops, because endless movement beside a headline is tiring and hard to read. Off for every page made before.
- Hosting question from the owner: Launchpress itself needs Cloudflare, because accounts, saving and files use D1 and R2. Vercel, Railway and Netlify have neither. A finished shop page is one plain file and can go on any host.
- **2.2.0, the independent Cloudflare site.** Asked for by the owner as a portfolio demonstration on a free `workers.dev` address, `https://launchpress.palmerai.workers.dev`. Static files instead of a worker that holds everything, because a free worker gets 10 ms and 100,000 requests a day. Storage requests are counted in D1, because R2 is the one service that can charge. Idle accounts are removed on a demonstration, so it stays open to new visitors. The plan is shown but never required there. Nothing was deployed: that and merging to main wait for the owner.
