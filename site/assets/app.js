/* ==========================================================================
   ERIGO homepage — static rebuild behaviour + local data
   ========================================================================== */

(function () {
  'use strict';

  var BASE = window.ERIGO_BASE || './';
  var IMG = BASE + 'assets/img/';

  /* ----------------------------------------------------------------------
     Data (extracted from the original storefront)
     ---------------------------------------------------------------------- */

  var SLIDES = [
    {
      h: 'New Arrival - CARGO PANTS',
      p: 'Bahan lentur, ditekuk atau diregangkan tetap nyaman, sejuk tanpa gerah saat aktivitas, dan ringan untuk bergerak makin aktif',
      cta: 'Belanja Sekarang!',
      img: 'Desktop_Cargo.jpg',
      mimg: 'Mobile_Cargo.jpg'
    },
    {
      h: 'New Arrival - PARKA JACKET',
      p: 'Material kuat jadi andalan untuk setiap perjalanan, sejuk tanpa gerah saat aktivitas, dan ringan namun serbaguna',
      cta: 'Belanja Sekarang!',
      img: 'Desktop_Parka.jpg',
      mimg: 'Mobile_Cargo_Parka.jpg'
    },
    {
      h: 'New arrival - Chino Pants',
      p: 'Flexi Fit - Anti Kusut, flexible, cool',
      cta: 'Lengkapi koleksimu',
      img: 'Desktop_Chino_Pants_Flexi_Fit.jpg',
      mimg: 'Mobile_Chino_Pants_Flexi_Fit.jpg'
    },
    {
      h: 'New Arrival - Chino Short',
      p: 'Flexi Fit - Anti Kusut, flexible, cool',
      cta: 'Harus punya!',
      img: 'Desktop_Chino_Short_Flexi_Fit.jpg',
      mimg: 'Mobile_Chino_Short_Flexi_Fit.jpg'
    },
    {
      h: 'New Arrival - JOGGER PANTS',
      p: 'Flexi Fit - Anti Kusut, flexible, cool',
      cta: 'Lengkapi Koleksimu!',
      img: 'Desktop_Jogger_Pants_Flexi_Fit.jpg',
      mimg: 'Mobile_Jogger_Pants_Flexi_Fit.jpg'
    },
    {
      h: 'Oxford Shirt',
      p: 'New Arrival - Klasik, rapi, elegan, sekaligus nyaman',
      cta: 'Belanja Sekarang',
      img: 'Desktop_-_Oxford.jpg',
      mimg: 'Mobile_-_Oxford_Shirt.jpg'
    },
    {
      h: 'T-SHIRT CONTRAST',
      p: 'Erigo T-shirt Contrast Stitch. Memiliki desain simple dengan aksen contrast stitch, T-shirt ini akan jadi pilihan utama untuk semua aktivitas kasual. Pas untuk semua vibes dan suasana.',
      cta: 'Belanja Sekarang!',
      img: 'Desktop_-_Tshirt_Contrast.jpg',
      mimg: 'T-Shirt_Contrast_Mobile.jpg'
    },
    {
      h: 'RELAX CHINO PANTS',
      p: 'Erigo Chino Relax Pants akan jadi celana favorit semua orang!',
      cta: 'Belanja Sekarang!',
      img: 'Desktop_Relax_Chino_Pants_rev.jpg',
      mimg: 'Mobile_Relax_Chino_Pants_rev.jpg'
    },
    {
      h: 'SHORT SHIRT POCKET',
      p: 'Erigo Rayon adalah pilihan yang tepat. Cocok untuk aktivitas formal dan non-formal, didesain untuk menjadikan setiap momen terasa spesial.',
      cta: 'Belanja Sekarang!',
      img: 'Desktop_Short_Shirt_Pocket_1.jpg',
      mimg: 'Mobile_Short_Shirt_Pocket_1.jpg'
    },
    {
      h: 'ERIGO MOVEASE',
      p: '24/7 #BergerakBebas',
      cta: 'Belanja Sekarang!',
      img: 'Desktop_Movease_6dda4062-cc3d-4d26-89d8-f4de78a8a2ba.jpg',
      mimg: 'Banner_Movease_copy.jpg'
    }
  ];

  var PRODUCTS = [
    {
      type: 'Chino Pants',
      title: 'Erigo Chino Pants Sirius Black Unisex (Copy)',
      price: 'Rp 183.000',
      reg: 'Rp 500.000',
      rating: '4.5 / 5.0',
      count: '(2) 2 total reviews',
      imgs: ['COVER_CHINO-PANTS-SIRIUS-BLACK.jpg', 'id-11134201-7r98t-lu4f2p0b2uvj75.jpg']
    },
    {
      type: 'Short Shirt Pocket',
      title: 'Erigo Short Shirt Pocket Daeio Olive - Kemeja Lengan Pendek Rayon Unisex',
      price: 'Rp 145.000',
      reg: 'Rp 199.000',
      imgs: ['id-11134201-7rask-m5dzva3mtd3s9f.jpg', 'id-11134201-7rasb-m5dzvaku470i8f.jpg']
    },
    {
      type: 'Short Shirt Pocket',
      title: 'Erigo Short Shirt Pocket Danvin Teracotta - Kemeja Lengan Pendek Rayon Unisex',
      price: 'Rp 145.000',
      reg: 'Rp 199.000',
      imgs: ['id-11134201-7rasb-m5dzvdwf96ww66.jpg', 'id-11134201-7rasf-m5dzve78tcpkbf.jpg']
    },
    {
      type: 'Short Shirt Pocket',
      title: 'Erigo Short Shirt Pocket Dalwyn Brown - Kemeja Lengan Pendek Rayon Unisex',
      price: 'Rp 145.000',
      reg: 'Rp 199.000',
      imgs: ['id-11134201-7rase-m5dzvdqlhod941.jpg', 'id-11134201-7rasa-m5dzve6yv4ko7a.jpg']
    },
    {
      type: 'Relax Chino Pants',
      title: 'Erigo Relax Chino Pants Egan Khaky - Celana Panjang Relax Unisex',
      price: 'Rp 247.000',
      reg: 'Rp 349.000',
      imgs: ['COVER_RELAX-CHINO-PANTS-EGAN-KHAKY-05.jpg', 'id-11134201-7rasd-m5axeqi9ouso2d.jpg']
    },
    {
      type: 'Relax Chino Pants',
      title: 'Erigo Relax Chino Pants Elvin Mocca - Celana Panjang Relax Unisex',
      price: 'Rp 247.000',
      reg: 'Rp 349.000',
      imgs: ['COVER_RELAX-CHINO-PANTS-ELVIN-MOCCA-11.jpg', 'id-11134201-7rasd-m5axev64v7a5b7.jpg']
    },
    {
      type: 'Relax Chino Pants',
      title: 'Erigo Relax Chino Pants Eldon Pebble - Celana Panjang Relax Unisex',
      price: 'Rp 247.000',
      reg: 'Rp 349.000',
      imgs: ['COVER_RELAX-CHINO-PANTS-ELDON-PEBBLE-09.jpg', 'id-11134201-7rask-m5axev0v2yfn47.jpg']
    },
    {
      type: 'Relax Chino Pants',
      title: 'Erigo Relax Chino Pants Errol Black - Celana Panjang Relax Unisex',
      price: 'Rp 247.000',
      reg: 'Rp 349.000',
      imgs: ['COVER_RELAX-CHINO-PANTS-ERROL-BLACK-07.jpg', 'id-11134201-7rasb-m5axev290xfk4c.jpg']
    },
    {
      type: 'Relax Chino Pants',
      title: 'Erigo Relax Chino Pants Erven Olive - Celana Panjang Relax Unisex',
      price: 'Rp 247.000',
      reg: 'Rp 349.000',
      imgs: ['COVER_RELAX-CHINO-PANTS-ERVEN-OLIVE-13.jpg', 'id-11134201-7rasl-m5axev78uzh215.jpg']
    },
    {
      type: 'Relax Chino Pants',
      title: 'Erigo Relax Chino Pants Evgeni Oyster Grey - Celana Panjang Relax Unisex',
      price: 'Rp 247.000',
      reg: 'Rp 349.000',
      imgs: ['COVER_RELAX-CHINO-PANTS-EVGENI-OYSTER-GREY-03.jpg', 'id-11134201-7rasj-m5axezzjtgwjdb.jpg']
    }
  ];

  var BLOGS = [
    {
      title: 'Kolaborasi Erigo x MPL Indonesia',
      desc: 'Ditengah hiruk pikuk persaingan dunia fashion maupun game, akhirnya tercipta kolaborasi yang mempertemukan ambisi besar dan kreativitas, menyatukan misi untuk melahirkan sesuatu yang akan menjadi perbincangan hangat. Erigo memeriahkan bulan keme...',
      img: 'Erigo_x_MPL_5.png',
      slug: 'kolaborasi-erigo-x-mpl-indonesia'
    },
    {
      title: 'Kolaborasi Erigo x EVOS esports',
      desc: 'Kolaborasi Erigo x EVOS esports Kolaborasi ini menjawab pertanyaan bagaimana saat kreativitas dari fashion menyatu dengan meriahnya dunia game. Setelah sukses seru-seruan bersama ONIC esports, selanjutnya Erigo melanjutkan perjalanannya lagi! Pada...',
      img: 'Erigo_x_Evos_3.jpg',
      slug: 'kolaborasi-erigo-x-evos-esports'
    },
    {
      title: 'Kolaborasi Erigo dan ONIC esports',
      desc: 'Awal tahun 2024 dibuka dengan kolaborasi ERIGO dan ONIC esport, sebuah perpaduan dua dunia yang saling melengkapi satu sama lain. Menggabungkan penggemar fashion dan penggemar esport menjadi satu lingkup yang sama. Kolaborasi ini membuka dan memb...',
      img: 'Kolaborasi_Erigo_dan_ONIC_esports.jpg',
      slug: 'kolaborasi-erigo-dan-onic-esports'
    }
  ];

  /* ----------------------------------------------------------------------
     Helpers
     ---------------------------------------------------------------------- */

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function el(tag, className, html) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  function safeAttr(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function syncScrollLock() {
    var open =
      document.body.classList.contains('search-open') ||
      document.body.classList.contains('drawer-open') ||
      document.body.classList.contains('cart-open') ||
      document.body.classList.contains('popup-open');
    document.body.classList.toggle('no-scroll', open);
  }

  function setState(name, on) {
    document.body.classList.toggle(name, on);
    syncScrollLock();
  }

  /* ----------------------------------------------------------------------
     Hero slideshow
     ---------------------------------------------------------------------- */

  var heroIndex = 0;
  var heroTimer = null;
  var heroPaused = false;
  var heroTrack = null;
  var heroDots = [];

  function renderHero() {
    heroTrack = $('#heroTrack');
    var dotWrap = $('#heroDots');
    if (!heroTrack || !dotWrap) return;

    SLIDES.forEach(function (slide, i) {
      var article = el('article', 'hero-slide');
      article.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
      article.innerHTML =
        '<picture>' +
          '<source media="(max-width: 768px)" srcset="' + IMG + safeAttr(slide.mimg) + '">' +
          '<img class="hero-img" src="' + IMG + safeAttr(slide.img) + '" alt="' + safeAttr(slide.h) + '"' +
          (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + '>' +
        '</picture>' +
        '<div class="hero-copy">' +
          '<h1>' + slide.h + '</h1>' +
          '<p>' + slide.p + '</p>' +
          '<a class="hero-btn" href="#">' + slide.cta + '</a>' +
        '</div>';
      heroTrack.appendChild(article);

      var dot = el('button', 'hero-dot' + (i === 0 ? ' active' : ''));
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Slide ' + (i + 1));
      dot.addEventListener('click', function () {
        goToSlide(i);
        restartAutoplay();
      });
      dotWrap.appendChild(dot);
      heroDots.push(dot);
    });
  }

  function goToSlide(index) {
    if (!heroTrack) return;
    var total = SLIDES.length;
    heroIndex = ((index % total) + total) % total;
    heroTrack.style.transform = 'translateX(-' + heroIndex * 100 + '%)';
    heroDots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === heroIndex);
      dot.setAttribute('aria-selected', i === heroIndex ? 'true' : 'false');
    });
    $$('.hero-slide', heroTrack).forEach(function (slide, i) {
      slide.setAttribute('aria-hidden', i === heroIndex ? 'false' : 'true');
    });
  }

  function startAutoplay() {
    stopAutoplay();
    heroTimer = window.setInterval(function () {
      if (!heroPaused && !document.hidden) goToSlide(heroIndex + 1);
    }, 6500);
  }

  function stopAutoplay() {
    if (heroTimer) {
      window.clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function restartAutoplay() {
    startAutoplay();
  }

  function setupHeroInteraction() {
    var hero = $('#hero');
    if (!hero) return;

    hero.addEventListener('mouseenter', function () {
      heroPaused = true;
    });
    hero.addEventListener('mouseleave', function () {
      heroPaused = false;
    });

    var startX = null;
    hero.addEventListener('pointerdown', function (e) {
      startX = e.clientX;
    }, { passive: true });
    hero.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 45) {
        goToSlide(heroIndex + (dx < 0 ? 1 : -1));
        restartAutoplay();
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });
  }

  /* ----------------------------------------------------------------------
     Products
     ---------------------------------------------------------------------- */

  function starsMarkup(ratingText) {
    var value = parseFloat(ratingText) || 0;
    var html = '';
    for (var i = 1; i <= 5; i += 1) {
      var cls = 'star';
      if (value >= i) cls += ' full';
      else if (value >= i - 0.5) cls += ' half';
      html += '<span class="' + cls + '" aria-hidden="true">&#9733;</span>';
    }
    return html;
  }

  function productCard(product) {
    var card = el('article', 'product-card');
    var href = '#';
    var rating = '';

    if (product.rating) {
      rating =
        '<div class="p-rating">' +
          '<span class="stars" aria-label="' + safeAttr(product.rating) + '">' + starsMarkup(product.rating) + '</span>' +
          '<span>' + product.rating + '</span>' +
          (product.count ? '<span class="p-count">' + product.count + '</span>' : '') +
        '</div>';
    }

    card.innerHTML =
      '<a class="p-imgwrap" href="' + href + '" aria-label="' + safeAttr(product.title) + '">' +
        '<img class="main" src="' + IMG + safeAttr(product.imgs[0]) + '" alt="' + safeAttr(product.title) + '" loading="lazy">' +
        '<img class="alt" src="' + IMG + safeAttr(product.imgs[1]) + '" alt="" loading="lazy" aria-hidden="true">' +
      '</a>' +
      '<div class="p-meta">' +
        '<span class="p-type">' + product.type + '</span>' +
        '<a class="p-title" href="' + href + '">' + product.title + '</a>' +
        rating +
        '<div class="p-price">' +
          '<span class="price-now">' + product.price + '</span>' +
          '<span class="price-reg">' + product.reg + '</span>' +
        '</div>' +
      '</div>';
    return card;
  }

  function renderProducts() {
    var track = $('#productTrack');
    if (!track) return;
    PRODUCTS.forEach(function (product) {
      track.appendChild(productCard(product));
    });
  }

  /* ----------------------------------------------------------------------
     Blogs
     ---------------------------------------------------------------------- */

  function renderBlogs() {
    var track = $('#blogTrack');
    if (!track) return;

    BLOGS.forEach(function (post) {
      var card = el('article', 'blog-card');
      var href = post.slug ? BASE + 'blogs/' + post.slug + '.html' : '#';
      card.innerHTML =
        '<a class="blog-img" href="' + href + '" aria-label="' + safeAttr(post.title) + '">' +
          '<img src="' + IMG + safeAttr(post.img) + '" alt="' + safeAttr(post.title) + '" loading="lazy">' +
        '</a>' +
        '<div class="blog-body">' +
          '<span class="blog-label">Blogs</span>' +
          '<a class="blog-title" href="' + href + '">' + post.title + '</a>' +
          '<span class="blog-at" aria-hidden="true">@</span>' +
          '<p class="blog-desc">' + post.desc + '</p>' +
        '</div>';
      track.appendChild(card);
    });
  }

  /* ----------------------------------------------------------------------
     Search results
     ---------------------------------------------------------------------- */

  function renderSearchProducts() {
    var wrap = $('#searchProducts');
    if (!wrap) return;
    PRODUCTS.slice(0, 2).forEach(function (product) {
      var card = el('a', 'mini-card');
      card.href = '#';
      card.innerHTML =
        '<span class="mini-img"><img src="' + IMG + safeAttr(product.imgs[0]) + '" alt="' + safeAttr(product.title) + '" loading="lazy"></span>' +
        '<span class="mini-type">' + product.type + '</span>' +
        '<span class="mini-title">' + product.title + '</span>' +
        '<span class="mini-price">' + product.price + '</span>';
      wrap.appendChild(card);
    });
  }

  /* ----------------------------------------------------------------------
     Mega menu
     ---------------------------------------------------------------------- */

  function setupMegaMenu() {
    var header = $('#siteHeader');
    var navItems = $$('.nav-item[data-menu]');
    var panels = $$('.mega-panel');
    var megaWrap = $('#megaWrap');
    if (!header || !navItems.length || !megaWrap) return;
    var timer = null;

    function openMega(name) {
      header.classList.add('mega-open');
      panels.forEach(function (panel) {
        panel.classList.toggle('active', panel.getAttribute('data-panel') === name);
      });
      navItems.forEach(function (item) {
        var isOpen = item.getAttribute('data-menu') === name;
        item.classList.toggle('open', isOpen);
        var btn = $('.nav-link', item);
        if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    function closeMega() {
      header.classList.remove('mega-open');
      navItems.forEach(function (item) {
        item.classList.remove('open');
        var btn = $('.nav-link', item);
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    navItems.forEach(function (item) {
      var name = item.getAttribute('data-menu');
      var btn = $('.nav-link', item);

      if (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          if (header.classList.contains('mega-open') && item.classList.contains('open')) {
            closeMega();
          } else {
            openMega(name);
          }
        });
      }

      item.addEventListener('mouseenter', function () {
        if (window.innerWidth <= 1024) return;
        window.clearTimeout(timer);
        openMega(name);
      });
      item.addEventListener('mouseleave', function () {
        if (window.innerWidth <= 1024) return;
        timer = window.setTimeout(closeMega, 180);
      });
    });

    megaWrap.addEventListener('mouseenter', function () {
      window.clearTimeout(timer);
    });
    megaWrap.addEventListener('mouseleave', function () {
      timer = window.setTimeout(closeMega, 180);
    });

    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) closeMega();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMega();
    });
  }

  /* ----------------------------------------------------------------------
     Panels (search, drawer, cart), popup, chat
     ---------------------------------------------------------------------- */

  function setupPanels() {
    var searchToggle = $('#searchToggle');
    var searchPanel = $('#searchPanel');
    var searchClose = $('#searchClose');
    var searchOverlay = $('#searchOverlay');
    var searchInput = $('#searchInput');
    var searchForm = $('#searchForm');

    function openSearch() {
      setState('search-open', true);
      searchPanel.setAttribute('aria-hidden', 'false');
      window.setTimeout(function () {
        if (searchInput) searchInput.focus();
      }, 320);
    }
    function closeSearch() {
      setState('search-open', false);
      searchPanel.setAttribute('aria-hidden', 'true');
    }
    if (searchToggle) searchToggle.addEventListener('click', openSearch);
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    if (searchOverlay) searchOverlay.addEventListener('click', closeSearch);
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var query = searchInput ? searchInput.value.trim() : '';
        window.location.href = BASE + 'search.html' + (query ? '?q=' + encodeURIComponent(query) : '');
      });
    }

    var menuToggle = $('#menuToggle');
    var drawer = $('#mobileDrawer');
    var drawerClose = $('#drawerClose');
    var drawerOverlay = $('#drawerOverlay');

    function openDrawer() {
      setState('drawer-open', true);
      drawer.setAttribute('aria-hidden', 'false');
      menuToggle.setAttribute('aria-expanded', 'true');
    }
    function closeDrawer() {
      setState('drawer-open', false);
      drawer.setAttribute('aria-hidden', 'true');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    if (menuToggle) menuToggle.addEventListener('click', openDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);
    $$('.drawer-nav a, .drawer-foot a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    var cartToggle = $('#cartToggle');
    var cartPanel = $('#cartPanel');
    var cartClose = $('#cartClose');
    var cartOverlay = $('#cartOverlay');
    var continueShopping = $('#continueShopping');

    function openCart() {
      setState('cart-open', true);
      cartPanel.setAttribute('aria-hidden', 'false');
    }
    function closeCart() {
      setState('cart-open', false);
      cartPanel.setAttribute('aria-hidden', 'true');
    }
    if (cartToggle) cartToggle.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
    if (continueShopping) continueShopping.addEventListener('click', closeCart);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (document.body.classList.contains('search-open')) closeSearch();
      if (document.body.classList.contains('drawer-open')) closeDrawer();
      if (document.body.classList.contains('cart-open')) closeCart();
      if (document.body.classList.contains('popup-open')) closePopup();
    });

    /* Newsletter popup */
    var popupOverlay = $('#popupOverlay');
    var popupClose = $('#popupClose');
    var popupSeen = false;
    try {
      popupSeen = window.sessionStorage.getItem('erigo-popup-seen') === '1';
    } catch (err) {
      popupSeen = false;
    }

    function openPopup() {
      setState('popup-open', true);
      popupOverlay.setAttribute('aria-hidden', 'false');
    }
    function closePopup() {
      setState('popup-open', false);
      popupOverlay.setAttribute('aria-hidden', 'true');
      try {
        window.sessionStorage.setItem('erigo-popup-seen', '1');
      } catch (err) {
        /* storage unavailable — popup simply can show again */
      }
    }
    if (popupClose) popupClose.addEventListener('click', closePopup);
    if (popupOverlay) {
      popupOverlay.addEventListener('click', function (e) {
        if (e.target === popupOverlay) closePopup();
      });
    }
    if (!popupSeen) {
      window.setTimeout(function () {
        if (!document.body.classList.contains('search-open') &&
            !document.body.classList.contains('drawer-open') &&
            !document.body.classList.contains('cart-open')) {
          openPopup();
        }
      }, 2600);
    }

    /* Chat */
    var chatPill = $('#chatPill');
    var chatClose = $('#chatClose');
    var chatPanel = $('#chatPanel');
    var chatInput = $('.chat-input input');
    var chatSend = $('.chat-input button');
    var chatBody = $('.chat-body');

    if (chatPill && chatPanel) {
      chatPill.addEventListener('click', function () {
        var open = document.body.classList.toggle('chat-open');
        chatPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
      });
    }
    if (chatClose) {
      chatClose.addEventListener('click', function () {
        setState('chat-open', false);
        chatPanel.setAttribute('aria-hidden', 'true');
      });
    }
    function sendChat() {
      if (!chatInput || !chatBody) return;
      var text = chatInput.value.trim();
      if (!text) return;
      var bubble = el('p', 'chat-msg');
      bubble.textContent = text;
      bubble.style.cssText = 'width:fit-content;margin-top:10px;padding:10px 12px;border-radius:10px;background:#ffbb00;color:#121212;max-width:80%;margin-left:auto;';
      chatBody.appendChild(bubble);
      chatInput.value = '';
      chatBody.scrollTop = chatBody.scrollHeight;
    }
    if (chatSend) chatSend.addEventListener('click', sendChat);
    if (chatInput) {
      chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendChat();
        }
      });
    }
  }

  /* ----------------------------------------------------------------------
     Forms
     ---------------------------------------------------------------------- */

  function setupForm(form) {
    if (!form) return;
    var email = $('input[type="email"]', form);
    var consent = $('.marketing-check', form);
    var submit = $('.newsletter-submit', form);
    var success = $('.form-success', form);

    function validEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    }

    function refresh() {
      var ok = !!(email && validEmail(email.value.trim()) && consent && consent.checked);
      if (submit) submit.disabled = !ok;
    }

    if (email) email.addEventListener('input', refresh);
    if (consent) consent.addEventListener('change', refresh);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!email || !consent || !validEmail(email.value.trim()) || !consent.checked) return;
      if (success) {
        success.hidden = false;
        success.textContent = 'Terima kasih! Kamu sudah terdaftar.';
      }
      form.reset();
      refresh();
    });

    refresh();
  }

  /* ----------------------------------------------------------------------
     Header state
     ---------------------------------------------------------------------- */

  function setupHeaderScroll() {
    var header = $('#siteHeader');
    if (!header) return;
    function onScroll() {
      header.classList.toggle('scrolled', window.scrollY > 8);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ----------------------------------------------------------------------
     Init
     ---------------------------------------------------------------------- */

  function init() {
    renderHero();
    renderProducts();
    renderBlogs();
    renderSearchProducts();
    setupHeroInteraction();
    setupMegaMenu();
    setupPanels();
    setupHeaderScroll();
    $$('.newsletter-form').forEach(setupForm);
    goToSlide(0);
    startAutoplay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
