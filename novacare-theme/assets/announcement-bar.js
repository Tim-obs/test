/* <nc-announcement data-rotate data-interval="5000"> rotates its [data-nc-announcement-slide] children.
   Pauses on hover/focus and while the bar is off screen. */
(function () {
  'use strict';
  if (customElements.get('nc-announcement')) return;

  class NcAnnouncement extends HTMLElement {
    connectedCallback() {
      this.slides = Array.prototype.slice.call(this.querySelectorAll('[data-nc-announcement-slide]'));
      this.index = Math.max(0, this.slides.findIndex(function (s) { return s.classList.contains('is-active'); }));
      this.interval = parseInt(this.getAttribute('data-interval'), 10) || 5000;
      this.paused = false;
      if (!this.hasAttribute('data-rotate') || this.slides.length < 2) return;
      this.addEventListener('mouseenter', () => { this.paused = true; });
      this.addEventListener('mouseleave', () => { this.paused = false; });
      this.addEventListener('focusin', () => { this.paused = true; });
      this.addEventListener('focusout', () => { this.paused = false; });
      if ('IntersectionObserver' in window) {
        this.observer = new IntersectionObserver((entries) => {
          this.visible = entries[0].isIntersecting;
        });
        this.observer.observe(this);
      }
      this.visible = true;
      this.timer = setInterval(() => this.next(), this.interval);
    }

    disconnectedCallback() {
      clearInterval(this.timer);
      if (this.observer) this.observer.disconnect();
    }

    show(index) {
      this.slides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle('is-active', active);
        if (active) slide.removeAttribute('aria-hidden');
        else slide.setAttribute('aria-hidden', 'true');
      });
      this.index = index;
    }

    next() {
      if (this.paused || this.editorHold || !this.visible || document.hidden) return;
      this.show((this.index + 1) % this.slides.length);
    }
  }

  customElements.define('nc-announcement', NcAnnouncement);

  document.addEventListener('shopify:block:select', function (event) {
    const slide = event.target.closest && event.target.closest('[data-nc-announcement-slide]');
    const bar = slide && slide.closest('nc-announcement');
    if (bar && bar.slides) {
      bar.show(bar.slides.indexOf(slide));
      bar.editorHold = true; // stays on the selected message until deselected (hover/focus changes do not resume)
    }
  });
  document.addEventListener('shopify:block:deselect', function (event) {
    const bar = event.target.closest && event.target.closest('nc-announcement');
    if (bar) bar.editorHold = false;
  });
})();
