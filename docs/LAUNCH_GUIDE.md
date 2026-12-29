# The launch guide

"Start My Launch" on the first page, or "Start a launch" in the menu. Any page can also be opened in it from the Launch tab.

## How it is built

| File | Job |
|---|---|
| `frontend/presets.js` | Every choice: business types, categories, styles, voices, sample shops, photos and credits. Data only |
| `frontend/products.js` | Reads and writes the products for the guide, and checks them |
| `frontend/catalog.js` | Draws the shop section, for pages from the guide and from the editor alike |
| `frontend/readiness.js` | The score and what each step needs. Fields in, answer out |
| `frontend/wizard.js` | The five screens, the product form and the preview |

The guide keeps no copy of the shop. Its controls write to the same project fields as the editor, and the preview is `page()`, the function that also makes the download. So undo, saving, backups, orders, ads and the cloud work as before.

New saved fields, all empty in older projects: `launchStep`, `sells`, `bizType`, `category`, `voice`, `typeset`, `accentB`, `catalog`, `sampleBusiness`.

**Products.** The first product is the main one and stays in `item`, `price`, `unit`, `term` and `pay`. The others stay in `others`, one line each. Descriptions, facts and choices are in `details` and categories in `collections`, the same boxes the editor has under Words. `catalog` only adds kinds, what is included and featured marks, matched by name. There is room for 13 products and eight product photos.

## The score

| Part | Points | What counts |
|---|---|---|
| Business information | 15 | Own name 3, kind of business 2, category 2, what you sell 2, who it is for 3, own description 3 |
| Brand identity | 20 | Style 5, personality 3, tagline 5, main picture 7 |
| Product catalog | 30 | A product 6, prices 6, descriptions 5, photos 6, one featured 3, no sample products 4 (a sample has both the name and the description it came with) |
| Storefront configuration | 20 | Line under the headline 4, order button 3, what is included 4, a question answered 3, delivery 3, refunds 3 |
| Launch preparation | 15 | A way to order 5, no sample photos 3, page read 3, download tested 4 |

Points are all or nothing, so the same page always gets the same score. Sample names, stories, products and photos do not count as your own. Putting the page online is not scored, because Launchpress cannot see it.

`readiness(d)` returns the score, the parts, what is done, what is missing and what to do next, each with the step and field it belongs to. The [Launch Assistant](ASSISTANT.md) uses it for every number and next step it names.

## Preview as customer

The preview beside the steps is for changing things and runs no scripts. "Preview as customer" opens the page as it is downloaded, with a small guard added, in a frame that reaches neither the network nor saved projects. Options, amounts, totals, collections and product windows work as they do for a buyer. A link is caught: the order button shows the finished email, a checkout link shows its address. Nothing is sent, opened or paid. To test a real checkout, open its address yourself.

## Limits

- Launchpress does not publish the page or take payments. The last step says so.
- A page holds up to eight photos of your own, and up to eight more that belong to one product each. The cover counts as the photo of the main product.
- Your own photos stay in this browser. On a site without R2 the cloud refuses them with a message, and a backup file keeps them. Sample photos are saved there by name, so they always work.
- Opening a sample or the guide's photos needs a connection the first time.
- The guide itself is in English. The words added to the page exist in seven languages.

## Where the app opens

| Address | Opens |
|---|---|
| `/` | The first page, always. With saved work it offers "Continue My Project", or "Resume My Launch" when the guide was left open |
| `/#editor` | The editor with the last open page. With nothing saved yet, the first page |
| `/#launch` | The guide at the step it was left at, or its start |
| `/#plan`, `/#paid`, `/#work`, `/#account` | The window they name, over the work that was open |

`frontend/home.js` keeps the address in step with the view, so a refresh or a restored tab needs no guessing. It never changes a project. Going home first saves what was typed, and asks before leaving a product that cannot be saved yet. The one exception to `/`: when saved pages cannot be read, the editor opens with the warning.
