/* Predictive search (original code) for the header search modal.
   <nc-predictive-search data-limit="4" data-show-price="true" data-string-*="..."> wraps the search <form>.
   Fetches Shopify's Ajax API  NC.routes.predictive_search + '.json?q=...'  (debounced, cached, aborted when
   superseded; resource types from data-resources, default query,product,collection,page) and renders suggestions /
   collections / pages / articles (left column) and products (right column) as an ARIA listbox controlled by the input
   (role=combobox): ArrowUp/ArrowDown move, Enter opens the active option, Escape closes the results. */
(function () {
  'use strict';

  if (customElements.get('nc-predictive-search')) return;

  var uid = 0;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Shopify returns prices as decimal amount strings ("59.99", or "1000" in zero-decimal currencies); the offline
     harness returns integer cents (numbers). */
  function toCents(value) {
    if (value === null || value === undefined || value === '') return null;
    var n = typeof value === 'number' ? value : Math.round(parseFloat(value) * 100);
    return isNaN(n) ? null : n;
  }

  function formatMoney(cents) {
    if (window.NC && typeof NC.money === 'function') return NC.money(cents);
    return '$' + (cents / 100).toFixed(2);
  }

  function sizedImage(url, width) {
    if (!url) return '';
    if (typeof url === 'object') url = url.url || url.src || '';
    if (!url) return '';
    if (/^https?:\/\/|^\/\//.test(url) && url.indexOf('width=') === -1) {
      url += (url.indexOf('?') > -1 ? '&' : '?') + 'width=' + width;
    }
    return url;
  }

  /* Keep only <mark> from Shopify's styled_text; everything else is escaped. */
  function styledQuery(item, terms) {
    if (item.styled_text) {
      return escapeHtml(item.styled_text)
        .replace(/&lt;mark&gt;/g, '<mark>')
        .replace(/&lt;\/mark&gt;/g, '</mark>');
    }
    var text = String(item.text || '');
    var lower = text.toLowerCase();
    var needle = String(terms || '').toLowerCase();
    if (needle && lower.indexOf(needle) === 0) {
      return '<mark>' + escapeHtml(text.slice(0, needle.length)) + '</mark>' + escapeHtml(text.slice(needle.length));
    }
    return escapeHtml(text);
  }

  var ARROW =
    '<svg class="nc-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M1.5 8h13M9.5 3l5 5-5 5"/></svg>';

  class NcPredictiveSearch extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form');
      this.input = this.querySelector('input[type="search"]');
      this.results = this.querySelector('[data-nc-search-results]');
      this.status = this.querySelector('[data-nc-search-status]');
      this.reset = this.querySelector('button[type="reset"]');
      if (!this.form || !this.input || !this.results) return;
      this.uid = 'NcPS' + ++uid;
      this.limit = Math.min(Math.max(parseInt(this.dataset.limit, 10) || 4, 1), 10);
      this.showPrice = this.dataset.showPrice !== 'false';
      this.types = this.dataset.resources || 'query,product,collection,page';
      this.cache = {};
      this.term = '';
      this.results.setAttribute('role', 'listbox');
      this.results.setAttribute('aria-label', this.string('suggestions'));

      this.onInput = this.onInput.bind(this);
      this.onKeydown = this.onKeydown.bind(this);
      this.input.addEventListener('input', this.onInput);
      this.input.addEventListener('keydown', this.onKeydown);
      this.input.addEventListener('focus', () => {
        if (this.input.value.trim() && this.results.hidden && this.results.innerHTML) this.open();
      });
      this.form.addEventListener('submit', (event) => {
        if (!this.input.value.trim()) event.preventDefault();
      });
      if (this.reset) {
        this.reset.addEventListener('click', (event) => {
          event.preventDefault();
          this.input.value = '';
          this.toggleReset();
          this.close();
          this.term = '';
          this.input.focus();
        });
      }
      this.results.addEventListener('mousemove', (event) => {
        const option = event.target.closest('[role="option"]');
        if (option && option.getAttribute('aria-selected') !== 'true') this.select(option, false);
      });
      this.closeHandler = () => this.close();
      this.modal = this.closest('details');
      if (this.modal) this.modal.addEventListener('nc:search:close', this.closeHandler);
      this.toggleReset();
    }

    disconnectedCallback() {
      if (this.modal) this.modal.removeEventListener('nc:search:close', this.closeHandler);
      if (this.controller) this.controller.abort();
      clearTimeout(this.timer);
    }

    string(name) {
      const key = 'string' + name.replace(/(^|-)([a-z])/g, (m, d, c) => c.toUpperCase());
      return this.dataset[key] || '';
    }

    toggleReset() {
      if (this.reset) this.reset.hidden = !this.input.value.length;
    }

    onInput() {
      this.toggleReset();
      const term = this.input.value.trim();
      clearTimeout(this.timer);
      if (!term) {
        this.term = '';
        if (this.controller) this.controller.abort();
        this.close();
        return;
      }
      this.timer = setTimeout(() => this.search(term), 300);
    }

    search(term) {
      if (term === this.term && !this.results.hidden) return;
      this.term = term;
      if (this.cache[term]) {
        this.render(term, this.cache[term]);
        return;
      }
      if (this.controller) this.controller.abort();
      this.controller = window.AbortController ? new AbortController() : null;
      if (this.results.hidden || !this.results.innerHTML) {
        this.results.innerHTML = '<div class="nc-search__loading"><span class="nc-visually-hidden">' + escapeHtml(this.string('loading')) + '</span></div>';
        this.open();
      }
      this.setAttribute('aria-busy', 'true');
      const base = (window.NC && NC.routes && NC.routes.predictive_search) || '/search/suggest';
      const params = [
        'q=' + encodeURIComponent(term),
        'resources[type]=' + encodeURIComponent(this.types),
        'resources[limit]=' + this.limit,
        'resources[limit_scope]=each',
        'resources[options][unavailable_products]=last'
      ].join('&');
      fetch(base + '.json?' + params, {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        signal: this.controller ? this.controller.signal : undefined
      })
        .then((response) => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then((json) => {
          this.removeAttribute('aria-busy');
          this.cache[term] = json;
          if (this.input.value.trim() === term) this.render(term, json);
        })
        .catch((error) => {
          if (error && error.name === 'AbortError') return;
          this.removeAttribute('aria-busy');
          this.close();
        });
    }

    render(term, json) {
      const res = (json && json.resources && json.resources.results) || {};
      const types = this.types.split(',');
      const take = (type, key) => (types.indexOf(type) > -1 ? (res[key] || []).slice(0, this.limit) : []);
      const queries = take('query', 'queries');
      const products = take('product', 'products');
      const collections = take('collection', 'collections');
      const pages = take('page', 'pages');
      const articles = take('article', 'articles');
      const total = queries.length + products.length + collections.length + pages.length + articles.length;
      let n = 0;
      const optionId = () => this.uid + '-' + n++;
      const group = (key, label, items) =>
        '<div class="nc-search__group nc-search__group--' + key + '" role="group" aria-label="' + escapeHtml(label) + '">' +
        '<h3 class="nc-search__heading" aria-hidden="true">' + escapeHtml(label) + '</h3>' +
        '<ul class="nc-search__list" role="presentation">' + items + '</ul></div>';
      const option = (inner) => '<li role="option" id="' + optionId() + '" aria-selected="false">' + inner + '</li>';

      let html = '';
      if (queries.length) {
        html += group('queries', this.string('suggestions'), queries.map((q) =>
          option('<a class="nc-search__option" tabindex="-1" href="' + escapeHtml(q.url || this.searchUrl(q.text)) + '"><span class="nc-search__query">' + styledQuery(q, term) + '</span></a>')
        ).join(''));
      }
      if (products.length) {
        html += group('products', this.string('products'), products.map((p) => {
          const image = sizedImage(p.featured_image || p.image, 100);
          const alt = p.featured_image && p.featured_image.alt ? p.featured_image.alt : '';
          let price = '';
          if (this.showPrice) {
            const cents = toCents(p.price !== undefined ? p.price : p.price_min);
            const compare = toCents(p.compare_at_price_max !== undefined ? p.compare_at_price_max : p.compare_at_price);
            if (cents !== null) {
              if (compare && compare > cents) {
                price = '<span class="nc-search__price"><span class="nc-visually-hidden">' + escapeHtml(this.string('sale-price')) + '</span>' + escapeHtml(formatMoney(cents)) +
                  ' <span class="nc-visually-hidden">' + escapeHtml(this.string('regular-price')) + '</span><s>' + escapeHtml(formatMoney(compare)) + '</s></span>';
              } else {
                price = '<span class="nc-search__price"><span class="nc-visually-hidden">' + escapeHtml(this.string('regular-price')) + '</span>' + escapeHtml(formatMoney(cents)) + '</span>';
              }
            }
          }
          return option(
            '<a class="nc-search__option" tabindex="-1" href="' + escapeHtml(p.url) + '">' +
              (image ? '<span class="nc-search__media"><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(alt) + '" width="50" height="50" loading="lazy"></span>' : '') +
              '<span class="nc-search__text"><span class="nc-search__title">' + escapeHtml(p.title) + '</span>' + price + '</span>' +
            '</a>'
          );
        }).join(''));
      }
      const simple = (items) => items.map((x) =>
        option('<a class="nc-search__option" tabindex="-1" href="' + escapeHtml(x.url) + '"><span class="nc-search__title">' + escapeHtml(x.title) + '</span></a>')
      ).join('');
      if (collections.length) html += group('collections', this.string('collections'), simple(collections));
      if (pages.length) html += group('pages', this.string('pages'), simple(pages));
      if (articles.length) html += group('articles', this.string('articles'), simple(articles));

      const single = !queries.length && !collections.length && !pages.length && !articles.length;
      let out = '';
      if (total) {
        out += '<div class="nc-search__groups' + (single ? ' nc-search__groups--single' : '') + '">' + html + '</div>';
      } else {
        out += '<p class="nc-search__empty">' + escapeHtml(this.string('no-results').replace('[terms]', term)) + '</p>';
      }
      out += '<ul class="nc-search__footer" role="presentation">' + option(
        '<button type="submit" class="nc-search__footer-link" tabindex="-1"><span>' + escapeHtml(this.string('search-for').replace('[terms]', term)) + '</span>' + ARROW + '</button>'
      ) + '</ul>';
      this.results.innerHTML = out;
      this.input.removeAttribute('aria-activedescendant');
      this.open();
      if (this.status) {
        this.status.textContent = total
          ? (total === 1 ? this.string('results-one') : this.string('results-other').replace('[count]', total))
          : this.string('no-results').replace('[terms]', term);
      }
    }

    searchUrl(text) {
      const base = (window.NC && NC.routes && NC.routes.search) || '/search';
      return base + '?q=' + encodeURIComponent(text || '');
    }

    options() {
      return Array.prototype.slice.call(this.results.querySelectorAll('[role="option"]'));
    }

    select(option, scroll) {
      this.options().forEach((el) => el.setAttribute('aria-selected', el === option ? 'true' : 'false'));
      if (option) {
        this.input.setAttribute('aria-activedescendant', option.id);
        if (scroll !== false) option.scrollIntoView({ block: 'nearest' });
      } else {
        this.input.removeAttribute('aria-activedescendant');
      }
    }

    onKeydown(event) {
      const open = !this.results.hidden;
      if (event.key === 'Escape') {
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          this.close();
        }
        return;
      }
      if (!open) {
        if (event.key === 'ArrowDown' && this.input.value.trim()) {
          event.preventDefault();
          this.search(this.input.value.trim());
        }
        return;
      }
      const list = this.options();
      if (!list.length) return;
      const current = list.findIndex((el) => el.getAttribute('aria-selected') === 'true');
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        let next;
        if (event.key === 'ArrowDown') next = current < list.length - 1 ? current + 1 : 0;
        else next = current > 0 ? current - 1 : list.length - 1;
        this.select(list[next]);
      } else if (event.key === 'Enter' && current > -1) {
        event.preventDefault();
        const target = list[current].querySelector('a, button');
        if (target) target.click();
      } else if (event.key === 'Home' || event.key === 'End') {
        this.select(null);
      }
    }

    open() {
      this.results.hidden = false;
      this.input.setAttribute('aria-expanded', 'true');
    }

    close() {
      this.results.hidden = true;
      this.input.setAttribute('aria-expanded', 'false');
      this.input.removeAttribute('aria-activedescendant');
      this.options().forEach((el) => el.setAttribute('aria-selected', 'false'));
    }
  }

  customElements.define('nc-predictive-search', NcPredictiveSearch);
})();
