/*
  <nc-media-gallery> - media gallery of the main product section (snippets/product-media-gallery.liquid).
  Original code, no dependencies. Loaded with defer.

  - Viewer: native horizontal scroll-snap track [data-nc-gallery-track], one slide per view, smooth scrolling. The
    active slide follows the scroll position (swipe, trackpad, Left / Right keys) and is set by thumbs, dots and arrows.
  - Thumbnail strip (750px and up): a click scrolls the viewer to that media and marks the thumb active
    (aria-current); the strip itself does not move. When the viewer is moved another way, the active thumb is scrolled
    into view. [data-nc-thumbs-prev|next] scroll the strip by 3 thumbs and are disabled at the ends.
  - Mobile: round arrows [data-nc-gallery-prev|next] (disabled on the first / last slide) and dots [data-nc-dot].
  - Lazy images [data-nc-fade] fade in once loaded (CSS: nc-media-gallery:defined .nc-gallery__img--fade).
  - Video slides: the overlay [data-nc-video-toggle] plays the video inline with sound (muted when the browser refuses
    sound); a click on the playing video pauses it and brings the overlay back. Videos pause when their slide is left
    or scrolled out of view.
  - Listens for 'nc:variant:change' (detail { section_id, variant }) on document: shows the slide whose
    data-media-id is the variant's featured_media_id.
  - Theme editor: selecting a "Gallery image / video" block ('shopify:block:select' on its slide) shows that slide.
  - Public: goTo(index[, { behavior }]) and the current `index`.
*/
(function () {
  'use strict';

  if (customElements.get('nc-media-gallery')) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THUMB_STEP = 3;

  function smooth() {
    return reduceMotion ? 'auto' : 'smooth';
  }

  class NcMediaGallery extends HTMLElement {
    connectedCallback() {
      if (!this._ready) {
        this._ready = true;
        this.setup();
      }
      if (!this.onVariantChange) this.onVariantChange = this.handleVariantChange.bind(this);
      if (!this.onBlockSelect) this.onBlockSelect = this.handleBlockSelect.bind(this);
      document.addEventListener('nc:variant:change', this.onVariantChange);
      document.addEventListener('shopify:block:select', this.onBlockSelect);
    }

    disconnectedCallback() {
      if (this.onVariantChange) document.removeEventListener('nc:variant:change', this.onVariantChange);
      if (this.onBlockSelect) document.removeEventListener('shopify:block:select', this.onBlockSelect);
    }

    handleBlockSelect(event) {
      const target = event.target;
      if (!this.slides || !target || !target.closest || !this.contains(target)) return;
      const slide = target.closest('[data-nc-gallery-slide]');
      const index = slide ? this.slides.indexOf(slide) : -1;
      if (index >= 0) this.goTo(index, { behavior: 'auto' });
    }

    setup() {
      this.track = this.querySelector('[data-nc-gallery-track]');
      if (!this.track) return;
      this.sectionId = this.getAttribute('data-section-id') || '';
      this.slides = Array.from(this.track.querySelectorAll('[data-nc-gallery-slide]'));
      this.thumbs = Array.from(this.querySelectorAll('[data-nc-thumb]'));
      this.dots = Array.from(this.querySelectorAll('[data-nc-dot]'));
      this.thumbList = this.querySelector('[data-nc-thumb-list]');
      this.prevButton = this.querySelector('[data-nc-gallery-prev]');
      this.nextButton = this.querySelector('[data-nc-gallery-next]');
      this.thumbsPrev = this.querySelector('[data-nc-thumbs-prev]');
      this.thumbsNext = this.querySelector('[data-nc-thumbs-next]');
      this.index = Math.max(
        0,
        this.slides.findIndex((slide) => slide.classList.contains('is-active'))
      );

      this.setupFade();
      this.setupVideos();
      if (this.slides.length > 1) this.setupNavigation();
      this.updateFocusable();
    }

    /* ----------------------------------------------------------------- images */
    setupFade() {
      this.querySelectorAll('img[data-nc-fade]').forEach((img) => {
        const show = () => img.classList.add('is-loaded');
        if (img.complete) {
          show();
          return;
        }
        img.addEventListener('load', show, { once: true });
        img.addEventListener('error', show, { once: true });
      });
    }

    /* ------------------------------------------------------------- navigation */
    setupNavigation() {
      this.thumbs.forEach((thumb) => {
        thumb.addEventListener('click', () => {
          this.goTo(Number(thumb.getAttribute('data-index')), { fromThumb: true });
        });
      });
      this.dots.forEach((dot) => {
        dot.addEventListener('click', () => this.goTo(Number(dot.getAttribute('data-index'))));
      });
      if (this.prevButton) this.prevButton.addEventListener('click', () => this.goTo(this.index - 1));
      if (this.nextButton) this.nextButton.addEventListener('click', () => this.goTo(this.index + 1));
      if (this.thumbsPrev) this.thumbsPrev.addEventListener('click', () => this.scrollThumbs(-1));
      if (this.thumbsNext) this.thumbsNext.addEventListener('click', () => this.scrollThumbs(1));

      this.track.addEventListener('scroll', () => this.onScroll(), { passive: true });
      if ('onscrollend' in window) this.track.addEventListener('scrollend', () => this.onScrollEnd());
      this.track.addEventListener('keydown', (event) => this.onKeydown(event));

      if (this.thumbList) {
        let ticking = false;
        this.thumbList.addEventListener(
          'scroll',
          () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
              ticking = false;
              this.updateThumbButtons();
            });
          },
          { passive: true }
        );
        if ('ResizeObserver' in window) {
          this.resizeObserver = new ResizeObserver(() => this.updateThumbButtons());
          this.resizeObserver.observe(this.thumbList);
        }
        this.updateThumbButtons();
      }
    }

    goTo(index, options) {
      options = options || {};
      const count = this.slides.length;
      if (!count) return;
      index = Math.max(0, Math.min(count - 1, Number(index) || 0));
      const slide = this.slides[index];
      this.programmatic = true;
      clearTimeout(this.programmaticTimer);
      this.programmaticTimer = setTimeout(() => {
        this.programmatic = false;
      }, 1200);
      const behavior = options.behavior || smooth();
      if (behavior === 'auto') {
        // The track has CSS scroll-behavior: smooth, which a plain 'auto' scroll would still follow: jump instead
        // (theme editor block select, reduced motion).
        this.track.style.scrollBehavior = 'auto';
        this.track.scrollLeft = slide.offsetLeft;
        this.track.style.scrollBehavior = '';
      } else {
        this.track.scrollTo({ left: slide.offsetLeft, behavior: behavior });
      }
      this.setActive(index, options);
    }

    onScroll() {
      clearTimeout(this.scrollEndTimer);
      this.scrollEndTimer = setTimeout(() => this.onScrollEnd(), 150);
      if (this.programmatic || this.ticking) return;
      this.ticking = true;
      requestAnimationFrame(() => {
        this.ticking = false;
        const index = this.nearestIndex();
        if (index !== this.index) this.setActive(index);
      });
    }

    onScrollEnd() {
      clearTimeout(this.scrollEndTimer);
      clearTimeout(this.programmaticTimer);
      this.programmatic = false;
      const index = this.nearestIndex();
      if (index !== this.index) this.setActive(index);
    }

    onKeydown(event) {
      if (event.target !== this.track) return;
      let index = null;
      if (event.key === 'ArrowLeft') index = this.index - 1;
      else if (event.key === 'ArrowRight') index = this.index + 1;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = this.slides.length - 1;
      if (index === null) return;
      event.preventDefault();
      this.goTo(index);
    }

    nearestIndex() {
      const left = this.track.scrollLeft;
      let best = 0;
      let bestDistance = Infinity;
      this.slides.forEach((slide, i) => {
        const distance = Math.abs(slide.offsetLeft - left);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      });
      return best;
    }

    setActive(index, options) {
      options = options || {};
      const previous = this.index;
      this.index = index;
      this.slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
      this.markCurrent(this.thumbs, index);
      this.markCurrent(this.dots, index);
      this.setDisabled(this.prevButton, index <= 0, this.nextButton);
      this.setDisabled(this.nextButton, index >= this.slides.length - 1, this.prevButton);
      if (!options.fromThumb) this.revealThumb(index);
      if (previous !== index) this.pauseOthers(index);
      this.updateFocusable();
    }

    markCurrent(list, index) {
      list.forEach((el) => {
        const active = Number(el.getAttribute('data-index')) === index;
        el.classList.toggle('is-active', active);
        if (active) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      });
    }

    // Disable a button; when it had the focus, move the focus to `fallback` so keyboard users keep their place.
    setDisabled(button, disabled, fallback) {
      if (!button || button.disabled === disabled) return;
      const hadFocus = document.activeElement === button;
      button.disabled = disabled;
      if (disabled && hadFocus && fallback && !fallback.disabled) fallback.focus();
    }

    // Controls inside slides that are not shown are taken out of the tab order.
    updateFocusable() {
      this.slides.forEach((slide, i) => {
        slide.querySelectorAll('button, a[href], video[controls]').forEach((el) => {
          if (i === this.index) el.removeAttribute('tabindex');
          else el.setAttribute('tabindex', '-1');
        });
      });
    }

    /* ------------------------------------------------------------ thumbnails */
    thumbStep() {
      const item = this.thumbs[0] && this.thumbs[0].parentElement;
      if (!item) return this.thumbList.clientWidth;
      const gap = parseFloat(getComputedStyle(this.thumbList).columnGap) || 0;
      return (item.getBoundingClientRect().width + gap) * THUMB_STEP;
    }

    scrollThumbs(direction) {
      if (!this.thumbList) return;
      this.thumbList.scrollBy({ left: direction * this.thumbStep(), behavior: smooth() });
    }

    updateThumbButtons() {
      const list = this.thumbList;
      if (!list || !list.clientWidth) return;
      const max = list.scrollWidth - list.clientWidth;
      this.setDisabled(this.thumbsPrev, list.scrollLeft <= 1, this.thumbsNext);
      this.setDisabled(this.thumbsNext, list.scrollLeft >= max - 1, this.thumbsPrev);
    }

    // Scroll the strip (not the page) so the active thumb is fully visible.
    revealThumb(index) {
      const list = this.thumbList;
      const thumb = this.thumbs.find((el) => Number(el.getAttribute('data-index')) === index);
      if (!list || !thumb || !list.clientWidth) return;
      const item = thumb.parentElement;
      const listRect = list.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const padding = parseFloat(getComputedStyle(list).paddingLeft) || 0;
      let delta = 0;
      if (itemRect.left < listRect.left + padding) delta = itemRect.left - listRect.left - padding;
      else if (itemRect.right > listRect.right - padding) delta = itemRect.right - listRect.right + padding;
      if (Math.abs(delta) > 1) list.scrollBy({ left: delta, behavior: smooth() });
    }

    /* ----------------------------------------------------------------- videos */
    setupVideos() {
      this.querySelectorAll('[data-nc-video-toggle]').forEach((button) => {
        const slide = button.closest('[data-nc-gallery-slide]');
        const video = slide && slide.querySelector('video');
        if (!video) return;
        video.setAttribute('disablepictureinpicture', '');
        button.addEventListener('click', () => this.toggleVideo(video, slide));
        video.addEventListener('click', () => {
          if (!video.paused) video.pause();
        });
        video.addEventListener('play', () => this.setPlaying(slide, button, true));
        video.addEventListener('pause', () => this.setPlaying(slide, button, false));
        video.addEventListener('ended', () => this.setPlaying(slide, button, false));
      });

      const videos = Array.from(this.querySelectorAll('video')).filter((video) => !video.hasAttribute('data-nc-autoplay'));
      if (videos.length && 'IntersectionObserver' in window) {
        this.videoObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
            });
          },
          { threshold: 0.2 }
        );
        videos.forEach((video) => this.videoObserver.observe(video));
      }
    }

    toggleVideo(video, slide) {
      if (!video.paused) {
        video.pause();
        return;
      }
      const index = this.slides.indexOf(slide);
      if (index > -1 && index !== this.index) this.goTo(index);
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          // Sound refused (autoplay policy): play muted instead.
          video.muted = true;
          const retry = video.play();
          if (retry && typeof retry.catch === 'function') retry.catch(() => {});
        });
      }
    }

    setPlaying(slide, button, playing) {
      slide.classList.toggle('is-playing', playing);
      const label = button.getAttribute(playing ? 'data-label-pause' : 'data-label-play');
      if (label) button.setAttribute('aria-label', label);
    }

    pauseOthers(activeIndex) {
      this.slides.forEach((slide, i) => {
        if (i === activeIndex) return;
        slide.querySelectorAll('video').forEach((video) => {
          if (!video.paused) video.pause();
        });
      });
    }

    /* -------------------------------------------------------- variant change */
    handleVariantChange(event) {
      const detail = event.detail || {};
      if (detail.section_id && this.sectionId && String(detail.section_id) !== this.sectionId) return;
      const variant = detail.variant;
      if (!variant || !variant.featured_media_id || !this.slides) return;
      const id = String(variant.featured_media_id);
      const index = this.slides.findIndex((slide) => slide.getAttribute('data-media-id') === id);
      if (index > -1 && index !== this.index) this.goTo(index);
    }
  }

  customElements.define('nc-media-gallery', NcMediaGallery);
})();
