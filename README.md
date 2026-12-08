# rasheedoduro.com

Four static sites and a shop page in one folder. No build step, no framework, no packages.

| Path | Site | Identity |
| --- | --- | --- |
| `/` | Landing page | One comic page, three panels, one per site |
| `/wrenchtale/` | Wrench Tale webcomic | Black, bone and signal red. Screentone, chamfered plates |
| `/sheednshell/` | Sheed n' Shell comic strip | Pure black and white, hand-lettered, "lights off" mode |
| `/portfolio/` | Portfolio | Drafting paper, ink and cobalt |
| `/shop/` | Shop | Landing page paper and ink, marigold price tags |

## Preview locally

```bash
python -m http.server 4173 --bind 127.0.0.1 --directory rasheedoduro.com
```

Then open http://127.0.0.1:4173/

## Adding content

Each site has one data file. The instructions are at the top of each.

- Wrench Tale pages: `wrenchtale/data.js`, images in `wrenchtale/pages/<spin>/`
- Sheed n' Shell strips: `sheednshell/data.js`, images in `sheednshell/strips/`
- Portfolio pieces: `portfolio/works.js`, images in `portfolio/work/`

Until an image is supplied the site shows a stand-in frame. Wrench Tale stand-ins link to the
same page on ComicFury.

Wrench Tale's 114 online pages (First Spin and Second Spin) were imported from ComicFury on
2026-11-29 and converted to WebP, at most 1600px wide. `wrenchtale/pages/sizes.js` records each
page's pixel size so the reader can reserve space while an image loads. Sheed n' Shell strips
and portfolio pieces are still stand-ins.

Export art as WebP. Roughly 1600px wide for comic pages and portfolio pieces, 1800px for strips.

## Shop

`shop/products.js` lists what is for sale. Each comic has a `digital` and a `print` format, and
each format takes a `price` (a number) and a `url`. The `url` is the checkout page for that item
on whichever checkout service is used (a payment link or a storefront product page). It must
start with `https://`; anything else is ignored and the item shows "available soon".

The site itself takes no payments. There is no cart, no card form and no payment code here: the
Buy button is a link, and the checkout service handles payment, delivery of digital files and
order emails. Never put API keys or account secrets in `products.js`; payment links are public
addresses and are the only thing it needs.

Prints go in the `PRINTS` list in the same file. The Prints section shows a "being prepared"
note until that list has an entry. The "Opening soon" banner hides itself once any format has a
checkout link.

Buy buttons elsewhere on the site link to a product by its `id`, for example
`shop/#wt-spin-2`, so keep the ids stable.

## Motion and interaction

The landing page, the Wrench Tale home and the portfolio each have a "Flair" block at the end of
their stylesheet and one small script (`hub.js`, `wrenchtale/fx.js`, `portfolio/fx.js`). Each page
is complete without its script, and all of it switches off for visitors who ask their device for
reduced motion. Pointer effects (parallax, crosshairs, spotlights) only run with a mouse.

## Deploying

Upload the contents of this folder to any static host (GitHub Pages, Cloudflare Pages, Netlify)
and point rasheedoduro.com at it. All links are relative, so it also works from a subfolder.

## Inventory

| Component | Source | Notes |
| --- | --- | --- |
| HTML, CSS, JS | This folder | Hand-written, no third-party code |
| `assets/reader.js` | This folder | Shared comic reader used by both comics |
| Checkout service | To be chosen | Outbound links only from `shop/products.js`. Nothing from it loads on this site |
| Fonts | Google Fonts (fonts.googleapis.com, fonts.gstatic.com) | The only external request. Fraunces, DM Mono, Pixelify Sans, IBM Plex Mono, Shantell Sans, all SIL Open Font License |

Every page sets a Content-Security-Policy that allows scripts and images from this site only and
fonts from Google Fonts only. Keep styles and scripts in files (no inline `style=""` or
`<script>` blocks) or the policy will block them.

Data stored in the visitor's browser: last page read per comic and the Sheed n' Shell lights
setting (`localStorage`). No cookies, analytics or forms.
