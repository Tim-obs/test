/*
  <nc-facets> - storefront filtering / sorting without page reloads (collection + search pages). Original code.

  Markup: sections/main-collection-product-grid.liquid, sections/main-search.liquid + snippets/facets*.liquid.
  - Every filter input lives in a GET form [data-nc-facets-form] (desktop bar, mobile drawer); without JS they submit normally.
  - Checkbox / sort change -> the form's params are fetched with ?section_id=<id> (Section Rendering API), the section's
    content is replaced, the URL is updated with history.replaceState. Price range: labels follow the handles while dragging,
    the request is sent 500 ms after the last change; a handle at the end of the range drops its parameter.
  - Links [data-nc-facets-link] (Reset, remove pill, Remove all) are fetched the same way.
  - Open dropdowns / drawer / sub-panels, focus and drawer scroll survive the re-render.
  - Desktop dropdowns: one open at a time, close on outside click and Escape.
  - Drawer (<details data-nc-facets-drawer>): scroll lock, focus trap (NC.trapFocus), Escape, overlay / close / Apply.
*/
(function () {
  'use strict';

  if (customElements.get('nc-facets')) return;

  function debounce(fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(null, args);
      }, wait);
    };
  }

  function cssEscape(value) {
    return window.CSS && CSS.escape ? CSS.escape(value) : String(value).replace(/[^\w-]/g, '\\$&');
  }

  function formatMoney(major) {
    var cents = Math.round(parseFloat(major || 0) * 100);
    if (window.NC && typeof window.NC.money === 'function') return window.NC.money(cents);
    return '$' + (cents / 100).toFixed(2);
  }

  function stripZeros(text) {
    return String(text).replace(/([.,])00(?!\d)/, '');
  }

  class NcFacets extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      this.sectionId = this.getAttribute('data-section-id');
      this.cache = {};
      this.submitPrice = debounce(this.submitForm.bind(this), 500);

      this.addEventListener('input', this.onInput.bind(this));
      this.addEventListener('change', this.onChange.bind(this));
      this.addEventListener('submit', this.onSubmit.bind(this));
      this.addEventListener('click', this.onClick.bind(this));
      this.addEventListener('keydown', this.onKeydown.bind(this));
      this.addEventListener('toggle', this.onToggle.bind(this), true);
      this.addEventListener('pointerdown', this.onPointerDown.bind(this));

      this.onDocumentClick = (event) => {
        this.querySelectorAll('details[data-nc-facet][open]').forEach((details) => {
          if (!details.contains(event.target)) details.open = false;
        });
      };
      document.addEventListener('click', this.onDocumentClick);
    }

    disconnectedCallback() {
      document.removeEventListener('click', this.onDocumentClick);
    }

    /* ---------------------------------------------------------------- events */
    onInput(event) {
      var input = event.target.closest('[data-nc-price-input]');
      if (input) this.updatePriceRange(input);
      if (event.target.hasAttribute('data-nc-search-input')) this.toggleSearchReset(event.target);
    }

    // Search page field: the clear button empties the field (a type=reset button would restore the old terms).
    toggleSearchReset(field) {
      var reset = field.form && field.form.querySelector('[data-nc-search-reset]');
      if (reset) reset.hidden = field.value === '';
    }

    onChange(event) {
      var form = event.target.form;
      if (!form || !form.hasAttribute('data-nc-facets-form')) return;
      if (event.target.hasAttribute('data-nc-price-input')) {
        this.updatePriceRange(event.target);
        this.submitPrice(form);
      } else {
        this.submitForm(form);
      }
    }

    onSubmit(event) {
      var form = event.target;
      if (!form.hasAttribute || !form.hasAttribute('data-nc-facets-form')) return;
      event.preventDefault();
      this.submitForm(form);
      if (event.submitter && event.submitter.hasAttribute('data-nc-facets-apply')) this.closeDrawer();
    }

    onClick(event) {
      var clear = event.target.closest('[data-nc-search-reset]');
      if (clear) {
        var field = clear.form && clear.form.querySelector('[data-nc-search-input]');
        if (field) {
          field.value = '';
          this.toggleSearchReset(field);
          field.focus();
        }
        return;
      }
      var link = event.target.closest('a[data-nc-facets-link]');
      if (link) {
        event.preventDefault();
        this.render(link.href);
        return;
      }
      if (event.target.closest('[data-nc-facets-close]')) {
        event.preventDefault();
        this.closeDrawer();
        return;
      }
      var back = event.target.closest('[data-nc-facets-back]');
      if (back) {
        var sub = back.closest('details');
        if (sub) {
          sub.open = false;
          var summary = sub.querySelector('summary');
          if (summary) summary.focus();
        }
      }
    }

    onKeydown(event) {
      if (event.key !== 'Escape') return;
      var openSub = this.querySelector('details[data-nc-facet-sub][open]');
      if (openSub) {
        event.preventDefault();
        openSub.open = false;
        var subSummary = openSub.querySelector('summary');
        if (subSummary) subSummary.focus();
        return;
      }
      var drawer = this.querySelector('details[data-nc-facets-drawer][open]');
      if (drawer) {
        event.preventDefault();
        this.closeDrawer();
        return;
      }
      var dropdown = event.target.closest('details[data-nc-facet][open]');
      if (dropdown) {
        event.preventDefault();
        dropdown.open = false;
        dropdown.querySelector('summary').focus();
      }
    }

    onToggle(event) {
      var details = event.target;
      if (!details || details.tagName !== 'DETAILS') return;
      if (!details.open) details.removeAttribute('data-nc-restored');

      if (details.hasAttribute('data-nc-facet') && details.open) {
        this.querySelectorAll('details[data-nc-facet][open]').forEach((other) => {
          if (other !== details) other.open = false;
        });
      }

      if (details.hasAttribute('data-nc-facets-drawer')) {
        var panel = details.querySelector('.nc-facets-drawer__panel');
        if (details.open) {
          document.body.classList.add('nc-scroll-lock');
          if (window.NC && NC.trapFocus && panel && !details.hasAttribute('data-nc-restored')) {
            NC.trapFocus(panel, panel.querySelector('[data-nc-facets-close]'));
          }
        } else {
          document.body.classList.remove('nc-scroll-lock');
          if (window.NC && NC.releaseFocus) NC.releaseFocus();
        }
      }
    }

    // Keep the handle being dragged on top of the other one.
    onPointerDown(event) {
      var input = event.target.closest('[data-nc-price-input]');
      if (!input) return;
      var range = input.closest('[data-nc-price-range]');
      range.querySelectorAll('[data-nc-price-input]').forEach((el) => el.classList.toggle('is-front', el === input));
    }

    // The drawer may be re-rendered (apply) while it slides out: finish() works on the current element and
    // apply() does not re-open a drawer that is closing.
    closeDrawer() {
      var drawer = this.querySelector('details[data-nc-facets-drawer][open]');
      if (!drawer || this.drawerClosing) return;
      this.drawerClosing = true;
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var finish = () => {
        this.drawerClosing = false;
        var current = this.querySelector('details[data-nc-facets-drawer]');
        if (current) current.classList.remove('is-closing');
        if (current && current.open) {
          current.open = false;
        } else {
          document.body.classList.remove('nc-scroll-lock');
          if (window.NC && NC.releaseFocus) NC.releaseFocus();
        }
        var summary = current && current.querySelector('summary');
        if (summary) summary.focus({ preventScroll: true });
      };
      if (reduce) {
        finish();
        return;
      }
      drawer.classList.add('is-closing');
      setTimeout(finish, 250);
    }

    /* ---------------------------------------------------------------- price range */
    updatePriceRange(input) {
      var range = input.closest('[data-nc-price-range]');
      if (!range) return;
      var minInput = range.querySelector('[data-nc-price-input="min"]');
      var maxInput = range.querySelector('[data-nc-price-input="max"]');
      var limit = parseFloat(range.getAttribute('data-max')) || parseFloat(maxInput.max) || 0;
      var min = parseFloat(minInput.value) || 0;
      var max = parseFloat(maxInput.value) || 0;
      if (min > max) {
        if (input === minInput) {
          min = max;
          minInput.value = String(min);
        } else {
          max = min;
          maxInput.value = String(max);
        }
      }
      var from = limit > 0 ? (min / limit) * 100 : 0;
      var to = limit > 0 ? (max / limit) * 100 : 100;
      var slider = range.querySelector('.nc-price-range__slider');
      if (slider) {
        slider.style.setProperty('--nc-pr-from', from.toFixed(3));
        slider.style.setProperty('--nc-pr-to', to.toFixed(3));
      }
      var minLabel = range.querySelector('[data-nc-price-label="min"]');
      var maxLabel = range.querySelector('[data-nc-price-label="max"]');
      if (minLabel) minLabel.textContent = stripZeros(formatMoney(min));
      if (maxLabel) maxLabel.textContent = stripZeros(formatMoney(max));
      var panel = range.closest('.nc-facets__panel, .nc-facets-drawer__sub-body');
      var status = panel && panel.querySelector('[data-nc-price-status]');
      if (status) status.textContent = formatMoney(min) + ' - ' + formatMoney(max);
    }

    /* ---------------------------------------------------------------- requests */
    formParams(form) {
      var skip = {};
      form.querySelectorAll('[data-nc-price-range]').forEach((range) => {
        var minInput = range.querySelector('[data-nc-price-input="min"]');
        var maxInput = range.querySelector('[data-nc-price-input="max"]');
        var limit = parseFloat(range.getAttribute('data-max')) || 0;
        if (minInput && (parseFloat(minInput.value) || 0) <= 0) skip[minInput.name] = true;
        if (maxInput && (parseFloat(maxInput.value) || 0) >= limit) skip[maxInput.name] = true;
      });
      var params = new URLSearchParams();
      new FormData(form).forEach((value, key) => {
        if (value === '' || skip[key]) return;
        params.append(key, value);
      });
      return params.toString();
    }

    submitForm(form) {
      var action = new URL(form.getAttribute('action') || window.location.pathname, window.location.origin);
      var query = this.formParams(form);
      this.render(action.pathname + (query ? '?' + query : ''));
    }

    render(href) {
      var url = new URL(href, window.location.origin);
      url.searchParams.delete('section_id');
      var pageUrl = url.pathname + url.search;
      var requestUrl = new URL(url.href);
      requestUrl.searchParams.set('section_id', this.sectionId);

      if (this.controller) this.controller.abort();
      var controller = 'AbortController' in window ? new AbortController() : null;
      this.controller = controller;
      this.classList.add('nc-facets-loading');

      var cached = this.cache[requestUrl.href];
      var request = cached
        ? Promise.resolve(cached)
        : fetch(requestUrl.href, { credentials: 'same-origin', signal: controller ? controller.signal : undefined }).then((response) => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.text();
          });

      return request
        .then((html) => {
          this.cache[requestUrl.href] = html;
          this.apply(html);
          window.history.replaceState(window.history.state, '', pageUrl);
        })
        .catch((error) => {
          if (error && error.name === 'AbortError') return;
          window.location.href = pageUrl;
        })
        .then(() => {
          if (this.controller === controller) this.classList.remove('nc-facets-loading');
        });
    }

    apply(html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var fresh = doc.querySelector('nc-facets[data-section-id="' + cssEscape(this.sectionId) + '"]') || doc.querySelector('nc-facets');
      if (!fresh) throw new Error('Section markup missing');

      var openIds = [];
      this.querySelectorAll('details[open][id]').forEach((details) => {
        if (this.drawerClosing && details.closest('[data-nc-facets-drawer]')) return;
        openIds.push(details.id);
      });
      var active = document.activeElement;
      var focusId = active && this.contains(active) ? active.id : null;
      var drawerBody = this.querySelector('[data-nc-facets-drawer][open] .nc-facets-drawer__body');
      var drawerScroll = drawerBody ? drawerBody.scrollTop : 0;

      this.innerHTML = fresh.innerHTML;

      openIds.forEach((id) => {
        var details = this.querySelector('#' + cssEscape(id));
        if (!details) return;
        details.setAttribute('data-nc-restored', '');
        details.open = true;
      });

      var drawer = this.querySelector('details[data-nc-facets-drawer][open]');
      if (drawer) {
        var body = drawer.querySelector('.nc-facets-drawer__body');
        if (body) body.scrollTop = drawerScroll;
      }

      var again = focusId ? this.querySelector('#' + cssEscape(focusId)) : null;
      if (drawer && window.NC && NC.trapFocus) {
        NC.trapFocus(drawer.querySelector('.nc-facets-drawer__panel'), again || drawer.querySelector('[data-nc-facets-close]'));
      } else if (again) {
        again.focus({ preventScroll: true });
      }

      if (window.NC && typeof NC.init === 'function') NC.init(this);
    }
  }

  customElements.define('nc-facets', NcFacets);
})();
