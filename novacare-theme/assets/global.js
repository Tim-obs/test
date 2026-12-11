/*
  NovaCare theme - global helpers (vanilla JS, no dependencies). Loaded with defer on every page.

  window.NC = {
    routes,                       // { root, cart, cart_add, cart_change, cart_update, search, predictive_search }
    money(cents, format?),        // "$59.99" using the shop money format
    debounce(fn, wait),
    cart: { get(), add(items, opts?), change(key, quantity, opts?), update(updates, opts?), open(), trimGifts(cart, opts?) },
    //   change/update run trimGifts on the result (opts.trim === false skips it): gift units that no free unit
    //   of the same variant covers are removed (docs/CONTRACTS.md section 2).
    refreshSections(ids | sectionsJson),   // re-render [data-nc-refresh-section] elements via the Section Rendering API
    init(root),                   // (re)initialise reveal-on-scroll + lazy videos inside root
    trapFocus(container, elementToFocus?), releaseFocus(),
    dispatch(name, detail)
  }

  Events (on document):
  - 'nc:cart:updated'  detail = cart JSON (/cart.js; may carry .sections with rendered section HTML) - fired by NC.cart.*
  - 'nc:cart:open'     ask the cart drawer to open (falls back to the cart page when there is no drawer)
  - 'nc:cart:error'    detail = { message, status }
  - 'nc:sections:refreshed' detail = { ids }

  Declarative hooks (no JS needed in sections):
  - <form data-nc-ajax-cart> product form (name="id", "quantity", "properties[...]") -> AJAX add + open cart
  - [data-nc-cart-open] link/button -> opens the cart drawer (normal navigation when there is no drawer)
  - [data-nc-line-key="KEY"] line wrapper with [data-nc-qty-step="-1|1"] buttons, [data-nc-qty-input] and [data-nc-line-remove]
  - [data-nc-cart-count] elements get the item count (hidden when 0)
  - [data-nc-refresh-section="SECTION_ID"] element re-rendered after every cart change
  - .nc-reveal -> .is-revealed when scrolled into view; video[data-nc-autoplay] plays only while visible, and never by
    itself with prefers-reduced-motion: reduce (poster + play control instead)
  - [data-nc-scroll-top] button -> .is-visible after scrolling down, scrolls to top on click
  - details[data-nc-close-outside] closes on outside click / Escape
  - [data-nc-autosubmit] select / checkbox submits its form on change (number inputs: on blur)
  - textarea[data-nc-cart-note] saves the cart note (debounced, no re-render)
*/
(function () {
  'use strict';

  var config = window.NC_CONFIG || {};
  var routes = Object.assign(
    {
      root: '/',
      cart: '/cart',
      cart_add: '/cart/add',
      cart_change: '/cart/change',
      cart_update: '/cart/update',
      search: '/search',
      predictive_search: '/search/suggest'
    },
    config.routes || {}
  );
  if (routes.root.slice(-1) !== '/') routes.root += '/';
  var strings = Object.assign(
    { cartError: 'Something went wrong. Please try again.', cartQuantityError: 'You can only add [quantity] of this item to your cart.', loading: 'Loading...' },
    config.strings || {}
  );

  /* ---------------------------------------------------------------- helpers */
  function dispatch(name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true }));
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait || 250);
    };
  }

  function formatWithDelimiters(cents, precision, thousands, decimal) {
    thousands = thousands === undefined ? ',' : thousands;
    decimal = decimal === undefined ? '.' : decimal;
    if (isNaN(cents) || cents === null) return '0';
    var number = (cents / 100).toFixed(precision);
    var parts = number.split('.');
    var dollars = parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1' + thousands);
    var rest = parts[1] ? decimal + parts[1] : '';
    return dollars + rest;
  }

  function money(cents, format) {
    if (typeof cents === 'string') cents = cents.replace('.', '');
    cents = parseInt(cents, 10);
    if (!isFinite(cents)) cents = 0;
    var fmt = format || config.moneyFormat || '${{amount}}';
    var match = fmt.match(/\{\{\s*(\w+)\s*\}\}/);
    if (!match) return formatWithDelimiters(cents, 2);
    var value;
    switch (match[1]) {
      case 'amount_no_decimals':
        value = formatWithDelimiters(cents, 0);
        break;
      case 'amount_with_comma_separator':
        value = formatWithDelimiters(cents, 2, '.', ',');
        break;
      case 'amount_no_decimals_with_comma_separator':
        value = formatWithDelimiters(cents, 0, '.', ',');
        break;
      case 'amount_with_apostrophe_separator':
        value = formatWithDelimiters(cents, 2, "'", '.');
        break;
      case 'amount_no_decimals_with_space_separator':
        value = formatWithDelimiters(cents, 0, ' ', '');
        break;
      case 'amount_with_space_separator':
        value = formatWithDelimiters(cents, 2, ' ', ',');
        break;
      case 'amount_with_period_and_space_separator':
        value = formatWithDelimiters(cents, 2, ' ', '.');
        break;
      default:
        value = formatWithDelimiters(cents, 2);
    }
    return fmt.replace(match[0], value);
  }

  function cssEscape(value) {
    if (window.CSS && CSS.escape) return CSS.escape(value);
    return String(value).replace(/["\\]/g, '\\$&');
  }

  /* -------------------------------------------------------------- focus trap */
  var trap = { container: null, onKey: null, onFocusIn: null };
  var FOCUSABLE =
    'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable="true"], summary';

  // Visible, reachable controls only: skips [hidden]/[inert]/aria-hidden subtrees, visibility:hidden and the
  // content of closed <details> (its own <summary> stays focusable).
  function focusables(container) {
    return Array.prototype.filter.call(container.querySelectorAll(FOCUSABLE), function (el) {
      if (!(el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0)) return false;
      if (el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      var closed = el.parentElement && el.parentElement.closest('details:not([open])');
      if (closed && !(el.matches('summary') && el.parentElement === closed)) return false;
      return window.getComputedStyle(el).visibility !== 'hidden';
    });
  }

  function releaseFocus() {
    if (trap.onKey) document.removeEventListener('keydown', trap.onKey);
    if (trap.onFocusIn) document.removeEventListener('focusin', trap.onFocusIn);
    trap.container = null;
    trap.onKey = null;
    trap.onFocusIn = null;
  }

  function trapFocus(container, elementToFocus) {
    releaseFocus();
    if (!container) return;
    trap.container = container;
    trap.onKey = function (event) {
      if (event.key !== 'Tab') return;
      var els = focusables(container);
      if (!els.length) {
        event.preventDefault();
        return;
      }
      var first = els[0];
      var last = els[els.length - 1];
      if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    trap.onFocusIn = function (event) {
      if (!container.contains(event.target)) {
        var els = focusables(container);
        (els[0] || container).focus();
      }
    };
    document.addEventListener('keydown', trap.onKey);
    document.addEventListener('focusin', trap.onFocusIn);
    var target = elementToFocus || focusables(container)[0] || container;
    if (target === container && !container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1');
    requestAnimationFrame(function () {
      target.focus({ preventScroll: true });
    });
  }

  /* --------------------------------------------------------------- cart API */
  function refreshableSectionIds() {
    var ids = [];
    document.querySelectorAll('[data-nc-refresh-section]').forEach(function (el) {
      var id = el.getAttribute('data-nc-refresh-section');
      if (id && ids.indexOf(id) === -1) ids.push(id);
    });
    return ids.slice(0, 5); // the cart endpoints render at most 5 sections per request
  }

  function request(url, options) {
    options = options || {};
    var init = {
      method: options.method || 'GET',
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'same-origin'
    };
    if (options.body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }
    return fetch(url, init).then(function (response) {
      return response
        .text()
        .then(function (text) {
          var data = null;
          try {
            data = text ? JSON.parse(text) : null;
          } catch (e) {
            data = null;
          }
          return data;
        })
        .then(function (data) {
          if (!response.ok || (data && data.status && data.status >= 400)) {
            var message = (data && (data.description || data.message)) || strings.cartError;
            var error = new Error(message);
            error.status = (data && data.status) || response.status;
            error.data = data;
            throw error;
          }
          return data;
        });
    });
  }

  function cartUrl(base) {
    return base.replace(/\.js$/, '') + '.js';
  }

  function onCartError(error) {
    dispatch('nc:cart:error', { message: error && error.message ? error.message : strings.cartError, status: error && error.status });
    throw error;
  }

  /* ---------------------------------------------- gift lines (CONTRACTS s2) */
  // A gift line has the property _nc_gift. Native "Buy X get Y" discounts cannot read line properties, so a
  // free unit of a product can land on any line of that product (a gift line or an add-on line). The safety
  // net therefore counts free units per variant over ALL lines and only removes the gift units that no
  // free unit covers.
  function isGiftItem(item) {
    return !!(item && item.properties && item.properties._nc_gift);
  }

  function freeUnits(item) {
    var unit = Number(item.original_price) || 0;
    var qty = Number(item.quantity) || 0;
    if (unit <= 0) return qty;
    var off = (Number(item.original_line_price) || 0) - (Number(item.final_line_price) || 0);
    return Math.max(0, Math.min(qty, Math.floor((off + 0.5) / unit)));
  }

  // { lineKey: newQuantity } for the gift units that are not free, or null when every gift unit is free.
  function giftTrimUpdates(cartJson) {
    var items = (cartJson && cartJson.items) || [];
    var variants = {};
    var bundles = {};
    items.forEach(function (item) {
      var props = item.properties || {};
      if (!isGiftItem(item) && props._nc_bundle) bundles[props._nc_bundle_id || 'title:' + props._nc_bundle] = true;
    });
    items.forEach(function (item) {
      var v = variants[item.variant_id] || (variants[item.variant_id] = { gifts: [], giftUnits: 0, free: 0 });
      v.free += freeUnits(item);
      if (isGiftItem(item)) {
        v.gifts.push(item);
        v.giftUnits += Number(item.quantity) || 0;
      }
    });
    var updates = null;
    Object.keys(variants).forEach(function (id) {
      var v = variants[id];
      var excess = v.giftUnits - v.free;
      if (excess <= 0) return;
      // Cut gifts of bundles that are gone first, then the most charged lines.
      v.gifts
        .map(function (item) {
          var props = item.properties || {};
          var orphan = !bundles[props._nc_bundle_id || 'title:' + props._nc_bundle];
          return { item: item, orphan: orphan ? 1 : 0 };
        })
        .sort(function (a, b) {
          return b.orphan - a.orphan || (Number(b.item.final_line_price) || 0) - (Number(a.item.final_line_price) || 0);
        })
        .forEach(function (entry) {
          if (excess <= 0) return;
          var cut = Math.min(excess, Number(entry.item.quantity) || 0);
          updates = updates || {};
          updates[entry.item.key] = entry.item.quantity - cut;
          excess -= cut;
        });
    });
    // Free gift products ($0.00, product type "Free gift") stay only as gifts of a bundle line in the cart:
    // a reward gift needs some bundle line, a tier gift its own bundle line, at most _nc_per gift units per
    // bundle unit ("gifts/bundle units" at add time). Anything else is removed.
    var bundleUnits = {};
    items.forEach(function (item) {
      var props = item.properties || {};
      if (isGiftItem(item) || !props._nc_bundle) return;
      var id = props._nc_bundle_id || 'title:' + props._nc_bundle;
      bundleUnits[id] = (bundleUnits[id] || 0) + (Number(item.quantity) || 0);
    });
    var anyBundle = Object.keys(bundleUnits).length > 0;
    items.forEach(function (item) {
      if (String(item.product_type || '').toLowerCase() !== 'free gift') return;
      var props = item.properties || {};
      var qty = Number(item.quantity) || 0;
      var allowed = 0;
      if (isGiftItem(item) && props._nc_reward) {
        allowed = anyBundle ? 1 : 0;
      } else if (isGiftItem(item)) {
        var units = bundleUnits[props._nc_bundle_id || 'title:' + props._nc_bundle] || 0;
        allowed = units > 0 ? qty : 0;
        var per = String(props._nc_per || '').split('/');
        var g = parseInt(per[0], 10);
        var m = parseInt(per[1], 10);
        if (units > 0 && g > 0 && m > 0) allowed = Math.floor((units * g) / m);
      }
      var current = updates && Object.prototype.hasOwnProperty.call(updates, item.key) ? updates[item.key] : qty;
      if (allowed < current) {
        updates = updates || {};
        updates[item.key] = Math.max(0, allowed);
      }
    });
    return updates;
  }

  // Lines removed together with a bundle line: its gifts (same _nc_bundle_id; lines without an id match by
  // _nc_bundle title) and, when no other bundle line stays in the cart, the once-per-cart reward gifts.
  function bundleCompanions(lineEl) {
    var root = lineEl.closest('[data-nc-refresh-section]') || document;
    var key = lineEl.getAttribute('data-nc-line-key');
    var id = lineEl.getAttribute('data-nc-bundle-id') || '';
    var title = lineEl.getAttribute('data-nc-bundle') || '';
    var all = Array.prototype.slice.call(root.querySelectorAll('[data-nc-line-key]'));
    var otherBundles = all.filter(function (el) {
      return el !== lineEl && el.hasAttribute('data-nc-bundle') && !el.hasAttribute('data-nc-gift');
    });
    return all
      .filter(function (el) {
        if (el === lineEl || !el.hasAttribute('data-nc-gift')) return false;
        var sameBundle = id ? el.getAttribute('data-nc-bundle-id') === id : !el.getAttribute('data-nc-bundle-id') && el.getAttribute('data-nc-bundle') === title;
        if (!sameBundle) return false;
        return !el.hasAttribute('data-nc-reward') || !otherBundles.length;
      })
      .map(function (el) {
        return el.getAttribute('data-nc-line-key');
      })
      .filter(function (k) {
        return k && k !== key;
      });
  }

  var cart = {
    get: function () {
      return request(cartUrl(routes.cart));
    },

    // Safety net: removes gift units that are no longer free (see giftTrimUpdates). Resolves with the cart
    // (the trimmed one when something was removed, with .trimmedGifts = [{ key, title, from, to }]).
    trimGifts: function (full, opts) {
      opts = opts || {};
      var round = opts.round || 1;
      var updates = giftTrimUpdates(full);
      if (!updates) return Promise.resolve(full);
      var trimmed = (full.items || [])
        .filter(function (item) {
          return Object.prototype.hasOwnProperty.call(updates, item.key);
        })
        .map(function (item) {
          return { key: item.key, title: item.title, from: item.quantity, to: updates[item.key] };
        });
      return cart.update(updates, { sections: opts.sections, silent: true, trim: false }).then(function (next) {
        var done = (full.trimmedGifts || []).concat(trimmed);
        if (round < 2 && giftTrimUpdates(next)) {
          next.trimmedGifts = done;
          return cart.trimGifts(next, { sections: opts.sections, round: round + 1 });
        }
        next.trimmedGifts = done;
        return next;
      });
    },

    // items: [{ id, quantity, properties, selling_plan }] or a single item object
    add: function (items, opts) {
      opts = opts || {};
      var list = Array.isArray(items) ? items : [items];
      list = list.map(function (item) {
        var out = { id: Number(item.id || item.variant_id), quantity: Math.max(1, parseInt(item.quantity, 10) || 1) };
        if (item.properties && Object.keys(item.properties).length) out.properties = item.properties;
        if (item.selling_plan) out.selling_plan = item.selling_plan;
        return out;
      });
      var sections = opts.sections || refreshableSectionIds();
      var body = { items: list };
      if (sections.length) {
        body.sections = sections.join(',');
        body.sections_url = window.location.pathname;
      }
      return request(cartUrl(routes.cart_add), { method: 'POST', body: body })
        .then(function (added) {
          return cart.get().then(function (full) {
            full.added = added && added.items ? added.items : added;
            if (added && added.sections) full.sections = added.sections;
            if (!opts.silent) dispatch('nc:cart:updated', full);
            return full;
          });
        })
        .catch(onCartError);
    },

    // key: line item key (or variant id); quantity 0 removes the line
    change: function (key, quantity, opts) {
      opts = opts || {};
      var sections = opts.sections || refreshableSectionIds();
      var body = { id: String(key), quantity: Math.max(0, parseInt(quantity, 10) || 0) };
      if (opts.properties) body.properties = opts.properties;
      if (sections.length) {
        body.sections = sections.join(',');
        body.sections_url = window.location.pathname;
      }
      return request(cartUrl(routes.cart_change), { method: 'POST', body: body })
        .then(function (full) {
          return opts.trim === false ? full : cart.trimGifts(full, { sections: sections });
        })
        .then(function (full) {
          if (!opts.silent) dispatch('nc:cart:updated', full);
          return full;
        })
        .catch(onCartError);
    },

    // updates: { variantId|key: quantity } ; opts.note / opts.attributes optional
    update: function (updates, opts) {
      opts = opts || {};
      var sections = opts.sections || refreshableSectionIds();
      var body = {};
      if (updates) body.updates = updates;
      if (opts.note !== undefined) body.note = opts.note;
      if (opts.attributes) body.attributes = opts.attributes;
      if (sections.length) {
        body.sections = sections.join(',');
        body.sections_url = window.location.pathname;
      }
      return request(cartUrl(routes.cart_update), { method: 'POST', body: body })
        .then(function (full) {
          return opts.trim === false || !updates ? full : cart.trimGifts(full, { sections: sections });
        })
        .then(function (full) {
          if (!opts.silent) dispatch('nc:cart:updated', full);
          return full;
        })
        .catch(onCartError);
    },

    open: function () {
      dispatch('nc:cart:open');
    }
  };

  /* ------------------------------------------------- section re-rendering */
  function applySections(sections) {
    var ids = [];
    Object.keys(sections || {}).forEach(function (id) {
      var html = sections[id];
      if (!html) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var selector = '[data-nc-refresh-section="' + cssEscape(id) + '"]';
      var fresh = doc.querySelector(selector);
      if (!fresh) return;
      document.querySelectorAll(selector).forEach(function (target) {
        var active = document.activeElement;
        var focusId = active && target.contains(active) ? active.getAttribute('data-nc-focus-id') || active.id : null;
        target.innerHTML = fresh.innerHTML;
        Array.prototype.forEach.call(fresh.attributes, function (attr) {
          if (attr.name !== 'id') target.setAttribute(attr.name, attr.value);
        });
        if (focusId) {
          var again = target.querySelector('#' + cssEscape(focusId) + ', [data-nc-focus-id="' + cssEscape(focusId) + '"]');
          if (again) again.focus({ preventScroll: true });
        }
        init(target);
      });
      ids.push(id);
    });
    if (ids.length) dispatch('nc:sections:refreshed', { ids: ids });
    return ids;
  }

  function refreshSections(input) {
    if (input && typeof input === 'object' && !Array.isArray(input)) return Promise.resolve(applySections(input));
    var ids = Array.isArray(input) ? input : input ? String(input).split(',') : refreshableSectionIds();
    if (!ids.length) return Promise.resolve([]);
    var url = window.location.pathname + '?sections=' + encodeURIComponent(ids.join(','));
    return fetch(url, { credentials: 'same-origin' })
      .then(function (r) {
        return r.ok ? r.json() : {};
      })
      .then(applySections)
      .catch(function () {
        return [];
      });
  }

  function updateCartCount(cartJson) {
    if (!cartJson || typeof cartJson.item_count !== 'number') return;
    document.querySelectorAll('[data-nc-cart-count]').forEach(function (el) {
      el.textContent = cartJson.item_count > 99 ? '99+' : String(cartJson.item_count);
      el.hidden = cartJson.item_count === 0;
    });
  }

  document.addEventListener('nc:cart:updated', function (event) {
    var detail = event.detail || {};
    updateCartCount(detail);
    var ids = refreshableSectionIds();
    if (!ids.length) return;
    var got = detail.sections ? applySections(detail.sections) : [];
    var missing = ids.filter(function (id) {
      return got.indexOf(id) === -1;
    });
    var notify = function () {
      if (!detail.trimmedGifts || !detail.trimmedGifts.length) return;
      document.querySelectorAll('[data-nc-cart-notice][data-nc-gifts-removed]').forEach(function (box) {
        box.textContent = box.getAttribute('data-nc-gifts-removed');
      });
    };
    if (missing.length) refreshSections(missing).then(notify);
    else notify();
  });

  // Fallback: no drawer on the page -> go to the cart page.
  document.addEventListener('nc:cart:open', function () {
    if (!document.querySelector('nc-cart-drawer')) window.location.href = routes.cart;
  });

  /* ------------------------------------------------------ AJAX product forms */
  function setLoading(button, loading) {
    if (!button) return;
    button.classList.toggle('is-loading', loading);
    if (loading) {
      button.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
    } else {
      button.removeAttribute('aria-busy');
      button.removeAttribute('aria-disabled');
    }
  }

  function formItems(form) {
    var data = new FormData(form);
    var item = { id: data.get('id'), quantity: data.get('quantity') || 1, properties: {} };
    data.forEach(function (value, key) {
      var m = key.match(/^properties\[(.+)\]$/);
      if (m && value !== '') item.properties[m[1]] = value;
    });
    if (data.get('selling_plan')) item.selling_plan = data.get('selling_plan');
    return [item];
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.matches || !form.matches('form[data-nc-ajax-cart]')) return;
    event.preventDefault();
    var button = form.querySelector('[type="submit"]');
    if (button && button.getAttribute('aria-disabled') === 'true') return;
    var errorBox = form.querySelector('[data-nc-form-error]');
    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }
    setLoading(button, true);
    cart
      .add(formItems(form))
      .then(function () {
        if (form.getAttribute('data-nc-ajax-cart') !== 'stay') cart.open();
      })
      .catch(function (error) {
        if (errorBox) {
          errorBox.textContent = error.message || strings.cartError;
          errorBox.hidden = false;
        }
      })
      .then(function () {
        setLoading(button, false);
      });
  });

  /* --------------------------------------------- cart line quantity controls */
  var pendingLines = {};

  function changeLine(line, quantity) {
    var key = line.getAttribute('data-nc-line-key');
    if (!key || pendingLines[key]) return;
    pendingLines[key] = true;
    line.classList.add('is-loading');
    line.setAttribute('aria-busy', 'true');
    // Removing a bundle line removes the gift lines added with it in the same request (CONTRACTS s2).
    var companions = quantity === 0 && line.hasAttribute('data-nc-bundle') && !line.hasAttribute('data-nc-gift') ? bundleCompanions(line) : [];
    var job;
    if (companions.length) {
      var updates = {};
      updates[key] = 0;
      companions.forEach(function (k) {
        updates[k] = 0;
      });
      job = cart.update(updates);
    } else {
      job = cart.change(key, quantity);
    }
    job
      .catch(function (error) {
        var box = line.closest('[data-nc-refresh-section]');
        var target = (box && box.querySelector('[data-nc-cart-error]')) || document.querySelector('[data-nc-cart-error]');
        if (target) {
          target.textContent = error.message || strings.cartError;
          target.hidden = false;
        }
      })
      .then(function () {
        delete pendingLines[key];
        line.classList.remove('is-loading');
        line.removeAttribute('aria-busy');
      });
  }

  document.addEventListener('click', function (event) {
    var step = event.target.closest('[data-nc-qty-step]');
    if (step) {
      var line = step.closest('[data-nc-line-key]');
      if (line) {
        event.preventDefault();
        var input = line.querySelector('[data-nc-qty-input]');
        var current = input ? parseInt(input.value, 10) || 0 : 0;
        var next = Math.max(0, current + parseInt(step.getAttribute('data-nc-qty-step'), 10));
        if (input) input.value = next;
        changeLine(line, next);
        return;
      }
    }
    var remove = event.target.closest('[data-nc-line-remove]');
    if (remove) {
      var removeLine = remove.closest('[data-nc-line-key]');
      if (removeLine) {
        event.preventDefault();
        changeLine(removeLine, 0);
        return;
      }
    }
    var opener = event.target.closest('[data-nc-cart-open]');
    if (opener && document.querySelector('nc-cart-drawer')) {
      event.preventDefault();
      cart.open();
    }
  });

  document.addEventListener('change', function (event) {
    var input = event.target.closest && event.target.closest('[data-nc-qty-input]');
    if (!input) return;
    var line = input.closest('[data-nc-line-key]');
    if (line) changeLine(line, Math.max(0, parseInt(input.value, 10) || 0));
  });

  // Enter in a cart quantity box updates that line; it never submits the surrounding cart form (whose
  // default button is the checkout button).
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing) return;
    var input = event.target.closest && event.target.closest('[data-nc-qty-input]');
    if (!input) return;
    event.preventDefault();
    var line = input.closest('[data-nc-line-key]');
    if (line && input.value !== input.defaultValue) changeLine(line, Math.max(0, parseInt(input.value, 10) || 0));
  });

  /* ------------------------------------------ auto-submit selects / filters */
  // <select data-nc-autosubmit> (sort, localization) and filter checkboxes submit their form on change.
  document.addEventListener('change', function (event) {
    var el = event.target.closest && event.target.closest('[data-nc-autosubmit]');
    if (!el || !el.form) return;
    if (el.type === 'number' || el.type === 'text') return; // submitted on Enter / blur below
    el.form.submit();
  });

  document.addEventListener(
    'blur',
    function (event) {
      var el = event.target;
      if (el && el.matches && el.matches('input[data-nc-autosubmit][type="number"]') && el.form && el.value !== el.defaultValue) {
        el.form.submit();
      }
    },
    true
  );

  /* ------------------------------------------------------ cart note (page) */
  var saveNote = debounce(function (value) {
    cart.update(null, { note: value, silent: true, sections: [] }).catch(function () {});
  }, 600);

  document.addEventListener('input', function (event) {
    var note = event.target.closest && event.target.closest('[data-nc-cart-note]');
    if (note) saveNote(note.value);
  });

  /* ----------------------------------------------- details: outside click/Esc */
  document.addEventListener('click', function (event) {
    document.querySelectorAll('details[open][data-nc-close-outside]').forEach(function (details) {
      if (!details.contains(event.target)) details.removeAttribute('open');
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('details[open][data-nc-close-outside]').forEach(function (details) {
      details.removeAttribute('open');
      var summary = details.querySelector('summary');
      if (summary) summary.focus();
    });
  });

  /* ------------------------------------------------- reveal + lazy videos */
  var revealObserver = null;
  var videoObserver = null;
  var designMode = !!(window.Shopify && window.Shopify.designMode);
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(motionQuery && motionQuery.matches);

  function reveal(el) {
    el.classList.add('is-revealed');
  }

  function initReveal(root) {
    var els = root.querySelectorAll ? root.querySelectorAll('.nc-reveal:not(.is-revealed)') : [];
    if (root.classList && root.classList.contains('nc-reveal')) els = [root].concat(Array.prototype.slice.call(els));
    if (!els.length) return;
    if (config.reveal === false || designMode || reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(els, reveal);
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              reveal(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -5% 0px', threshold: 0.01 }
      );
    }
    Array.prototype.forEach.call(els, function (el) {
      revealObserver.observe(el);
    });
  }

  function playVideo(video) {
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  // prefers-reduced-motion: reduce -> autoplay videos are never started by the theme. They keep their poster and get a
  // play control: the play circle of <nc-video-player> (assets/video-player.js shows it), otherwise the native controls
  // (sources load only when the visitor presses play: preload none).
  function holdVideo(video) {
    if (!video.paused) video.pause();
    var player = video.closest ? video.closest('nc-video-player') : null;
    if ((player && player.querySelector('.nc-video-player__button')) || video.hasAttribute('controls')) return;
    video.setAttribute('controls', '');
    video.preload = 'none';
    var lazy = video.querySelectorAll('source[data-src]');
    if (!lazy.length) return;
    Array.prototype.forEach.call(lazy, function (source) {
      source.src = source.getAttribute('data-src');
      source.removeAttribute('data-src');
    });
    video.load();
  }

  function initVideos(root) {
    var videos = root.querySelectorAll ? root.querySelectorAll('video[data-nc-autoplay]') : [];
    if (!videos.length) return;
    if (reduceMotion) Array.prototype.forEach.call(videos, holdVideo);
    if (!('IntersectionObserver' in window)) {
      if (!reduceMotion) Array.prototype.forEach.call(videos, playVideo);
      return;
    }
    if (!videoObserver) {
      videoObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            var video = entry.target;
            if (entry.isIntersecting) {
              if (reduceMotion) return; // the visitor starts it; out of view it is still paused (below)
              video.querySelectorAll('source[data-src]').forEach(function (source) {
                source.src = source.getAttribute('data-src');
                source.removeAttribute('data-src');
                video.load();
              });
              playVideo(video);
            } else if (!video.paused) {
              video.pause();
            }
          });
        },
        { rootMargin: '200px 0px', threshold: 0.01 }
      );
    }
    Array.prototype.forEach.call(videos, function (video) {
      videoObserver.observe(video);
    });
  }

  // The preference can change while the page is open (OS setting): hold the videos at once, or let the observer
  // start the visible ones again (observe() reports the current intersection).
  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener('change', function (event) {
      reduceMotion = event.matches;
      Array.prototype.forEach.call(document.querySelectorAll('video[data-nc-autoplay]'), function (video) {
        if (reduceMotion) {
          holdVideo(video);
        } else if (videoObserver) {
          videoObserver.unobserve(video);
          videoObserver.observe(video);
        }
      });
    });
  }

  /* --------------------------------------------------------- scroll to top */
  var scrollButtons = [];
  var scrollTicking = false;

  function updateScrollButtons() {
    scrollTicking = false;
    var visible = window.scrollY > Math.max(600, window.innerHeight * 0.75);
    scrollButtons.forEach(function (button) {
      button.classList.toggle('is-visible', visible);
    });
  }

  function initScrollTop(root) {
    var found = root.querySelectorAll ? root.querySelectorAll('[data-nc-scroll-top]') : [];
    Array.prototype.forEach.call(found, function (button) {
      if (scrollButtons.indexOf(button) !== -1) return;
      scrollButtons.push(button);
      button.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        var main = document.getElementById('MainContent');
        if (main) main.focus({ preventScroll: true });
      });
    });
    if (found.length) updateScrollButtons();
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollButtons.length || scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(updateScrollButtons);
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------- init */
  function init(root) {
    root = root || document;
    initReveal(root);
    initVideos(root);
    initScrollTop(root);
  }

  window.NC = Object.assign(window.NC || {}, {
    routes: routes,
    strings: strings,
    money: money,
    debounce: debounce,
    dispatch: dispatch,
    cart: cart,
    refreshSections: refreshSections,
    updateCartCount: updateCartCount,
    trapFocus: trapFocus,
    releaseFocus: releaseFocus,
    init: init
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init(document);
    });
  } else {
    init(document);
  }

  // Theme editor: re-initialise sections when they are added or changed.
  document.addEventListener('shopify:section:load', function (event) {
    init(event.target);
  });
})();
