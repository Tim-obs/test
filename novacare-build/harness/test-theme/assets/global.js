// Minimal storefront JS used by the harness test theme to exercise serve.js's fake cart API.
(function () {
  const routes = { cart_add_url: '/cart/add', cart_change_url: '/cart/change', cart_url: '/cart' };
  async function request(url, body) {
    const res = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) } : { headers: { Accept: 'application/json' } });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(json.description || json.message || res.statusText), { status: res.status, json });
    return json;
  }
  async function refresh() {
    const cart = await request('/cart.js');
    document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = cart.item_count; });
    document.dispatchEvent(new CustomEvent('nc:cart:updated', { detail: cart }));
    return cart;
  }
  window.NC = {
    routes,
    money: (cents) => '$' + (Number(cents) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','),
    cart: {
      add: (items) => request('/cart/add.js', { items }).then((r) => refresh().then(() => r)),
      change: (key, quantity) => request('/cart/change.js', { id: key, quantity }).then((r) => refresh().then(() => r)),
      get: () => request('/cart.js'),
    },
    debounce: (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; },
  };
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[action="/cart/add"]');
    if (!form) return;
    e.preventDefault();
    const fd = new FormData(form);
    window.NC.cart.add([{ id: Number(fd.get('id')), quantity: Number(fd.get('quantity') || 1) }]).catch((err) => console.error('add failed', err.message));
  });
})();
