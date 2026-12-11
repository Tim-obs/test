/*
  <nc-video-player> - click-to-play / autoplay video wrapper (snippets/content-video.liquid). Original code.
  - Click mode: a click on the video (the whole box is a button) toggles play / pause, with sound unless data-muted="true".
    The play circle is hidden while playing. The video pauses when it scrolls out of view.
  - Autoplay mode (data-autoplay): core global.js starts / pauses the muted video by visibility and loads its lazy
    sources. The circle only shows after the video ended (no loop) or was paused by the visitor, and always while the
    video is not playing when the visitor prefers reduced motion (global.js then never starts it).
  - Sliders pause videos of inactive slides by calling element.pause() (or video.pause()).
*/
(function () {
  'use strict';

  if (customElements.get('nc-video-player')) return;

  // prefers-reduced-motion: reduce -> core global.js never starts autoplay videos; the play circle stays visible.
  const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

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

      if (this.autoplay) {
        // core global.js calls video.play() whenever an autoplay video scrolls back into view: keep a video that
        // ended (no loop) on its last frame, and keep a video the visitor paused paused. Clicks use the native play.
        const nativePlay = HTMLMediaElement.prototype.play;
        const video = this.video;
        this.nativePlay = () => nativePlay.call(video);
        video.play = () => {
          if (this.userPaused || (video.ended && !video.loop)) return Promise.resolve();
          return this.nativePlay();
        };
      }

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
      const promise = this.nativePlay ? this.nativePlay() : this.video.play();
      if (promise && promise.catch) {
        promise.catch((error) => {
          // Autoplay policies can refuse sound: retry muted so the click still does something visible.
          // (An AbortError only means the visitor paused before the video started: leave it paused.)
          if (error && error.name === 'NotAllowedError' && !this.video.muted && !this.userPaused) {
            this.video.muted = true;
            const retry = this.nativePlay ? this.nativePlay() : this.video.play();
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
      const held = !!(reduceMotion && reduceMotion.matches);
      this.classList.toggle('is-idle', this.autoplay && !playing && (this.userPaused || this.video.ended || held));
      if (this.button) {
        const label = playing ? this.getAttribute('data-label-pause') : this.getAttribute('data-label-play');
        if (label) this.button.setAttribute('aria-label', label);
      }
    }
  }

  customElements.define('nc-video-player', NcVideoPlayer);

  // The preference can change while the page is open: show (or hide) the circle of paused autoplay players at once.
  if (reduceMotion && reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', () => {
      document.querySelectorAll('nc-video-player').forEach((player) => {
        if (player._ready) player.update();
      });
    });
  }
})();
