# New versions of the production site

How a new version gets to `https://launchpress.palmerai.workers.dev`. GitHub builds it and uploads it to Cloudflare. **Nobody sees it until you promote it.** Nothing here starts by itself: not on a merge, a push or a timer.

```mermaid
flowchart LR
  M[Merge to main] --> G[Six green checks]
  G -->|you start it| U[Upload production version]
  U --> V[New version, not live]
  V -->|you promote it| L[Visitors]
```

It uses what the first deployment already set up: the environment `production-deployment`, its secret `CLOUDFLARE_DEPLOY_TOKEN`, and the variables `CLOUDFLARE_ACCOUNT_ID` and `D1_DATABASE_ID`. There is nothing to add.

## Each release

1. Merge the pull request and wait for six green checks on `main`.
2. **Actions > Upload production version > Run workflow**, branch `main`, operation `check`. It does everything except the upload. You can skip it once you trust the workflow.
3. The same again with `upload`. The run's page then shows the version and its commit. The log must end with `Not live. Visitors get the same as before`.
4. **New file in `drizzle/`?** Run **Migrate production database** before promoting. Migrations here only add, so the version that is live keeps working.
5. **LIVE:** promote it. At Cloudflare, open **Workers & Pages > launchpress > Deployments** and deploy the version at 100%. Its tag is the first 12 characters of the commit.

**To go back:** deploy the earlier version the same way. The run's page names the one visitors had before.

**Changed the hourly job or the address?** Those are not part of a version. The workflow stops if Cloudflare has other settings than it expects.

## What stops it

- Started any other way than by hand, from a branch other than `main`, or from a commit that is no longer the newest
- `main` unprotected, or one of the six checks not green on that very commit
- Settings that differ from `cloudflare.production.json`, R2, billing, a secret or preview addresses in the build
- An account other than the one with `palmerai.workers.dev`
- No worker called `launchpress`, or one with another address or database, with R2, with preview addresses on, or without the hourly job. The version visitors get now is checked too.

Afterwards it checks that the new version carries the right commit, address and database, that visitors still get the same version, and that the address, preview setting and hourly job are as expected.

## What it may do

| | |
|---|---|
| GitHub | Read the code and the checks. No write permission. |
| Cloudflare | The token has one permission: Workers Scripts, **Edit**. It cannot read or change D1 through the API, R2, billing or account settings. |
| Where the token goes | Only into the three steps that talk to Cloudflare, not into installing or building |
| Time | 10 minutes at most, and less for each step |
| At the same time | One production operation at a time, together with the migration and the first deployment |

**The token itself could deploy.** At Cloudflare the same permission covers uploading and deploying a version. That nothing goes live comes from the command, which only uploads, and from the workflow, which has no other. If you have set yourself as required reviewer of the environment, each run also waits for your approval.

GitHub lists no deployment for these runs (`deployment: false`), because none happens. The branch rule, the reviewers and the secret of the environment still apply. This setting does not work with protection rules from outside apps. If you added one, the run stops at once.

## If something goes wrong

| It says | Do this |
|---|---|
| `main has moved on` or `Not green on this commit` | Wait for the six checks, then start a new run |
| `is not as it should be` | Someone changed the worker at Cloudflare. Put the setting back, then start a new run. |
| `Wrangler did not write down one uploaded version` | Nothing went live. Look at the versions at Cloudflare, then start a new run. |
| `Do not promote it` | The version is there, but it is not right. Leave it alone. |
| `What visitors get changed during this run` | Look at **Deployments**. If you did not promote something in that minute, deploy the earlier version. |

Uploading the same commit twice makes two versions. That does no harm.

## Costs

About 2 minutes on a standard GitHub computer for each run, at $0.006 a minute out of what your plan includes. The six checks cost far more: $0.30 to $0.42 for each full run in December 2026, once for the pull request and once after the merge. The Cloudflare side is the free plan.

## What was tested

`tests/launch.test.mjs` runs these steps with the real Wrangler against a stand-in for Cloudflare. An upload writes twice, the static files and the version, and changes no deployment, address, preview setting, hourly job or database. It also covers a wrong account, a stranger's worker, changed settings, and an upload that ends without a version. **Not tested before the first run:** Cloudflare itself, and how it answers questions about versions and deployments. Those only read, so a surprise there stops the run.

Sources, read in December 2026: [Workers permissions](https://developers.cloudflare.com/workers/authorization/workers/), [environments without deployments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments).
