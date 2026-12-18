/* ==========================================================================
   Nusantara Digital Archives & Heritage Centre (NDAHC)
   Online Exhibitions: Interactive Historical Timeline & Curated Lightbox
   ========================================================================== */

(function (global) {
  'use strict';

  var NDAHC = global.NDAHC = global.NDAHC || {};

  document.addEventListener('DOMContentLoaded', function () {
    var timelineTrack = document.getElementById('timelineTrack');
    var detailPanel = document.getElementById('timelineDetail');
    var eraFilterBtns = document.querySelectorAll('[data-timeline-era]');
    var prevMilestoneBtn = document.getElementById('tlPrevBtn');
    var nextMilestoneBtn = document.getElementById('tlNextBtn');

    if (timelineTrack && detailPanel && NDAHC.TIMELINE) {
      var activeEra = 'All';
      var filteredNodes = NDAHC.TIMELINE.slice();
      var activeNodeId = filteredNodes[0].id;

      function getFilteredNodes() {
        if (activeEra === 'All') return NDAHC.TIMELINE.slice();
        return NDAHC.TIMELINE.filter(function (n) { return n.eraGroup === activeEra; });
      }

      function renderTrack() {
        filteredNodes = getFilteredNodes();
        if (!filteredNodes.some(function (n) { return n.id === activeNodeId; })) {
          activeNodeId = filteredNodes[0].id;
        }

        timelineTrack.innerHTML = filteredNodes.map(function (node) {
          var selected = node.id === activeNodeId;
          return (
            '<button type="button" class="timeline-node" data-node-id="' + node.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
              '<span class="timeline-node-year">' + node.year + '</span>' +
              '<span class="timeline-node-title">' + node.title + '</span>' +
            '</button>'
          );
        }).join('');

        timelineTrack.querySelectorAll('[data-node-id]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activeNodeId = btn.getAttribute('data-node-id');
            renderTrack();
            renderDetail();
          });
        });

        renderDetail();
      }

      function renderDetail() {
        var idx = filteredNodes.findIndex(function (n) { return n.id === activeNodeId; });
        var node = filteredNodes[idx] || filteredNodes[0];
        if (!node) return;

        detailPanel.innerHTML =
          '<div class="timeline-detail-media">' +
            '<img src="' + node.image + '" alt="' + node.alt + '">' +
          '</div>' +
          '<div>' +
            '<span class="eyebrow">' + node.eraGroup + ' · ' + node.year + '</span>' +
            '<h3>' + node.title + '</h3>' +
            '<p>' + node.summary + '</p>' +
            '<dl class="meta-dl" style="margin-bottom: 1.1rem;">' +
              '<dt>Key Figures</dt><dd>' + node.figure + '</dd>' +
              '<dt>Location</dt><dd>' + node.location + '</dd>' +
              '<dt>Linked Record</dt><dd class="mono">' + node.linkedItemId + '</dd>' +
            '</dl>' +
            '<div style="display:flex; flex-wrap:wrap; gap:0.65rem;">' +
              '<a class="btn btn-primary btn-sm" href="collections.html?item=' + encodeURIComponent(node.linkedItemId) + '">Inspect Primary Archival Record</a>' +
              '<button type="button" class="btn btn-outline btn-sm" data-exhibit-inspect="' + node.linkedItemId + '">Quick Lightbox Preview</button>' +
            '</div>' +
          '</div>';

        var quickBtn = detailPanel.querySelector('[data-exhibit-inspect]');
        if (quickBtn && NDAHC.Lightbox) {
          quickBtn.addEventListener('click', function () {
            NDAHC.Lightbox.open(node.linkedItemId, NDAHC.COLLECTIONS);
          });
        }

        if (prevMilestoneBtn) prevMilestoneBtn.disabled = idx <= 0;
        if (nextMilestoneBtn) nextMilestoneBtn.disabled = idx >= filteredNodes.length - 1;
      }

      eraFilterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeEra = btn.getAttribute('data-timeline-era');
          eraFilterBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          renderTrack();
        });
      });

      if (prevMilestoneBtn) {
        prevMilestoneBtn.addEventListener('click', function () {
          var idx = filteredNodes.findIndex(function (n) { return n.id === activeNodeId; });
          if (idx > 0) {
            activeNodeId = filteredNodes[idx - 1].id;
            renderTrack();
          }
        });
      }

      if (nextMilestoneBtn) {
        nextMilestoneBtn.addEventListener('click', function () {
          var idx = filteredNodes.findIndex(function (n) { return n.id === activeNodeId; });
          if (idx < filteredNodes.length - 1) {
            activeNodeId = filteredNodes[idx + 1].id;
            renderTrack();
          }
        });
      }

      renderTrack();

      if (global.location.hash) {
        var target = document.querySelector(global.location.hash);
        if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }

    // Bind curated exhibition gallery cards to Lightbox
    document.querySelectorAll('[data-exhibit-lightbox]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-exhibit-lightbox');
        if (NDAHC.Lightbox) NDAHC.Lightbox.open(id, NDAHC.COLLECTIONS);
      });
    });
  });
})(window);
