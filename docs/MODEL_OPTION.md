# An option for later: a language model

**Nothing here is built or switched on.** Launchpress 2.11.0 calls no model, holds no key and has no route for one. This page records how it could be added, should the owner decide to.

## What it could add

Freer questions, texts that do not repeat, other languages, and odd business descriptions. It would not replace the sums, the check of drafts or the yes before a change.

## Where it would fit

`talk(text, project, opts, memo)` takes a message and returns blocks. A model would be a second way to produce them, asked only when the rules have no good answer (`sure` is 0) and only after the person agreed:

1. A route in the worker, with the same checks as the others, a key as a Cloudflare secret, and a limit for each account and for the whole site. Never a key in the browser.
2. It gets the question and the few facts it needs. No orders, customers or files.
3. Its answer goes through `honest()` and appears as a draft, marked as written by an AI.
4. If it is off, out of budget or fails, the answer is the one there is today.

## What has to be decided first

- **Money.** Every answer costs something, and a public page can be misused. It needs a hard limit before it starts.
- **Privacy.** "Nothing you ask leaves this page" would no longer be true. The page, the security policy and the wording would have to change, and people would have to be asked.
- **Which provider**, its terms, and where the data goes.

That is a separate release with its own approval.
