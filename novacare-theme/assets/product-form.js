/*
  <nc-product-form> - controller of the main product section (sections/main-product.liquid). Original code, no
  dependencies besides window.NC (assets/global.js). Loaded with defer.

  Config: <script type="application/json" data-nc-product-config> inside the element
  { sectionId, formId, productUrl, variantId, afterAdd, stickyPrice, hasOffer, variants: [...], strings: {...} }.

  Product form <form id="ProductForm-<section id>" data-nc-product-form> (the sticky bar button, the quantity input and
  the bundle offer's inputs are linked to it with the form="" attribute):
  - On submit (main button, "Buy it now", sticky bar button) a cancelable CustomEvent 'nc:product:submit' is dispatched
    on the form (bubbles), detail { form, section_id, variant_id, quantity, source: 'main' | 'sticky', buy_now }.
    If a listener calls preventDefault() (the bundle offer), this element adds nothing: the listener adds its own
    lines and can use el.setLoading(true|false), el.showError(message) and el.afterAdd(cart[, mode]) of this element
    (form.closest('nc-product-form')).
  - Otherwise the variant is added with NC.cart.add (line-item properties[...] and selling_plan included), then the
    buy buttons "After adding" setting runs: drawer (NC.cart.open) | cart page | checkout | stay. "Buy it now" always
    goes to checkout. Without window.NC the form is submitted normally (POST /cart/add).
  - Same-product forms elsewhere on the page: a form[data-nc-follow-main] (content-block "Add to cart" button, e.g.
    "PROTECT YOUR FAMILY NOW") whose variant id is a variant of this product submits this form instead, with the main
    button as submitter, so it adds exactly what the main button adds (bundle offer tier, add-ons, skip cart or "After
    adding"). Its button shares the loading state and its [data-nc-form-error] shows the error. Forms of other products,
    and every form while the main button is disabled, keep their own add (global.js data-nc-ajax-cart).

  Variants: picker (pills / dropdowns), sticky dropdown or el.setVariant(id[, source]) update the form's hidden id, the
  price blocks, the sticky price, the buttons (Sold out / Unavailable), the URL (?variant=, replaceState) and dispatch
  'nc:variant:change' { section_id, variant, source } on document (the gallery shows the variant's media).

  Bundle offer: 'nc:bundle:change' { section_id, total_cents, price_cents?, compare_at_cents? } (on an element of the
  section or on document). total_cents (or el.setTotal(cents)) is the selection total, shown by the sticky bar when the
  section setting "Price in the bar" is "Selected bundle total", and by the button price ("Show price in the button").
  price_cents / compare_at_cents (or el.setDisplayPrice(cents, compareCents)) replace the price shown by visible price
  blocks; an event without price_cents goes back to the variant price.

  Sticky bar [data-nc-sticky-atc]: shown while the main Add to cart button is above the viewport; toggles
  html.nc-sticky-atc-visible and sets --nc-sticky-atc-height on <html> (the back-to-top button moves above the bar).
  The first time it shows, html.nc-sticky-atc-seen is added and stays: the footer keeps room for the bar from then on
  (like the live store's footer spacer), so the page height does not change each time the bar toggles.

  Collapsible tabs <details data-nc-tab>: animated open / close (grid rows 0fr <-> 1fr, .4s); native without JS.
  Quantity steppers [data-nc-quantity-step="-1|1"] around [data-nc-quantity-input].
*/
(function () {
  'use strict';

  if (customElements.get('nc-product-form')) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAB_DURATION = 400;

  function money(cents) {
    if (window.NC && typeof window.NC.money === 'function') return window.NC.money(cents);
    return '$' + (Number(cents || 0) / 100).toFixed(2);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (c) => {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  class NcProductForm extends HTMLElement {
    connectedCallback() {
      if (!this._ready) {
        this._ready = true;
        this.setup();
      }
      if (!this.onBundleChange) this.onBundleChange = this.handleBundleChange.bind(this);
      if (!this.onBlockSelect) this.onBlockSelect = this.handleBlockSelect.bind(this);
      if (!this.onFollowSubmit) this.onFollowSubmit = this.handleFollowSubmit.bind(this);
      if (!this.onPageShow) {
        this.onPageShow = (event) => {
          if (event.persisted) this.setLoading(false);
        };
      }
      document.addEventListener('nc:bundle:change', this.onBundleChange);
      document.addEventListener('shopify:block:select', this.onBlockSelect);
      // Capture phase: runs before global.js's data-nc-ajax-cart handler (bubble phase on document) and can stop it.
      document.addEventListener('submit', this.onFollowSubmit, true);
      window.addEventListener('pageshow', this.onPageShow);
    }

    disconnectedCallback() {
      document.removeEventListener('nc:bundle:change', this.onBundleChange);
      document.removeEventListener('shopify:block:select', this.onBlockSelect);
      document.removeEventListener('submit', this.onFollowSubmit, true);
      window.removeEventListener('pageshow', this.onPageShow);
      this.setStickyVisible(false);
    }

    setup() {
      this.config = this.readConfig();
      this.sectionId = String(this.config.sectionId || this.getAttribute('data-section-id') || '');
      this.strings = this.config.strings || {};
      this.variants = Array.isArray(this.config.variants) ? this.config.variants : [];
      this.variant = this.findVariant(this.config.variantId);
      this.total = null;
      this.displayPrice = null;
      this.busy = false;
      this.form = document.getElementById(this.config.formId || this.getAttribute('data-form-id'));
      this.picker = this.querySelector('[data-nc-variant-picker]');
      this.stickySelect = this.querySelector('[data-nc-sticky-select]');
      this.sticky = this.querySelector('[data-nc-sticky-atc]');

      if (this.form) this.setupForm();
      this.setupPicker();
      this.setupQuantity();
      this.setupTabs();
      this.setupSticky();
      this.addEventListener('nc:bundle:change', (event) => this.handleBundleChange(event));

      // The browser may restore a previous choice of the picker (back / forward): follow it.
      if (this.picker) {
        const restored = this.variantFromOptions(this.selectedOptions());
        if (restored && this.variant && restored.id !== this.variant.id) this.setVariant(restored, 'restore');
        else this.updateOptionStates();
      }
    }

    readConfig() {
      const el = this.querySelector('script[data-nc-product-config]');
      if (!el) return {};
      try {
        return JSON.parse(el.textContent) || {};
      } catch (error) {
        return {};
      }
    }

    /* ------------------------------------------------------------------- form */
    setupForm() {
      this.idInput = this.form.querySelector('input[name="id"]');
      if (!this.idInput) {
        // A visible variant picker replaces the hidden id (its no-JS fallback is a <noscript> select).
        this.idInput = document.createElement('input');
        this.idInput.type = 'hidden';
        this.idInput.name = 'id';
        this.idInput.setAttribute('data-nc-variant-id', '');
        this.form.prepend(this.idInput);
      }
      if (this.variant) this.idInput.value = this.variant.id;

      // event.submitter fallback (older browsers): remember the last submit button that was clicked.
      this.addEventListener('click', (event) => {
        const button = event.target.closest && event.target.closest('button[type="submit"]');
        if (button) this.lastSubmitter = button;
      });
      this.form.addEventListener('submit', (event) => this.handleSubmit(event));
    }

    handleSubmit(event) {
      event.preventDefault();
      const submitter = event.submitter || this.lastSubmitter || null;
      this.lastSubmitter = null;
      if (this.busy) return;
      if (submitter && (submitter.disabled || submitter.getAttribute('aria-disabled') === 'true')) return;
      this.routed = this.pendingRoute || null; // set by handleFollowSubmit for a same-product form elsewhere

      const data = new FormData(this.form);
      const variantId = Number(data.get('id')) || (this.variant ? this.variant.id : 0);
      const quantity = Math.max(1, parseInt(data.get('quantity'), 10) || 1);
      const source = submitter && submitter.hasAttribute('data-nc-sticky-button') ? 'sticky' : 'main';
      const buyNow = !!(submitter && submitter.hasAttribute('data-nc-buy-now'));
      this.clearError();

      const submitEvent = new CustomEvent('nc:product:submit', {
        bubbles: true,
        cancelable: true,
        detail: {
          form: this.form,
          section_id: this.sectionId,
          variant_id: variantId,
          quantity: quantity,
          source: source,
          buy_now: buyNow
        }
      });
      if (!this.form.dispatchEvent(submitEvent)) return;

      if (!variantId || (this.picker && !this.variant)) {
        this.showError(this.strings.unavailable || this.strings.error);
        return;
      }

      if (!window.NC || !window.NC.cart) {
        if (buyNow) {
          const returnTo = document.createElement('input');
          returnTo.type = 'hidden';
          returnTo.name = 'return_to';
          returnTo.value = '/checkout';
          this.form.appendChild(returnTo);
        }
        this.form.submit();
        return;
      }

      const item = { id: variantId, quantity: quantity, properties: {} };
      data.forEach((value, key) => {
        const match = key.match(/^properties\[(.+)\]$/);
        if (match && value !== '') item.properties[match[1]] = value;
      });
      if (data.get('selling_plan')) item.selling_plan = data.get('selling_plan');

      this.setLoading(true, submitter);
      window.NC.cart
        .add([item])
        .then((cart) => this.afterAdd(cart, buyNow ? 'checkout' : null))
        .catch((error) => {
          this.setLoading(false);
          this.showError((error && error.message) || this.strings.error);
        });
    }

    // A same-product form[data-nc-follow-main] outside this section: submit this form instead (see the header).
    handleFollowSubmit(event) {
      const source = event.target;
      if (!this.form || !this.isConnected || source === this.form) return;
      if (!source || !source.matches || !source.matches('form[data-nc-follow-main]')) return;
      const idInput = source.querySelector('input[name="id"]');
      if (!idInput || !this.findVariant(idInput.value)) return;
      const atc = this.querySelector('[data-nc-atc]');
      const mainButton = atc && atc.form === this.form ? atc : null;
      if (mainButton && mainButton.disabled) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (this.busy) return;
      this.pendingRoute = { form: source, button: event.submitter || source.querySelector('[type="submit"]') };
      try {
        if (typeof this.form.requestSubmit !== 'function') {
          if (mainButton) mainButton.click();
          else this.handleSubmit({ preventDefault() {}, submitter: null });
        } else if (mainButton) {
          this.form.requestSubmit(mainButton);
        } else {
          this.form.requestSubmit();
        }
      } finally {
        this.pendingRoute = null;
      }
    }

    // After a successful add: 'drawer' (default) | 'cart' | 'checkout' | 'stay'.
    afterAdd(cart, mode) {
      const NC = window.NC || {};
      const routes = NC.routes || {};
      mode = mode || this.config.afterAdd || 'drawer';
      if (mode === 'checkout') {
        window.location.href = (routes.root || '/') + 'checkout';
        return;
      }
      if (mode === 'cart') {
        window.location.href = routes.cart || '/cart';
        return;
      }
      this.setLoading(false);
      if (mode === 'drawer' && NC.cart) NC.cart.open();
    }

    // Spinner on the clicked button (or the main one), every buy button blocked while a request runs.
    setLoading(loading, submitter) {
      this.busy = !!loading;
      const buttons = Array.from(this.querySelectorAll('[data-nc-atc-button]'));
      const spinning = submitter && buttons.indexOf(submitter) > -1 ? submitter : this.querySelector('[data-nc-atc]');
      buttons.forEach((button) => {
        if (loading) {
          button.setAttribute('aria-disabled', 'true');
          if (button === spinning) {
            button.classList.add('is-loading');
            button.setAttribute('aria-busy', 'true');
          }
        } else {
          button.classList.remove('is-loading');
          button.removeAttribute('aria-disabled');
          button.removeAttribute('aria-busy');
        }
      });
      const routed = this.routed && this.routed.button;
      if (routed) {
        routed.classList.toggle('is-loading', !!loading);
        if (loading) {
          routed.setAttribute('aria-busy', 'true');
          routed.setAttribute('aria-disabled', 'true');
        } else {
          routed.removeAttribute('aria-busy');
          routed.removeAttribute('aria-disabled');
        }
      }
    }

    showError(message) {
      this.querySelectorAll('[data-nc-form-error]').forEach((el) => {
        el.textContent = message || '';
      });
      const routedBox = this.routed && this.routed.form && this.routed.form.querySelector('[data-nc-form-error]');
      if (routedBox) {
        routedBox.textContent = message || '';
        routedBox.hidden = !message;
      }
    }

    clearError() {
      this.showError('');
    }

    /* --------------------------------------------------------------- variants */
    findVariant(id) {
      const wanted = Number(id);
      return this.variants.find((variant) => variant.id === wanted) || null;
    }

    variantFromOptions(options) {
      if (!options || !options.length) return null;
      return (
        this.variants.find((variant) => {
          return (variant.options || []).every((value, i) => value === options[i]);
        }) || null
      );
    }

    selectedOptions() {
      if (!this.picker) return this.variant ? (this.variant.options || []).slice() : [];
      return Array.from(this.picker.querySelectorAll('[data-nc-option]')).map((group) => {
        const select = group.querySelector('select');
        if (select) return select.value;
        const checked = group.querySelector('input[type="radio"]:checked');
        return checked ? checked.value : null;
      });
    }

    setupPicker() {
      if (this.picker) {
        this.picker.addEventListener('change', () => {
          const options = this.selectedOptions();
          this.setVariant(this.variantFromOptions(options), 'picker', options);
        });
      }
      if (this.stickySelect) {
        this.stickySelect.addEventListener('change', () => {
          this.setVariant(this.findVariant(this.stickySelect.value), 'sticky');
        });
      }
    }

    getVariant() {
      return this.variant;
    }

    // id (number / string) or a variant object of the config. Returns the variant (null when it does not exist).
    setVariant(input, source, options) {
      const variant = input && typeof input === 'object' ? this.findVariant(input.id) : this.findVariant(input);
      this.variant = variant;
      this.clearError();
      if (variant) {
        if (this.idInput) this.idInput.value = variant.id;
        // Shop Pay installments line of the price block (its own form): follow the variant.
        document.querySelectorAll('[data-nc-installments="' + this.sectionId + '"] input[name="id"]').forEach((el) => {
          if (el.value === String(variant.id)) return;
          el.value = variant.id;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        });
        this.syncPicker(variant.options || []);
        if (this.stickySelect && this.stickySelect.value !== String(variant.id)) this.stickySelect.value = String(variant.id);
        this.updateUrl(variant);
      } else if (options) {
        this.syncOptionLabels(options);
      }
      this.updatePrices();
      this.updateButtons();
      this.updateOptionStates();
      document.dispatchEvent(
        new CustomEvent('nc:variant:change', {
          detail: { section_id: this.sectionId, variant: variant, source: source || 'api' }
        })
      );
      return variant;
    }

    syncPicker(values) {
      if (!this.picker) return;
      values.forEach((value, i) => {
        const group = this.picker.querySelector('[data-nc-option][data-option-index="' + i + '"]');
        if (!group) return;
        const select = group.querySelector('select');
        if (select) {
          if (select.value !== value) select.value = value;
        } else {
          group.querySelectorAll('input[type="radio"]').forEach((radio) => {
            radio.checked = radio.value === value;
          });
        }
      });
      this.syncOptionLabels(values);
    }

    syncOptionLabels(values) {
      if (!this.picker) return;
      values.forEach((value, i) => {
        const label = this.picker.querySelector('[data-nc-option][data-option-index="' + i + '"] [data-nc-option-value]');
        if (label && value != null) label.textContent = value;
      });
    }

    // Pills that lead to no available variant (with the other options as chosen) are struck through.
    updateOptionStates() {
      if (!this.picker) return;
      const selected = this.selectedOptions();
      this.picker.querySelectorAll('input[type="radio"][data-option-index]').forEach((radio) => {
        const candidate = selected.slice();
        candidate[Number(radio.getAttribute('data-option-index'))] = radio.value;
        const match = this.variantFromOptions(candidate);
        radio.classList.toggle('is-unavailable', !match || !match.available);
      });
    }

    updateUrl(variant) {
      if (!window.history || !window.history.replaceState) return;
      if (window.Shopify && window.Shopify.designMode) return;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState(window.history.state, '', url.toString());
      } catch (error) {
        /* ignore */
      }
    }

    updateButtons() {
      const variant = this.variant;
      const available = !!(variant && variant.available);
      let label = this.strings.addToCart;
      if (!variant) label = this.strings.unavailable;
      else if (!available) label = this.strings.soldOut;
      this.querySelectorAll('[data-nc-atc-button]').forEach((button) => {
        button.disabled = !available;
        const text = button.querySelector('[data-nc-atc-text]');
        if (text && label) text.textContent = label;
      });
      this.updateAtcPrice();
    }

    /* ----------------------------------------------------------------- prices */
    updatePrices() {
      const variant = this.variant;
      if (variant) {
        this.querySelectorAll('[data-nc-price]').forEach((wrap) => this.renderPrice(wrap, variant));
      }
      this.updateStickyPrice();
      this.updateAtcPrice();
    }

    renderPrice(wrap, variant) {
      const el = wrap.querySelector('.nc-price');
      if (!el) return;
      const strings = this.strings;
      const shown = this.displayPrice || variant;
      const price = Number(shown.price) || 0;
      const compare = wrap.getAttribute('data-show-compare') === 'false' ? 0 : Number(shown.compare_at_price) || 0;
      const onSale = compare > price;
      let html = '';
      if (onSale) {
        html += '<span class="nc-visually-hidden">' + escapeHtml(strings.salePrice) + '</span>';
        html += '<span class="nc-price__current">' + money(price) + '</span>';
        html += '<span class="nc-visually-hidden">' + escapeHtml(strings.regularPrice) + '</span>';
        html += '<s class="nc-price__compare">' + money(compare) + '</s>';
        const percent = Math.round(((compare - price) * 100) / compare);
        if (wrap.getAttribute('data-show-badge') === 'true' && percent > 0) {
          const badge = String(strings.badge || 'SAVE [percent]%')
            .replace('[percent]', String(percent))
            .replace('[amount]', money(compare - price));
          html += '<span class="nc-price__badge">' + escapeHtml(badge) + '</span>';
        }
      } else {
        html += '<span class="nc-visually-hidden">' + escapeHtml(strings.regularPrice) + '</span>';
        html += '<span class="nc-price__current">' + money(price) + '</span>';
      }
      el.innerHTML = html;
      el.classList.toggle('nc-price--on-sale', onSale);
      el.classList.toggle('nc-price--sold-out', !variant.available);
      el.setAttribute('data-price', String(price));
      el.setAttribute('data-compare-at-price', String(compare));
    }

    currentQuantity() {
      if (!this.form) return 1;
      return Math.max(1, parseInt(new FormData(this.form).get('quantity'), 10) || 1);
    }

    updateStickyPrice() {
      const el = this.querySelector('[data-nc-sticky-price]');
      if (!el) return;
      let cents = null;
      if (this.config.stickyPrice === 'selection' && this.total !== null) cents = this.total;
      else if (this.variant) cents = this.variant.price;
      if (cents !== null) el.innerHTML = money(cents);
    }

    updateAtcPrice() {
      const els = this.querySelectorAll('[data-nc-atc-price]');
      if (!els.length) return;
      let cents = null;
      if (this.total !== null) cents = this.total;
      else if (this.variant) cents = this.variant.price * this.currentQuantity();
      if (cents === null) return;
      els.forEach((el) => {
        el.innerHTML = money(cents);
      });
    }

    // Selection total from the bundle offer (cents); null goes back to the variant price.
    setTotal(cents) {
      const value = cents === null || cents === undefined || cents === '' ? NaN : Number(cents);
      this.total = isFinite(value) ? Math.max(0, Math.round(value)) : null;
      this.updateStickyPrice();
      this.updateAtcPrice();
    }

    // Price shown by the price blocks (cents, e.g. the selected bundle's price, as live); null goes back to the
    // variant price. compareCents is optional (struck-through price).
    setDisplayPrice(cents, compareCents) {
      const value = cents === null || cents === undefined || cents === '' ? NaN : Number(cents);
      this.displayPrice = isFinite(value)
        ? { price: Math.max(0, Math.round(value)), compare_at_price: Math.max(0, Math.round(Number(compareCents) || 0)) }
        : null;
      if (this.variant) this.querySelectorAll('[data-nc-price]').forEach((wrap) => this.renderPrice(wrap, this.variant));
    }

    handleBundleChange(event) {
      if (this.lastBundleEvent === event) return;
      this.lastBundleEvent = event;
      const detail = event.detail || {};
      if (event.currentTarget === document) {
        if (detail.section_id) {
          if (String(detail.section_id) !== this.sectionId) return;
        } else if (!(event.target instanceof Node) || !this.contains(event.target)) {
          return;
        }
      }
      // A message about the previous choice (e.g. "You can only add 3...") no longer applies.
      this.clearError();
      this.setTotal(detail.total_cents);
      this.setDisplayPrice(detail.price_cents, detail.compare_at_cents);
    }

    /* --------------------------------------------------------------- quantity */
    setupQuantity() {
      this.querySelectorAll('[data-nc-quantity]').forEach((wrap) => {
        const input = wrap.querySelector('[data-nc-quantity-input]');
        if (!input) return;
        wrap.addEventListener('click', (event) => {
          const button = event.target.closest('[data-nc-quantity-step]');
          if (!button) return;
          const min = Math.max(1, parseInt(input.min, 10) || 1);
          const step = parseInt(button.getAttribute('data-nc-quantity-step'), 10) || 0;
          const next = Math.max(min, (parseInt(input.value, 10) || min) + step);
          if (String(next) === input.value) return;
          input.value = String(next);
          input.dispatchEvent(new Event('change', { bubbles: true }));
        });
        input.addEventListener('change', () => {
          if (!(parseInt(input.value, 10) >= 1)) input.value = '1';
          this.updateAtcPrice();
        });
      });
    }

    /* ------------------------------------------------------------------- tabs */
    setupTabs() {
      this.querySelectorAll('details[data-nc-tab]').forEach((details) => {
        const summary = details.querySelector('summary');
        const body = details.querySelector('[data-nc-tab-body]');
        if (!summary || !body) return;
        summary.addEventListener('click', (event) => {
          if (reduceMotion) return;
          event.preventDefault();
          if (details.open && !details.classList.contains('is-closing')) this.closeTab(details, body);
          else this.openTab(details, body);
        });
      });
    }

    openTab(details, body) {
      clearTimeout(details._ncTabTimer);
      if (details.classList.contains('is-closing')) {
        details.classList.remove('is-closing');
        body.style.gridTemplateRows = '1fr';
      } else {
        body.style.transition = 'none';
        body.style.gridTemplateRows = '0fr';
        details.open = true;
        void body.offsetHeight;
        body.style.transition = '';
        body.style.gridTemplateRows = '1fr';
      }
      details._ncTabTimer = setTimeout(() => {
        body.style.gridTemplateRows = '';
      }, TAB_DURATION + 50);
    }

    closeTab(details, body) {
      clearTimeout(details._ncTabTimer);
      details.classList.add('is-closing');
      body.style.gridTemplateRows = '1fr';
      void body.offsetHeight;
      body.style.gridTemplateRows = '0fr';
      details._ncTabTimer = setTimeout(() => {
        details.open = false;
        details.classList.remove('is-closing');
        body.style.gridTemplateRows = '';
      }, TAB_DURATION + 50);
    }

    // Theme editor: selecting a tab block opens it.
    handleBlockSelect(event) {
      const target = event.target;
      if (target && target.matches && target.matches('details[data-nc-tab]') && this.contains(target)) target.open = true;
    }

    /* ------------------------------------------------------------- sticky bar */
    setupSticky() {
      if (!this.sticky) return;
      const target = this.querySelector('[data-nc-atc]') || this.form;
      if (!target || !('IntersectionObserver' in window)) return;
      // The observed area reaches far below the viewport, so a jump (anchor link, End key) from "below" to "above"
      // the button still changes the intersection state: not intersecting = scrolled past the button.
      this.stickyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            this.setStickyVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
          });
        },
        { rootMargin: '0px 0px 20000px 0px' }
      );
      this.stickyObserver.observe(target);
      if ('ResizeObserver' in window) {
        this.stickyResize = new ResizeObserver(() => {
          if (this.stickyVisible) this.updateStickyHeight();
        });
        this.stickyResize.observe(this.sticky);
      }
    }

    setStickyVisible(visible) {
      if (!this.sticky || this.stickyVisible === visible) return;
      this.stickyVisible = visible;
      this.sticky.classList.toggle('is-visible', visible);
      document.documentElement.classList.toggle('nc-sticky-atc-visible', visible);
      if (visible) {
        this.updateStickyHeight();
        document.documentElement.classList.add('nc-sticky-atc-seen');
      }
    }

    updateStickyHeight() {
      document.documentElement.style.setProperty('--nc-sticky-atc-height', this.sticky.offsetHeight + 'px');
    }
  }

  customElements.define('nc-product-form', NcProductForm);
})();
