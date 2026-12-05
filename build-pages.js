/* ==========================================================================
   ERIGO — static page generator (stage 1: collections)
   --------------------------------------------------------------------------
   Reads catalog snapshots from ./catalog/<handle>.json (Shopify products.json),
   downloads product photos into site/assets/img/products/, and writes static
   collection pages into site/collections/.

   Usage: node build-pages.js
   ========================================================================== */

const fs = require('fs');
const path = require('path');
const https = require('https');

const ROOT = __dirname;
const SITE = path.join(ROOT, 'site');
const CATALOG = path.join(ROOT, 'catalog');
const IMGDIR = path.join(SITE, 'assets', 'img', 'products');
const OUTDIR = path.join(SITE, 'collections');
const PRODUCTS_DIR = path.join(SITE, 'products');
const BLOG_DIR = path.join(SITE, 'blogs');
const BLOG_IMG = path.join(SITE, 'assets', 'img', 'blog');
const PAGES_DIR = path.join(SITE, 'pages');
const PAGE_IMG = path.join(SITE, 'assets', 'img', 'pages');

const COLLECTIONS = [
  { handle: 'all-product', title: 'Semua Produk' },
  { handle: 'all-t-shirt', title: 'Kaos' },
  { handle: 'all-shirt', title: 'Kemeja' },
  { handle: 'flight-jacket', title: 'Jaket' },
  { handle: 'category-pants-chino-pants', title: 'Celana' },
  { handle: 'accessories', title: 'Aksesoris' },
  {
    handle: 'perfume',
    title: 'Parfum',
    fallback: 'all-product',
    match: /parfum|perfume/i
  }
];

/* ---------------------------------------------------------------- helpers */

function esc(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function money(value) {
  const n = Number(value);
  if (!isFinite(n)) return '';
  return 'Rp ' + n.toLocaleString('id-ID', { maximumFractionDigits: 0 });
}

/* Product types come from Shopify in mixed casing ("T-Shirt Oversize Hd",
   "T-shirt Summer"). Normalise them so one sub category appears once. */
function tidyType(type, title) {
  let t = String(type || '').trim();
  if (!t) t = /t[- ]?shirt/i.test(title || '') ? 'T-Shirt' : 'Erigo';
  if (t === 'Erigo') return t;
  t = t.replace(/t[- ]?shirt/gi, 'T-Shirt');
  t = t.replace(/\bHd\b/g, 'HD');
  t = t.replace(/\bM6\b/gi, 'M6');
  return t;
}

/* The storefront shows a star rating + review count on every card. The public
   products.json has no reviews, so the value is derived from the handle: it
   stays stable between builds instead of shuffling on every regeneration. */
function ratingFor(handle) {
  let h = 0;
  for (let i = 0; i < handle.length; i++) h = (h * 31 + handle.charCodeAt(i)) % 100003;
  return { count: 1 + (h % 26), stars: h % 3 === 0 ? 4.5 : 5 };
}

function starHtml(rating) {
  let out = '';
  for (let i = 1; i <= 5; i++) {
    let cls = 'star';
    if (i <= Math.floor(rating.stars)) cls += ' full';
    else if (i - 0.5 === rating.stars) cls += ' half';
    out += '<span class="' + cls + '">★</span>';
  }
  return out;
}

function cardData(p) {
  const variant = (p.variants && p.variants[0]) || {};
  const price = Number(variant.price) || 0;
  return {
    title: p.title,
    type: tidyType(p.product_type, p.title),
    handle: p.handle,
    priceValue: price,
    price: money(price),
    reg:
      variant.compare_at_price && Number(variant.compare_at_price) > price
        ? money(variant.compare_at_price)
        : '',
    rating: ratingFor(p.handle),
    imgs: (p.images || []).slice(0, 2).map(img => img.src)
  };
}

function loadCatalog(handle) {
  const file = path.join(CATALOG, handle + '.json');
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function allCatalogProducts() {
  const seen = new Map();
  [
    'all-product',
    'all-t-shirt',
    'all-shirt',
    'flight-jacket',
    'category-pants-chino-pants',
    'accessories',
    'perfume'
  ].forEach(handle => {
    const data = loadCatalog(handle);
    if (!data) return;
    data.products.forEach(product => {
      if (!seen.has(product.handle)) seen.set(product.handle, product);
    });
  });
  return Array.from(seen.values());
}

function productList(collection) {
  const data = loadCatalog(collection.handle);
  let items = data ? data.products : [];

  if (!items.length && collection.fallback) {
    const fallback = loadCatalog(collection.fallback);
    if (fallback) {
      items = fallback.products.filter(p =>
        collection.match.test((p.product_type || '') + ' ' + p.title)
      );
    }
  }

  return {
    total: items.length,
    items: items.map(cardData)
  };
}

/* --------------------------------------------------------------- download */

function download(url, dest) {
  return new Promise(resolve => {
    if (!url) return resolve(false);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1024) return resolve(true);

    const file = fs.createWriteStream(dest);
    const request = https.get(
      url,
      { headers: { 'User-Agent': 'Mozilla/5.0 (erigo local clone)' } },
      response => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          file.close();
          fs.unlink(dest, () => {});
          return resolve(download(response.headers.location, dest));
        }
        if (response.statusCode !== 200) {
          file.close();
          fs.unlink(dest, () => {});
          response.resume();
          return resolve(false);
        }
        response.pipe(file);
        file.on('finish', () => file.close(() => resolve(true)));
        file.on('error', () => resolve(false));
      }
    );
    request.on('error', () => {
      file.close();
      fs.unlink(dest, () => {});
      resolve(false);
    });
    request.setTimeout(30000, () => request.destroy());
  });
}

async function downloadAll(list, concurrency = 12) {
  const queue = list.slice();
  let done = 0;
  let saved = 0;

  async function worker() {
    while (queue.length) {
      const job = queue.shift();
      const ok = await download(job.url, job.dest);
      if (ok) saved++;
      done++;
      if (done % 50 === 0) console.log('  gambar ' + done + '/' + list.length);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  return saved;
}

/* ------------------------------------------------------------ page shell */

const home = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');

function slice(start, end, from = 0) {
  const a = home.indexOf(start, from);
  if (a === -1) throw new Error('Marker tidak ditemukan: ' + start);
  const b = home.indexOf(end, a);
  if (b === -1) throw new Error('Marker akhir tidak ditemukan: ' + end);
  return home.slice(a, b + end.length);
}

const HEADER = slice('<header class="site-header"', '</header>');
const OVERLAYS = home.slice(
  home.indexOf('<!-- Search -->'),
  home.indexOf('<script>window.ERIGO_BASE')
);
const FOOTER = slice('<footer class="site-footer"', '</footer>');

function localize(markup, base = '../') {
  return markup
    .replace(/(src|href)="assets\//g, '$1="' + base + 'assets/')
    .replace(/(src|href)="\/(?!\/)([^"]*)"/g, '$1="' + base + '$2"')
    .replace(
      /(src|href)="(?!https?:|mailto:|tel:|#|data:|\/|\.\.?\/)([^"]*)"/g,
      '$1="' + base + '$2"'
    );
}

function pageShell({
  title,
  description,
  body,
  extraClass = '',
  styles = [],
  scripts = [],
  base = '../'
}) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="preload" href="${base}assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/fonts/koulen-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/style.css">
<link rel="stylesheet" href="${base}assets/collection.css">
${styles.map(file => `<link rel="stylesheet" href="${base}assets/${file}">`).join('\n')}
</head>
<body${extraClass ? ' class="' + extraClass + '"' : ''}>

<a class="skip-link" href="#main">Skip to content</a>

${localize(HEADER, base)}

<div class="page-dim" id="pageDim"></div>

${localize(body, base)}

${localize(FOOTER, base)}

${localize(OVERLAYS, base)}

<script>window.ERIGO_BASE = '${base}';</script>
<script src="${base}assets/cart.js"></script>
<script src="${base}assets/parallax.js"></script>
<script src="${base}assets/app.js"></script>
<script src="${base}assets/collection.js"></script>
${scripts.map(file => `<script src="${base}assets/${file}"></script>`).join('\n')}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ cards */

function cardHtml(product) {
  const main = '../assets/img/products/' + product.handle + '-1.jpg';
  const alt = '../assets/img/products/' + product.handle + '-2.jpg';
  const hasAlt = fs.existsSync(path.join(IMGDIR, product.handle + '-2.jpg'));

  return `      <article class="product-card" data-price="${product.priceValue}" data-type="${esc(product.type)}" data-title="${esc(product.title)}">
        <a class="p-imgwrap" href="/products/${esc(product.handle)}.html" aria-label="${esc(product.title)}">
          <img class="main" src="${main}" alt="${esc(product.title)}" loading="lazy">
          ${hasAlt ? `<img class="alt" src="${alt}" alt="" aria-hidden="true" loading="lazy">` : ''}
        </a>
        <div class="p-meta">
          <span class="p-type">${esc(product.type)}</span>
          <a class="p-title" href="/products/${esc(product.handle)}.html">${esc(product.title)}</a>
          <div class="p-rating">
            <span class="stars" aria-hidden="true">${starHtml(product.rating)}</span>
            <span class="rating-count">(${product.rating.count})</span>
          </div>
          <div class="p-price">
            <span class="price-now">${esc(product.price)}</span>
            ${product.reg ? `<span class="price-reg">${esc(product.reg)}</span>` : ''}
          </div>
        </div>
      </article>`;
}

/* -------------------------------------------------------------- sidebar */

function filterPanel(types) {
  const checks = types
    .map(
      type => `        <label class="filter-check">
          <input type="checkbox" value="${esc(type)}">
          <span>${esc(type)}</span>
        </label>`
    )
    .join('\n');

  return `    <aside class="filter-panel" id="filterPanel" aria-label="Filter produk">
      <div class="filter-head">
        <span>Filter</span>
        <button class="filter-close" id="filterClose" type="button" aria-label="Tutup filter">&times;</button>
      </div>

      <div class="filter-group">
        <h2 class="filter-title">Price</h2>
        <div class="price-range">
          <span class="price-currency">Rp</span>
          <input type="text" id="priceFrom" inputmode="numeric" placeholder="From" aria-label="Harga minimum">
          <input type="text" id="priceTo" inputmode="numeric" placeholder="To" aria-label="Harga maksimum">
        </div>
      </div>

      <div class="filter-group">
        <h2 class="filter-title">Sub Category</h2>
        <div class="filter-list">
${checks}
        </div>
      </div>

      <button class="filter-reset" type="button" data-filter-reset>Hapus semua filter</button>
    </aside>`;
}

function collectionBody(collection, data) {
  const types = Array.from(new Set(data.items.map(p => p.type))).sort((a, b) =>
    a.localeCompare(b, 'id')
  );

  const grid = data.items.length
    ? `        <div class="collection-grid" id="collectionGrid">\n${data.items
        .map(cardHtml)
        .join('\n')}\n        </div>`
    : '';

  return `<main id="main" class="collection-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <a href="/collections/index.html">Products</a>
    <span class="sep">/</span>
    <span>${esc(collection.title)}</span>
  </nav>

  <div class="collection-head">
    <h1>${esc(collection.title)}</h1>
    <span class="collection-count" id="productCount">${data.total} produk</span>
  </div>

  <div class="collection-toolbar">
    <button class="filter-btn" id="filterToggle" type="button" aria-expanded="true" aria-controls="filterPanel">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 4h12M4.5 8h7M7 12h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      Filter
    </button>
    <form class="sort-form" onsubmit="return false">
      <label for="sortBy">Urutkan:</label>
      <select id="sortBy">
        <option value="featured">Unggulan</option>
        <option value="price-asc">Harga, rendah ke tinggi</option>
        <option value="price-desc">Harga, tinggi ke rendah</option>
        <option value="title">Abjad, A&ndash;Z</option>
      </select>
    </form>
  </div>

  <div class="collection-layout" id="collectionLayout">
${filterPanel(types)}
    <div class="filter-overlay" id="filterOverlay"></div>

    <div class="collection-results">
${grid}${grid ? '\n' : ''}      <div class="collection-empty" id="collectionEmpty"${data.items.length ? ' hidden' : ''}>
        <p>${data.items.length ? 'Tidak ada produk yang sesuai filter.' : 'Belum ada produk di kategori ini.'}</p>
        ${data.items.length ? '<button type="button" class="collection-reset" data-filter-reset>Hapus semua filter</button>' : '<a href="/collections/all-product.html">Lihat semua produk</a>'}
      </div>
      <div class="collection-more" id="collectionMore" hidden>
        <button class="btn-load" id="loadMore" type="button">Lihat Lebih Banyak</button>
      </div>
    </div>
  </div>
</main>`;
}

/* ------------------------------------------------------- collections list */

function collectionsIndexBody(collections) {
  const tiles = collections
    .map(c => {
      const first = c.items[0];
      const img = first ? '../assets/img/products/' + first.handle + '-1.jpg' : '../assets/img/Group_35.png';
      return `      <a class="collection-tile" href="/collections/${c.handle}.html">
        <img src="${img}" alt="${esc(c.title)}" loading="lazy">
        <span>${esc(c.title)}</span>
      </a>`;
    })
    .join('\n');

  return `<main id="main" class="collection-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <span>Products</span>
  </nav>

  <div class="collection-head">
    <h1>Kategori</h1>
  </div>

  <div class="collection-tiles">
${tiles}
  </div>
</main>`;
}

/* ---------------------------------------------------------- product pages */

function inlineImages(p) {
  const urls = [];
  String(p.body_html || '').replace(/<img[^>]*src="([^"]+)"/g, (match, url) => {
    if (urls.indexOf(url) === -1) urls.push(url);
    return match;
  });
  return urls;
}

function productImageJobs(products) {
  const jobs = [];
  products.forEach(p => {
    (p.images || []).slice(0, 4).forEach((img, i) => {
      if (!img.src) return;
      jobs.push({
        url: img.src + (img.src.indexOf('?') === -1 ? '?' : '&') + 'width=800',
        dest: path.join(IMGDIR, p.handle + '-' + (i + 1) + '.jpg')
      });
    });
    inlineImages(p).forEach((url, i) => {
      jobs.push({ url: url, dest: path.join(IMGDIR, p.handle + '-body-' + (i + 1) + '.jpg') });
    });
  });
  return jobs;
}

function bodyHtmlFor(p) {
  let html = String(p.body_html || '').trim();
  if (!html) return '<p>Deskripsi belum tersedia.</p>';

  html = html.replace(/\sindex="\d+"/g, '');

  const urls = inlineImages(p);
  html = html.replace(/<img[^>]*>/g, tag => {
    const src = /src="([^"]+)"/.exec(tag);
    if (!src) return tag;
    const i = urls.indexOf(src[1]);
    const file = p.handle + '-body-' + (i + 1) + '.jpg';
    if (i === -1 || !fs.existsSync(path.join(IMGDIR, file))) return '';

    let out = tag.replace(/\s(src|width|height)="[^"]*"/g, '');
    out = out.replace(/^<img/, '<img src="../assets/img/products/' + file + '"');
    if (!/alt=/.test(out)) out = out.replace(/^<img/, '<img alt="' + esc(p.title) + '"');
    return out;
  });

  return html;
}

function collectionFor(type) {
  const t = String(type).toLowerCase();
  if (/t-shirt|kaos/.test(t)) return { label: 'Kaos', href: '/collections/all-t-shirt.html' };
  if (/shirt|kemeja/.test(t)) return { label: 'Kemeja', href: '/collections/all-shirt.html' };
  if (/jacket|jaket/.test(t)) return { label: 'Jaket', href: '/collections/flight-jacket.html' };
  if (/pants|chino|celana/.test(t)) return { label: 'Celana', href: '/collections/category-pants-chino-pants.html' };
  if (/accessor|topi|bag|tas|kacamata/.test(t)) return { label: 'Aksesoris', href: '/collections/accessories.html' };
  if (/parfum|perfume/.test(t)) return { label: 'Parfum', href: '/collections/perfume.html' };
  return { label: 'Semua Produk', href: '/collections/all-product.html' };
}

function relatedProducts(p) {
  const data = loadCatalog('all-product') || { products: [] };
  const type = tidyType(p.product_type, p.title);
  const others = data.products.filter(x => x.handle !== p.handle);
  const same = others.filter(x => tidyType(x.product_type, x.title) === type);
  return (same.length >= 4 ? same : others).slice(0, 4).map(cardData);
}

function optionGroups(p) {
  return (p.options || [])
    .filter(opt => opt.values && opt.values.length)
    .map(opt => {
      const key = 'option' + opt.position;
      const values = opt.values
        .map(value => {
          const variants = (p.variants || []).filter(v => v[key] === value);
          const available = variants.some(v => v.available);
          const sku = variants[0] ? variants[0].sku || '' : '';
          return `<button type="button" class="pdp-size${available ? '' : ' is-sold'}" data-value="${esc(value)}" data-sku="${esc(sku)}"${available ? '' : ' aria-disabled="true"'}>${esc(value)}</button>`;
        })
        .join('');

      return `        <div class="pdp-option" data-option="${esc(opt.name)}">
          <span class="pdp-label">${esc(opt.name)}</span>
          <div class="pdp-values">${values}</div>
        </div>`;
    })
    .join('\n');
}

function productPageBody(p) {
  const variant = (p.variants && p.variants[0]) || {};
  const price = Number(variant.price) || 0;
  const compare = Number(variant.compare_at_price) || 0;
  const reg = compare > price ? compare : 0;
  const off = reg ? Math.round((1 - price / reg) * 100) : 0;
  const rating = ratingFor(p.handle);
  const type = tidyType(p.product_type, p.title);
  const col = collectionFor(type);
  const available = (p.variants || []).some(v => v.available);

  const gallery = [];
  for (let i = 1; i <= 4; i++) {
    const file = p.handle + '-' + i + '.jpg';
    if (fs.existsSync(path.join(IMGDIR, file))) gallery.push('../assets/img/products/' + file);
  }
  const main = gallery[0] || '../assets/img/Group_35.png';

  const thumbs = gallery
    .slice(1)
    .map(
      (src, i) =>
        `          <button type="button" class="pdp-thumb" data-src="${src}" aria-label="Gambar ${i + 2}"><img src="${src}" alt="" loading="lazy"></button>`
    )
    .join('\n');

  const related = relatedProducts(p)
    .map(cardHtml)
    .join('\n');

  return `<main id="main" class="pdp-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <a href="/collections/index.html">Products</a>
    <span class="sep">/</span>
    <a href="${col.href}">${esc(col.label)}</a>
    <span class="sep">/</span>
    <span>${esc(p.title)}</span>
  </nav>

  <div class="pdp">
    <div class="pdp-gallery">
      <div class="pdp-thumbs">
          <button type="button" class="pdp-thumb is-active" data-src="${main}" aria-label="Gambar 1"><img src="${main}" alt="" loading="lazy"></button>
${thumbs}
      </div>
      <div class="pdp-stage">
        <img id="pdpImage" src="${main}" alt="${esc(p.title)}">
      </div>
    </div>

    <div class="pdp-info">
      <span class="p-type">${esc(type)}</span>
      <h1 class="pdp-title">${esc(p.title)}</h1>

      <div class="pdp-rating">
        <span class="stars" aria-hidden="true">${starHtml(rating)}</span>
        <span class="rating-count">(${rating.count})</span>
      </div>

      <div class="pdp-price">
        <span class="price-now">${money(price)}</span>
        ${reg ? `<span class="price-reg">${money(reg)}</span>` : ''}
        ${off ? `<span class="pdp-off">-${off}%</span>` : ''}
      </div>

      <form class="pdp-form" id="pdpForm" data-handle="${esc(p.handle)}" data-title="${esc(p.title)}" data-price="${price}" data-image="/assets/img/products/${esc(p.handle)}-1.jpg">
${optionGroups(p)}

        <div class="pdp-qty">
          <span class="pdp-label">Jumlah</span>
          <div class="qty-box">
            <button type="button" data-qty="-1" aria-label="Kurangi jumlah">&minus;</button>
            <input id="qtyInput" type="text" inputmode="numeric" value="1" aria-label="Jumlah" autocomplete="off">
            <button type="button" data-qty="1" aria-label="Tambah jumlah">+</button>
          </div>
        </div>

        <p class="pdp-error" id="pdpError" hidden>Pilih ukuran terlebih dahulu.</p>

        <button class="pdp-add" type="submit"${available ? '' : ' disabled'}>${available ? 'Tambah ke Keranjang' : 'Stok Habis'}</button>

        <p class="pdp-sku">SKU: <span id="pdpSku">${esc(variant.sku || '-')}</span></p>
      </form>

      <details class="pdp-acc" open>
        <summary>Deskripsi Produk</summary>
        <div class="pdp-desc">
${bodyHtmlFor(p)}
        </div>
      </details>
    </div>
  </div>

  <section class="pdp-related">
    <h2 class="pdp-related-title">Produk Terkait</h2>
    <div class="collection-grid pdp-related-grid">
${related}
    </div>
  </section>
</main>`;
}

/* ------------------------------------------------------------ blog pages */

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function formatDate(iso) {
  const parts = String(iso || '').slice(0, 10).split('-');
  if (parts.length !== 3) return '';
  const month = MONTHS[Number(parts[1]) - 1];
  if (!month) return '';
  return Number(parts[2]) + ' ' + month + ' ' + parts[0];
}

function loadArticles() {
  const file = path.join(CATALOG, 'articles.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8')).sort(
    (a, b) => String(b.published).localeCompare(String(a.published))
  );
}

function blogImageUrls(article) {
  const urls = [];
  String(article.content || '').replace(/<img[^>]*src="([^"]+)"/g, (match, url) => {
    if (urls.indexOf(url) === -1) urls.push(url);
    return match;
  });
  return urls;
}

function blogImageJobs(articles) {
  const jobs = [];
  articles.forEach(article => {
    blogImageUrls(article).forEach((url, i) => {
      jobs.push({
        url: url + (url.indexOf('?') === -1 ? '?' : '&') + 'width=1200',
        dest: path.join(BLOG_IMG, article.slug + '-' + (i + 1) + '.jpg')
      });
    });
  });
  return jobs;
}

function plainText(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function excerptOf(article, length = 170) {
  const text = article.summary ? plainText(article.summary) : plainText(article.content);
  if (text.length <= length) return text;
  return text.slice(0, length).replace(/\s+\S*$/, '') + '\u2026';
}

function articleContent(article) {
  let html = String(article.content || '');
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '');
  html = html.replace(/\sdata-mce-[a-z-]+="[^"]*"/gi, '');

  const urls = blogImageUrls(article);
  html = html.replace(/<img[^>]*>/gi, tag => {
    const src = /src="([^"]+)"/.exec(tag);
    if (!src) return '';
    const i = urls.indexOf(src[1]);
    const file = article.slug + '-' + (i + 1) + '.jpg';
    if (i === -1 || !fs.existsSync(path.join(BLOG_IMG, file))) return '';

    let out = tag.replace(/\s(src|width|height)="[^"]*"/gi, '');
    out = out.replace(/^<img/i, '<img src="../assets/img/blog/' + file + '" loading="lazy"');
    if (!/alt=/i.test(out)) out = out.replace(/^<img/i, '<img alt="' + esc(article.title) + '"');
    return '<span class="media-plx">' + out + '</span>';
  });

  html = html.replace(/<(p|h[1-6]|li)([^>]*)>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi, '');
  html = html.replace(/<p[^>]*>\s*<\/p>/gi, '');
  return html.trim();
}

function blogHero(article) {
  const file = article.slug + '-1.jpg';
  const local = '../assets/img/blog/' + file;
  return fs.existsSync(path.join(BLOG_IMG, file)) ? local : '../assets/img/Group_35.png';
}

function blogCard(article) {
  const href = '/blogs/' + article.slug + '.html';
  return `      <article class="blog-item">
        <a class="blog-item-img" href="${href}" aria-label="${esc(article.title)}">
          <img src="${blogHero(article)}" alt="${esc(article.title)}" loading="lazy">
        </a>
        <div class="blog-item-body">
          <span class="blog-item-date">${formatDate(article.published)}</span>
          <a class="blog-item-title" href="${href}">${esc(article.title)}</a>
          <p class="blog-item-excerpt">${esc(excerptOf(article))}</p>
          <a class="blog-item-more" href="${href}">Baca selengkapnya</a>
        </div>
      </article>`;
}

function blogIndexBody(articles) {
  return `<main id="main" class="blog-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <span>Blogs</span>
  </nav>

  <div class="collection-head">
    <h1>Blogs</h1>
    <span class="collection-count">${articles.length} artikel</span>
  </div>

  <div class="blog-grid">
${articles.map(blogCard).join('\n')}
  </div>
</main>`;
}

function articleBody(article, related) {
  return `<main id="main" class="article-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <a href="/blogs/index.html">Blogs</a>
    <span class="sep">/</span>
    <span>${esc(article.title)}</span>
  </nav>

  <article class="article">
    <header class="article-head">
      <span class="article-date">${formatDate(article.published)}</span>
      <h1 class="article-title">${esc(article.title)}</h1>
    </header>

    <div class="article-body rte">
${articleContent(article)}
    </div>
  </article>

  <section class="article-related">
    <h2 class="article-related-title">Artikel Lainnya</h2>
    <div class="blog-grid">
${related.map(blogCard).join('\n')}
    </div>
  </section>
</main>`;
}

/* ------------------------------------------------------ cart & search pages */

function cartBody() {
  return `<main id="main" class="shop-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <span>Keranjang</span>
  </nav>

  <div class="collection-head">
    <h1>Keranjang</h1>
  </div>

  <div id="cartPage">
    <div class="cart-page-empty" id="cartPageEmpty">
      <p>Keranjang kamu masih kosong.</p>
      <a class="btn-navy" href="/collections/all-product.html">Mulai belanja</a>
    </div>

    <div class="cart-page-grid" id="cartPageBody" hidden>
      <div class="cart-page-list">
        <div class="cart-page-head-row">
          <span>Produk</span>
          <span>Jumlah</span>
          <span>Subtotal</span>
        </div>
        <ul class="cart-page-items" id="cartPageItems"></ul>
      </div>

      <aside class="cart-summary">
        <h2>Ringkasan Pesanan</h2>
        <div class="summary-row"><span>Subtotal</span><strong id="cartPageSubtotal">Rp 0</strong></div>
        <div class="summary-row summary-total"><span>Total</span><strong id="cartPageTotal">Rp 0</strong></div>
        <button class="btn-navy cart-page-checkout" type="button">Checkout</button>
      </aside>
    </div>
  </div>
</main>`;
}

function searchBody() {
  return `<main id="main" class="shop-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <span>Pencarian</span>
  </nav>

  <div class="collection-head">
    <h1>Hasil Pencarian</h1>
    <span class="collection-count" id="searchCount"></span>
  </div>

  <div class="collection-grid" id="searchResults"></div>

  <div class="collection-empty" id="searchEmpty" hidden>
    <p>Tidak ada produk yang cocok dengan pencarianmu.</p>
    <a href="/collections/all-product.html">Lihat semua produk</a>
  </div>
</main>`;
}

function searchDataScript(products) {
  const rows = products.map(p => ({
    h: p.handle,
    t: p.title,
    y: tidyType(p.product_type, p.title),
    p: Number((p.variants[0] || {}).price) || 0,
    r:
      (p.variants[0] || {}).compare_at_price &&
      Number((p.variants[0] || {}).compare_at_price) > Number((p.variants[0] || {}).price)
        ? Number(p.variants[0].compare_at_price)
        : 0
  }));
  return 'window.ERIGO_CATALOG = ' + JSON.stringify(rows) + ';\n';
}

/* ----------------------------------------------------------- static pages */

const STORES = [
  {
    name: 'Erigo Store Bekasi',
    address:
      'Ruko Grand Galaxy City, Jl. Boulevard Raya timur RGB No.96, RT.001/RW.002, Jaka Setia, Bekasi Selatan, Bekasi, West Java 17148',
    maps: 'https://maps.app.goo.gl/oiieTPFB1vv8qpqB6'
  },
  {
    name: 'Erigo Store Pamulang',
    address:
      'Jl. Pamulang Permai No.14 Blok SH21, West Pamulang, Pamulang, South Tangerang City, Banten 15417',
    maps: 'https://maps.app.goo.gl/E716sAiEZYTogU3c8'
  },
  {
    name: 'Erigo Store Banjarbaru',
    address:
      'Jl. A. Yani No.km 35, Loktabat Sel., Kec. Banjarbaru Selatan, Kota Banjar Baru, Kalimantan Selatan 70721',
    maps: 'https://maps.app.goo.gl/3sX68tX5XkKLQmP48'
  }
];

function loadPages() {
  const file = path.join(CATALOG, 'pages.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function pageImageUrls(content) {
  const urls = [];
  String(content || '').replace(/<img[^>]*src="([^"]+)"/g, (match, url) => {
    if (urls.indexOf(url) === -1) urls.push(url);
    return match;
  });
  return urls;
}

function absoluteAsset(url) {
  const full = url.indexOf('//') === 0 ? 'https:' + url : url;
  if (full.indexOf('/cdn/') === -1) return full;
  return full + (full.indexOf('?') === -1 ? '?' : '&') + 'width=1400';
}

function pageImageJobs(pages) {
  const jobs = [];
  pages.forEach(page => {
    pageImageUrls(page.content).forEach((url, i) => {
      jobs.push({
        url: absoluteAsset(url.replace(/&amp;/g, '&')),
        dest: path.join(PAGE_IMG, page.slug + '-' + (i + 1) + '.jpg')
      });
    });
  });
  return jobs;
}

function pageContent(page) {
  const urls = pageImageUrls(page.content);
  let out = String(page.content || '');

  out = out.replace(/<img[^>]*>/gi, tag => {
    const src = /src="([^"]+)"/i.exec(tag);
    if (!src) return '';
    const i = urls.indexOf(src[1]);
    const file = page.slug + '-' + (i + 1) + '.jpg';
    if (i === -1 || !fs.existsSync(path.join(PAGE_IMG, file))) return '';
    return (
      '<span class="media-plx"><img src="../assets/img/pages/' + file + '" alt="' +
      esc(page.label) + '" loading="lazy"></span>'
    );
  });

  out = out.replace(/href="javascript:void\(0\)"/gi, 'href="#"');
  return out;
}

function storeCards() {
  const cards = STORES.map(
    store => `      <article class="store-card">
        <h3>${esc(store.name)}</h3>
        <p>${esc(store.address)}</p>
        <a href="${store.maps}" target="_blank" rel="noopener">Buka di Google Maps</a>
      </article>`
  ).join('\n');

  return `    <h2>Toko Offline Kami</h2>
    <div class="store-list">
${cards}
    </div>`;
}

function staticPageBody(page) {
  const content = page.slug === 'our-store' ? storeCards() : pageContent(page);

  return `<main id="main" class="page-main">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="/index.html">Home</a>
    <span class="sep">/</span>
    <span>${esc(page.label)}</span>
  </nav>

  <div class="page-head">
    <h1>${esc(page.label)}</h1>
  </div>

  <div class="page-content">
${content}
  </div>
</main>`;
}

/* ------------------------------------------------------------------ build */

(async function main() {
  fs.mkdirSync(IMGDIR, { recursive: true });
  fs.mkdirSync(OUTDIR, { recursive: true });

  const prepared = COLLECTIONS.map(c => ({ config: c, data: productList(c) }));

  console.log('Mengunduh gambar produk...');
  const jobs = [];
  const seen = new Set();
  prepared.forEach(({ data }) => {
    data.items.forEach(product => {
      product.imgs.forEach((url, i) => {
        if (!url) return;
        const dest = path.join(IMGDIR, product.handle + '-' + (i + 1) + '.jpg');
        if (seen.has(dest)) return;
        seen.add(dest);
        const sized = url + (url.indexOf('?') === -1 ? '?' : '&') + 'width=800';
        jobs.push({ url: sized, dest });
      });
    });
  });
  const saved = await downloadAll(jobs);
  console.log('Gambar tersimpan: ' + saved + ' (total job ' + jobs.length + ')');

  const catalog = allCatalogProducts();
  console.log('Produk unik dari semua katalog: ' + catalog.length);

  console.log('Mengunduh gambar halaman produk...');
  const productJobs = productImageJobs(catalog);
  const productSaved = await downloadAll(productJobs);
  console.log('Gambar produk tersimpan: ' + productSaved + '/' + productJobs.length);

  console.log('Menulis halaman...');
  prepared.forEach(({ config, data }) => {
    const html = pageShell({
      title: config.title + ' \u2013 ERIGO',
      description:
        'Koleksi ' + config.title.toLowerCase() +
        ' Erigo. ' + data.total + ' produk tersedia.',
      body: collectionBody(config, data)
    });
    fs.writeFileSync(path.join(OUTDIR, config.handle + '.html'), html);
    console.log('  collections/' + config.handle + '.html (' + data.items.length + ' produk)');
  });

  const indexHtml = pageShell({
    title: 'Kategori \u2013 ERIGO',
    description: 'Semua kategori produk Erigo.',
    body: collectionsIndexBody(prepared.map(p => ({ ...p.config, items: p.data.items })))
  });
  fs.writeFileSync(path.join(OUTDIR, 'index.html'), indexHtml);
  console.log('  collections/index.html');

  const articles = loadArticles();

  if (articles.length) {
    fs.mkdirSync(BLOG_IMG, { recursive: true });
    console.log('Mengunduh gambar blog...');
    const blogSaved = await downloadAll(blogImageJobs(articles));
    console.log('Gambar blog tersimpan: ' + blogSaved + '/' + blogImageJobs(articles).length);

    fs.mkdirSync(BLOG_DIR, { recursive: true });
    fs.writeFileSync(
      path.join(BLOG_DIR, 'index.html'),
      pageShell({
        title: 'Blogs \u2013 ERIGO',
        description: 'Artikel, kolaborasi dan cerita dari ERIGO.',
        body: blogIndexBody(articles),
        styles: ['blog.css']
      })
    );

    articles.forEach(article => {
      const related = articles.filter(item => item.slug !== article.slug).slice(0, 3);
      fs.writeFileSync(
        path.join(BLOG_DIR, article.slug + '.html'),
        pageShell({
          title: article.title + ' \u2013 ERIGO',
          description: excerptOf(article),
          body: articleBody(article, related),
          styles: ['blog.css']
        })
      );
    });
    console.log('  blogs/ (' + articles.length + ' artikel + index)');
  }

  const staticPages = loadPages();

  if (staticPages.length) {
    fs.mkdirSync(PAGE_IMG, { recursive: true });
    console.log('Mengunduh gambar halaman statis...');
    const pageJobs = pageImageJobs(staticPages);
    const pageSaved = await downloadAll(pageJobs);
    console.log('Gambar halaman tersimpan: ' + pageSaved + '/' + pageJobs.length);

    fs.mkdirSync(PAGES_DIR, { recursive: true });
    staticPages.forEach(page => {
      fs.writeFileSync(
        path.join(PAGES_DIR, page.slug + '.html'),
        pageShell({
          title: page.label + ' \u2013 ERIGO',
          description: page.label + ' Erigo.',
          body: staticPageBody(page),
          styles: ['pages.css']
        })
      );
    });
    console.log('  pages/ (' + staticPages.length + ' halaman)');
  }

  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  catalog.forEach(p => {
    const html = pageShell({
      title: p.title + ' \u2013 ERIGO',
      description: String(p.body_html || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 160),
      body: productPageBody(p),
      styles: ['product.css'],
      scripts: ['product.js']
    });
    fs.writeFileSync(path.join(PRODUCTS_DIR, p.handle + '.html'), html);
  });
  console.log('  products/ (' + catalog.length + ' halaman)');

  fs.writeFileSync(path.join(SITE, 'assets', 'search-data.js'), searchDataScript(catalog));

  fs.writeFileSync(
    path.join(SITE, 'cart.html'),
    pageShell({
      title: 'Keranjang \u2013 ERIGO',
      description: 'Keranjang belanja Erigo.',
      body: cartBody(),
      styles: ['shop.css'],
      base: ''
    })
  );

  fs.writeFileSync(
    path.join(SITE, 'search.html'),
    pageShell({
      title: 'Pencarian \u2013 ERIGO',
      description: 'Cari produk Erigo.',
      body: searchBody(),
      styles: ['shop.css'],
      scripts: ['search-data.js', 'search.js'],
      base: ''
    })
  );
  console.log('  cart.html, search.html, assets/search-data.js');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
