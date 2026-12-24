# Launchpress

Describe an offer, get a sales page, a set of ads, a promo video, a profit plan and a private order log.

## What it does

- **Storefront:** turns one sentence into an editable sales page and exports it as a single HTML file.
- **Ad kit:** four graphic sizes (PNG) plus social, ad and email copy.
- **Motion:** a short silent promo, saved as video or animated HTML.
- **Launch plan:** checklist and monthly profit planner.
- **Sales:** manual order records, delivery queue, customer history and CSV export.
- **Private cloud and files:** signed-in users can save their workspace and product files.

Launchpress never takes payments and never sends email. Orders are recorded by hand, and exported pages link to the seller's own checkout.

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

## Check it

```sh
npm run check
```

Runs the tests, type check, lint and build. GitHub Actions runs the same command on every push and pull request.

## Hosting

Built for OpenAI Sites, which signs users in and sets the `oai-authenticated-user-id` header. **The API trusts that header.** On any other host, anyone could forge it and read another user's customers and files. Replace the sign-in layer before moving to Railway, Vercel or plain Cloudflare.

Hosting details from the original starter are in [docs/openai-sites.md](docs/openai-sites.md).

See [CHANGELOG.md](CHANGELOG.md) for what changed and [CLAUDE.md](CLAUDE.md) for the working guide.
