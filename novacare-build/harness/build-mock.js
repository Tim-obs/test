#!/usr/bin/env node
'use strict';
// Builds harness/mock/*.json (Shopify-shaped mock store data) from the crawl of the live site
// (scratchpad src/json + src/html) and the Nova media maps. Re-run after the crawl changes:
//   node harness/build-mock.js [--src <scratchpad>/src] [--out harness/mock]
const fs = require('fs');
const path = require('path');
const { ImageRegistry } = require('./lib/images');
const { HARNESS_DIR, BUILD_DIR, SCRATCH_DIR, parseArgs, writeJsonFile, decodeEntities, stripHtml, hash32, takeWarnings, warn } = require('./lib/util');

const args = parseArgs(process.argv.slice(2));
const SRC = path.resolve(args.src || path.join(SCRATCH_DIR, 'src'));
const OUT = path.resolve(args.out || path.join(HARNESS_DIR, 'mock'));
const TGT = path.join(SCRATCH_DIR, 'tgt', 'products.json');
const IMAGE_MAP = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, 'docs', 'image_map.json'), 'utf8'));
const VIDEOS = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, 'docs', 'nova_videos.json'), 'utf8'));
const VIDEO_BY_ID = new Map(VIDEOS.map((v) => [v.video_id, v]));

const MAIN_HANDLE = 'novacare-anti-choking-device';
const LIVE_MAIN_HANDLE = 'novacare-one-button-anti-choking-device';
const NOVA_MAIN = {
  id: 15699709067500,
  title: 'Novacare Anti Choking Device',
  options: [
    { name: 'Specifications', position: 1, values: ['Automatic Anti Choking Device'] },
    { name: 'quantity', position: 2, values: ['1PCS', '2PCS', '3PCS'] },
  ],
  variants: [
    { id: 68781809860844, option1: 'Automatic Anti Choking Device', option2: '1PCS', price: 5999, sku: 'CJYD289822501AZ' },
    { id: 68781809893612, option1: 'Automatic Anti Choking Device', option2: '2PCS', price: 11998, sku: 'CJYD289822502BY' },
    { id: 68781809926380, option1: 'Automatic Anti Choking Device', option2: '3PCS', price: 16997, sku: 'CJYD289822503CX' },
  ],
};

const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(SRC, rel));

// ------------------------------------------------------------------ helpers
function fileKey(url) {
  const s = String(url || '').split('?')[0];
  const i = s.lastIndexOf('/files/');
  if (i >= 0) return decodeURIComponent(s.slice(i + 7));
  const j = s.lastIndexOf('/');
  return decodeURIComponent(s.slice(j + 1));
}

function novaName(url) {
  const key = fileKey(url);
  if (IMAGE_MAP[key]) return IMAGE_MAP[key];
  const base = key.split('/').pop();
  if (IMAGE_MAP[base]) return IMAGE_MAP[base];
  return null;
}

function mapHandle(h) {
  return h === LIVE_MAIN_HANDLE ? MAIN_HANDLE : h;
}

// Rewrites merchant HTML: live-domain links -> relative, live CDN images -> Nova CDN (when mapped). Links that point at
// https://www.claudeusercontent.com/<store path> (a wrong host pasted on live, 17 links in 6 News posts) become relative
// too, as tomorrow's article payloads do after the R6b fix P2 (specs/r6/fix_tomorrow_payloads.py).
function rewriteContent(html) {
  return String(html || '')
    .replace(/(?:https?:)?\/\/(?:novacareus\.com\/cdn\/shop\/(?:files|articles|products)|cdn\.shopify\.com\/s\/files\/1\/0791\/6873\/3417\/(?:files|articles|products))\/([^"'\s)?]+)(\?[^"'\s)]*)?/g, (m, name) => {
      const n = IMAGE_MAP[decodeURIComponent(name)] || IMAGE_MAP[decodeURIComponent(name).split('/').pop()];
      return n ? `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/${n}` : m;
    })
    .replace(/https?:\/\/(?:www\.)?novacareus\.com(?=\/|["'])/g, '')
    .replace(/https?:\/\/(?:www\.)?claudeusercontent\.com(?=\/)/g, '')
    .replace(new RegExp(`/products/${LIVE_MAIN_HANDLE}`, 'g'), `/products/${MAIN_HANDLE}`);
}

function rewriteUrl(u) {
  let url = String(u || '').replace(/^https?:\/\/(?:www\.)?novacareus\.com/, '') || '/';
  url = url.replace(`/products/${LIVE_MAIN_HANDLE}`, `/products/${MAIN_HANDLE}`);
  // The live order-tracking app page is replaced by the native page /pages/track-order (CONVENTIONS).
  if (/^\/apps\/track-my-order/.test(url)) url = '/pages/track-order';
  return url;
}

// Template suffixes Nova will assign tomorrow (CONVENTIONS "Template names").
const PRODUCT_SUFFIX = {
  'adult-mask-child-mask': 'accessory', 'universal-guide-tube': 'accessory', 'express-shipping-protection': 'accessory',
  'free-2-years-warranty': 'accessory', 'novacare-fire-guard': 'fire-guard', 'novacare-family-hero-kit': 'family-hero-kit',
  'novacare-emergency-access-pouch': 'pouch', 'novacare-emergency-fire-blanket': 'fire-blanket',
  'novacare-first-aid-kit': 'first-aid-kit', 'xl-mask-extended-coverage': 'xl-mask',
  'novacare-2-in-1-day-night-anti-glare-visor': 'visor',
};
// CONVENTIONS: contact-us uses the default page.json (renders page.content); page.contact.json exists for a contact form.
const PAGE_SUFFIX = { 'track-order': 'track-order' };

// Inner HTML of the element whose opening tag starts at `start` (balanced on the same tag name;
// script/style/comment content is skipped while counting).
function innerOf(html, start) {
  const open = html.slice(start).match(/^<([a-z0-9]+)[^>]*>/i);
  if (!open) return null;
  const tag = open[1].toLowerCase();
  const re = new RegExp(`<script[\\s\\S]*?</script>|<style[\\s\\S]*?</style>|<!--[\\s\\S]*?-->|<${tag}\\b[^>]*>|</${tag}>`, 'gi');
  re.lastIndex = start + open[0].length;
  let depth = 1;
  let m;
  while ((m = re.exec(html))) {
    const t = m[0].toLowerCase();
    if (t.startsWith('<script') || t.startsWith('<style') || t.startsWith('<!--')) continue;
    if (t.startsWith(`</${tag}`)) depth--;
    else depth++;
    if (depth === 0) return html.slice(start + open[0].length, m.index);
  }
  return null;
}

function textOf(html) {
  return decodeEntities(stripHtml(html)).replace(/\s+/g, ' ').trim();
}

function sectionHtml(html, idPart) {
  const i = html.indexOf(idPart);
  if (i < 0) return null;
  const start = html.lastIndexOf('<', i);
  return innerOf(html, start);
}

// ------------------------------------------------------------------ products
function convertMedia(js) {
  const media = [];
  for (const m of js.media || []) {
    if (m.media_type === 'image') {
      const name = novaName(m.src);
      if (!name) {
        warn(`product ${js.handle}: image ${fileKey(m.src)} not in docs/image_map.json (skipped)`);
        continue;
      }
      media.push({ media_type: 'image', id: m.id, name, alt: m.alt || null });
    } else if (m.media_type === 'video') {
      const src0 = (m.sources || [])[0] || {};
      const vid = (String(src0.url || '').match(/\/vp\/([0-9a-f]{32})\//) || [])[1];
      const nv = vid && VIDEO_BY_ID.get(vid);
      const preview = m.preview_image ? novaName(m.preview_image.src) : null;
      if (!nv) warn(`product ${js.handle}: video ${vid} not in docs/nova_videos.json (live sources kept)`);
      media.push({
        media_type: 'video', id: m.id, alt: m.alt || null, aspect_ratio: m.aspect_ratio, duration: m.duration,
        preview: preview ? { name: preview } : nv && nv.preview_url ? { name: fileKey(nv.preview_url) } : null,
        sources: nv ? nv.sources.map((s) => ({ format: s.format, mime_type: s.mimeType || s.mime_type, width: s.width, height: s.height, url: s.url })) : m.sources,
      });
    }
  }
  return media;
}

function convertProduct(js) {
  return {
    id: js.id, title: js.title, handle: js.handle, vendor: js.vendor, type: js.type || '', tags: js.tags || [],
    description: rewriteContent(js.description), published_at: js.published_at, created_at: js.created_at,
    options: (js.options || []).map((o, i) => ({ name: o.name, position: o.position || i + 1, values: o.values })),
    variants: (js.variants || []).map((v) => ({
      id: v.id, title: v.title, option1: v.option1, option2: v.option2, option3: v.option3, sku: v.sku || '', barcode: v.barcode || null,
      price: v.price, compare_at_price: v.compare_at_price || null, available: v.available !== false, requires_shipping: v.requires_shipping !== false,
      taxable: v.taxable !== false, weight: v.weight || 0, inventory_management: v.inventory_management || null,
      featured_image: v.featured_image && novaName(v.featured_image.src) ? { name: novaName(v.featured_image.src), alt: v.featured_image.alt || null } : null,
    })),
    media: convertMedia(js),
    template_suffix: PRODUCT_SUFFIX[js.handle] || null,
    source: `live /products/${js.handle}`,
  };
}

function buildProducts() {
  const list = JSON.parse(read('json/products.json'));
  const products = [];
  for (const p of list) {
    const f = `json/product_${p.handle}.js.json`;
    if (!exists(f)) {
      warn(`no ${f}; product ${p.handle} skipped`);
      continue;
    }
    const js = JSON.parse(read(f));
    if (p.handle === LIVE_MAIN_HANDLE) {
      const live = convertProduct(js);
      let tgt = null;
      if (fs.existsSync(TGT)) {
        try {
          tgt = (JSON.parse(fs.readFileSync(TGT, 'utf8')).products || []).find((x) => x.handle === MAIN_HANDLE) || null;
        } catch (e) {
          tgt = null;
        }
      }
      products.unshift({
        ...live,
        id: NOVA_MAIN.id,
        handle: MAIN_HANDLE,
        title: (tgt && tgt.title) || NOVA_MAIN.title,
        vendor: (tgt && tgt.vendor) || live.vendor,
        type: (tgt && tgt.product_type) || '',
        tags: tgt && Array.isArray(tgt.tags) ? tgt.tags : [],
        description: tgt && tgt.body_html ? tgt.body_html : live.description,
        published_at: (tgt && tgt.published_at) || live.published_at,
        created_at: (tgt && tgt.created_at) || live.created_at,
        options: NOVA_MAIN.options,
        variants: NOVA_MAIN.variants.map((v) => ({ ...v, title: `${v.option1} / ${v.option2}`, option3: null, compare_at_price: null, available: true, requires_shipping: true, taxable: true, barcode: null, weight: 0, inventory_management: null, featured_image: null })),
        template_suffix: null,
        is_main: true,
        live_handle: LIVE_MAIN_HANDLE,
        live_title: js.title,
        source: `Nova facts (${tgt ? 'tgt/products.json' : 'hardcoded'}) + live media of /products/${LIVE_MAIN_HANDLE} mapped to the Nova CDN`,
      });
    } else {
      products.push(convertProduct(js));
    }
  }
  return products;
}

// ------------------------------------------------------------------ collections
function productOrder(htmlFile) {
  if (!exists(htmlFile)) return [];
  const html = read(htmlFile);
  const out = [];
  for (const m of html.matchAll(/href="\/products\/([^"?#]+)"/g)) {
    const h = mapHandle(decodeURIComponent(m[1]));
    if (!out.includes(h)) out.push(h);
  }
  return out;
}

function buildCollections(products) {
  const handles = new Set(products.map((p) => p.handle));
  const all = productOrder('html/collections__all.html').filter((h) => handles.has(h));
  for (const p of products) if (!all.includes(p.handle)) all.push(p.handle);
  const front = productOrder('html/collections__frontpage.html').filter((h) => handles.has(h));
  return [
    { id: 1001, handle: 'all', title: 'Products', description: '', products: all, image: null, sort_order: 'manual' },
    { id: 1002, handle: 'frontpage', title: 'Home page', description: '', products: front.length ? front : [MAIN_HANDLE], image: null, sort_order: 'manual' },
  ];
}

// ------------------------------------------------------------------ blogs
function articleImage(blog, handle) {
  const f = `html/blogs__${blog}__${handle}.html`;
  if (!exists(f)) return null;
  const html = read(f);
  const m = html.match(/<meta property="og:image" content="([^"]+)"/);
  if (!m) return null;
  const name = novaName(m[1]);
  if (!name) warn(`article ${blog}/${handle}: og:image ${fileKey(m[1])} not in image map`);
  return name ? { name } : null;
}

function buildBlogs() {
  const blogs = [];
  for (const [handle, fallbackTitle] of [['news', 'News'], ['saved-lives', 'Life Saved Stories']]) {
    const seen = new Map();
    const files = fs.readdirSync(path.join(SRC, 'json')).filter((f) => f.startsWith(`blog_${handle}_p`) && f.endsWith('.atom')).sort();
    for (const f of files) {
      const xml = read(`json/${f}`);
      for (const e of xml.split('<entry>').slice(1)) {
        const get = (tag) => {
          const m = e.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
          return m ? m[1].trim() : '';
        };
        const cdata = (s) => s.replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
        const link = (e.match(/<link rel="alternate" type="text\/html" href="([^"]+)"/) || [])[1] || get('id');
        const ah = decodeURIComponent(link.split('/').pop());
        if (seen.has(ah)) continue;
        const summary = cdata(get('summary')).replace(/<p>\s*<a class="read-more"[\s\S]*?<\/a>\s*<\/p>\s*$/, '');
        seen.set(ah, {
          id: hash32(`${handle}/${ah}`), handle: ah, title: decodeEntities(get('title')),
          author: decodeEntities((e.match(/<author>\s*<name>([\s\S]*?)<\/name>/) || [])[1] || ''),
          published_at: get('published'), updated_at: get('updated'), created_at: get('published'),
          excerpt: rewriteContent(summary.trim()), content: rewriteContent(cdata(get('content'))),
          image: articleImage(handle, ah), tags: [],
        });
      }
    }
    let title = fallbackTitle;
    if (exists(`html/blogs__${handle}.html`)) {
      const m = read(`html/blogs__${handle}.html`).match(/<h1 class="title--primary">([\s\S]*?)<\/h1>/);
      if (m) title = textOf(m[1]);
    }
    const articles = [...seen.values()].sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)));
    blogs.push({ id: hash32(`blog/${handle}`), handle, title, articles });
  }
  return blogs;
}

// ------------------------------------------------------------------ pages & policies
function buildPages() {
  const pages = [];
  for (const f of fs.readdirSync(path.join(SRC, 'html')).filter((x) => /^pages__.+\.html$/.test(x)).sort()) {
    const handle = f.replace(/^pages__/, '').replace(/\.html$/, '');
    if (handle === 'does-not-exist-404') continue;
    const html = read(`html/${f}`);
    const mainIdx = html.search(/id="shopify-section-template--\d+__main"/);
    if (mainIdx < 0) {
      warn(`page ${handle}: main section not found`);
      continue;
    }
    const main = html.slice(mainIdx);
    const h1 = main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    const rteIdx = main.indexOf('<div class="rte"');
    const content = rteIdx >= 0 ? innerOf(main, rteIdx) : '';
    pages.push({ id: hash32(`page/${handle}`), handle, title: h1 ? textOf(h1[1]) : handle, content: rewriteContent((content || '').trim()), template_suffix: PAGE_SUFFIX[handle] || null, published_at: null });
  }
  if (!pages.some((p) => p.handle === 'track-order')) {
    // Native replacement of the live /apps/track-my-order app page (page.track-order.json renders the form).
    pages.push({ id: hash32('page/track-order'), handle: 'track-order', title: 'Track Your Order', content: '', template_suffix: 'track-order', published_at: null, note: 'not on the live site (app page there); created on Nova tomorrow' });
  }
  return pages;
}

function buildPolicies() {
  const out = [];
  for (const f of fs.readdirSync(path.join(SRC, 'html')).filter((x) => /^policies__.+\.html$/.test(x)).sort()) {
    const handle = f.replace(/^policies__/, '').replace(/\.html$/, '');
    const html = read(`html/${f}`);
    const t = html.indexOf('<div class="shopify-policy__title"');
    const b = html.indexOf('<div class="shopify-policy__body"');
    const title = t >= 0 ? textOf(innerOf(html, t) || '') : handle;
    const body = b >= 0 ? innerOf(html, b) : '';
    out.push({ handle, title, url: `/policies/${handle}`, body: rewriteContent((body || '').trim()) });
  }
  return out;
}

// ------------------------------------------------------------------ menus
function buildLinklists() {
  const html = read('html/home.html');
  const lists = {};
  const nav = html.match(/<nav[^>]*\bid="HeaderDrawer_Menu[^"]*"[^>]*>([\s\S]*?)<\/nav>/) || html.match(/<nav class="header__inline-menu"[^>]*>([\s\S]*?)<\/nav>/);
  const links = [];
  if (nav) {
    for (const m of nav[1].matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) links.push({ title: textOf(m[2]), url: rewriteUrl(decodeEntities(m[1])), links: [] });
  } else warn('main-menu: header drawer nav not found in home.html');
  lists['main-menu'] = { title: 'Main menu', links };
  const fIdx = html.search(/id="shopify-section-sections--\d+__footer"/);
  const footer = fIdx >= 0 ? html.slice(fIdx) : '';
  const cols = [];
  for (const m of footer.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>\s*(?:<style[\s\S]*?<\/style>\s*)*<ul[^>]*>([\s\S]*?)<\/ul>/g)) {
    cols.push({ title: textOf(m[1]), links: [...m[2].matchAll(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((x) => ({ title: textOf(x[2]), url: rewriteUrl(decodeEntities(x[1])), links: [] })) });
  }
  if (cols[0]) {
    lists.footer = { title: cols[0].title, links: cols[0].links };
    lists['customer-care'] = { title: cols[0].title, links: cols[0].links };
  } else warn('footer menu not found in home.html');
  if (cols[1]) lists.terms = { title: cols[1].title, links: cols[1].links };
  return lists;
}

// ------------------------------------------------------------------ carts
function buildCarts(products) {
  const byId = new Map(products.map((p) => [String(p.id), p]));
  const mainV1 = NOVA_MAIN.variants[0].id;
  const gifts = [];
  const offerFile = path.join(SRC, 'apps', 'offers', `${LIVE_MAIN_HANDLE}.json`);
  if (fs.existsSync(offerFile)) {
    try {
      const s = JSON.parse(fs.readFileSync(offerFile, 'utf8')).deal_block_settings[0].settings;
      const bar = s.dealBars.find((b) => b.quantity === 2) || s.dealBars[1];
      for (const g of bar.freeGifts || []) if (g.giftType === 'product') gifts.push({ pid: g.productGID.split('/').pop(), qty: g.quantity || 1, text: g.text });
      for (const g of (s.progressiveGifts && s.progressiveGifts.gifts) || []) if (g.giftType === 'product' && g.unlockAtBar <= 2) gifts.push({ pid: g.productGID.split('/').pop(), qty: g.quantity || 1, text: g.title });
    } catch (e) {
      warn(`offer file unreadable (${e.message}); using default gift list`);
    }
  }
  if (!gifts.length) {
    for (const [h, q] of [['novacare-emergency-access-pouch', 2], ['adult-mask-child-mask', 2], ['universal-guide-tube', 2], ['free-2-years-warranty', 1]]) {
      const p = products.find((x) => x.handle === h);
      if (p) gifts.push({ pid: String(p.id), qty: q });
    }
  }
  const giftLines = gifts
    .map((g) => {
      const p = byId.get(String(g.pid));
      if (!p) return null;
      // docs/CONTRACTS.md section 2: gift lines carry _nc_gift = "1" and _nc_bundle = tier title.
      return { variant_id: p.variants[0].id, quantity: g.qty, properties: { _nc_gift: '1', _nc_bundle: 'Buy 2' }, note: `${p.handle} (${g.text || 'gift'})` };
    })
    .filter(Boolean);
  // Gift-line test carts (docs/CONTRACTS.md section 2; tomorrow/VERIFY T1/T2). Variant ids by handle.
  const vid = (h) => {
    const p = products.find((x) => x.handle === h);
    return p ? p.variants[0].id : null;
  };
  const gift = (h, qty, title, id, extra = {}) => ({ variant_id: vid(h), quantity: qty, properties: { _nc_gift: '1', _nc_bundle: title, _nc_bundle_id: id, ...extra } });
  const withIds = (lines) => lines.filter((l) => l.variant_id != null);
  return {
    empty: { description: 'Empty cart', lines: [] },
    device1: { description: '1 x device (1PCS variant)', lines: [{ variant_id: mainV1, quantity: 1 }] },
    device2gifts: {
      description: '2 x device (1PCS, _nc_bundle "Buy 2") + free gift lines (_nc_gift "1") at $0 through a simulated automatic discount; gifts drop out with --missing-gifts',
      lines: [{ variant_id: mainV1, quantity: 2, properties: { _nc_bundle: 'Buy 2' } }, ...giftLines.map(({ note, ...l }) => l)],
      gift_notes: giftLines.map((l) => l.note),
    },
    giftCharged: {
      description: 'Buy 1 device (bundle id b1) + its mask, tube and warranty gifts, plus 2 pouch gift units left from a removed "Buy 2" (bundle id b2). Default discounts "bxgy" (native D1-D4): the pouch gift line is charged.',
      discounts: 'bxgy',
      lines: withIds([
        { variant_id: mainV1, quantity: 1, properties: { _nc_bundle: 'Buy 1', _nc_bundle_id: 'b1' } },
        gift('adult-mask-child-mask', 1, 'Buy 1', 'b1'),
        gift('universal-guide-tube', 1, 'Buy 1', 'b1'),
        gift('free-2-years-warranty', 1, 'Buy 1', 'b1', { _nc_reward: '1' }),
        gift('novacare-emergency-access-pouch', 2, 'Buy 2', 'b2'),
      ]),
    },
    pouchMix: {
      description: 'Buy 2 devices (bundle id b3) + gifts, plus 1 pouch and 1 Express Shipping Protection bought as add-ons (_nc_addon). Default discounts "bxgy-reverse": the add-on pouch takes a free unit first, so 1 gift pouch unit is charged.',
      discounts: 'bxgy-reverse',
      lines: withIds([
        { variant_id: mainV1, quantity: 2, properties: { _nc_bundle: 'Buy 2', _nc_bundle_id: 'b3' } },
        gift('novacare-emergency-access-pouch', 2, 'Buy 2', 'b3'),
        gift('adult-mask-child-mask', 2, 'Buy 2', 'b3'),
        gift('universal-guide-tube', 2, 'Buy 2', 'b3'),
        gift('free-2-years-warranty', 1, 'Buy 2', 'b3', { _nc_reward: '1' }),
        { variant_id: vid('novacare-emergency-access-pouch'), quantity: 1, properties: { _nc_addon: '1' } },
        { variant_id: vid('express-shipping-protection'), quantity: 1, properties: { _nc_addon: '1' } },
      ]),
    },
  };
}

// ------------------------------------------------------------------ shop
function buildShop(policies) {
  const home = read('html/home.html');
  const desc = (home.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  return {
    name: 'NovaCare', email: 'support@novacareus.com', customer_email: 'support@novacareus.com', phone: '', currency: 'USD',
    money_format: '${{amount}}', money_with_currency_format: '${{amount}} USD', url: 'https://novahcare.us', secure_url: 'https://novahcare.us',
    domain: 'novahcare.us', permanent_domain: 'nova-preview.myshopify.com', description: decodeEntities(desc), locale: 'en', id: 86899884268,
    enabled_payment_types: ['american_express', 'apple_pay', 'diners_club', 'discover', 'google_pay', 'master', 'paypal', 'shopify_pay', 'visa'],
    enabled_currencies: [{ iso_code: 'USD', name: 'United States Dollar', symbol: '$' }], accepts_gift_cards: true,
    customer_accounts_enabled: true, customer_accounts_optional: true, taxes_included: false,
    published_locales: [{ iso_code: 'en', name: 'English', endonym_name: 'English', primary: true, root_url: '/' }],
    address: { address1: '', city: '', country: 'United States', country_code: 'US', province: '', zip: '', summary: 'United States' },
    brand: { logo: null, square_logo: null, colors: {}, short_description: '', slogan: '', metafields: {} },
    policies,
  };
}

// ------------------------------------------------------------------ main
async function main() {
  if (!fs.existsSync(SRC)) throw new Error(`crawl source not found: ${SRC}`);
  const products = buildProducts();
  const collections = buildCollections(products);
  const blogs = buildBlogs();
  const pages = buildPages();
  const policies = buildPolicies();
  const linklists = buildLinklists();
  const carts = buildCarts(products);
  const shop = buildShop(policies);
  const gifts = carts.device2gifts.lines.slice(1).map((l) => (products.find((p) => p.variants.some((v) => v.id === l.variant_id)) || {}).handle);
  const meta = {
    note: 'Generated by harness/build-mock.js - do not edit by hand (edit the script and re-run).',
    built_at: new Date().toISOString(),
    source: SRC,
    main_product_handle: MAIN_HANDLE,
    main_product_live_handle: LIVE_MAIN_HANDLE,
    gift_handles: gifts,
    products: products.map((p) => p.handle),
    blogs: Object.fromEntries(blogs.map((b) => [b.handle, b.articles.length])),
    pages: pages.map((p) => p.handle),
    linklists: Object.keys(linklists),
  };
  fs.mkdirSync(OUT, { recursive: true });
  writeJsonFile(path.join(OUT, 'products.json'), products);
  writeJsonFile(path.join(OUT, 'collections.json'), collections);
  writeJsonFile(path.join(OUT, 'blogs.json'), blogs);
  writeJsonFile(path.join(OUT, 'pages.json'), pages);
  writeJsonFile(path.join(OUT, 'linklists.json'), linklists);
  writeJsonFile(path.join(OUT, 'carts.json'), carts);
  writeJsonFile(path.join(OUT, 'shop.json'), shop);
  writeJsonFile(path.join(OUT, 'meta.json'), meta);

  // Prefetch Nova image dimensions into harness/cache/images.json.
  const names = [];
  for (const p of products) for (const m of p.media) names.push(m.name, m.preview && m.preview.name);
  for (const b of blogs) for (const a of b.articles) if (a.image) names.push(a.image.name);
  const reg = new ImageRegistry();
  await reg.ensure(names.filter(Boolean));
  const missing = names.filter((n) => n && !reg.has(n));

  console.log(`mock written to ${OUT}`);
  console.log(`  products: ${products.length} (main: ${MAIN_HANDLE}, ${products[0].media.length} media)`);
  console.log(`  collections: ${collections.map((c) => `${c.handle}(${c.products.length})`).join(', ')}`);
  console.log(`  blogs: ${blogs.map((b) => `${b.handle}(${b.articles.length})`).join(', ')}`);
  console.log(`  pages: ${pages.length}, policies: ${policies.length}, menus: ${Object.keys(linklists).join(', ')}`);
  console.log(`  carts: ${Object.keys(carts).join(', ')} (gifts: ${gifts.join(', ')})`);
  console.log(`  image sizes cached: ${names.filter(Boolean).length - missing.length}/${names.filter(Boolean).length}`);
  const w = takeWarnings();
  if (w.length) console.log(`warnings (${w.length}):\n  - ${w.join('\n  - ')}`);
}

main().catch((e) => {
  console.error(e.stack || e.message);
  process.exit(1);
});
