/* ==========================================================================
   ERIGO — search results page
   ========================================================================== */

(function () {
  'use strict';

  var grid = document.getElementById('searchResults');
  if (!grid) return;

  var countEl = document.getElementById('searchCount');
  var emptyEl = document.getElementById('searchEmpty');
  var catalog = window.ERIGO_CATALOG || [];
  var BASE = window.ERIGO_BASE || './';

  function money(value) {
    return 'Rp ' + Number(value || 0).toLocaleString('id-ID', { maximumFractionDigits: 0 });
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function card(product) {
    var href = BASE + 'products/' + product.h + '.html';
    return (
      '<article class="product-card" data-price="' + product.p + '">' +
        '<a class="p-imgwrap" href="' + href + '" aria-label="' + esc(product.t) + '">' +
          '<img class="main" src="' + BASE + 'assets/img/products/' + esc(product.h) + '-1.jpg" alt="' + esc(product.t) + '" loading="lazy">' +
        '</a>' +
        '<div class="p-meta">' +
          '<span class="p-type">' + esc(product.y) + '</span>' +
          '<a class="p-title" href="' + href + '">' + esc(product.t) + '</a>' +
          '<div class="p-price">' +
            '<span class="price-now">' + money(product.p) + '</span>' +
            (product.r > product.p ? '<span class="price-reg">' + money(product.r) + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  var params = new URLSearchParams(window.location.search);
  var query = (params.get('q') || '').trim();
  var words = query.toLowerCase().split(/\s+/).filter(Boolean);

  var matches = words.length
    ? catalog.filter(function (product) {
        var haystack = (product.t + ' ' + product.y).toLowerCase();
        return words.every(function (word) { return haystack.indexOf(word) !== -1; });
      })
    : [];

  if (countEl) {
    countEl.textContent = query
      ? matches.length + ' produk untuk \u201c' + query + '\u201d'
      : 'Masukkan kata kunci pencarian';
  }

  grid.innerHTML = matches.map(card).join('');
  if (emptyEl) emptyEl.hidden = !query || matches.length > 0;
  if (!query) {
    grid.innerHTML = '';
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.querySelector('p').textContent = 'Ketik nama produk di kolom pencarian.';
    }
  }
})();
