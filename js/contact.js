/* ==========================================================================
   Nusantara Digital Archives & Heritage Centre (NDAHC)
   Interactive Enquiry & Simulated Archival Access Request Form
   ========================================================================== */

(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('ndahcRequestForm');
    if (!form) return;

    var modeBtns = document.querySelectorAll('[data-form-mode]');
    var archiveFieldsWrap = document.getElementById('archivalRequestFields');
    var modeInput = document.getElementById('requestMode');
    var statusBanner = document.getElementById('formStatusBanner');
    var recentList = document.getElementById('recentSubmissionsList');
    var submitBtn = document.getElementById('submitFormBtn');

    var callNumberInput = document.getElementById('callNumber');
    var purposeSelect = document.getElementById('accessPurpose');
    var visitDateInput = document.getElementById('visitDate');

    var currentMode = 'archival';

    // Pre-fill call number if redirected from an archival item
    var params = new URLSearchParams(global.location.search);
    if (params.get('ref') && callNumberInput) {
      callNumberInput.value = params.get('ref');
      setMode('archival');
    }

    function setMode(mode) {
      currentMode = mode;
      if (modeInput) modeInput.value = mode;
      modeBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-form-mode') === mode ? 'true' : 'false');
      });

      var isArchival = mode === 'archival';
      if (archiveFieldsWrap) {
        archiveFieldsWrap.hidden = !isArchival;
      }
      if (callNumberInput) callNumberInput.required = isArchival;
      if (purposeSelect) purposeSelect.required = isArchival;
      if (visitDateInput) visitDateInput.required = isArchival;
      if (submitBtn) {
        submitBtn.textContent = isArchival ? 'Submit Archival Access Request' : 'Send General Enquiry';
      }
      clearErrors();
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setMode(btn.getAttribute('data-form-mode'));
      });
    });

    function showError(inputId, msg) {
      var input = document.getElementById(inputId);
      var err = document.getElementById(inputId + 'Error');
      if (input) input.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = msg;
    }

    function clearErrors() {
      form.querySelectorAll('.form-control').forEach(function (el) {
        el.setAttribute('aria-invalid', 'false');
      });
      form.querySelectorAll('.field-error').forEach(function (el) {
        el.textContent = '';
      });
    }

    function validateForm() {
      clearErrors();
      var valid = true;
      var firstInvalid = null;

      function flag(id, message) {
        showError(id, message);
        valid = false;
        if (!firstInvalid) firstInvalid = document.getElementById(id);
      }

      var fullName = document.getElementById('fullName').value.trim();
      var email = document.getElementById('emailAddress').value.trim();
      var message = document.getElementById('messageBody').value.trim();
      var consent = document.getElementById('privacyConsent').checked;

      if (fullName.length < 2) {
        flag('fullName', 'Please enter your full name (at least 2 characters).');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        flag('emailAddress', 'Please enter a valid institutional or personal email address.');
      }

      if (currentMode === 'archival') {
        var callNum = callNumberInput ? callNumberInput.value.trim() : '';
        var purpose = purposeSelect ? purposeSelect.value : '';
        var visitDate = visitDateInput ? visitDateInput.value : '';
        if (!callNum) {
          flag('callNumber', 'Please specify an archival call number (e.g. NDAHC-MS-001) or collection title.');
        }
        if (!purpose) {
          flag('accessPurpose', 'Please select your intended research or reproduction purpose.');
        }
        if (!visitDate) {
          flag('visitDate', 'Please select a preferred Reading Room appointment or digital delivery date.');
        }
      }

      if (message.length < 12) {
        flag('messageBody', 'Please provide brief details regarding your enquiry or research topic (min. 12 characters).');
      }
      if (!consent) {
        var consentErr = document.getElementById('privacyConsentError');
        if (consentErr) consentErr.textContent = 'Please acknowledge the archival research and privacy notice.';
        valid = false;
        if (!firstInvalid) firstInvalid = document.getElementById('privacyConsent');
      }

      if (firstInvalid) firstInvalid.focus();
      return valid;
    }

    function loadRecent() {
      try {
        var list = JSON.parse(localStorage.getItem('ndahc_submissions') || '[]');
        return Array.isArray(list) ? list : [];
      } catch (e) {
        return [];
      }
    }

    function renderRecent() {
      if (!recentList) return;
      var items = loadRecent();
      if (items.length === 0) {
        recentList.innerHTML = '<li class="field-hint">No requests submitted in this browser session yet.</li>';
        return;
      }
      recentList.innerHTML = items.map(function (entry) {
        return (
          '<li style="padding:0.65rem 0.85rem; background:var(--color-bg); border:1px solid var(--color-border); border-radius:var(--radius-sm);">' +
            '<strong>' + escapeHtml(entry.refCode) + '</strong> — ' +
            '<span class="badge badge-teal">' + escapeHtml(entry.modeLabel) + '</span><br>' +
            '<span>' + escapeHtml(entry.name) + ' · ' + escapeHtml(entry.detail) + '</span>' +
          '</li>'
        );
      }).join('');
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm()) return;

      var refCode = 'NDAHC-2026-' + String(Math.floor(1000 + Math.random() * 9000));
      var fullName = document.getElementById('fullName').value.trim();
      var email = document.getElementById('emailAddress').value.trim();
      var modeLabel = currentMode === 'archival' ? 'Archival Access Request' : 'General Enquiry';
      var detail = currentMode === 'archival'
        ? 'Call No: ' + callNumberInput.value.trim() + ' (' + purposeSelect.value + ')'
        : 'General Reference Desk';

      if (statusBanner) {
        statusBanner.hidden = false;
        statusBanner.innerHTML =
          '<strong>Request Recorded — Reference ID: <span class="mono">' + refCode + '</span></strong><br>' +
          'Thank you, ' + escapeHtml(fullName) + '. Your ' + modeLabel.toLowerCase() + ' has been logged for demonstration review. ' +
          'A confirmation summary would be dispatched to <strong>' + escapeHtml(email) + '</strong> within 2 working days.';
        statusBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      var saved = loadRecent();
      saved.unshift({
        refCode: refCode,
        modeLabel: modeLabel,
        name: fullName,
        detail: detail
      });
      if (saved.length > 5) saved = saved.slice(0, 5);
      try {
        localStorage.setItem('ndahc_submissions', JSON.stringify(saved));
      } catch (err) {}

      form.reset();
      setMode(currentMode);
      renderRecent();
    });

    setMode('archival');
    renderRecent();
  });
})(window);
