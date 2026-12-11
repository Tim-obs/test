'use strict';
// The Harness: renders a Shopify theme directory offline with LiquidJS, the way Shopify does:
// JSON templates -> sections (schema defaults + template settings, blocks) -> section groups -> layout.
const fs = require('fs');
const path = require('path');
const { Liquid, Drop } = require('liquidjs');
const { ImageRegistry, VideoDrop, toImage } = require('./images');
const { loadStore, handleMap, allImageNamesFromMock } = require('./store');
const { buildCart } = require('./cart');
const { parseSchema, settingDefaults, checkUnknownSettings, resolveSettings, resolveBlocks, resolveColorSchemes } = require('./settings');
const { registerFilters } = require('./filters');
const { registerTags } = require('./tags');
const { HARNESS_DIR, DEFAULT_THEME_DIR, HarnessError, readJsonFile, parseJsonLoose, escapeHtml, stripHtml, handleize, warn, relTheme, hash32 } = require('./util');

const SHOP_HOST = 'novahcare.us';
const GROUP_NUMBERS = { 'header-group': 1, 'footer-group': 2, 'overlay-group': 3, 'aside-group': 4 };

// Storefront filtering / sorting of a collection like Shopify does server-side (?filter.v.availability=1,
// ?filter.p.product_type=..., ?sort_by=...). Two list filters (Availability, Product type) so the facets UI can be
// exercised; the original collection object is not changed.
function queryCollection(col, query) {
  if (!col) return col;
  const listOf = (v) => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).map(String);
  const avail = listOf(query['filter.v.availability']);
  const types = listOf(query['filter.p.product_type']);
  const base = col.url;
  const qs = (extra) => {
    const parts = [];
    const add = (k, vals) => vals.forEach((v) => parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(v)}`));
    add('filter.v.availability', extra.avail);
    add('filter.p.product_type', extra.types);
    if (query.sort_by) parts.push(`sort_by=${encodeURIComponent(query.sort_by)}`);
    return parts.length ? `${base}?${parts.join('&')}` : base;
  };
  const without = (list, v) => list.filter((x) => x !== v);
  let items = col.products.slice();
  if (avail.length) items = items.filter((p) => avail.includes(p.available ? '1' : '0'));
  if (types.length) items = items.filter((p) => types.includes(String(p.type || '')));
  const sorters = {
    'price-ascending': (a, b) => a.price - b.price, 'price-descending': (a, b) => b.price - a.price,
    'title-ascending': (a, b) => String(a.title).localeCompare(String(b.title)), 'title-descending': (a, b) => String(b.title).localeCompare(String(a.title)),
  };
  if (sorters[query.sort_by]) items.sort(sorters[query.sort_by]);
  const value = (paramName, v, label, count, active, list, key) => ({
    label, value: v, count, active, param_name: paramName,
    url_to_add: qs({ avail, types, [key]: [...list, v] }), url_to_remove: qs({ avail, types, [key]: without(list, v) }),
  });
  const typeValues = [...new Set(col.products.map((p) => String(p.type || '')).filter(Boolean))];
  const filters = [
    {
      label: 'Availability', param_name: 'filter.v.availability', type: 'list', presentation: 'text',
      values: [
        value('filter.v.availability', '1', 'In stock', col.products.filter((p) => p.available).length, avail.includes('1'), avail, 'avail'),
        value('filter.v.availability', '0', 'Out of stock', col.products.filter((p) => !p.available).length, avail.includes('0'), avail, 'avail'),
      ],
      url_to_remove: qs({ avail: [], types }),
    },
    {
      label: 'Product type', param_name: 'filter.p.product_type', type: 'list', presentation: 'text',
      values: typeValues.map((t) => value('filter.p.product_type', t, t, col.products.filter((p) => String(p.type) === t).length, types.includes(t), types, 'types')),
      url_to_remove: qs({ avail, types: [] }),
    },
  ];
  for (const f of filters) f.active_values = f.values.filter((v) => v.active);
  const copy = Object.assign(Object.create(Object.getPrototypeOf(col)), col);
  copy.products = items;
  copy.products_count = items.length;
  copy.filters = filters;
  copy.sort_by = query.sort_by ? String(query.sort_by) : '';
  return copy;
}

class TemplateDrop extends Drop {
  constructor({ name, suffix, directory }) {
    super();
    this.name = name;
    this.suffix = suffix || null;
    this.directory = directory || null;
  }
  valueOf() {
    return `${this.directory ? this.directory + '/' : ''}${this.name}${this.suffix ? '.' + this.suffix : ''}`;
  }
  toString() {
    return this.valueOf();
  }
  toJSON() {
    return this.valueOf();
  }
}

class LazyImagesDrop extends Drop {
  constructor(registry) {
    super();
    Object.defineProperty(this, '__registry', { value: registry, enumerable: false });
  }
  liquidMethodMissing(name) {
    const reg = this.__registry;
    return reg.ensure([String(name)]).then(() => {
      const f = reg.files[String(name)];
      return f && f.missing ? null : reg.image(String(name));
    });
  }
}

class EmptyDrop extends Drop {
  liquidMethodMissing() {
    return undefined;
  }
}

// Container of the Shopify global objects. LiquidJS answers an undefined top-level `size` with the number of keys
// of the globals object ({{ size | default: 'medium' }} printed "32"); Shopify/Ruby Liquid returns nil. For a Drop,
// liquidMethodMissing is consulted before that fallback, so unknown globals are nil as on Shopify.
class GlobalsDrop extends Drop {
  liquidMethodMissing() {
    return undefined;
  }
}

function parseTemplateName(t) {
  const full = String(t || 'index').replace(/\.(json|liquid)$/, '');
  let directory = null;
  let rest = full;
  if (full.includes('/')) {
    directory = full.slice(0, full.lastIndexOf('/'));
    rest = full.slice(full.lastIndexOf('/') + 1);
  }
  const dot = rest.indexOf('.');
  const name = dot >= 0 ? rest.slice(0, dot) : rest;
  const suffix = dot >= 0 ? rest.slice(dot + 1) : null;
  return { full, name, suffix, directory, pageType: directory ? `${directory}/${name}` : name };
}

function detectLayout(src) {
  const m = String(src).match(/\{%-?\s*layout\s+(none|'([^']+)'|"([^"]+)")\s*-?%\}/);
  if (!m) return undefined;
  return m[1] === 'none' ? null : m[2] || m[3];
}

function parseWrapper(w) {
  const m = String(w).match(/^([a-z]+)((?:[#.][\w-]+)*)((?:\[[^\]]+\])*)$/i);
  if (!m) return null;
  const tag = m[1];
  const id = (m[2].match(/#([\w-]+)/) || [])[1];
  const classes = (m[2].match(/\.[\w-]+/g) || []).map((c) => c.slice(1));
  const attrs = (m[3].match(/\[[^\]]+\]/g) || []).map((a) => {
    const [k, v] = a.slice(1, -1).split('=');
    return v == null ? k : `${k}="${escapeHtml(v.replace(/^['"]|['"]$/g, ''))}"`;
  });
  const open = `<${tag}${id ? ` id="${id}"` : ''}${classes.length ? ` class="${classes.join(' ')}"` : ''}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
  return { open, close: `</${tag}>` };
}

const COUNTRIES = [
  ['US', 'United States', 'USD', '$'], ['CA', 'Canada', 'CAD', '$'], ['GB', 'United Kingdom', 'GBP', '£'], ['AU', 'Australia', 'AUD', '$'],
  ['NZ', 'New Zealand', 'NZD', '$'], ['IE', 'Ireland', 'EUR', '€'], ['DE', 'Germany', 'USD', '$'], ['FR', 'France', 'USD', '$'],
];

class Harness {
  constructor(opts = {}) {
    this.themeDir = path.resolve(opts.themeDir || DEFAULT_THEME_DIR);
    this.mockDir = path.resolve(opts.mockDir || path.join(HARNESS_DIR, 'mock'));
    this.missingGifts = !!opts.missingGifts;
    this.cacheTemplates = opts.cache !== false;
    this.stats = { sections: [] };
    this.parsed = new Map();
  }

  async init() {
    if (!fs.existsSync(this.themeDir)) throw new HarnessError(`Theme directory not found: ${this.themeDir}`);
    this.registry = new ImageRegistry();
    await this.registry.ensure(allImageNamesFromMock(this.mockDir));
    this.store = loadStore({ mockDir: this.mockDir, registry: this.registry, missingGifts: this.missingGifts });
    this.reloadTheme();
    return this;
  }

  reloadTheme() {
    this.__sig = null;
    const loc = path.join(this.themeDir, 'locales', 'en.default.json');
    this.locale = fs.existsSync(loc) ? readJsonFile(loc) : {};
    if (!fs.existsSync(loc)) warn('locales/en.default.json missing: every | t lookup will be "translation missing"');
    const schemaFile = path.join(this.themeDir, 'config', 'settings_schema.json');
    const dataFile = path.join(this.themeDir, 'config', 'settings_data.json');
    const schema = readJsonFile(schemaFile, []);
    const data = readJsonFile(dataFile, { current: {} });
    let current = data.current || {};
    if (typeof current === 'string') current = (data.presets || {})[current] || {};
    this.settingsDefs = (Array.isArray(schema) ? schema : []).flatMap((g) => g.settings || []);
    const { sections, content_for_index, ...values } = current;
    this.settingsRaw = { ...settingDefaults(this.settingsDefs), ...values };
    this.sectionsData = sections || {};
    this.engine = this.createEngine();
    this.parsed.clear();
  }

  // LiquidJS file system: like the default one, plus a fallback for snippets that do not exist (yet).
  // Shopify renders "Liquid error: Could not find asset snippets/x.liquid" inline and carries on; the
  // harness does the same (and warns) so one missing snippet does not block a whole page.
  liquidFs() {
    const missingDir = path.join(this.themeDir, 'snippets', '__harness_missing__');
    const isMissing = (f) => String(f).startsWith(missingDir + path.sep);
    const inside = (root, file) => {
      const r = path.resolve(root);
      const f = path.resolve(file);
      return f === r || f.startsWith(r + path.sep);
    };
    const read = (f) => {
      if (!isMissing(f)) return fs.readFileSync(f, 'utf8');
      const name = path.relative(missingDir, f).replace(/\.liquid$/, '').split(path.sep).join('/');
      warn(`{% render '${name}' %}: snippets/${name}.liquid not found - rendered Shopify's inline "Liquid error" text instead`);
      return `Liquid error: Could not find asset snippets/${name.replace(/[{}%<>]/g, '')}.liquid`;
    };
    return {
      exists: async (f) => isMissing(f) || fs.existsSync(f),
      existsSync: (f) => isMissing(f) || fs.existsSync(f),
      readFile: async (f) => read(f),
      readFileSync: (f) => read(f),
      resolve: (root, file, ext) => path.resolve(root, path.extname(file) ? file : file + ext),
      contains: async (root, file) => inside(root, file),
      containsSync: (root, file) => inside(root, file),
      dirname: (f) => path.dirname(f),
      sep: path.sep,
      fallback: (file) => path.join(missingDir, `${String(file).replace(/\.liquid$/, '')}.liquid`),
    };
  }

  createEngine() {
    const engine = new Liquid({
      fs: this.liquidFs(),
      root: [this.themeDir],
      partials: [path.join(this.themeDir, 'snippets')],
      extname: '.liquid',
      relativeReference: false,
      dynamicPartials: true,
      strictFilters: true,
      strictVariables: false,
      ownPropertyOnly: true,
      cache: this.cacheTemplates,
      timezoneOffset: 'America/New_York',
    });
    registerFilters(engine, this);
    registerTags(engine, this);
    return engine;
  }

  rel(file) {
    return relTheme(this.themeDir, file);
  }

  // ------------------------------------------------------------ errors
  wrapError(e, where) {
    let cur = e;
    for (let i = 0; i < 10 && cur; i++) {
      if (cur.__harness) return cur;
      cur = cur.originalError;
    }
    let msg = (e && e.message) || String(e);
    msg = msg
      .replace(/undefined filter: ([\w-]+)/, 'Unknown filter "$1" (not available in the harness / not a Shopify filter; see CONVENTIONS "Allowed Liquid")')
      .replace(/tag "([^"]+)" not found/, 'Unknown tag {% $1 %} (not available in the harness; see CONVENTIONS "Allowed Liquid")')
      .replace(/Failed to lookup "([^"]+)" in "[^"]*"/, 'Snippet "$1" not found (expected snippets/$1.liquid)');
    msg = msg.split(this.themeDir + path.sep).join('');
    const ctxLines = e && e.context ? `\n${String(e.context).replace(/^/gm, '      ')}` : '';
    const err = new HarnessError(`${msg}${where ? `\n    while rendering ${where}` : ''}${ctxLines}`);
    err.__harness = true;
    return err;
  }

  // Parsed templates are cached by content hash (always safe); `cache: false` only disables LiquidJS's
  // own snippet cache so serve.js picks up edited snippets without a restart.
  parse(src, file) {
    const key = `${file}:${src.length}:${hash32(src)}`;
    if (this.parsed.has(key)) return this.parsed.get(key);
    const tpl = this.engine.parse(src, file);
    if (this.parsed.size > 2000) this.parsed.clear();
    this.parsed.set(key, tpl);
    return tpl;
  }

  // Reloads locales/settings when their files changed (serve.js calls this per request).
  reloadIfChanged() {
    const files = ['locales/en.default.json', 'config/settings_schema.json', 'config/settings_data.json'].map((f) => path.join(this.themeDir, f));
    const sig = files.map((f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0)).join(':');
    if (this.__sig && this.__sig !== sig) this.reloadTheme();
    this.__sig = sig;
  }

  // `scope` holds per-render variables that Shopify does NOT expose inside {% render %}ed snippets
  // (section, block); `globals` holds the Shopify objects that every snippet can read.
  async renderLiquid(src, file, globals, where, scope = {}) {
    try {
      const tpl = this.parse(src, file);
      return await this.engine.render(tpl, scope, { globals });
    } catch (e) {
      throw this.wrapError(e, where);
    }
  }

  // ------------------------------------------------------------ translations & assets
  translation(key) {
    let v = this.locale;
    for (const p of String(key).split('.')) {
      if (v == null || typeof v !== 'object') return undefined;
      v = v[p];
    }
    return v;
  }

  translate(key, args) {
    if (key == null || key === '') return '';
    const named = {};
    for (const a of args) if (Array.isArray(a) && a.length === 2) named[a[0]] = a[1];
    let v = this.translation(key);
    if (v && typeof v === 'object' && 'count' in named) {
      const c = Number(named.count);
      v = c === 0 && v.zero != null ? v.zero : c === 1 && v.one != null ? v.one : v.other;
    }
    if (typeof v !== 'string') {
      warn(`translation missing: en.${key}${v && typeof v === 'object' ? ' (key is a group; pass count: for plural keys)' : ''}`);
      return `translation missing: en.${key}`;
    }
    const html = /_html$/.test(String(key));
    let s = v.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, name) => (name in named ? String(named[name] == null ? '' : named[name]) : m));
    if (!html) s = s.replace(/&(?![a-z]+;|#\d+;|#x[0-9a-f]+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    return s;
  }

  assetUrl(file) {
    if (file == null || file === '') return '';
    const f = String(file);
    if (!fs.existsSync(path.join(this.themeDir, 'assets', f))) warn(`asset_url: assets/${f} does not exist (yet)`);
    return `/assets/${f}`;
  }

  assetContent(file) {
    const f = path.join(this.themeDir, 'assets', String(file));
    if (!fs.existsSync(f)) {
      warn(`inline_asset_content: assets/${file} does not exist`);
      return '';
    }
    return fs.readFileSync(f, 'utf8');
  }

  videoTag(video, named = {}) {
    if (!(video instanceof VideoDrop)) return '';
    const attrs = ['playsinline="playsinline"'];
    for (const k of ['autoplay', 'loop', 'muted', 'controls']) if (named[k]) attrs.push(`${k}="${k}"`);
    attrs.push('preload="metadata"');
    if (video.alt) attrs.push(`aria-label="${escapeHtml(video.alt)}"`);
    if (named.class) attrs.push(`class="${escapeHtml(named.class)}"`);
    const poster = video.preview_image ? `${video.preview_image.__base}?v=${video.preview_image.__v}&width=${parseInt(named.image_size, 10) || 1100}` : '';
    if (poster) attrs.push(`poster="${escapeHtml(poster)}"`);
    const sources = [...video.sources].sort((a, b) => (a.format === 'm3u8' ? -1 : b.format === 'm3u8' ? 1 : (b.height || 0) - (a.height || 0)));
    return `<video ${attrs.join(' ')}>${sources.map((s) => `<source src="${escapeHtml(s.url)}" type="${escapeHtml(s.mime_type || (s.format === 'm3u8' ? 'application/x-mpegURL' : 'video/mp4'))}">`).join('')}${poster ? `<img src="${escapeHtml(poster)}">` : ''}</video>`;
  }

  // Shopify's structured_data filter returns the JSON-LD object only; themes wrap it:
  //   <script type="application/ld+json">{{ product | structured_data }}</script>
  structuredData(obj) {
    if (!obj || typeof obj !== 'object') return '';
    const origin = `https://${SHOP_HOST}`;
    const text = (html) => stripHtml(html || '').replace(/\s+/g, ' ').trim();
    let data;
    if (obj.object_type === 'product' || (Array.isArray(obj.variants) && obj.handle)) {
      const offer = (v) => ({ '@id': `${v.url}#offer`, '@type': 'Offer', availability: v.available ? 'http://schema.org/InStock' : 'http://schema.org/OutOfStock', price: (v.price / 100).toFixed(2), priceCurrency: this.store.shop.currency || 'USD', url: `${origin}${v.url}` });
      const img = (v) => (v.featured_image || obj.featured_image ? (v.featured_image || obj.featured_image).src : undefined);
      const base = { '@context': 'http://schema.org/', '@id': `${obj.url}#product`, brand: { '@type': 'Brand', name: obj.vendor || this.store.shop.name }, category: obj.type || undefined, description: text(obj.description), name: obj.title, url: `${origin}${obj.url}` };
      if ((obj.variants || []).length > 1) {
        data = {
          ...base, '@type': 'ProductGroup', productGroupID: String(obj.id),
          hasVariant: obj.variants.map((v) => ({ '@id': `${v.url}#variant`, '@type': 'Product', image: img(v), name: `${obj.title} - ${v.title}`, offers: offer(v), sku: v.sku || undefined })),
          variesBy: (obj.options || []).map((o) => (/colou?r/i.test(o) ? 'https://schema.org/color' : /size/i.test(o) ? 'https://schema.org/size' : o)),
        };
      } else {
        const v = (obj.variants || [])[0];
        data = { ...base, '@type': 'Product', image: obj.featured_image ? [obj.featured_image.src] : undefined, offers: v ? [offer(v)] : [], sku: v && v.sku ? v.sku : undefined };
      }
    } else if (obj.object_type === 'article') {
      data = {
        '@context': 'http://schema.org/', '@type': 'BlogPosting', articleBody: text(obj.content), author: { '@type': 'Person', name: obj.author },
        dateModified: obj.updated_at, datePublished: obj.published_at, headline: obj.title,
        image: obj.image ? { '@type': 'ImageObject', height: obj.image.height, url: obj.image.src, width: obj.image.width } : undefined,
        mainEntityOfPage: { '@id': `${origin}${obj.url}`, '@type': 'WebPage' }, publisher: { '@type': 'Organization', name: this.store.shop.name }, url: `${origin}${obj.url}`,
      };
    } else {
      warn('structured_data: only product and article objects are supported (returned empty)');
      return '';
    }
    return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  }

  // ------------------------------------------------------------ templates
  listTemplates() {
    const dir = path.join(this.themeDir, 'templates');
    const out = [];
    const walk = (d, prefix) => {
      if (!fs.existsSync(d)) return;
      for (const f of fs.readdirSync(d)) {
        const p = path.join(d, f);
        if (fs.statSync(p).isDirectory()) walk(p, `${prefix}${f}/`);
        else if (/\.(json|liquid)$/.test(f)) out.push(prefix + f.replace(/\.(json|liquid)$/, ''));
      }
    };
    walk(dir, '');
    return out.sort();
  }

  findTemplate(name) {
    const t = parseTemplateName(name);
    for (const ext of ['json', 'liquid']) {
      const file = path.join(this.themeDir, 'templates', `${t.full}.${ext}`);
      if (fs.existsSync(file)) {
        const info = { ...t, kind: ext, file };
        if (ext === 'json') info.json = parseJsonLoose(fs.readFileSync(file, 'utf8'), this.rel(file));
        return info;
      }
    }
    const avail = this.listTemplates();
    throw new HarnessError(`Template "${t.full}" not found (looked for templates/${t.full}.json and .liquid). Available: ${avail.length ? avail.join(', ') : '(none)'}`);
  }

  // ------------------------------------------------------------ per-render state
  buildLinklists(currentPath) {
    const st = this.store;
    const objFor = (url) => {
      const m = String(url).match(/^\/(products|collections|pages|blogs)\/([^/?#]+)(?:\/([^/?#]+))?/);
      if (!m) return null;
      if (m[1] === 'products') return st.productsByHandle.get(m[2]) || null;
      if (m[1] === 'collections') return st.collections.find((c) => c.handle === m[2]) || null;
      if (m[1] === 'pages') return st.pages.find((p) => p.handle === m[2]) || null;
      const blog = st.blogs.find((b) => b.handle === m[2]);
      return m[3] && blog ? blog.articles.find((a) => a.handle === m[3]) || null : blog || null;
    };
    const typeFor = (url) => {
      if (url === '/') return 'frontpage_link';
      if (url === '/collections/all') return 'catalog_link';
      if (url === '/collections') return 'collections_link';
      if (url.startsWith('/search')) return 'search_link';
      const m = url.match(/^\/(products|collections|pages|blogs|policies)\//);
      if (!m) return 'http_link';
      if (m[1] === 'blogs') return url.split('/').length > 3 ? 'article_link' : 'blog_link';
      return { products: 'product_link', collections: 'collection_link', pages: 'page_link', policies: 'policy_link' }[m[1]];
    };
    const mk = (l) => {
      const links = (l.links || []).map(mk);
      const url = l.url || '#';
      const link = {
        title: l.title, url, type: typeFor(url), handle: handleize(l.title), active: url === currentPath, current: url === currentPath,
        child_active: links.some((x) => x.active || x.child_active), child_current: links.some((x) => x.current || x.child_current),
        levels: links.length ? 1 + Math.max(...links.map((x) => x.levels)) : 0, links,
      };
      const obj = objFor(url);
      link.object = obj;
      return link;
    };
    const lists = Object.entries(st.linklistsSrc).map(([handle, list]) => {
      const links = (list.links || []).map(mk);
      return { handle, title: list.title, links, levels: links.length ? 1 + Math.max(...links.map((x) => x.levels)) : 0 };
    });
    return handleMap(lists);
  }

  buildSearch(q) {
    const st = this.store;
    const terms = String(q || '').trim();
    if (!terms) return { performed: false, results: [], results_count: 0, terms: '', types: ['article', 'page', 'product'], filters: [], sort_by: 'relevance', default_sort_by: 'relevance', sort_options: [{ name: 'Relevance', value: 'relevance' }, { name: 'Price, low to high', value: 'price-ascending' }, { name: 'Price, high to low', value: 'price-descending' }] };
    const words = terms.toLowerCase().split(/\s+/);
    const match = (o) => words.every((w) => `${o.title} ${stripHtml(o.description || o.content || '')}`.toLowerCase().includes(w));
    const results = [...st.products.filter(match), ...st.blogs.flatMap((b) => b.articles).filter(match), ...st.pages.filter(match)];
    return { performed: true, results, results_count: results.length, terms, types: ['article', 'page', 'product'], filters: [], sort_by: 'relevance', default_sort_by: 'relevance', sort_options: [{ name: 'Relevance', value: 'relevance' }, { name: 'Price, low to high', value: 'price-ascending' }, { name: 'Price, high to low', value: 'price-descending' }] };
  }

  async buildState(opts, t) {
    const st = this.store;
    const shop = st.shop;
    const g = new GlobalsDrop();
    const pageType = t.pageType;
    let p = '/';
    let pageTitle = shop.name;
    let pageDescription = shop.description || '';
    let handle = null;
    const pick = (list, h, what) => {
      const found = list.find((x) => x.handle === h);
      if (!found) throw new HarnessError(`${what} "${h}" not found in mock data. Available: ${list.map((x) => x.handle).join(', ')}`);
      return found;
    };
    const textDesc = (html) => stripHtml(html || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    switch (pageType) {
      case 'product': {
        const bySuffix = !opts.handle && t.suffix ? st.products.find((x) => x.template_suffix === t.suffix) : null;
        const h = opts.handle || (bySuffix && bySuffix.handle) || st.meta.main_product_handle;
        g.product = pick(st.products, h, 'Product');
        if (opts.variant != null && opts.variant !== '') {
          g.product = st.productWithVariant(h, opts.variant) || g.product;
          if (!g.product.selected_variant) warn(`--variant ${opts.variant} is not a variant of ${h} (selected_variant stays nil)`);
        }
        p = g.product.url;
        pageTitle = g.product.title;
        pageDescription = textDesc(g.product.description);
        handle = h;
        break;
      }
      case 'collection': {
        const h = opts.handle || 'all';
        g.collection = queryCollection(pick(st.collections, h, 'Collection'), opts.query || {});
        p = g.collection.url;
        pageTitle = g.collection.title;
        pageDescription = textDesc(g.collection.description) || pageDescription;
        handle = h;
        break;
      }
      case 'list-collections':
        p = '/collections';
        pageTitle = 'Collections';
        break;
      case 'cart':
        p = '/cart';
        pageTitle = 'Your Shopping Cart';
        break;
      case 'page': {
        const bySuffix = t.suffix ? st.pages.find((x) => x.template_suffix === t.suffix) || st.pages.find((x) => x.handle === `${t.suffix}-us` || x.handle === t.suffix) : null;
        const def = bySuffix ? bySuffix.handle : st.pages.some((x) => x.handle === 'about-us') ? 'about-us' : (st.pages[0] || {}).handle;
        const h = opts.handle || def;
        g.page = pick(st.pages, h, 'Page');
        p = g.page.url;
        pageTitle = g.page.title;
        pageDescription = textDesc(g.page.content) || pageDescription;
        handle = h;
        break;
      }
      case 'blog': {
        const h = opts.handle || 'news';
        g.blog = pick(st.blogs, h, 'Blog');
        p = g.blog.url;
        pageTitle = g.blog.title;
        handle = h;
        break;
      }
      case 'article': {
        const ref = opts.article || opts.handle || `news/${(st.blogs.find((b) => b.handle === 'news') || st.blogs[0]).articles[0].handle}`;
        const [bh, ah] = String(ref).includes('/') ? String(ref).split('/') : ['news', String(ref)];
        g.blog = pick(st.blogs, bh, 'Blog');
        g.article = pick(g.blog.articles, ah, `Article (blog ${bh})`);
        p = g.article.url;
        pageTitle = g.article.title;
        pageDescription = textDesc(g.article.excerpt || g.article.content);
        handle = ah;
        break;
      }
      case 'search': {
        g.search = this.buildSearch(opts.q != null ? opts.q : 'novacare');
        p = '/search';
        pageTitle = g.search.performed ? `Search: ${g.search.results_count} results found for "${g.search.terms}"` : 'Search';
        break;
      }
      case '404':
        p = '/pages/does-not-exist';
        pageTitle = '404 Not Found';
        break;
      case 'password':
        p = '/password';
        break;
      case 'gift_card':
        p = '/gift_cards/harness';
        pageTitle = 'Your gift card';
        g.gift_card = { balance: 5000, code: 'HARN ESS1 2345 6789', currency: 'USD', customer: null, enabled: true, expired: false, expires_on: null, initial_value: 5000, last_four_characters: '6789', message: 'Enjoy!', pass_url: '#', product: st.products[0], properties: {}, qr_identifier: 'harness', recipient: null, send_on: null, template_suffix: null, url: p };
        g.recipient = null;
        break;
      default:
        if (pageType.startsWith('customers/')) {
          p = { 'customers/login': '/account/login', 'customers/register': '/account/register', 'customers/account': '/account', 'customers/addresses': '/account/addresses', 'customers/order': '/account/orders/1001', 'customers/activate_account': '/account/activate', 'customers/reset_password': '/account/reset' }[pageType] || '/account';
          pageTitle = 'Account';
          if (!['customers/login', 'customers/register', 'customers/activate_account', 'customers/reset_password'].includes(pageType)) {
            g.customer = { id: 1, first_name: 'Jane', last_name: 'Doe', name: 'Jane Doe', email: 'jane@example.com', orders: [], orders_count: 0, addresses: [], addresses_count: 0, default_address: null, total_spent: 0, tags: [], has_account: true, accepts_marketing: false };
          }
        } else if (pageType !== 'index') {
          warn(`page type "${pageType}" has no special mock context; rendering with global objects only`);
        }
    }
    if (opts.path) p = opts.path;

    const state = { path: p, page: Number(opts.page) || 1, template: t, suppressGroups: !!opts.noGroups, sectionsRendered: [], query: opts.query || {} };
    const linklists = this.buildLinklists(p);
    const env = { store: st, registry: this.registry, linklists, colorSchemes: null };
    state.env = env;
    const colorSchemes = await resolveColorSchemes(this.settingsDefs, this.settingsRaw, env);
    env.colorSchemes = colorSchemes;
    const settings = await resolveSettings(this.settingsDefs, this.settingsRaw, env, 'config/settings_data.json');
    if (colorSchemes) {
      const groupDef = this.settingsDefs.find((d) => d && d.type === 'color_scheme_group');
      settings[groupDef.id] = handleMap(Object.values(colorSchemes), (s) => s.id);
    }

    let cart;
    if (opts.cartLines) cart = buildCart(opts.cartLines, st, { discounts: opts.discounts, ...(opts.cartMeta || {}) });
    else {
      const name = opts.cart || 'empty';
      const def = st.carts[name];
      if (!def) throw new HarnessError(`Unknown cart state "${name}". Available: ${Object.keys(st.carts).join(', ')}`);
      cart = buildCart(def.lines, st, { discounts: opts.discounts || def.discounts || 'props' });
    }

    const locale = { iso_code: 'en', name: 'English', endonym_name: 'English', primary: true, root_url: '/' };
    const countries = COUNTRIES.map(([iso, name, cur, sym]) => ({ iso_code: iso, name, currency: { iso_code: cur, name: cur, symbol: sym }, unit_system: iso === 'US' ? 'imperial' : 'metric', popular: iso === 'US', available_languages: [locale], market: { id: 1, handle: iso.toLowerCase() } }));
    const others = st.products.filter((x) => !g.product || x.id !== g.product.id).slice(0, 4);

    Object.assign(g, {
      shop,
      settings,
      cart,
      linklists,
      collections: handleMap(st.collections),
      all_products: handleMap(st.products),
      blogs: handleMap(st.blogs),
      pages: handleMap(st.pages),
      articles: handleMap(st.blogs.flatMap((b) => b.articles), (a) => `${a.url.split('/')[2]}/${a.handle}`),
      routes: {
        root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', cart_change_url: '/cart/change', cart_update_url: '/cart/update',
        cart_clear_url: '/cart/clear', search_url: '/search', predictive_search_url: '/search/suggest', account_url: '/account',
        account_login_url: '/account/login', account_logout_url: '/account/logout', account_register_url: '/account/register',
        account_addresses_url: '/account/addresses', account_recover_url: '/account/recover', collections_url: '/collections',
        all_products_collection_url: '/collections/all', product_recommendations_url: '/recommendations/products', storefront_login_url: '/account/login',
      },
      request: { page_type: pageType, design_mode: false, visual_preview_mode: false, host: SHOP_HOST, origin: `https://${SHOP_HOST}`, path: p, locale },
      localization: { country: countries[0], language: locale, available_countries: countries, available_languages: [locale], market: { id: 1, handle: 'us', metafields: {} } },
      template: new TemplateDrop(t),
      page_title: pageTitle,
      page_description: pageDescription,
      canonical_url: `https://${SHOP_HOST}${p}`,
      handle,
      current_page: state.page,
      current_tags: null,
      customer: g.customer || null,
      recommendations: opts.recommendations
        ? { 'performed?': true, performed: true, products: others, products_count: others.length, intent: opts.recommendations === 'complementary' ? 'complementary' : 'related' }
        : { 'performed?': false, performed: false, products: [], products_count: 0, intent: 'related' },
      predictive_search: (() => {
        if (opts.predictiveQ == null) return { performed: false, resources: { products: [], collections: [], pages: [], articles: [], queries: [] }, terms: '', types: [] };
        const s = this.buildSearch(opts.predictiveQ);
        return { performed: true, terms: s.terms, types: ['product', 'collection', 'page', 'article', 'query'], resources: { products: s.results.filter((r) => r.object_type === 'product').slice(0, 4), collections: [], pages: s.results.filter((r) => r.object_type === 'page').slice(0, 4), articles: s.results.filter((r) => r.object_type === 'article').slice(0, 4), queries: [] } };
      })(),
      images: new LazyImagesDrop(this.registry),
      metaobjects: new EmptyDrop(),
      powered_by_link: '<a target="_blank" rel="nofollow" href="https://www.shopify.com?utm_campaign=poweredby&amp;utm_medium=shopify&amp;utm_source=onlinestore">Powered by Shopify</a>',
      additional_checkout_buttons: false,
      content_for_additional_checkout_buttons: '',
      content_for_index: '',
      scripts: {},
      theme: { id: 1, name: 'NovaCare (harness preview)', role: 'main' },
      content_for_header: this.contentForHeader(pageType, opts),
    });
    Object.defineProperty(g, '__state', { value: state, enumerable: false, configurable: true });
    state.globals = g;
    return state;
  }

  contentForHeader(pageType, opts) {
    const info = { template: pageType, cart: opts.cart || (opts.cartLines ? 'live' : 'empty'), missingGifts: this.missingGifts };
    return (
      '<script>window.Shopify = window.Shopify || {}; Shopify.shop = "nova-preview.myshopify.com"; Shopify.locale = "en"; ' +
      'Shopify.currency = {"active":"USD","rate":"1.0"}; Shopify.country = "US"; ' +
      'Shopify.theme = {"name":"NovaCare (harness preview)","id":1,"role":"main"}; Shopify.routes = Shopify.routes || {}; Shopify.routes.root = "/"; ' +
      `window.__HARNESS__ = ${JSON.stringify(info)};</script>` +
      `<meta name="harness-theme" content="${escapeHtml(this.themeDir)}">`
    );
  }


  // ------------------------------------------------------------ sections
  sectionSource(type, where) {
    const file = path.join(this.themeDir, 'sections', `${type}.liquid`);
    if (!fs.existsSync(file)) throw Object.assign(new HarnessError(`Section file sections/${type}.liquid not found (${where})`), { __harness: true });
    const src = fs.readFileSync(file, 'utf8');
    return { file, src, schema: parseSchema(src, this.rel(file)) };
  }

  async renderLiquidSettings(defs, settings, globals, where, scope) {
    for (const d of defs || []) {
      if (d && d.type === 'liquid' && typeof settings[d.id] === 'string' && settings[d.id]) {
        settings[d.id] = await this.renderLiquid(settings[d.id], `${where} (liquid setting ${d.id})`, globals, `${where} liquid setting "${d.id}"`, scope);
      }
    }
  }

  // JSON template / section group "custom_css": a list of CSS rules scoped to the section.
  customCss(id, data, where) {
    const list = data && data.custom_css;
    if (!Array.isArray(list) || !list.length) return '';
    const scoped = list
      .map((rule) => String(rule).trim())
      .filter(Boolean)
      .map((rule) => {
        if (/^@media/.test(rule)) return rule.replace(/\{([^{}]*)\{/, (m, sel) => `{#shopify-section-${id} ${sel.trim()} {`);
        return rule.replace(/^([^{]+)\{/, (m, sel) => `${sel.split(',').map((x) => `#shopify-section-${id} ${x.trim()}`).join(', ')} {`);
      });
    if (!scoped.length) warn(`${where}: custom_css is empty`);
    return scoped.length ? `<style data-shopify>${scoped.join('\n')}</style>` : '';
  }

  async renderSectionInstance({ type, id, data = {}, location, index, groupName, where }, state) {
    if (!fs.existsSync(path.join(this.themeDir, 'sections', `${type}.liquid`))) {
      // Shopify would reject a template that names a missing section type; while the theme is being built the
      // harness renders a visible placeholder instead so the rest of the page can still be checked.
      warn(`${where}: sections/${type}.liquid not found - rendered a red placeholder (Shopify would reject this template)`);
      return `<div id="shopify-section-${id}" class="shopify-section"><p style="margin:0;padding:12px 16px;border:2px dashed #c00;color:#c00;font:14px/1.4 monospace;background:#fff5f5">harness: section type '${escapeHtml(type)}' (sections/${escapeHtml(type)}.liquid) does not exist yet</p></div>`;
    }
    const { file, src, schema } = this.sectionSource(type, where);
    const defs = (schema && schema.settings) || [];
    checkUnknownSettings(defs, data.settings, where);
    const raw = { ...settingDefaults(defs), ...(data.settings || {}) };
    const settings = await resolveSettings(defs, raw, state.env, where);
    const blocks = await resolveBlocks(schema, data, state.env, where);
    const section = { id, settings, blocks, index: index || 1, index0: (index || 1) - 1, location: location || 'template' };
    const g = state.globals;
    await this.renderLiquidSettings(defs, settings, g, where, { section });
    for (const b of blocks) await this.renderLiquidSettings(b.__defs, b.settings, g, `${where} block ${b.id}`, { section, block: b });
    const t0 = Date.now();
    const inner = await this.renderLiquid(src, file, g, where, { section });
    state.sectionsRendered.push({ id, type, ms: Date.now() - t0, bytes: inner.length });
    const tag = (schema && schema.tag) || 'div';
    const classes = ['shopify-section', groupName ? `shopify-section-group-${groupName}` : null, schema && schema.class].filter(Boolean).join(' ');
    return `<${tag} id="shopify-section-${id}" class="${classes}">${this.customCss(id, data, where)}${inner}</${tag}>`;
  }

  presetData(schema, type) {
    const preset = schema && Array.isArray(schema.presets) && schema.presets[0];
    const src = preset || (schema && schema.default) || {};
    const data = { settings: { ...(src.settings || {}) }, blocks: {}, block_order: [] };
    const blocks = Array.isArray(src.blocks) ? src.blocks : Object.entries(src.blocks || {}).map(([k, v]) => ({ ...v, __key: k }));
    blocks.forEach((b, i) => {
      const key = b.__key || `${b.type}_${i + 1}`;
      data.blocks[key] = { type: b.type, settings: { ...(b.settings || {}) } };
      data.block_order.push(key);
    });
    return data;
  }

  async renderStaticSection(name, state) {
    if (!state) throw new HarnessError('{% section %} rendered outside a harness page context');
    const where = `{% section '${name}' %}`;
    if (!fs.existsSync(path.join(this.themeDir, 'sections', `${name}.liquid`))) {
      warn(`${where}: sections/${name}.liquid not found - rendered Shopify's inline "Liquid error" text instead`);
      return `Liquid error: Error in tag 'section' - '${escapeHtml(name)}' is not a valid section type`;
    }
    let data = this.sectionsData[name];
    if (!data) {
      const { schema } = this.sectionSource(name, where);
      data = schema && schema.default ? this.presetData({ presets: [schema.default] }, name) : {};
    }
    return this.renderSectionInstance({ type: name, id: name, data, location: 'static', index: 1, where }, state);
  }

  readGroup(group) {
    const file = path.join(this.themeDir, 'sections', `${group}.json`);
    if (!fs.existsSync(file)) return null;
    return { file, json: parseJsonLoose(fs.readFileSync(file, 'utf8'), this.rel(file)) };
  }

  groupNumber(group) {
    if (GROUP_NUMBERS[group]) return GROUP_NUMBERS[group];
    const dir = path.join(this.themeDir, 'sections');
    const others = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).filter((n) => !GROUP_NUMBERS[n]).sort();
    return 10 + Math.max(0, others.indexOf(group));
  }

  async renderSectionGroup(group, state) {
    if (!state) throw new HarnessError('{% sections %} rendered outside a harness page context');
    if (state.suppressGroups) return `<!-- harness: section group ${group} suppressed (--no-groups) -->`;
    const g = this.readGroup(group);
    if (!g) {
      warn(`{% sections '${group}' %}: sections/${group}.json not found (renders nothing)`);
      return '';
    }
    const num = this.groupNumber(group);
    const order = g.json.order || Object.keys(g.json.sections || {});
    let html = `<!-- BEGIN sections: ${group} -->`;
    let index = 0;
    for (const key of order) {
      const data = (g.json.sections || {})[key];
      if (!data) {
        warn(`sections/${group}.json: order lists missing section "${key}"`);
        continue;
      }
      if (data.disabled) continue;
      index++;
      html += await this.renderSectionInstance({ type: data.type, id: `sections--${num}__${key}`, data, location: g.json.type || group.replace(/-group$/, ''), index, groupName: group, where: `sections/${group}.json > ${key} (${data.type})` }, state);
    }
    return html + `<!-- END sections: ${group} -->`;
  }

  async renderJsonTemplate(t, state) {
    const json = t.json;
    const sections = json.sections || {};
    const order = json.order || Object.keys(sections);
    if (order.length > 25) warn(`${this.rel(t.file)}: ${order.length} sections (Shopify allows 25 per template)`);
    let html = '';
    let index = 0;
    for (const key of order) {
      const data = sections[key];
      if (!data) {
        warn(`${this.rel(t.file)}: order lists missing section "${key}"`);
        continue;
      }
      if (data.disabled) continue;
      index++;
      html += (await this.renderSectionInstance({ type: data.type, id: `template--1__${key}`, data, location: 'template', index, where: `${this.rel(t.file)} > ${key} (${data.type})` }, state)) + '\n';
    }
    for (const key of Object.keys(sections)) if (!order.includes(key)) warn(`${this.rel(t.file)}: section "${key}" is not listed in "order" (not rendered)`);
    if (json.wrapper) {
      const w = parseWrapper(json.wrapper);
      if (w) html = w.open + html + w.close;
      else warn(`${this.rel(t.file)}: unsupported wrapper "${json.wrapper}"`);
    }
    return html;
  }

  // ------------------------------------------------------------ layout
  async renderLayout(name, state, content) {
    const file = path.join(this.themeDir, 'layout', `${name}.liquid`);
    if (!fs.existsSync(file)) throw Object.assign(new HarnessError(`layout/${name}.liquid not found (use --no-layout to render the template content without a layout)`), { __harness: true });
    state.globals.content_for_layout = content;
    const src = fs.readFileSync(file, 'utf8');
    if (!/content_for_header/.test(src)) warn(`layout/${name}.liquid does not output {{ content_for_header }} (Shopify requires it)`);
    if (!/content_for_layout/.test(src)) warn(`layout/${name}.liquid does not output {{ content_for_layout }} (Shopify requires it)`);
    return this.renderLiquid(src, file, state.globals, `layout/${name}.liquid`);
  }

  minimalShell(content, state, note) {
    const css = ['base.css'].filter((f) => fs.existsSync(path.join(this.themeDir, 'assets', f)));
    const js = ['global.js'].filter((f) => fs.existsSync(path.join(this.themeDir, 'assets', f)));
    return (
      '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      `<title>${escapeHtml(state.globals.page_title)} (harness)</title>${state.globals.content_for_header}` +
      css.map((f) => `<link href="/assets/${f}" rel="stylesheet" type="text/css" media="all" />`).join('') +
      js.map((f) => `<script src="/assets/${f}" defer></script>`).join('') +
      `</head><body>${note ? `<!-- ${note} -->` : ''}\n${content}\n</body></html>\n`
    );
  }

  // ------------------------------------------------------------ public API
  async renderPage(opts = {}) {
    const t = this.findTemplate(opts.template || 'index');
    const state = await this.buildState(opts, t);
    let layout = 'theme';
    let content;
    if (t.kind === 'json') {
      if (t.json.layout === false) layout = null;
      else if (typeof t.json.layout === 'string') layout = t.json.layout;
      content = await this.renderJsonTemplate(t, state);
    } else {
      const src = fs.readFileSync(t.file, 'utf8');
      const l = detectLayout(src);
      if (l !== undefined) layout = l;
      content = await this.renderLiquid(src, t.file, state.globals, this.rel(t.file));
    }
    let html;
    if (!layout) html = opts.noLayout ? this.minimalShell(content, state, 'template has layout none') : content;
    else if (opts.noLayout) html = this.minimalShell(content, state, '--no-layout: content without layout');
    else html = await this.renderLayout(layout, state, content);
    return { html, state, layout: opts.noLayout ? null : layout, template: this.rel(t.file) };
  }

  // Renders one section (preset data, or the data given) inside layout/theme.liquid with the context of `template`.
  // pageOpts: handle, article, cart, cartLines, variant, q, page, path, noGroups (same as renderPage).
  async renderIsolatedSection({ type, data, template = 'index', noLayout = false, key, ...pageOpts }) {
    const t = this.findTemplateOrVirtual(template);
    const state = await this.buildState({ ...pageOpts, template }, t);
    const { schema } = this.sectionSource(type, `section ${type}`);
    const d = data || this.presetData(schema, type);
    const id = `template--1__${key || type.replace(/-/g, '_')}`;
    const content = await this.renderSectionInstance({ type, id, data: d, location: 'template', index: 1, where: `section ${type} (isolated)` }, state);
    if (noLayout) return { html: this.minimalShell(content, state, `isolated section ${type}`), state };
    const layoutFile = path.join(this.themeDir, 'layout', 'theme.liquid');
    if (!fs.existsSync(layoutFile)) {
      warn('layout/theme.liquid missing: wrapped the section in a minimal HTML shell instead');
      return { html: this.minimalShell(content, state, `isolated section ${type}`), state };
    }
    return { html: await this.renderLayout('theme', state, content), state };
  }

  // Renders a Liquid string in the context of a page (tests, `render.js --eval`).
  async renderString(src, opts = {}) {
    const t = this.findTemplateOrVirtual(opts.template || 'index');
    const state = await this.buildState(opts, t);
    return this.renderLiquid(String(src), '(eval)', state.globals, '--eval', opts.scope || {});
  }

  findTemplateOrVirtual(template) {
    try {
      return this.findTemplate(template);
    } catch (e) {
      const t = parseTemplateName(template);
      return { ...t, kind: 'virtual', file: null, json: { sections: {}, order: [] } };
    }
  }

  // Section Rendering API (serve.js): render one section by id in the context of a page.
  async renderSectionById(sectionId, pageOpts) {
    const t = this.findTemplateOrVirtual(pageOpts.template || 'index');
    const state = await this.buildState(pageOpts, t);
    let m = String(sectionId).match(/^template--\d+__(.+)$/);
    if (m && t.json && t.json.sections && t.json.sections[m[1]]) {
      const data = t.json.sections[m[1]];
      const index = (t.json.order || Object.keys(t.json.sections)).indexOf(m[1]) + 1;
      return this.renderSectionInstance({ type: data.type, id: sectionId, data, location: 'template', index, where: `section rendering API ${sectionId}` }, state);
    }
    m = String(sectionId).match(/^sections--(\d+)__(.+)$/);
    if (m) {
      const dir = path.join(this.themeDir, 'sections');
      for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
        const group = f.slice(0, -5);
        if (String(this.groupNumber(group)) !== m[1]) continue;
        const g = this.readGroup(group);
        const data = g && g.json.sections && g.json.sections[m[2]];
        if (data) return this.renderSectionInstance({ type: data.type, id: sectionId, data, location: g.json.type || group, index: 1, groupName: group, where: `section rendering API ${sectionId}` }, state);
      }
    }
    if (fs.existsSync(path.join(this.themeDir, 'sections', `${sectionId}.liquid`))) return this.renderStaticSection(String(sectionId), state);
    return null;
  }
}

module.exports = { Harness, parseTemplateName, detectLayout, TemplateDrop };
