/* BASIC product section behaviour (core placeholder): variant select -> price, button state, URL, image;
   quantity +/- buttons; thumbnail click -> main image. The product agent replaces this with product-form.js. */
(function () {
  'use strict';

  function strings(root) {
    var el = root.querySelector('[data-nc-strings]');
    try {
      return el ? JSON.parse(el.textContent) : {};
    } catch (e) {
      return {};
    }
  }

  function updatePrice(root, option, s) {
    var price = parseInt(option.getAttribute('data-price'), 10) || 0;
    var compare = parseInt(option.getAttribute('data-compare'), 10) || 0;
    var box = root.querySelector('.nc-product__price .nc-price');
    if (!box || !window.NC) return;
    var current = box.querySelector('.nc-price__current');
    var compareEl = box.querySelector('.nc-price__compare');
    var badge = box.querySelector('.nc-price__badge');
    if (current) current.textContent = NC.money(price, s.moneyFormat);
    var onSale = compare > price && compare > 0;
    box.classList.toggle('nc-price--on-sale', onSale);
    if (compareEl) {
      compareEl.hidden = !onSale;
      if (onSale) compareEl.textContent = NC.money(compare, s.moneyFormat);
    }
    if (badge) {
      badge.hidden = !onSale;
      if (onSale) {
        var percent = Math.round(((compare - price) * 100) / compare);
        badge.textContent = badge.textContent.replace(/\d+%/, percent + '%');
      }
    }
  }

  document.addEventListener('change', function (event) {
    var select = event.target.closest && event.target.closest('[data-nc-variant-select]');
    if (!select) return;
    var root = select.closest('[data-nc-product]');
    var option = select.options[select.selectedIndex];
    var s = strings(root);
    updatePrice(root, option, s);
    var available = option.getAttribute('data-available') === 'true';
    var button = root.querySelector('[data-nc-add-button]');
    var label = root.querySelector('[data-nc-add-label]');
    if (button) button.disabled = !available;
    if (label) label.textContent = available ? s.addToCart || label.textContent : s.soldOut || label.textContent;
    var url = root.getAttribute('data-url');
    if (url && window.history.replaceState) window.history.replaceState({}, '', url + '?variant=' + select.value);
    var mediaId = option.getAttribute('data-media');
    if (mediaId) {
      var thumb = root.querySelector('[data-nc-thumb][data-media-id="' + mediaId + '"]');
      if (thumb) thumb.click();
    }
  });

  document.addEventListener('click', function (event) {
    var step = event.target.closest('[data-nc-product] [data-nc-step]');
    if (step) {
      var input = step.parentElement.querySelector('input');
      var next = Math.max(1, (parseInt(input.value, 10) || 1) + parseInt(step.getAttribute('data-nc-step'), 10));
      input.value = next;
      return;
    }
    var thumb = event.target.closest('[data-nc-product] [data-nc-thumb]');
    if (thumb) {
      event.preventDefault();
      var root = thumb.closest('[data-nc-product]');
      var main = root.querySelector('[data-nc-product-image]');
      var img = thumb.querySelector('img');
      if (main) {
        main.removeAttribute('srcset');
        main.src = thumb.getAttribute('href');
        if (img && img.alt) main.alt = img.alt;
      }
    }
  });
})();
