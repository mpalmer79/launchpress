# Changelog

## 2.11.0

Launchpress understands what you do before it makes a page, and the assistant can hold a conversation. No AI service, new storage, migration or cost. Saved pages stay as they are.

### Understanding your business

- **One reading of your sentence for everything**: first page, guide, editor, designs and assistant. It finds each kind of work, what you sell, your role, who it is for, place, price and contact, and keeps your own words. "Birth Assistant, Doula and Pampered Chef Consultant" is now two services and a product range, not a noodle shop called Birth Assistant.
- **"Did we get this right?"** appears before the designs when you do several things or a word is unclear. Correct what you do, choose one website, one for each, or a page about you. It stays away when your sentence is clear.
- **Pages for more than shops**: services, lessons, trades, consulting, portfolios, representatives, nonprofits, events and mixtures, each with fitting headlines, sections, buttons and drawings. Unknown work stays in your words with a neutral drawing.
- **Nothing made up.** No name, price, qualification or promise you did not give. What is missing is left out or marked.
- "What I do and what this page is for" in the editor opens the same form for a page that exists. Your own words stay, and Undo takes it back.

### Launch Assistant

- **It follows a conversation**: "make that warmer", "now for college students", "and with a 10% discount?". "New chat" starts again. Projects never share a talk.
- **It calculates** and shows how: discounts, packages, rates, revenue, profit, margin, markup, break-even, goals, deposits, tax, units, and the price that pays for your time and materials.
- **It writes and revises** headlines, introductions, bios, descriptions, posts, emails, messages and more, for your project or any business you describe. Every draft can be edited, copied, or applied after a yes.
- **107 topics** about business, websites, prices, marketing, photos and Launchpress itself.
- It says when it is not sure, asks which business you mean, and says plainly what it cannot do. It is still not a generative AI. New questions got a right answer about two times in three, see `docs/ASSISTANT_EVALUATION.md`.

### Fixed

- The strip of words repeated "Your business name" when there was none.
- "Product reveal" is "Offer reveal" on pages for services.
- "Portland, Oregon" and similar places are kept whole.

### Size

- The first page loads 64 KB more compressed scripts (13%). The assistant loads another 82 KB when it is first opened.

## 2.10.2

A release for reliability. No new storage, service or cost.

### Fixed

- **Orders in the example shops had no total.** Everything that included the main product said "We will confirm the total by email", on the page and in the email. The examples were built without the field that says a price is paid once. They now carry it, and a page without that field counts a price as paid once.
- Prices "per 30-minute lesson", "a lesson" and other units of one thing are added up too. Per month, per year and "and up" still are not, because their total is not known.
- With an option still open that could cost more, the order says "Total so far", and the email leaves the total out until it is chosen.
- A product with the same name as one of the samples was called a sample. It now has to have the sample's description as well.
- On phones of 360 pixels the menu for projects, cloud and files hung over the left edge. The menu and its button now have a name for screen readers.
- Buttons on phones and small tablets are at least 44 pixels high.

### Added

- **Preview as customer**, above the page in the editor and in the launch guide. It runs the page you download: product details, collections, options, amounts, totals, phone size. Pressing the order button shows the email your buyer would send, or where the checkout link leads. Nothing is sent, opened or paid.
- **Words for services.** A page led by lessons, visits or treatments says "Book a lesson", "Explore our services", "Session options" and "How your session works" in place of the words of a shop, also in ads, posts and printed pieces, in all seven languages. Shops that sell things keep their words, and so do Classic pages. A songbook or PDF beside the lessons is treated as a download, not as something to book.
- **The assistant answers from the project first**: prices with and without an option, what is on offer, colors, what is missing, what a number of sales brings in before costs, how to change the main picture and test the order button. Two questions in one get two answers.

### Tests

- New tests for order totals, the customer preview against the downloaded page, four numbered photos from upload to restored backup, order states and refunds, button sizes and the menu.

## 2.10.1

### Added

- **Up to eight photos**, in the first sentence, the launch guide and the editor. Each shows as a thumbnail at once. Choose the cover, change the order, replace or remove one. It works the same in all three places, with a mouse, a finger or a keyboard.
- A file that cannot be used is named with the reason: not a JPG, PNG or WebP, over 12 MB, damaged, already there, or no room. The others are still added, and the button says how many photos go on.
- The sentence and its photos survive a reload in the same tab until a page is made from them.
- "Pick a look" shows the business name, product and price Launchpress understood, to put right before a page is made.
- A notice board scene for lessons and services, in place of the market stall and the parcel.
- A short explanation of what is saved in this browser, backed up, in the private cloud, downloaded and online.

### Fixed

- Choosing one more photo in the editor deleted the photos already there. Four photos in the first sentence were all refused.
- The readiness score and the assistant said the main product had no photo while its cover photo was on the page. They now use the same picture the page shows. Products with a photo of their own keep it, and the guide offers photos you already added.
- A negative price reached the page and the launch week. One rule now holds everywhere: empty means "Price on request", 0 is a price, and anything else must be a number up to 999,999.99 with at most two decimals. Sale prices, other products and choices are checked too. A page with a price that breaks the rule cannot be downloaded.
- The bar at the bottom of a phone showed the price of the main product while something else was in the basket, and its button added the main product without being asked. It now shows the number of items and the total of the order.
- Looking at the ads or the promo of an example shop emptied its basket.
- A guitar teacher was offered candle photos. Without a clear category, the guide suggests a mix.
- "My business is ...", "Business name: ...", "under the name ..." and "trading as ..." are understood.

### Changed

- Amounts in Orders say that they count paid orders, and how many unpaid ones are not in them.
- On phones the page's name has its own line in the editor, and the buttons beside it are larger.
- The assistant's button says "Chat with our assistant" everywhere, also on phones, where it was only an icon. It looks the same on the first page, in the launch guide, in the editor and beside the example shops.
- It no longer floats over the page. It has its own place in each bar, and on phones a strip at the bottom, where the editor's Edit button joins it. On small laptops and tablets the editor's tabs move to a second row to make room.

## 2.10.0

### Added

- **Launch Assistant.** Ask about your business, brand, products, storefront, marketing or launch, and get an answer about the project you have open. It opens from the first page, the launch guide, the editor, the product list, the readiness score and the preview, and beside each example shop. See [docs/ASSISTANT.md](docs/ASSISTANT.md).
- Answers show your score, your products, your colors and a list that ticks itself off, and lead to the exact field.
- Suggested taglines, descriptions, colors, collections and policies are drafts. You edit one, see what it replaces and confirm. Undo takes it back.
- One question, three answers: the first page asks each example shop how to promote itself.

It is a built-in guide with fixed rules, not a generative AI. It uses no outside service, needs no account and saves no conversation. Pages, backups and cloud copies are unchanged.

### Hosting

- New versions of the production site are uploaded by a workflow at GitHub, started only by hand, and never go live by themselves. It takes the place of Cloudflare's own builds, which did not offer a restricted token. The app is unchanged. See [docs/UPLOAD_VERSION.md](docs/UPLOAD_VERSION.md).

## 2.9.0

### Added

- **Launch guide.** "Start My Launch" leads through five steps: business, brand, products, storefront and launch. The real page is beside the form the whole time. See [docs/LAUNCH_GUIDE.md](docs/LAUNCH_GUIDE.md).
- Six sample shops to start from, and sample products for twelve kinds of business. Opening one makes a new page and never replaces another.
- Six styles, a choice of typeface, and a primary and secondary color.
- A product list where you add, edit, copy, feature and remove products. Each can have a description, categories, facts, choices such as size or color, and a kind: physical, digital or service.
- The guide and the editor share one product format. About each product and Collections hold what you write in the guide, so the example shops and older pages can go on in the guide without losing anything.
- Up to three featured products stand large at the top of the shop. Digital products and services are marked as such.
- A readiness score from 0 to 100. It counts what is filled in, says what is missing and leads there. It predicts nothing.
- A Home button in the editor and the launch guide, also on phones. The Back button returns to the first page too. With a window open it closes only that window.
- 39 bundled photos. A page that shows one of them credits the photographer, and the downloads include the credits.

### Changed

- The first page starts with "From idea to launch-ready", "Start My Launch" and "Explore Examples". The sentence box is right below.
- The plain address always opens the first page, also for someone with saved pages. "Continue My Project" or "Resume My Launch" goes on where the work was. Refreshing, reopening a tab or saving the address of the editor (`/#editor`) or the guide (`/#launch`) still opens that view. Projects, drafts and sign-in are not touched.
- The private cloud keeps only the name of a sample photo. Sample shops can be saved there even on a site without photo storage.
- A product renamed in the editor keeps its words, its collections and its notes.

### Fixed

- Safari's engine wrote a notice each time the preview was drawn. Whether previews hear clicks is now asked once per visit.
- Finished pages no longer glide when someone has asked their device for less motion. In Firefox a click during the glide could be lost.
- A product whose name starts with the name of another, such as "Bowl" and "Bowl, large", no longer gets the words or the collections of the other.

Pages from earlier versions look exactly as they did apart from that, unless two of their products have such names.

## 2.8.0

### Added

- Choices for every product in the shop, not only the main one. Write `Choose size: 36, 37, 38` after a bar in About each product. A plus and a number adds to the price.
- Buyers pick them as buttons in the product window. The choice, and any extra cost, goes into the email order. Anything left open is asked for before the order can be sent.
- Boot sizes and colors in the Summit Supply Co. example, and candle colors in Bloom & Wick.

## 2.7.0

### Added

- About each product and Collections, two new boxes under Words. With them the page gets a shop: every product has its own words, facts and, for guides and patterns, a sample page. Buyers look at one collection at a time, open a product and add it to their order. Pages without them stay as they were.
- The page menu stays visible on phones when a page has a shop.
- The three example shops are complete. Bloom & Wick has six candles and gifts with an autumn collection. Summit Supply Co. has six pieces of kit with sizes and weights, and a sale. Nourish Kitchen has six guides with covers and sample pages, and two bundles.
- Use This Template makes your own editable copy of an example, beside your other pages. It has no email address, names the photographers, and reminds you to put in your own name and story.
- Return to Launchpress, in words, in every example.
- Room for eight product photos instead of six.

### Fixed

- After a promo or launch week video is saved, the check that plays it back stops reading before the file is let go. A slow device could report a missing file.

## 2.6.0

### Changed

- Someone new sees the first page much sooner. The sample photos, two thirds of what the browser had to load first, now come in behind it. On a slow phone connection the page showed after 2.6 seconds instead of 6.2, measured on a test machine. The editor still waits for them, so no page or download can miss one.

## 2.5.0

### Added

- "Make one like this" keeps the design and colors of the example, also when you write your own sentence over it.
- The first page ends with short answers about accounts, hosting, payment and photos, and a button back to the sentence.
- The page has a description for search engines and shared links, and an icon for the browser tab.

## 2.4.0

### Added

- Each example shop also shows its ads and plays its promo, with music. All of it is drawn by the editor from the same project.
- A part of the first page shows ads of the three shops side by side.

## 2.3.0

### Added

- The first page shows three example shops: Bloom & Wick, Summit Supply Co. and Nourish Kitchen. Each has its own look, photos, prices and a storefront to open and use, on a computer, tablet or phone, without an account. The shops, owners and quotes are fictional and say so.
- The examples are ordinary Launchpress pages, made with `npm run showcase`. They run apart from the app, so they cannot change saved projects, and they send and store nothing.
- "Make one like this" fills in the first sentence for a similar shop.
- Photo credits on the first page and in [docs/PHOTOS.md](docs/PHOTOS.md).
- The production site can be built by Cloudflare from GitHub. Each merge uploads a version, and the owner decides when visitors get it. See [docs/WORKERS_BUILDS.md](docs/WORKERS_BUILDS.md).
- Two workflows at GitHub, started only by hand, run the migrations and the first deployment, so nothing has to run on your computer. See [docs/FIRST_DEPLOYMENT.md](docs/FIRST_DEPLOYMENT.md).
- The build for OpenAI Sites refuses to run at Cloudflare, whose suggested commands would have published the wrong thing.

## 2.2.0

### Added

- Launchpress runs on its own at a free `workers.dev` address, with accounts, cloud copies and private files. OpenAI Sites is not needed. A domain of your own still works.
- A build command that checks your settings, explains mistakes in plain words, and refuses limits that could pass Cloudflare's free storage. `own:check`, `own:migrate` and `own:deploy` do the rest.
- Limits for accounts, sign-ups per network and per day, pages, photos, files, and storage requests per account and per month. All of them are checked on the server.
- A demonstration site removes accounts nobody opened for 30 days, and empty ones after 7. The account window says so.
- A demonstration can show the Paddle test plan without asking anyone to take it.
- Uploaded files must be what their name says, on a site of your own.
- [DEPLOYMENT.md](DEPLOYMENT.md), and documents about costs, security and test results.

### Changed

- On a site of your own, scripts, photos and fonts are static files that browsers keep. The worker went from about 1.7 MB to 75 KB, and opening the page needs one worker request instead of about thirty.
- Loading a cloud copy no longer unpacks and repacks it on the server.
- More protection headers on the page, and a request limit for each account.

### Fixed

- Photos sent at the same moment could take more room than one account has.
- A file name the server could not read answered "storage unavailable" instead of saying what is wrong.
- Requests that did not say how much they send were read before being refused.
- One home network with IPv6 counted as many different visitors for the sign-in limit.
- Firefox and Safari could read two words of a moving headline as one.

## 2.1.0

### Added

- More kinds of promo video: the full promo, a product reveal, one by one for every color, scent or product, how to order, and the sale price. Only the kinds your shop has facts for are offered.
- A short video for each day of the launch week, in the tall size for Reels, TikTok and Stories. Play it in place, save one, or save all seven in one ZIP.
- New pages open like a film: the headline arrives word by word, then the product shows each of its colors or scents once, by name, and comes to rest. Off for pages made before, until you turn on "Moving first screen" under Design.
- A photo story video for shops with two or more photos, with one line from the page on each.
- Photos in videos pan and zoom in different ways, and products lifted off their background float.
- The launch board plays your videos in a larger picture, one kind after the other.
- Out in the world: your flyer on a lit street poster, your sign at a market stall and your sticker on a packed parcel, on the board, in Ads and in the launch kit.
- More than one product. "Mugs for £24, bowls for £30 and plates for £18" becomes a page with all three. Each can have its own price, photo and checkout link, and there is a price list to print.
- Page address: once your page is online, paste its link. Printed codes and ready-made words lead to it, and shared links show your picture and name, with preview.png from the kit.
- Your launch week: seven days of posts, each with a picture and words made from your own facts. Tick them off, add reminders to your calendar, share from a phone, or download the week.
- Seasons: a garland and a greeting for eight holidays and seasons, on the page, ads and promo, in your own colors. One click takes it off.
- Ads and promos about any of your products, and a new ad that shows everything for sale. The launch kit has a post and a story for each product.
- An order form for shops that take orders by email: buyers pick amounts of each product, see the total and send one email. New shops have it on. Existing pages change only if you turn it on.
- New pages have more below the first screen: a strip of the shop's own words that slides with the scroll, a drawing for each color, scent or flavor, how to order by email, and the product in the last section. Pages made before keep their look until you turn on "Extra pictures" under Design.
- With your own photos, the page ends with one, and each color, scent or flavor can have a photo of its own, under Words.
- Buyers can tap a picture of a color or scent to add it to their order. The steps stand beside the order form.
- A new ad and promo scene shows every color, scent or flavor.
- Services say how to book instead of how to order. Other products get a drawing each.
- "$15 a walk" and similar prices are understood.
- Seven new drawings: guitar, plates and bowls, bag, boots, shoes, jar and wooden board.
- The first sentence understands scents and flavors: "soy candles in amber, fig and cedar".
- A paid plan for a site of your own, through Paddle in test mode. Designing and backups are free. Downloads and saving to the cloud need the plan. Off unless you set it up, and OpenAI Sites is unchanged.
- The first sentence understands sizes, colors and a sale: "T-shirts in small, medium and large for $25, on sale for $20 until January 5".
- Choices such as size, color or scent, with an extra cost where one is dearer. Buyers pick for each piece in the order form, and pasted order emails keep what they chose.
- Sales: type a lower price and a last day. The page, order form, ads, promo, posts and price sign show it with the normal price crossed out, and the page goes back by itself when it ends, even online.
- Pages, order forms, ads, promos, posts, captions and printed pieces in Spanish, French, German, Italian, Portuguese and Dutch, with prices written the local way.
- The first sentence can be typed in any of those languages, and the page, headline and drawing follow.
- A build for your own domain on Cloudflare, with passkey sign-in, backup codes, account deletion, and limits on accounts and storage. OpenAI Sites is unchanged.
- Customer words become an ad, a promo scene and a launch week post. Only words you type in are used.
- Photo studio: improve the light in a photo, or lift a product off a plain background so it stands on your shop's color on the page, ads and promo. It all happens on your device. A new page offers it right on the looks.
- Put your email, a payment link or your Instagram in the first sentence and it lands in the right place. Prices such as "£6 a loaf" are understood.
- Kind words from your customers and links to your other pages.
- Paste an order email into Orders and the form fills itself in. The next order number is suggested.
- Print papers for a paid order: a receipt, a packing slip with no price and a thank you card with the customer's name.
- Files for a print shop: tick one box and the PDFs carry color past the cut line, with the cut size marked. The launch kit has both kinds.
- 23 currencies. Type "£24", "24,50 €" or "₹1,500" and the page, ads, print, promo, planner and orders follow. Each order keeps the currency it was recorded in, and totals never mix two.
- Your own logo: on the page, ads, promo, printed pieces, scenes and board. Empty edges are cut away, it gets a plate where it would be hard to see, and its colors can color the whole shop.
- Promos with music: an original piece for each design, made in the browser, in the video and in the animated HTML. New pages have it on. Older pages stay silent until you turn it on.
- What is included gets small drawings, picked from your own words: a drop for fresh water, a camera for photos, a van for delivery. New pages only, in all seven languages. Lists they do not suit keep their numbers.

### Fixed

- The last section of new Grid pages lines up with the right edge.
- Leaving the promo just after pressing Play no longer causes a hidden error in Firefox.
- On phones, new Atelier, Nocturne and Market pages show the product before the order button, so buyers see it without scrolling. The price and button stay in the bar at the bottom.
- On phones, the promo comes before its settings, the settings are no longer cut off, and the Edit button no longer covers the page's order button. Tap the promo to play it.
- The sample phones on the first screen fit beside the sentence instead of running under the button and off the edge.
- The launch kit has the list ad when you sell several products and list nothing as included.
- Photos can be added in browsers that cannot make WebP pictures, such as Safari. They are kept as JPEG.

## 2.0.0

### Added

- First run: type one sentence, see your own offer in six designs, pick one. Photos can be added at the same step.
- Six storefront designs with four color sets each, plus custom colors: Atelier, Poster, Grid, Nocturne, Market and Fieldbook. Pages can have sections for contents, benefits, the maker, questions and a closing call.
- Drawings for 21 kinds of product, used until you add photos.
- Four ad layouts in four sizes, and a promo with real movement, all in the chosen design.
- One ZIP with the page, every ad, the promo, the logo, the board and the wording.
- The launch board: page, phone, ads, playing promo, logo, colors and type side by side. It opens after you pick a look, and can be saved as one picture.
- Things to print, as PDF at true size: flyer, price sign, business card, thank you card and sticker. They carry a QR code that opens your checkout link or email.
- Living pages: flames flicker, steam rises, records turn, and sections glide in. Visitors who ask for less motion see still pages.
- Colors from your own photo, a logo mark for every shop, and "Surprise me" for a new combination in one undo step.
- Undo and redo, and click any text on the page to edit it.
- Edit an order, and see the last six months.
- Browser tests on the production build (`npm run e2e`), also run by GitHub Actions, in Chromium, Firefox and WebKit.

### Changed

- Promos save as MP4 where the browser can record it, and WebM elsewhere.
- New workspace. The preview is always visible, and phones get bottom tabs and an editing sheet.
- Ordinary sentences are understood far better, with units such as "per hour" and "and up".
- Photos are kept in IndexedDB, so they no longer fill the 5 MB browser storage. If that is not available they are stored as before.
- Backups over 10 MB can be imported.

- Custom photos in the cloud copy are stored as separate private files, so they no longer count toward the 1.5 MB workspace limit. Unused photos are cleared by later saves, and deleting the cloud copy deletes its photos.
- Loading a cloud copy that does not fit in browser storage now explains the problem and keeps the earlier recovery copy.

### Upgrade notes

- Pages made before 2.0 keep their old look, called Classic, until you choose a new one.
- The first visit moves photos out of the saved text. **Download a backup before rolling back to 1.7**, because 1.7 cannot read the moved photos. It also ignores the new design fields.
- No database migration. The existing `BUCKET` binding is used.
- Older cloud copies still load. Their photos move on the next cloud save. Backups keep photos inside the file, as before.
- Tabs still open on 1.7 cannot load a copy saved by this version until they are reloaded. Rolling the site back to 1.7 has the same effect on those copies.

## 1.7.0

### Fixed

- Accounts sharing a browser no longer see each other's projects or overwrite each other's cloud copy. Browser storage is now per account, and the server rejects requests from a page opened under a different account.
- Profit planner updates and saves as you type.
- Idea parser keeps the price and name when they follow the contents, handles quoted names, and keeps text after a second "including" or "for".
- Prices display as currency ($19.50, $1,200).
- Damaged cloud copies now show an error instead of a blank message.

### Added

- Delete a project, an order, a customer, the cloud copy or the local recovery copy.
- A prompt to attach projects saved before 1.7, or while signed out, to the current account.
- Sign-in link in the cloud and files panels.
- Content Security Policy on the app page.
- `npm test`, `npm run typecheck`, `npm run check` and a GitHub Actions workflow.

### Changed

- Scripts and photos are revalidated instead of downloaded on every visit.
- The main script moved from `index.html` to `frontend/app.js`.
- Unused UI components, helpers, examples and their packages were removed. Remaining packages were upgraded.

### Upgrade notes

- No database migration.
- Browser projects from 1.6 appear in a banner after signing in. Choose "Add to this account" to keep them.
- If the account also has a cloud copy, load it before saving, since 1.7 cannot tell which account the old browser copy belonged to.
- Tabs still open on 1.6 must be reloaded before they can use cloud features.
