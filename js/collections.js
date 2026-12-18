/* ==========================================================================
   Nusantara Digital Archives & Heritage Centre (NDAHC)
   Digital Collections: Search, Sidebar Facet Filters, Dynamic Breadcrumb,
   Pagination, Interactive Gallery, Lightbox & Reading List
   ========================================================================== */

(function (global) {
  'use strict';

  var NDAHC = global.NDAHC = global.NDAHC || {};

  document.addEventListener('DOMContentLoaded', function () {
    var galleryGrid = document.getElementById('collectionsGallery');
    if (!galleryGrid || !NDAHC.COLLECTIONS) return;

    var allItems = NDAHC.COLLECTIONS.slice();
    var perPage = 6;

    var state = {
      q: '',
      category: 'All',
      era: 'All',
      material: 'All',
      sort: 'year-asc',
      page: 1
    };

    // DOM references
    var searchInput = document.getElementById('archiveSearchInput');
    var searchForm = document.getElementById('archiveSearchForm');
    var sortSelect = document.getElementById('archiveSortSelect');
    var resultsStatus = document.getElementById('resultsStatus');
    var activeFiltersWrap = document.getElementById('activeFilters');
    var paginationNav = document.getElementById('collectionsPagination');
    var clearAllBtn = document.getElementById('clearFiltersBtn');
    var breadcrumbCurrent = document.getElementById('breadcrumbCurrent');
    var readingListUl = document.getElementById('readingListItems');
    var readingListCount = document.getElementById('readingListCount');

    // Reading list persistence
    var savedIds = [];
    try {
      savedIds = JSON.parse(localStorage.getItem('ndahc_reading_list') || '[]');
      if (!Array.isArray(savedIds)) savedIds = [];
    } catch (e) {
      savedIds = [];
    }

    // Parse query parameters
    var params = new URLSearchParams(global.location.search);
    if (params.get('q')) state.q = params.get('q').trim();
    if (params.get('category')) state.category = params.get('category');
    if (params.get('era')) state.era = params.get('era');
    if (params.get('material')) state.material = params.get('material');
    if (params.get('page')) {
      var p = parseInt(params.get('page'), 10);
      if (!isNaN(p) && p > 0) state.page = p;
    }

    if (searchInput) searchInput.value = state.q;

    // Bind sidebar filter buttons
    var filterButtons = document.querySelectorAll('.filter-btn[data-filter-type]');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var type = btn.getAttribute('data-filter-type');
        var val = btn.getAttribute('data-filter-value');
        state[type] = val;
        state.page = 1;
        render();
      });
    });

    // Live keyword search with slight debounce
    var searchTimer = null;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        global.clearTimeout(searchTimer);
        searchTimer = global.setTimeout(function () {
          state.q = searchInput.value.trim();
          state.page = 1;
          render();
        }, 160);
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.q = searchInput ? searchInput.value.trim() : '';
        state.page = 1;
        render();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        state.page = 1;
        render();
      });
    }

    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', resetAllFilters);
    }

    function resetAllFilters() {
      state.q = '';
      state.category = 'All';
      state.era = 'All';
      state.material = 'All';
      state.page = 1;
      if (searchInput) searchInput.value = '';
      render();
    }

    function getFilteredItems() {
      var query = state.q.toLowerCase();
      var filtered = allItems.filter(function (item) {
        if (state.category !== 'All' && item.category !== state.category) return false;
        if (state.era !== 'All' && item.era !== state.era) return false;
        if (state.material !== 'All' && item.material !== state.material) return false;
        if (query) {
          var haystack = [
            item.id, item.title, item.category, item.era, item.yearLabel,
            item.material, item.creator, item.provenance, item.summary,
            item.description, item.tags.join(' ')
          ].join(' ').toLowerCase();
          if (haystack.indexOf(query) === -1) return false;
        }
        return true;
      });

      filtered.sort(function (a, b) {
        if (state.sort === 'year-desc') return b.year - a.year;
        if (state.sort === 'title-asc') return a.title.localeCompare(b.title);
        if (state.sort === 'id-asc') return a.id.localeCompare(b.id);
        return a.year - b.year;
      });

      return filtered;
    }

    function syncSidebarUI() {
      // Update aria-pressed and counts
      filterButtons.forEach(function (btn) {
        var type = btn.getAttribute('data-filter-type');
        var val = btn.getAttribute('data-filter-value');
        btn.setAttribute('aria-pressed', state[type] === val ? 'true' : 'false');

        var countSpan = btn.querySelector('.filter-count');
        if (countSpan) {
          var count = allItems.filter(function (item) {
            if (val !== 'All' && item[type] !== val) return false;
            return true;
          }).length;
          countSpan.textContent = count;
        }
      });

      // Dynamic Breadcrumb update
      if (breadcrumbCurrent) {
        var parts = ['Digital Collections'];
        if (state.category !== 'All') parts.push(state.category);
        if (state.era !== 'All') parts.push(state.era);
        if (state.q) parts.push('Search: "' + state.q + '"');
        breadcrumbCurrent.textContent = parts.join(' — ');
      }
    }

    function renderActiveChips() {
      if (!activeFiltersWrap) return;
      var chips = [];
      if (state.category !== 'All') chips.push({ key: 'category', label: 'Category: ' + state.category });
      if (state.era !== 'All') chips.push({ key: 'era', label: 'Era: ' + state.era });
      if (state.material !== 'All') chips.push({ key: 'material', label: 'Material: ' + state.material });
      if (state.q) chips.push({ key: 'q', label: 'Keyword: "' + state.q + '"' });

      if (chips.length === 0) {
        activeFiltersWrap.innerHTML = '';
        return;
      }

      activeFiltersWrap.innerHTML = chips.map(function (c) {
        return '<button type="button" class="filter-chip" data-remove-filter="' + c.key + '" aria-label="Remove ' + c.label + '">' +
          escapeHtml(c.label) + ' <span aria-hidden="true">×</span></button>';
      }).join('') + ' <button type="button" class="btn btn-sm btn-outline" id="chipResetBtn">Clear All</button>';

      activeFiltersWrap.querySelectorAll('[data-remove-filter]').forEach(function (chipBtn) {
        chipBtn.addEventListener('click', function () {
          var k = chipBtn.getAttribute('data-remove-filter');
          state[k] = k === 'q' ? '' : 'All';
          if (k === 'q' && searchInput) searchInput.value = '';
          state.page = 1;
          render();
        });
      });

      var chipReset = document.getElementById('chipResetBtn');
      if (chipReset) chipReset.addEventListener('click', resetAllFilters);
    }

    function renderGallery(filtered) {
      var total = filtered.length;
      var totalPages = Math.max(1, Math.ceil(total / perPage));
      if (state.page > totalPages) state.page = totalPages;

      var startIdx = (state.page - 1) * perPage;
      var pageItems = filtered.slice(startIdx, startIdx + perPage);

      if (resultsStatus) {
        if (total === 0) {
          resultsStatus.textContent = 'No archival records match your current search or filter criteria.';
        } else {
          var endNum = Math.min(startIdx + pageItems.length, total);
          resultsStatus.textContent = 'Showing ' + (startIdx + 1) + '–' + endNum + ' of ' + total + ' archival records (Page ' + state.page + ' of ' + totalPages + ').';
        }
      }

      if (total === 0) {
        galleryGrid.innerHTML =
          '<div class="callout" style="grid-column: 1 / -1;">' +
            '<h3>No Matching Archival Records Found</h3>' +
            '<p>Try broadening your keyword search or clearing one of the active sidebar category, era, or material filters.</p>' +
            '<button type="button" class="btn btn-primary" id="emptyResetBtn">Reset All Filters</button>' +
          '</div>';
        var emptyReset = document.getElementById('emptyResetBtn');
        if (emptyReset) emptyReset.addEventListener('click', resetAllFilters);
        if (paginationNav) paginationNav.innerHTML = '';
        return;
      }

      galleryGrid.innerHTML = pageItems.map(function (item) {
        var isSaved = savedIds.indexOf(item.id) !== -1;
        return (
          '<article class="card" data-record-id="' + item.id + '">' +
            '<div class="card-media">' +
              '<img src="' + item.image + '" alt="' + escapeHtml(item.alt) + '" loading="lazy">' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="card-meta">' +
                '<span class="badge badge-accent">' + escapeHtml(item.category) + '</span>' +
                '<span class="mono">' + escapeHtml(item.id) + '</span>' +
                '<span>· ' + escapeHtml(item.yearLabel) + '</span>' +
              '</div>' +
              '<h3 class="card-title">' + escapeHtml(item.title) + '</h3>' +
              '<p class="card-text">' + escapeHtml(item.summary) + '</p>' +
              '<div class="card-footer">' +
                '<button type="button" class="btn btn-sm btn-primary" data-open-lightbox="' + item.id + '">Inspect Record</button>' +
                '<button type="button" class="btn btn-sm btn-outline" data-save-record="' + item.id + '" aria-pressed="' + (isSaved ? 'true' : 'false') + '">' +
                  (isSaved ? 'Saved ★' : 'Save ☆') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      // Attach Lightbox triggers
      galleryGrid.querySelectorAll('[data-open-lightbox]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-open-lightbox');
          if (NDAHC.Lightbox) NDAHC.Lightbox.open(id, filtered);
        });
      });

      // Attach Reading List toggles
      galleryGrid.querySelectorAll('[data-save-record]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-save-record');
          toggleSaveRecord(id);
          renderGallery(filtered);
        });
      });

      renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
      if (!paginationNav) return;
      if (totalPages <= 1) {
        paginationNav.innerHTML = '';
        return;
      }

      var html = '';
      html += '<button type="button" class="page-btn" data-page="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + ' aria-label="Previous page">← Prev</button>';

      for (var i = 1; i <= totalPages; i++) {
        var currentAttr = i === state.page ? ' aria-current="page"' : '';
        html += '<button type="button" class="page-btn" data-page="' + i + '"' + currentAttr + '>' + i + '</button>';
      }

      html += '<button type="button" class="page-btn" data-page="' + (state.page + 1) + '"' + (state.page === totalPages ? ' disabled' : '') + ' aria-label="Next page">Next →</button>';
      paginationNav.innerHTML = html;

      paginationNav.querySelectorAll('[data-page]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var targetPage = parseInt(btn.getAttribute('data-page'), 10);
          if (!isNaN(targetPage) && targetPage >= 1 && targetPage <= totalPages && targetPage !== state.page) {
            state.page = targetPage;
            render();
            var topEl = document.getElementById('catalogueSection');
            if (topEl) topEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
    }

    function toggleSaveRecord(id) {
      var idx = savedIds.indexOf(id);
      if (idx === -1) savedIds.push(id);
      else savedIds.splice(idx, 1);
      try {
        localStorage.setItem('ndahc_reading_list', JSON.stringify(savedIds));
      } catch (e) {}
      renderReadingList();
    }

    function renderReadingList() {
      if (readingListCount) readingListCount.textContent = savedIds.length;
      if (!readingListUl) return;

      if (savedIds.length === 0) {
        readingListUl.innerHTML = '<li class="field-hint">No records bookmarked yet. Click "Save ☆" on any record to build your reading list.</li>';
        return;
      }

      readingListUl.innerHTML = savedIds.map(function (id) {
        var rec = allItems.find(function (x) { return x.id === id; });
        if (!rec) return '';
        return (
          '<li>' +
            '<a href="collections.html?item=' + encodeURIComponent(rec.id) + '" data-open-saved="' + rec.id + '">' + escapeHtml(rec.id) + '</a>' +
            '<button type="button" class="util-btn" style="color: var(--color-primary); border-color: var(--color-border-strong);" data-remove-saved="' + rec.id + '" aria-label="Remove ' + rec.id + ' from reading list">×</button>' +
          '</li>'
        );
      }).join('');

      readingListUl.querySelectorAll('[data-open-saved]').forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          var id = link.getAttribute('data-open-saved');
          if (NDAHC.Lightbox) NDAHC.Lightbox.open(id, allItems);
        });
      });

      readingListUl.querySelectorAll('[data-remove-saved]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          toggleSaveRecord(btn.getAttribute('data-remove-saved'));
          render();
        });
      });
    }

    function render() {
      syncSidebarUI();
      renderActiveChips();
      var filtered = getFilteredItems();
      renderGallery(filtered);
      renderReadingList();
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    render();

    // Auto-open lightbox if ?item=ID was provided
    var openItemId = params.get('item');
    if (openItemId && NDAHC.Lightbox) {
      var found = allItems.find(function (x) { return x.id === openItemId; });
      if (found) {
        NDAHC.Lightbox.open(found.id, allItems);
      }
    }
  });
})(window);
