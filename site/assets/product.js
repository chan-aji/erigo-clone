/* ==========================================================================
   ERIGO — product detail page: gallery, options, quantity, add to cart
   ========================================================================== */

(function () {
  'use strict';

  var image = document.getElementById('pdpImage');
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('.pdp-thumb'));

  thumbs.forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      var src = thumb.getAttribute('data-src');
      if (image && src) image.src = src;
      thumbs.forEach(function (item) {
        item.classList.toggle('is-active', item === thumb);
      });
    });
  });

  var form = document.getElementById('pdpForm');
  if (!form) return;

  var groups = Array.prototype.slice.call(document.querySelectorAll('.pdp-option'));
  var error = document.getElementById('pdpError');
  var skuEl = document.getElementById('pdpSku');
  var qtyInput = document.getElementById('qtyInput');

  groups.forEach(function (group) {
    var buttons = Array.prototype.slice.call(group.querySelectorAll('.pdp-size'));

    buttons.forEach(function (button) {
      button.setAttribute('aria-pressed', 'false');

      button.addEventListener('click', function () {
        if (button.classList.contains('is-sold')) return;

        buttons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle('is-selected', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        if (skuEl && button.getAttribute('data-sku')) {
          skuEl.textContent = button.getAttribute('data-sku');
        }
        if (error) error.hidden = true;
      });
    });
  });

  Array.prototype.slice.call(document.querySelectorAll('[data-qty]')).forEach(function (button) {
    button.addEventListener('click', function () {
      var value = parseInt(qtyInput.value, 10) || 1;
      value += Number(button.getAttribute('data-qty'));
      qtyInput.value = String(Math.max(1, Math.min(10, value)));
    });
  });

  if (qtyInput) {
    qtyInput.addEventListener('input', function () {
      var digits = qtyInput.value.replace(/[^0-9]/g, '');
      qtyInput.value = digits ? String(Math.max(1, Math.min(10, Number(digits)))) : '1';
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var selected = groups.map(function (group) {
      var button = group.querySelector('.pdp-size.is-selected');
      return {
        name: group.getAttribute('data-option'),
        value: button ? button.getAttribute('data-value') : ''
      };
    });

    if (selected.some(function (item) { return !item.value; })) {
      if (error) {
        error.textContent = 'Pilih ' + selected
          .filter(function (item) { return !item.value; })
          .map(function (item) { return item.name.toLowerCase(); })
          .join(' dan ') + ' terlebih dahulu.';
        error.hidden = false;
      }
      return;
    }

    if (!window.ErigoCart) return;

    var quantity = parseInt(qtyInput.value, 10) || 1;

    window.ErigoCart.add({
      id: form.getAttribute('data-handle') + '|' + selected.map(function (item) { return item.value; }).join('/'),
      handle: form.getAttribute('data-handle'),
      title: form.getAttribute('data-title'),
      variant: selected.map(function (item) { return item.name + ': ' + item.value; }).join(', '),
      price: Number(form.getAttribute('data-price')) || 0,
      image: form.getAttribute('data-image'),
      qty: quantity
    });

    window.ErigoCart.open();
  });
})();
