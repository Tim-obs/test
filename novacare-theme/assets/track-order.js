/* <nc-track-order>: order-tracking page (sections/main-track-order.liquid).
   - Tabs (WAI-ARIA tabs pattern: arrow keys, Home/End) switch between the order-number request and the tracking-number form.
   - Validation messages under the fields (aria-invalid + text from data attributes).
   - Tracking number: opens the tracking site from data-tracking-url ([number] replaced) in a new tab and says so,
     with a link in case the browser blocked the new tab. The page itself never shows tracking data.
   - Order number: the native contact form posts normally (Shopify emails the request to the store). */
(function () {
  if (customElements.get('nc-track-order')) return;

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  class NcTrackOrder extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      this.tabs = Array.prototype.slice.call(this.querySelectorAll('[data-nc-track-tab]'));
      this.tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => this.select(index, false));
        tab.addEventListener('keydown', (event) => this.onTabKeydown(event, index));
      });
      this.addEventListener('submit', this.onSubmit.bind(this));
      this.addEventListener('input', (event) => {
        var field = event.target;
        if (field.hasAttribute && field.hasAttribute('data-nc-track-required') && field.getAttribute('aria-invalid') === 'true') {
          this.validate(field);
        }
      });
    }

    select(index, focus) {
      this.tabs.forEach((tab, i) => {
        var active = i === index;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
        var pane = document.getElementById(tab.getAttribute('aria-controls'));
        if (pane) pane.hidden = !active;
      });
      if (focus) this.tabs[index].focus();
    }

    onTabKeydown(event, index) {
      var last = this.tabs.length - 1;
      var next = null;
      if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
      else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = last;
      if (next === null) return;
      event.preventDefault();
      this.select(next, true);
    }

    errorFor(field) {
      var ids = (field.getAttribute('aria-describedby') || '').split(/\s+/);
      for (var i = 0; i < ids.length; i++) {
        var el = ids[i] && document.getElementById(ids[i]);
        if (el && el.classList.contains('nc-track-order__error')) return el;
      }
      return null;
    }

    validate(field) {
      var value = field.value.trim();
      var message = '';
      if (!value) message = field.getAttribute('data-nc-track-required') || '';
      else if (field.type === 'email' && !EMAIL.test(value)) message = field.getAttribute('data-nc-track-invalid') || '';
      var error = this.errorFor(field);
      if (message) {
        field.setAttribute('aria-invalid', 'true');
        if (error) {
          error.textContent = message;
          error.hidden = false;
        }
      } else {
        field.removeAttribute('aria-invalid');
        if (error) {
          error.textContent = '';
          error.hidden = true;
        }
      }
      return !message;
    }

    onSubmit(event) {
      var form = event.target;
      var fields = Array.prototype.slice.call(form.querySelectorAll('[data-nc-track-required]'));
      var invalid = fields.filter((field) => !this.validate(field));
      if (invalid.length) {
        event.preventDefault();
        invalid[0].focus();
        return;
      }

      if (form.hasAttribute('data-nc-track-number')) {
        var template = this.getAttribute('data-tracking-url') || '';
        if (template.indexOf('[number]') === -1) return;
        event.preventDefault();
        var number = form.querySelector('[name="nums"]').value.replace(/\s+/g, '');
        var url = template.replace('[number]', encodeURIComponent(number));
        window.open(url, '_blank', 'noopener');
        var opened = form.querySelector('[data-nc-track-opened]');
        if (opened) {
          var text = opened.querySelector('[data-nc-track-opened-text]');
          var link = opened.querySelector('[data-nc-track-opened-link]');
          if (text) text.textContent = opened.getAttribute('data-text') + ' ';
          if (link) link.href = url;
          opened.hidden = false;
        }
        return;
      }

      // Order-number request: let the contact form post; show the button as busy meanwhile.
      var button = form.querySelector('button[type="submit"]');
      if (button) {
        button.classList.add('is-loading');
        button.setAttribute('aria-disabled', 'true');
      }
    }
  }

  customElements.define('nc-track-order', NcTrackOrder);
})();
