# Production through Cloudflare Workers Builds

> **Not in use.** The connection form did not offer the restricted token from below, and the one Cloudflare makes by itself can do more than it should. New versions go through GitHub instead: [UPLOAD_VERSION.md](UPLOAD_VERSION.md). Do not connect Workers Builds while that is so. This page stays for the day the form takes a restricted token.

How `https://launchpress.palmerai.workers.dev` is built from GitHub. Every merge to `main` uploads a new version. **Nobody sees it until you promote it.** Database changes are always a step of their own.

```mermaid
flowchart LR
  M[Merge to main] --> B[Workers Builds]
  B -->|npm run cloudflare:build| C[Checked build]
  C -->|npm run cloudflare:upload| V[New version, not live]
  V -->|you promote it| L[Visitors]
  Y[You, at GitHub] -->|Migrate production database| D[(D1)]
  D --> L
```

The settings are in [cloudflare.production.json](../cloudflare.production.json): the address, no R2, and the limits. The build stops if the result has another address, R2, preview addresses, billing, a secret, or anything but one database bound as `DB`.

## Never use Cloudflare's suggested commands

**Do not leave the deploy command at `npx wrangler deploy`.** Cloudflare takes this project for a Next.js site, because the OpenAI Sites version needs that package. It would rewrite the project and publish the wrong thing. If the default runs by mistake, `npm run build` refuses at Cloudflare and the build fails before anything is sent.

## Order for the first time

Cloudflare cannot upload a version of a worker that does not exist, and a worker's build settings are on its own page. So the first deployment comes before the connection. Each LIVE step needs the owner's decision.

1. **LIVE:** the migrations and the first deployment, both from GitHub in your browser: [FIRST_DEPLOYMENT.md](FIRST_DEPLOYMENT.md).
2. Try the site, as in step 9 of [DEPLOYMENT.md](../DEPLOYMENT.md).
3. Make the build token, below, or use the one you have.
4. Connect GitHub with the settings below. If a build starts at once, it only uploads a version.

Do not use **Create application > Import a repository**. That is for new workers and deploys as its last step.

## The build token

Do not let Cloudflare create one. Its own token can also edit KV and R2.

**My Profile > API Tokens > Create Token > Create Custom Token**

| Field | Value |
|---|---|
| Name | `launchpress-builds` |
| Permission | Account, Workers Scripts, **Edit** |
| Account resources | Include, only the account with `palmerai` |
| Account Settings, Zones, D1, R2, KV, Billing | **None** |

Choose it later in the build settings. Never put it in this repository, a chat or a build variable.

- One permission is enough for Wrangler when `CLOUDFLARE_ACCOUNT_ID` is set. Without it, Wrangler looks the account up, and this token is refused. Add **Account Settings, Read** only if a build log from Cloudflare names it.
- It can bind the database that is already there, but not query, change or delete it through the D1 API. Migrations fail with it, on purpose.
- It reaches every worker in the account, and it could deploy. That nothing goes live by itself comes from the upload command, not from the token.
- Cloudflare has narrower roles for one worker, but its documentation says Workers Builds takes user tokens only for now. When that changes, use Editor for `launchpress` alone.

## Dashboard settings

**Workers & Pages > launchpress > Settings > Build > Connect.** Labels can differ a little.

| Setting | Value |
|---|---|
| Git repository | `mpalmer79/launchpress` |
| Production branch | `main` |
| Build command | `npm ci && npm run cloudflare:build` |
| Deploy command | `npm run cloudflare:upload` |
| Builds for other branches, also called **Enable Preview Builds** | **Off** |
| Command for other branches, if one is required | `npm run cloudflare:upload`. It refuses any branch but `main`. |
| Root directory | Empty, or `/` |
| API token | `launchpress-builds` |
| Build cache | Off |
| Build watch paths | Leave as they are |

**Build variables** (not secrets, and not the worker's own variables):

| Name | Value |
|---|---|
| `D1_DATABASE_ID` | The id of the database. It stays out of the repository. |
| `SKIP_DEPENDENCY_INSTALL` | `1`, because the build command installs exactly what the lock file says |
| `CLOUDFLARE_ACCOUNT_ID` | The account id, from the **Workers & Pages** overview. It is not a secret. |

Node 22 comes from `.node-version`. Under **Settings > Domains & Routes**, `workers.dev` is on and **Preview URLs** (or **Version URLs**) is off. Do not change variables or bindings in the dashboard: the next version replaces them.

## Each release after that

1. Merge a pull request. The ruleset asks for the six checks.
2. Look at the build log. It must say `Checked: ... no R2, no billing and no secrets.` and `Uploaded, not live.` The version carries the commit as its tag.
3. **New file in `drizzle/`?** Run **Migrate production database** at GitHub before promoting. Migrations here only add, so the version that is live keeps working.
4. **LIVE:** promote it. In the dashboard, open **Deployments** and deploy the version at 100%.

5. **Changed the hourly job or the address?** Those are not part of a version. After promoting, change them in the worker's settings in the dashboard as well.

**To go back:** deploy the earlier version the same way.

## What was checked, and how

| Claim | Proof |
|---|---|
| Built from committed files | GitHub's `check` and `windows` jobs build it from a clean checkout. Only the database id is given from outside. |
| An upload makes a version and nothing else | `tests/cloudflare.test.mjs` runs the real Wrangler against a stand-in for Cloudflare's API. It writes twice: the static files and the version. No deployment, D1 or R2 call. |
| One permission is enough for an upload | The same stand-in, refusing every account lookup: it works with the account id and fails without it |
| No worker is created by a build | Same test: Wrangler refuses |
| Other branches and the OpenAI Sites build stop | Same test |
| Works without R2 | A browser test runs these settings: sign-up, save, load, a photo, a file, deletion |

**Only the dashboard can show:** that Cloudflare accepts this token, that the labels are as written, whether connecting starts a build, and that no version goes live by itself. After the first build, check that **Deployments** still shows the version from the first deployment.

The free plan has 3,000 build minutes a month and one build at a time. Sources, read in December 2026: [build settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [branches](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/), [build limits](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/), [roles](https://developers.cloudflare.com/workers/authorization/workers/).
