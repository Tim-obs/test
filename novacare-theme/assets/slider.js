/*
  <nc-slider> - carousel custom element (image-slider, testimonials, featured-blog). Original code, no dependencies.

  Transform mode (default): .nc-slider__viewport > .nc-slider__track > .nc-slider__slide
  - Layout is pure CSS (component-slider.css): slides per view / gap / peek come from --nc-per-d|m, --nc-gap-d|m, --nc-peek-m.
  - Moves one slide per step with translate3d (400ms cubic-bezier(0.25, 1, 0.5, 1)).
  - data-loop="true": endless strip (clones on both ends); otherwise it stops when the last slide is fully visible.
  - data-autoplay="<seconds>" (0 = off): pauses on hover, focus, hidden tab, when off screen and with reduced motion.
  - data-adaptive-height="true": below 750px the viewport height follows the visible slide(s) (0.2s transition).
  - Mouse drag / touch swipe (threshold 1/5 slide or a fast flick), Left / Right keys while focus is inside.
  - Arrows [data-nc-slider-prev] / [data-nc-slider-next], dots [data-nc-slider-dot="<index>"] (rendered in Liquid).
  - Slides out of view are inert; their videos are paused. .nc-reveal items inside are revealed together when the
    slider scrolls into view (slides hidden in the track would otherwise never be revealed).

  Scroll mode (data-mode="scroll", featured-blog below 990px): the track is a native scroll-snap list; prev / next
  buttons scroll by one item, [data-nc-slider-current] / [data-nc-slider-total] show "1/4", buttons get disabled at
  the ends.
*/
(function () {
  'use strict';

  if (customElements.get('nc-slider')) return;

  const EASING = 'cubic-bezier(0.25, 1, 0.5, 1)';
  const DURATION = 400;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileQuery = window.matchMedia('(max-width: 749px)');

  function mod(value, length) {
    return ((value % length) + length) % length;
  }

  class NcSlider extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      if (this.getAttribute('data-mode') === 'scroll') this.setupScroll();
      else this.setupTransform();
    }

    disconnectedCallback() {
      if (this.resizeObserver) this.resizeObserver.disconnect();
      if (this.revealObserver) this.revealObserver.disconnect();
      if (this.visibilityObserver) this.visibilityObserver.disconnect();
      this.stopAutoplay();
      if (this.onVisibilityChange) document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }

    /* =============================================================== transform mode */
    setupTransform() {
      this.viewport = this.querySelector('.nc-slider__viewport');
      this.track = this.querySelector('.nc-slider__track');
      if (!this.viewport || !this.track) return;
      this.slides = Array.from(this.track.children).filter((el) => el.classList.contains('nc-slider__slide'));
      this.count = this.slides.length;
      if (!this.count) return;

      this.prevButtons = Array.from(this.querySelectorAll('[data-nc-slider-prev]'));
      this.nextButtons = Array.from(this.querySelectorAll('[data-nc-slider-next]'));
      this.dots = Array.from(this.querySelectorAll('[data-nc-slider-dot]'));
      this.loopWanted = this.getAttribute('data-loop') === 'true';
      this.adaptive = this.getAttribute('data-adaptive-height') === 'true';
      this.autoplayDelay = (parseFloat(this.getAttribute('data-autoplay')) || 0) * 1000;
      this.index = 0;
      this.clones = [];
      this.cloneCount = 0;
      this.looping = false;
      this.pauseReasons = new Set();

      this.prevButtons.forEach((button) => button.addEventListener('click', () => this.prev()));
      this.nextButtons.forEach((button) => button.addEventListener('click', () => this.next()));
      this.dots.forEach((dot) =>
        dot.addEventListener('click', () => this.goTo(parseInt(dot.getAttribute('data-nc-slider-dot'), 10) || 0))
      );

      this.track.addEventListener('transitionend', (event) => {
        if (event.target === this.track && event.propertyName === 'transform') this.afterMove();
      });

      this.addEventListener('keydown', (event) => {
        if (event.target.closest('input, textarea, select, [contenteditable]')) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          this.prev();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          this.next();
        }
      });

      this.setupDrag();
      this.measure(true);

      this.resizeObserver = new ResizeObserver(() => this.measure(false));
      this.resizeObserver.observe(this.viewport);
      this.slides.forEach((slide) => this.resizeObserver.observe(slide));

      this.setupReveal();
      this.setupAutoplay();
      this.classList.add('is-ready');
    }

    perView() {
      const value = parseFloat(getComputedStyle(this).getPropertyValue('--nc-per'));
      return value > 0 ? value : 1;
    }

    measure(initial) {
      const perView = this.perView();
      const shouldLoop = this.loopWanted && this.count > perView;
      const neededClones = shouldLoop ? Math.min(this.count, Math.ceil(perView) + 1) : 0;
      const rebuild = initial || shouldLoop !== this.looping || neededClones !== this.cloneCount;
      if (rebuild) {
        const current = this.looping ? mod(this.index, this.count) : this.index;
        this.moving = false;
        this.buildClones(shouldLoop ? neededClones : 0);
        this.looping = shouldLoop;
        this.index = current;
      }
      const first = this.track.children[0];
      const second = this.track.children[1];
      // Sub-pixel step (offsetLeft is rounded and the error would add up over the clones).
      const step = second
        ? second.getBoundingClientRect().left - first.getBoundingClientRect().left
        : first.getBoundingClientRect().width;
      const changed = rebuild || step !== this.step || perView !== this.perViewValue;
      this.step = step;
      this.perViewValue = perView;
      this.maxIndex = this.looping ? Infinity : Math.max(0, Math.ceil(this.count - perView));
      if (!this.looping) this.index = Math.min(Math.max(this.index, 0), this.maxIndex);
      // Never restart the transform while a move animates (adaptive height resizes the viewport mid-move).
      if (changed) this.applyTransform(false);
      this.update();
    }

    buildClones(amount) {
      this.clones.forEach((clone) => clone.remove());
      this.clones = [];
      this.cloneCount = amount;
      if (!amount) return;
      const makeClone = (slide) => {
        const clone = slide.cloneNode(true);
        clone.classList.add('is-clone');
        clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        clone.querySelectorAll('video[data-nc-autoplay]').forEach((video) => video.removeAttribute('data-nc-autoplay'));
        clone.setAttribute('aria-hidden', 'true');
        clone.setAttribute('inert', '');
        this.clones.push(clone);
        return clone;
      };
      const before = this.slides.slice(this.count - amount).map(makeClone);
      const after = this.slides.slice(0, amount).map(makeClone);
      before.reverse().forEach((clone) => this.track.insertBefore(clone, this.track.firstChild));
      after.forEach((clone) => this.track.appendChild(clone));
    }

    position() {
      return this.looping ? this.index + this.cloneCount : this.index;
    }

    applyTransform(animate) {
      const x = -this.position() * this.step;
      this.track.style.transition = animate ? `transform ${DURATION}ms ${EASING}` : 'none';
      this.track.style.transform = `translate3d(${x}px, 0, 0)`;
      if (animate) {
        this.moving = true;
        clearTimeout(this.moveTimer);
        this.moveTimer = setTimeout(() => this.afterMove(), DURATION + 80);
      }
    }

    afterMove() {
      clearTimeout(this.moveTimer);
      if (!this.moving) return;
      this.moving = false;
      if (this.looping && (this.index < 0 || this.index >= this.count)) {
        this.index = mod(this.index, this.count);
        this.applyTransform(false);
        this.update();
      }
    }

    goTo(target, animate) {
      if (this.moving && this.looping) {
        // Finish the running move instantly so the clone jump never shows.
        this.moving = true;
        this.afterMove();
      }
      let index = target;
      if (!this.looping) index = Math.min(Math.max(index, 0), this.maxIndex);
      if (index === this.index && !this.dragOffset) {
        this.applyTransform(false);
        return;
      }
      this.index = index;
      this.applyTransform(animate !== false);
      this.update();
    }

    prev() {
      this.goTo(this.index - 1);
    }

    next() {
      if (!this.looping && this.index >= this.maxIndex) return;
      this.goTo(this.index + 1);
    }

    visibleIndexes() {
      const list = [];
      const amount = Math.ceil(this.perViewValue || 1);
      for (let i = 0; i < amount; i += 1) {
        const index = this.index + i;
        if (this.looping) list.push(mod(index, this.count));
        else if (index < this.count) list.push(index);
      }
      return list;
    }

    update() {
      const visible = this.visibleIndexes();
      const pages = this.looping ? this.count : this.maxIndex + 1;
      const current = this.looping ? mod(this.index, this.count) : this.index;

      this.prevButtons.forEach((button) => {
        button.disabled = !this.looping && this.index <= 0;
      });
      this.nextButtons.forEach((button) => {
        button.disabled = !this.looping && this.index >= this.maxIndex;
      });
      this.dots.forEach((dot) => {
        const index = parseInt(dot.getAttribute('data-nc-slider-dot'), 10) || 0;
        dot.hidden = index >= pages;
        if (index === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      this.classList.toggle('is-single', pages <= 1);

      this.slides.forEach((slide, index) => {
        const isVisible = visible.indexOf(index) !== -1;
        if (isVisible) {
          slide.removeAttribute('inert');
          slide.removeAttribute('aria-hidden');
        } else {
          slide.setAttribute('inert', '');
          slide.setAttribute('aria-hidden', 'true');
          slide.querySelectorAll('video').forEach((video) => {
            if (!video.paused) video.pause();
          });
        }
      });

      this.updateHeight(visible);
    }

    updateHeight(visible) {
      if (!this.adaptive || !mobileQuery.matches) {
        if (this.viewport.style.height) this.viewport.style.height = '';
        return;
      }
      const indexes = visible || this.visibleIndexes();
      let height = 0;
      indexes.forEach((index) => {
        height = Math.max(height, this.slides[index].getBoundingClientRect().height);
      });
      if (height) this.viewport.style.height = `${height}px`;
    }

    /* -------------------------------------------------------------- drag / swipe */
    setupDrag() {
      const viewport = this.viewport;
      viewport.addEventListener('dragstart', (event) => event.preventDefault());
      viewport.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (!this.looping && this.maxIndex === 0) return;
        // the click-to-play overlay of a video slide covers the whole slide: swiping must still work from it
        if (event.target.closest('button:not(.nc-video-player__button), input, select, textarea, video[controls]')) return;
        this.drag = { x: event.clientX, y: event.clientY, time: performance.now(), id: event.pointerId, active: false };
      });
      viewport.addEventListener('pointermove', (event) => {
        const drag = this.drag;
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.active) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          if (Math.abs(dy) >= Math.abs(dx)) {
            this.drag = null;
            return;
          }
          drag.active = true;
          if (this.moving) {
            this.moving = true;
            this.afterMove();
          }
          drag.base = -this.position() * this.step;
          try {
            viewport.setPointerCapture(event.pointerId);
          } catch (error) {
            /* ignore */
          }
          this.classList.add('is-dragging');
          this.track.style.transition = 'none';
        }
        let offset = dx;
        if (!this.looping) {
          const min = -this.maxIndex * this.step;
          const next = drag.base + dx;
          if (next > 0 || next < min) offset = dx * 0.35;
        }
        this.dragOffset = offset;
        this.track.style.transform = `translate3d(${drag.base + offset}px, 0, 0)`;
      });
      const end = (event) => {
        const drag = this.drag;
        if (!drag || event.pointerId !== drag.id) return;
        this.drag = null;
        if (!drag.active) return;
        this.classList.remove('is-dragging');
        const dx = event.clientX - drag.x;
        const elapsed = Math.max(1, performance.now() - drag.time);
        const flick = Math.abs(dx) / elapsed > 0.5 && Math.abs(dx) > 20;
        let move = 0;
        if (Math.abs(dx) > this.step / 5 || flick) move = dx < 0 ? 1 : -1;
        const steps = Math.round(-dx / this.step);
        if (Math.abs(steps) > 1) move = steps;
        this.suppressClick = true;
        setTimeout(() => {
          this.suppressClick = false;
        }, 0);
        this.dragOffset = 0;
        const target = this.index + move;
        if (move === 0 || (!this.looping && (target < 0 || target > this.maxIndex))) {
          this.index = this.looping ? this.index : Math.min(Math.max(target, 0), this.maxIndex);
          this.applyTransform(true);
          this.update();
        } else {
          this.goTo(target);
        }
      };
      viewport.addEventListener('pointerup', end);
      viewport.addEventListener('pointercancel', end);
      viewport.addEventListener(
        'click',
        (event) => {
          if (this.suppressClick) {
            event.preventDefault();
            event.stopPropagation();
          }
        },
        true
      );
    }

    /* -------------------------------------------------------------- reveal */
    setupReveal() {
      if (!this.track.querySelector('.nc-reveal') || !('IntersectionObserver' in window)) return;
      this.revealObserver = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.revealObserver.disconnect();
          this.track.querySelectorAll('.nc-reveal').forEach((el) => el.classList.add('is-revealed'));
        },
        { rootMargin: '0px 0px -5% 0px', threshold: 0.01 }
      );
      this.revealObserver.observe(this);
    }

    /* -------------------------------------------------------------- autoplay */
    setupAutoplay() {
      if (!this.autoplayDelay || reduceMotion) return;
      const pause = (reason) => {
        this.pauseReasons.add(reason);
        this.stopAutoplay();
      };
      const resume = (reason) => {
        this.pauseReasons.delete(reason);
        this.startAutoplay();
      };
      this.addEventListener('mouseenter', () => pause('hover'));
      this.addEventListener('mouseleave', () => resume('hover'));
      this.addEventListener('focusin', () => pause('focus'));
      this.addEventListener('focusout', (event) => {
        if (!this.contains(event.relatedTarget)) resume('focus');
      });
      this.onVisibilityChange = () => (document.hidden ? pause('tab') : resume('tab'));
      document.addEventListener('visibilitychange', this.onVisibilityChange);
      if ('IntersectionObserver' in window) {
        this.pauseReasons.add('offscreen');
        this.visibilityObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => (entry.isIntersecting ? resume('offscreen') : pause('offscreen')));
        });
        this.visibilityObserver.observe(this);
      } else {
        this.startAutoplay();
      }
    }

    startAutoplay() {
      this.stopAutoplay();
      if (this.pauseReasons.size) return;
      this.autoplayTimer = setInterval(() => {
        if (!this.looping && this.index >= this.maxIndex) this.goTo(0);
        else this.next();
      }, this.autoplayDelay);
    }

    stopAutoplay() {
      clearInterval(this.autoplayTimer);
    }

    /* =============================================================== scroll mode */
    setupScroll() {
      this.scroller = this.querySelector('.nc-slider__track');
      if (!this.scroller) return;
      this.items = Array.from(this.scroller.children);
      this.prevButtons = Array.from(this.querySelectorAll('[data-nc-slider-prev]'));
      this.nextButtons = Array.from(this.querySelectorAll('[data-nc-slider-next]'));
      this.currentEls = Array.from(this.querySelectorAll('[data-nc-slider-current]'));
      this.totalEls = Array.from(this.querySelectorAll('[data-nc-slider-total]'));

      const scrollByItem = (direction) => {
        this.scroller.scrollBy({ left: direction * this.itemStep(), behavior: reduceMotion ? 'auto' : 'smooth' });
      };
      this.prevButtons.forEach((button) => button.addEventListener('click', () => scrollByItem(-1)));
      this.nextButtons.forEach((button) => button.addEventListener('click', () => scrollByItem(1)));

      let ticking = false;
      this.scroller.addEventListener(
        'scroll',
        () => {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(() => {
            ticking = false;
            this.updateScroll();
          });
        },
        { passive: true }
      );
      this.resizeObserver = new ResizeObserver(() => this.updateScroll());
      this.resizeObserver.observe(this.scroller);
      this.updateScroll();
      this.classList.add('is-ready');
    }

    itemStep() {
      if (this.items.length > 1) return this.items[1].offsetLeft - this.items[0].offsetLeft;
      return this.items.length ? this.items[0].offsetWidth : this.scroller.clientWidth;
    }

    updateScroll() {
      const scroller = this.scroller;
      const step = this.itemStep() || 1;
      const scrollable = scroller.scrollWidth - scroller.clientWidth > 1;
      const style = getComputedStyle(scroller);
      const inner = scroller.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const gap = parseFloat(style.columnGap) || 0;
      const perView = Math.max(1, Math.round((inner + gap) / step));
      const total = scrollable ? Math.max(1, this.items.length - perView + 1) : 1;
      const current = Math.min(total, Math.round(scroller.scrollLeft / step) + 1);
      this.currentEls.forEach((el) => {
        el.textContent = current;
      });
      this.totalEls.forEach((el) => {
        el.textContent = total;
      });
      this.prevButtons.forEach((button) => {
        button.disabled = !scrollable || scroller.scrollLeft <= 1;
      });
      this.nextButtons.forEach((button) => {
        button.disabled = !scrollable || scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1;
      });
    }
  }

  customElements.define('nc-slider', NcSlider);
})();
