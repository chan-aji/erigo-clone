/* ==========================================================================
   ERIGO — collection pages: filters, sorting, load more
   ========================================================================== */

(function () {
  'use strict';

  var grid = document.getElementById('collectionGrid');
  if (!grid) return;

  var layout = document.getElementById('collectionLayout');
  var panel = document.getElementById('filterPanel');
  var overlay = document.getElementById('filterOverlay');
  var toggle = document.getElementById('filterToggle');
  var closeBtn = document.getElementById('filterClose');
  var select = document.getElementById('sortBy');
  var countEl = document.getElementById('productCount');
  var emptyEl = document.getElementById('collectionEmpty');
  var moreWrap = document.getElementById('collectionMore');
  var moreBtn = document.getElementById('loadMore');
  var fromInput = document.getElementById('priceFrom');
  var toInput = document.getElementById('priceTo');
  var checks = Array.prototype.slice.call(
    document.querySelectorAll('.filter-check input[type="checkbox"]')
  );
  var resets = Array.prototype.slice.call(
    document.querySelectorAll('[data-filter-reset]')
  );

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.product-card'));
  var PAGE = 24;
  var shown = PAGE;
  var desktop = window.matchMedia('(min-width: 1025px)');
  var panelOpen = desktop.matches;

  function digits(value) {
    return Number(String(value || '').replace(/[^0-9]/g, '')) || 0;
  }

  function selectedTypes() {
    return checks
      .filter(function (box) { return box.checked; })
      .map(function (box) { return box.value; });
  }

  function matches(card) {
    var price = Number(card.getAttribute('data-price')) || 0;
    var min = digits(fromInput && fromInput.value);
    var max = digits(toInput && toInput.value);

    if (min && price < min) return false;
    if (max && price > max) return false;

    var types = selectedTypes();
    if (types.length && types.indexOf(card.getAttribute('data-type')) === -1) return false;

    return true;
  }

  function render() {
    var flags = cards.map(matches);
    var total = flags.filter(Boolean).length;
    var visible = 0;

    cards.forEach(function (card, i) {
      var show = flags[i] && visible < shown;
      if (show) visible++;
      card.hidden = !show;
    });

    if (countEl) countEl.textContent = total + ' produk';
    if (emptyEl) emptyEl.hidden = total !== 0;
    if (moreWrap) moreWrap.hidden = total <= shown;
  }

  function sortCards() {
    var mode = select ? select.value : 'featured';
    if (mode === 'featured') return;

    var sorted = cards.slice();
    if (mode === 'price-asc') {
      sorted.sort(function (a, b) {
        return Number(a.getAttribute('data-price')) - Number(b.getAttribute('data-price'));
      });
    } else if (mode === 'price-desc') {
      sorted.sort(function (a, b) {
        return Number(b.getAttribute('data-price')) - Number(a.getAttribute('data-price'));
      });
    } else if (mode === 'title') {
      sorted.sort(function (a, b) {
        return (a.getAttribute('data-title') || '')
          .toLowerCase()
          .localeCompare((b.getAttribute('data-title') || '').toLowerCase());
      });
    }

    sorted.forEach(function (card) { grid.appendChild(card); });
  }

  /* ------------------------------------------------------------- filters */

  if (fromInput) fromInput.addEventListener('input', function () { shown = PAGE; render(); });
  if (toInput) toInput.addEventListener('input', function () { shown = PAGE; render(); });
  checks.forEach(function (box) {
    box.addEventListener('change', function () { shown = PAGE; render(); });
  });

  if (select) {
    select.addEventListener('change', function () {
      sortCards();
      shown = PAGE;
      render();
    });
  }

  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      shown += PAGE;
      render();
    });
  }

  resets.forEach(function (btn) {
    btn.addEventListener('click', function () {
      checks.forEach(function (box) { box.checked = false; });
      if (fromInput) fromInput.value = '';
      if (toInput) toInput.value = '';
      if (select) select.value = 'featured';
      shown = PAGE;
      render();
    });
  });

  /* --------------------------------------------------------- panel toggle */

  function setPanel(open) {
    panelOpen = open;
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');

    if (desktop.matches) {
      if (layout) layout.classList.toggle('filters-closed', !open);
      document.body.classList.remove('no-scroll');
      if (overlay) overlay.classList.remove('is-open');
      if (panel) panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    } else {
      document.body.classList.toggle('filters-open', open);
      document.body.classList.toggle('no-scroll', open);
      if (overlay) overlay.classList.toggle('is-open', open);
      if (panel) panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
  }

  if (toggle) {
    toggle.addEventListener('click', function () { setPanel(!panelOpen); });
  }
  if (closeBtn) closeBtn.addEventListener('click', function () { setPanel(false); });
  if (overlay) overlay.addEventListener('click', function () { setPanel(false); });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && panelOpen && !desktop.matches) setPanel(false);
  });

  function syncLayout() {
    if (desktop.matches) {
      document.body.classList.remove('filters-open', 'no-scroll');
      if (overlay) overlay.classList.remove('is-open');
      panelOpen = true;
      if (layout) layout.classList.remove('filters-closed');
      if (panel) panel.setAttribute('aria-hidden', 'false');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    } else {
      if (layout) layout.classList.remove('filters-closed');
      document.body.classList.remove('filters-open', 'no-scroll');
      if (overlay) overlay.classList.remove('is-open');
      if (panel) panel.setAttribute('aria-hidden', 'true');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      panelOpen = false;
    }
  }

  if (desktop.addEventListener) desktop.addEventListener('change', syncLayout);
  else if (desktop.addListener) desktop.addListener(syncLayout);

  render();
})();
