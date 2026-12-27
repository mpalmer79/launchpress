# First deployment, entirely in the browser

Two workflows on GitHub's own computers put `https://launchpress.palmerai.workers.dev` online. Nothing runs on yours. Each one starts only when you press **Run workflow**, and never on a push or a pull request.

```mermaid
flowchart LR
  A[Migrate production database] -->|leaves a note| B[First production deployment]
  B --> C[Public site]
  C --> D[Upload production version]
```

| Workflow | Environment | Secret | What it changes |
|---|---|---|---|
| Migrate production database | `production-database` | `CLOUDFLARE_D1_TOKEN` | The D1 database |
| First production deployment | `production-deployment` | `CLOUDFLARE_DEPLOY_TOKEN` | Makes the worker and the public address |

Both begin with **check**, which only reads. The other choices need words typed exactly.

## What stops them

- **Not on purpose:** started any other way than by hand, from a branch other than `main`, from an old commit, or without the typed words.
- **Not tested:** `main` unprotected, or one of the six checks not green on that very commit.
- **Wrong place:** the settings differ from `cloudflare.production.json`, R2 is present, the account is not the one with `palmerai.workers.dev`, or the database holds anything that is not ours.
- **Wrong order:** the deployment looks for a finished migration run for the same account, database and migrations.
- **Something there already:** any worker called `launchpress` that is not this site. A site that already works is not deployed over either.

## Set up GitHub

**1. Environments.** Repository **Settings > Environments > New environment**. Make both `production-database` and `production-deployment`. In each:

- **Deployment branches and tags > Selected branches and tags > Add rule**, branch `main`. Do not skip this. Without it a workflow on any branch could read the secret.
- **Required reviewers**, if your plan shows it: add yourself. Leave **Prevent self-review** off, or you could not approve your own run. GitHub does not offer reviewers for private repositories on every plan. The typed words work on all of them.

If environments or their secrets are missing for this private repository, stop. Do not use repository secrets instead: every branch could read those.

**2. Variables.** Repository **Settings > Secrets and variables > Actions > Variables > New repository variable**, once for both workflows:

| Name | Value |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | The account id |
| `D1_DATABASE_ID` | The database id |

**3. Secrets.** Inside each environment, **Environment secrets > Add environment secret**. The owner pastes these. Nobody else, and no assistant, should see them.

## The two tokens

| | Database, temporary | Deployment |
|---|---|---|
| Permission | Account, D1, **Edit** | Account, Workers Scripts, **Edit** |
| Account | Only the one with `palmerai` | The same |
| Anything else | Nothing | Nothing |
| Ends | Give it an end date of a day or two, and delete it after the migration | Stays, for [new versions](UPLOAD_VERSION.md) |

**May the deployment token create the worker?** Cloudflare's documentation is not clear, so this cannot be known before trying:

- It says that creating a worker needs **Workers Admin**, and that **Editor** can only change workers that exist.
- It lists the older **Workers Scripts Edit** as replaced by **Editor**, and says that older permissions keep working.

If the token may not, Cloudflare answers `Authentication error [code: 10000]` at the **Deploy** step, no worker is made and nothing is public. Then the smallest permission that is documented to be enough is **Workers Admin for the Workers product**, on this account. It can also delete workers, so use it for this one deployment and then go back. **Stop and decide before adding it.**

## Run them

Wait for six green checks on the newest commit of `main`. Then **Actions**, the workflow on the left, **Run workflow**, branch `main`.

| Step | Workflow | operation | Type | It must say |
|---|---|---|---|---|
| 1 | Migrate production database | `check` | | `Migrations recorded: 0 of 5` |
| 2, **changes the live database** | Migrate production database | `migrate` | `migrate the live database` | `Migrations recorded: 5 of 5` and `No migrations to apply` |
| 3, **makes the site public** | First production deployment | `deploy` | `make launchpress public` | `Live: https://launchpress.palmerai.workers.dev` |

- `check` on the deployment is useful after step 2: it goes through everything except the deployment.
- **Do not merge anything between the steps.** A run from an older commit is refused. That is safe, but the checks have to go green again.
- After step 2, delete the database token at Cloudflare and its secret at GitHub.

## If something goes wrong

| It says | Do this |
|---|---|
| `Not green on this commit` | Wait for the six checks, then start a new run |
| The migration stopped halfway | Start `migrate` again. Finished migrations are recorded and are not run twice. |
| `Authentication error` at **Look at the database** | The D1 token is wrong, ended, or for another account |
| `Authentication error` at **Deploy** | See the token section above |
| Stopped after `Uploaded launchpress` | Start the deployment again with `finish` |
| Deployed, but the address does not answer | Wait a few minutes, then `finish`. It checks first, and deploys only if something is missing. |
| Take the site offline | Cloudflare, **Workers & Pages > launchpress > Settings > Domains & Routes**, turn `workers.dev` off |

## Costs

Standard GitHub computers only, about 2 to 4 minutes a run, out of the minutes included with your GitHub plan. The Cloudflare side is the free plan: no R2, no Workers Paid. To see that nothing can be charged, open GitHub **Settings > Billing and licensing > Budgets and alerts**. The Actions budget should be $0 with **Stop usage when budget limit is reached**. Changing it is the owner's decision.

## Afterwards

New versions go through **Upload production version**, also started by hand. It never makes one live: you promote it in the dashboard. See [UPLOAD_VERSION.md](UPLOAD_VERSION.md). New migrations go through **Migrate production database** first.

## What was tested

`tests/launch.test.mjs` runs these steps with the real Wrangler against a stand-in for Cloudflare. The migrations run on a real SQLite database. It covers a refused token, a deployment that stops halfway, a stranger's worker and a stranger's database. The check of the public site runs against the real worker in the browser tests. **Not tested before the first run:** Cloudflare itself, your tokens, and GitHub's environments.

Sources, read in December 2026: [Workers roles](https://developers.cloudflare.com/workers/authorization/workers/), [environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), [budgets](https://docs.github.com/en/billing/how-tos/set-up-budgets).
