/* Header behaviour: sticky-on-scroll-up, mobile menu drawer, search modal (localization selects auto-submit via global.js). */
(function () {
  'use strict';

  /* <nc-sticky-header data-sticky="none|on-scroll-up|always"> */
  if (!customElements.get('nc-sticky-header')) {
    class NcStickyHeader extends HTMLElement {
      connectedCallback() {
        this.mode = this.getAttribute('data-sticky');
        this.section = this.closest('.shopify-section') || this.parentElement;
        if (this.mode !== 'on-scroll-up' || !this.section) return;
        this.lastY = window.scrollY;
        this.onScroll = this.onScroll.bind(this);
        window.addEventListener('scroll', this.onScroll, { passive: true });
      }

      disconnectedCallback() {
        if (this.onScroll) window.removeEventListener('scroll', this.onScroll);
      }

      onScroll() {
        if (this.ticking) return;
        this.ticking = true;
        requestAnimationFrame(() => {
          this.ticking = false;
          const y = window.scrollY;
          const offset = this.section.offsetTop + this.offsetHeight;
          const menuOpen = this.querySelector('details[open]');
          if (menuOpen) {
            this.lastY = y;
            return;
          }
          if (y > this.lastY && y > offset) {
            this.section.classList.add('is-hidden');
            this.section.classList.remove('is-shown');
          } else if (y < this.lastY) {
            this.section.classList.remove('is-hidden');
            if (y > offset) this.section.classList.add('is-shown');
            else this.section.classList.remove('is-shown');
          }
          this.lastY = y;
        });
      }
    }
    customElements.define('nc-sticky-header', NcStickyHeader);
  }

  /* <nc-menu-drawer><details> <summary/> <div.nc-menu-drawer/> <div.overlay/> </details></nc-menu-drawer> */
  if (!customElements.get('nc-menu-drawer')) {
    class NcMenuDrawer extends HTMLElement {
      connectedCallback() {
        this.details = this.querySelector('details');
        this.summary = this.details.querySelector('summary');
        this.panel = this.details.querySelector('.nc-menu-drawer');
        this.summary.setAttribute('aria-expanded', 'false');
        this.summary.addEventListener('click', (event) => {
          event.preventDefault();
          if (this.details.classList.contains('is-open')) this.close();
          else this.open();
        });
        this.querySelectorAll('[data-nc-drawer-close]').forEach((el) => {
          el.addEventListener('click', () => this.close());
        });
        this.addEventListener('keydown', (event) => {
          if (event.key === 'Escape' && this.details.classList.contains('is-open')) {
            event.stopPropagation();
            this.close();
          }
        });
        this.mq = window.matchMedia('(min-width: 990px)');
        this.mq.addEventListener('change', () => {
          if (this.mq.matches) this.close(true);
        });
      }

      open() {
        this.details.setAttribute('open', '');
        this.summary.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => {
          this.details.classList.add('is-open');
          document.body.classList.add('nc-scroll-lock');
          if (window.NC && NC.trapFocus) NC.trapFocus(this.panel, this.panel.querySelector('[data-nc-drawer-close]'));
        });
      }

      close(immediate) {
        if (!this.details.hasAttribute('open')) return;
        this.details.classList.remove('is-open');
        this.summary.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nc-scroll-lock');
        if (window.NC && NC.releaseFocus) NC.releaseFocus();
        const done = () => {
          this.details.removeAttribute('open');
        };
        if (immediate) done();
        else setTimeout(done, 220);
        if (!immediate) this.summary.focus({ preventScroll: true });
      }
    }
    customElements.define('nc-menu-drawer', NcMenuDrawer);
  }

  /* Search modal: focus the input when opened; close buttons */
  document.addEventListener(
    'toggle',
    function (event) {
      const details = event.target;
      if (!details.matches || !details.matches('details[data-nc-search-modal]')) return;
      const summary = details.querySelector('summary');
      if (summary) summary.setAttribute('aria-expanded', details.open ? 'true' : 'false');
      if (details.open) {
        const input = details.querySelector('input[type="search"]');
        if (input) {
          input.focus();
          const len = input.value.length;
          input.setSelectionRange(len, len);
        }
      }
    },
    true
  );

  document.addEventListener('click', function (event) {
    const closer = event.target.closest('[data-nc-details-close]');
    if (!closer) return;
    const details = closer.closest('details');
    if (details) {
      details.removeAttribute('open');
      const summary = details.querySelector('summary');
      if (summary) summary.focus({ preventScroll: true });
    }
  });

})();
