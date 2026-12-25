# Working guide

Launchpress is a storefront builder. Read `README.md` for features and setup.

## Commands

- `npm ci`: install
- `npm test`: fast tests, no build needed
- `npm run check`: tests, types, lint, build. Must pass before every commit.
- `npm run dev`: local app. Mock sign-in at `/signin-with-chatgpt?return_to=/`.

## Layout

| Path | Purpose |
|---|---|
| `frontend/` | The whole UI: plain HTML, CSS and browser scripts, no framework |
| `worker/index.ts` | Serves `frontend/` and routes the three API endpoints |
| `worker/storage.mjs` | `/api/workspace`: one JSON workspace per user, in D1 |
| `worker/files.mjs` | `/api/products`: private product files, in R2 and D1 |
| `worker/photos.mjs` | `/api/photos`: custom storefront photos, in R2 only |
| `worker/account.mjs` | Opaque account tag used by page, storage and API |
| `db/schema.ts`, `drizzle/` | Schema and migrations |
| `tests/` | Node test runner. Client tests run the real scripts in a mock DOM |
| `app/` | Placeholder that vinext needs to build. Not the UI |
| `scripts/`, `.openai/`, `vite.config.ts` | OpenAI Sites scaffolding. Leave alone unless the task is hosting |

## Things that will bite you

- Frontend scripts share one global scope and load in this order: `app`, `media` (with `photos` prepended by the worker), `sales`, `motion`, `studio`, `cloud`, `files`. A new script must be added to `index.html`, the asset map in `worker/index.ts`, and the list in `tests/browser.mjs`.
- `ids` in `app.js` is extended in `studio.js`. Every id is a saved project field and needs a matching element. New fields need a default so older backups still import, plus an input listener.
- `drawPromo` and `loadFrames` are copied into exported HTML with `toString()`. They must not use outside variables.
- The page has a Content Security Policy. Inline scripts and outside hosts are blocked.

- Custom photos are data URLs in the browser and in backups, but `cloud:<sha-256>` references in the cloud JSON. `cloud.js` swaps them on save and load. References must never reach `projects`, backups or exports.
- Each cloud save clears unused photos older than a day. A client must send again any photo the current cloud copy does not use, or cleanup could remove it.

## Rules that must not break

1. Use `store(key)` for browser storage. The bare `press2`, `pressRecovery` and `pressCloudVersion` keys are only for signed-out use and the one-time import in `studio.js`.
2. Every API route checks the owner header, `X-Launchpress`, `sec-fetch-site` and `X-Launchpress-Account`.
3. Cloud saves send the revision they were based on. Deleting keeps the row and raises the revision, so a stale device can never match.
4. Orders, customers, planner numbers and private files never appear in exported pages, ads or promos.
5. Pass user text through `esc()` before putting it in HTML.
6. Do not deploy outside OpenAI Sites until sign-in is replaced. The owner header can be forged elsewhere.
7. Bug fixes come with a test that fails without the fix. Never edit an applied migration; add a new one.

## Style

- Match the compact style in `frontend/`. Do not reformat files you are not changing.
- Plain words in the UI. No em dashes in UI text, docs or commit messages.

## Known limits, in suggested order

1. Browser storage still holds photos inside the projects and is usually capped near 5 MB, shared with the recovery copy. Moving photos to IndexedDB would lift that.
2. Order records cannot be edited, only deleted and re-entered.
3. No total storage cap per user for private files (8 MB per file) or custom photos (500 KB per photo).
4. No automated browser test. Client tests use a mock DOM.
5. Refunds are full amounts only.
