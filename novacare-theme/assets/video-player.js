/*
  <nc-video-player> - click-to-play / autoplay video wrapper (snippets/content-video.liquid). Original code.
  - Click mode: a click on the video (the whole box is a button) toggles play / pause, with sound unless data-muted="true".
    The play circle is hidden while playing. The video pauses when it scrolls out of view.
  - Autoplay mode (data-autoplay): core global.js starts / pauses the muted video by visibility and loads its lazy
    sources. The circle only shows after the video ended (no loop) or was paused by the visitor.
  - Sliders pause videos of inactive slides by calling element.pause() (or video.pause()).
*/
(function () {
  'use strict';

  if (customElements.get('nc-video-player')) return;

  class NcVideoPlayer extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this.video = this.querySelector('video');
      if (!this.video) return;
      this._ready = true;
      this.button = this.querySelector('.nc-video-player__button');
      this.autoplay = this.hasAttribute('data-autoplay');
      this.userPaused = false;

      this.onToggle = this.toggle.bind(this);
      if (this.button) this.button.addEventListener('click', this.onToggle);

      const update = () => this.update();
      ['play', 'playing', 'pause', 'ended'].forEach((name) => this.video.addEventListener(name, update));
      this.update();

      if (!this.autoplay && 'IntersectionObserver' in window) {
        this.observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting && !this.video.paused) this.video.pause();
            });
          },
          { threshold: 0 }
        );
        this.observer.observe(this);
      }
    }

    disconnectedCallback() {
      if (this.observer) this.observer.disconnect();
    }

    loadSources() {
      const lazy = this.video.querySelectorAll('source[data-src]');
      if (!lazy.length) return;
      lazy.forEach((source) => {
        source.src = source.getAttribute('data-src');
        source.removeAttribute('data-src');
      });
      this.video.load();
    }

    play() {
      this.loadSources();
      this.userPaused = false;
      this.video.muted = this.autoplay || this.getAttribute('data-muted') === 'true';
      const promise = this.video.play();
      if (promise && promise.catch) {
        promise.catch(() => {
          // Autoplay policies can refuse sound: retry muted so the click still does something visible.
          if (!this.video.muted) {
            this.video.muted = true;
            const retry = this.video.play();
            if (retry && retry.catch) retry.catch(() => {});
          }
        });
      }
    }

    pause() {
      if (!this.video.paused) this.video.pause();
    }

    toggle() {
      if (this.video.paused || this.video.ended) {
        this.play();
      } else {
        this.userPaused = true;
        this.video.pause();
      }
    }

    update() {
      const playing = !this.video.paused && !this.video.ended;
      this.classList.toggle('is-playing', playing);
      this.classList.toggle('is-idle', this.autoplay && !playing && (this.userPaused || this.video.ended));
      if (this.button) {
        const label = playing ? this.getAttribute('data-label-pause') : this.getAttribute('data-label-play');
        if (label) this.button.setAttribute('aria-label', label);
      }
    }
  }

  customElements.define('nc-video-player', NcVideoPlayer);
})();
