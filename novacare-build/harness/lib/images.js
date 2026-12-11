'use strict';
// Image objects, Nova CDN URLs, dimension cache and the image_url / image_tag / img_url filters.
const fs = require('fs');
const path = require('path');
const { Drop } = require('liquidjs');
const sizeOf = require('image-size');
const { fetchBuffer } = require('./net');
const { HARNESS_DIR, SCRATCH_DIR, escapeHtml, warn, hash32 } = require('./util');

const NOVA_FILES_BASE = 'https://cdn.shopify.com/s/files/1/0868/9988/4268/files/';
const DEFAULT_SRCSET_WIDTHS = [352, 832, 1200, 1920, 2560, 3840];
const CACHE_FILE = path.join(HARNESS_DIR, 'cache', 'images.json');

// ------------------------------------------------------------------ drops
class ImageDrop extends Drop {
  constructor(o) {
    super();
    this.id = o.id != null ? o.id : hash32(o.name || o.base || '') ;
    this.alt = o.alt == null ? '' : o.alt;
    this.width = o.width || null;
    this.height = o.height || null;
    this.aspect_ratio = this.width && this.height ? Math.round((this.width / this.height) * 10000) / 10000 : (o.aspect_ratio || 1);
    this.__base = o.base || NOVA_FILES_BASE + encodeURI(o.name);
    this.__v = o.v || '1';
    this.__name = o.name || this.__base.split('/').pop();
    this.src = `${this.__base}?v=${this.__v}`;
    this.url = this.src;
    this.media_type = 'image';
    this.position = o.position != null ? o.position : null;
    this.presentation = { focal_point: null };
    this['attached_to_variant?'] = !!o.attached_to_variant;
    this.variants = [];
    this.product_id = o.product_id || null;
  }
  get preview_image() {
    return this;
  }
  valueOf() {
    return this.src;
  }
  toString() {
    return this.src;
  }
  toJSON() {
    return { alt: this.alt || null, id: this.id, position: this.position, preview_image: { aspect_ratio: this.aspect_ratio, height: this.height, width: this.width, src: this.src }, aspect_ratio: this.aspect_ratio, height: this.height, media_type: 'image', src: this.src, width: this.width };
  }
}

// Output of image_url: prints as the URL, remembers the image + params for image_tag.
class ImageUrlDrop extends Drop {
  constructor(url, image, params) {
    super();
    this.__url = url;
    this.__image = image;
    this.__params = params;
  }
  valueOf() {
    return this.__url;
  }
  toString() {
    return this.__url;
  }
  toJSON() {
    return this.__url;
  }
}

class VideoDrop extends Drop {
  constructor(o) {
    super();
    this.id = o.id;
    this.media_type = 'video';
    this.alt = o.alt == null ? '' : o.alt;
    this.aspect_ratio = o.aspect_ratio || 1;
    this.duration = o.duration || null;
    this.position = o.position != null ? o.position : null;
    this.preview_image = o.preview_image || null;
    this.sources = o.sources || [];
    this.host = null;
  }
  valueOf() {
    return this.preview_image ? this.preview_image.src : '';
  }
  toString() {
    return this.valueOf();
  }
  toJSON() {
    return { alt: this.alt || null, id: this.id, position: this.position, preview_image: this.preview_image ? this.preview_image.toJSON().preview_image : null, aspect_ratio: this.aspect_ratio, duration: this.duration, media_type: 'video', sources: this.sources };
  }
}

// ------------------------------------------------------------------ registry
class ImageRegistry {
  constructor(cacheFile = CACHE_FILE) {
    this.cacheFile = cacheFile;
    this.files = {};
    this.dirty = false;
    if (fs.existsSync(cacheFile)) {
      try {
        this.files = JSON.parse(fs.readFileSync(cacheFile, 'utf8')).files || {};
      } catch (e) {
        warn(`image cache ${cacheFile} unreadable (${e.message}); starting empty`);
      }
    }
    this.novaMeta = null;
  }

  loadNovaMeta() {
    if (this.novaMeta) return this.novaMeta;
    this.novaMeta = {};
    const f = path.join(SCRATCH_DIR, 'opt', 'nova_files.json');
    if (fs.existsSync(f)) {
      try {
        for (const e of JSON.parse(fs.readFileSync(f, 'utf8'))) {
          const v = (String(e.url || '').match(/[?&]v=(\d+)/) || [])[1];
          const id = Number((String(e.id || '').match(/(\d+)$/) || [])[1]) || undefined;
          this.novaMeta[e.filename] = { v, id };
        }
      } catch (e) {
        /* optional */
      }
    }
    return this.novaMeta;
  }

  has(name) {
    const f = this.files[name];
    return !!(f && f.width && f.height);
  }

  async fetchDims(name) {
    const url = NOVA_FILES_BASE + encodeURI(name);
    let res = await fetchBuffer(url, { range: 'bytes=0-262143' });
    try {
      const d = sizeOf(res.buffer);
      return { width: d.width, height: d.height };
    } catch (e) {
      res = await fetchBuffer(url);
      const d = sizeOf(res.buffer);
      return { width: d.width, height: d.height };
    }
  }

  async ensure(names, { concurrency = 4 } = {}) {
    const todo = [...new Set(names.filter((n) => n && !this.has(n) && !(this.files[n] && this.files[n].missing)))];
    if (!todo.length) return;
    const meta = this.loadNovaMeta();
    let idx = 0;
    const worker = async () => {
      while (idx < todo.length) {
        const name = todo[idx++];
        try {
          const d = await this.fetchDims(name);
          this.files[name] = { ...(this.files[name] || {}), ...d, ...(meta[name] || {}) };
        } catch (e) {
          warn(`could not read image size of shop_images/${name} from the Nova CDN (${e.message}); width/height will be null`);
          this.files[name] = { ...(this.files[name] || {}), missing: e.status === 404, ...(meta[name] || {}) };
        }
        this.dirty = true;
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, todo.length) }, worker));
    this.save();
  }

  save() {
    if (!this.dirty) return;
    fs.mkdirSync(path.dirname(this.cacheFile), { recursive: true });
    const sorted = {};
    for (const k of Object.keys(this.files).sort()) sorted[k] = this.files[k];
    fs.writeFileSync(this.cacheFile, JSON.stringify({ note: 'Nova CDN image dimensions (cache, safe to delete)', files: sorted }, null, 1) + '\n');
    this.dirty = false;
  }

  image(name, extra = {}) {
    const f = this.files[name] || {};
    return new ImageDrop({ name, width: f.width, height: f.height, v: f.v, id: extra.id != null ? extra.id : f.id, alt: extra.alt, position: extra.position, product_id: extra.product_id, attached_to_variant: extra.attached_to_variant });
  }
}

// ------------------------------------------------------------------ helpers
function toImage(input) {
  if (input == null || input === '') return null;
  if (input instanceof ImageDrop) return input;
  if (input instanceof ImageUrlDrop) return input.__image;
  if (input instanceof VideoDrop) return input.preview_image;
  if (typeof input === 'object') {
    if (input.media_type && input.preview_image) return toImage(input.preview_image);
    if (input.featured_image !== undefined && input.featured_image) return toImage(input.featured_image); // product / variant / collection
    if (input.featured_media && input.featured_media.preview_image) return toImage(input.featured_media.preview_image);
    if (input.image) return toImage(input.image); // line item, article, collection
    if (input.src && typeof input.src === 'string') return new ImageDrop({ base: input.src.split('?')[0], width: input.width, height: input.height, alt: input.alt });
    // country (localization.country, localization.available_countries): Shopify's image_url returns the flag SVG.
    if (typeof input.iso_code === 'string' && /^[A-Z]{2}$/.test(input.iso_code) && input.currency) {
      return new ImageDrop({ base: `https://cdn.shopify.com/static/images/flags/${input.iso_code.toLowerCase()}.svg`, width: 4, height: 3, alt: input.name || '' });
    }
    return null;
  }
  if (typeof input === 'string') {
    if (/^(https?:)?\/\//.test(input)) {
      const base = input.replace(/^\/\//, 'https://').split('?')[0];
      return new ImageDrop({ base });
    }
    return new ImageDrop({ name: input });
  }
  return null;
}

function kwargs(args) {
  // LiquidJS passes keyword args as [key, value] tuples.
  const named = {};
  const positional = [];
  for (const a of args) {
    if (Array.isArray(a) && a.length === 2 && typeof a[0] === 'string') named[a[0]] = a[1];
    else positional.push(a);
  }
  return { named, positional };
}

function buildUrl(img, p) {
  const q = [`v=${img.__v}`];
  if (p.width) q.push(`width=${p.width}`);
  if (p.height) q.push(`height=${p.height}`);
  if (p.crop) q.push(`crop=${p.crop}`);
  if (p.format) q.push(`format=${p.format}`);
  if (p.pad_color) q.push(`pad_color=${p.pad_color}`);
  return `${img.__base}?${q.join('&')}`;
}

function imageUrlFilter(input, ...args) {
  const { named } = kwargs(args);
  const img = toImage(input);
  if (!img) {
    if (input != null && input !== '') warn(`image_url: unsupported input (${typeof input}); returned empty string`);
    return '';
  }
  const p = {
    width: named.width != null && named.width !== '' ? Math.round(Number(named.width)) : null,
    height: named.height != null && named.height !== '' ? Math.round(Number(named.height)) : null,
    crop: named.crop || null,
    format: named.format || null,
    pad_color: named.pad_color || null,
  };
  if (p.width > 5760 || p.height > 5760) warn('image_url: width/height above 5760 is not allowed by Shopify');
  return new ImageUrlDrop(buildUrl(img, p), img, p);
}

function imageTagFilter(input, ...args) {
  const { named } = kwargs(args);
  let img;
  let p = {};
  if (input instanceof ImageUrlDrop) {
    img = input.__image;
    p = input.__params || {};
  } else if (typeof input === 'string' && input) {
    const m = input.match(/[?&]width=(\d+)/);
    img = toImage(input);
    p = { width: m ? Number(m[1]) : null };
  } else {
    img = toImage(input);
    if (img) warn('image_tag: pass the output of image_url (e.g. image | image_url: width: 800 | image_tag)');
  }
  if (!img) return '';
  const origW = img.width || null;
  const ratio = p.width && p.height ? p.width / p.height : img.aspect_ratio || 1;
  let maxW = p.width || origW || null;
  if (origW && maxW && maxW > origW) maxW = origW;
  const urlFor = (w) => buildUrl(img, { ...p, width: w, height: p.height && p.width ? Math.round(w / ratio) : null });
  let widths;
  if (named.widths != null && named.widths !== '') {
    widths = (Array.isArray(named.widths) ? named.widths : String(named.widths).split(','))
      .map((w) => parseInt(String(w).trim(), 10))
      .filter((w) => Number.isFinite(w) && w > 0);
    if (origW) widths = widths.filter((w) => w <= origW);
    if (!widths.length && maxW) widths = [maxW];
  } else {
    widths = maxW ? DEFAULT_SRCSET_WIDTHS.filter((w) => w < maxW).concat([maxW]) : [];
  }
  const src = buildUrl(img, p);
  const attrs = [];
  attrs.push(['src', src]);
  attrs.push(['alt', named.alt != null ? named.alt : img.alt || '']);
  const srcsetDisabled = Object.prototype.hasOwnProperty.call(named, 'srcset') && (named.srcset == null || named.srcset === false);
  if (!srcsetDisabled && widths.length) {
    attrs.push(['srcset', widths.map((w) => `${urlFor(w)} ${w}w`).join(', ')]);
  }
  const wAttr = named.width != null ? named.width : maxW || origW;
  let hAttr = named.height;
  if (hAttr == null && wAttr) hAttr = Math.round(Number(wAttr) / (ratio || 1));
  if (wAttr != null && wAttr !== false) attrs.push(['width', wAttr]);
  if (hAttr != null && hAttr !== false) attrs.push(['height', hAttr]);
  for (const [k, v] of Object.entries(named)) {
    if (['alt', 'width', 'height', 'widths', 'srcset', 'preload'].includes(k)) continue;
    if (v == null || v === false) continue;
    attrs.push([k, v === true ? '' : v]);
  }
  return '<img ' + attrs.map(([k, v]) => (v === '' && k !== 'alt' ? k : `${k}="${escapeHtml(v)}"`)).join(' ') + '>';
}

const NAMED_SIZES = { pico: '16x16', icon: '32x32', thumb: '50x50', small: '100x100', compact: '160x160', medium: '240x240', large: '480x480', grande: '600x600' };

function imgUrlFilter(input, size, ...args) {
  const { named } = kwargs(args);
  const img = toImage(input);
  if (!img) return '';
  let s = String(size || 'small');
  if (NAMED_SIZES[s]) s = NAMED_SIZES[s];
  const base = img.__base;
  const dot = base.lastIndexOf('.');
  const stem = dot > base.lastIndexOf('/') ? base.slice(0, dot) : base;
  let ext = dot > base.lastIndexOf('/') ? base.slice(dot) : '';
  let suffix = '';
  if (s !== 'master' && s !== 'original') suffix += `_${s}`;
  if (named.crop) suffix += `_crop_${named.crop}`;
  if (named.scale && Number(named.scale) > 1) suffix += `@${Number(named.scale)}x`;
  if (named.format === 'pjpg') ext = '.progressive.jpg';
  else if (named.format === 'jpg') ext = '.jpg';
  return `${stem}${suffix}${ext}?v=${img.__v}`;
}

function shopImageName(value) {
  const m = String(value || '').match(/^shopify:\/\/shop_images\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

module.exports = {
  NOVA_FILES_BASE,
  ImageDrop,
  ImageUrlDrop,
  VideoDrop,
  ImageRegistry,
  toImage,
  kwargs,
  imageUrlFilter,
  imageTagFilter,
  imgUrlFilter,
  shopImageName,
};
