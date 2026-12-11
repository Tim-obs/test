'use strict';
// font_picker objects and font filters. Shopify font handles (e.g. poppins_n4) are mapped to the same
// family on Google Fonts so previews use the real typeface. CSS is fetched once and cached.
const fs = require('fs');
const path = require('path');
const { Drop } = require('liquidjs');
const { fetchText, UA_CHROME } = require('./net');
const { HARNESS_DIR, warn } = require('./util');

const CACHE_FILE = path.join(HARNESS_DIR, 'cache', 'fonts.json');
const SPECIAL_WORDS = { dm: 'DM', ibm: 'IBM', pt: 'PT', eb: 'EB', im: 'IM', mplus: 'M PLUS', ubuntu: 'Ubuntu', nunito: 'Nunito' };
const SYSTEM = {
  'sans-serif': ['sans-serif', 'sans-serif'], serif: ['serif', 'serif'], monospace: ['monospace', 'monospace'],
  helvetica: ['Helvetica', 'sans-serif'], arial: ['Arial', 'sans-serif'], verdana: ['Verdana', 'sans-serif'],
  trebuchet_ms: ['Trebuchet MS', 'sans-serif'], lucida_grande: ['Lucida Grande', 'sans-serif'], futura: ['Futura', 'sans-serif'],
  avenir_next: ['Avenir Next', 'sans-serif'], georgia: ['Georgia', 'serif'], times_new_roman: ['Times New Roman', 'serif'],
  garamond: ['Garamond', 'serif'], palatino: ['Palatino', 'serif'], baskerville: ['Baskerville', 'serif'],
  courier_new: ['Courier New', 'monospace'], monaco: ['Monaco', 'monospace'],
};
const SERIF_HINTS = /(serif|playfair|lora|merriweather|garamond|baskerville|crimson|cormorant|bodoni|caslon|libre_baskerville|old_standard|prata|spectral|vollkorn|cardo|domine|bitter|noticia|alegreya(?!_sans)|neuton|rokkitt|arvo|zilla|roboto_slab|josefin_slab|abril|dm_serif|fraunces|newsreader|young_serif|instrument_serif)/;

let cache = null;
function loadCache() {
  if (cache) return cache;
  cache = {};
  if (fs.existsSync(CACHE_FILE)) {
    try {
      cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')).fonts || {};
    } catch (e) {
      cache = {};
    }
  }
  return cache;
}
function saveCache() {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify({ note: 'Google Fonts CSS for Shopify font handles (cache, safe to delete)', fonts: cache }, null, 1) + '\n');
}

function familyFromSlug(slug) {
  if (SYSTEM[slug]) return SYSTEM[slug][0];
  return slug
    .split('_')
    .map((w) => SPECIAL_WORDS[w] || w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function parseHandle(handle) {
  const m = String(handle || '').match(/^(.+)_([nio])([1-9])$/);
  if (!m) return null;
  return { slug: m[1], style: { n: 'normal', i: 'italic', o: 'oblique' }[m[2]], weight: Number(m[3]) * 100 };
}

function makeHandle(slug, style, weight) {
  return `${slug}_${style === 'italic' ? 'i' : style === 'oblique' ? 'o' : 'n'}${Math.round(weight / 100)}`;
}

class FontDrop extends Drop {
  constructor(handle) {
    super();
    const p = parseHandle(handle);
    if (!p) throw new Error(`invalid font handle "${handle}"`);
    this.__handle = handle;
    this.__slug = p.slug;
    this.family = familyFromSlug(p.slug);
    this.style = p.style;
    this.weight = p.weight;
    this.fallback_families = SYSTEM[p.slug] ? SYSTEM[p.slug][1] : SERIF_HINTS.test(p.slug) ? 'serif' : 'sans-serif';
    this['system?'] = !!SYSTEM[p.slug];
    this.baseline_ratio = 0.1;
    this.ascent = 1.05;
    this.descent = -0.35;
  }
  get variants() {
    return [400, 700].flatMap((w) => ['normal', 'italic'].map((s) => new FontDrop(makeHandle(this.__slug, s, w))));
  }
  valueOf() {
    return this.family;
  }
  toString() {
    return this.family;
  }
  toJSON() {
    return this.__handle;
  }
}

function fontObject(handle) {
  if (!handle) return null;
  try {
    return new FontDrop(handle);
  } catch (e) {
    warn(`font_picker value "${handle}" is not a valid Shopify font handle`);
    return null;
  }
}

async function cssFor(font) {
  const c = loadCache();
  if (c[font.__handle] && c[font.__handle].css) return c[font.__handle].css;
  if (font['system?']) return '';
  const ital = font.style === 'normal' ? 0 : 1;
  const fam = encodeURIComponent(font.family).replace(/%20/g, '+');
  const urls = [
    `https://fonts.googleapis.com/css2?family=${fam}:ital,wght@${ital},${font.weight}&display=swap`,
    `https://fonts.googleapis.com/css2?family=${fam}&display=swap`,
  ];
  for (const url of urls) {
    try {
      const css = await fetchText(url, { headers: { 'User-Agent': UA_CHROME } });
      if (/@font-face/.test(css)) {
        c[font.__handle] = { family: font.family, source: url, css: css.trim() };
        saveCache();
        if (url === urls[1]) warn(`font ${font.__handle}: weight/style not on Google Fonts, used the family default`);
        return c[font.__handle].css;
      }
    } catch (e) {
      /* try next */
    }
  }
  warn(`font ${font.__handle} (${font.family}) could not be loaded from Google Fonts; preview falls back to ${font.fallback_families}`);
  c[font.__handle] = { family: font.family, css: '' };
  return '';
}

async function fontFace(font, ...args) {
  if (!(font instanceof FontDrop)) {
    if (typeof font === 'string' && parseHandle(font)) font = new FontDrop(font);
    else return '';
  }
  let display = null;
  for (const a of args) if (Array.isArray(a) && a[0] === 'font_display') display = a[1];
  const css = await cssFor(font);
  if (!css) return `/* harness: no @font-face for ${font.__handle} */`;
  return css
    .replace(/\/\*[^*]*\*\/\s*/g, '')
    .replace(/font-display:\s*[^;]+;\s*/g, display ? `font-display: ${display};\n  ` : '');
}

async function fontUrl(font) {
  if (!(font instanceof FontDrop)) return '';
  const css = await cssFor(font);
  const blocks = css.split('@font-face');
  const latin = blocks.find((b) => /U\+0000-00FF/.test(b)) || blocks[1] || '';
  const m = latin.match(/url\(([^)]+)\)/);
  return m ? m[1].replace(/["']/g, '') : '';
}

const BOLDER = (w) => (w < 400 ? 400 : w < 600 ? 700 : 900);
const LIGHTER = (w) => (w < 600 ? 100 : w < 800 ? 400 : 700);

function fontModify(font, prop, value) {
  if (!(font instanceof FontDrop)) return null;
  let style = font.style;
  let weight = font.weight;
  const v = String(value);
  if (prop === 'style') {
    if (!['normal', 'italic', 'oblique'].includes(v)) return null;
    style = v;
  } else if (prop === 'weight') {
    if (v === 'normal') weight = 400;
    else if (v === 'bold') weight = 700;
    else if (v === 'bolder') weight = BOLDER(weight);
    else if (v === 'lighter') weight = LIGHTER(weight);
    else if (/^[+-]\d+$/.test(v)) weight = weight + Number(v);
    else if (/^\d+$/.test(v)) weight = Number(v);
    else return null;
    if (weight < 100 || weight > 900 || weight % 100) return null;
  } else {
    return null;
  }
  return new FontDrop(makeHandle(font.__slug, style, weight));
}

module.exports = { FontDrop, fontObject, fontFace, fontUrl, fontModify, parseHandle };
