# ERIGO Homepage — Static Rebuild

A self-contained, dependency-free recreation of the ERIGO Indonesia homepage
(`erigostore.co.id`), built from captured content, CDN images, and measured
layout/typography data. Everything runs locally — no Shopify, no framework,
no build step.

## Run

```bash
node server.js
```

Then open **http://localhost:3000**.

You can also double-click `start.bat` on Windows.

> The page must be served over HTTP (not opened as `file://`) so the local
> fonts load correctly.

## What's included

- **Homepage** — sticky header, mega menu (Koleksi Baru / Produk), hero
  slideshow (10 slides), collage banners, social bar, brand intro, product
  categories, "Terbaru DI ERIGO" product carousel (10 products), blog cards,
  multi-banner, newsletter, and full footer.
- **Collection pages** — filter sidebar (price range + sub category),
  sorting, 24-per-page with “Lihat Lebih Banyak”, category tiles, ratings.
- **Product pages** — gallery with thumbnails, size/option picker with sold-out
  states, quantity, add to cart, SKU, full product description (inline images
  downloaded locally) and related products.
- **Blog pages** — article index (34 posts) and one page per article with the
  original body copy and inline images.
- **Cart & search** — `/cart.html` with quantity controls and totals, and
  `/search.html?q=` filtering the generated product index.
- **Static pages** — `/pages/about.html`, `our-store.html`, `contact-us.html`,
  `faq.html`, `privacy-policy.html`, `payment-information.html`,
  `exchanges-returns.html`, `corporate-order-by-erigo.html` and
  `track-order.html`, all linked from the footer.
- **Parallax** — photos drift inside their frame while scrolling on every page
  (hero, collage, product cards, gallery, article and static page images).
- **Interactions** — hero autoplay + dots + swipe, mega menu hover/click,
  search side panel, mobile drawer, cart panel (add / change quantity / remove,
  persisted in `localStorage`, badge count), newsletter popup, newsletter
  form validation, chat widget, hover image swap on product cards.
- **Responsive** — breakpoints at 1180 / 1024 / 768 / 480 px, including a
  mobile hero with the copy block below the image.
- **Local assets** — 68 images plus Inter & Koulen web fonts in
  `site/assets/`.

## Structure

```
site/
├─ index.html          hand-written semantic markup
├─ collections/        product listing pages (generated)
│  ├─ index.html       category overview
│  ├─ all-product.html
│  ├─ all-t-shirt.html
│  ├─ all-shirt.html
│  ├─ flight-jacket.html
│  ├─ category-pants-chino-pants.html
│  ├─ accessories.html
│  └─ perfume.html
├─ products/           product detail pages (generated, one per product)
├─ blogs/              article index + one page per article (generated)
├─ pages/              static pages: about, stores, contact, FAQ, policies
├─ cart.html           cart page
├─ search.html         search results page
└─ assets/
   ├─ style.css        design system + layout + responsive rules
   ├─ collection.css   collection pages + filter sidebar + category tiles
   ├─ product.css      product detail page
   ├─ app.js           page data (slides/products/blogs) + all behaviour
   ├─ collection.js    filtering, sorting and load-more on collection pages
   ├─ product.js       gallery, option picker, quantity, add to cart
   ├─ cart.js          cart drawer, cart page and header badge (localStorage)
   ├─ parallax.js      scroll parallax for photos on every page
   ├─ blog.css         blog index + article pages
   ├─ shop.css         cart page + search results
   ├─ pages.css        static pages
   ├─ search.js        search results rendering
   ├─ search-data.js   generated product index used by search.js
   ├─ img/             68 local images extracted from the source
   ├─ img/blog/        article images
   ├─ img/pages/       static page images
   ├─ img/products/    product photos for the collection pages
   └─ fonts/           Inter 400/400i/700, Koulen
server.js              tiny zero-dependency static server (port 3000)
build-pages.js         regenerates site/collections/ from catalog/*.json
catalog/               Shopify products.json snapshots used by the generator
```

## Rebuilding the collection pages

```bash
node build-pages.js
```

The script reads the catalog snapshots, downloads any missing product photos
into `site/assets/img/products/`, and rewrites every page in
`site/collections/` using the same header, footer and overlays as the
homepage.

Each collection page renders the whole snapshot (250 products for *Semua
Produk*, 117 for *Kaos*, …) and shows 24 at a time behind a “Lihat Lebih
Banyak” button. The left sidebar mirrors the storefront: a price range
(`From` / `To`) and a `Sub Category` checkbox for every product type in the
collection, combined client-side with the sort dropdown. Product type casing
is normalised (`T-Shirt Oversize Hd` → `T-Shirt Oversize HD`) so duplicates
collapse into one filter entry.

Product cards show the type chip, title, star rating and both the current and
the struck-through original price. Star ratings are not part of Shopify's
public `products.json`; the generator derives a stable rating and review count
from each handle so the cards always render the same values.

## Product pages

The same run also writes `site/products/<handle>.html` for all 250 products:
gallery (up to four photos), the real `body_html` description with its inline
Shopee images downloaded to `site/assets/img/products/<handle>-body-N.jpg`,
size options taken from the product variants (sold-out sizes are struck
through), SKU and four related products. Add to cart stores the item in
`localStorage` and opens the drawer, whose contents and header badge are
rendered by `assets/cart.js` on every page. The drawer links to `/cart.html`,
which lists the same items with quantity controls and a total. Checkout is
not implemented — there is no backend.

## Blog pages

`catalog/articles.json` holds every article taken from the storefront's Atom
feeds (`/blogs/blogs.atom`, `/blogs/news.atom`) — title, publish date, body
HTML and inline images. `node build-pages.js` downloads those images to
`site/assets/img/blog/` and writes `site/blogs/index.html` plus one page per
article. The three cards in the homepage blog section link to their article.

## Search

`build-pages.js` writes `site/assets/search-data.js` (275 products: handle,
title, type, price). The header search form submits to
`/search.html?q=<keywords>`, which filters that index client-side and renders
links to the product pages.

## Parallax

`assets/parallax.js` is loaded on every page. It finds images inside
overflow-hidden frames (hero slides, collage tiles, product cards, product
gallery, blog cards, collection tiles and the `.media-plx` frames wrapped
around article and static-page images) and shifts them a few pixels against
the scroll, scaling them just enough that no edge is ever exposed.

- Only images currently in view are transformed, on `requestAnimationFrame`.
- Images rendered later by `app.js` (hero slides, homepage carousel) are picked
  up by a `MutationObserver`.
- `prefers-reduced-motion: reduce` disables the effect completely.
- `window.ErigoParallax.refresh()` re-measures and repaints (used by the
  visibility handler and handy for debugging).

## Static pages

`catalog/pages.json` holds the text of nine storefront pages captured from
`erigostore.co.id/pages/<slug>` — about, contact, FAQ, privacy policy, payment
information, exchanges & returns, corporate order and order tracking. The
generator strips the theme's classes and scripts (so the FAQ answers are plain
visible text rather than JS accordions), downloads the page images into
`site/assets/img/pages/`, and writes `site/pages/<slug>.html`.

The store locator page is filled by a map app on the live site, so
`/pages/our-store.html` is rebuilt from the three offline stores in the footer
(name, address, Google Maps link).

Every footer link now points at these pages or at the matching collection;
only “Voucher” is still a placeholder.

## Data sources kept in the repository root

| File | Contents |
| --- | --- |
| `src-home.html` | original page HTML captured from the store |
| `sections/` | original `<section>` fragments |
| `home-text.txt` | all visible copy |
| `rootstyle.txt` | original theme CSS variables / font faces |
| `styles.json`, `typo.json` | computed typography & colours |
| `layout.json`, `layout2.json` | measured geometry |
| `sections.json`, `seclens.json`, `sections-m.json` | section offsets/heights |
| `slides-pretty.json` | hero slide data |
| `products-pretty.json` | product card data |
| `blogs.json` | blog card data |
| `mega-pretty.json`, `menu2.json` | mega menu content |
| `imgs.json`, `imgs.txt`, `image-urls.txt` | image inventory & coordinates |
| `shots/` | reference screenshots of the original (desktop + mobile) |

`extract.js` split `src-home.html` into `sections/`; `download.js` fetched the
local images from the ERIGO CDN.

## Notes

- Links are placeholders (`#`) — this is a presentational clone, with no
  backend or cart persistence.
- The newsletter popup appears once per browser session (sessionStorage).
- `.acl-recovery/` is an unrelated Windows ACL-repair artifact and can be
  ignored.
