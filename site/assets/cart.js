/* ==========================================================================
   ERIGO — cart drawer + cart page (localStorage, shared by every page)
   ========================================================================== */

(function () {
  'use strict';

  var KEY = 'erigo-cart-v1';
  var BASE = window.ERIGO_BASE || './';

  function photo(src) {
    return BASE + String(src == null ? '' : src).replace(/^(?:\.\.\/|\/)+/, '');
  }

  function itemHref(handle) {
    return BASE + 'products/' + handle + '.html';
  }
  var badge = document.getElementById('cartCount');
  var list = document.getElementById('cartItems');
  var empty = document.getElementById('cartEmpty');
  var foot = document.getElementById('cartFoot');
  var totalEl = document.getElementById('cartTotal');
  var panel = document.getElementById('cartPanel');

  var pageItems = document.getElementById('cartPageItems');
  var pageBody = document.getElementById('cartPageBody');
  var pageEmpty = document.getElementById('cartPageEmpty');
  var pageSubtotal = document.getElementById('cartPageSubtotal');
  var pageTotal = document.getElementById('cartPageTotal');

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

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function save(items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (err) {
      /* storage disabled — keep the drawer usable for this page */
    }
    paint(items);
  }

  function qtyBox(item) {
    return (
      '<div class="cart-qty">' +
        '<button type="button" data-act="dec" aria-label="Kurangi jumlah">&minus;</button>' +
        '<span>' + item.qty + '</span>' +
        '<button type="button" data-act="inc" aria-label="Tambah jumlah">+</button>' +
      '</div>'
    );
  }

  function paintDrawer(items, count) {
    if (badge) {
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }
    if (!list) return;

    list.innerHTML = items
      .map(function (item) {
        return (
          '<li class="cart-item" data-id="' + esc(item.id) + '">' +
            '<img src="' + esc(photo(item.image)) + '" alt="" loading="lazy">' +
            '<div class="cart-item-main">' +
              '<a class="cart-item-title" href="' + itemHref(esc(item.handle)) + '">' + esc(item.title) + '</a>' +
              (item.variant ? '<span class="cart-item-variant">' + esc(item.variant) + '</span>' : '') +
              '<div class="cart-item-row">' +
                '<span class="cart-item-price">' + money(item.price) + '</span>' +
                qtyBox(item) +
              '</div>' +
            '</div>' +
            '<button type="button" class="cart-item-remove" data-act="remove" aria-label="Hapus item">&times;</button>' +
          '</li>'
        );
      })
      .join('');

    var hasItems = items.length > 0;
    list.hidden = !hasItems;
    if (empty) empty.hidden = hasItems;
    if (foot) foot.hidden = !hasItems;
    if (totalEl) {
      totalEl.textContent = money(
        items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0)
      );
    }
  }

  function paintPage(items) {
    if (!pageItems || !pageBody) return;

    pageItems.innerHTML = items
      .map(function (item) {
        return (
          '<li class="cart-page-item" data-id="' + esc(item.id) + '">' +
            '<div class="cpi-product">' +
              '<img src="' + esc(photo(item.image)) + '" alt="" loading="lazy">' +
              '<div class="cpi-info">' +
                '<a class="cpi-title" href="' + itemHref(esc(item.handle)) + '">' + esc(item.title) + '</a>' +
                (item.variant ? '<span class="cpi-variant">' + esc(item.variant) + '</span>' : '') +
                '<span class="cpi-price">' + money(item.price) + '</span>' +
                '<button type="button" class="cpi-remove" data-act="remove">Hapus</button>' +
              '</div>' +
            '</div>' +
            '<div class="cpi-qty">' + qtyBox(item) + '</div>' +
            '<strong class="cpi-total">' + money(item.price * item.qty) + '</strong>' +
          '</li>'
        );
      })
      .join('');

    var hasItems = items.length > 0;
    var subtotal = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);

    pageBody.hidden = !hasItems;
    if (pageEmpty) pageEmpty.hidden = hasItems;
    if (pageSubtotal) pageSubtotal.textContent = money(subtotal);
    if (pageTotal) pageTotal.textContent = money(subtotal);
  }

  function paint(items) {
    items = items || read();
    var count = items.reduce(function (sum, item) { return sum + item.qty; }, 0);
    paintDrawer(items, count);
    paintPage(items);
  }

  function add(item) {
    var items = read();
    var found = null;

    items.forEach(function (existing) {
      if (existing.id === item.id) found = existing;
    });

    if (found) found.qty = Math.min(10, found.qty + item.qty);
    else items.push(item);

    save(items);
  }

  function changeQty(id, delta) {
    var items = read()
      .map(function (item) {
        if (item.id !== id) return item;
        var qty = item.qty + delta;
        if (qty < 1) return null;
        item.qty = Math.min(10, qty);
        return item;
      })
      .filter(Boolean);

    save(items);
  }

  function remove(id) {
    save(read().filter(function (item) { return item.id !== id; }));
  }

  function handleAction(event) {
    var button = event.target.closest ? event.target.closest('[data-act]') : null;
    if (!button) return;

    var row = button.closest('[data-id]');
    if (!row) return;

    var id = row.getAttribute('data-id');
    var action = button.getAttribute('data-act');

    if (action === 'inc') changeQty(id, 1);
    else if (action === 'dec') changeQty(id, -1);
    else if (action === 'remove') remove(id);
  }

  function open() {
    document.body.classList.add('cart-open', 'no-scroll');
    if (panel) panel.setAttribute('aria-hidden', 'false');
  }

  function close() {
    document.body.classList.remove('cart-open');
    if (!document.body.classList.contains('popup-open')) {
      document.body.classList.remove('no-scroll');
    }
    if (panel) panel.setAttribute('aria-hidden', 'true');
  }

  if (list) list.addEventListener('click', handleAction);
  if (pageItems) pageItems.addEventListener('click', handleAction);

  window.ErigoCart = { add: add, read: read, open: open, close: close, refresh: paint };

  paint();
})();
