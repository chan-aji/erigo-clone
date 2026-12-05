/* ==========================================================================
   ERIGO — parallax
   --------------------------------------------------------------------------
   Nudges photos inside their (overflow-hidden) frame while the page scrolls.
   Only elements currently in view are transformed, the effect is skipped for
   visitors who ask for reduced motion, and images rendered later by app.js
   (hero slides, product carousel) are picked up automatically.
   ========================================================================== */

(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  var FRAMES =
    '.hero-slide, .collage-item, .p-imgwrap, .pdp-stage, .blog-item-img, .collection-tile, .media-plx';
  var mobile = window.matchMedia('(max-width: 768px)');

  var items = [];
  var visible = [];
  var queued = false;

  function strengthFor(el, frame) {
    var custom = parseFloat(el.getAttribute('data-parallax'));
    if (!isNaN(custom)) return custom;
    if (frame.classList.contains('hero-slide')) return 34;
    if (frame.classList.contains('collage-item')) return 22;
    if (frame.classList.contains('pdp-stage')) return 20;
    if (frame.classList.contains('blog-item-img')) return 14;
    if (frame.classList.contains('collection-tile')) return 12;
    if (frame.classList.contains('media-plx')) return 10;
    return 8;
  }

  function measure(item) {
    var height = item.frame.getBoundingClientRect().height || 320;
    item.scale = Math.min(1.3, 1 + (2 * item.strength) / height + 0.02);
  }

  function paint() {
    queued = false;
    var viewport = window.innerHeight;
    var factor = mobile.matches ? 0.6 : 1;

    visible.forEach(function (item) {
      var rect = item.frame.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > viewport + 120) return;

      var progress = (rect.top + rect.height / 2 - viewport / 2) / (viewport / 2 + rect.height / 2);
      progress = Math.max(-1, Math.min(1, progress));

      var shift = -progress * item.strength * factor;
      item.el.style.transform =
        'translate3d(0,' + shift.toFixed(1) + 'px,0) scale(' + item.scale.toFixed(3) + ')';
    });
  }

  function requestPaint() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(paint);
  }

  function refresh() {
    var viewport = window.innerHeight;
    visible = items.filter(function (item) {
      var rect = item.frame.getBoundingClientRect();
      return rect.bottom > -120 && rect.top < viewport + 120;
    });
    items.forEach(measure);
    paint();
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        var item = entry.target.__plx;
        if (!item) return;

        var index = visible.indexOf(item);
        if (entry.isIntersecting && index === -1) {
          visible.push(item);
          measure(item);
        } else if (!entry.isIntersecting && index !== -1) {
          visible.splice(index, 1);
        }
      });
      requestPaint();
    },
    { rootMargin: '20% 0px' }
  );

  function register(el) {
    if (el.__plx) return false;

    var frame = el.closest(FRAMES);
    if (!frame || frame === el) return false;

    el.classList.add('plx');

    var item = {
      el: el,
      frame: frame,
      strength: strengthFor(el, frame),
      scale: 1.06
    };

    el.__plx = item;
    items.push(item);

    el.addEventListener('load', function () {
      measure(item);
      requestPaint();
    });

    observer.observe(el);
    return true;
  }

  function scan() {
    var added = false;
    Array.prototype.forEach.call(document.querySelectorAll('[data-parallax], img'), function (el) {
      if (register(el)) added = true;
    });
    if (added) requestPaint();
    return added;
  }

  scan();

  var scheduled = false;
  if (window.MutationObserver) {
    var mutations = new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      window.setTimeout(function () {
        scheduled = false;
        scan();
      }, 120);
    });
    mutations.observe(document.body, { childList: true, subtree: true });
  }

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('load', function () {
    scan();
    refresh();
  });
  window.addEventListener('resize', function () {
    items.forEach(measure);
    requestPaint();
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });

  if (reduce.addEventListener) {
    reduce.addEventListener('change', function (event) {
      if (event.matches) {
        items.forEach(function (item) {
          item.el.style.transform = '';
        });
      }
    });
  }

  window.ErigoParallax = { refresh: refresh, scan: scan };

  requestPaint();
  refresh();
})();
