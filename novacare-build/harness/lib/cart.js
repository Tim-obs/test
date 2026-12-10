'use strict';
// Cart model shared by render (Liquid `cart` object) and serve.js (/cart.js JSON API).
// Gift rule (stands in for the store's automatic discount): a line whose properties contain a key with
// "gift" in its name and a truthy value (e.g. {"_nc_gift": "true"}) is priced at $0 with a
// "FREE GIFT" discount allocation.
const { hash32, warn } = require('./util');

function isGiftLine(props) {
  return Object.entries(props || {}).some(([k, v]) => /gift/i.test(k) && v != null && v !== '' && String(v).toLowerCase() !== 'false' && v !== false);
}

function lineKey(variantId, props) {
  const p = JSON.stringify(Object.entries(props || {}).sort());
  return `${variantId}:${hash32(p).toString(16).padStart(8, '0')}${hash32('x' + p).toString(16).padStart(8, '0')}`;
}

// lines: [{ variant_id, quantity, properties }]
function buildCart(lines, store, { note = null, attributes = {} } = {}) {
  const items = [];
  for (const l of lines || []) {
    const variant = store.variantsById.get(String(l.variant_id));
    if (!variant) {
      warn(`cart: variant ${l.variant_id} does not exist in the mock store (dropped${store.missingGifts ? '; --missing-gifts is on' : ''})`);
      continue;
    }
    const product = variant.product;
    const qty = Math.max(0, parseInt(l.quantity, 10) || 0);
    if (!qty) continue;
    const props = l.properties || {};
    const gift = isGiftLine(props);
    const original = variant.price;
    const final = gift ? 0 : original;
    const discountAmount = (original - final) * qty;
    const discountApp = gift ? { title: 'FREE GIFT', type: 'automatic', value_type: 'percentage', value: 100, target_type: 'line_item', target_selection: 'entitled', allocation_method: 'each', total_allocated_amount: discountAmount } : null;
    const image = variant.featured_image || product.featured_image || null;
    const item = {
      id: variant.id, variant_id: variant.id, product_id: product.id, key: lineKey(variant.id, props), quantity: qty,
      title: product.has_only_default_variant ? product.title : `${product.title} - ${variant.title}`,
      product_title: product.title, variant_title: product.has_only_default_variant ? null : variant.title,
      sku: variant.sku, vendor: product.vendor, url: variant.url, image, properties: props,
      original_price: original, final_price: final, price: final, original_line_price: original * qty, final_line_price: final * qty,
      line_price: final * qty, total_discount: discountAmount, line_level_total_discount: discountAmount,
      line_level_discount_allocations: discountApp ? [{ amount: discountAmount, discount_application: discountApp }] : [],
      discounts: discountApp ? [{ amount: discountAmount, title: discountApp.title }] : [],
      options_with_values: product.has_only_default_variant ? [] : product.options.map((name, i) => ({ name, value: variant.options[i] })),
      requires_shipping: variant.requires_shipping, taxable: variant.taxable, gift_card: false, message: '', error_message: null,
      selling_plan_allocation: null, unit_price: null, unit_price_measurement: null, has_components: false,
      variant, product,
    };
    Object.defineProperty(item, 'toJSON', {
      enumerable: false,
      value: () => ({
        id: item.id, properties: item.properties, quantity: item.quantity, variant_id: item.variant_id, key: item.key, title: item.title,
        price: item.final_price, original_price: item.original_price, presentment_price: item.final_price / 100, discounted_price: item.final_price,
        line_price: item.final_line_price, original_line_price: item.original_line_price, total_discount: item.total_discount,
        discounts: item.discounts, sku: item.sku, grams: 0, vendor: item.vendor, taxable: item.taxable, product_id: item.product_id,
        product_has_only_default_variant: product.has_only_default_variant, gift_card: false, final_price: item.final_price,
        final_line_price: item.final_line_price, url: item.url,
        featured_image: image ? { aspect_ratio: image.aspect_ratio, alt: image.alt || product.title, height: image.height, url: image.src, width: image.width } : null,
        image: image ? image.src : null, handle: product.handle, requires_shipping: item.requires_shipping, product_type: product.type,
        product_title: product.title, product_description: product.description.replace(/<[^>]*>/g, ''), variant_title: item.variant_title,
        variant_options: variant.options, options_with_values: item.options_with_values,
        line_level_discount_allocations: item.line_level_discount_allocations, line_level_total_discount: item.line_level_total_discount,
        quantity_rule: variant.quantity_rule, has_components: false,
      }),
    });
    items.push(item);
  }
  const total = items.reduce((s, i) => s + i.final_line_price, 0);
  const original = items.reduce((s, i) => s + i.original_line_price, 0);
  const cart = {
    items, item_count: items.reduce((s, i) => s + i.quantity, 0), items_subtotal_price: total, total_price: total,
    original_total_price: original, total_discount: original - total, total_weight: 0, note, attributes,
    discount_applications: [], cart_level_discount_applications: [], currency: { iso_code: 'USD', name: 'United States Dollar', symbol: '$' },
    'empty?': items.length === 0, requires_shipping: items.some((i) => i.requires_shipping), taxes_included: false,
    duties_included: false, checkout_charge_amount: total, token: 'harness-cart-token',
  };
  Object.defineProperty(cart, 'toJSON', {
    enumerable: false,
    value: () => ({
      token: cart.token, note: cart.note, attributes: cart.attributes, original_total_price: cart.original_total_price,
      total_price: cart.total_price, total_discount: cart.total_discount, total_weight: 0, item_count: cart.item_count,
      items: items.map((i) => i.toJSON()), requires_shipping: cart.requires_shipping, currency: 'USD',
      items_subtotal_price: cart.items_subtotal_price, cart_level_discount_applications: [],
    }),
  });
  return cart;
}

// In-memory cart used by serve.js (mutable line list).
class MemoryCart {
  constructor(store, lines = []) {
    this.store = store;
    this.lines = lines.map((l) => ({ ...l, properties: l.properties || {} }));
    this.note = null;
    this.attributes = {};
  }
  get() {
    return buildCart(this.lines, this.store, { note: this.note, attributes: this.attributes });
  }
  add(items) {
    const added = [];
    for (const it of items) {
      const vid = String(it.id || it.variant_id || '');
      if (!this.store.variantsById.has(vid)) {
        const e = new Error('Cannot find variant');
        e.status = 404;
        throw e;
      }
      const props = it.properties || {};
      const key = lineKey(vid, props);
      const qty = Math.max(1, parseInt(it.quantity, 10) || 1);
      const existing = this.lines.find((l) => lineKey(String(l.variant_id), l.properties) === key);
      if (existing) existing.quantity += qty;
      else this.lines.push({ variant_id: vid, quantity: qty, properties: props });
      added.push(key);
    }
    const cart = this.get();
    return added.map((k) => cart.items.find((i) => i.key === k)).filter(Boolean);
  }
  findIndex({ id, line }) {
    if (line != null && line !== '') return Number(line) - 1;
    const sid = String(id);
    if (sid.includes(':')) return this.lines.findIndex((l) => lineKey(String(l.variant_id), l.properties) === sid);
    return this.lines.findIndex((l) => String(l.variant_id) === sid);
  }
  change({ id, line, quantity, properties }) {
    const idx = this.findIndex({ id, line });
    if (idx < 0 || idx >= this.lines.length) {
      const e = new Error('Cannot find line item');
      e.status = 400;
      throw e;
    }
    if (properties) this.lines[idx].properties = properties;
    if (quantity != null) {
      const q = parseInt(quantity, 10) || 0;
      if (q <= 0) this.lines.splice(idx, 1);
      else this.lines[idx].quantity = q;
    }
  }
  update({ updates, note, attributes }) {
    if (Array.isArray(updates)) {
      updates.forEach((q, i) => this.lines[i] && (this.lines[i].quantity = parseInt(q, 10) || 0));
    } else if (updates && typeof updates === 'object') {
      for (const [k, q] of Object.entries(updates)) {
        const idx = this.findIndex({ id: k });
        if (idx >= 0) this.lines[idx].quantity = parseInt(q, 10) || 0;
        else if ((parseInt(q, 10) || 0) > 0) this.add([{ id: k, quantity: q }]);
      }
    }
    this.lines = this.lines.filter((l) => l.quantity > 0);
    if (note != null) this.note = note;
    if (attributes) Object.assign(this.attributes, attributes);
  }
  clear() {
    this.lines = [];
  }
}

module.exports = { buildCart, MemoryCart, isGiftLine, lineKey };
