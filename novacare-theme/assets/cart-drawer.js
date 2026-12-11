/* <nc-cart-drawer> (sections/cart-drawer.liquid)
   - opens on 'nc:cart:open' (global.js dispatches it for [data-nc-cart-open] links and after an add to cart);
   - closes on [data-nc-cart-close] (close button, overlay), Escape, or when another page section asks;
   - focus is trapped in the panel while open (NC.trapFocus) and returned to the opener on close;
   - its content is re-rendered by global.js (data-nc-refresh-section) after every cart change: focus then goes back
     to the same control of the same line (quantity buttons, input, remove), or to the close button;
   - theme editor: selecting or re-rendering the section shows the drawer without taking focus; deselect hides it. */
(function () {
  'use strict';
  if (customElements.get('nc-cart-drawer')) return;

  var CONTROL_SELECTORS = {
    inc: '[data-nc-qty-step="1"]',
    dec: '[data-nc-qty-step="-1"]',
    input: '[data-nc-qty-input]',
    remove: '[data-nc-line-remove]'
  };

  function cssEscape(value) {
    return window.CSS && CSS.escape ? CSS.escape(value) : String(value).replace(/["\\]/g, '\\$&');
  }

  class NcCartDrawer extends HTMLElement {
    connectedCallback() {
      this.panel = this.querySelector('.nc-cart-drawer__panel');
      this.lastFocus = null;
      this.onOpen = () => this.open();
      this.onRefreshed = () => {
        if (this.classList.contains('is-open')) this.restoreFocus();
      };
      this.onClick = (event) => {
        if (event.target.closest('[data-nc-cart-close]')) {
          event.preventDefault();
          this.close();
        }
      };
      this.onKeydown = (event) => {
        if (event.key === 'Escape' && this.classList.contains('is-open')) {
          event.stopPropagation();
          this.close();
          return;
        }
        // Enter in a quantity field updates the line; it must not submit the drawer form, whose default button is
        // "Check out" (implicit submission would send the shopper to checkout).
        var field = event.target;
        if (event.key === 'Enter' && !event.defaultPrevented && !event.isComposing && field.matches && field.matches(CONTROL_SELECTORS.input)) {
          event.preventDefault();
          if (field.value !== field.defaultValue) field.dispatchEvent(new Event('change', { bubbles: true }));
        }
      };
      this.onFocusIn = (event) => {
        this.lastFocus = this.describe(event.target);
      };
      document.addEventListener('nc:cart:open', this.onOpen);
      document.addEventListener('nc:sections:refreshed', this.onRefreshed);
      this.addEventListener('click', this.onClick);
      this.addEventListener('keydown', this.onKeydown);
      this.addEventListener('focusin', this.onFocusIn);
    }

    disconnectedCallback() {
      document.removeEventListener('nc:cart:open', this.onOpen);
      document.removeEventListener('nc:sections:refreshed', this.onRefreshed);
      if (this.classList.contains('is-open')) document.body.classList.remove('nc-scroll-lock');
    }

    focusTarget() {
      return this.querySelector('.nc-cart-drawer__close') || this.panel;
    }

    /* Remember which control has focus in a form that survives a re-render (line key + control type). */
    describe(el) {
      var line = el.closest('[data-nc-line-key]');
      if (!line) return el.id ? { id: el.id } : null;
      var role = null;
      Object.keys(CONTROL_SELECTORS).forEach(function (key) {
        if (!role && el.matches(CONTROL_SELECTORS[key])) role = key;
      });
      var lines = Array.prototype.slice.call(this.querySelectorAll('[data-nc-line-key]'));
      return { key: line.getAttribute('data-nc-line-key'), role: role, index: lines.indexOf(line) };
    }

    restoreFocus() {
      if (!window.NC) return;
      var active = document.activeElement;
      if (active && active !== document.body && this.panel.contains(active)) {
        NC.trapFocus(this.panel, active);
        return;
      }
      var target = null;
      var info = this.lastFocus;
      if (info && info.key) {
        var line =
          this.querySelector('[data-nc-line-key="' + cssEscape(info.key) + '"]') ||
          this.querySelectorAll('[data-nc-line-key]')[info.index] ||
          null;
        if (line) target = line.querySelector(CONTROL_SELECTORS[info.role] || CONTROL_SELECTORS.remove);
      } else if (info && info.id) {
        target = this.querySelector('#' + cssEscape(info.id));
      }
      NC.trapFocus(this.panel, target || this.focusTarget());
    }

    /* options.preview (theme editor select / re-render): show the drawer but leave focus where it is, so typing in the
       editor sidebar is never interrupted. The trap starts with the first cart change made in the preview. */
    open(options) {
      if (this.classList.contains('is-open')) return;
      var preview = !!(options && options.preview);
      this.opener = preview ? null : document.activeElement;
      this.classList.add('is-open');
      document.body.classList.add('nc-scroll-lock');
      if (preview) return;
      var trapped = false;
      var trap = () => {
        if (trapped || !this.classList.contains('is-open') || !window.NC) return;
        trapped = true;
        // A shopper who already clicked or typed inside the panel during the slide-in keeps that focus.
        var active = document.activeElement;
        NC.trapFocus(this.panel, active && active !== document.body && this.panel.contains(active) ? active : this.focusTarget());
      };
      this.panel.addEventListener(
        'transitionend',
        (event) => {
          if (event.target === this.panel) trap();
        },
        { once: true }
      );
      // Fallback when transitions are disabled (reduced motion) or the event does not fire.
      setTimeout(trap, 400);
    }

    close(options) {
      if (!this.classList.contains('is-open')) return;
      this.classList.remove('is-open');
      document.body.classList.remove('nc-scroll-lock');
      if (window.NC) NC.releaseFocus();
      if (options && options.preview) return;
      if (this.opener && typeof this.opener.focus === 'function' && document.contains(this.opener)) {
        this.opener.focus({ preventScroll: true });
      }
    }
  }

  customElements.define('nc-cart-drawer', NcCartDrawer);

  /* Theme editor: show the drawer while its section is selected or being edited (without taking focus). */
  function editorDrawer(event) {
    return event.target && event.target.querySelector ? event.target.querySelector('nc-cart-drawer') : null;
  }
  document.addEventListener('shopify:section:select', function (event) {
    var drawer = editorDrawer(event);
    if (drawer) drawer.open({ preview: true });
  });
  document.addEventListener('shopify:section:load', function (event) {
    var drawer = editorDrawer(event);
    if (drawer) drawer.open({ preview: true });
  });
  document.addEventListener('shopify:section:deselect', function (event) {
    var drawer = editorDrawer(event);
    if (drawer) drawer.close({ preview: true });
  });
})();
