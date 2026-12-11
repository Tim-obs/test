/*
  <nc-share>: share button for blog posts (sections/main-article.liquid).
  Markup: <nc-share data-url data-title> > details > summary + .nc-share__panel (read-only link field, copy button
  [data-nc-share-copy], status line [data-nc-share-status][data-message]).
  - Browsers with the Web Share API: the summary opens the system share sheet instead of the panel.
  - Other browsers: the <details> opens the panel; the copy button writes the link to the clipboard and shows the
    "Link copied" message in the status line (role="status", so it is announced).
  - Escape or a click outside closes the panel. Without JavaScript the panel still opens and the link can be selected.
*/
if (!customElements.get('nc-share')) {
  class NcShare extends HTMLElement {
    connectedCallback() {
      this.details = this.querySelector('details');
      this.summary = this.querySelector('summary');
      this.input = this.querySelector('input');
      this.copyButton = this.querySelector('[data-nc-share-copy]');
      this.status = this.querySelector('[data-nc-share-status]');
      if (!this.details || !this.summary) return;

      this.url = new URL(this.dataset.url || window.location.href, window.location.href).href;
      if (this.input) this.input.value = this.url;

      this.onSummaryClick = this.onSummaryClick.bind(this);
      this.onToggle = this.onToggle.bind(this);
      this.onKeydown = this.onKeydown.bind(this);
      this.onDocumentClick = this.onDocumentClick.bind(this);
      this.onCopy = this.onCopy.bind(this);
      this.onInputFocus = () => this.input.select();

      this.summary.addEventListener('click', this.onSummaryClick);
      this.details.addEventListener('toggle', this.onToggle);
      this.addEventListener('keydown', this.onKeydown);
      if (this.copyButton) this.copyButton.addEventListener('click', this.onCopy);
      if (this.input) this.input.addEventListener('focus', this.onInputFocus);
    }

    disconnectedCallback() {
      if (!this.summary) return;
      this.summary.removeEventListener('click', this.onSummaryClick);
      this.details.removeEventListener('toggle', this.onToggle);
      this.removeEventListener('keydown', this.onKeydown);
      if (this.copyButton) this.copyButton.removeEventListener('click', this.onCopy);
      if (this.input) this.input.removeEventListener('focus', this.onInputFocus);
      document.removeEventListener('click', this.onDocumentClick);
    }

    onSummaryClick(event) {
      if (typeof navigator.share !== 'function') return;
      event.preventDefault();
      navigator.share({ url: this.url, title: this.dataset.title || document.title }).catch(() => {
        /* Cancelled by the visitor, or the share sheet is unavailable: nothing to do. */
      });
    }

    onToggle() {
      if (this.details.open) {
        document.addEventListener('click', this.onDocumentClick);
      } else {
        document.removeEventListener('click', this.onDocumentClick);
        if (this.status) this.status.textContent = '';
      }
    }

    onKeydown(event) {
      if (event.key !== 'Escape' || !this.details.open) return;
      event.preventDefault();
      this.close();
    }

    onDocumentClick(event) {
      if (!this.contains(event.target)) this.close(false);
    }

    close(returnFocus = true) {
      this.details.open = false;
      if (returnFocus) this.summary.focus();
    }

    async onCopy() {
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(this.url);
          copied = true;
        }
      } catch (error) {
        copied = false;
      }
      if (!copied && this.input) {
        /* Older browsers or insecure contexts: select the link and fall back to the legacy copy command. */
        this.input.focus();
        this.input.select();
        try {
          copied = document.execCommand('copy');
        } catch (error) {
          copied = false;
        }
      }
      if (copied && this.status) {
        this.status.textContent = '';
        window.requestAnimationFrame(() => {
          this.status.textContent = this.status.dataset.message || '';
        });
      }
    }
  }

  customElements.define('nc-share', NcShare);
}
