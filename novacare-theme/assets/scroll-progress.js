/*
  <nc-scroll-progress>: reading progress bar (sections/page-scroll-progress.liquid).
  progress = scrollY / (document height - window height), clamped to 0..1, written as the fill's width on the next
  animation frame (passive scroll listener). Also recalculated when the window or the page height changes
  (images loading, accordions opening).
*/
if (!customElements.get('nc-scroll-progress')) {
  class NcScrollProgress extends HTMLElement {
    connectedCallback() {
      this.fill = this.querySelector('[data-nc-progress-fill]');
      this.label = this.querySelector('[data-nc-progress-label]');
      if (!this.fill) return;
      this.frame = 0;
      this.schedule = this.schedule.bind(this);
      window.addEventListener('scroll', this.schedule, { passive: true });
      window.addEventListener('resize', this.schedule, { passive: true });
      if ('ResizeObserver' in window) {
        this.observer = new ResizeObserver(this.schedule);
        this.observer.observe(document.documentElement);
      }
      this.update();
    }

    disconnectedCallback() {
      window.removeEventListener('scroll', this.schedule);
      window.removeEventListener('resize', this.schedule);
      if (this.observer) this.observer.disconnect();
      if (this.frame) window.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }

    schedule() {
      if (this.frame) return;
      this.frame = window.requestAnimationFrame(() => {
        this.frame = 0;
        this.update();
      });
    }

    update() {
      const root = document.documentElement;
      const scrollable = Math.max(root.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0;
      const percent = Math.round(progress * 1000) / 10;
      this.fill.style.width = `${percent}%`;
      if (this.label) this.label.textContent = `${Math.round(progress * 100)}%`;
    }
  }

  customElements.define('nc-scroll-progress', NcScrollProgress);
}
