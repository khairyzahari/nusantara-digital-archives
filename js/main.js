/* ==========================================================================
   Nusantara Digital Archives & Heritage Centre (NDAHC)
   Core Site Navigation, Accessibility Preferences, Carousel & Accordion
   ========================================================================== */

(function (global) {
  'use strict';

  var NDAHC = global.NDAHC = global.NDAHC || {};

  /* ------------------------------------------------------------------------
     1. Accessibility Preferences (Font Scale + High Contrast)
     ------------------------------------------------------------------------ */
  function initAccessibilityToolbar() {
    var root = document.documentElement;
    var savedScale = localStorage.getItem('ndahc_font_scale') || 'md';
    var savedContrast = localStorage.getItem('ndahc_contrast') || 'normal';

    applyScale(savedScale);
    applyContrast(savedContrast);

    var scaleButtons = document.querySelectorAll('[data-font-btn]');
    scaleButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var scale = btn.getAttribute('data-font-btn');
        applyScale(scale);
        localStorage.setItem('ndahc_font_scale', scale);
      });
    });

    var contrastBtn = document.querySelector('[data-contrast-btn]');
    if (contrastBtn) {
      contrastBtn.addEventListener('click', function () {
        var next = root.getAttribute('data-contrast') === 'high' ? 'normal' : 'high';
        applyContrast(next);
        localStorage.setItem('ndahc_contrast', next);
      });
    }

    function applyScale(scale) {
      root.setAttribute('data-font-scale', scale);
      document.querySelectorAll('[data-font-btn]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-font-btn') === scale ? 'true' : 'false');
      });
    }

    function applyContrast(mode) {
      root.setAttribute('data-contrast', mode);
      var btn = document.querySelector('[data-contrast-btn]');
      if (btn) {
        var isHigh = mode === 'high';
        btn.setAttribute('aria-pressed', isHigh ? 'true' : 'false');
        btn.textContent = isHigh ? 'Standard Contrast' : 'High Contrast';
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer & Accessible Dropdown Menu
     ------------------------------------------------------------------------ */
  function initNavigation() {
    var navToggle = document.getElementById('navToggle');
    var mainNav = document.getElementById('mainNav');

    if (navToggle && mainNav) {
      navToggle.addEventListener('click', function () {
        var expanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        mainNav.classList.toggle('open', !expanded);
      });
    }

    var dropdownParents = document.querySelectorAll('.has-dropdown');
    dropdownParents.forEach(function (parent) {
      var trigger = parent.querySelector('.dropdown-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var isOpen = parent.classList.contains('open');
        closeAllDropdowns();
        if (!isOpen) {
          parent.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          parent.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
          var firstItem = parent.querySelector('.dropdown-menu a');
          if (firstItem) firstItem.focus();
        } else if (e.key === 'Escape') {
          closeAllDropdowns();
          trigger.focus();
        }
      });

      parent.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeAllDropdowns();
          trigger.focus();
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.has-dropdown')) {
        closeAllDropdowns();
      }
      if (mainNav && navToggle && mainNav.classList.contains('open')) {
        if (!e.target.closest('#mainNav') && !e.target.closest('#navToggle')) {
          mainNav.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      }
    });

    function closeAllDropdowns() {
      dropdownParents.forEach(function (p) {
        p.classList.remove('open');
        var t = p.querySelector('.dropdown-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Image Carousel (Accessible with Pause/Play & Keyboard Support)
     ------------------------------------------------------------------------ */
  function initCarousels() {
    var carousels = document.querySelectorAll('[data-carousel]');
    carousels.forEach(function (carousel) {
      var track = carousel.querySelector('.carousel-track');
      var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
      var prevBtn = carousel.querySelector('[data-carousel-prev]');
      var nextBtn = carousel.querySelector('[data-carousel-next]');
      var toggleBtn = carousel.querySelector('[data-carousel-toggle]');
      var dotsWrap = carousel.querySelector('.carousel-dots');
      var statusEl = carousel.querySelector('[data-carousel-status]');

      if (!track || slides.length === 0) return;

      var current = 0;
      var prefersReduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var isPlaying = !prefersReduced;
      var timerId = null;

      // Build dot indicators
      var dots = [];
      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        slides.forEach(function (_, idx) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot';
          dot.setAttribute('aria-label', 'Go to slide ' + (idx + 1) + ' of ' + slides.length);
          dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
          dot.addEventListener('click', function () {
            goTo(idx);
          });
          dotsWrap.appendChild(dot);
          dots.push(dot);
        });
      }

      function goTo(index) {
        current = (index + slides.length) % slides.length;
        track.style.transform = 'translateX(-' + (current * 100) + '%)';
        slides.forEach(function (slide, idx) {
          slide.setAttribute('aria-hidden', idx === current ? 'false' : 'true');
        });
        dots.forEach(function (dot, idx) {
          dot.setAttribute('aria-selected', idx === current ? 'true' : 'false');
        });
        if (statusEl) {
          statusEl.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length;
        }
      }

      function startAuto() {
        stopAuto();
        if (!isPlaying) return;
        timerId = global.setInterval(function () {
          goTo(current + 1);
        }, 6500);
      }

      function stopAuto() {
        if (timerId) {
          global.clearInterval(timerId);
          timerId = null;
        }
      }

      function updateToggleBtn() {
        if (!toggleBtn) return;
        toggleBtn.setAttribute('aria-pressed', isPlaying ? 'false' : 'true');
        toggleBtn.textContent = isPlaying ? 'Pause Slideshow' : 'Play Slideshow';
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          goTo(current - 1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          goTo(current + 1);
        });
      }
      if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
          isPlaying = !isPlaying;
          updateToggleBtn();
          if (isPlaying) startAuto();
          else stopAuto();
        });
      }

      carousel.addEventListener('mouseenter', stopAuto);
      carousel.addEventListener('mouseleave', startAuto);
      carousel.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
      });

      goTo(0);
      updateToggleBtn();
      startAuto();
    });
  }

  /* ------------------------------------------------------------------------
     4. Accessible Accordion Controller
     ------------------------------------------------------------------------ */
  function initAccordions() {
    var triggers = document.querySelectorAll('.accordion-trigger');
    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        var icon = btn.querySelector('.accordion-icon');
        if (icon) icon.textContent = expanded ? '+' : '−';
        if (panel) panel.hidden = expanded;
      });
    });

    var expandAllBtns = document.querySelectorAll('[data-accordion-expand]');
    expandAllBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var scopeSelector = btn.getAttribute('data-accordion-expand');
        var scope = document.querySelector(scopeSelector) || document;
        var mode = btn.getAttribute('data-state') === 'expanded' ? 'collapse' : 'expand';
        scope.querySelectorAll('.accordion-trigger').forEach(function (t) {
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          var open = mode === 'expand';
          t.setAttribute('aria-expanded', open ? 'true' : 'false');
          var icon = t.querySelector('.accordion-icon');
          if (icon) icon.textContent = open ? '−' : '+';
          if (panel) panel.hidden = !open;
        });
        btn.setAttribute('data-state', mode === 'expand' ? 'expanded' : 'collapsed');
        btn.textContent = mode === 'expand' ? 'Collapse All Sections' : 'Expand All Sections';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Internal Anchor Link Active Highlighting
     ------------------------------------------------------------------------ */
  function initAnchorSpy() {
    var anchorLinks = Array.prototype.slice.call(document.querySelectorAll('.anchor-nav-list a[href^="#"]'));
    anchorLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    if (anchorLinks.length === 0 || !('IntersectionObserver' in global)) return;

    var sections = anchorLinks
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);

    if (sections.length === 0) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          anchorLinks.forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px' });

    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /* ------------------------------------------------------------------------
     6. Home Quick-Search Form + News Category Filter
     ------------------------------------------------------------------------ */
  function initHomeQuickSearch() {
    var form = document.getElementById('heroSearchForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[name="q"]');
      var q = input ? input.value.trim() : '';
      global.location.href = q ? 'collections.html?q=' + encodeURIComponent(q) : 'collections.html';
    });
  }

  function initNewsFilter() {
    var newsGrid = document.getElementById('newsGrid');
    var filterBtns = document.querySelectorAll('[data-news-filter]');
    if (!newsGrid || filterBtns.length === 0 || !NDAHC.NEWS) return;

    function renderNews(category) {
      var items = category === 'All'
        ? NDAHC.NEWS
        : NDAHC.NEWS.filter(function (n) { return n.category === category; });

      newsGrid.innerHTML = items.map(function (item) {
        return (
          '<article class="card">' +
            '<div class="card-media">' +
              '<img src="' + item.image + '" alt="' + item.title + '" loading="lazy">' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="card-meta">' +
                '<span class="badge badge-accent">' + item.category + '</span>' +
                '<span>' + item.date + '</span>' +
              '</div>' +
              '<h3 class="card-title">' + item.title + '</h3>' +
              '<p class="card-text">' + item.summary + '</p>' +
              '<div class="card-footer">' +
                '<span class="field-hint">' + item.venue + '</span>' +
                '<a class="btn btn-sm btn-outline" href="' + item.link + '">Explore</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-news-filter');
        filterBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderNews(cat);
      });
    });

    renderNews('All');
  }

  /* ------------------------------------------------------------------------
     7. Shared Lightbox Helper (Reusable on Collections & Exhibitions)
     ------------------------------------------------------------------------ */
  NDAHC.Lightbox = (function () {
    var backdrop, closeBtn, imgEl, idEl, titleEl, catEl, yearEl, matEl, creatorEl, provEl, rightsEl, descEl, citEl, copyBtn, copyMsg, prevBtn, nextBtn;
    var activeList = [];
    var activeIndex = 0;
    var lastFocused = null;

    function ensureInit() {
      backdrop = document.getElementById('archiveLightbox');
      if (!backdrop) return false;
      if (backdrop.dataset.bound === 'true') return true;

      closeBtn = document.getElementById('lbCloseBtn');
      imgEl = document.getElementById('lbImage');
      idEl = document.getElementById('lbId');
      titleEl = document.getElementById('lbTitle');
      catEl = document.getElementById('lbCategory');
      yearEl = document.getElementById('lbYear');
      matEl = document.getElementById('lbMaterial');
      creatorEl = document.getElementById('lbCreator');
      provEl = document.getElementById('lbProvenance');
      rightsEl = document.getElementById('lbRights');
      descEl = document.getElementById('lbDescription');
      citEl = document.getElementById('lbCitation');
      copyBtn = document.getElementById('lbCopyCitationBtn');
      copyMsg = document.getElementById('lbCopyMsg');
      prevBtn = document.getElementById('lbPrevBtn');
      nextBtn = document.getElementById('lbNextBtn');

      closeBtn.addEventListener('click', close);
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) close();
      });

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          if (activeList.length > 0) showIndex((activeIndex - 1 + activeList.length) % activeList.length);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (activeList.length > 0) showIndex((activeIndex + 1) % activeList.length);
        });
      }

      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var text = citEl ? citEl.textContent : '';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(showCopied, showCopied);
          } else {
            showCopied();
          }
        });
      }

      document.addEventListener('keydown', function (e) {
        if (!backdrop.classList.contains('open')) return;
        if (e.key === 'Escape') {
          close();
        } else if (e.key === 'ArrowLeft' && prevBtn) {
          prevBtn.click();
        } else if (e.key === 'ArrowRight' && nextBtn) {
          nextBtn.click();
        }
      });

      backdrop.dataset.bound = 'true';
      return true;
    }

    function showCopied() {
      if (copyMsg) {
        copyMsg.textContent = 'Citation copied to clipboard.';
        global.setTimeout(function () { copyMsg.textContent = ''; }, 3000);
      }
    }

    function showIndex(idx) {
      activeIndex = idx;
      var item = activeList[activeIndex];
      if (!item) return;
      imgEl.src = item.image;
      imgEl.alt = item.alt;
      idEl.textContent = item.id;
      titleEl.textContent = item.title;
      catEl.textContent = item.category + ' (' + item.era + ')';
      yearEl.textContent = item.yearLabel;
      matEl.textContent = item.material;
      creatorEl.textContent = item.creator;
      provEl.textContent = item.provenance;
      rightsEl.textContent = item.rights;
      descEl.textContent = item.description;
      citEl.textContent = item.citation;
      if (copyMsg) copyMsg.textContent = '';

      if (prevBtn && nextBtn) {
        var single = activeList.length <= 1;
        prevBtn.disabled = single;
        nextBtn.disabled = single;
      }
    }

    function open(itemId, list) {
      if (!ensureInit()) return;
      activeList = (list && list.length) ? list : (NDAHC.COLLECTIONS || []);
      var idx = activeList.findIndex(function (x) { return x.id === itemId; });
      if (idx < 0) idx = 0;
      lastFocused = document.activeElement;
      showIndex(idx);
      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      if (!backdrop) return;
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    return { open: open, close: close };
  })();

  /* ------------------------------------------------------------------------
     Bootstrap on DOMContentLoaded
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initAccessibilityToolbar();
    initNavigation();
    initCarousels();
    initAccordions();
    initAnchorSpy();
    initHomeQuickSearch();
    initNewsFilter();
  });
})(window);
