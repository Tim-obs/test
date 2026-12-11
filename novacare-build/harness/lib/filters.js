'use strict';
// Shopify filters for LiquidJS. Three groups:
//  - ALLOWED: standard Liquid + the Shopify filters listed under "Allowed Liquid" in docs/CONVENTIONS.md
//  - EXTENDED: real Shopify filters outside that list; they render, but print a one-time note so builders ask first
//  - REMOVED: LiquidJS-only filters that do not exist on Shopify (they fail like any unknown filter)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const liquidjs = require('liquidjs');
const { escapeHtml, handleize, warn } = require('./util');
const { imageUrlFilter, imageTagFilter, imgUrlFilter, toImage, kwargs, NOVA_FILES_BASE, ImageDrop, VideoDrop } = require('./images');
const { colorFilters } = require('./colors');
const { fontFace, fontUrl, fontModify } = require('./fonts');
const { makeMoneyFilters } = require('./money');

const STANDARD = [
  'abs', 'append', 'at_least', 'at_most', 'base64_decode', 'base64_encode', 'capitalize', 'ceil', 'compact', 'concat', 'date',
  'default', 'divided_by', 'downcase', 'escape', 'escape_once', 'find', 'find_index', 'first', 'floor', 'has', 'hmac_sha256',
  'join', 'last', 'lstrip', 'map', 'minus', 'modulo', 'newline_to_br', 'plus', 'prepend', 'reject', 'remove', 'remove_first',
  'remove_last', 'replace', 'replace_first', 'replace_last', 'reverse', 'round', 'rstrip', 'sha256', 'size', 'slice', 'sort',
  'sort_natural', 'split', 'strip', 'strip_html', 'strip_newlines', 'sum', 'times', 'truncate', 'truncatewords', 'uniq',
  'upcase', 'url_decode', 'url_encode', 'where',
];
const REMOVED = [
  'array_to_sentence_string', 'cgi_escape', 'date_to_long_string', 'date_to_rfc822', 'date_to_string', 'date_to_xmlschema',
  'find_exp', 'find_index_exp', 'group_by', 'group_by_exp', 'has_exp', 'inspect', 'jsonify', 'normalize_whitespace',
  'number_of_words', 'pop', 'push', 'raw', 'reject_exp', 'sample', 'shift', 'slugify', 'squish', 'to_integer', 'unshift',
  'uri_escape', 'where_exp', 'xml_escape',
];

const DATE_FORMATS = {
  abbreviated_date: '%b %d, %Y', basic: '%m/%d/%Y', date: '%B %-d, %Y', date_at_time: '%B %d, %Y at %-l:%M %P',
  default: '%a, %b %d, %Y, %-l:%M %P', long: '%B %d, %Y, %-l:%M %P', month_day_year: '%B %d, %Y', on_date: 'on %B %d, %Y',
  short: '%d %b %H:%M', month_year: '%B %Y',
};

function placeholderSvg(name, cls) {
  const label = escapeHtml(String(name || 'image'));
  return (
    `<svg${cls ? ` class="${escapeHtml(cls)}"` : ''} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 525.5 525.5" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label} placeholder">` +
    '<rect width="525.5" height="525.5" fill="#ececec"/><path d="M0 0l525.5 525.5M525.5 0L0 525.5" stroke="#d6d6d6" stroke-width="2"/>' +
    `<text x="262.75" y="270" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#9a9a9a">${label}</text></svg>`
  );
}

function paymentSvg(type, cls) {
  const label = String(type || '').replace(/_/g, ' ');
  const short = { american_express: 'AMEX', apple_pay: 'Pay', diners_club: 'Diners', discover: 'Discover', google_pay: 'G Pay', master: 'MC', paypal: 'PayPal', shopify_pay: 'shop', visa: 'VISA' }[type] || label;
  return (
    `<svg${cls ? ` class="${escapeHtml(cls)}"` : ''} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 24" width="38" height="24" role="img" aria-labelledby="pi-${escapeHtml(type)}"><title id="pi-${escapeHtml(type)}">${escapeHtml(label)}</title>` +
    '<rect x="0.5" y="0.5" width="37" height="23" rx="3" fill="#fff" stroke="#d9d9d9"/>' +
    `<text x="19" y="15.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="7.5" font-weight="700" fill="#1a1f71">${escapeHtml(short)}</text></svg>`
  );
}

function toDate(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return v;
  if (v === 'now' || v === 'today') return new Date();
  const d = new Date(typeof v === 'number' ? v * 1000 : v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function registerFilters(engine, h) {
  const origDate = liquidjs.filters.date;
  for (const name of REMOVED) delete engine.filters[name];
  const extendedNoted = new Set();
  const ext = (name, fn) => {
    engine.registerFilter(name, function (...args) {
      if (!extendedNoted.has(name)) {
        extendedNoted.add(name);
        warn(`filter "${name}" is a real Shopify filter but not in CONVENTIONS "Allowed Liquid" (rendered anyway; ask the orchestrator before relying on it)`);
      }
      return fn.apply(this, args);
    });
  };
  const reg = (name, fn) => engine.registerFilter(name, fn);
  const money = makeMoneyFilters(() => h.store.shop);

  // ---- standard-filter fixes (Ruby Liquid semantics)
  // LiquidJS's default() unwraps Drops through valueOf(), so `media.preview_image | default: product.featured_image`
  // returned a URL string instead of the image object. Shopify returns the input object itself when it is not
  // nil / false / empty.
  reg('default', function (v, def, ...args) {
    const { named } = kwargs(args);
    const prim = v instanceof liquidjs.Drop ? v.valueOf() : v;
    if (prim === false) return named.allow_false ? false : def;
    if (prim == null) return def;
    if ((typeof prim === 'string' || Array.isArray(prim)) && prim.length === 0) return def;
    if (prim instanceof liquidjs.Drop && typeof prim.valueOf === 'function' && prim.valueOf() == null) return def;
    if (prim && typeof prim === 'object' && !(prim instanceof liquidjs.Drop) && !Array.isArray(prim) && Object.keys(prim).length === 0 && Object.getPrototypeOf(prim) === Object.prototype) return def;
    return v;
  });
  reg('divided_by', function (v, arg) {
    const a = Number(v);
    const b = Number(arg);
    const tok = this.token && this.token.args && this.token.args[0];
    const literalFloat = tok && typeof tok.getText === 'function' && /\./.test(tok.getText()) && tok.constructor.name === 'NumberToken';
    if (Number.isInteger(a) && Number.isInteger(b) && !literalFloat) return Math.floor(a / b);
    return a / b;
  });
  reg('modulo', (v, arg) => {
    const a = Number(v);
    const b = Number(arg);
    const r = a % b;
    return r !== 0 && r < 0 !== b < 0 ? r + b : r;
  });
  reg('date', function (v, ...args) {
    const { named, positional } = kwargs(args);
    let fmt = positional[0];
    if (named.format) {
      const loc = h.translation(`date_formats.${named.format}`);
      fmt = typeof loc === 'string' ? loc : DATE_FORMATS[named.format] || '%B %d, %Y';
    }
    if (fmt == null || fmt === '') return v;
    const d = toDate(v);
    if (!d) return v;
    return origDate.call(this, d, fmt);
  });
  reg('json', (v) => {
    const s = JSON.stringify(v === undefined ? null : v);
    return (s === undefined ? 'null' : s).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
  });

  // ---- allowed Shopify filters
  reg('handleize', (v) => handleize(v));
  reg('handle', (v) => handleize(v));
  reg('url_escape', (v) => encodeURI(String(v == null ? '' : v)));
  reg('url_param_escape', (v) => encodeURI(String(v == null ? '' : v)).replace(/&/g, '%26'));
  reg('pluralize', (n, singular, plural) => (Number(n) === 1 ? singular : plural));
  reg('t', (key, ...args) => h.translate(key, args));
  reg('asset_url', (file) => h.assetUrl(file));
  reg('image_url', imageUrlFilter);
  reg('image_tag', imageTagFilter);
  reg('img_url', imgUrlFilter);
  for (const k of ['money', 'money_with_currency', 'money_without_trailing_zeros']) reg(k, money[k]);
  reg('stylesheet_tag', (url, ...args) => {
    const { named } = kwargs(args);
    if (!url) return '';
    return `<link href="${escapeHtml(url)}" rel="stylesheet" type="text/css" media="${escapeHtml(named.media || 'all')}" />`;
  });
  reg('script_tag', (url) => (url ? `<script src="${escapeHtml(url)}" type="text/javascript"></script>` : ''));
  reg('placeholder_svg_tag', (name, cls) => placeholderSvg(name, cls));
  reg('font_face', fontFace);
  reg('font_url', fontUrl);
  reg('font_modify', fontModify);
  for (const k of ['color_to_rgb', 'color_modify', 'color_brightness', 'color_mix']) reg(k, colorFilters[k]);
  reg('within', (url, collection) => {
    if (!url) return url;
    if (!collection || !collection.handle) return url;
    return `/collections/${collection.handle}${String(url).startsWith('/products/') ? String(url) : '/products/' + String(url).replace(/^\//, '')}`;
  });
  reg('link_to', (text, url, title) => `<a href="${escapeHtml(url == null ? '' : url)}"${title != null ? ` title="${escapeHtml(title)}"` : ''}>${text == null ? '' : text}</a>`);
  reg('default_pagination', (paginate, ...args) => {
    if (!paginate || typeof paginate !== 'object') return '';
    const { named } = kwargs(args);
    const anchor = named.anchor || '';
    const out = [];
    if (paginate.previous) out.push(`<span class="prev"><a href="${escapeHtml(paginate.previous.url + anchor)}" title="">${named.previous || '&laquo; Previous'}</a></span>`);
    for (const part of paginate.parts || []) {
      if (part.is_link) out.push(`<span class="page"><a href="${escapeHtml(part.url + anchor)}" title="">${part.title}</a></span>`);
      else if (String(part.title) === String(paginate.current_page)) out.push(`<span class="page current">${part.title}</span>`);
      else out.push(`<span class="deco">${part.title}</span>`);
    }
    if (paginate.next) out.push(`<span class="next"><a href="${escapeHtml(paginate.next.url + anchor)}" title="">${named.next || 'Next &raquo;'}</a></span>`);
    return out.join(' ');
  });
  reg('structured_data', (obj) => h.structuredData(obj));
  reg('time_tag', function (v, ...args) {
    const { named, positional } = kwargs(args);
    const d = toDate(v);
    if (!d) return '';
    let fmt = positional[0];
    if (named.format) {
      const loc = h.translation(`date_formats.${named.format}`);
      fmt = typeof loc === 'string' ? loc : DATE_FORMATS[named.format] || '%B %d, %Y';
    }
    if (!fmt) fmt = '%a, %b %d, %Y';
    const text = origDate.call(this, d, fmt);
    const dt = named.datetime ? origDate.call(this, d, named.datetime) : d.toISOString().replace(/\.\d{3}Z$/, 'Z');
    return `<time datetime="${escapeHtml(dt)}">${text}</time>`;
  });

  // ---- extended Shopify filters (work, but are outside the CONVENTIONS list)
  ext('translate', (key, ...args) => h.translate(key, args));
  ext('money_without_currency', money.money_without_currency);
  for (const k of Object.keys(colorFilters)) if (!engine.filters[k]) ext(k, colorFilters[k]);
  ext('img_tag', (url, alt, cls) => `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt || '')}"${cls ? ` class="${escapeHtml(cls)}"` : ''} />`);
  ext('file_url', (name) => `${NOVA_FILES_BASE}${encodeURI(String(name || ''))}?v=1`);
  ext('file_img_url', (name, size) => imgUrlFilter(new ImageDrop({ name: String(name || '') }), size));
  ext('asset_img_url', (file) => h.assetUrl(file));
  ext('global_asset_url', (file) => `https://cdn.shopify.com/s/global/${file}`);
  ext('shopify_asset_url', (file) => `https://cdn.shopify.com/s/shopify/${file}`);
  ext('inline_asset_content', (file) => h.assetContent(file));
  ext('preload_tag', (url, ...args) => {
    const { named } = kwargs(args);
    return `<link href="${escapeHtml(url)}" rel="preload" as="${escapeHtml(named.as || 'style')}">`;
  });
  // payment_type_svg_tag: stub icon per payment type (real filter returns Shopify's SVG for shop.enabled_payment_types).
  reg('payment_type_svg_tag', (type, ...args) => {
    const { named, positional } = kwargs(args);
    return paymentSvg(type, named.class || positional[0]);
  });
  ext('payment_type_img_url', (type) => `https://cdn.shopify.com/s/global/payment_types/${type}.svg`);
  ext('payment_button', () => '<div data-shopify="payment-button" class="shopify-payment-button"><button class="shopify-payment-button__button shopify-payment-button__button--unbranded" type="button">Buy it now</button></div>');
  // payment_terms ({{ form | payment_terms }} inside a product form): the real filter prints <shopify-payment-terms>,
  // which Shop Pay's script fills in the browser. Stub: the same element holding a fixed-height (24px) one-line
  // placeholder text, so layout and screenshots keep the line's space.
  reg('payment_terms', (form) => {
    const p = form && form.__product;
    const v = p ? p.selected_or_first_available_variant || (p.variants && p.variants[0]) : null;
    const per = v && v.price != null ? ` of ${escapeHtml(money.money(Math.ceil(Number(v.price) / 4)))}` : '';
    return `<shopify-payment-terms variant-id="${v ? escapeHtml(v.id) : ''}" shopify-meta="{}"><span class="nc-harness-payment-terms" style="display:block;height:24px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:14px;line-height:24px;color:#5c5c5c">Pay in 4 interest-free installments${per} with Shop Pay <u>Learn more</u></span></shopify-payment-terms>`;
  });
  ext('video_tag', (video, ...args) => h.videoTag(video, kwargs(args).named));
  ext('media_tag', (media, ...args) => {
    const { named } = kwargs(args);
    if (media instanceof VideoDrop) return h.videoTag(media, named);
    const img = toImage(media);
    return img ? imageTagFilter(imageUrlFilter(img, ['width', named.image_size ? parseInt(named.image_size, 10) || 1100 : 1100]), ...Object.entries(named).filter(([k]) => k !== 'image_size')) : '';
  });
  ext('external_video_url', () => '');
  ext('external_video_tag', () => '');
  ext('camelize', (v) => String(v || '').replace(/[-_\s]+(.)?/g, (m, c) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase()));
  ext('md5', (v) => crypto.createHash('md5').update(String(v == null ? '' : v)).digest('hex'));
  ext('sha1', (v) => crypto.createHash('sha1').update(String(v == null ? '' : v)).digest('hex'));
  ext('hmac_sha1', (v, key) => crypto.createHmac('sha1', String(key || '')).update(String(v == null ? '' : v)).digest('hex'));
  ext('base64_url_safe_encode', (v) => Buffer.from(String(v == null ? '' : v)).toString('base64url'));
  ext('base64_url_safe_decode', (v) => Buffer.from(String(v == null ? '' : v), 'base64url').toString('utf8'));
  ext('weight_with_unit', (grams) => `${(Number(grams || 0) / 453.592).toFixed(1)} lb`);
  ext('highlight', (text, terms) => {
    if (!terms) return text;
    const re = new RegExp(`(${String(terms).split(/\s+/).filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    return String(text == null ? '' : text).replace(/(<[^>]*>)|([^<]+)/g, (m, tag, txt) => tag || txt.replace(re, '<strong class="highlight">$1</strong>'));
  });
  ext('highlight_active_tag', (tag) => `<span class="active">${tag}</span>`);
  ext('link_to_tag', (label, tag) => `<a href="/collections/all/${handleize(tag)}" title="Show products matching tag ${escapeHtml(tag)}">${label}</a>`);
  ext('link_to_add_tag', (label, tag) => `<a href="/collections/all/${handleize(tag)}" title="Show products matching tag ${escapeHtml(tag)}">${label}</a>`);
  ext('link_to_remove_tag', (label) => `<a href="/collections/all" title="Remove tag">${label}</a>`);
  ext('link_to_type', (type) => `<a href="/collections/types?q=${encodeURIComponent(type)}" title="${escapeHtml(type)}">${type}</a>`);
  ext('link_to_vendor', (v) => `<a href="/collections/vendors?q=${encodeURIComponent(v)}" title="${escapeHtml(v)}">${v}</a>`);
  ext('url_for_type', (type) => `/collections/types?q=${encodeURIComponent(type)}`);
  ext('url_for_vendor', (v) => `/collections/vendors?q=${encodeURIComponent(v)}`);
  ext('sort_by', (url, value) => `${String(url).split('?')[0]}?sort_by=${encodeURIComponent(value)}`);
  ext('item_count_for_variant', (cart, variantId) => ((cart && cart.items) || []).filter((i) => String(i.variant_id) === String(variantId)).reduce((s, i) => s + i.quantity, 0));
  ext('line_items_for', (cart, obj) => ((cart && cart.items) || []).filter((i) => obj && (String(i.variant_id) === String(obj.id) || String(i.product_id) === String(obj.id))));
  ext('default_errors', () => '');
  ext('metafield_text', (m) => (m && m.value != null ? String(m.value) : m == null ? '' : String(m)));
  ext('metafield_tag', (m) => (m && m.value != null ? `<span class="metafield-single_line_text_field">${escapeHtml(m.value)}</span>` : ''));
  ext('unit_price_with_measurement', (price) => money.money(price));
  ext('format_address', (a) => (a ? [a.name, a.company, a.address1, a.address2, [a.city, a.province_code, a.zip].filter(Boolean).join(' '), a.country].filter(Boolean).map((x) => escapeHtml(x)).join('<br>') : ''));
  ext('customer_login_link', (text) => `<a href="/account/login" id="customer_login_link">${text}</a>`);
  ext('customer_logout_link', (text) => `<a href="/account/logout" id="customer_logout_link">${text}</a>`);
  ext('customer_register_link', (text) => `<a href="/account/register" id="customer_register_link">${text}</a>`);
  ext('product_img_url', (img, size) => imgUrlFilter(img, size));
  ext('collection_img_url', (img, size) => imgUrlFilter(img, size));
  ext('article_img_url', (img, size) => imgUrlFilter(img, size));
}

module.exports = { registerFilters, placeholderSvg, STANDARD, REMOVED };
