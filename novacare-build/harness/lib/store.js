'use strict';
// Loads harness/mock/*.json and turns it into Shopify-shaped Liquid objects
// (products, variants, media, collections, blogs, articles, pages, shop).
const fs = require('fs');
const path = require('path');
const { Drop } = require('liquidjs');
const { VideoDrop } = require('./images');
const { HarnessError, readJsonFile, warn, hash32 } = require('./util');

// Array that can also be indexed by handle (collections['all'], blogs.news, all_products['x']).
function handleMap(items, keyFn = (x) => x.handle) {
  const arr = [...items];
  for (const it of items) {
    const k = keyFn(it);
    if (k != null && !(k in arr)) Object.defineProperty(arr, k, { value: it, enumerable: false, configurable: true });
  }
  return arr;
}

function hidden(obj, key, getter) {
  Object.defineProperty(obj, key, { get: getter, enumerable: false, configurable: true });
}

class OptionValueDrop extends Drop {
  constructor(o) {
    super();
    this.name = o.name;
    this.id = o.id;
    this.available = o.available;
    this.selected = o.selected;
    this.swatch = null;
    this.product_url = null;
    hidden(this, 'variant', () => o.variant);
    hidden(this, 'first_selectable_variant', () => o.variant);
  }
  valueOf() {
    return this.name;
  }
  toString() {
    return String(this.name);
  }
  toJSON() {
    return this.name;
  }
}

function variantJson(v, product) {
  return {
    id: v.id, title: v.title, option1: v.option1, option2: v.option2, option3: v.option3, sku: v.sku,
    requires_shipping: v.requires_shipping, taxable: v.taxable,
    featured_image: v.featured_image ? { id: v.featured_image.id, product_id: product.id, position: v.featured_image.position, alt: v.featured_image.alt || null, width: v.featured_image.width, height: v.featured_image.height, src: v.featured_image.src, variant_ids: [v.id] } : null,
    available: v.available, name: v.title === 'Default Title' ? product.title : `${product.title} - ${v.title}`,
    public_title: v.title === 'Default Title' ? null : v.title, options: v.options, price: v.price, weight: v.weight,
    compare_at_price: v.compare_at_price, inventory_management: v.inventory_management, barcode: v.barcode,
    quantity_rule: v.quantity_rule, quantity_price_breaks: [], requires_selling_plan: false, selling_plan_allocations: [],
  };
}

function productJson(p) {
  return {
    id: p.id, title: p.title, handle: p.handle, description: p.description, published_at: p.published_at, created_at: p.created_at,
    vendor: p.vendor, type: p.type, tags: p.tags, price: p.price, price_min: p.price_min, price_max: p.price_max,
    available: p.available, price_varies: p.price_varies, compare_at_price: p.compare_at_price,
    compare_at_price_min: p.compare_at_price_min, compare_at_price_max: p.compare_at_price_max,
    compare_at_price_varies: p.compare_at_price_varies, variants: p.variants.map((v) => variantJson(v, p)),
    images: p.images.map((i) => i.src), featured_image: p.featured_image ? p.featured_image.src : null,
    options: p.options_with_values.map((o) => ({ name: o.name, position: o.position, values: o.values.map((x) => x.name) })),
    url: p.url, media: p.media.map((m) => m.toJSON()), requires_selling_plan: false, selling_plan_groups: [],
  };
}

function buildProduct(src, registry, selectedVariantId = null) {
  const p = {};
  p.id = src.id;
  p.title = src.title;
  p.handle = src.handle;
  p.url = `/products/${src.handle}`;
  p.vendor = src.vendor || '';
  p.type = src.type || '';
  p.tags = src.tags || [];
  p.description = src.description || '';
  p.content = p.description;
  p.published_at = src.published_at || null;
  p.created_at = src.created_at || null;
  p.template_suffix = src.template_suffix || null;
  p['gift_card?'] = false;
  p['quantity_price_breaks_configured?'] = false;
  p.requires_selling_plan = false;
  p.selling_plan_groups = [];
  p.metafields = {};
  p.object_type = 'product';

  p.media = (src.media || []).map((m, i) => {
    if (m.media_type === 'video') {
      return new VideoDrop({
        id: m.id, alt: m.alt, position: i + 1, aspect_ratio: m.aspect_ratio, duration: m.duration,
        preview_image: m.preview ? registry.image(m.preview.name, { alt: m.alt, id: m.preview.id }) : null,
        sources: m.sources || [],
      });
    }
    return registry.image(m.name, { id: m.id, alt: m.alt, position: i + 1, product_id: src.id });
  });
  p.images = p.media.filter((m) => m.media_type === 'image');
  p.featured_image = p.images[0] || null;
  p.featured_media = p.media[0] || null;

  const optionNames = (src.options || []).map((o) => o.name);
  p.options = optionNames;
  p.variants = (src.variants || []).map((v) => {
    const fi = v.featured_image ? registry.image(v.featured_image.name, { alt: v.featured_image.alt, id: v.featured_image.id }) : null;
    const options = [v.option1, v.option2, v.option3].filter((x) => x != null);
    const variant = {
      id: v.id, title: v.title || options.join(' / ') || 'Default Title', option1: v.option1 ?? null, option2: v.option2 ?? null, option3: v.option3 ?? null,
      options, sku: v.sku || '', barcode: v.barcode || null, price: v.price, compare_at_price: v.compare_at_price || null,
      available: v.available !== false, inventory_quantity: v.inventory_quantity != null ? v.inventory_quantity : 100,
      inventory_management: v.inventory_management || null, inventory_policy: v.inventory_policy || 'deny',
      requires_shipping: v.requires_shipping !== false, taxable: v.taxable !== false, weight: v.weight || 0,
      weight_unit: 'lb', weight_in_unit: 0, featured_image: fi, image: fi, featured_media: fi,
      url: `${p.url}?variant=${v.id}`, selected: false, matched: true, incoming: false, next_incoming_date: null,
      unit_price: null, unit_price_measurement: null, requires_selling_plan: false, selling_plan_allocations: [],
      store_availabilities: [], quantity_rule: { min: 1, max: null, increment: 1 }, quantity_price_breaks: [],
      metafields: {}, 'shipping_required?': true,
    };
    hidden(variant, 'product', () => p);
    Object.defineProperty(variant, 'toJSON', { value: () => variantJson(variant, p), enumerable: false });
    return variant;
  });
  const prices = p.variants.map((v) => v.price);
  const cmp = p.variants.map((v) => v.compare_at_price).filter((x) => x);
  p.price = prices.length ? Math.min(...prices) : 0;
  p.price_min = p.price;
  p.price_max = prices.length ? Math.max(...prices) : 0;
  p.price_varies = p.price_min !== p.price_max;
  p.compare_at_price = cmp.length ? Math.min(...cmp) : null;
  p.compare_at_price_min = cmp.length ? Math.min(...cmp) : 0;
  p.compare_at_price_max = cmp.length ? Math.max(...cmp) : 0;
  p.compare_at_price_varies = cmp.length ? p.compare_at_price_min !== p.compare_at_price_max : false;
  p.available = p.variants.some((v) => v.available);
  p.first_available_variant = p.variants.find((v) => v.available) || p.variants[0] || null;
  // ?variant=<id> on a product URL selects that variant (like Shopify).
  const sel = selectedVariantId != null ? p.variants.find((v) => String(v.id) === String(selectedVariantId)) || null : null;
  if (sel) sel.selected = true;
  p.selected_variant = sel;
  p.selected_or_first_available_variant = sel || p.first_available_variant;
  p.has_only_default_variant = p.variants.length === 1 && p.variants[0].title === 'Default Title';

  const selected = p.selected_or_first_available_variant;
  p.options_with_values = (src.options || []).map((o, idx) => {
    const key = `option${idx + 1}`;
    const values = (o.values || []).map((val) => {
      const variant = p.variants.find((v) => v[key] === val && (!selected || [1, 2, 3].every((n) => n === idx + 1 || v[`option${n}`] === selected[`option${n}`]))) || p.variants.find((v) => v[key] === val) || null;
      return new OptionValueDrop({ name: val, id: hash32(`${p.id}:${o.name}:${val}`), available: !!(variant && variant.available), selected: !!(selected && selected[key] === val), variant });
    });
    return { name: o.name, position: idx + 1, values, selected_value: selected ? selected[key] : null };
  });
  p.options_by_name = {};
  for (const o of p.options_with_values) p.options_by_name[o.name] = o;
  p.collections = [];
  Object.defineProperty(p, 'toJSON', { value: () => productJson(p), enumerable: false });
  return p;
}

function buildArticle(a, blog, registry) {
  const art = {
    id: a.id, handle: a.handle, title: a.title, url: `/blogs/${blog.handle}/${a.handle}`, author: a.author || '',
    content: a.content || '', excerpt: a.excerpt || '', excerpt_or_content: a.excerpt || a.content || '',
    image: a.image ? registry.image(a.image.name, { alt: a.image.alt || a.title }) : null,
    published_at: a.published_at, created_at: a.created_at || a.published_at, updated_at: a.updated_at || a.published_at,
    tags: a.tags || [], comments: [], comments_count: 0, 'comments_enabled?': false, comment_post_url: `/blogs/${blog.handle}/${a.handle}/comments`,
    user: { first_name: (a.author || '').split(' ')[0] || '', last_name: (a.author || '').split(' ').slice(1).join(' '), name: a.author || '', bio: '', image: null, account_owner: false, email: '' },
    metafields: {}, template_suffix: null, object_type: 'article', blog_id: blog.id,
  };
  hidden(art, 'blog', () => blog);
  return art;
}

function loadStore({ mockDir, registry, missingGifts = false }) {
  const req = (name) => {
    const f = path.join(mockDir, name);
    if (!fs.existsSync(f)) throw new HarnessError(`Mock data ${f} missing. Run: node harness/build-mock.js`);
    return readJsonFile(f);
  };
  const meta = req('meta.json');
  const shopSrc = req('shop.json');
  let productsSrc = req('products.json');
  if (missingGifts) productsSrc = productsSrc.filter((p) => p.handle === meta.main_product_handle);

  const products = productsSrc.map((p) => buildProduct(p, registry));
  const productsByHandle = new Map(products.map((p) => [p.handle, p]));
  const variantsById = new Map();
  for (const p of products) for (const v of p.variants) variantsById.set(String(v.id), v);

  const collections = req('collections.json').map((c) => {
    const items = (c.products || []).map((h) => productsByHandle.get(h)).filter(Boolean);
    const col = {
      id: c.id, handle: c.handle, title: c.title, description: c.description || '', url: `/collections/${c.handle}`,
      products: items, products_count: items.length, all_products_count: items.length,
      image: c.image ? registry.image(c.image.name, { alt: c.image.alt || c.title }) : null,
      sort_by: '', default_sort_by: c.sort_order || 'manual',
      sort_options: [
        { name: 'Featured', value: 'manual' }, { name: 'Best selling', value: 'best-selling' },
        { name: 'Alphabetically, A-Z', value: 'title-ascending' }, { name: 'Alphabetically, Z-A', value: 'title-descending' },
        { name: 'Price, low to high', value: 'price-ascending' }, { name: 'Price, high to low', value: 'price-descending' },
        { name: 'Date, old to new', value: 'created-ascending' }, { name: 'Date, new to old', value: 'created-descending' },
      ],
      filters: [], all_tags: [], all_types: [...new Set(items.map((p) => p.type).filter(Boolean))],
      all_vendors: [...new Set(items.map((p) => p.vendor).filter(Boolean))], tags: [], current_type: null, current_vendor: null,
      template_suffix: c.template_suffix || null, metafields: {}, published_at: c.published_at || null, object_type: 'collection',
      next_product: null, previous_product: null,
    };
    col.featured_image = col.image || (items[0] && items[0].featured_image) || null;
    return col;
  });
  for (const col of collections) for (const p of col.products) p.collections.push(col);

  const blogs = req('blogs.json').map((b) => {
    const blog = { id: b.id, handle: b.handle, title: b.title, url: `/blogs/${b.handle}`, all_tags: [], tags: [], 'comments_enabled?': false, 'moderated?': false, metafields: {}, template_suffix: null };
    blog.articles = b.articles.map((a) => buildArticle(a, blog, registry));
    blog.articles_count = blog.articles.length;
    blog.all_tags = [...new Set(blog.articles.flatMap((a) => a.tags))];
    return blog;
  });

  const pages = req('pages.json').map((pg) => ({
    id: pg.id, handle: pg.handle, title: pg.title, content: pg.content || '', url: `/pages/${pg.handle}`,
    author: pg.author || null, published_at: pg.published_at || null, template_suffix: pg.template_suffix || null,
    metafields: {}, object_type: 'page',
  }));

  const shop = { ...shopSrc };
  shop.products_count = products.length;
  shop.collections_count = collections.length;
  shop.types = [...new Set(products.map((p) => p.type).filter(Boolean))];
  shop.vendors = [...new Set(products.map((p) => p.vendor).filter(Boolean))];
  shop.metafields = {};
  for (const pol of shop.policies || []) {
    const key = { 'privacy-policy': 'privacy_policy', 'refund-policy': 'refund_policy', 'shipping-policy': 'shipping_policy', 'terms-of-service': 'terms_of_service', 'subscription-policy': 'subscription_policy', 'contact-information': 'contact_information', 'legal-notice': 'legal_notice', 'terms-of-sale': 'terms_of_sale' }[pol.handle];
    if (key) shop[key] = pol;
  }

  const srcByHandle = new Map(productsSrc.map((p) => [p.handle, p]));
  return {
    meta,
    shop,
    products,
    productsByHandle,
    // Fresh copy of a product with `selected_variant` set (for ?variant=<id>); null when the handle is unknown.
    productWithVariant(handle, variantId) {
      const src = srcByHandle.get(handle);
      const base = productsByHandle.get(handle);
      if (!src || !base) return null;
      const p = buildProduct(src, registry, variantId);
      p.collections = base.collections;
      return p;
    },
    variantsById,
    collections,
    blogs,
    pages,
    linklistsSrc: req('linklists.json'),
    carts: req('carts.json'),
    missingGifts,
    imageNames() {
      const names = [];
      for (const p of productsSrc) {
        for (const m of p.media || []) {
          if (m.name) names.push(m.name);
          if (m.preview && m.preview.name) names.push(m.preview.name);
        }
        for (const v of p.variants || []) if (v.featured_image) names.push(v.featured_image.name);
      }
      return names;
    },
  };
}

function allImageNamesFromMock(mockDir) {
  const names = [];
  const add = (n) => n && names.push(n);
  const prods = readJsonFile(path.join(mockDir, 'products.json'), []);
  for (const p of prods) {
    for (const m of p.media || []) {
      add(m.name);
      if (m.preview) add(m.preview.name);
    }
    for (const v of p.variants || []) if (v.featured_image) add(v.featured_image.name);
  }
  for (const b of readJsonFile(path.join(mockDir, 'blogs.json'), [])) for (const a of b.articles || []) if (a.image) add(a.image.name);
  for (const c of readJsonFile(path.join(mockDir, 'collections.json'), [])) if (c.image) add(c.image.name);
  return names;
}

module.exports = { loadStore, handleMap, hidden, allImageNamesFromMock, buildProduct };
