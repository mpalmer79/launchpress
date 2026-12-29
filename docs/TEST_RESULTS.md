# Test results for 2.2.0

The production build through Cloudflare came later, with its own tests. See [WORKERS_BUILDS.md](WORKERS_BUILDS.md).

Versions 2.3.0 to 2.8.0 added 16 unit tests and 22 browser tests for the first page, its example shops and the shop on a page. See `stories.test.mjs` and `catalog.test.mjs` in `tests/` and `tests/e2e/`. Version 2.9.0 added tests for the launch guide, in `guide.test.mjs` and `tests/e2e/launch-*.test.mjs`. The numbers below are from 2.2.0. Version 2.10.0 added 16 unit tests and 8 browser tests for the Launch Assistant, in `assistant.test.mjs`: every question and wording, typing mistakes, unknown questions, the three example shops, one project never showing in another, markup as text, changes only after a yes, Undo, places to go, phones, accessibility and no requests to anyone.

Version 2.10.1 added 13 unit tests in `release.test.mjs` and 8 browser tests, in `tests/e2e/photos.test.mjs` and `stories.test.mjs`: photos, prices, the order bar, the example basket and service businesses. 12 of the 13 unit tests fail on 2.10.0. The other one checks that the assistant is never in a downloaded page.

Version 2.10.2 added 10 unit tests in `pricing.test.mjs`, one in `assistant.test.mjs`, and 8 browser tests: six in `tests/e2e/tryout.test.mjs` (order totals, the customer preview, the menu, button sizes), one in `photos.test.mjs` (four numbered photos, from upload to restored backup) and one in `data.test.mjs` (a $50 order, paid and refunded). The tests for the reported totals fail on 2.10.1.

Version 2.11.0 added 58 unit tests and 9 browser tests. `understanding.test.mjs`: 24 kinds of seller, 23 descriptions written later, other word orders, capitals and slips, 56 pairs of unrelated work, and that no page claims what nobody said. `assistant-talk.test.mjs`: 442 questions, sums, whole talks, and every question again after another subject. In `tests/e2e/`: the confirmation, photos from the first page to the download, two projects side by side, and the assistant with nothing changed before a yes, on desktop and phone.

Run on 27 December 2026, on Linux with Node 22 and Chromium. GitHub Actions repeats them on every pull request, with Firefox, Safari's engine and Windows as well.

| Check | Command | Result |
|---|---|---|
| Unit and security tests | `npm test` | 151 passed, 0 failed (131 before this version) |
| Types, lint, OpenAI Sites build | `npm run check` | Passed |
| Browser tests, both builds | `npm run e2e` | 62 passed, 0 failed |
| Browser tests on the build for your own site | `npm run e2e:own` | 42 passed, 0 failed |
| Build and dry run for `workers.dev` | `npm run own`, `npm run own:check` | Passed. 75 KB worker, about 22 KB compressed |
| Database migrations on an empty database | `wrangler d1 migrations apply` | 5 of 5 applied, locally |
| Hourly clearing | Triggered in Cloudflare's local runtime | Old account removed, new one kept |
| Pages made by earlier versions | 147 pages compared | Identical |
| Packages that ship | `npm audit --omit=dev` | No known problems |

## What the new tests cover

- **A whole visit, on desktop and phone:** type a sentence, add a photo, look at every section, download the kit as a ZIP, make an account with a passkey, record an order, save to the cloud, upload a private file and get it back unchanged, find everything on a second device, and see that another account finds nothing.
- **Accounts stay apart:** reading, changing or deleting another account's pages, photos and files, with forged headers, a wrong account tag and database commands as text.
- **Other sites:** seven kinds of wrong request are refused.
- **Limits:** accounts, sign-ups, uploads that arrive together, daily and monthly storage requests, page size, file size and file type.
- **Clearing and deleting:** what goes, what stays, and what happens when storage fails halfway.
- **The address:** sign-up and sign-in work at `https://launchpress.palmerai.workers.dev`, and passkeys from any other address, also on the same subdomain, are refused.
- **Settings:** wrong addresses, unsafe limits, live payment keys and secrets are refused by the build.

## Not tested

- **The real Cloudflare.** Nothing was deployed. Everything ran in Cloudflare's own local runtime, with its local database and storage. CPU limits, rate limits across locations and the real free allowances only show after a deployment.
- **Real fingerprints and phones.** Passkeys were tested with Chromium's built-in test device and a software key.
- **Paddle's real sandbox.** A stand-in answers in the tests.
- **The dashboard steps** in DEPLOYMENT.md. They follow Cloudflare's documentation, but nobody has clicked through them for this version. Names of menus may differ.
