# Photos in the example shops

The first page shows three fictional shops. Their pages and pictures are in `public/showcase`, made by `npm run showcase pictures` from `scripts/showcase`.

These photos come from Flickr, through the Open Images collection, under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). That license allows changes and commercial use, and asks for the credit below. Every photo was cropped, resized and saved as WebP. The colors of `jar` were also warmed. The people who took them have nothing to do with Launchpress or the example shops, and do not endorse them. The license was read from the Open Images list, not checked again on each Flickr page.

| File | Title | Photographer | Source |
|---|---|---|---|
| `jar` | Candle 3 | Matt Trostle | https://www.flickr.com/photos/trostle/2184965249 |
| `evening` | Candles 4 | ElTico68 | https://www.flickr.com/photos/31506745@N03/9428040664 |
| `table` | Candlelight Dining | Dennis Hamilton | https://www.flickr.com/photos/orcmid/4064999190 |
| `pillars` | Celebrating Life | Daniel Arauz | https://www.flickr.com/photos/danielarauz/16197389863 |
| `beeswax` | Candle | firemedic58 | https://www.flickr.com/photos/50841708@N00/331143525 |
| `tealights` | Candles | Jennifer Morrow | https://www.flickr.com/photos/donotlick/4228878777 |
| `lavender` | lavender | Cheryl Brind | https://www.flickr.com/photos/volantra/4790508727 |
| `boots` | Mountain Combat Boot | Program Executive Office Soldier | https://www.flickr.com/photos/peosoldier/6244739246 |
| `tent` | 7868 bell tent | Stephanie Chapman | https://www.flickr.com/photos/imcountingufoz/5898063769 |
| `lantern` | De mechero | Colores Mari | https://www.flickr.com/photos/nachoeuropa/15238495302 |
| `lake` | 2011-07-28 | Guillaume Baviere | https://www.flickr.com/photos/84554176@N00/6275171831 |
| `smoothie` | Avocado-banana-spinach smoothie | Naotake Murayama | https://www.flickr.com/photos/naotakem/16377511966 |
| `cooler` | Watermelon Margarita or Mojito | Personal Creations | https://www.flickr.com/photos/personalcreations/14888830500 |
| `amber` | RIMG0984 | vaboo.com | https://www.flickr.com/photos/vaboo1967/3800041949 |
| `hammock` | Lithia Park, Ashland Oregon | Joseph Hunkins | https://www.flickr.com/photos/joeduck/4886423904 |
| `soup` | CCO post rehearsal pub | Tim Regan | https://www.flickr.com/photos/dumbledad/4603706048 |
| `salad` | Cobb Salad | Tim Wilson | https://www.flickr.com/photos/timwilson/2339394499 |

`summit`, `bridge`, `map`, `bowl`, `herbs` and `lunches` are the original sample photos that were already in `frontend/`. The `cover-` files are ebook covers drawn by `scripts/showcase/covers.mjs` with the food photos above.

The same credits are on the first page under Photo credits, and by name at the end of each example shop. A test checks that none is missing. When you replace a photo, change `scripts/showcase/shops.mjs`, the list in `frontend/index.html` and this table.
