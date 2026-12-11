/* <nc-cart-drawer>: opens on 'nc:cart:open', closes on [data-nc-cart-close] / Escape / overlay click.
   Its content is refreshed by global.js (data-nc-refresh-section) after every cart change. */
(function () {
  'use strict';
  if (customElements.get('nc-cart-drawer')) return;

  class NcCartDrawer extends HTMLElement {
    connectedCallback() {
      this.panel = this.querySelector('.nc-cart-drawer__panel');
      this.onOpen = () => this.open();
      this.onRefreshed = () => {
        if (this.classList.contains('is-open') && window.NC) NC.trapFocus(this.panel, this.focusTarget());
      };
      document.addEventListener('nc:cart:open', this.onOpen);
      document.addEventListener('nc:sections:refreshed', this.onRefreshed);
      this.addEventListener('click', (event) => {
        if (event.target.closest('[data-nc-cart-close]')) {
          event.preventDefault();
          this.close();
        }
      });
      this.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.classList.contains('is-open')) this.close();
      });
    }

    disconnectedCallback() {
      document.removeEventListener('nc:cart:open', this.onOpen);
      document.removeEventListener('nc:sections:refreshed', this.onRefreshed);
    }

    focusTarget() {
      return this.querySelector('.nc-cart-drawer__close') || this.panel;
    }

    open() {
      if (this.classList.contains('is-open')) return;
      this.opener = document.activeElement;
      this.classList.add('is-open');
      document.body.classList.add('nc-scroll-lock');
      this.panel.addEventListener(
        'transitionend',
        () => {
          if (window.NC) NC.trapFocus(this.panel, this.focusTarget());
        },
        { once: true }
      );
      // Fallback when transitions are disabled.
      setTimeout(() => {
        if (this.classList.contains('is-open') && !this.panel.contains(document.activeElement) && window.NC) {
          NC.trapFocus(this.panel, this.focusTarget());
        }
      }, 400);
    }

    close() {
      if (!this.classList.contains('is-open')) return;
      this.classList.remove('is-open');
      document.body.classList.remove('nc-scroll-lock');
      if (window.NC) NC.releaseFocus();
      if (this.opener && typeof this.opener.focus === 'function') this.opener.focus({ preventScroll: true });
    }
  }

  customElements.define('nc-cart-drawer', NcCartDrawer);
})();
