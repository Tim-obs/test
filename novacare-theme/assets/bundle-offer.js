/*
  <nc-bundle-offer> - bundle offer of the main product section (snippets/bundle-offer.liquid). Original code, no
  dependencies besides window.NC (assets/global.js) and <nc-product-form> (assets/product-form.js). Loaded with defer.

  Markup (rendered by Liquid for the preselected tier, so the first paint is already right):
  - tier radios .nc-bundle__input: name="quantity" + form="ProductForm-<section id>" (without JS the product form
    posts the tier quantity), data-index (tier 1-3), data-price / data-compare / data-saved (cents), data-title;
  - gift rows li[data-gift-variant-id][data-gift-quantity] in each .nc-bundle__bar (only when the product exists);
  - add-on checkboxes .nc-bundle__addon-input[data-addon-variant-id];
  - gift cards li.nc-bundle__reward[data-unlock] (+ data-gift-variant-id when a gift product exists);
  - savings line [data-bundle-savings] with [data-bundle-savings-amount];
  - root data: data-section-id, data-variant-id (first available variant), data-skip-cart, data-add-gifts,
    data-error (fallback message), data-variant-ids (only with "Match tiers to variants"), data-shop-currency and
    data-convert (the customer's currency is not the shop currency).

  Currency (data-convert only): amounts typed in the theme editor are in the shop currency. They are converted once,
  on connect, with Shopify.currency.rate (the storefront rate, as the bundle app did): [data-shop-cents] texts and each
  tier's price / compare-at / saved from its data-rule, data-rule-cents, data-regular, data-compare-shop,
  data-compare-base(-shop), data-saved-base / data-saved-shop parts. Then data-convert is removed (CSS shows them).

  Selecting a tier (radio change: click or arrow keys; click on a gift row of another tier; click on a locked card;
  the sticky bar variant dropdown when data-variant-ids is set): toggles .is-selected, the gift links' tabindex, the
  cards' .is-locked (.is-unlocking runs the unlock animation, not on load, none with reduced motion), the savings
  line and (with data-variant-ids, also on load) the sticky bar dropdown, then dispatches 'nc:bundle:change'
  (bubbles) { section_id, total_cents, index, quantity, title,
  compare_cents, savings_cents }: the product form shows total_cents in the sticky bar ("Selected bundle total") and in
  the button price.

  Adding (CONTRACTS section 2): cancels the 'nc:product:submit' of its section (main button, "Buy it now", sticky bar)
  and adds with NC.cart.add:
  - the first available variant x tier quantity, properties { _nc_bundle: tier title };
  - with data-add-gifts="true": the main line also gets _nc_bundle_id (a short id per bundle; a second add of the
    same tier reuses the id of that tier's line already in the cart, so the lines merge), and the tier's gift rows
    and the unlocked cards that have a product are added with { _nc_gift: '1', _nc_bundle, _nc_bundle_id } (cards
    also _nc_reward: '1'; a card's product at most once per cart). If the add fails because of a gift line it is
    retried without gifts. Then NC.cart.trimGifts removes the gift units that no free unit of the same product
    covers (free units counted over all lines, so an add-on line that took the discount does not cost a gift);
  - checked add-ons x 1, properties { _nc_addon: '1' }.
  Then: "Skip the cart" on, or "Buy it now" -> /checkout; else the cart drawer opens. Errors (sold out, 422...) are
  shown by the product form under the buttons and in the sticky bar (el.showError of <nc-product-form>).
*/
(function () {
  'use strict';

  if (customElements.get('nc-bundle-offer')) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UNLOCK_MS = 700;

  function money(cents) {
    if (window.NC && typeof window.NC.money === 'function') return window.NC.money(cents);
    return '$' + (Number(cents || 0) / 100).toFixed(2);
  }

  function num(value) {
    const n = Number(value);
    return isFinite(n) ? n : 0;
  }

  // Replaces a money text, keeping its visually hidden "Regular price" prefix.
  function setMoney(el, cents) {
    if (!el) return;
    const prefix = el.querySelector('.nc-visually-hidden');
    el.textContent = '';
    if (prefix) el.appendChild(prefix);
    el.appendChild(document.createTextNode(money(cents)));
  }

  class NcBundleOffer extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.getAttribute('data-section-id') || '';
      this.variantIds = (this.getAttribute('data-variant-ids') || '').split(',').filter(Boolean);
      if (!this.onSubmit) {
        this.onSubmit = this.handleSubmit.bind(this);
        this.onVariantChange = this.handleVariantChange.bind(this);
        this.onPageShow = (event) => {
          if (event.persisted) this.restore();
        };
        this.addEventListener('change', this.handleChange.bind(this));
        this.addEventListener('click', this.handleClick.bind(this));
      }
      document.addEventListener('nc:product:submit', this.onSubmit);
      document.addEventListener('nc:variant:change', this.onVariantChange);
      window.addEventListener('pageshow', this.onPageShow);
      this.convertCurrency();
      this.restore();

      // The product form may be upgraded after this element: send it the state once it exists.
      if (window.customElements && customElements.whenDefined) {
        customElements.whenDefined('nc-product-form').then(() => {
          if (this.isConnected) this.emitChange();
        });
      }
    }

    disconnectedCallback() {
      document.removeEventListener('nc:product:submit', this.onSubmit);
      document.removeEventListener('nc:variant:change', this.onVariantChange);
      window.removeEventListener('pageshow', this.onPageShow);
    }

    get inputs() {
      return Array.from(this.querySelectorAll('.nc-bundle__input'));
    }

    get current() {
      return this.inputs.find((input) => input.checked) || null;
    }

    get productForm() {
      const form = document.getElementById('ProductForm-' + this.sectionId);
      return this.closest('nc-product-form') || (form && form.closest('nc-product-form')) || null;
    }

    /* --------------------------------------------------------------- currency */
    convertCurrency() {
      if (!this.hasAttribute('data-convert')) return;
      const info = window.Shopify && window.Shopify.currency;
      const rate = info && info.active && info.active !== this.getAttribute('data-shop-currency') ? num(info.rate) : 0;
      if (rate > 0 && rate !== 1) {
        const convert = (cents) => Math.round(num(cents) * rate);
        this.querySelectorAll('[data-shop-cents]').forEach((el) => setMoney(el, convert(el.getAttribute('data-shop-cents'))));
        this.inputs.forEach((input) => {
          const data = (name) => num(input.getAttribute('data-' + name));
          const rule = input.getAttribute('data-rule');
          const regular = data('regular');
          let price = data('price');
          if (rule === 'fixed' && data('rule-cents') > 0) price = convert(data('rule-cents'));
          else if (rule === 'amount') price = regular - convert(data('rule-cents'));
          price = Math.min(Math.max(price, 0), regular);
          let compare = data('compare-shop') > 0 ? convert(data('compare-shop')) : data('compare-base') + convert(data('compare-base-shop'));
          if (compare <= price) compare = 0;
          const saved = Math.max(0, data('saved-base') - price + convert(data('saved-shop')));
          input.setAttribute('data-price', price);
          input.setAttribute('data-compare', compare);
          input.setAttribute('data-saved', saved);

          const bar = input.closest('.nc-bundle__bar') || this;
          setMoney(bar.querySelector('.nc-bundle__price'), price);
          const compareEl = bar.querySelector('.nc-bundle__compare');
          if (compareEl) {
            compareEl.hidden = compare <= 0;
            if (compare > 0) setMoney(compareEl, compare);
          }
        });
      }
      this.removeAttribute('data-convert');
    }

    /* ------------------------------------------------------------------ state */
    // Follows the inputs (the browser restores radios and checkboxes on back / forward navigation).
    restore() {
      const inputs = this.inputs;
      if (!inputs.length) return;
      let input = this.current;
      if (!input) {
        const bar = this.querySelector('.nc-bundle__bar.is-selected');
        input = (bar && bar.querySelector('.nc-bundle__input')) || inputs[0];
      }
      this.querySelectorAll('.nc-bundle__addon-input').forEach((box) => this.syncAddon(box));
      this.select(input, false);
    }

    select(input, animate) {
      if (!input) return;
      input.checked = true;
      const index = num(input.getAttribute('data-index'));

      this.querySelectorAll('.nc-bundle__bar').forEach((bar) => {
        const selected = bar.contains(input);
        bar.classList.toggle('is-selected', selected);
        bar.querySelectorAll('.nc-bundle__gift-media').forEach((link) => {
          if (selected) link.removeAttribute('tabindex');
          else link.setAttribute('tabindex', '-1');
        });
      });

      this.querySelectorAll('.nc-bundle__reward').forEach((card) => {
        const locked = index < num(card.getAttribute('data-unlock'));
        const wasLocked = card.classList.contains('is-locked');
        card.classList.toggle('is-locked', locked);
        if (animate && wasLocked && !locked && !reduceMotion) {
          card.classList.remove('is-unlocking');
          void card.offsetWidth; // restart the animation
          card.classList.add('is-unlocking');
          clearTimeout(card._ncUnlockTimer);
          card._ncUnlockTimer = setTimeout(() => card.classList.remove('is-unlocking'), UNLOCK_MS);
        } else if (locked) {
          card.classList.remove('is-unlocking');
        }
      });

      const savings = this.querySelector('[data-bundle-savings]');
      if (savings) {
        const saved = num(input.getAttribute('data-saved'));
        const amount = savings.querySelector('[data-bundle-savings-amount]');
        if (amount) amount.textContent = money(saved);
        savings.hidden = !(saved > 0);
      }

      this.showError('');
      // Also on load: the preselected tier and the dropdown must agree before the shopper touches anything.
      this.syncVariantSelect(index);
      this.emitChange();
    }

    emitChange() {
      const input = this.current;
      if (!input) return;
      this.dispatchEvent(
        new CustomEvent('nc:bundle:change', {
          bubbles: true,
          detail: {
            section_id: this.sectionId,
            total_cents: num(input.getAttribute('data-price')),
            index: num(input.getAttribute('data-index')),
            quantity: Math.max(1, parseInt(input.value, 10) || 1),
            title: input.getAttribute('data-title') || '',
            compare_cents: num(input.getAttribute('data-compare')),
            savings_cents: num(input.getAttribute('data-saved'))
          }
        })
      );
    }

    syncAddon(box) {
      const row = box.closest('.nc-bundle__addon');
      if (row) row.classList.toggle('is-checked', box.checked);
    }

    // "Match tiers to variants": show the variant of the same position in the sticky bar dropdown.
    syncVariantSelect(index) {
      if (!this.variantIds.length) return;
      const id = this.variantIds[index - 1];
      const form = this.productForm;
      const select = form && form.querySelector('[data-nc-sticky-select]');
      if (!id || !select || select.value === id) return;
      if (Array.from(select.options).some((option) => option.value === id)) select.value = id;
    }

    /* ----------------------------------------------------------------- events */
    handleChange(event) {
      const target = event.target;
      if (!target || !target.classList) return;
      if (target.classList.contains('nc-bundle__input')) {
        if (target.checked) this.select(target, true);
      } else if (target.classList.contains('nc-bundle__addon-input')) {
        this.syncAddon(target);
      }
    }

    handleClick(event) {
      const target = event.target;
      if (!target || !target.closest) return;

      // The radio itself (also the click the browser fires for arrow keys and label clicks) is handled by 'change'.
      if (target.closest('.nc-bundle__input, .nc-bundle__head')) return;

      // A click on a gift row of another tier selects that tier (the gift links only work in the selected tier).
      const bar = target.closest('.nc-bundle__bar');
      if (bar && !bar.classList.contains('is-selected')) {
        const input = bar.querySelector('.nc-bundle__input');
        if (input) this.select(input, true);
        return;
      }

      // A click on a locked gift card selects the first tier that unlocks it.
      const card = target.closest('.nc-bundle__reward.is-locked');
      if (card) {
        const unlock = num(card.getAttribute('data-unlock'));
        const input = this.inputs
          .filter((item) => num(item.getAttribute('data-index')) >= unlock)
          .sort((a, b) => num(a.getAttribute('data-index')) - num(b.getAttribute('data-index')))[0];
        if (input) this.select(input, true);
      }
    }

    // The sticky bar dropdown (or a visible picker) chose a variant: select the tier at the same position.
    handleVariantChange(event) {
      const detail = event.detail || {};
      if (!this.variantIds.length || String(detail.section_id) !== this.sectionId) return;
      if (['sticky', 'picker'].indexOf(detail.source) === -1 || !detail.variant) return;
      const position = this.variantIds.indexOf(String(detail.variant.id)) + 1;
      if (!position) return;
      const input = this.inputs.find((item) => num(item.getAttribute('data-index')) === position);
      if (input && !input.checked) this.select(input, true);
    }

    handleSubmit(event) {
      const detail = event.detail || {};
      if (String(detail.section_id) !== this.sectionId || !this.isConnected) return;
      const input = this.current;
      const NC = window.NC;
      // Without the cart API the product form posts normally (variant + the tier radio as quantity).
      if (!input || !NC || !NC.cart) return;
      event.preventDefault();
      const form = (detail.form && detail.form.closest && detail.form.closest('nc-product-form')) || this.productForm;
      this.add(input, form, detail);
    }

    /* -------------------------------------------------------------------- add */
    async add(input, form, detail) {
      const NC = window.NC;
      const title = input.getAttribute('data-title') || '';
      const goCheckout = this.getAttribute('data-skip-cart') === 'true' || !!detail.buy_now;
      const main = {
        id: num(this.getAttribute('data-variant-id')),
        quantity: Math.max(1, parseInt(input.value, 10) || 1),
        properties: { _nc_bundle: title }
      };
      const withGifts = this.getAttribute('data-add-gifts') === 'true';
      const addons = Array.from(this.querySelectorAll('.nc-bundle__addon-input:checked'))
        .map((box) => ({ id: num(box.getAttribute('data-addon-variant-id')), quantity: 1, properties: { _nc_addon: '1' } }))
        .filter((item) => item.id);
      const options = goCheckout ? { sections: [] } : {};

      let submitter = null;
      if (form) {
        if (detail.source === 'sticky') submitter = form.querySelector('[data-nc-sticky-button]');
        else if (detail.buy_now) submitter = form.querySelector('[data-nc-buy-now]');
        form.setLoading(true, submitter);
      }
      this.showError('');

      try {
        let gifts = [];
        if (withGifts) {
          let current = null;
          try {
            current = await NC.cart.get();
          } catch (error) {
            current = null;
          }
          main.properties._nc_bundle_id = this.bundleId(current, title, main.id);
          gifts = this.giftItems(input, title, main.properties._nc_bundle_id, current, main.quantity);
        }
        let cart;
        try {
          cart = await NC.cart.add([main].concat(gifts, addons), options);
        } catch (error) {
          if (!gifts.length) throw error;
          console.warn('[bundle offer] Adding the gift lines failed, adding the bundle without them:', error.message);
          gifts = [];
          cart = await NC.cart.add([main].concat(addons), options);
        }
        if (gifts.length) cart = await this.trimGifts(cart, options);

        if (form) {
          form.afterAdd(cart, goCheckout ? 'checkout' : 'drawer');
        } else if (goCheckout) {
          window.location.href = ((NC.routes && NC.routes.root) || '/') + 'checkout';
        } else {
          NC.cart.open();
        }
      } catch (error) {
        const message = (error && error.message) || this.getAttribute('data-error') || '';
        if (form) {
          form.setLoading(false);
          form.showError(message);
        } else {
          this.showError(message);
        }
      }
    }

    // The bundle id of this add: the id of the same tier's line of this variant already in the cart (the lines
    // merge), else a new short id.
    bundleId(cart, title, variantId) {
      const line = ((cart && cart.items) || []).find((item) => {
        const props = item.properties || {};
        return !props._nc_gift && props._nc_bundle === title && props._nc_bundle_id && num(item.variant_id) === variantId;
      });
      if (line) return String(line.properties._nc_bundle_id);
      return Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6);
    }

    // Gift lines of the selected tier + unlocked cards with a product (a card's product only once per cart).
    // A tier gift line carries _nc_per = "<gift units>/<bundle units>" so the cart can cut its gifts when the
    // bundle line is reduced (NC.cart.trimGifts).
    giftItems(input, title, bundleId, cart, bundleQty) {
      const items = [];
      const props = { _nc_gift: '1', _nc_bundle: title, _nc_bundle_id: bundleId };
      const bar = input.closest('.nc-bundle__bar');
      if (bar) {
        bar.querySelectorAll('[data-gift-variant-id]').forEach((row) => {
          const quantity = Math.max(1, parseInt(row.getAttribute('data-gift-quantity'), 10) || 1);
          items.push({
            id: num(row.getAttribute('data-gift-variant-id')),
            quantity: quantity,
            properties: Object.assign({ _nc_per: quantity + '/' + Math.max(1, bundleQty || 1) }, props)
          });
        });
      }

      const cards = Array.from(this.querySelectorAll('.nc-bundle__reward[data-gift-variant-id]')).filter(
        (card) => !card.classList.contains('is-locked')
      );
      if (cards.length) {
        const taken = new Set(
          ((cart && cart.items) || [])
            .filter((line) => line.properties && line.properties._nc_gift)
            .map((line) => String(line.variant_id))
        );
        items.forEach((item) => taken.add(String(item.id)));
        cards.forEach((card) => {
          const id = card.getAttribute('data-gift-variant-id');
          if (taken.has(id)) return;
          taken.add(id);
          items.push({ id: num(id), quantity: 1, properties: Object.assign({ _nc_reward: '1' }, props) });
        });
      }
      return items.filter((item) => item.id);
    }

    // Safety net: gift units that are still charged, or free gifts without their bundle line, are removed again.
    async trimGifts(cart, options) {
      const NC = window.NC;
      const result = await NC.cart.trimGifts(cart, options);
      const trimmed = (result && result.trimmedGifts) || [];
      if (!trimmed.length) return cart;
      console.warn(
        '[bundle offer] Removed gift lines that were charged or had no bundle line:',
        trimmed.map((line) => line.title + (line.to ? ' (' + line.from + ' -> ' + line.to + ')' : ''))
      );
      if (!options.sections || options.sections.length) NC.dispatch('nc:cart:updated', result);
      return result;
    }

    showError(message) {
      const el = this.querySelector('[data-bundle-error]');
      if (!el) return;
      el.textContent = message || '';
      el.hidden = !message;
    }
  }

  customElements.define('nc-bundle-offer', NcBundleOffer);
})();
