# Security review for 2.2.0

A review of the build that runs on its own at Cloudflare, by reading the code and testing it. It was done by the same tool that wrote the code. **It is not an independent audit.** Have someone who knows web security look at `worker/passkeys.mjs` before real customers depend on it.

## Found and fixed

| Problem | Now |
|---|---|
| Photos uploaded at the same moment could pass the room of one account | Counted again after writing, and taken back when over |
| Nothing limited how many accounts one person could make | Limits by network and by day |
| Nothing limited paid storage requests | Counted for each account and for the site, before each request |
| A request without a length was read before it was refused | Refused at once |
| One IPv6 network could look like endless visitors | Counted by its /64 block |
| A program could be uploaded as `guide.pdf` | The first bytes must match the name |
| An unreadable file name caused a server error | A plain refusal |

## How it holds up

- **Sign-in.** Passkeys only, no passwords. Each answer is checked for this address, for a person who proved it is them, and for a challenge that works once and ends after five minutes. A copied key that falls behind its counter is refused.
- **Sessions.** Random, 30 days, in a `__Host-` cookie that scripts cannot read and that only travels over HTTPS. The database keeps hashes only.
- **The free address.** Every `workers.dev` subdomain counts as its own site in browsers, and the cookie and passkeys are tied to the full address. Requests for any other address are refused. Preview addresses are off.
- **Recovery.** Eight codes of 16 characters, each used once, stored as hashes, with tries limited. Adding or removing a passkey, making codes and deleting an account need a sign-in from the last ten minutes. **Nobody can recover an account without a passkey or code, including you.**
- **Accounts stay apart.** Every `oai-` header is removed from every request, and the owner is set only from a checked session. Each query and storage path includes that owner. Tests try to read, change and delete another account's pages, photos and files.
- **Other sites (CSRF).** SameSite cookie, a check of the sending address, a special header, and a tag that ties the page to one account.
- **Injected code (XSS).** Typed text is escaped before it becomes HTML. The policy allows scripts from this address only, with no inline scripts. Files always come back as downloads.
- **SQL injection.** Every value is bound, never pasted into a query.
- **Headers.** Content-Security-Policy, HSTS, no framing, no sniffing, no referrer, same-origin isolation, and camera, microphone and location off.
- **Deleting.** Removes pages, orders, photos, files, passkeys, codes, sessions and counters. If storage fails, the account stays, so nothing is left behind unseen. Cloudflare may keep its own database history for a time.
- **Secrets.** There are none unless you add Paddle's test key, which goes in with `wrangler secret put`. The build refuses a settings file that contains it.

## Known and accepted

- Styles may be inline, because finished pages carry their own.
- Rate limits are counted by each Cloudflare location, so they are approximate. The daily and monthly limits are exact.
- Many attackers together could use up the day's free requests or sign-ups. The site would pause until midnight UTC, without a charge.
- Uploaded files are not scanned for viruses. Only the person who uploaded a file can download it.
- The database is not encrypted by Launchpress. Whoever runs the Cloudflare account can read what visitors saved. The account window asks visitors not to store real customers' details on a demonstration.
- Downloads behind the test plan are checked in the browser only.
- Eight moderate warnings from `npm audit` are in tools used for building. None ship. There are no known problems in what does.
