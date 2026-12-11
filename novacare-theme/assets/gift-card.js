/*
  <nc-gift-card>: gift card page actions (templates/gift_card.liquid).
  - [data-nc-gift-copy] copies the code (Clipboard API, legacy copy command as a fallback) and shows the
    [data-nc-gift-status] message (role="status", announced).
  - [data-nc-gift-print] (hidden until this element runs) prints the page.
*/
if (!customElements.get('nc-gift-card')) {
  class NcGiftCard extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('input[readonly]');
      this.copyButton = this.querySelector('[data-nc-gift-copy]');
      this.printButton = this.querySelector('[data-nc-gift-print]');
      this.status = this.querySelector('[data-nc-gift-status]');
      this.onCopy = this.onCopy.bind(this);
      this.onPrint = () => window.print();
      if (this.copyButton) this.copyButton.addEventListener('click', this.onCopy);
      if (this.printButton) {
        this.printButton.hidden = false;
        this.printButton.addEventListener('click', this.onPrint);
      }
      if (this.input) this.input.addEventListener('focus', () => this.input.select());
    }

    disconnectedCallback() {
      if (this.copyButton) this.copyButton.removeEventListener('click', this.onCopy);
      if (this.printButton) this.printButton.removeEventListener('click', this.onPrint);
    }

    async onCopy() {
      if (!this.input) return;
      const code = this.input.value;
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(code);
          copied = true;
        }
      } catch (error) {
        copied = false;
      }
      if (!copied) {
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

  customElements.define('nc-gift-card', NcGiftCard);
}
