# Put Launchpress online with Cloudflare

This guide puts Launchpress at `https://launchpress.palmerai.workers.dev`. The settings in this project are filled in for that address. For a copy of your own, use your own subdomain wherever this guide says `palmerai`. It uses the Cloudflare dashboard and PowerShell on Windows. Allow about half an hour.

**The production site** is built by Cloudflare from GitHub, without R2. Follow [docs/FIRST_DEPLOYMENT.md](docs/FIRST_DEPLOYMENT.md) and then [docs/WORKERS_BUILDS.md](docs/WORKERS_BUILDS.md) instead, all in the browser. This guide is for deploying from your PC with settings of your own.

Nothing here is bought. One service, R2 file storage, asks for a payment method before it can be turned on. Read [step 3](#3-turn-on-file-storage) before you decide. There is a way to run without it.

```mermaid
flowchart LR
  P[Your PC: npm run own] -->|npm run own:deploy| W[Worker and static files]
  W --> D[(D1 database)]
  W --> R[(R2 storage, private)]
  V[Visitors] -->|HTTPS| W
```

## What you need

- A free [Cloudflare account](https://dash.cloudflare.com/sign-up)
- [Node.js](https://nodejs.org) 22.13 or newer, the LTS installer for Windows
- The Launchpress source, unpacked in a folder such as `C:\Launchpress`

In PowerShell, type `npm.cmd` and `npx.cmd` as written here. The versions without `.cmd` are scripts, and Windows often blocks those.

## 1. Choose your free address

1. In the dashboard, open **Workers & Pages** and look at **Subdomain**. For this site it is `palmerai`.
2. For another site, choose a subdomain there. The address is always `launchpress.`, your subdomain, and `.workers.dev`.
3. Check that the account has no other worker called `launchpress`. Deploying would replace it.

Everything about sign-in follows from this one address. `npm run own` writes it into the build, and nothing else has to be set:

| What | Value |
|---|---|
| Origin that requests and passkeys must come from | `https://launchpress.palmerai.workers.dev` |
| Passkey relying party (the site a passkey belongs to) | `launchpress.palmerai.workers.dev` |
| Session cookie | This address only, over HTTPS only |

**Choose it once.** A passkey works only at the address it was made for. If you change the subdomain later, nobody can sign in to their old account.

## 2. Make the database

1. Open **Storage & Databases**, then **D1 SQL Database**, and choose **Create**.
2. Name it `launchpress`. Leave the rest as it is.
3. Copy the **Database ID**. It looks like `1a2b3c4d-0000-0000-0000-1a2b3c4d5e6f`.

## 3. Turn on file storage

R2 holds visitors' photos and private product files.

> **Payment method.** At the time of writing, Cloudflare turns R2 on through a checkout that asks for a payment method, even though 10 GB a month is free. If use goes past the free allowance, Cloudflare charges for the rest. Launchpress has limits that keep it well below, described in [docs/COSTS.md](docs/COSTS.md). Read what the checkout says before you accept, because terms change.

1. Open **R2 Object Storage** and follow the steps to turn it on.
2. Choose **Create bucket**, name it `launchpress`, and keep the **Standard** storage class.
3. Leave public access off. Visitors reach their files only through Launchpress.

**Without a payment method, or until you decide:** skip this step and set `"bucket": ""` in step 5. Everything works except private product files and cloud copies of pages with uploaded photos. Those photos stay in the visitor's browser. To turn it on later, make the bucket, set `"bucket": "launchpress"`, then build and deploy again. Accounts and saved pages stay as they are.

## 4. Install and sign in

Open PowerShell and go to the folder:

```powershell
cd C:\Launchpress
npm.cmd ci
npx.cmd wrangler login
```

The last command opens a browser page. Check that it is your account, then allow it. No password or token is saved in this folder.

## 5. Fill in your settings

```powershell
Copy-Item own-site.example.json own-site.json
notepad own-site.json
```

The address is already there. Paste the Database ID from step 2:

```json
{
  "address": "launchpress.palmerai.workers.dev",
  "database": "1a2b3c4d-0000-0000-0000-1a2b3c4d5e6f",
  "bucket": "launchpress"
}
```

The other lines in the example are the limits. You can keep them. `own-site.json` holds no secrets and is never committed.

| Setting | Meaning | For workers.dev |
|---|---|---|
| `accounts` | Accounts that can exist. 0 closes sign-ups. | 200 |
| `fileMB`, `photoMB` | Room for each account | 20 and 10 |
| `uploadMB` | Largest single file, 8 at most | 8 |
| `workspaceKB` | Pages and orders of one account, without photos | 500 |
| `joinPlace`, `joinDay` | New accounts a day, from one network and in all | 5 and 50 |
| `dayWrites`, `dayReads` | Storage requests a day for each account | 600 and 1500 |
| `monthWrites`, `monthReads` | Storage requests a month for the whole site | 300000 and 600000 |
| `demo` | Remove idle accounts, and keep limits inside the free allowances | `true` |

## 6. Build and look before you leap

```powershell
npm.cmd run own
npm.cmd run own:check
```

The first command makes the files in `dist\own` and tells you how much the site could hold at most. The second shows what would be uploaded. **Nothing is online yet.**

## 7. Prepare the database

```powershell
npm.cmd run own:migrate
```

Wrangler lists five changes, `0000` to `0004`, and asks before it applies them. It remembers which ones are done, so running it again is safe.

## 8. Put it online

```powershell
npm.cmd run own:deploy
```

Wrangler prints your address. A new subdomain can take a few minutes to answer.

## 9. Try it

1. Open the address, type a sentence and pick a design.
2. Open the menu (the three dots) and choose **Sign in**, then **Create an account**. Windows Hello, a phone or a security key all work. Save the backup codes.
3. Choose **Private cloud** in the menu and save.
4. Add a small PDF under **Private product files**, and download it again.
5. Open the address on your phone. Sign in with the same passkey if it syncs, or with a backup code, and load your work.
6. In a private window, make a second account. It should see nothing of the first.
7. Delete that second account.

In the dashboard, open the worker's **Metrics** and check **CPU time**. If you see error 1102, a request took too long for the free plan: lower `workspaceKB` or `uploadMB`, then build and deploy again.

## Updates

```powershell
npm.cmd ci
npm.cmd run own
npm.cmd run own:migrate
npm.cmd run own:deploy
```

Always migrate before you deploy. Before a big update, save a copy of the database outside the project folder. The copy holds visitors' data, so keep it private:

```powershell
npx.cmd wrangler d1 export DB --remote --config dist/own/wrangler.json --output "$HOME\launchpress-backup.sql"
```

**To go back:** in the dashboard, open the worker, then **Deployments**, and choose an earlier version. Migrations here only add tables, so an earlier version keeps working.

## The test payment plan

Optional. [docs/BILLING.md](docs/BILLING.md) shows how to add Paddle's sandbox. On a `workers.dev` address visitors can look at it and pay with a test card, but nothing is locked. The one secret goes in with its own command, never in a file:

```powershell
npx.cmd wrangler secret put PADDLE_KEY --config dist/own/wrangler.json
```

## A domain of your own

If you already have a domain on Cloudflare, put it in `address`, such as `app.example.com`. Wrangler makes the DNS entry and certificate. The limits are then larger and idle accounts are kept, so set `"demo": true` if it is still a demonstration. Older settings files that say `domain` keep working.

## If something goes wrong

| You see | Do this |
|---|---|
| "running scripts is disabled on this system" | Use `npm.cmd` and `npx.cmd` |
| "This site is not set up yet" | Check `address` and `database`, then build and deploy again |
| Passkeys are refused | Open exactly the address in `own-site.json`. Previews and other addresses cannot work. |
| "New accounts are closed right now" | `accounts` is reached |
| "Storage unavailable" for everyone | Did you run `own:migrate`? Otherwise the free database allowance for today is used up, and returns at midnight UTC. |
| Error 1027 | The free worker requests for today are used up. They return at midnight UTC. |

For live messages, run `npx.cmd wrangler tail --config dist/own/wrangler.json`.

## Take it down

Tell people who use it first. This deletes their work for good.

1. **Workers & Pages**: open `launchpress`, then **Settings**, then **Delete**.
2. **R2**: empty and delete the bucket. Then end the R2 subscription under **Billing**.
3. **D1**: delete the database.

## Never do this

**Never deploy `dist\server` to Cloudflare.** That build is for OpenAI Sites and believes a header that anyone can send elsewhere. `npm run own` makes `dist\own`, which throws that header away.
