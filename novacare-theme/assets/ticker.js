/*
  <nc-ticker> - continuous horizontal marquee (sections/horizontal-ticker.liquid).

  Markup:
    <nc-ticker data-speed="116" data-speed-mobile="108" data-direction="left|right" [data-pause-on-hover]>
      <div class="nc-ticker__track">            overflow hidden
        <div class="nc-ticker__strip">          flex row, animated
          <ul class="nc-ticker__list" role="list"> <li class="nc-ticker__item">...</li> ... </ul>
        </div>
      </div>
    </nc-ticker>

  The list is cloned (aria-hidden + inert) until the strip is at least twice as wide as the track; the strip then moves by
  one list width + gap per cycle (CSS keyframe driven by --nc-ticker-distance / --nc-ticker-duration), so the speed in px/s
  stays the same whatever the number of items. Speed switches below 750px. Paused while off-screen, while the tab is
  hidden and while a block is selected in the theme editor. prefers-reduced-motion: no clones, no animation.
*/
(() => {
  if (customElements.get('nc-ticker')) return;

  class NcTicker extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('.nc-ticker__track');
      this.strip = this.querySelector('.nc-ticker__strip');
      this.list = this.querySelector('.nc-ticker__list');
      if (!this.track || !this.strip || !this.list || this.connected) return;
      this.connected = true;
      this.lastKey = '';
      this.pauseReasons = new Set();

      this.mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.mqMobile = window.matchMedia('(max-width: 749px)');
      this.onMediaChange = () => this.setup(true);
      this.mqReduce.addEventListener('change', this.onMediaChange);
      this.mqMobile.addEventListener('change', this.onMediaChange);

      this.resizeObserver = new ResizeObserver(() => this.schedule());
      this.resizeObserver.observe(this.track);
      this.resizeObserver.observe(this.list);

      this.intersectionObserver = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        this.setPaused('offscreen', !entry.isIntersecting);
      });
      this.intersectionObserver.observe(this);

      this.onVisibility = () => this.setPaused('tab', document.hidden);
      document.addEventListener('visibilitychange', this.onVisibility);

      if (window.Shopify && window.Shopify.designMode) {
        this.section = this.closest('.shopify-section');
        this.onBlockSelect = (event) => {
          if (this.section && this.section.contains(event.target)) this.setPaused('editor', true);
        };
        this.onBlockDeselect = (event) => {
          if (this.section && this.section.contains(event.target)) this.setPaused('editor', false);
        };
        document.addEventListener('shopify:block:select', this.onBlockSelect);
        document.addEventListener('shopify:block:deselect', this.onBlockDeselect);
      }

      this.setup(true);
    }

    disconnectedCallback() {
      if (!this.connected) return;
      this.connected = false;
      cancelAnimationFrame(this.frame);
      this.mqReduce.removeEventListener('change', this.onMediaChange);
      this.mqMobile.removeEventListener('change', this.onMediaChange);
      this.resizeObserver.disconnect();
      this.intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', this.onVisibility);
      if (this.onBlockSelect) {
        document.removeEventListener('shopify:block:select', this.onBlockSelect);
        document.removeEventListener('shopify:block:deselect', this.onBlockDeselect);
      }
    }

    schedule() {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.setup(false));
    }

    speed() {
      const desktop = parseFloat(this.dataset.speed) || 100;
      const mobile = parseFloat(this.dataset.speedMobile) || desktop;
      return Math.max(1, this.mqMobile.matches ? mobile : desktop);
    }

    removeClones() {
      this.strip.querySelectorAll('.nc-ticker__list--clone').forEach((clone) => clone.remove());
    }

    setup(force) {
      if (this.mqReduce.matches) {
        this.removeClones();
        this.classList.remove('is-animated');
        this.lastKey = 'reduced';
        return;
      }

      const listWidth = this.list.getBoundingClientRect().width;
      const trackWidth = this.track.clientWidth;
      if (!listWidth || !trackWidth) return;
      const gap = parseFloat(getComputedStyle(this.strip).columnGap) || 0;
      const speed = this.speed();
      const key = [listWidth.toFixed(2), trackWidth, gap, speed].join('|');
      if (!force && key === this.lastKey) return;
      this.lastKey = key;

      const step = listWidth + gap;
      // enough copies to cover the track during a whole cycle, and at least twice the track width
      const needed = Math.max(2, Math.ceil((trackWidth + gap) / step) + 1, Math.ceil((trackWidth * 2) / step));
      const current = this.strip.querySelectorAll('.nc-ticker__list').length;
      if (current !== needed) {
        this.removeClones();
        const fragment = document.createDocumentFragment();
        for (let i = 1; i < needed; i += 1) {
          const clone = this.list.cloneNode(true);
          clone.classList.add('nc-ticker__list--clone');
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('inert', '');
          clone.querySelectorAll('[data-shopify-editor-block]').forEach((node) => node.removeAttribute('data-shopify-editor-block'));
          clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
          fragment.appendChild(clone);
        }
        this.strip.appendChild(fragment);
      }

      this.style.setProperty('--nc-ticker-distance', `${-step}px`);
      this.style.setProperty('--nc-ticker-duration', `${(step / speed).toFixed(3)}s`);
      this.classList.add('is-animated');
    }

    setPaused(reason, paused) {
      if (paused) this.pauseReasons.add(reason);
      else this.pauseReasons.delete(reason);
      this.classList.toggle('is-paused', this.pauseReasons.size > 0);
    }
  }

  customElements.define('nc-ticker', NcTicker);
})();
