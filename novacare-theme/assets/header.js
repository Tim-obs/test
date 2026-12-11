/* Header behaviour (original code): sticky modes, mobile menu drawer, search modal.
   - <nc-sticky-header data-sticky="none|on-scroll-up|always"> : "on-scroll-up" lets the header scroll away while the
     visitor scrolls down and slides it back in (sticky at the top) as soon as they scroll up.
   - <nc-menu-drawer> : <details> based drawer with focus trap, Escape, overlay click and aria-expanded.
   - details[data-nc-search-modal] : search modal with focus trap; Escape closes it (predictive results first). */
(function () {
  'use strict';

  function lockScroll(lock) {
    document.body.classList.toggle('nc-scroll-lock', lock);
  }

  function headerSection(el) {
    return el.closest('.shopify-section') || el.closest('.nc-header-section');
  }

  /* ---------------------------------------------------------------- sticky header */
  if (!customElements.get('nc-sticky-header')) {
    class NcStickyHeader extends HTMLElement {
      connectedCallback() {
        this.mode = this.getAttribute('data-sticky');
        this.section = headerSection(this);
        if (this.mode !== 'on-scroll-up' || !this.section) return;
        this.section.classList.add('nc-header--scroll-up');
        this.lastY = window.scrollY;
        this.onScroll = this.onScroll.bind(this);
        this.measure = this.measure.bind(this);
        this.measure();
        window.addEventListener('scroll', this.onScroll, { passive: true });
        window.addEventListener('resize', this.measure, { passive: true });
        if (window.ResizeObserver) {
          this.observer = new ResizeObserver(this.measure);
          this.observer.observe(this);
        }
      }

      disconnectedCallback() {
        if (this.onScroll) window.removeEventListener('scroll', this.onScroll);
        if (this.measure) window.removeEventListener('resize', this.measure);
        if (this.observer) this.observer.disconnect();
        if (this.section) this.section.classList.remove('nc-header--scroll-up', 'is-shown', 'is-animated');
      }

      measure() {
        this.height = this.offsetHeight;
        this.section.style.setProperty('--nc-header-sticky-height', this.height + 'px');
      }

      /* Document offset where the header sits when it is not stuck (below the announcement bar, if any). */
      naturalTop() {
        const prev = this.section.previousElementSibling;
        if (!prev) return 0;
        return prev.getBoundingClientRect().bottom + window.scrollY;
      }

      onScroll() {
        if (this.ticking) return;
        this.ticking = true;
        requestAnimationFrame(() => {
          this.ticking = false;
          if (this.section.classList.contains('is-overlay-open')) {
            this.lastY = window.scrollY;
            return;
          }
          const y = Math.max(window.scrollY, 0);
          const top = this.naturalTop();
          const delta = y - this.lastY;
          if (y <= top) {
            this.section.classList.remove('is-shown', 'is-animated');
          } else if (delta < -2) {
            if (!this.section.classList.contains('is-shown')) {
              this.section.classList.toggle('is-animated', y > top + this.height);
              this.section.classList.add('is-shown');
            }
          } else if (delta > 2 && this.section.classList.contains('is-shown')) {
            this.section.classList.add('is-animated');
            this.section.classList.remove('is-shown');
          }
          this.lastY = y;
        });
      }
    }
    customElements.define('nc-sticky-header', NcStickyHeader);
  }

  /* ---------------------------------------------------------------- menu drawer */
  if (!customElements.get('nc-menu-drawer')) {
    class NcMenuDrawer extends HTMLElement {
      connectedCallback() {
        this.details = this.querySelector('details');
        this.summary = this.details.querySelector('summary');
        this.panel = this.details.querySelector('.nc-menu-drawer');
        this.section = headerSection(this);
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
          if (event.key !== 'Escape' || !this.details.classList.contains('is-open')) return;
          event.stopPropagation();
          const nested = this.panel.querySelector('details[open]');
          if (nested) {
            nested.removeAttribute('open');
            const nestedSummary = nested.querySelector('summary');
            if (nestedSummary) nestedSummary.focus();
            return;
          }
          this.close();
        });
        // The drawer closes once the inline menu takes over (section setting "Show the full menu from screen width").
        const desktopFrom = parseInt(this.dataset.desktopFrom, 10) || 990;
        this.mq = window.matchMedia(`(min-width: ${desktopFrom}px)`);
        this.onMq = () => {
          if (this.mq.matches) this.close(true);
        };
        if (this.mq.addEventListener) this.mq.addEventListener('change', this.onMq);
      }

      disconnectedCallback() {
        if (this.mq && this.mq.removeEventListener) this.mq.removeEventListener('change', this.onMq);
        if (this.details && this.details.classList.contains('is-open')) {
          lockScroll(false);
          if (window.NC && NC.releaseFocus) NC.releaseFocus();
        }
      }

      open() {
        clearTimeout(this.closeTimer);
        this.details.setAttribute('open', '');
        this.summary.setAttribute('aria-expanded', 'true');
        if (this.section) this.section.classList.add('is-overlay-open');
        requestAnimationFrame(() => {
          this.details.classList.add('is-open');
          lockScroll(true);
          if (window.NC && NC.trapFocus) NC.trapFocus(this.panel, this.panel.querySelector('.nc-menu-drawer__close'));
        });
      }

      close(immediate) {
        if (!this.details.hasAttribute('open')) return;
        this.details.classList.remove('is-open');
        this.summary.setAttribute('aria-expanded', 'false');
        lockScroll(false);
        if (window.NC && NC.releaseFocus) NC.releaseFocus();
        const done = () => {
          this.details.removeAttribute('open');
          this.panel.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open'));
          if (this.section) this.section.classList.remove('is-overlay-open');
        };
        if (immediate) {
          done();
          return;
        }
        this.closeTimer = setTimeout(done, 300);
        this.summary.focus({ preventScroll: true });
      }
    }
    customElements.define('nc-menu-drawer', NcMenuDrawer);
  }

  /* ---------------------------------------------------------------- search modal */
  function searchParts(details) {
    return {
      summary: details.querySelector('summary'),
      modal: details.querySelector('.nc-search-modal'),
      input: details.querySelector('input[type="search"]'),
      section: headerSection(details)
    };
  }

  function openSearch(details) {
    const parts = searchParts(details);
    details.setAttribute('open', '');
    if (parts.summary) parts.summary.setAttribute('aria-expanded', 'true');
    if (parts.section) parts.section.classList.add('is-overlay-open');
    lockScroll(true);
    if (window.NC && NC.trapFocus) NC.trapFocus(parts.modal, parts.input);
    else if (parts.input) parts.input.focus();
    if (parts.input) {
      requestAnimationFrame(() => {
        const len = parts.input.value.length;
        try {
          parts.input.setSelectionRange(len, len);
        } catch (e) {
          /* type=search may not support selection in every browser */
        }
      });
    }
    details.dispatchEvent(new CustomEvent('nc:search:open', { bubbles: true }));
  }

  function closeSearch(details, restoreFocus) {
    if (!details.hasAttribute('open')) return;
    const parts = searchParts(details);
    details.removeAttribute('open');
    if (parts.summary) parts.summary.setAttribute('aria-expanded', 'false');
    if (parts.section) parts.section.classList.remove('is-overlay-open');
    lockScroll(false);
    if (window.NC && NC.releaseFocus) NC.releaseFocus();
    details.dispatchEvent(new CustomEvent('nc:search:close', { bubbles: true }));
    if (restoreFocus !== false && parts.summary) parts.summary.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (event) {
    const summary = event.target.closest('details[data-nc-search-modal] > summary');
    if (summary) {
      event.preventDefault();
      const details = summary.parentElement;
      if (details.hasAttribute('open')) closeSearch(details);
      else openSearch(details);
      return;
    }
    const closer = event.target.closest('[data-nc-search-close]');
    if (closer) {
      const details = closer.closest('details[data-nc-search-modal]');
      if (details) closeSearch(details);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const details = document.querySelector('details[data-nc-search-modal][open]');
    if (!details) return;
    event.preventDefault();
    closeSearch(details);
  });

  /* Mark the search toggles as collapsed once the DOM is ready (the summary is a button-like disclosure). */
  function initSearchToggles(root) {
    root.querySelectorAll('details[data-nc-search-modal] > summary').forEach((summary) => {
      summary.setAttribute('aria-expanded', summary.parentElement.hasAttribute('open') ? 'true' : 'false');
      summary.setAttribute('aria-haspopup', 'dialog');
    });
  }

  /* Desktop dropdowns: close when keyboard focus moves on past them (an open panel would cover the next items).
     Outside clicks and Escape are handled by global.js (data-nc-close-outside). */
  document.addEventListener('focusout', function (event) {
    const dropdown = event.target.closest && event.target.closest('details.nc-header__dropdown[open]');
    const next = event.relatedTarget;
    if (!dropdown || !next || dropdown.contains(next)) return;
    dropdown.removeAttribute('open');
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initSearchToggles(document));
  } else {
    initSearchToggles(document);
  }

  document.addEventListener('shopify:section:load', (event) => initSearchToggles(event.target));
})();
