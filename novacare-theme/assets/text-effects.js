/*
  <nc-text-effect data-effect="blur_words|typing"> - heading text effects (snippets/content-block.liquid). Original code.
  - blur_words: every word starts transparent, blurred and 50px higher, then settles (0.7s, +0.2s per word) once the
    heading is at least 10% visible and 100px inside the viewport.
  - typing: types the plain heading text (data-text) one character every data-speed ms with a blinking cursor
    (data-cursor); data-start="visible" waits until the heading is visible; data-loop="true" deletes and retypes.
    The final size is reserved by an invisible copy (no layout shift); the original markup stays in the DOM, visually
    hidden, for screen readers.
  Reduced motion, no IntersectionObserver or the theme editor: the heading is shown as is.
*/
(function () {
  'use strict';

  if (customElements.get('nc-text-effect')) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class NcTextEffect extends HTMLElement {
    connectedCallback() {
      if (this._ready) return;
      this._ready = true;
      if (reduceMotion || (window.Shopify && window.Shopify.designMode) || !('IntersectionObserver' in window)) return;
      const effect = this.getAttribute('data-effect');
      if (effect === 'blur_words') this.setupBlurWords();
      else if (effect === 'typing') this.setupTyping();
    }

    disconnectedCallback() {
      if (this.observer) this.observer.disconnect();
      clearTimeout(this.timer);
    }

    whenVisible(callback, rootMargin) {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.observer.disconnect();
          callback();
        },
        { threshold: 0.1, rootMargin: rootMargin || '0px' }
      );
      this.observer.observe(this);
    }

    /* ------------------------------------------------------------------ blur words */
    setupBlurWords() {
      let index = 0;
      const wrap = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const parts = child.textContent.split(/(\s+)/);
            if (!parts.some((part) => part.trim())) return;
            const fragment = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (!part.trim()) {
                fragment.appendChild(document.createTextNode(part));
                return;
              }
              const word = document.createElement('span');
              word.className = 'nc-te-word';
              word.style.setProperty('--nc-te-index', index);
              word.textContent = part;
              index += 1;
              fragment.appendChild(word);
            });
            node.replaceChild(fragment, child);
          } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
            wrap(child);
          }
        });
      };
      wrap(this);
      this.classList.add('is-armed');
      this.whenVisible(() => this.classList.add('is-active'), '-100px 0px -100px 0px');
    }

    /* ------------------------------------------------------------------ typing */
    setupTyping() {
      this.text = (this.getAttribute('data-text') || this.textContent).trim();
      if (!this.text) return;
      this.speed = Math.max(10, parseInt(this.getAttribute('data-speed'), 10) || 50);
      this.loop = this.getAttribute('data-loop') === 'true';
      const cursorChar = this.getAttribute('data-cursor') || '';

      const source = document.createElement('span');
      source.className = 'nc-te-source';
      while (this.firstChild) source.appendChild(this.firstChild);

      const makeCursor = () => {
        const cursor = document.createElement('span');
        cursor.className = 'nc-te-cursor';
        cursor.textContent = cursorChar;
        return cursor;
      };

      const sizer = document.createElement('span');
      sizer.className = 'nc-te-sizer';
      sizer.setAttribute('aria-hidden', 'true');
      sizer.textContent = this.text;
      if (cursorChar) sizer.appendChild(makeCursor());

      const typed = document.createElement('span');
      typed.className = 'nc-te-typed';
      typed.setAttribute('aria-hidden', 'true');
      this.output = document.createElement('span');
      this.output.className = 'nc-te-output';
      typed.appendChild(this.output);
      if (cursorChar) typed.appendChild(makeCursor());

      this.append(source, sizer, typed);
      this.classList.add('is-armed');

      if (this.getAttribute('data-start') === 'load') this.type(0);
      else this.whenVisible(() => this.type(0));
    }

    type(count) {
      this.classList.add('is-typing');
      this.output.textContent = this.text.slice(0, count);
      if (count < this.text.length) {
        this.timer = setTimeout(() => this.type(count + 1), this.speed);
        return;
      }
      this.classList.remove('is-typing');
      if (this.loop) this.timer = setTimeout(() => this.erase(this.text.length), 2000);
    }

    erase(count) {
      this.classList.add('is-typing');
      this.output.textContent = this.text.slice(0, count);
      if (count > 0) {
        this.timer = setTimeout(() => this.erase(count - 1), 30);
        return;
      }
      this.timer = setTimeout(() => this.type(0), 500);
    }
  }

  customElements.define('nc-text-effect', NcTextEffect);
})();
