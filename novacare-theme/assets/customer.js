/*
  <nc-customer>: wrapper of the classic customer account pages (sections/main-login, main-register, main-account,
  main-order, main-addresses, main-activate-account, main-reset-password).
  - Moves focus to the first visible form error box or success message after a form post, so screen reader and
    keyboard users land on it.
  - Login page: focuses the recover / login panel when the #recover / #login anchor opens it.
  - Forms with data-nc-confirm (address delete) ask for confirmation before submitting.
*/
if (!customElements.get('nc-customer')) {
  class NcCustomer extends HTMLElement {
    connectedCallback() {
      this.onSubmit = this.onSubmit.bind(this);
      this.onHashChange = this.onHashChange.bind(this);
      this.addEventListener('submit', this.onSubmit);
      window.addEventListener('hashchange', this.onHashChange);
      const message = [...this.querySelectorAll('.nc-form-message--error, [data-nc-focus]')].find((el) => el.getClientRects().length > 0);
      if (message) {
        if (!message.hasAttribute('tabindex')) message.setAttribute('tabindex', '-1');
        message.focus();
      }
    }

    disconnectedCallback() {
      this.removeEventListener('submit', this.onSubmit);
      window.removeEventListener('hashchange', this.onHashChange);
    }

    onHashChange() {
      const id = window.location.hash.slice(1);
      if (id !== 'recover' && id !== 'login') return;
      this.classList.remove('nc-customer--recover-open');
      const panel = this.querySelector(`#${id}`);
      if (panel) panel.focus();
    }

    onSubmit(event) {
      const form = event.target.closest('form[data-nc-confirm]');
      if (form && !window.confirm(form.dataset.ncConfirm)) event.preventDefault();
    }
  }

  customElements.define('nc-customer', NcCustomer);
}
