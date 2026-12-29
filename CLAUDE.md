# Working guide

Launchpress is a storefront builder. Read `README.md` for features and setup.

## Commands

- `npm ci`: install
- `npm test`: fast tests, no build needed
- `npm run check`: tests, types, lint, build. Must pass before every commit.
- `npm run e2e`: Chromium tests against the last build. Run after `npm run build`. Must pass before every push. `npm run e2e data` runs one file. `E2E_BROWSER=firefox` or `webkit` picks another engine, as GitHub Actions does.
- `npm run own`: build for a site of your own in `dist/own`. Setup in `DEPLOYMENT.md`. Never deploys. `npm run own:check` is a dry run. `own:migrate` and `own:deploy` change the live site: only when the owner asks.
- `npm run cloudflare:build`, `cloudflare:check`: the production site from `cloudflare.production.json`, without R2. `cloudflare:upload` is for the workflow `upload-version.yml`: it uploads a version and never makes it live. See `docs/UPLOAD_VERSION.md`.
- `scripts/launch.mjs`: the checks in the three production workflows, `migrate-production.yml`, `deploy-production.yml` and `upload-version.yml`. Only the owner starts those, by hand. Never start them, and never add another trigger. See `docs/FIRST_DEPLOYMENT.md`.
- `npm run showcase`: makes the example shops and their promos in `public/showcase` again from `scripts/showcase`. Run it after changing a design, or a test fails. `npm run showcase pictures` also takes their pictures and draws their ads again (Chromium and ImageMagick).
- `npm run e2e:own`: the browser tests against that build.
- `npm run preview`: the whole app in one file that opens from disk, in `dist/preview/`.
- `npm run dev`: local app. Mock sign-in at `/signin-with-chatgpt?return_to=/`.

## Layout

| Path | Purpose |
|---|---|
| `frontend/` | The whole UI: plain HTML, CSS and browser scripts, no framework |
| `frontend/writer.js` | Reads the sentence, writes headlines and ad wording |
| `frontend/design.js`, `templates.js` | Six designs, colors, drawings, and the page they make |
| `frontend/ads.js` | One canvas painter for ads and promos, and the ZIP |
| `frontend/music.js` | Original promo music for each design, and its player |
| `frontend/store.js` | Photos in IndexedDB |
| `frontend/shell.js` | Preview, undo, panels, downloads, first run |
| `frontend/board.js` | Launch board, Surprise me, photo colors, logo and board files |
| `frontend/stories.js` | The three fictional example shops on the first page, and the window they open in |
| `frontend/tryout.js`, `public/showcase/tryout.html` | Preview as customer: the exported page in a frame of its own, where links are shown and never followed |
| `frontend/print.js` | Things to print, QR codes and the PDF writer |
| `frontend/scenes.js` | Drawn scenes holding the printed pieces |
| `frontend/season.js` | Garland and greeting for holidays and seasons |
| `frontend/words.js` | The words Launchpress adds, in seven languages, and how each writes prices |
| `frontend/tongues.js` | Reads a first sentence typed in Spanish, French, German, Italian, Portuguese or Dutch |
| `frontend/sale.js` | Sale price and last day, on the page, ads, posts and price sign |
| `frontend/basket.js` | Email order form on the page, customer quotes, social links |
| `frontend/extras.js` | Strip of words, drawn colors and scents, small drawings for what is included, how to order, and the product in the last section |
| `frontend/catalog.js` | The shop on a page: details, collections and the product window. Class names there must not clash with any design's |
| `frontend/reels.js` | Kinds of short video, the video for each day of the launch week, and the recorder behind them |
| `frontend/presets.js` | Launch guide: all choices, styles, voices, sample shops, and sample photos with credits. Data only |
| `frontend/products.js` | The products as one list for the guide, read from and written to the fields the editor has |
| `frontend/readiness.js` | What counts toward the readiness score, and what each step needs. No screen code |
| `frontend/trades.js` | Kinds of work and their words, companies with representatives, words a spelling check leaves alone. Data only. `scripts/near-words.mjs` makes that last list again |
| `frontend/insight.js` | `understand(text)`: a business description as data. The only place that reads one. See `docs/UNDERSTANDING.md` |
| `frontend/confirm.js` | "Did we get this right?", before the designs and for a page that exists |
| `frontend/brief.js` | From that data to page fields, and what a page with a `brief` does differently |
| `frontend/drawings.js` | Drawings for kinds of work |
| `frontend/talk.js` | The assistant's conversation: parts of a message, which business, follow-ups. `talk()` returns data |
| `frontend/sums.js`, `compose.js`, `handbook.js` | Its arithmetic, its drafts, and its topics (data only) |
| `frontend/knowledge.js` | Questions about the open project, with their wordings, advice for each kind of business, general rules. Data only. See `docs/ASSISTANT.md` |
| `frontend/advisor.js` | Its engine: understands a question, reads the project, gives an answer as data. No screen code, no network |
| `frontend/assistant.js` | Its panel: draws answers, leads to the right screen, applies a suggestion after a yes |
| `frontend/wizard.js` | The five steps and the preview beside them. See `docs/LAUNCH_GUIDE.md` |
| `frontend/home.js` | Which view is open, its address (`/`, `/#editor`, `/#launch`), the Home buttons and Continue |
| `frontend/retouch.js` | Better light and background removal for photos, on the device |
| `frontend/week.js` | Seven days of posts, calendar file and week ZIP |
| `frontend/fonts.js` | Embedded fonts, generated. Notices in `docs/FONTS.md` |
| `worker/index.ts` | Serves `frontend/` and routes the three API endpoints |
| `worker/storage.mjs` | `/api/workspace`: one JSON workspace per user, in D1 |
| `worker/files.mjs` | `/api/products`: private product files, in R2 and D1 |
| `worker/photos.mjs` | `/api/photos`: custom storefront photos, in R2 only |
| `worker/own.ts`, `worker/passkeys.mjs` | Entry, passkey sign-in and hourly clearing for a site of your own. Not used by OpenAI Sites |
| `worker/limits.mjs` | Counters in D1 that cap storage requests and sign-ups there |
| `worker/page.ts` | The page and its Content Security Policy, for both builds |
| `scripts/own-site.mjs` | Checks `own-site.json`, writes the worker, static files and Wrangler settings to `dist/own` |
| `frontend/passkey.js` | Account window, shown only on that site |
| `worker/billing.mjs`, `frontend/billing.js` | The paid plan on a site of your own, through Paddle's test mode. See `docs/BILLING.md` |
| `worker/account.mjs` | Opaque account tag used by page, storage and API |
| `db/schema.ts`, `drizzle/` | Schema and migrations |
| `tests/` | Node test runner. Client tests run the real scripts in a mock DOM. `tests/e2e/` uses a real browser |
| `app/` | Placeholder that vinext needs to build. Not the UI |
| `scripts/`, `.openai/`, `vite.config.ts` | OpenAI Sites scaffolding. Leave alone unless the task is hosting |

## Things that will bite you

- Frontend scripts share one global scope and load in this order: `app`, `writer`, `fonts`, `trades`, `design`, `drawings`, `season`, `words`, `tongues`, `templates`, `sale`, `basket`, `extras`, `catalog`, `insight`, `brief`, `media`, `presets`, `products`, `retouch`, `ads`, `sales`, `music`, `motion`, `store`, `shell`, `confirm`, `stories`, `tryout`, `board`, `print`, `scenes`, `week`, `reels`, `readiness`, `knowledge`, `advisor`, `wizard`, `home`, `assistant`, `studio`, `cloud`, `files`, `passkey`, `billing`. Two files cannot declare the same top-level name. A new script must be added to `index.html`, the asset map in `worker/index.ts`, and the list in `tests/browser.mjs`.
- `photos.js` loads on its own after `media.js`, so someone new sees the first page without waiting for it. Use `samplePhotos`, never `photos`, and wrap anything that could show or save one in `withSamples()`. The editor does not open before they are in.
- `sums`, `handbook`, `compose` and `talk` are not in that order: they are listed in `data-helper` on `<body>` and load when the assistant opens. Other scripts must not need them.
- A project with a `brief` came from `understand()`. One without it must keep its exact page. A drawing in `drawings.js` must not reuse a name from `kindArt`.
- Never add a customer's sentence as a rule. Add the general rule, and new wordings to `tests/understanding.test.mjs` or `tests/assistant-questions.mjs`. Record the first run of a new set in `docs/ASSISTANT_EVALUATION.md`.
- `ids` in `app.js` is extended in `studio.js`. Every id is a saved project field and needs a matching element. New fields need a default so older backups still import, plus an input listener.
- A project without a `template` is "Classic" and must keep its exact 1.7 output. `tests/fixtures/workspace-1.7.json` proves it. Never edit that file.
- `drawPromo`, `drawStudio`, `drawMovie`, `loadFonts`, `loadFrames`, `composeSound`, `soundPlayer`, `basketOrder` and `endSale` are copied into exported HTML with `toString()`. They must not use outside variables.
- The page has a Content Security Policy. Inline scripts and outside hosts are blocked.
- In saved browser text a photo is a `local:<id>` reference to IndexedDB. Write that text with `snapshot()` only, after `keepPhotos()`. References must never reach `projects` in use, backups or exports.
- Moving parts of drawings have `lp` classes, animated in `pageCss`. The preview allows no scripts (Safari needs the permission for clicks, and the page's security policy still blocks them), so browser tests cannot retry clicks inside it: wait for animations first.
- The example shops are made up and must say so, on the first page and inside each example. They run in a frame with `sandbox="allow-scripts"` only. Never add `allow-same-origin`: it would let them reach saved projects. Every photo there needs its line in `credits` and `docs/PHOTOS.md`.
- Products live in the old fields: the first in `item`, `price` and so on, the others in `others`. What is said about each one is in `details` and `collections`, by name. `catalog` only adds the kind, what is included and whether it is featured. Change them together with `writeProducts()`. A project without `catalog` must keep its exact page.
- Sample photos in `public/launch` are recognized by `mark` in `presets.js`. After changing a file, update its mark, or a test fails. Their credits must stay on exported pages and in `docs/PHOTOS.md`.
- `/` always opens the first page, also for someone with saved pages. `/#editor` and `/#launch` open those views, so refresh and restored tabs work. Any code that opens or closes a view calls `markPlace()`, and code that clears its own address uses `viewPath()`.
- The Launch Assistant's only score is `readiness()`. A question in `adviceQuestions` needs an answer with the same name in `adviceAnswers`. Answers are plain data: `assistant.js` puts every word through `esc()`. Drafts use facts the project has, and `[brackets]` for what only the seller knows. Every change goes through `applyCoach()` after someone confirmed it. It never reads orders or planner numbers, saves no talk, and starts again when another project opens (`openings`).
- `data-edit` attributes are for the preview only and must not reach exports.
- Custom photos are data URLs in memory and in backups, but `cloud:<sha-256>` references in the cloud JSON. `cloud.js` swaps them on save and load. References must never reach `projects`, backups or exports.
- The gallery is `photoKeys`: up to eight, packed without gaps, with `cover` as an index into it. Change it only through `galleryFields()` or `writeGallery()`, which keep the cover and `cutouts` with their photo. Add files through `takePhotos()`, which names each one it refuses. Draw it with `photoBoard()` and run its buttons with `photoAction()`.
- `tryPage()` is `page()` plus `tryGuard`, and nothing else may differ, or the customer preview stops telling the truth. Its frame has `sandbox="allow-scripts"` only.
- `serviceLevel(d)` in `extras.js` says how much of a page is about services. `tell()` swaps shop words for service words by it, so write the shop word and add its service word to `leadWords` or `serviceWords` there, with translations in `words.js`.
- `isOnce(d)` answers "is this price paid once". Never compare `term` with "One time": pages without the field exist.
- `products(d).photo` is a product's own picture and gets written back. To ask whether a product has a picture, use `pictureOf(d,p)`: the main product also has the gallery's cover.
- Every price goes through `goodPrice()` in `app.js`. A price that breaks it stays in its field, never shows on anything made from it, and `missing()` stops the download.
- Pictures are WebP, or JPEG and PNG from Safari. A product photo (`shotA` to `shotH`) belongs to the name on the same line of `shotNames`. The fields that hold a picture are `imageKeys` in `media.js` and `photoRefs` in `worker/photos.mjs`. Keep both lists the same, or cleanup deletes pictures in use.
- A site of your own serves scripts as static files with a hash in their name, straight from `index.html`. Only `/`, `/api/*` and `/checkout*` reach the worker. Its R2 bucket goes through `metered()`; only `erase()` and `tidy()` use the raw one.
- A free worker gets 10 ms of CPU and 50 database questions per request. Do not parse or rebuild the saved workspace when loading it.
- `PLAN_OPEN` shows the plan without asking for it. `TIDY` lets the hourly job delete idle accounts. Both are for demonstrations.
- The plan is off unless `PADDLE_PRICE` is set. Then a new download button must go in `planButtons` in `billing.js`, and a new route that adds to the cloud in `paidCalls` in `passkeys.mjs`. Loading, deleting and backups stay free. The Paddle address is the sandbox on purpose: going live is the owner's decision.
- Each cloud save clears unused photos older than a day. A client must send again any photo the current cloud copy does not use, or cleanup could remove it.

## Rules that must not break

1. Use `store(key)` for browser storage. The bare `press2`, `pressRecovery` and `pressCloudVersion` keys are only for signed-out use and the one-time import in `studio.js`.
2. Every API route checks the owner header, `X-Launchpress`, `sec-fetch-site` and `X-Launchpress-Account`.
3. Cloud saves send the revision they were based on. Deleting keeps the row and raises the revision, so a stale device can never match.
4. Orders, customers, planner numbers and private files never appear in exported pages, ads or promos.
5. Pass user text through `esc()` before putting it in HTML.
6. Deploy the `worker/index.ts` build to OpenAI Sites only, because the owner header can be forged elsewhere. Anywhere else, use the `worker/own.ts` build: only `guard()` in `worker/passkeys.mjs` may set that header.
7. Bug fixes come with a test that fails without the fix. Never edit an applied migration; add a new one.

## Style

- Match the compact style in `frontend/`. Do not reformat files you are not changing.
- Plain words in the UI. No em dashes in UI text, docs or commit messages.

## Known limits, in suggested order

1. Launchpress does not host pages. Sellers must put the file online themselves.
2. The first sentence is read in seven Latin-script languages, best in English. The editor itself is in English only.
3. The embedded fonts cover Latin letters. Other scripts fall back to system fonts.
4. On OpenAI Sites there is no total storage cap per user for private files (8 MB per file) or custom photos (500 KB per photo). A site of your own has caps, set in `own-site.json`.
5. Browsers without H.264 recording save promos as WebM, which some apps do not accept.
6. Refunds are full amounts only.
