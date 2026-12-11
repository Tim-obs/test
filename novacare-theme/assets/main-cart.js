/*
  Cart page helper (sections/main-cart-items.liquid). global.js already handles the quantity buttons, typing,
  removal and the section re-rendering. This file adds what the page needs on top of that:
  - A failed line update stays visible and consistent: the items re-render with the server quantity and the error
    message shows under the lines.
  - Keyboard focus survives the re-render: the same control of the same line gets focus back. After a removal, the
    next line (or the "Your cart is empty" heading) gets it, instead of focus falling back to the page.
  - "-" is unavailable at quantity 1, as on live (the trash button removes the line): aria-disabled, and a click
    or Enter on it does nothing. The dimmed look is in section-main-cart.css.
*/
(function () {
  'use strict';

  var ROOT = '[data-nc-main-cart]';
  var CONTROL = '[data-nc-qty-step], [data-nc-line-remove], [data-nc-qty-input]';
  var lastLineAction = 0;
  var pendingFocus = null;

  function getRoot() {
    return document.querySelector(ROOT);
  }

  function getLines(root) {
    return root ? Array.prototype.slice.call(root.querySelectorAll('[data-nc-line-key]')) : [];
  }

  function syncMinus() {
    getLines(getRoot()).forEach(function (line) {
      var input = line.querySelector('[data-nc-qty-input]');
      var minus = line.querySelector('[data-nc-qty-step="-1"]');
      if (!input || !minus) return;
      // The value attribute is the server quantity (typing changes only the property).
      if ((parseInt(input.getAttribute('value'), 10) || 0) <= 1) minus.setAttribute('aria-disabled', 'true');
      else minus.removeAttribute('aria-disabled');
    });
  }

  function controlSelector(control) {
    if (control.hasAttribute('data-nc-qty-step')) return '[data-nc-qty-step="' + control.getAttribute('data-nc-qty-step') + '"]';
    if (control.hasAttribute('data-nc-line-remove')) return '[data-nc-line-remove]';
    return '[data-nc-qty-input]';
  }

  function remember(control) {
    var line = control.closest('[data-nc-line-key]');
    if (!line) return;
    pendingFocus = {
      key: line.getAttribute('data-nc-line-key'),
      selector: controlSelector(control),
      index: getLines(getRoot()).indexOf(line),
      time: Date.now()
    };
  }

  function restoreFocus(root) {
    var info = pendingFocus;
    pendingFocus = null;
    if (!info || Date.now() - info.time > 15000) return;
    var active = document.activeElement;
    // Focus survived (global.js restores elements with an id, such as the quantity input) or moved on: leave it.
    if (active && active !== document.body) return;
    var lines = getLines(root);
    var target = null;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].getAttribute('data-nc-line-key') === info.key) {
        target = lines[i].querySelector(info.selector);
        break;
      }
    }
    if (!target && lines.length) {
      var next = lines[Math.min(Math.max(info.index, 0), lines.length - 1)];
      target = next.querySelector('a[href]') || next.querySelector(CONTROL);
    }
    if (!target) target = root.querySelector('[data-nc-cart-empty-title]');
    if (target) target.focus();
  }

  document.addEventListener(
    'click',
    function (event) {
      var line = event.target.closest && event.target.closest(ROOT + ' [data-nc-line-key]');
      if (!line) return;
      var control = event.target.closest('[data-nc-qty-step], [data-nc-line-remove]');
      if (control && control.getAttribute('aria-disabled') === 'true') {
        // Stops global.js (document, bubble phase) from setting quantity 0.
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      lastLineAction = Date.now();
      if (control) remember(control);
    },
    true
  );

  document.addEventListener(
    'change',
    function (event) {
      var line = event.target.closest && event.target.closest(ROOT + ' [data-nc-line-key]');
      if (!line) return;
      lastLineAction = Date.now();
      var input = event.target.closest('[data-nc-qty-input]');
      if (input) remember(input);
    },
    true
  );

  document.addEventListener('nc:sections:refreshed', function (event) {
    var root = getRoot();
    var ids = (event.detail && event.detail.ids) || [];
    if (!root || ids.indexOf(root.getAttribute('data-nc-refresh-section')) === -1) return;
    syncMinus();
    restoreFocus(root);
  });

  document.addEventListener('nc:cart:error', function (event) {
    if (Date.now() - lastLineAction > 15000) return;
    var root = getRoot();
    if (!root || !window.NC || typeof window.NC.refreshSections !== 'function') return;
    var id = root.getAttribute('data-nc-refresh-section');
    var message = event.detail && event.detail.message;
    window.NC.refreshSections([id]).then(function () {
      var box = document.querySelector(ROOT + ' [data-nc-cart-error]');
      if (box && message) {
        box.textContent = message;
        box.hidden = false;
      }
    });
  });

  document.addEventListener('shopify:section:load', syncMinus);
  syncMinus();
})();
