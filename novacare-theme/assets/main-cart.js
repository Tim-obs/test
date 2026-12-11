/*
  Cart page helper (sections/main-cart-items.liquid). global.js already handles the quantity buttons, typing,
  removal and the section re-rendering. This file only makes a failed line update visible and consistent:
  the input keeps the server quantity again (section re-render) and the error message shows under the lines.
*/
(function () {
  'use strict';

  var lastLineAction = 0;

  document.addEventListener(
    'click',
    function (event) {
      var target = event.target.closest && event.target.closest('[data-nc-main-cart] [data-nc-line-key]');
      if (target) lastLineAction = Date.now();
    },
    true
  );

  document.addEventListener(
    'change',
    function (event) {
      var target = event.target.closest && event.target.closest('[data-nc-main-cart] [data-nc-line-key]');
      if (target) lastLineAction = Date.now();
    },
    true
  );

  document.addEventListener('nc:cart:error', function (event) {
    if (Date.now() - lastLineAction > 15000) return;
    var root = document.querySelector('[data-nc-main-cart]');
    if (!root || !window.NC || typeof window.NC.refreshSections !== 'function') return;
    var id = root.getAttribute('data-nc-refresh-section');
    var message = event.detail && event.detail.message;
    window.NC.refreshSections([id]).then(function () {
      var box = document.querySelector('[data-nc-main-cart] [data-nc-cart-error]');
      if (box && message) {
        box.textContent = message;
        box.hidden = false;
      }
    });
  });
})();
