# Your own site on Cloudflare

This puts Launchpress on your own domain, with its own sign-in. OpenAI Sites keeps working as before and needs none of this.

People sign in with a passkey: their fingerprint, face or screen lock. There are no passwords, and no name or email is kept. Eight backup codes, shown once, get someone back in after losing a device.

## Set it up

You need a Cloudflare account and a domain that uses it. Check Cloudflare's current prices first: the database, file storage and worker have free allowances, and heavy use costs money.

1. Install and sign in: `npm ci`, then `npx wrangler login`.
2. Make the database: `npx wrangler d1 create launchpress`. It prints a database id.
3. Make the file storage: `npx wrangler r2 bucket create launchpress`. Leave it private.
4. Copy `own-site.example.json` to `own-site.json`. Fill in your domain, such as `app.yourshop.com`, and the database id. Then run `npm run own`.
5. Prepare the database: `npx wrangler d1 migrations apply DB --remote --config dist/own/wrangler.json`.
6. Put it online: `npx wrangler deploy --config dist/own/wrangler.json`.

## Limits

These keep one person, or a rush of sign-ups, from running up your bill. Change them in `own-site.json`, then do steps 4 and 6 again.

| Setting | Meaning | Default |
|---|---|---|
| `accounts` | How many accounts can exist. Set it to 0 to close sign-ups. People who have one can still sign in. | 100 |
| `fileMB` | Private product files for each account | 250 |
| `photoMB` | Photos for each account. Uploads sent at the same moment can go a little over. | 100 |

With the defaults, 100 full accounts hold about 35 GB. OpenAI Sites has no such limits.

## Updates

For an update, run steps 4 to 6 again. Steps 1 to 4 do not put anything online.

**Never deploy `dist/server` to Cloudflare.** That build is for OpenAI Sites and trusts a header that anyone can send elsewhere. `dist/own` throws that header away.

**Choose the domain once.** A passkey only works on the address it was made for. If you move, nobody can sign in with their old passkey or codes unless the old address still answers.

## How it is kept safe

- The worker removes every `oai-` header from every request, then sets the owner only from a session it can check. The site refuses to run without its own address and database.
- Passkey answers are checked for this address, for a person who proved it is them, and for a challenge that works once and ends after five minutes.
- The database holds public keys, and only hashes of sessions and backup codes. A copy of it cannot be used to sign in.
- Sessions last 30 days, in a cookie that page scripts cannot read. Adding or removing a passkey, making new codes and deleting the account need a sign-in from the last ten minutes.
- Sign-in tries are limited per network address.
- Deleting an account removes its cloud copy, customer records, photos, private files, passkeys, codes and sessions. A paid plan is cancelled first.

## Before you invite customers

- Have someone who knows web security review `worker/passkeys.mjs`.
- Try it on a real iPhone, an Android phone and a Windows computer.
- Write a privacy notice. Sellers can keep their customers' names and emails in the cloud copy.
- Decide about money. Billing exists in test mode only. See [BILLING.md](BILLING.md).
- Nobody can recover an account without a passkey or a backup code, including you.
