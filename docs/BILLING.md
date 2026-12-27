# The paid plan

Your own site can sell a plan through [Paddle](https://www.paddle.com). Paddle is the seller of record: it takes the payment, handles sales tax and sends receipts.

**This is test mode.** It uses Paddle's sandbox, where no real money moves. Live keys are refused in the code, not only in the settings. OpenAI Sites is not affected.

## What people pay for

| Free | In the plan |
|---|---|
| Designing, changing and previewing any number of pages | Downloading pages, ads, promos, posts, prints and the kit |
| Backing up all work to a file | Saving pages, photos and orders to the private account |
| Order records and their CSV and papers | Uploading private product files |
| Loading and deleting a cloud copy | |

When a plan ends, nothing is deleted. People can still load or delete what they saved.

## Set it up

First set up the site itself with [DEPLOYMENT.md](../DEPLOYMENT.md). Use a trial address, not one real customers visit: while this is on, they could only "pay" with test cards.

**On a demonstration site nobody has to subscribe.** A `workers.dev` address shows the plan window and lets people try a test payment, but every download and cloud save stays open. Set `"open": false` inside `billing` to require the plan, or `"open": true` to open it on your own domain.

1. Make a sandbox account at Paddle. It is separate from a live one.
2. In the sandbox, make a product with a monthly or yearly price. Copy the price id. It starts with `pri_`.
3. Under developer tools, make a client-side token. It starts with `test_`.
4. There too, make an API key. It starts with `pdl_sdbx_`. Let it read prices, read and write transactions and subscriptions, and write customer portal sessions.
5. In the checkout settings, set the default payment link to `https://your-domain/checkout`.
6. Add this to `own-site.json`:

   ```json
   "billing": {"price": "pri_...", "token": "test_..."}
   ```

7. Build, migrate and deploy again, as under Updates in DEPLOYMENT.md.
8. Store the API key as a secret. Never put it in a file: `npx.cmd wrangler secret put PADDLE_KEY --config dist/own/wrangler.json`.

Then make an account on your site, choose Plan in the menu, and pay with a test card from Paddle's documentation.

## How it works

- The Plan window shows the price Paddle has. Change it there, not in the code. The site notices within an hour.
- Paying happens on `/checkout`, the only page that loads Paddle's script. The editor loads nothing from outside.
- After a payment the site asks Paddle whether it went through. It asks again twice a day, and each time someone opens the Plan window. There is no webhook to set up.
- If Paddle cannot be reached, a plan keeps working for up to thirty days.
- Someone whose card fails keeps the plan while Paddle tries again.
- Manage plan opens Paddle's own customer page, for cards, receipts and cancelling.
- Deleting an account cancels its plan at once. If Paddle does not answer, the account stays, so nobody pays for an account that is gone. Refunds are made by hand in Paddle.
- Paddle never gets the account number from this site. This site never gets the buyer's name, email or card.

## Limits to know

- Saving to the cloud is checked on the server. **Downloads are checked in the browser**, because the design is made there. Someone technical can get around that.
- If someone deletes their account while a payment page is open in another tab, and then pays, the plan belongs to no account. Paddle's receipt lets them cancel it.
- To stop selling, take `billing` out of `own-site.json` and deploy again. Everything is then free. Cancel the plans in Paddle too, and keep the API key until they are gone.

## Before going live

Going live needs a change to the code, on purpose. Before that:

- Pay, cancel and fail a card in the sandbox. This was built against a stand-in for Paddle, because its servers could not be reached while building.
- Ask Paddle to approve your site and product. Check its current prices and rules.
- Write terms, a refund policy and a privacy notice.
- Have someone who knows web security review `worker/billing.mjs` and `worker/passkeys.mjs`.
