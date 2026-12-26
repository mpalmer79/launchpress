# Launchpress

Type one sentence about what you sell. Get a designed sales page, matching ads and a promo video, plus a profit plan and a private order log.

![One sentence, six designs of your own page](docs/screenshots/after-looks.jpg)

## What it does

- **Storefront:** six designs with four color sets each. Click any text to edit it. Exports as a single HTML file that works offline.
- **Ads:** four layouts in four sizes (PNG), a fifth that shows everything for sale, and ads about any one product, in the same design, plus social, ad and email wording.
- **Promo:** a short video with original music, or silent, saved as MP4 or WebM, or animated HTML.
- **Board:** everything side by side, with a logo mark or your own logo, and colors that can come from your own photo.
- **Photo studio:** better light in one tap, and products lifted off a plain background onto your shop's color. Photos are not uploaded for this.
- **Things to print:** flyer, price sign, business card, thank you card, sticker and, with several products, a price list as PDF at true size, with a QR code that opens your page once it is online, or your checkout link or email. One tick makes files for a print shop, with color past the cut line.
- **Scenes:** a street poster, a market stall and a packed parcel, drawn with your real designs in them (PNG).
- **Launch kit:** one ZIP with all of the above.
- **Launch plan:** checklist, monthly profit planner, and a launch week: seven posts with pictures, words and calendar reminders.
- **Sales:** a lower price with a last day, shown everywhere with the normal price crossed out. The page goes back by itself.
- **Seasons:** a garland and greeting for holidays, on the page, ads and promo, in your own colors.
- **Order form:** buyers pick products, sizes and colors and send one email order, with no server behind it.
- **Orders:** manual order records you can edit, printed receipts and packing slips, a monthly overview, delivery queue, customer history and CSV export.
- **Private cloud and files:** signed-in users can save their workspace and product files.

It uses only what the seller typed: no made-up reviews, numbers or guarantees. It never takes payments and never sends email. Orders are recorded by hand, and exported pages link to the seller's own checkout.

## Run it

Needs Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open the printed address. To test cloud features locally, visit `/signin-with-chatgpt?return_to=/`, which signs in a mock user.

Cloud features also need the local database. Build once, then apply each migration in order:

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_unusual_hercules.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_past_pride.sql
```

## See it without installing anything

Every run of the checks on GitHub makes a preview: the whole app in one file. Open the repository's Actions tab, choose the latest run and download `launchpress-preview` at the bottom. Unzip it and open the file in a browser on a computer. `npm run preview` makes the same file locally.

Work is saved in that browser only. Cloud copies and private product files need the real server.

## Check it

```sh
npm run check
```

Runs the tests, type check, lint and build. After a build, `npm run e2e` tests the real thing in Chromium with a temporary database. On a new machine, run `npx playwright install chromium` once first. GitHub Actions runs both on every push and pull request.

The shipped fonts are open. Their notices are in [docs/FONTS.md](docs/FONTS.md).

## Hosting

Built for OpenAI Sites, which signs users in and sets the `oai-authenticated-user-id` header. **The API trusts that header.** On any other host, anyone could forge it and read another user's customers and files. Never put that build anywhere else.

For your own domain on Cloudflare there is a separate build with a passkey sign-in. See [docs/OWN_SITE.md](docs/OWN_SITE.md). It can sell a plan through Paddle, in test mode only for now: [docs/BILLING.md](docs/BILLING.md).

Hosting details from the original starter are in [docs/openai-sites.md](docs/openai-sites.md).

See [CHANGELOG.md](CHANGELOG.md) for what changed and [CLAUDE.md](CLAUDE.md) for the working guide.
