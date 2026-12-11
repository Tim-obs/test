'use strict';
// Section/block/theme setting resolution: schema defaults + stored values -> typed Liquid values.
const { Drop } = require('liquidjs');
const { colorObject } = require('./colors');
const { fontObject } = require('./fonts');
const { shopImageName } = require('./images');
const { HarnessError, warn } = require('./util');

function parseSchema(src, file) {
  const m = String(src).match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    throw new HarnessError(`Invalid JSON inside {% schema %} of ${file}: ${e.message}`);
  }
}

const NO_ID_TYPES = new Set(['header', 'paragraph']);

function settingDefaults(defs) {
  const out = {};
  for (const d of defs || []) {
    if (!d || !d.id || NO_ID_TYPES.has(d.type)) continue;
    if (d.default !== undefined) out[d.id] = d.default;
    else if (d.type === 'checkbox') out[d.id] = false;
  }
  return out;
}

function checkUnknownSettings(defs, stored, where) {
  if (!stored) return;
  const ids = new Set((defs || []).filter((d) => d && d.id).map((d) => d.id));
  for (const k of Object.keys(stored)) {
    if (!ids.has(k)) warn(`${where}: setting "${k}" is not defined in the schema (Shopify rejects unknown settings on upload)`);
  }
}

class ColorSchemeDrop extends Drop {
  constructor(id, settings) {
    super();
    this.id = id;
    this.settings = settings;
  }
  valueOf() {
    return this.id;
  }
  toString() {
    return String(this.id);
  }
  toJSON() {
    return this.id;
  }
}

function resolveUrl(value, env, where) {
  if (value == null || value === '') return null;
  const s = String(value);
  const m = s.match(/^shopify:\/\/([a-z_]+)(?:\/(.*))?$/);
  if (!m) return s;
  const [, kind, rest = ''] = m;
  const exists = (ok, what) => {
    if (!ok) {
      warn(`${where}: url "${s}" points to a ${what} that does not exist in the mock store -> nil`);
      return null;
    }
    return true;
  };
  switch (kind) {
    case 'products':
      return exists(env.store.productsByHandle.has(rest), 'product') && `/products/${rest}`;
    case 'collections':
      return exists(rest === 'all' || env.store.collections.some((c) => c.handle === rest), 'collection') && `/collections/${rest}`;
    case 'pages':
      return exists(env.store.pages.some((p) => p.handle === rest), 'page') && `/pages/${rest}`;
    case 'blogs': {
      const [b, a] = rest.split('/');
      const blog = env.store.blogs.find((x) => x.handle === b);
      if (!exists(blog, 'blog')) return null;
      if (a && !exists(blog.articles.some((x) => x.handle === a), 'article')) return null;
      return `/blogs/${rest}`;
    }
    case 'policies':
      return `/policies/${rest}`;
    case 'search':
      return '/search';
    case 'collections_list':
      return '/collections';
    default:
      return `/${kind}${rest ? '/' + rest : ''}`;
  }
}

function lookup(list, handle, what, where, env) {
  if (handle == null || handle === '') return null;
  const found = list.find((x) => x.handle === handle);
  if (!found) warn(`${where}: ${what} "${handle}" does not exist in the mock store -> nil${env.store.missingGifts ? ' (--missing-gifts)' : ''}`);
  return found || null;
}

function findArticle(env, value, where) {
  if (!value) return null;
  const [b, a] = String(value).includes('/') ? String(value).split('/') : [null, String(value)];
  for (const blog of env.store.blogs) {
    if (b && blog.handle !== b) continue;
    const art = blog.articles.find((x) => x.handle === a);
    if (art) return art;
  }
  warn(`${where}: article "${value}" not found -> nil`);
  return null;
}

function resolveValue(def, value, env, where) {
  const t = def.type;
  const w = `${where} setting "${def.id}"`;
  switch (t) {
    case 'checkbox':
      return value === true || value === 'true';
    case 'number':
    case 'range':
      return value === '' || value == null ? null : Number(value);
    case 'image_picker': {
      if (value == null || value === '') return null;
      const name = shopImageName(value);
      if (!name) {
        warn(`${w}: image_picker value "${value}" is not a shopify://shop_images/... reference -> nil`);
        return null;
      }
      return env.registry.image(name);
    }
    case 'color':
      return value == null || value === '' ? null : colorObject(value) || (warn(`${w}: invalid colour "${value}"`), null);
    case 'font_picker':
      return fontObject(value);
    case 'url':
      return resolveUrl(value, env, w);
    case 'product': {
      const h = value == null ? null : String(value).replace(/^shopify:\/\/products\//, '');
      return lookup(env.store.products, h, 'product', w, env);
    }
    case 'product_list':
      return (value || []).map((h) => lookup(env.store.products, h, 'product', w, env)).filter(Boolean);
    case 'collection':
      return lookup(env.store.collections, value, 'collection', w, env);
    case 'collection_list':
      return (value || []).map((h) => lookup(env.store.collections, h, 'collection', w, env)).filter(Boolean);
    case 'blog':
      return lookup(env.store.blogs, value, 'blog', w, env);
    case 'article':
      return findArticle(env, value, w);
    case 'page':
      return lookup(env.store.pages, value, 'page', w, env);
    case 'link_list':
      if (value == null || value === '') return null;
      if (!env.linklists[value]) warn(`${w}: menu (link_list) "${value}" does not exist in the mock store -> nil`);
      return env.linklists[value] || null;
    case 'color_scheme':
      return (env.colorSchemes && env.colorSchemes[value]) || (value == null ? null : value);
    case 'video':
      if (value) warn(`${w}: "video" settings are not resolved by the harness (use video_url text settings per CONVENTIONS)`);
      return null;
    case 'metaobject':
      return null;
    case 'metaobject_list':
      return [];
    case 'video_url':
    case 'text':
    case 'textarea':
    case 'html':
    case 'richtext':
    case 'inline_richtext':
    case 'liquid':
    case 'select':
    case 'radio':
    case 'text_alignment':
    case 'color_background':
    default:
      return value === undefined ? null : value;
  }
}

async function prefetchImages(defs, raw, env) {
  const names = [];
  for (const d of defs || []) {
    if (d && d.type === 'image_picker' && raw[d.id]) {
      const n = shopImageName(raw[d.id]);
      if (n) names.push(n);
    }
  }
  if (names.length) await env.registry.ensure(names);
}

async function resolveSettings(defs, raw, env, where) {
  await prefetchImages(defs, raw, env);
  const out = {};
  const known = new Set();
  for (const d of defs || []) {
    if (!d || !d.id || NO_ID_TYPES.has(d.type)) continue;
    known.add(d.id);
    out[d.id] = resolveValue(d, raw[d.id], env, where);
  }
  for (const [k, v] of Object.entries(raw || {})) if (!known.has(k)) out[k] = v;
  return out;
}

async function resolveBlocks(schema, data, env, where) {
  const blockDefs = (schema && schema.blocks) || [];
  const blocksData = (data && data.blocks) || {};
  const order = (data && data.block_order) || Object.keys(blocksData);
  const out = [];
  for (const id of order) {
    const b = blocksData[id];
    if (!b) {
      warn(`${where}: block_order references missing block "${id}"`);
      continue;
    }
    if (b.disabled) continue;
    if (String(b.type).startsWith('@')) {
      warn(`${where}: block "${id}" of type ${b.type} (app/theme block) is not rendered by the harness`);
      continue;
    }
    const def = blockDefs.find((d) => d.type === b.type);
    if (!def) warn(`${where}: block type "${b.type}" is not defined in the section schema (Shopify would reject this template)`);
    const defs = (def && def.settings) || [];
    checkUnknownSettings(defs, b.settings, `${where} block "${id}"`);
    const raw = { ...settingDefaults(defs), ...(b.settings || {}) };
    const settings = await resolveSettings(defs, raw, env, `${where} block "${id}"`);
    out.push({ id, type: b.type, settings, shopify_attributes: '', __defs: defs });
  }
  for (const d of blockDefs) {
    if (d.limit != null) {
      const n = out.filter((b) => b.type === d.type).length;
      if (n > d.limit) warn(`${where}: ${n} blocks of type "${d.type}" exceed its limit ${d.limit}`);
    }
  }
  if (schema && schema.max_blocks != null && out.length > schema.max_blocks) warn(`${where}: ${out.length} blocks exceed max_blocks ${schema.max_blocks}`);
  if (out.length > 50) warn(`${where}: more than 50 blocks (Shopify limit)`);
  for (const b of out) Object.defineProperty(b, '__defs', { enumerable: false, value: b.__defs });
  return out;
}

async function resolveColorSchemes(defs, raw, env) {
  const groupDef = (defs || []).find((d) => d && d.type === 'color_scheme_group');
  if (!groupDef) return null;
  const val = raw[groupDef.id] || {};
  const schemes = {};
  for (const [id, sch] of Object.entries(val)) {
    const settings = await resolveSettings(groupDef.definition || [], { ...settingDefaults(groupDef.definition || []), ...((sch && sch.settings) || {}) }, env, `color scheme ${id}`);
    schemes[id] = new ColorSchemeDrop(id, settings);
  }
  return schemes;
}

module.exports = {
  parseSchema,
  settingDefaults,
  checkUnknownSettings,
  resolveSettings,
  resolveBlocks,
  resolveColorSchemes,
  resolveUrl,
  ColorSchemeDrop,
};
