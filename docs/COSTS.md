# What it costs, and what keeps it free

A demonstration at a `workers.dev` address should cost **$0 a month** in normal use. These numbers come from Cloudflare's documentation as found in December 2026. Check them before you deploy, because they change: [Workers](https://developers.cloudflare.com/workers/platform/limits/), [static files](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), [D1](https://developers.cloudflare.com/d1/platform/pricing/), [R2](https://developers.cloudflare.com/r2/pricing/).

## Which part can charge you

| Service | Free plan runs out | Payment method |
|---|---|---|
| Workers | Requests fail until midnight UTC | Not needed |
| Static files | Free, no limit on requests | Not needed |
| D1 database | Queries fail until midnight UTC | Not needed |
| **R2 file storage** | **The rest is charged** | **Asked for when you turn it on** |
| Paddle sandbox | No real money moves | Not needed |

**R2 is the only one that can send a bill.** Cloudflare does not promise a hard spending cap for it, so Launchpress counts every storage request itself and refuses before the free allowance is near. You can also leave R2 out: see step 3 in [DEPLOYMENT.md](../DEPLOYMENT.md).

## Free allowances and our limits

| | Cloudflare gives | Launchpress allows at most |
|---|---|---|
| R2 storage | 10 GB a month | 6 GB, with all 200 accounts full |
| R2 writes and lists (Class A) | 1,000,000 a month | 300,000, plus the hourly clearing |
| R2 reads (Class B) | 10,000,000 a month | 600,000 |
| D1 storage | 500 MB for each database | 100 MB of pages, plus small tables |
| D1 rows written | 100,000 a day | Not capped. Stops by itself, without a charge. |
| D1 rows read | 5,000,000 a day | Same |
| D1 queries in one request | 50 | 50 or fewer, tested for the hourly clearing |
| Worker requests | 100,000 a day | Static files do not count. A visit is one request for the page, plus a few to save. |
| Worker CPU | 10 ms a request | See below |

`npm run own` works out the worst case from your settings. For a demonstration it refuses more than 80 percent of the free storage. The free allowances are shared by everything in your Cloudflare account, so lower the limits if other projects use R2 too.

## How requests are saved

- Scripts, photos and fonts are static files with a hash in their name. Browsers keep them for a year, and Cloudflare serves them without starting the worker.
- Designing happens in the browser. Someone who never signs in causes one worker request per visit.
- A session is written to the database at most once a day.
- Downloads, ads, videos and prints are made on the visitor's device.

## CPU time

Measured with Node on a test machine, for the server code alone. Cloudflare's machines differ, so check **CPU time** under Metrics after you deploy.

| Request | Middle | Slowest 5 in 100 |
|---|---|---|
| Open the page, signed in | 0.6 ms | 1.1 ms |
| Load 480 KB of pages | 1.6 ms | 3.3 ms |
| Save 480 KB of pages | 5.6 ms | 9.5 ms |
| Save 1.4 MB of pages | 13.9 ms | 25.2 ms |
| Upload a 490 KB photo | 2.3 ms | 4.7 ms |
| Upload a 7.9 MB file | 22 ms | 27 ms |

This is why a demonstration stops at 500 KB of pages. The upload time is mostly Node copying the file in memory, which may be quicker on Cloudflare, but that could not be measured here. If large uploads fail with error 1102, set `uploadMB` to 3.

## Keep an eye on it

1. Turn on **billing and usage notifications** for R2 under **Notifications** in the dashboard, if your account offers them. They warn. They do not stop anything.
2. Look at the R2 page once a month: storage, Class A and Class B.
3. To stop new use at once, set `"accounts": 0`, build and deploy. To stop everything, delete the worker.

Upgrading to the paid Workers plan is never needed for this setup, and nothing here does it for you.
